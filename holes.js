import { TILE_SIZE, ITEMS } from './data.js';
import { createCorpse, generateAncientCorpseLoot, getTileAtGrid } from './world.js';
import { playSfx } from './audio.js';
import { state, addFloatingText, addParticles } from './state.js';
import { saveCurrentSurvival } from './saves.js';
import { addItem, damageHeldTool } from './inventory.js';
import { spawnTreasureChestAt } from './treasure.js';

export function findNearestOpenHole(px, py, maxDist = 72) {
  if (!state.world || !state.world.holes) return null;
  let best = null;
  let bestD = maxDist;
  for (const k in state.world.holes) {
    const h = state.world.holes[k];
    if (!h || !h.open) continue;
    const hx = h.gx * TILE_SIZE + TILE_SIZE / 2;
    const hy = h.gy * TILE_SIZE + TILE_SIZE / 2;
    const d = Math.hypot(hx - px, hy - py);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}

export function tryShovelDig(wx, wy, shovelItem) {
  if (Math.hypot(wx - state.player.x, wy - state.player.y) > 125) return false;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;
  const t = getTileAtGrid(state.world, gx, gy);
  if (t !== 1 && t !== 2 && t !== 3 && t !== 4) return false;
  if (state.world.floors[key] || state.world.objects.some(o => o.gx === gx && o.gy === gy)) return false;

  if (!state.world.holes) state.world.holes = {};
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  let hole = state.world.holes[key];
  if (hole && hole.open) return false;

  const isSandTile = t === 1;
  const requiredHits = shovelItem.digHits || 4;
  if (!hole || hole.filled) {
    const buriedItem = hole?.item || null;
    const wasLooted = Boolean(hole?.looted);
    const prevVariant = hole?.variant || null;
    const vr = Math.random();
    const variant = prevVariant || (vr < 0.34 ? 'deep' : (vr < 0.67 ? 'stony' : 'normal'));
    const soil = hole?.soil || (isSandTile ? 'sand' : 'dirt');
    hole = { gx, gy, hits: 0, maxHits: requiredHits, open: false, filled: false, variant, soil, item: buriedItem, looted: wasLooted };
    state.world.holes[key] = hole;
  }
  hole.maxHits = Math.min(hole.maxHits || requiredHits, requiredHits);
  hole.hits += 1;
  damageHeldTool(1);
  playSfx('dig');
  addParticles(cx, cy, isSandTile ? '#e3cc98' : '#6e4a26', 8);

  if (hole.hits >= hole.maxHits) {
    hole.open = true;
    hole.filled = false;
    state.screenShake = Math.max(state.screenShake, 0.22);

    let matchedTreasure = Array.isArray(state.world.treasures)
      ? state.world.treasures.find(trItem => !trItem.found && Math.abs(trItem.gx - gx) <= 2 && Math.abs(trItem.gy - gy) <= 2)
      : null;
    let matchedMapSlot = null;
    if (!matchedTreasure) {
      matchedMapSlot = state.player.slots.find(
        s => s && s.id === 'treasure_map' && !s.found && typeof s.tx === 'number' && Math.abs(s.tx - gx) <= 2 && Math.abs(s.ty - gy) <= 2
      );
    }
    if (matchedTreasure || matchedMapSlot) {
      const tId = matchedTreasure ? matchedTreasure.id : (matchedMapSlot.treasureId || null);
      if (matchedTreasure) matchedTreasure.found = true;
      if (matchedMapSlot) matchedMapSlot.found = true;
      delete state.world.holes[key];
      spawnTreasureChestAt(gx, gy, tId);
      for (const s of state.player.slots) {
        if (s && s.id === 'treasure_map' && ((tId && s.treasureId === tId) || (Math.abs((s.tx ?? 99999) - gx) <= 2 && Math.abs((s.ty ?? 99999) - gy) <= 2))) {
          s.found = true;
        }
      }
      playSfx('treasure');
      addParticles(cx, cy, '#ffd166', 18, true);
      addFloatingText(cx, cy - 28, 'TRESOR DETERRE !', '#ffd166');
      saveCurrentSurvival();
      return true;
    }

    if (hole.item) {
      hole.looted = true;
      addFloatingText(cx, cy - 22, `Objet deterre : ${ITEMS[hole.item.id]?.name || hole.item.id}`, '#72e69b');
      saveCurrentSurvival();
      return true;
    }

    if (hole.looted) {
      addFloatingText(cx, cy - 20, 'Zone deja fouillee', '#b8a692', true);
      saveCurrentSurvival();
      return true;
    }
    hole.looted = true;

    const roll = Math.random();
    if (roll < 0.04) {
      state.world.corpses.push(createCorpse(cx, cy, generateAncientCorpseLoot(), true));
      playSfx('treasure');
      addFloatingText(cx, cy - 26, 'Ancien squelette decouvert !', '#f5c378');
    } else if (isSandTile) {
      if (roll < 0.42) {
        const cnt = Math.random() < 0.45 ? 2 : 1;
        hole.item = { id: 'sand', count: cnt };
        hole.naturalLoot = true;
        addFloatingText(cx, cy - 22, 'Sable trouve (Clic Droit)', '#f5dc9b', true);
      } else {
        addFloatingText(cx, cy - 20, 'Trou de sable creuse', '#e3cc98', true);
      }
    } else if (roll < 0.26) {
      const cnt = Math.random() < 0.45 ? 2 : 1;
      hole.item = { id: 'stone', count: cnt };
      hole.naturalLoot = true;
      addFloatingText(cx, cy - 22, 'Pierres trouvees (Clic Droit)', '#b8c4cc', true);
    } else if (roll < 0.44) {
      const cnt = Math.random() < 0.45 ? 2 : 1;
      hole.item = { id: 'wood', count: cnt };
      hole.naturalLoot = true;
      addFloatingText(cx, cy - 22, 'Bois trouve (Clic Droit)', '#d9a773', true);
    } else {
      addFloatingText(cx, cy - 20, 'Trou creuse', '#c9a682', true);
      if (Math.random() < 0.25) {
        addItem('wheat_seed', 1);
        addFloatingText(cx, cy - 36, '+1 Graine de Ble', '#f2c94c', true);
      }
    }
    saveCurrentSurvival();
  }
  return true;
}

export function tryShovelRefill(wx, wy) {
  if (Math.hypot(wx - state.player.x, wy - state.player.y) > 135) return false;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;
  const hole = state.world.holes?.[key];
  if (!hole || !hole.open) return false;

  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;
  hole.open = false;
  hole.filled = true;
  hole.hits = 0;
  hole.looted = true;
  if (hole.item) {
    addFloatingText(cx, cy - 22, 'Item enterre !', '#f5c378');
  } else {
    addFloatingText(cx, cy - 22, 'Trou rebouche', '#c9a682', true);
  }
  if (state.player.trappedHoleKey === key) {
    state.player.trappedHoleKey = null;
    state.player.escapeProgress = 0;
  }
  damageHeldTool(1);
  playSfx('dig');
  addParticles(cx, cy, '#6e4a26', 8);
  saveCurrentSurvival();
  return true;
}

export function tryCollectHoleLootAt(wx, wy) {
  if (Math.hypot(wx - state.player.x, wy - state.player.y) > 135) return false;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;
  const hole = state.world.holes?.[key];
  if (!hole || !hole.open || !hole.item || !hole.naturalLoot) return false;

  const added = addItem(hole.item.id, hole.item.count);
  if (added > 0) {
    const cx = gx * TILE_SIZE + TILE_SIZE / 2;
    const cy = gy * TILE_SIZE + TILE_SIZE / 2;
    addFloatingText(cx, cy - 20, `+${added} ${ITEMS[hole.item.id]?.name || hole.item.id}`, '#72e69b');
    hole.item.count -= added;
    if (hole.item.count <= 0) { hole.item = null; hole.naturalLoot = false; }
    playSfx('place');
    saveCurrentSurvival();
    return true;
  }
  return false;
}
