import {
  GAME_VERSION, TILE_SIZE, ITEMS, RECIPES, CODEX_ENTITIES, COOK_TIME_PER_ITEM, PURIFY_TIME_PER_ITEM
} from './data.js';
import {
  createWorld, createBasePlateWorld, makeObject, markObjectGridDirty, migrateLegacyTilesToChunks, ensureChunksAround, syncNextObjId, getBiomeNameAt, isBlocked, getTileAt
} from './world.js';
import {
  SURVIVALS_DB_KEY, SURVIVALS_INDEX_KEY, SURVIVAL_ITEM_PREFIX, LEGACY_V06_KEY, BASEPLATE_ID, BASE_ZOOM,
  dom, state, callbacks, closeAllModals, addFloatingText
} from './state.js';
import { showGameToast } from './toasts.js';
import { saveGlobalAchievements, saveBestiarySettings } from './codex.js';
import { KEYBIND_ACTIONS, getPresetKeybinds, saveKeybinds } from './keybinds.js';
import { ensureDurabilityOnSlots, ensurePlayerArmor } from './inventory.js';
import {
  getCachedSurvivalRecord, setCachedSurvivalRecord, removeCachedSurvivalRecord,
  idbPutSurvival, idbDeleteSurvival, initAndHydrateSurvivalsFromIdb, purgeOrphanedLocalStorageSurvivals
} from './db.js';

let quotaToastCooldownAt = 0;

function survivalStorageKey(id) {
  return SURVIVAL_ITEM_PREFIX + id;
}

function buildMetaFromRecord(rec) {
  return {
    id: rec.id,
    name: rec.name || 'Survie',
    isBasePlate: Boolean(rec.isBasePlate),
    version: rec.version || GAME_VERSION,
    updatedAt: rec.updatedAt || Date.now(),
    dayCount: rec.dayCount || 1,
    profileName: rec.world?.profileName || (rec.isBasePlate ? 'Base Plate' : 'Survie'),
    isDead: Boolean(rec.isDead)
  };
}

export function notifyStorageQuotaError(reason = 'QuotaExceededError', showUi = true) {
  state.storageQuotaError = { reason, at: Date.now() };
  if (!showUi) return;
  if (dom.storageQuotaMsg) {
    dom.storageQuotaMsg.textContent = 'Limite de stockage du navigateur atteinte : sauvegarde auto bloquee ! Exportez votre partie en .json.';
  }
  if (dom.storageQuotaBanner) dom.storageQuotaBanner.classList.remove('hidden');
  const now = Date.now();
  if (now - quotaToastCooldownAt > 15000) {
    quotaToastCooldownAt = now;
    showGameToast('SAUVEGARDE BLOQUEE', 'Stockage navigateur plein — Exportez en .json !', 'chest', true);
  }
}

export function clearStorageQuotaError() {
  state.storageQuotaError = null;
  if (dom.storageQuotaBanner) dom.storageQuotaBanner.classList.add('hidden');
}

export function writeStorageSafe(key, serializedValue, showUi = true, customStorage = null) {
  const store = customStorage || localStorage;
  try {
    store.setItem(key, serializedValue);
    if (!customStorage && state.storageQuotaError) clearStorageQuotaError();
    return { ok: true };
  } catch (err) {
    const isQuota = err && (
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err.code === 22 ||
      err.code === 1014
    );
    const reason = isQuota ? 'QuotaExceededError' : (err?.message || 'StorageWriteError');
    if (!customStorage) notifyStorageQuotaError(reason, showUi);
    return { ok: false, reason, isQuota };
  }
}

function readIndexRaw() {
  try {
    const raw = localStorage.getItem(SURVIVALS_INDEX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) return parsed;
    }
  } catch {}
  return null;
}

function writeIndex(indexObj, showUi = true) {
  return writeStorageSafe(SURVIVALS_INDEX_KEY, JSON.stringify(indexObj), showUi);
}

export function readSingleSurvivalRecord(id) {
  if (!id) return null;
  const cached = getCachedSurvivalRecord(id);
  if (cached && cached.world && cached.player) return cached;
  try {
    const raw = localStorage.getItem(survivalStorageKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.world && parsed.player) {
      setCachedSurvivalRecord(parsed);
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeSingleSurvivalRecord(rec, showUi = true) {
  if (!rec || !rec.id) return { ok: false, reason: 'InvalidRecord' };
  setCachedSurvivalRecord(rec);

  // Sauvegarde asynchrone dans IndexedDB (grande capacite disque)
  idbPutSurvival(rec).then(idbRes => {
    if (idbRes && !idbRes.ok && idbRes.isQuota) {
      notifyStorageQuotaError('QuotaExceededError', showUi);
    } else if (idbRes && idbRes.ok && state.storageQuotaError) {
      clearStorageQuotaError();
    }
  });

  // Mettre a jour l'index leger (metadonnees uniquement)
  const idxObj = readIndexRaw() || { basePlateVersion: GAME_VERSION, items: [] };
  const meta = buildMetaFromRecord(rec);
  const pos = idxObj.items.findIndex(m => m.id === rec.id);
  if (pos !== -1) idxObj.items[pos] = meta;
  else if (rec.isBasePlate) idxObj.items.unshift(meta);
  else idxObj.items.push(meta);
  if (rec.isBasePlate) idxObj.basePlateVersion = GAME_VERSION;
  return writeIndex(idxObj, showUi);
}

export async function deleteSingleSurvivalRecord(id) {
  if (!id) return;
  removeCachedSurvivalRecord(id);
  try { localStorage.removeItem(survivalStorageKey(id)); } catch {}
  const idxObj = readIndexRaw();
  if (idxObj) {
    idxObj.items = idxObj.items.filter(m => m.id !== id);
    writeIndex(idxObj, false);
    const keepSet = new Set(idxObj.items.map(m => m.id));
    purgeOrphanedLocalStorageSurvivals(SURVIVAL_ITEM_PREFIX, keepSet);
  } else {
    purgeOrphanedLocalStorageSurvivals(SURVIVAL_ITEM_PREFIX, null);
  }
  await idbDeleteSurvival(id);
}

export async function hydrateSurvivalsDatabase(onAfterSync = null) {
  const res = await initAndHydrateSurvivalsFromIdb(SURVIVAL_ITEM_PREFIX, () => {
    if (typeof onAfterSync === 'function') onAfterSync();
  });
  const idxObj = readIndexRaw();
  if (idxObj && Array.isArray(idxObj.items)) {
    const keepSet = new Set(idxObj.items.map(m => m.id));
    purgeOrphanedLocalStorageSurvivals(SURVIVAL_ITEM_PREFIX, keepSet);
  }
  return res;
}

function migrateLegacyStorageIfNeeded() {
  let idxObj = readIndexRaw();
  if (!idxObj) {
    idxObj = { basePlateVersion: null, items: [] };
    try {
      const legacyDbRaw = localStorage.getItem(SURVIVALS_DB_KEY);
      if (legacyDbRaw) {
        const parsed = JSON.parse(legacyDbRaw);
        if (parsed && Array.isArray(parsed.survivals)) {
          idxObj.basePlateVersion = parsed.basePlateVersion || null;
          for (const rec of parsed.survivals) {
            if (!rec || !rec.id || !rec.world || !rec.player) continue;
            const wRes = writeStorageSafe(survivalStorageKey(rec.id), JSON.stringify(rec), false);
            if (wRes.ok) idxObj.items.push(buildMetaFromRecord(rec));
          }
        }
        if (idxObj.items.length > 0) {
          localStorage.removeItem(SURVIVALS_DB_KEY);
        }
      }
    } catch {}
  }

  try {
    const legacyRaw = localStorage.getItem(LEGACY_V06_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw);
      if (leg && leg.world && leg.player) {
        const migRec = {
          id: 'surv_migrated_v06_' + Date.now(),
          name: 'Survie importee (v0.6)',
          isBasePlate: false, version: GAME_VERSION, updatedAt: Date.now(),
          dayCount: leg.dayCount || 1, timeOfDay: leg.timeOfDay ?? 0.08, isDead: Boolean(leg.isDead),
          player: leg.player, world: leg.world
        };
        const wRes = writeStorageSafe(survivalStorageKey(migRec.id), JSON.stringify(migRec), false);
        if (wRes.ok) idxObj.items.push(buildMetaFromRecord(migRec));
      }
      localStorage.removeItem(LEGACY_V06_KEY);
    }
  } catch {}

  const bpIdx = idxObj.items.findIndex(m => m.id === BASEPLATE_ID);
  if (idxObj.basePlateVersion !== GAME_VERSION || bpIdx === -1 || !readSingleSurvivalRecord(BASEPLATE_ID)) {
    const freshBP = createBasePlateRecord();
    writeStorageSafe(survivalStorageKey(BASEPLATE_ID), JSON.stringify(freshBP), false);
    if (bpIdx !== -1) idxObj.items.splice(bpIdx, 1);
    idxObj.items.unshift(buildMetaFromRecord(freshBP));
    idxObj.basePlateVersion = GAME_VERSION;
    writeIndex(idxObj, false);
  } else if (bpIdx > 0) {
    const [bpMeta] = idxObj.items.splice(bpIdx, 1);
    idxObj.items.unshift(bpMeta);
    writeIndex(idxObj, false);
  } else {
    writeIndex(idxObj, false);
  }
  return idxObj;
}

export function formatExportStatusText() {
  if (!state.lastExportAt) return { text: 'Dernier export : Jamais exportee', warn: true };
  const mins = Math.floor((Date.now() - state.lastExportAt) / 60000);
  if (mins < 1) return { text: 'Dernier export : A l instant', warn: false };
  if (mins < 60) return { text: `Dernier export : il y a ${mins} min`, warn: mins >= 20 };
  const hrs = Math.floor(mins / 60);
  return { text: `Dernier export : il y a ${hrs} h`, warn: true };
}

export function updatePauseExportStatus() {
  if (!dom.pauseExportStatusEl) return;
  const st = formatExportStatusText();
  dom.pauseExportStatusEl.textContent = st.text;
  dom.pauseExportStatusEl.classList.toggle('warn', st.warn);
}

export function buildCurrentSurvivalRecord() {
  if (!state.world || !state.player || !state.currentSurvivalId) return null;
  const targetWorld = state.overworldBackup || state.world;
  return {
    id: state.currentSurvivalId,
    eyemenUnleashed: Boolean(state.eyemenUnleashed),
    name: state.currentSurvivalName,
    isBasePlate: state.isCurrentBasePlate,
    version: GAME_VERSION,
    updatedAt: Date.now(),
    dayCount: state.dayCount,
    timeOfDay: state.timeOfDay,
    isDead: state.isDead,
    discovered: [...state.discoveredSet],
    seenMaterials: [...state.seenMaterials],
    unlockedRecipes: [...state.unlockedRecipes],
    cabinChestFixV01211: Boolean(state.cabinChestFixV01211),
    tutorialStep: state.tutorialStep,
    tutorialDismissed: state.tutorialDismissed,
    uiMemory: state.uiMemory,
    player: {
      x: state.player.x, y: state.player.y, hp: state.player.hp, hunger: state.player.hunger, thirst: state.player.thirst, oxygen: state.player.oxygen,
      slots: state.player.slots, armor: state.player.armor || { helmet: null, chestplate: null, leggings: null, offhand: null }, selectedSlot: state.player.selectedSlot,
      spawnX: state.player.spawnX, spawnY: state.player.spawnY, spawnBedId: state.player.spawnBedId
    },
    world: {
      seed: targetWorld.seed, profileIndex: targetWorld.profileIndex ?? 0, profileName: targetWorld.profileName,
      isBasePlate: state.isCurrentBasePlate, spawnX: targetWorld.spawnX, spawnY: targetWorld.spawnY,
      chunks: targetWorld.chunks, floors: targetWorld.floors, roofs: targetWorld.roofs,
      holes: targetWorld.holes || {}, treasures: targetWorld.treasures || [], waypoints: targetWorld.waypoints || [], saplings: targetWorld.saplings || [], droppedItems: targetWorld.droppedItems || [],
      tilledPlots: targetWorld.tilledPlots || {}, mineEntrances: targetWorld.mineEntrances || [], thrownSpears: targetWorld.thrownSpears || [],
      objects: targetWorld.objects, animals: targetWorld.animals, corpses: targetWorld.corpses, mobs: targetWorld.mobs
    }
  };
}

export function exportCurrentSurvivalFromGame() {
  if (!state.currentSurvivalId) return;
  saveCurrentSurvival(false);
  const rec = buildCurrentSurvivalRecord() || readSingleSurvivalRecord(state.currentSurvivalId);
  if (!rec) return;
  exportSurvivalRecord(rec);
  state.lastExportAt = Date.now();
  state.playTimeSinceExport = 0;
  saveBestiarySettings();
  updatePauseExportStatus();
  showGameToast('Sauvegarde exportee', rec.name + ' (.json)', 'chest', false);
}

export function exportFullBackup() {
  if (state.mode === 'playing') saveCurrentSurvival(false);
  const idxObj = readSurvivalsIndex();
  const userSurvivals = [];
  for (const meta of idxObj.items) {
    if (meta.isBasePlate) continue;
    const rec = readSingleSurvivalRecord(meta.id);
    if (rec) userSurvivals.push(rec);
  }
  const payload = {
    cinderFullBackup: true,
    version: GAME_VERSION,
    exportedAt: Date.now(),
    survivals: userSurvivals,
    achievements: [...state.unlockedAchievements],
    settings: {
      notifs: state.bestiaryNotifsEnabled,
      sortedAch: state.achievementsSortedMode,
      graphicsUltra: state.graphicsUltra,
      backupReminder: state.backupReminderEnabled,
      autoExport: state.autoExportOnMenu
    },
    keybinds: state.keybinds
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinder-sauvegarde-complete-v${GAME_VERSION}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  state.lastExportAt = Date.now();
  state.playTimeSinceExport = 0;
  saveBestiarySettings();
  updatePauseExportStatus();
  showGameToast('Sauvegarde complete exportee', `${payload.survivals.length} survie(s) + succes`, 'chest', false);
}

export function createBasePlateRecord() {
  const bpWorld = createBasePlateWorld();
  const slots = Array(24).fill(null);
  slots[0] = { id: 'stone_sword', count: 1 };
  slots[1] = { id: 'club', count: 1 };
  slots[2] = { id: 'flint_axe', count: 1 };
  slots[3] = { id: 'flint_pick', count: 1 };
  slots[4] = { id: 'bow', count: 1 };
  slots[5] = { id: 'torch', count: 4 };
  slots[6] = { id: 'arrow', count: 32 };
  slots[7] = { id: 'big_canteen_2', count: 1 };
  slots[8] = { id: 'mutton_raw', count: 6 };
  slots[9] = { id: 'beef_raw', count: 6 };
  slots[10] = { id: 'coal', count: 8 };
  slots[11] = { id: 'wood', count: 32 };
  slots[12] = { id: 'stone', count: 32 };
  slots[13] = { id: 'flint', count: 16 };
  slots[14] = { id: 'bone', count: 16 };
  slots[15] = { id: 'wool', count: 8 };
  slots[16] = { id: 'leather', count: 8 };
  slots[17] = { id: 'wood_pick', count: 1 };
  slots[18] = { id: 'canteen_empty', count: 1 };
  slots[19] = { id: 'hammer', count: 1 };
  slots[20] = { id: 'iron_spear', count: 1 };
  slots[21] = { id: 'iron_hoe', count: 1 };
  slots[22] = { id: 'watering_can', count: 1 };
  slots[23] = { id: 'bucket_water', count: 1 };

  const allDiscovered = [...Object.keys(ITEMS), ...CODEX_ENTITIES.map(e => e.id)];
  const allRecipes = RECIPES.map(r => `${r.station}:${r.output}`);
  return {
    id: BASEPLATE_ID,
    name: `Base Plate Villa (v${GAME_VERSION})`,
    isBasePlate: true,
    cabinChestFixV01211: true,
    version: GAME_VERSION,
    updatedAt: Date.now(),
    dayCount: 1,
    timeOfDay: 0.08,
    isDead: false,
    discovered: allDiscovered,
    unlockedRecipes: allRecipes,
    player: {
      x: bpWorld.spawnX, y: bpWorld.spawnY,
      hp: 100, hunger: 100, thirst: 100,
      slots, selectedSlot: 1,
      spawnX: bpWorld.spawnX, spawnY: bpWorld.spawnY, spawnBedId: bpWorld.spawnBedId
    },
    world: {
      seed: bpWorld.seed, profileIndex: bpWorld.profileIndex, profileName: bpWorld.profileName,
      isBasePlate: true, spawnX: bpWorld.spawnX, spawnY: bpWorld.spawnY,
      chunks: bpWorld.chunks, floors: bpWorld.floors, roofs: bpWorld.roofs,
      holes: bpWorld.holes || {}, treasures: bpWorld.treasures || [], waypoints: bpWorld.waypoints || [],
      saplings: bpWorld.saplings || [], droppedItems: bpWorld.droppedItems || [],
      tilledPlots: bpWorld.tilledPlots || {}, mineEntrances: bpWorld.mineEntrances || [], thrownSpears: bpWorld.thrownSpears || [],
      objects: bpWorld.objects, animals: bpWorld.animals, corpses: [], mobs: []
    }
  };
}

export function createNewSurvivalRecord(name) {
  const w = createWorld();
  const slots = Array(24).fill(null);
  slots[0] = { id: 'berry', count: 2 };
  return {
    id: 'surv_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
    name: name || 'Ma Survie',
    isBasePlate: false,
    cabinChestFixV01211: true,
    version: GAME_VERSION,
    updatedAt: Date.now(),
    dayCount: 1, timeOfDay: 0.08, isDead: false, tutorialStep: 0, tutorialDismissed: false,
    player: {
      x: w.spawnX, y: w.spawnY, hp: 100, hunger: 100, thirst: 100,
      slots, selectedSlot: 0, spawnX: w.spawnX, spawnY: w.spawnY, spawnBedId: null
    },
    world: {
      seed: w.seed, profileIndex: w.profileIndex, profileName: w.profileName,
      isBasePlate: false, spawnX: w.spawnX, spawnY: w.spawnY,
      chunks: w.chunks, floors: {}, roofs: {}, mineEntrances: w.mineEntrances || [], objects: w.objects, animals: w.animals, corpses: [], mobs: []
    }
  };
}

export function readSurvivalsIndex() {
  return migrateLegacyStorageIfNeeded();
}

export function readSurvivalsDB() {
  const idxObj = migrateLegacyStorageIfNeeded();
  const survivals = [];
  for (const meta of idxObj.items) {
    const rec = readSingleSurvivalRecord(meta.id);
    if (rec) survivals.push(rec);
  }
  return { basePlateVersion: idxObj.basePlateVersion, survivals };
}

export function saveCurrentSurvival(showFeedback = false) {
  if (state.mode !== 'playing' || !state.world || !state.player || !state.currentSurvivalId) return { ok: false };
  const record = buildCurrentSurvivalRecord();
  if (!record) return { ok: false };
  const res = writeSingleSurvivalRecord(record, true);
  if (res.ok && showFeedback) {
    addFloatingText(state.player.x, state.player.y - 28, 'Survie sauvegardee', '#72e69b');
  }
  return res;
}

export function launchSurvivalRecord(rec) {
  state.currentSurvivalId = rec.id;
  state.currentSurvivalName = rec.name;
  state.isCurrentBasePlate = Boolean(rec.isBasePlate);
  state.eyemenUnleashed = Boolean(rec.eyemenUnleashed);
  state.activeMine = null;
  state.overworldBackup = null;
  state.milkGame = null;
  state.eyemanDeathAnimTimer = 0;


  let sourceWorld = rec.world;
  const hasChunks = sourceWorld && sourceWorld.chunks && Object.keys(sourceWorld.chunks).length > 0;
  const hasObjects = sourceWorld && Array.isArray(sourceWorld.objects) && sourceWorld.objects.length > 0;
  if (rec.isBasePlate && (!hasChunks || !hasObjects)) {
    const freshBP = createBasePlateRecord();
    sourceWorld = freshBP.world;
    rec.player = freshBP.player;
    writeSingleSurvivalRecord(freshBP, false);
  }
  const migratedWorld = migrateLegacyTilesToChunks(sourceWorld);

  for (const obj of (migratedWorld.objects || [])) {
    if (obj.type === 'furnace') {
      if (obj.input === undefined) obj.input = null;
      if (obj.fuel === undefined) obj.fuel = null;
      if (obj.output === undefined) obj.output = null;
      if (obj.burnRemaining === undefined) obj.burnRemaining = (obj.fuelCharges || 0) * COOK_TIME_PER_ITEM;
      if (obj.burnMax === undefined) obj.burnMax = Math.max(COOK_TIME_PER_ITEM, obj.burnRemaining);
      if (obj.cookProgress === undefined) obj.cookProgress = 0;
    }
    if (obj.type === 'chest' && !Array.isArray(obj.items)) {
      obj.items = Array(18).fill(null);
    }
    if (obj.type === 'water_purifier') {
      if (obj.input === undefined) obj.input = null;
      if (obj.fuel === undefined) obj.fuel = null;
      if (obj.output === undefined) obj.output = null;
      if (obj.burnRemaining === undefined) obj.burnRemaining = 0;
      if (obj.burnMax === undefined) obj.burnMax = PURIFY_TIME_PER_ITEM;
      if (obj.purifyProgress === undefined) obj.purifyProgress = 0;
    }
  }

  const upgradedMobs = (migratedWorld.mobs || []).map(m => ({
    burnTimer: 0, burnTickTimer: 0, stunTimer: 0, spawnTimer: 0, spawnDuration: 1.15,
    raidCommitted: false, raidPath: null, raidPathTimer: 0, ...m
  }));

  const upgradedAnimals = (migratedWorld.animals || []).map(a => ({
    burnTimer: 0, burnTickTimer: 0, stunTimer: 0, ...a
  }));

  state.world = {
    ...migratedWorld,
    holes: migratedWorld.holes || {},
    treasures: migratedWorld.treasures || [],
    waypoints: migratedWorld.waypoints || [],
    saplings: migratedWorld.saplings || [],
    droppedItems: migratedWorld.droppedItems || [],
    tilledPlots: migratedWorld.tilledPlots || {},
    mineEntrances: migratedWorld.mineEntrances || [],
    thrownSpears: migratedWorld.thrownSpears || [],
    mobs: upgradedMobs, animals: upgradedAnimals,
    projectiles: [], footprints: [], particles: [], slashes: [], floatingTexts: []
  };
  syncNextObjId(state.world.objects, state.world.corpses, state.world.animals, state.world.mobs);
  const ranCabinFix = migrateLegacyCabinChestsOnce(state.world, rec);
  state.cabinChestFixV01211 = true;

  state.player = {
    x: rec.player.x, y: rec.player.y, speed: 175, radius: 14, angle: 0,
    hp: rec.player.hp ?? 100, maxHp: 100,
    hunger: rec.player.hunger ?? 100, maxHunger: 100,
    thirst: rec.player.thirst ?? 100, maxThirst: 100,
    oxygen: rec.player.oxygen ?? 15, maxOxygen: 15,
    swingTimer: 0, attackCooldown: 0, hurtTimer: 0, stepDist: 0, stepSide: 1,
    slots: rec.player.slots || Array(24).fill(null),
    armor: rec.player.armor || { helmet: null, chestplate: null, leggings: null, offhand: null },
    selectedSlot: rec.player.selectedSlot || 0,
    spawnX: rec.player.spawnX ?? state.world.spawnX, spawnY: rec.player.spawnY ?? state.world.spawnY,
    spawnBedId: rec.player.spawnBedId ?? null,
    get heldItemId() { const s = this.slots[this.selectedSlot]; return s ? s.id : null; }
  };

  ensureDurabilityOnSlots(state.player.slots);
  ensurePlayerArmor();
  for (const obj of state.world.objects) {
    if (obj.type === 'chest' && Array.isArray(obj.items)) ensureDurabilityOnSlots(obj.items);
  }
  for (const c of (state.world.corpses || [])) {
    if (Array.isArray(c.items)) ensureDurabilityOnSlots(c.items);
  }
  ensureChunksAround(state.world, state.player.x, state.player.y, 1);

  // Degager tout animal deja coince dans un arbre/rocher sur une sauvegarde existante
  for (const a of state.world.animals) {
    if (isBlocked(state.world, a.x, a.y, a.radius || 16, true)) {
      for (let r = 24; r <= 120; r += 24) {
        let freed = false;
        for (let step = 0; step < 8; step++) {
          const ang = (step * Math.PI) / 4;
          const nx = a.x + Math.cos(ang) * r;
          const ny = a.y + Math.sin(ang) * r;
          if (getTileAt(state.world, nx, ny) !== 0 && !isBlocked(state.world, nx, ny, a.radius || 16, true)) {
            a.x = nx; a.y = ny; freed = true; break;
          }
        }
        if (freed) break;
      }
    }
  }

  state.camera = { x: state.player.x, y: state.player.y, zoom: BASE_ZOOM };
  state.dayCount = rec.dayCount || 1;
  state.timeOfDay = rec.timeOfDay ?? 0.08;
  state.isDead = Boolean(rec.isDead);
  state.spawnTimer = 2; state.screenShake = 0; state.paused = false;
  state.invOpen = false; state.activeCorpse = null; state.activeFurnace = null; state.activePurifier = null; state.activeChest = null; state.bestiaryOpen = false;
  state.discoveredSet = new Set(Array.isArray(rec.discovered) ? rec.discovered : []);
  state.seenMaterials = new Set(Array.isArray(rec.seenMaterials) ? rec.seenMaterials : []);
  state.unlockedRecipes = new Set(Array.isArray(rec.unlockedRecipes) ? rec.unlockedRecipes : []);
  if (state.isCurrentBasePlate) {
    for (const r of RECIPES) state.unlockedRecipes.add(`${r.station}:${r.output}`);
    for (const k of Object.keys(ITEMS)) state.discoveredSet.add(k);
    for (const e of CODEX_ENTITIES) state.discoveredSet.add(e.id);
  }
  for (const s of (state.player?.slots || [])) {
    if (s && s.id) state.seenMaterials.add(s.id);
  }
  state.selectedRecipeKey = null;
  state.uiMemory = {
    hand: { view: rec.uiMemory?.hand?.view || 'craft', category: rec.uiMemory?.hand?.category || 'all' },
    workbench: { view: rec.uiMemory?.workbench?.view || 'craft', category: rec.uiMemory?.workbench?.category || 'all' },
    combiner: { view: rec.uiMemory?.combiner?.view || 'craft', category: 'all' },
    bestiaryTab: rec.uiMemory?.bestiaryTab || 'creatures'
  };
  state.bestiaryTab = state.uiMemory.bestiaryTab;
  state.tutorialStep = typeof rec.tutorialStep === 'number' ? rec.tutorialStep : (state.isCurrentBasePlate ? 5 : 0);
  state.tutorialDismissed = Boolean(rec.tutorialDismissed) || state.isCurrentBasePlate;
  state.playTimeSinceExport = 0;
  for (const s of state.player.slots) if (s) state.discoveredSet.add(s.id);
  state.pickedSlotIndex = null; state.chestPicked = null;
  state.activeRoofKeys = new Set(); state.roofAlpha = 1; state.interiorKeys = new Set(); state.enclosedAlpha = 0;
  state.zombieFlowField = null;

  state.mode = 'playing';
  dom.minimapBiome.textContent = getBiomeNameAt(state.world, state.player.x, state.player.y);
  dom.mainMenu.classList.add('hidden');
  dom.survivalsModal.classList.add('hidden');
  dom.settingsModal.classList.add('hidden');
  dom.changelogModal.classList.add('hidden');
  dom.pauseOverlay.classList.add('hidden');
  dom.invOverlay.classList.add('hidden');
  dom.furnaceOverlay.classList.add('hidden');
  dom.purifierOverlay.classList.add('hidden');
  dom.chestOverlay.classList.add('hidden');
  dom.corpseOverlay.classList.add('hidden');
  dom.lowHpVignette.classList.add('hidden');
  dom.gameUI.classList.remove('hidden');

  if (state.isDead) {
    dom.gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${state.dayCount}. Votre equipement repose sur votre cadavre.`;
    dom.gameoverScreen.classList.remove('hidden');
  } else {
    dom.gameoverScreen.classList.add('hidden');
  }
  callbacks.refreshInventoryUI();
  callbacks.updateDynamicKeyLabels();
  if (ranCabinFix) saveCurrentSurvival(false);
}

export function renderSurvivalsModal() {
  const idxObj = readSurvivalsIndex();
  dom.survivalsListEl.innerHTML = '';

  for (const meta of idxObj.items) {
    const card = document.createElement('div');
    card.className = 'survival-card' + (meta.isBasePlate ? ' baseplate' : '');

    const info = document.createElement('div');
    info.className = 'survival-info';
    const badge = meta.isBasePlate
      ? `<span class="survival-badge">AUTO v${GAME_VERSION}</span>`
      : `<span class="survival-badge" style="background:#382a20;border-color:#6b4e38;color:#d4c3b2;">v${meta.version || GAME_VERSION}</span>`;
    info.innerHTML = `
      <div class="survival-title-row"><strong>${meta.name}</strong>${badge}</div>
      <div class="survival-meta">Jour ${meta.dayCount || 1} &bull; ${meta.profileName || 'Survie'}</div>
    `;
    card.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'survival-actions';

    const playBtn = document.createElement('button');
    playBtn.className = 'hud-btn'; playBtn.textContent = 'JOUER';
    playBtn.onclick = () => {
      const fullRec = readSingleSurvivalRecord(meta.id) || (meta.isBasePlate ? createBasePlateRecord() : null);
      if (fullRec) launchSurvivalRecord(fullRec);
      else showGameToast('Erreur de lecture', 'Donnees de survie introuvables', 'chest', true);
    };
    actions.appendChild(playBtn);

    if (meta.isBasePlate) {
      const resetBtn = document.createElement('button');
      resetBtn.className = 'hud-btn secondary'; resetBtn.textContent = 'REINITIALISER';
      resetBtn.onclick = () => {
        const fresh = createBasePlateRecord();
        writeSingleSurvivalRecord(fresh, true);
        renderSurvivalsModal();
      };
      actions.appendChild(resetBtn);
    } else {
      const expBtn = document.createElement('button');
      expBtn.className = 'hud-btn secondary'; expBtn.textContent = 'EXPORTER';
      expBtn.onclick = () => {
        const fullRec = readSingleSurvivalRecord(meta.id);
        if (fullRec) exportSurvivalRecord(fullRec);
      };
      actions.appendChild(expBtn);

      const delBtn = document.createElement('button');
      delBtn.className = 'hud-btn danger'; delBtn.textContent = 'X';
      delBtn.onclick = async () => {
        await deleteSingleSurvivalRecord(meta.id);
        renderSurvivalsModal();
      };
      actions.appendChild(delBtn);
    }

    card.appendChild(actions);
    dom.survivalsListEl.appendChild(card);
  }
}

export function exportSurvivalRecord(rec) {
  const blob = new Blob([JSON.stringify(rec)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinder-${(rec.name || 'survie').toLowerCase().replace(/[^a-z0-9_-]+/g, '_')}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

export function createAndLaunchNewSurvival() {
  const idxObj = readSurvivalsIndex();
  const userCount = idxObj.items.filter(m => !m.isBasePlate).length;
  const name = dom.newSurvivalNameInput.value.trim() || `Survie #${userCount + 1}`;
  dom.newSurvivalNameInput.value = '';
  const rec = createNewSurvivalRecord(name);
  writeSingleSurvivalRecord(rec, true);
  launchSurvivalRecord(rec);
}

export function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data) return;

      if (data.cinderFullBackup && Array.isArray(data.survivals)) {
        let importedCount = 0;
        for (const s of data.survivals) {
          if (!s || !s.world || !s.player) continue;
          s.id = 'surv_imp_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
          s.isBasePlate = false;
          s.version = GAME_VERSION;
          s.name = (s.name || 'Survie importee').slice(0, 26);
          const res = writeSingleSurvivalRecord(s, true);
          if (res.ok) importedCount++;
        }

        if (Array.isArray(data.achievements)) {
          for (const a of data.achievements) state.unlockedAchievements.add(a);
          saveGlobalAchievements();
        }
        if (data.settings) {
          if (typeof data.settings.notifs === 'boolean') state.bestiaryNotifsEnabled = data.settings.notifs;
          if (typeof data.settings.sortedAch === 'boolean') state.achievementsSortedMode = data.settings.sortedAch;
          if (typeof data.settings.graphicsUltra === 'boolean') state.graphicsUltra = data.settings.graphicsUltra;
          if (typeof data.settings.backupReminder === 'boolean') state.backupReminderEnabled = data.settings.backupReminder;
          if (typeof data.settings.autoExport === 'boolean') state.autoExportOnMenu = data.settings.autoExport;
          saveBestiarySettings();
        }
        if (data.keybinds) {
          const def = getPresetKeybinds('azerty');
          for (const act of KEYBIND_ACTIONS) {
            if (data.keybinds[act.id]?.code) def[act.id] = data.keybinds[act.id];
          }
          state.keybinds = def;
          saveKeybinds();
          callbacks.updateDynamicKeyLabels();
        }
        callbacks.updateSettingsUI();
        renderSurvivalsModal();
        showGameToast('Sauvegarde complete importee', `${importedCount} survie(s) restauree(s)`, 'chest', true);
        return;
      }

      if (!data.world || !data.player) return;
      data.id = 'surv_imp_' + Date.now();
      data.isBasePlate = false; data.version = GAME_VERSION;
      data.name = (data.name || 'Survie importee').slice(0, 26);
      writeSingleSurvivalRecord(data, true);
      renderSurvivalsModal();
      showGameToast('Survie importee', data.name, 'chest', false);
    } catch {}
  };
  reader.readAsText(file);
}

export function initMenuPreviewWorld() {
  state.world = createWorld();
  state.player = {
    x: state.world.spawnX, y: state.world.spawnY, angle: 0,
    slots: Array(24).fill(null), armor: { helmet: null, chestplate: null, leggings: null, offhand: null }, selectedSlot: 0, spawnBedId: null,
    get heldItemId() { return null; }
  };
  state.camera = { x: state.world.spawnX, y: state.world.spawnY, zoom: 1.25 };
  state.timeOfDay = 0.08;
}

export function returnToMenu() {
  if (state.isDead && state.deathLockTimer > 0) return;
  if (state.mode === 'playing') {
    saveCurrentSurvival();
    if (state.autoExportOnMenu && !state.isCurrentBasePlate) exportCurrentSurvivalFromGame();
  }
  state.mode = 'menu'; state.paused = false;
  if (dom.tutorialBox) dom.tutorialBox.classList.add('hidden');
  closeAllModals();
  dom.gameUI.classList.add('hidden');
  dom.gameoverScreen.classList.add('hidden');
  dom.pauseOverlay.classList.add('hidden');
  dom.lowHpVignette.classList.add('hidden');
  dom.mainMenu.classList.remove('hidden');
}

let isResettingWorld = false;

export async function resetCurrentSurvival() {
  if ((state.isDead && state.deathLockTimer > 0) || isResettingWorld) return;
  isResettingWorld = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const setStep = (pct, stepTxt, titleTxt = 'REINITIALISATION DE LA SURVIE...') => {
    if (dom.loadingOverlay) dom.loadingOverlay.classList.remove('hidden');
    if (dom.loadingTitle) dom.loadingTitle.textContent = titleTxt;
    if (dom.loadingBar) dom.loadingBar.style.width = `${pct}%`;
    if (dom.loadingStep) dom.loadingStep.textContent = stepTxt;
  };

  try {
    dom.gameoverScreen.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    setStep(18, 'Nettoyage de l ancien monde...');
    await wait(380);

    setStep(48, 'Generation des biomes et ressources...');
    await wait(420);
    const fresh = state.isCurrentBasePlate ? createBasePlateRecord() : createNewSurvivalRecord(state.currentSurvivalName || 'Survie');
    if (!state.isCurrentBasePlate) fresh.id = state.currentSurvivalId;

    setStep(78, 'Placement des structures et de la faune...');
    await wait(420);
    writeSingleSurvivalRecord(fresh, true);

    setStep(100, 'Lancement de la survie...');
    await wait(320);
    launchSurvivalRecord(fresh);
  } finally {
    if (dom.loadingOverlay) dom.loadingOverlay.classList.add('hidden');
    isResettingWorld = false;
  }
}

export function respawnInWorld() {
  if (!state.isDead || state.deathLockTimer > 0) return;
  let rx = state.player.spawnX; let ry = state.player.spawnY;
  if (state.player.spawnBedId) {
    const bed = state.world.objects.find(o => o.id === state.player.spawnBedId);
    if (bed) { rx = bed.x; ry = bed.y; }
    else { state.player.spawnBedId = null; rx = state.world.spawnX; ry = state.world.spawnY; state.player.spawnX = rx; state.player.spawnY = ry; }
  }
  state.player.x = rx; state.player.y = ry;
  state.player.hp = state.player.maxHp; state.player.hunger = 80; state.player.thirst = 80; state.player.oxygen = state.player.maxOxygen;
  state.player.hurtTimer = 0; state.player.slots = Array(24).fill(null); state.player.armor = { helmet: null, chestplate: null, leggings: null, offhand: null }; state.player.selectedSlot = 0;
  state.isDead = false;

  for (const mob of state.world.mobs) {
    if (Math.hypot(mob.x - rx, mob.y - ry) < 160) {
      const a = Math.atan2(mob.y - ry, mob.x - rx);
      mob.x = rx + Math.cos(a) * 200; mob.y = ry + Math.sin(a) * 200; mob.aiState = 'wander';
    }
  }
  dom.gameoverScreen.classList.add('hidden');
  dom.lowHpVignette.classList.add('hidden');
  callbacks.refreshInventoryUI();
  addFloatingText(state.player.x, state.player.y - 26, 'Reapparu ! Retrouvez votre cadavre', '#f5c378');
  saveCurrentSurvival();
}

// ==================== FONCTION DE TEST REELLE POUR DIAGNOSTIC (v0.12.10) ====================
export function runIsolatedSaveQuotaTest() {
  const testId = '__cinder_diag_surv__';
  const testKey = survivalStorageKey(testId);
  try {
    const sample = {
      id: testId,
      name: 'Test Diag',
      version: GAME_VERSION,
      dayCount: 3,
      player: { x: 100, y: 120, hp: 90 },
      world: { seed: 4242, holes: { '2,3': { variant: 'deep', looted: true, filled: true } } }
    };
    const wRes = writeStorageSafe(testKey, JSON.stringify(sample), false);
    if (!wRes.ok) return { ok: false, error: 'Echec ecriture cle separee: ' + wRes.reason };

    const loaded = readSingleSurvivalRecord(testId);
    if (!loaded || loaded.world?.holes?.['2,3']?.variant !== 'deep') {
      return { ok: false, error: 'Lecture cle separee corrompue' };
    }

    const fakeFullStorage = {
      setItem() {
        const e = new Error('QuotaExceededError');
        e.name = 'QuotaExceededError';
        throw e;
      }
    };
    const qRes = writeStorageSafe(testKey, JSON.stringify(sample), false, fakeFullStorage);
    if (qRes.ok || !qRes.isQuota) {
      return { ok: false, error: 'Detection QuotaExceededError non declenchee' };
    }

    const backupJson = JSON.stringify(sample);
    const parsedBack = JSON.parse(backupJson);
    if (parsedBack.id !== testId) {
      return { ok: false, error: 'Export JSON de secours invalide' };
    }

    return { ok: true, detail: 'Cle separee + detection quota + JSON secours OK' };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  } finally {
    try { localStorage.removeItem(testKey); } catch {}
  }
}

// ==================== RESTAURATION UNIQUE DES COFFRES DE CABANE (SURVIES EXISTANTES) ====================
// Ne s'execute QU'UNE SEULE FOIS sur les sauvegardes creees avant v0.12.11 (jamais sur les nouveaux mondes,
// et jamais une deuxieme fois grace au marqueur cabinChestFixV01211).
export function migrateLegacyCabinChestsOnce(world, rec) {
  if (!world || !rec || rec.isBasePlate || rec.cabinChestFixV01211) return false;
  rec.cabinChestFixV01211 = true;

  const floors = world.floors || {};
  const naturalFloorKeys = new Set();
  for (const [k, f] of Object.entries(floors)) {
    if (f && typeof f === 'object' && f.naturalStructure && f.type === 'wood_floor') {
      naturalFloorKeys.add(k);
    }
  }
  if (naturalFloorKeys.size === 0) return true;

  // Detecter chaque cabanon 5x5 (centre originGx, originGy -> coffre en originGx - 1, originGy - 1)
  const detectedCenters = new Set();
  for (const k of naturalFloorKeys) {
    const [gx, gy] = k.split(',').map(Number);
    // Tester si (gx, gy) est le coin haut-gauche (minX, minY) d'un cabanon 5x5
    const originGx = gx + 2;
    const originGy = gy + 2;
    const centerKey = `${originGx},${originGy}`;
    if (detectedCenters.has(centerKey)) continue;

    let count = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (naturalFloorKeys.has(`${originGx + dx},${originGy + dy}`)) count++;
      }
    }
    if (count < 20) continue;
    detectedCenters.add(centerKey);

    const chestGx = originGx - 1;
    const chestGy = originGy - 1;
    const chestX = chestGx * TILE_SIZE + TILE_SIZE / 2;
    const chestY = chestGy * TILE_SIZE + TILE_SIZE / 2;

    // Si un coffre existe deja a cet emplacement exact, on n'y touche pas
    const alreadyHasChest = (world.objects || []).some(o => o.type === 'chest' && o.gx === chestGx && o.gy === chestGy);
    if (alreadyHasChest) continue;

    // Recuperer le contenu d'un eventuel cadavre accidentel pose sur la case du coffre
    let recoveredItems = null;
    if (Array.isArray(world.corpses)) {
      const cIdx = world.corpses.findIndex(c => !c.isAncient && Math.hypot(c.x - chestX, c.y - chestY) < 44);
      if (cIdx !== -1) {
        recoveredItems = world.corpses[cIdx].items || [];
        world.corpses.splice(cIdx, 1);
      }
    }

    const restoredChest = makeObject('chest', chestGx, chestGy, 0);
    restoredChest.naturalStructure = true;
    if (recoveredItems && recoveredItems.length > 0) {
      for (let i = 0; i < Math.min(18, recoveredItems.length); i++) {
        restoredChest.items[i] = recoveredItems[i] ? { ...recoveredItems[i] } : null;
      }
    } else {
      // Sinon remettre le contenu standard du coffre de cabanon (+ carte au tresor si le tresor associe n'a pas encore ete trouve)
      const unfoundTr = Array.isArray(world.treasures)
        ? world.treasures.find(tr => !tr.found && Math.hypot(tr.gx - originGx, tr.gy - originGy) < 42)
        : null;
      let slotPtr = 0;
      if (unfoundTr) {
        restoredChest.items[slotPtr++] = { id: 'treasure_map', count: 1, tx: unfoundTr.gx, ty: unfoundTr.gy, treasureId: unfoundTr.id, found: false };
      }
      restoredChest.items[slotPtr++] = { id: 'wood', count: 6 };
      restoredChest.items[slotPtr++] = { id: 'flint', count: 3 };
      restoredChest.items[slotPtr++] = { id: 'berry', count: 4 };
    }

    world.objects.push(restoredChest);
    markObjectGridDirty(world);
  }

  return true;
}
