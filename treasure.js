import { TILE_SIZE, ITEMS, TREASURE_CHEST_CONFIG } from './data.js';
import { makeObject, markObjectGridDirty } from './world.js';
import { renderTreasureMap, renderWorldMap } from './render.js';
import { dom, state, mouse, closeAllModals } from './state.js';
import { normalizeItemDurability, ensureDurabilityOnSlots } from './inventory.js';

export function openTreasureMapModal(mapSlot) {
  if (state.paused || state.isDead || !mapSlot) return;
  closeAllModals();
  state.activeMap = mapSlot;
  mouse.down = false;
  if (dom.mapOverlay) dom.mapOverlay.classList.remove('hidden');
  renderTreasureMap(dom.treasureMapCanvas, state.world, state.player, mapSlot);
  if (dom.treasureMapHint) {
    const dM = Math.round(Math.hypot(mapSlot.tx * TILE_SIZE + 24 - state.player.x, mapSlot.ty * TILE_SIZE + 24 - state.player.y) / TILE_SIZE);
    dom.treasureMapHint.textContent = mapSlot.found
      ? 'Ce tresor a deja ete deterre !'
      : `Croix rouge a environ ${dM}m — Creusez sur place avec une pelle !`;
  }
}

export function closeTreasureMapModal() {
  state.activeMap = null;
  if (dom.mapOverlay) dom.mapOverlay.classList.add('hidden');
}

export function generateTreasureChestItems() {
  const items = Array(18).fill(null);
  const cfg = TREASURE_CHEST_CONFIG;

  const candidates = cfg.specialCandidates;
  const specialId = candidates[Math.floor(Math.random() * candidates.length)];
  const maxDur = ITEMS[specialId]?.maxDurability || 300;
  const ratio = cfg.specialDurabilityMinRatio + Math.random() * (cfg.specialDurabilityMaxRatio - cfg.specialDurabilityMinRatio);
  const specialSlot = { id: specialId, count: 1, durability: Math.round(maxDur * ratio) };
  normalizeItemDurability(specialSlot);
  items[0] = specialSlot;

  const pool = [...cfg.lootPool];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const bundleCount = cfg.minBundles + Math.floor(Math.random() * (cfg.maxBundles - cfg.minBundles + 1));
  const chosen = pool.slice(0, Math.min(bundleCount, pool.length));
  for (let i = 0; i < chosen.length; i++) {
    const entry = chosen[i];
    const count = entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1));
    items[i + 1] = { id: entry.id, count };
  }

  ensureDurabilityOnSlots(items);
  return items;
}

export function spawnTreasureChestAt(gx, gy, treasureId = null) {
  const chest = makeObject('chest', gx, gy, 0);
  chest.isTreasure = true;
  chest.treasureId = treasureId;
  chest.emergeTimer = 0.75;
  chest.emergeDuration = 0.75;
  chest.items = generateTreasureChestItems();
  state.world.objects.push(chest);
  markObjectGridDirty(state.world);
  state.zombieFlowField = null;
  return chest;
}

export function toggleWorldMap() {
  if (state.paused || state.isDead || state.mode !== 'playing') return;
  if (state.worldMapOpen) {
    closeWorldMapModal();
    return;
  }
  closeAllModals();
  state.worldMapOpen = true;
  state.worldMapState.centerGx = state.player.x / TILE_SIZE;
  state.worldMapState.centerGy = state.player.y / TILE_SIZE;
  if (dom.worldmapCanvas) {
    dom.worldmapCanvas.width = window.innerWidth;
    dom.worldmapCanvas.height = window.innerHeight;
  }
  if (dom.worldmapOverlay) dom.worldmapOverlay.classList.remove('hidden');
  renderWorldMap(dom.worldmapCanvas, state.world, state.player, state.worldMapState);
}

export function closeWorldMapModal() {
  state.worldMapOpen = false;
  if (dom.worldmapOverlay) dom.worldmapOverlay.classList.add('hidden');
}

export function toggleTreasureMap() {
  toggleWorldMap();
}
