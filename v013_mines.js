// ==================== MODULE MINES INSTANCIEES v0.13.5 ====================
import { TILE_SIZE } from './data.js';
import { state, addFloatingText } from './state.js';
import { generateMineInstance } from './world.js';
import { playSfx } from './audio.js';

export function tickMinePortals(dt) {
  const world = state.world;
  if (!world) return;
  state.mineTpCooldown = Math.max(0, (state.mineTpCooldown || 0) - dt);
  if (state.mineTpCooldown > 0) return;

  if (world.isMine && state.overworldBackup) {
    const ex = world.exitPos.gx * TILE_SIZE + 24;
    const ey = world.exitPos.gy * TILE_SIZE + 24;
    if (Math.hypot(state.player.x - ex, state.player.y - ey) < 28) {
      const retX = world.returnX || state.overworldBackup.spawnX;
      const retY = (world.returnY || state.overworldBackup.spawnY) + 46;
      state.world = state.overworldBackup;
      state.overworldBackup = null;
      state.activeMine = null;
      state.player.x = retX;
      state.player.y = retY;
      state.mineTpCooldown = 1.8;
      playSfx('place');
      addFloatingText(state.player.x, state.player.y - 24, 'Retour dans l Overworld', '#ffd27a', true);
    }
    return;
  }

  if (!Array.isArray(world.mineEntrances)) return;
  for (const me of world.mineEntrances) {
    if (Math.hypot(state.player.x - me.x, state.player.y - me.y) < 32) {
      const mine = generateMineInstance(me.kind || 'deep', Date.now());
      mine.returnX = me.x;
      mine.returnY = me.y;
      state.overworldBackup = state.world;
      state.activeMine = mine;
      state.world = mine;
      state.player.x = mine.spawnX;
      state.player.y = mine.spawnY + 32;
      state.mineTpCooldown = 1.8;
      playSfx('craft');
      addFloatingText(state.player.x, state.player.y - 24, `Entree : Mine (${mine.kind})`, '#7dd3fc', true);
      break;
    }
  }
}
