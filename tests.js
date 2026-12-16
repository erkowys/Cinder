import { GAME_VERSION, TILE_SIZE, ITEMS, TREASURE_CHEST_CONFIG } from './data.js';
import { dom, state, mouse } from './state.js';
import { makeObject } from './world.js';
import { runIsolatedSaveQuotaTest, migrateLegacyCabinChestsOnce } from './saves.js';
import { normalizeItemDurability, countItem } from './inventory.js';
import { generateTreasureChestItems, openTreasureMapModal, closeTreasureMapModal } from './treasure.js';
import { tryShovelDig, tryShovelRefill } from './holes.js';
import { getBuildPreview, breakWorldObjectAtIndex } from './combat.js';
import { renderGame } from './render.js';

const DIAG_SYNC_KEY = 'cinder_game_diag_state';
let diagnosticResults = [];

export function getDiagnosticResults() {
  return diagnosticResults;
}

function persistDiagState() {
  try {
    localStorage.setItem(DIAG_SYNC_KEY, JSON.stringify({
      version: GAME_VERSION,
      updatedAt: Date.now(),
      results: diagnosticResults
    }));
  } catch {}
}

export function syncDiagnosticsFromStorage(containerEl, badgeEl = null) {
  try {
    const raw = localStorage.getItem(DIAG_SYNC_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.results)) return false;
    diagnosticResults = parsed.results;
    renderDiagnosticsInto(containerEl);
    if (badgeEl) {
      const dt = new Date(parsed.updatedAt || Date.now()).toLocaleTimeString('fr-FR');
      badgeEl.textContent = `Synchronise avec le state du jeu (v${parsed.version || GAME_VERSION} • ${dt})`;
    }
    return true;
  } catch {
    return false;
  }
}

export function renderDiagnosticsInto(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  for (const t of diagnosticResults) {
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
}

function createSandboxEnvironment() {
  const slots = Array(24).fill(null);
  slots[0] = { id: 'wood_wall', count: 5 };
  slots[1] = { id: 'wood_shovel', count: 1, durability: 40 };
  slots[2] = { id: 'treasure_map', count: 1, tx: 10, ty: 10, found: false };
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
    profileName: 'Sandbox',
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

export async function runAllDiagnostics(targetContainer = null, badgeEl = null) {
  const container = targetContainer || dom.settingsTestsList;
  const stepDelay = ms => new Promise(r => setTimeout(r, ms));

  diagnosticResults = [
    { id: 'console_mouse', name: 'Console du jeu, Clic Gauche / Droit & Rendu', status: 'pending', detail: 'Verification console & simulation souris...' },
    { id: 'chest_break_drop', name: 'Casse de coffre : drop flottant au sol + 1 Bois (0 cadavre)', status: 'pending', detail: 'En attente de test...' },
    { id: 'cabin_chest_once', name: 'Restauration unique des coffres de cabane (sans reset abusif)', status: 'pending', detail: 'En attente de test...' },
    { id: 'saves_quota', name: 'Sauvegardes separees & detection QuotaExceededError', status: 'pending', detail: 'En attente de test...' }
  ];
  renderDiagnosticsInto(container);
  persistDiagState();
  await stepDelay(180);

  const prevWorld = state.world;
  const prevPlayer = state.player;
  const prevMode = state.mode;
  const prevPaused = state.paused;
  const prevDead = state.isDead;
  const prevActiveMap = state.activeMap;
  const prevScreenShake = state.screenShake;
  const prevMouse = { x: mouse.x, y: mouse.y, down: mouse.down, rightDown: mouse.rightDown };

  // Test 1 : Console + Clic Gauche / Clic Droit / ContextMenu + getBuildPreview + trous + rendu
  try {
    if (state.consoleErrors.length > 0) {
      const first = state.consoleErrors[0];
      throw new Error(`[${first.source}] ${first.msg}`);
    }

    const sb = createSandboxEnvironment();
    state.world = sb.world;
    state.player = sb.player;
    state.mode = 'menu';
    state.paused = false;
    state.isDead = false;
    mouse.x = (dom.canvas ? dom.canvas.width : 800) / 2 + 48;
    mouse.y = (dom.canvas ? dom.canvas.height : 600) / 2;

    // Verifier getBuildPreview()
    const preview = getBuildPreview();
    if (!preview || preview.placeType !== 'wood_wall') {
      throw new Error('getBuildPreview() a echoue sur wood_wall');
    }

    // Si on est sur la page principale avec dom.canvas, tester reellement Clic Gauche, Clic Droit et blocage contextmenu !
    if (dom.canvas) {
      state.mode = 'playing';
      mouse.down = false;
      mouse.rightDown = false;
      dom.canvas.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true }));
      const leftWorked = mouse.down === true;
      window.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }));

      const ctxEv = new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true });
      dom.canvas.dispatchEvent(ctxEv);
      const ctxBlocked = ctxEv.defaultPrevented === true;

      dom.canvas.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true, cancelable: true }));
      const rightWorked = mouse.rightDown === true && sb.world.objects.some(o => o.type === 'wood_wall');
      window.dispatchEvent(new MouseEvent('mouseup', { button: 2, bubbles: true }));

      state.mode = 'menu';
      if (!leftWorked) throw new Error('Clic gauche (mousedown button 0) non detecte sur le canvas');
      if (!ctxBlocked) throw new Error('Menu contextuel navigateur non bloque sur Clic Droit');
      if (!rightWorked) throw new Error('Clic droit (pose / utilisation) non declenche sur le canvas');
    }

    // Carte au tresor + trous
    openTreasureMapModal(sb.player.slots[2]);
    closeTreasureMapModal();

    const dug = tryShovelDig(72, 24, ITEMS.wood_shovel);
    if (!dug) throw new Error('tryShovelDig() a echoue');
    sb.world.holes['1,0'].open = true;
    const refilled = tryShovelRefill(72, 24);
    if (!refilled) throw new Error('tryShovelRefill() a echoue');

    // Cycle de rendu complet
    const offCv = document.createElement('canvas');
    offCv.width = 320;
    offCv.height = 200;
    const offCtx = offCv.getContext('2d');
    renderGame(offCtx, offCv, {
      world: sb.world, player: sb.player, camera: { x: 24, y: 24, zoom: 1.5 },
      timeOfDay: 0.78, now: performance.now(), shake: 0, preview,
      isMenu: false, activeRoofKeys: new Set(), roofAlpha: 1, holdingRoof: false,
      interiorKeys: new Set(), enclosedAlpha: 0, underRoof: false, graphicsUltra: true, lockedMob: null
    });

    if (state.consoleErrors.length > 0) {
      const latest = state.consoleErrors[state.consoleErrors.length - 1];
      throw new Error(`[${latest.source}] ${latest.msg}`);
    }

    diagnosticResults[0].status = 'pass';
    diagnosticResults[0].detail = `0 erreur console • Clic Gauche/Droit, Trous, Carte & Rendu OK (v${GAME_VERSION})`;
  } catch (e) {
    diagnosticResults[0].status = 'fail';
    diagnosticResults[0].detail = e?.message || String(e);
  } finally {
    state.world = prevWorld;
    state.player = prevPlayer;
    state.mode = prevMode;
    state.paused = prevPaused;
    state.isDead = prevDead;
    state.activeMap = prevActiveMap;
    state.screenShake = prevScreenShake;
    mouse.x = prevMouse.x;
    mouse.y = prevMouse.y;
    mouse.down = prevMouse.down;
    mouse.rightDown = prevMouse.rightDown;
  }
  diagnosticResults[1].detail = 'Test casse de coffre & items flottants...';
  renderDiagnosticsInto(container);
  persistDiagState();
  await stepDelay(180);

  // Test 2 : Simulation reelle de la casse d'un coffre
  try {
    const sb = createSandboxEnvironment();
    state.world = sb.world;
    state.player = sb.player;
    state.mode = 'menu';

    const chest = makeObject('chest', 2, 1, 0);
    chest.items[0] = { id: 'flint', count: 3 };
    chest.items[1] = { id: 'berry', count: 4 };
    sb.world.objects.push(chest);

    const woodBefore = countItem('wood');
    const broke = breakWorldObjectAtIndex(0);
    if (!broke) throw new Error('breakWorldObjectAtIndex(0) a retourne false');
    if (sb.world.corpses.length !== 0) {
      throw new Error(`Bug cadavre detecte : ${sb.world.corpses.length} cadavre(s) cree(s)`);
    }
    if (sb.world.droppedItems.length !== 2) {
      throw new Error(`Attendu 2 items flottants au sol, trouve ${sb.world.droppedItems.length}`);
    }
    if (sb.world.droppedItems[0].life !== 10.0) {
      throw new Error('Despawn 10s manquant sur les items du coffre');
    }
    if (countItem('wood') !== woodBefore + 1) {
      throw new Error('Attendu +1 Bois apres casse du coffre');
    }

    diagnosticResults[1].status = 'pass';
    diagnosticResults[1].detail = 'Coffre casse -> 0 cadavre, 2 items flottants (despawn 10s) + 1 Bois rendu';
  } catch (e) {
    diagnosticResults[1].status = 'fail';
    diagnosticResults[1].detail = e?.message || String(e);
  } finally {
    state.world = prevWorld;
    state.player = prevPlayer;
    state.mode = prevMode;
    state.screenShake = prevScreenShake;
  }
  diagnosticResults[2].detail = 'Test restauration unique coffre cabane...';
  renderDiagnosticsInto(container);
  persistDiagState();
  await stepDelay(180);

  // Test 3 : Restauration unique des coffres de cabane
  try {
    const sb = createSandboxEnvironment();
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        sb.world.floors[`${10 + dx},${10 + dy}`] = { type: 'wood_floor', hp: 100, maxHp: 100, naturalStructure: true };
      }
    }
    const cx = 9 * TILE_SIZE + TILE_SIZE / 2;
    const cy = 9 * TILE_SIZE + TILE_SIZE / 2;
    sb.world.corpses.push({
      id: 999, x: cx, y: cy, isAncient: false,
      items: [{ id: 'treasure_map', count: 1, tx: 25, ty: 25, found: false }, { id: 'wood', count: 6 }]
    });
    const fakeRec = { isBasePlate: false, cabinChestFixV01211: false };

    const firstRun = migrateLegacyCabinChestsOnce(sb.world, fakeRec);
    if (!firstRun || !fakeRec.cabinChestFixV01211) {
      throw new Error('Migration unique non declenchee');
    }
    if (sb.world.corpses.length !== 0) {
      throw new Error('Cadavre accidentel de cabane non nettoye');
    }
    const restored = sb.world.objects.find(o => o.type === 'chest' && o.gx === 9 && o.gy === 9);
    if (!restored || restored.items[0]?.id !== 'treasure_map') {
      throw new Error('Coffre de cabane non restaure');
    }

    sb.world.objects = [];
    const secondRun = migrateLegacyCabinChestsOnce(sb.world, fakeRec);
    if (secondRun || sb.world.objects.length !== 0) {
      throw new Error('La migration s est redeclenchee une deuxieme fois !');
    }

    diagnosticResults[2].status = 'pass';
    diagnosticResults[2].detail = 'Coffre cabane restaure 1 seule fois, cadavre nettoye, 0 reset abusif';
  } catch (e) {
    diagnosticResults[2].status = 'fail';
    diagnosticResults[2].detail = e?.message || String(e);
  }
  diagnosticResults[3].detail = 'Test sauvegarde isolee & quota navigateur...';
  renderDiagnosticsInto(container);
  persistDiagState();
  await stepDelay(180);

  // Test 4 : Sauvegardes separees + detection QuotaExceededError
  try {
    const saveRes = runIsolatedSaveQuotaTest();
    if (!saveRes.ok) throw new Error(saveRes.error || 'Echec test sauvegarde');

    const rawSword = { id: 'stone_sword_birch', count: 1 };
    normalizeItemDurability(rawSword);
    if (rawSword.durability !== ITEMS.stone_sword_birch.maxDurability) {
      throw new Error('normalizeItemDurability incoherent avec data.js');
    }
    const chestItems = generateTreasureChestItems();
    if (!chestItems[0] || !TREASURE_CHEST_CONFIG.specialCandidates.includes(chestItems[0].id)) {
      throw new Error('Coffre au tresor invalide');
    }

    diagnosticResults[3].status = 'pass';
    diagnosticResults[3].detail = `${saveRes.detail} + durabilites centralisees OK`;
  } catch (e) {
    diagnosticResults[3].status = 'fail';
    diagnosticResults[3].detail = e?.message || String(e);
  }
  renderDiagnosticsInto(container);
  persistDiagState();
  if (badgeEl) {
    const dt = new Date().toLocaleTimeString('fr-FR');
    badgeEl.textContent = `Tests termines & synchronises avec le state du jeu (v${GAME_VERSION} • ${dt})`;
  }
  return diagnosticResults;
}
