// ==================== MODULE MINES INSTANCIEES v0.13 ====================
import { TILE_SIZE } from './data.js';
import { state, addFloatingText } from './state.js';
import { generateMineInstance } from './world.js';
import { playSfx } from './audio.js';

export function tickMinePortals(dt) {
  const world = state.world;
  if (!world || !Array.isArray(world.mineEntrances)) return;
  state.mineTpCooldown = Math.max(0, (state.mineTpCooldown || 0) - dt);
  if (state.mineTpCooldown > 0) return;

  if (state.activeMine) {
    const ex = state.activeMine.exitPos.gx * TILE_SIZE + 24;
    const ey = state.activeMine.exitPos.gy * TILE_SIZE + 24;
    if (Math.hypot(state.player.x - ex, state.player.y - ey) < 28) {
      state.player.x = state.activeMine.returnX;
      state.player.y = state.activeMine.returnY + 46;
      state.activeMine = null;
      state.mineTpCooldown = 1.6;
      playSfx('place');
      addFloatingText(state.player.x, state.player.y - 24, 'Sortie de la mine', '#ffd27a', true);
    }
    return;
  }

  for (const me of world.mineEntrances) {
    if (Math.hypot(state.player.x - me.x, state.player.y - me.y) < 34) {
      const mine = generateMineInstance(me.kind || 'deep', Date.now());
      mine.returnX = me.x;
      mine.returnY = me.y;
      state.activeMine = mine;
      state.player.x = mine.spawnX;
      state.player.y = mine.spawnY + 32;
      state.mineTpCooldown = 1.8;
      playSfx('craft');
      addFloatingText(state.player.x, state.player.y - 24, `Entree : Mine (${mine.kind})`, '#7dd3fc', true);
      break;
    }
  }
}
