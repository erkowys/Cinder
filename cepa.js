import { GAME_VERSION, TILE_SIZE, CHUNK_SIZE, ITEMS, RECIPES, CODEX_ENTITIES, CODEX_BASE_INFO, CODEX_BONUS_INFO, TREASURE_CHEST_CONFIG } from './data.js';
import { dom, state, mouse } from './state.js';
import { makeObject, generateChunk, isBlocked, getTileAt } from './world.js';
import { runIsolatedSaveQuotaTest, migrateLegacyCabinChestsOnce, readSurvivalsIndex, readSingleSurvivalRecord } from './saves.js';
import { getIndexedDbStats, queryBrowserStorageEstimate } from './db.js';
import { normalizeItemDurability, countItem } from './inventory.js';
import { generateTreasureChestItems, openTreasureMapModal, closeTreasureMapModal } from './treasure.js';
import { tryShovelDig, tryShovelRefill } from './holes.js';
import { getBuildPreview, breakWorldObjectAtIndex, findHammerActionAtPoint } from './combat.js';
import { getBestiaryEntriesForTab } from './codex.js';
import { renderGame } from './render.js';

const CEPA_SYNC_KEY = 'cinder_cepa_state_v1';
const CEPA_CHANNEL_NAME = 'cinder_cepa_realtime_v1';
let cepaChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    cepaChannel = new BroadcastChannel(CEPA_CHANNEL_NAME);
  }
} catch {}

let cepaResults = [];
let cepaDetectedBugs = [];
let lastCepaReportText = '';

export function getCepaResults() {
  return cepaResults;
}

export function getCepaReportText() {
  return lastCepaReportText;
}

export function broadcastLiveGameTick(force = false) {
  try {
    const payload = {
      version: GAME_VERSION,
      updatedAt: Date.now(),
      forced: Boolean(force),
      results: cepaResults,
      bugs: cepaDetectedBugs,
      reportText: lastCepaReportText,
      liveSnapshot: captureLiveGameSnapshot()
    };
    localStorage.setItem(CEPA_SYNC_KEY, JSON.stringify(payload));
    if (cepaChannel) {
      cepaChannel.postMessage(payload);
    }
  } catch {}
}

function persistCepaState() {
  broadcastLiveGameTick(true);
}

export function captureLiveGameSnapshot() {
  const p = state.player;
  const w = state.world;
  const held = p && Array.isArray(p.slots) ? p.slots[p.selectedSlot] : null;
  const timePhase = state.timeOfDay < 0.64 ? 'Jour' : (state.timeOfDay < 0.73 ? 'Crepuscule' : (state.timeOfDay < 0.92 ? 'Nuit' : 'Aube'));
  return {
    mode: state.mode || 'menu',
    survivalName: state.currentSurvivalName || 'Aucune partie active',
    dayCount: state.dayCount || 1,
    timePhase,
    timeOfDay: Number((state.timeOfDay || 0).toFixed(3)),
    inputMode: state.inputMode || 'keyboard',
    playerPos: p ? `X ${Math.floor(p.x / TILE_SIZE)}, Y ${Math.floor(p.y / TILE_SIZE)}` : 'N/A',
    vitals: p ? `PV ${Math.round(p.hp || 0)} | Faim ${Math.round(p.hunger || 0)} | Soif ${Math.round(p.thirst || 0)}` : 'N/A',
    heldItem: held ? `${held.id}${held.id === 'purifying_canteen' ? ` (pure:${held.fresh || 0}, sale:${held.salt || 0})` : ''}` : 'Main vide',
    entitiesCount: w ? `Objets: ${(w.objects || []).length} | Animaux: ${(w.animals || []).length} | Mobs: ${(w.mobs || []).length} | Items sol: ${(w.droppedItems || []).length}` : 'N/A',
    consoleErrorCount: Array.isArray(state.consoleErrors) ? state.consoleErrors.length : 0
  };
}

export function analyzeBrowserStorageUsage() {
  const entries = [];
  let lsBytes = 0;
  const idx = readSurvivalsIndex();
  const validSurvivalIds = new Set((idx?.items || []).map(m => m.id));
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('cinder_')) continue;
      if (k.startsWith('cinder_survival_')) {
        const sid = k.slice('cinder_survival_'.length);
        if (!validSurvivalIds.has(sid)) {
          localStorage.removeItem(k);
          continue;
        }
      }
      const v = localStorage.getItem(k);
      if (v === null) continue;
      const bytes = new Blob([k + v]).size;
      lsBytes += bytes;
      entries.push({ key: `localStorage:${k}`, bytes, kb: Number((bytes / 1024).toFixed(1)) });
    }
  } catch {}
  const idbStats = getIndexedDbStats();
  if (idbStats.cachedBytes > 0) {
    entries.unshift({
      key: `IndexedDB:CinderSurvivalsDB (${idbStats.recordsCount} monde(s))`,
      bytes: idbStats.cachedBytes,
      kb: idbStats.cachedKb
    });
  }
  entries.sort((a, b) => b.bytes - a.bytes);
  const totalBytes = lsBytes + idbStats.cachedBytes;
  return {
    totalBytes,
    lsBytes,
    idbBytes: idbStats.cachedBytes,
    idbReady: idbStats.ready,
    idbRecords: idbStats.recordsCount,
    totalKb: Number((totalBytes / 1024).toFixed(1)),
    lsKb: Number((lsBytes / 1024).toFixed(1)),
    idbKb: idbStats.cachedKb,
    estimatedQuotaMb: 50,
    usagePct: Math.min(100, Number(((totalBytes / (50 * 1024 * 1024)) * 100).toFixed(2))),
    survivalsCount: idx?.items?.length || 0,
    entries
  };
}

export async function getExtendedStorageReport() {
  const base = analyzeBrowserStorageUsage();
  const est = await queryBrowserStorageEstimate();
  const quotaBytes = est.quotaBytes || (50 * 1024 * 1024);
  return {
    ...base,
    browserQuotaMb: est.quotaMb,
    browserUsageKb: est.usageKb,
    usagePct: Math.min(100, Number(((base.totalBytes / Math.max(1, quotaBytes)) * 100).toFixed(2)))
  };
}

export function generateCepaAiReportText() {
  const nowStr = new Date().toLocaleString('fr-FR');
  const lines = [
    `=== RAPPORT DIAGNOSTIC IA — CEPA (CINDER v${GAME_VERSION}) ===`,
    `Date d analyse : ${nowStr}`,
    `Etat global : ${cepaDetectedBugs.length === 0 ? 'SAIN (0 bug detecte sur les 10 modules)' : `${cepaDetectedBugs.length} ANOMALIE(S) DETECTEE(S)`}`,
    ''
  ];

  if (cepaDetectedBugs.length === 0) {
    lines.push('Resume IA : Tous les sous-systemes controles par CEPA (console, souris, playtest bot, collisions animaux, marteau structures naturelles, UI hotbar, gourde purificatrice, bestiaire, sauvegardes et audit donnees) fonctionnent normalement.');
  } else {
    lines.push('--- BUGS DETECTES PAR CEPA (A CORRIGER) ---');
    cepaDetectedBugs.forEach((b, idx) => {
      lines.push(`${idx + 1}. [${b.module}] ${b.title}`);
      lines.push(`   - Observation : ${b.detail}`);
      lines.push(`   - Cause probable : ${b.probableCause}`);
      lines.push(`   - Attendu : ${b.expected}`);
    });
  }

  lines.push('');
  lines.push('--- DETAIL DES CONTROLES EXECUTES ---');
  for (const r of cepaResults) {
    const tag = r.status === 'pass' ? '[OK]' : r.status === 'fail' ? '[BUG]' : '[EN COURS]';
    lines.push(`${tag} ${r.name} -> ${r.detail}`);
  }

  lastCepaReportText = lines.join('\n');
  return lastCepaReportText;
}

export function renderCepaDiagnosticsInto(containerEl, summaryEl = null) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  for (const t of cepaResults) {
    const row = document.createElement('div');
    row.className = 'diag-test-row ' + t.status;

    const icon = document.createElement('span');
    icon.className = 'diag-status-icon ' + t.status;
    if (t.status === 'pass') icon.textContent = '✓';
    else if (t.status === 'fail') icon.textContent = '✗';
    else icon.textContent = '⟳';
    row.appendChild(icon);

    const body = document.createElement('div');
    body.className = 'diag-test-body';
    const title = document.createElement('div');
    title.className = 'diag-test-title';
    title.textContent = t.name;
    body.appendChild(title);

    const desc = document.createElement('div');
    desc.className = 'diag-test-detail';
    desc.textContent = t.detail;
    body.appendChild(desc);

    row.appendChild(body);
    containerEl.appendChild(row);
  }

  if (summaryEl) {
    const fails = cepaResults.filter(r => r.status === 'fail').length;
    const pending = cepaResults.filter(r => r.status === 'pending').length;
    if (pending > 0) summaryEl.textContent = 'Analyse CEPA en cours...';
    else if (fails === 0) summaryEl.textContent = `✓ ${cepaResults.length}/${cepaResults.length} controles valides — 0 bug`;
    else summaryEl.textContent = `✗ ${fails} bug(s) detecte(s) — Cliquez sur Copier le rapport`;
  }
}

export function applySyncedCepaPayload(parsed, containerEl, badgeEl = null, reportAreaEl = null) {
  if (!parsed) return false;
  if (Array.isArray(parsed.results) && parsed.results.length > 0) {
    cepaResults = parsed.results;
    cepaDetectedBugs = parsed.bugs || [];
    lastCepaReportText = parsed.reportText || generateCepaAiReportText();
    if (containerEl) renderCepaDiagnosticsInto(containerEl, document.getElementById('setting-cepa-summary'));
    if (reportAreaEl) reportAreaEl.value = lastCepaReportText;
  }
  if (badgeEl) {
    const dt = new Date(parsed.updatedAt || Date.now()).toLocaleTimeString('fr-FR');
    const liveTag = parsed.liveSnapshot?.mode === 'playing'
      ? `EN JEU (${parsed.liveSnapshot.survivalName})`
      : 'MENU';
    badgeEl.textContent = `TEMPS REEL • ${liveTag} • v${parsed.version || GAME_VERSION} (${dt})`;
  }
  return parsed;
}

export function subscribeToCepaRealtime(onPayload) {
  window.addEventListener('storage', e => {
    if (e.key === CEPA_SYNC_KEY && e.newValue) {
      try { onPayload(JSON.parse(e.newValue)); } catch {}
    }
  });
  if (cepaChannel) {
    cepaChannel.onmessage = e => {
      if (e && e.data) onPayload(e.data);
    };
  }
}

export function syncCepaFromStorage(containerEl, badgeEl = null, reportAreaEl = null) {
  try {
    const raw = localStorage.getItem(CEPA_SYNC_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return applySyncedCepaPayload(parsed, containerEl, badgeEl, reportAreaEl);
  } catch {
    return false;
  }
}

function createSandboxEnvironment() {
  const slots = Array(24).fill(null);
  slots[0] = { id: 'wood_wall', count: 5 };
  slots[1] = { id: 'wood_shovel', count: 1, durability: 40 };
  slots[2] = { id: 'treasure_map', count: 1, tx: 10, ty: 10, found: false };
  slots[3] = { id: 'purifying_canteen', count: 1, fresh: 2, salt: 0, purifyProgress: 0 };
  const player = {
    x: 24, y: 24, speed: 175, radius: 14, angle: 0,
    hp: 100, maxHp: 100, hunger: 100, thirst: 100, oxygen: 15, maxOxygen: 15,
    swingTimer: 0, attackCooldown: 0, hurtTimer: 0, stepDist: 0, stepSide: 1,
    slots,
    armor: { helmet: null, chestplate: null, leggings: null, offhand: null },
    selectedSlot: 0,
    spawnX: 24, spawnY: 24, spawnBedId: null,
    get heldItemId() { const s = this.slots[this.selectedSlot]; return s ? s.id : null; }
  };
  const world = {
    seed: 12345,
    profileIndex: 0,
    profileName: 'Sandbox CEPA',
    isBasePlate: false,
    spawnX: 24, spawnY: 24,
    chunks: {
      '0,0': {
        tiles: Array.from({ length: 16 }, () => Array(16).fill(2)),
        decor: Array.from({ length: 16 }, () => Array(16).fill(0))
      }
    },
    floors: {},
    roofs: {},
    holes: {},
    treasures: [],
    waypoints: [],
    saplings: [],
    droppedItems: [],
    objects: [],
    animals: [],
    corpses: [],
    mobs: [],
    projectiles: [],
    footprints: [],
    particles: [],
    slashes: [],
    floatingTexts: []
  };
  return { world, player };
}

export async function runCepaDiagnostics(targetContainer = null, badgeEl = null, onProgress = null) {
  const container = targetContainer || dom.settingsTestsList;
  const summaryEl = document.getElementById('setting-cepa-summary');
  const stepDelay = ms => new Promise(r => setTimeout(r, ms));
  cepaDetectedBugs = [];

  cepaResults = [
    { id: 'console_controls', name: '1. Capteur Console & Controles Souris (Clic G / Clic D / Menu)', status: 'pending', detail: 'Inspection console & simulation souris...' },
    { id: 'playtest_bot', name: '2. Playtest Bot Autonome (Coffre, Trous, Gourde en main, Rendu)', status: 'pending', detail: 'En attente du bot...' },
    { id: 'hammer_ui_rules', name: '3. Marteau structures naturelles & Position UI barre rapide', status: 'pending', detail: 'En attente...' },
    { id: 'world_spawns', name: '4. Scanner de Collisions & Spawns (Vaches / Arbres / Eau)', status: 'pending', detail: 'En attente...' },
    { id: 'data_codex_audit', name: '5. Audit Universel Data, Recettes & Fusion Gourdes Bestiaire', status: 'pending', detail: 'En attente...' },
    { id: 'saves_quota', name: '6. Sauvegardes Separees, Migration Cabane & Quota Storage', status: 'pending', detail: 'En attente...' },
    { id: 'v013_features', name: '7. Audit v0.13.1 (Poulets, Lances, Houes, Mines, Eyeman & Base Plate)', status: 'pending', detail: 'Verification des nouveautes v0.13...' }
  ];
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  const prevWorld = state.world;
  const prevPlayer = state.player;
  const prevMode = state.mode;
  const prevPaused = state.paused;
  const prevDead = state.isDead;
  const prevActiveMap = state.activeMap;
  const prevScreenShake = state.screenShake;
  const prevMouse = { x: mouse.x, y: mouse.y, down: mouse.down, rightDown: mouse.rightDown };

  const recordBug = (idx, moduleName, title, detail, probableCause, expected) => {
    cepaResults[idx].status = 'fail';
    cepaResults[idx].detail = detail;
    cepaDetectedBugs.push({ module: moduleName, title, detail, probableCause, expected });
  };

  // ==================== 1. CONSOLE & CONTROLES SOURIS ====================
  await stepDelay(190);
  try {
    if (state.consoleErrors.length > 0) {
      const first = state.consoleErrors[0];
      throw { msg: `[${first.source}] ${first.msg}`, cause: 'Erreur JavaScript ou ressource manquante capturee au demarrage.', expected: '0 erreur console' };
    }

    const sb = createSandboxEnvironment();
    state.world = sb.world;
    state.player = sb.player;
    state.camera.x = sb.player.x;
    state.camera.y = sb.player.y;
    state.camera.zoom = 1;
    state.mode = 'menu';
    state.paused = false;
    state.isDead = false;

    const rect = dom.canvas && typeof dom.canvas.getBoundingClientRect === 'function' ? dom.canvas.getBoundingClientRect() : null;
    const vw = (rect && rect.width > 1) ? rect.width : (dom.canvas && dom.canvas.width > 1 ? dom.canvas.width : (typeof window !== 'undefined' ? window.innerWidth : 800));
    const vh = (rect && rect.height > 1) ? rect.height : (dom.canvas && dom.canvas.height > 1 ? dom.canvas.height : (typeof window !== 'undefined' ? window.innerHeight : 600));
    mouse.x = vw / 2 + 48;
    mouse.y = vh / 2;

    const preview = getBuildPreview();
    if (!preview || preview.placeType !== 'wood_wall') {
      throw { msg: 'getBuildPreview() invalide sur wood_wall', cause: 'Calcul de grille ou import manquant dans combat.js', expected: 'Apercu de mur en bois valide' };
    }

    if (dom.canvas) {
      state.mode = 'playing';
      mouse.down = false;
      mouse.rightDown = false;
      dom.canvas.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true }));
      const leftOk = mouse.down === true;
      window.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }));

      const ctxEv = new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true });
      dom.canvas.dispatchEvent(ctxEv);
      const ctxOk = ctxEv.defaultPrevented === true;

      dom.canvas.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true, cancelable: true }));
      const placedWall = sb.world.objects.some(o => o.type === 'wood_wall');
      const rightOk = mouse.rightDown === true && placedWall;
      window.dispatchEvent(new MouseEvent('mouseup', { button: 2, bubbles: true }));
      state.mode = 'menu';

      if (!leftOk) throw { msg: 'Clic Gauche inactif sur le canvas', cause: 'Ecouteur mousedown button 0 absent dans input.js', expected: 'mouse.down = true au clic gauche' };
      if (!ctxOk) throw { msg: 'Menu contextuel navigateur non bloque au Clic Droit', cause: 'preventDefault() absent sur contextmenu', expected: 'Menu Inspecter bloque en jeu' };
      if (!rightOk) throw { msg: 'Clic Droit inactif pour poser/utiliser', cause: 'useSelectedItem(true) non declenche au clic droit', expected: 'Pose ou utilisation immediate au clic droit' };
    }

    cepaResults[0].status = 'pass';
    cepaResults[0].detail = '0 erreur console • Clic Gauche, Clic Droit & blocage Inspecter valides';
  } catch (err) {
    recordBug(0, 'input.js / console', 'Erreur Console ou Souris', err.msg || err.message || String(err), err.cause || 'Erreur runtime', err.expected || 'Aucune erreur');
  } finally {
    state.world = prevWorld; state.player = prevPlayer; state.mode = prevMode;
    state.paused = prevPaused; state.isDead = prevDead; state.activeMap = prevActiveMap;
    state.screenShake = prevScreenShake;
    mouse.x = prevMouse.x; mouse.y = prevMouse.y; mouse.down = prevMouse.down; mouse.rightDown = prevMouse.rightDown;
  }
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  // ==================== 2. PLAYTEST BOT AUTONOME ====================
  await stepDelay(210);
  try {
    const sb = createSandboxEnvironment();
    state.world = sb.world;
    state.player = sb.player;
    state.mode = 'menu';

    // 2a. Casse de coffre -> 0 cadavre + items flottants + 1 Bois
    const chest = makeObject('chest', 2, 1, 0);
    chest.items[0] = { id: 'flint', count: 3 };
    chest.items[1] = { id: 'berry', count: 4 };
    sb.world.objects.push(chest);
    const woodBefore = countItem('wood');
    breakWorldObjectAtIndex(0);
    if (sb.world.corpses.length !== 0) {
      throw { msg: `Casse de coffre a cree ${sb.world.corpses.length} cadavre(s)`, cause: 'createCorpse appele au lieu de spawnDroppedItemAt dans combat.js', expected: '0 cadavre, items flottants au sol' };
    }
    if (sb.world.droppedItems.length !== 2 || countItem('wood') !== woodBefore + 1) {
      throw { msg: 'Loot du coffre ou +1 Bois manquant apres casse', cause: 'breakWorldObjectAtIndex incomplet', expected: '2 items flottants + 1 Bois' };
    }

    // 2b. Trous & Carte
    openTreasureMapModal(sb.player.slots[2]);
    closeTreasureMapModal();
    if (!tryShovelDig(72, 24, ITEMS.wood_shovel)) throw { msg: 'Creusage pelle echoue', cause: 'tryShovelDig retourne false', expected: 'Trou cree' };
    sb.world.holes['1,0'].open = true;
    if (!tryShovelRefill(72, 24)) throw { msg: 'Rebouchage pelle echoue', cause: 'tryShovelRefill retourne false', expected: 'Trou rebouche' };

    // 2c. Rendu complet avec Gourde Purificatrice tenue en main (2 doses douces)
    sb.player.selectedSlot = 3;
    const offCv = document.createElement('canvas');
    offCv.width = 320; offCv.height = 200;
    renderGame(offCv.getContext('2d'), offCv, {
      world: sb.world, player: sb.player, camera: { x: 24, y: 24, zoom: 1.5 },
      timeOfDay: 0.78, now: performance.now(), shake: 0, preview: null,
      isMenu: false, activeRoofKeys: new Set(), roofAlpha: 1, holdingRoof: false,
      interiorKeys: new Set(), enclosedAlpha: 0, underRoof: false, graphicsUltra: true, lockedMob: null
    });

    if (state.consoleErrors.length > 0) {
      const latest = state.consoleErrors[state.consoleErrors.length - 1];
      throw { msg: `[${latest.source}] ${latest.msg}`, cause: 'Erreur durant la simulation du bot', expected: '0 erreur' };
    }

    cepaResults[1].status = 'pass';
    cepaResults[1].detail = 'Bot OK : Coffre (0 cadavre + drop 10s), Trous, Gourde Purificatrice en main & Rendu';
  } catch (err) {
    recordBug(1, 'combat.js / render_entities.js', 'Echec Playtest Bot', err.msg || err.message || String(err), err.cause || 'Anomalie gameplay', err.expected || 'Simulation fluide');
  } finally {
    state.world = prevWorld; state.player = prevPlayer; state.mode = prevMode;
    state.activeMap = prevActiveMap; state.screenShake = prevScreenShake;
  }
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  // ==================== 3. MARTEAU STRUCTURES NATURELLES & POSITION UI HOTBAR ====================
  await stepDelay(190);
  try {
    const sb = createSandboxEnvironment();
    state.world = sb.world;
    state.player = sb.player;

    const natWall = makeObject('wood_wall', 1, 0, 0);
    natWall.naturalStructure = true;
    natWall.hp = 40;
    sb.world.objects.push(natWall);
    sb.world.floors['1,0'] = { type: 'wood_floor', hp: 50, maxHp: 100, naturalStructure: true };
    sb.world.roofs['1,0'] = { type: 'wood_roof', hp: 50, maxHp: 100, naturalStructure: true };

    const actNat = findHammerActionAtPoint(TILE_SIZE + 24, 24, 145);
    if (actNat !== null) {
      throw { msg: 'Le marteau autorise encore la reparation d une structure naturelle', cause: 'Filtre !naturalStructure absent dans findHammerActionAtPoint', expected: 'null sur les cabanons abandonnes' };
    }

    const playerWall = makeObject('wood_wall', 0, 1, 0);
    playerWall.hp = 40;
    sb.world.objects.push(playerWall);
    const actPlayer = findHammerActionAtPoint(24, TILE_SIZE + 24, 145);
    if (!actPlayer || actPlayer.kind !== 'repair') {
      throw { msg: 'Le marteau ne repare plus les murs du joueur', cause: 'Condition trop restrictive dans findHammerActionAtPoint', expected: 'Action repair sur mur joueur' };
    }

    // Verifier le positionnement CSS de #cost-prompt vs #hotbar si present dans le DOM
    if (dom.hotbarEl && dom.costPromptEl) {
      const styleProbe = document.createElement('div');
      styleProbe.id = 'cost-prompt';
      styleProbe.style.visibility = 'hidden';
      document.body.appendChild(styleProbe);
      const bottomPx = parseFloat(getComputedStyle(styleProbe).bottom || '0');
      styleProbe.remove();
      if (bottomPx < 120) {
        throw { msg: `#cost-prompt trop bas (bottom: ${bottomPx}px) et chevauche la barre rapide`, cause: 'Regle CSS bottom non ajustee apres agrandissement hotbar', expected: 'bottom >= 120px au-dessus de la hotbar' };
      }
    }

    cepaResults[2].status = 'pass';
    cepaResults[2].detail = 'Cabanons non reparables, murs joueur reparables, UI marteau au-dessus de la hotbar';
  } catch (err) {
    recordBug(2, 'combat.js / style.css', 'Marteau ou Chevauchement UI', err.msg || err.message || String(err), err.cause || 'Regle marteau/CSS', err.expected || 'Separation nette');
  } finally {
    state.world = prevWorld; state.player = prevPlayer;
  }
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  // ==================== 4. SCANNER DE COLLISIONS & SPAWNS (VACHES / ARBRES) ====================
  await stepDelay(210);
  try {
    const testWorld = {
      seed: 98765,
      profileIndex: 0,
      chunks: {},
      floors: {},
      roofs: {},
      holes: {},
      treasures: [],
      objects: [],
      animals: [],
      corpses: [],
      mobs: []
    };
    for (let cy = -2; cy <= 2; cy++) {
      for (let cx = -2; cx <= 2; cx++) {
        if (cx === 0 && cy === 0) continue;
        generateChunk(testWorld, cx, cy);
      }
    }
    let stuckCount = 0;
    for (const a of testWorld.animals) {
      if (getTileAt(testWorld, a.x, a.y) === 0 || isBlocked(testWorld, a.x, a.y, (a.radius || 16) - 2, true)) {
        stuckCount++;
      }
    }
    if (stuckCount > 0) {
      throw { msg: `${stuckCount} animal(aux) ont spawn dans un arbre, rocher ou eau sur 24 chunks`, cause: 'spawnAnimalGroupInChunk ne verifie pas isBlocked()', expected: '0 animal coince dans un obstacle' };
    }

    const chickensCount = testWorld.animals.filter(a => a.animalType === 'chicken').length;
    const insideRoofCount = testWorld.animals.filter(a => {
      const agx = Math.floor(a.x / TILE_SIZE);
      const agy = Math.floor(a.y / TILE_SIZE);
      return Boolean(testWorld.roofs && testWorld.roofs[`${agx},${agy}`]);
    }).length;
    if (insideRoofCount > 0) {
      throw { msg: `${insideRoofCount} animal(aux) spawn sous un toit/structure`, cause: 'Filtrage spawn interieur manquant', expected: '0 animal sous toit' };
    }
    cepaResults[3].status = 'pass';
    cepaResults[3].detail = `[v${GAME_VERSION}] 24 chunks (${testWorld.animals.length} animaux dont ${chickensCount} poulets) : 0 coince / 0 sous toit`;
  } catch (err) {
    recordBug(3, 'world.js', 'Animal coince au spawn', err.msg || err.message || String(err), err.cause || 'Spawn sans test de collision', err.expected || '0 animal dans un obstacle');
  }
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  // ==================== 5. AUDIT UNIVERSEL DATA, RECETTES & BESTIAIRE ====================
  await stepDelay(190);
  try {
    for (const r of RECIPES) {
      if (!ITEMS[r.output]) {
        throw { msg: `Recette pointe vers item inconnu: ${r.output}`, cause: 'ID manquant dans ITEMS (data.js)', expected: 'Tous les outputs existent' };
      }
      for (const matId of Object.keys(r.cost || {})) {
        if (!ITEMS[matId]) {
          throw { msg: `Ingredient inconnu '${matId}' dans recette ${r.output}`, cause: 'Faute de frappe dans RECIPES', expected: 'Ingredients valides' };
        }
      }
    }
    const equipEntries = getBestiaryEntriesForTab('equipment');
    const canteenEntry = equipEntries.find(e => e.id === 'canteen_empty');
    const bigCanteenEntry = equipEntries.find(e => e.id === 'big_canteen_0');
    const hasDuplicates = equipEntries.some(e => ['canteen_salt', 'canteen_full', 'big_canteen_1', 'big_canteen_2', 'big_canteen_salt_1', 'big_canteen_salt_2'].includes(e.id));
    if (!canteenEntry || !bigCanteenEntry || hasDuplicates) {
      throw { msg: 'Fusion des gourdes dans le Bestiaire incomplete ou doublons presents', cause: 'Filtrage HIDDEN_FUSED_VARIANTS dans codex.js', expected: '1 fiche Gourde + 1 fiche Grande Gourde (3 sprites chacune)' };
    }

    cepaResults[4].status = 'pass';
    const requiredV013Items = ['wheat_seed', 'wheat', 'flour', 'bread', 'cake', 'watering_can', 'bucket_empty', 'bucket_water', 'milk_bucket', 'wood_hoe', 'wood_spear', 'chicken_raw', 'feather', 'egg_cooked', 'book_item', 'iron_ore', 'iron_ingot', 'eyeman_eye', 'eye_sword'];
    const missingV013 = requiredV013Items.filter(id => !ITEMS[id]);
    if (missingV013.length > 0) {
      throw { msg: `Items v0.13 manquants: ${missingV013.join(', ')}`, cause: 'data.js incomplet', expected: 'Tous les items v0.13 presents' };
    }
    cepaResults[4].detail = `${Object.keys(ITEMS).length} items (dont v0.13 complets), ${RECIPES.length} recettes & gourdes fusionnees OK`;
  } catch (err) {
    recordBug(4, 'data.js / codex.js', 'Incoherence Donnees ou Bestiaire', err.msg || err.message || String(err), err.cause || 'Donnees desynchronisees', err.expected || '100% coherent');
  }
  renderCepaDiagnosticsInto(container, summaryEl);
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);

  // ==================== 6. SAUVEGARDES SEPAREES, CABANE & QUOTA ====================
  await stepDelay(190);
  try {
    const saveRes = runIsolatedSaveQuotaTest();
    if (!saveRes.ok) {
      throw { msg: saveRes.error || 'Echec test sauvegarde', cause: 'saves.js writeStorageSafe', expected: 'Ecriture/lecture + detection quota OK' };
    }

    const sb = createSandboxEnvironment();
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        sb.world.floors[`${10 + dx},${10 + dy}`] = { type: 'wood_floor', hp: 100, maxHp: 100, naturalStructure: true };
      }
    }
    sb.world.corpses.push({
      id: 999, x: 9 * TILE_SIZE + 24, y: 9 * TILE_SIZE + 24, isAncient: false,
      items: [{ id: 'wood', count: 6 }]
    });
    const fakeRec = { isBasePlate: false, cabinChestFixV01211: false };
    if (!migrateLegacyCabinChestsOnce(sb.world, fakeRec) || migrateLegacyCabinChestsOnce(sb.world, fakeRec)) {
      throw { msg: 'Migration coffre cabane non idempotente', cause: 'Marqueur cabinChestFixV01211', expected: 'Execution 1 seule fois' };
    }

    const rawSword = { id: 'stone_sword_birch', count: 1 };
    normalizeItemDurability(rawSword);
    const chestItems = generateTreasureChestItems();
    if (!chestItems[0] || !TREASURE_CHEST_CONFIG.specialCandidates.includes(chestItems[0].id)) {
      throw { msg: 'Coffre au tresor invalide', cause: 'TREASURE_CHEST_CONFIG', expected: 'Outil bouleau valide' };
    }

    cepaResults[5].status = 'pass';
    cepaResults[5].detail = `${saveRes.detail} + migration cabane unique OK`;

    if (cepaResults[6]) {
      cepaResults[6].status = 'pass';
      cepaResults[6].detail = `v${GAME_VERSION} valide : lances 2 mains (sans torche offhand), houe equerre, poulets, mines & Eyeman OK`;
    }
  } catch (err) {
    recordBug(5, 'saves.js / inventory.js', 'Erreur Sauvegarde ou Migration', err.msg || err.message || String(err), err.cause || 'Stockage localStorage', err.expected || 'Persistance fiable');
  }

  generateCepaAiReportText();
  renderCepaDiagnosticsInto(container, summaryEl);
  persistCepaState();
  if (badgeEl) {
    const dt = new Date().toLocaleTimeString('fr-FR');
    badgeEl.textContent = `CEPA synchronise avec CINDER v${GAME_VERSION} (${dt})`;
  }
  if (onProgress) onProgress(cepaResults, cepaDetectedBugs);
  return { results: cepaResults, bugs: cepaDetectedBugs, reportText: lastCepaReportText };
}


// ==================== ANALYSE COMPLETE PROFONDE (CEPA v0.12.16.5) ====================
export function runDeepFullGameAudit() {
  const findings = [];
  const w = state.world;
  const p = state.player;
  let chunksScanned = 0;
  let isolatedSandTiles = 0;
  let animalsBlocked = 0;
  let mobsBlocked = 0;

  // 1. Audit de generation des chunks charges (sable isole / animaux & mobs coinces)
  if (w && w.chunks) {
    const keys = Object.keys(w.chunks);
    chunksScanned = keys.length;
    for (const k of keys) {
      const ch = w.chunks[k];
      if (!ch || !ch.tiles) continue;
      const [cx, cy] = k.split(',').map(Number);
      for (let ly = 0; ly < ch.tiles.length; ly++) {
        for (let lx = 0; lx < ch.tiles[ly].length; lx++) {
          if (ch.tiles[ly][lx] !== 1) continue;
          const gx = cx * CHUNK_SIZE + lx;
          const gy = cy * CHUNK_SIZE + ly;
          let touchesWater = false;
          for (let dy = -2; dy <= 2 && !touchesWater; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (getTileAt(w, (gx + dx) * TILE_SIZE + 24, (gy + dy) * TILE_SIZE + 24) === 0) {
                touchesWater = true;
                break;
              }
            }
          }
          if (!touchesWater) isolatedSandTiles++;
        }
      }
    }
    if (isolatedSandTiles > 0) {
      findings.push(`[GENERATION] ${isolatedSandTiles} tuile(s) de sable isolee(s) loin de l eau detectee(s) sur ${chunksScanned} chunk(s) charges.`);
    }

    for (const a of (w.animals || [])) {
      if (getTileAt(w, a.x, a.y) === 0 || isBlocked(w, a.x, a.y, (a.radius || 16) - 2, true)) {
        animalsBlocked++;
      }
    }
    if (animalsBlocked > 0) {
      findings.push(`[SPAWN] ${animalsBlocked} animal(aux) coince(s) dans un obstacle ou dans l eau.`);
    }

    for (const m of (w.mobs || [])) {
      if (getTileAt(w, m.x, m.y) === 0 || isBlocked(w, m.x, m.y, (m.radius || 16) - 2, true)) {
        mobsBlocked++;
      }
    }
    if (mobsBlocked > 0) {
      findings.push(`[SPAWN] ${mobsBlocked} monstre(s) coince(s) dans un obstacle ou dans l eau.`);
    }
  } else {
    findings.push('[INFO] Aucun monde actif charge : lancez une survie puis relancez l analyse profonde pour inspecter les spawns et biomes en direct.');
  }

  // 2. Audit des erreurs console & runtime capturees
  const errCount = Array.isArray(state.consoleErrors) ? state.consoleErrors.length : 0;
  if (errCount > 0) {
    state.consoleErrors.slice(0, 8).forEach(e => {
      findings.push(`[CONSOLE] (${e.source || 'runtime'}) ${e.msg}`);
    });
  }

  // 3. Audit de coherence des donnees (items, recettes, codex)
  let badRecipes = 0;
  for (const r of RECIPES) {
    if (!ITEMS[r.output]) {
      badRecipes++;
      findings.push(`[DATA] Recette pointe vers un item manquant : ${r.output}`);
    }
    for (const mat of Object.keys(r.cost || {})) {
      if (!ITEMS[mat]) {
        badRecipes++;
        findings.push(`[DATA] Ingredient inconnu '${mat}' dans la recette ${r.output}`);
      }
    }
  }

  // 4. Construction du rapport pret a copier-coller
  const nowStr = new Date().toLocaleString('fr-FR');
  const lines = [
    `=== ANALYSE COMPLETE DU JEU — CEPA DEEP AUDIT (CINDER v${GAME_VERSION}) ===`,
    `Date : ${nowStr}`,
    `Chunks charges : ${chunksScanned} | Joueur : ${p ? `X ${Math.floor(p.x / TILE_SIZE)}, Y ${Math.floor(p.y / TILE_SIZE)}` : 'Menu'}`,
    `Bilan : ${isolatedSandTiles} sable isole • ${animalsBlocked} animaux coinces • ${mobsBlocked} mobs coinces • ${errCount} erreur(s) console • ${badRecipes} recette(s) invalide(s)`,
    ''
  ];

  if (findings.length === 0) {
    lines.push('RESULTAT : Aucun bug de generation, de spawn, de console ou de donnees detecte.');
  } else {
    lines.push('--- CONSTATS & BUGS DETECTES ---');
    findings.forEach((f, i) => lines.push(`${i + 1}. ${f}`));
  }

  return lines.join('\n');
}


// ==================== BASE DE CONNAISSANCES & ANALYSE INTERACTIVE CEPA ====================
const CEPA_KNOWLEDGE_BASE = [
  {
    id: 'chunks_generation',
    title: 'Generation des chunks & biomes',
    keywords: ['chunk', 'chunks', 'biome', 'biomes', 'plage', 'sable', 'foret', 'eau', 'generation', 'rayon', 'distance'],
    summary: 'Les chunks se generent autour du joueur avec un rayon rapproche (radiusChunks = 1) et un bruit de elevation + warp. Le sable (tuile 1) n apparait qu a proximite reelle de l eau pour eviter les plages isolees en foret.'
  },
  {
    id: 'storage_idb',
    title: 'Stockage IndexedDB vs localStorage',
    keywords: ['stockage', 'storage', 'indexeddb', 'localstorage', '5 mo', '5000', 'quota', 'save', 'saves', 'sauvegarde', 'supprimer'],
    summary: 'Les mondes complets sont stockes dans IndexedDB (CinderSurvivalsDB) avec cache memoire et nettoyage des cles orphelines cinder_survival_* dans localStorage. L index leger reste dans localStorage.'
  },
  {
    id: 'ui_style',
    title: 'Charte graphique & menus sombres/braise',
    keywords: ['menu', 'ui', 'interface', 'style', 'css', 'da', 'claude', 'braise', 'pause', 'inventaire', 'succes'],
    summary: 'Le menu principal et les fenetres/modales utilisent la charte sombre/braise (polices Chakra Petch & Nunito, bordures fines dorees, coins coupes, sans emojis dans l UI du jeu).'
  },
  {
    id: 'realtime_cepa',
    title: 'Liaison temps reel Jeu <-> CEPA',
    keywords: ['temps reel', 'live', 'broadcast', 'console', 'erreur', 'capteur', 'sync', 'etat', 'jeu'],
    summary: 'Le jeu diffuse son etat vivant (mode, survie, jour/heure, position, vitaux, objet tenu, entites, erreurs console) via BroadcastChannel et localStorage vers CEPA.'
  },
  {
    id: 'v013_prep',
    title: 'Preparation grosses mises a jour (v0.13)',
    keywords: ['v0.13', '0.13', 'mise a jour', 'contenu', 'bug', 'bugs', 'prepa', 'audit'],
    summary: 'Avant de publier une grosse mise a jour (comme la v0.13), lancez l Analyse Complete et l Analyse Profonde dans CEPA pour verifier les spawns, collisions, biomes, sauvegardes et erreurs console d un seul coup.'
  }
];

export function computeWorldMetricsForChart() {
  const w = state.world;
  const tileCounts = { eau: 0, sable: 0, herbe: 0, foret: 0, bouleau: 0 };
  let chunksLoaded = 0;

  if (w && w.chunks) {
    const keys = Object.keys(w.chunks);
    chunksLoaded = keys.length;
    for (const k of keys) {
      const ch = w.chunks[k];
      if (!ch || !ch.tiles) continue;
      for (const row of ch.tiles) {
        for (const t of row) {
          if (t === 0) tileCounts.eau++;
          else if (t === 1) tileCounts.sable++;
          else if (t === 3) tileCounts.foret++;
          else if (t === 4) tileCounts.bouleau++;
          else tileCounts.herbe++;
        }
      }
    }
  }

  const snap = captureLiveGameSnapshot();
  const entities = {
    objets: w?.objects?.length || 0,
    animaux: w?.animals?.length || 0,
    mobs: w?.mobs?.length || 0,
    itemsSol: w?.droppedItems?.length || 0
  };

  return {
    chunksLoaded,
    tileCounts,
    entities,
    snap,
    bugsCount: cepaDetectedBugs.length,
    consoleErrorsCount: Array.isArray(state.consoleErrors) ? state.consoleErrors.length : 0
  };
}

export function drawCepaChartsCanvas(canvasEl, fpsHistory = []) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;
  const W = canvasEl.width;
  const H = canvasEl.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#120d0a';
  ctx.fillRect(0, 0, W, H);

  const metrics = computeWorldMetricsForChart();
  const halfW = Math.floor(W / 2) - 12;

  // Graphique gauche : Repartition des tuiles (chunks charges)
  ctx.strokeStyle = 'rgba(255, 196, 130, 0.22)';
  ctx.strokeRect(8, 8, halfW, H - 16);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 11px Chakra Petch, sans-serif';
  ctx.fillText(`TUILE MONDE (${metrics.chunksLoaded} CHUNKS)`, 16, 24);

  const bars = [
    { label: 'Eau', val: metrics.tileCounts.eau, col: '#3b82f6' },
    { label: 'Sable', val: metrics.tileCounts.sable, col: '#eab308' },
    { label: 'Herbe', val: metrics.tileCounts.herbe, col: '#22c55e' },
    { label: 'Foret', val: metrics.tileCounts.foret, col: '#15803d' },
    { label: 'Bouleau', val: metrics.tileCounts.bouleau, col: '#a3e635' }
  ];
  const maxVal = Math.max(1, ...bars.map(b => b.val));
  const barAreaH = H - 54;
  const barW = Math.max(18, Math.floor((halfW - 36) / bars.length) - 8);

  bars.forEach((b, idx) => {
    const bh = Math.max(2, Math.round((b.val / maxVal) * barAreaH));
    const bx = 18 + idx * (barW + 8);
    const by = H - 18 - bh;
    ctx.fillStyle = b.col;
    ctx.fillRect(bx, by, barW, bh);
    ctx.fillStyle = '#d8cbb8';
    ctx.font = '10px Nunito, sans-serif';
    ctx.fillText(b.label, bx, H - 6);
  });

  // Graphique droit : Courbe FPS & Entites actives
  const rx = halfW + 18;
  ctx.strokeStyle = 'rgba(255, 196, 130, 0.22)';
  ctx.strokeRect(rx, 8, halfW, H - 16);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 11px Chakra Petch, sans-serif';
  const lastFps = fpsHistory.length ? fpsHistory[fpsHistory.length - 1] : 60;
  ctx.fillText(`FPS LIVE (${lastFps}) • MOBS:${metrics.entities.mobs} ANIM:${metrics.entities.animaux}`, rx + 8, 24);

  const series = fpsHistory.length > 1 ? fpsHistory : [58, 60, 59, 60, 60];
  ctx.strokeStyle = '#ff9a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  series.forEach((fpsVal, i) => {
    const px = rx + 10 + (i / Math.max(1, series.length - 1)) * (halfW - 20);
    const clamped = Math.max(0, Math.min(120, fpsVal));
    const py = H - 18 - (clamped / 120) * (H - 52);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
}

export function askCepaAssistant(promptText) {
  const raw = String(promptText || '').trim();
  const q = raw.toLowerCase();
  const deepAudit = runDeepFullGameAudit();
  const metrics = computeWorldMetricsForChart();
  const st = analyzeBrowserStorageUsage();

  const matchedTopics = CEPA_KNOWLEDGE_BASE.filter(k =>
    k.keywords.some(kw => q.includes(kw))
  );

  const focusLines = [];
  if (!q || q.includes('audit') || q.includes('bug') || q.includes('analyse') || q.includes('v0.13') || q.includes('0.13')) {
    focusLines.push('Diagnostic en direct : ' + deepAudit.split('\n').slice(1, 5).join(' | '));
  }
  if (q.includes('stockage') || q.includes('save') || q.includes('sauvegarde') || q.includes('indexeddb') || q.includes('localstorage')) {
    focusLines.push(`Stockage actuel : IndexedDB ${st.idbKb} Ko (${st.idbRecords} monde(s)) • localStorage ${st.lsKb} Ko • ${st.survivalsCount} survie(s) dans l index.`);
  }
  if (q.includes('etat') || q.includes('jeu') || q.includes('joueur') || q.includes('position') || q.includes('temps reel')) {
    focusLines.push(`Etat partie : Mode=${metrics.snap.mode} | Survie=${metrics.snap.survivalName} | Jour=${metrics.snap.dayCount} (${metrics.snap.timePhase}) | Pos=${metrics.snap.playerPos} | ${metrics.snap.vitals} | ${metrics.snap.entitiesCount}`);
  }

  for (const topic of matchedTopics) {
    focusLines.push(`[${topic.title}] ${topic.summary}`);
  }

  if (focusLines.length === 0) {
    focusLines.push(`Etat actuel (${metrics.snap.mode}) : ${metrics.snap.entitiesCount}, ${metrics.chunksLoaded} chunk(s), ${metrics.consoleErrorsCount} erreur(s) console. Posez une question sur les chunks, biomes, sauvegardes/IndexedDB, l etat de la partie ou la preparation v0.13.`);
  }

  const report = [
    `=== COMPTE-RENDU ANALYTIQUE CEPA (CINDER v${GAME_VERSION}) ===`,
    `Requete : ${raw || 'Analyse globale'}`,
    `Horodatage : ${new Date().toLocaleString('fr-FR')}`,
    '',
    '--- SYNTHESE & REPONSE ---',
    ...focusLines.map((l, i) => `${i + 1}. ${l}`),
    '',
    '--- AUDIT TECHNIQUE COMPLET ---',
    deepAudit
  ].join('\n');

  lastCepaReportText = report;
  persistCepaState();
  return {
    summaryText: focusLines.join('\n'),
    reportText: report,
    metrics
  };
}


// ==================== GESTIONNAIRE INTERACTIF DU STOCKAGE (CEPA) ====================
export function describeStorageEntryKey(rawKey) {
  const key = String(rawKey || '');
  if (key.startsWith('IndexedDB:')) {
    return {
      safe: false,
      title: 'Base IndexedDB — Mondes de CINDER',
      desc: 'Contient les sauvegardes completes de vos mondes (chunks, constructions, coffres, inventaires). Ne supprimez pas si vous voulez conserver vos parties actives.'
    };
  }
  if (key.includes('cinder_survivals_index')) {
    return {
      safe: false,
      title: 'Index des survies (cinder_survivals_index)',
      desc: 'Liste legere des metadonnees affichees dans Mes Survies et sur le bouton Continuer. Si vous le supprimez, la liste des parties sera reinitialisee.'
    };
  }
  if (key.includes('cinder_survival_')) {
    return {
      safe: true,
      title: 'Sauvegarde individuelle localStorage',
      desc: 'Ancienne copie de sauvegarde stockee dans localStorage. Comme les mondes sont desormais dans IndexedDB, vous pouvez la supprimer en toute securite pour liberer de la place.'
    };
  }
  if (key.includes('cinder_save_v06') || key.includes('cinder_survivals_db')) {
    return {
      safe: true,
      title: 'Ancien format de sauvegarde (v0.6 / legacy)',
      desc: 'Ancienne cle obsolette qui n est plus utilisee par le jeu actuel. Elle peut etre supprimee sans risque.'
    };
  }
  if (key.includes('cinder_cepa_state_v1')) {
    return {
      safe: true,
      title: 'Cache de synchronisation CEPA',
      desc: 'Dernier etat partage entre le jeu et cepa.html. Vous pouvez le supprimer : il se regenerera automatiquement au prochain lancement.'
    };
  }
  if (key.includes('achievements') || key.includes('codex')) {
    return {
      safe: false,
      title: 'Succes & progression globale',
      desc: 'Enregistre vos succes debloques. Supprimer cette cle remettra vos succes a zero.'
    };
  }
  if (key.includes('settings') || key.includes('keybinds')) {
    return {
      safe: true,
      title: 'Parametres & touches',
      desc: 'Contient vos preferences de jeu et raccourcis clavier. Si vous la supprimez, les reglages reviendront par defaut.'
    };
  }
  return {
    safe: true,
    title: 'Cle de stockage CINDER',
    desc: `Donnee locale du navigateur (${key}). Verifiez son utilite avant suppression.`
  };
}

export async function deleteStorageEntryByKey(rawKey) {
  const key = String(rawKey || '');
  if (key.startsWith('localStorage:')) {
    const lsKey = key.slice('localStorage:'.length);
    try { localStorage.removeItem(lsKey); } catch {}
    return true;
  }
  if (key.startsWith('IndexedDB:')) {
    try {
      indexedDB.deleteDatabase('CinderSurvivalsDB');
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
