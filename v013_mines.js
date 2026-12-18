// ==================== MODULE MINES INSTANCIEES v0.13.7 (INTERACTION TOUCHE E) ====================
import { TILE_SIZE } from './data.js';
import { state, addFloatingText } from './state.js';
import { generateMineInstance } from './world.js';
import { playSfx } from './audio.js';

export function tickMinePortals(dt) {
  if (!state.world) return;
  state.mineTpCooldown = Math.max(0, (state.mineTpCooldown || 0) - dt);
}

export function tryInteractMinePortal() {
  const world = state.world;
  if (!world || (state.mineTpCooldown || 0) > 0) return false;

  // Sortie de mine (touche E pres de l'echelle/sortie)
  if (world.isMine && state.overworldBackup && world.exitPos) {
    const ex = world.exitPos.gx * TILE_SIZE + 24;
    const ey = world.exitPos.gy * TILE_SIZE + 24;
    if (Math.hypot(state.player.x - ex, state.player.y - ey) <= 68) {
      const retX = world.returnX || state.overworldBackup.spawnX;
      const retY = (world.returnY || state.overworldBackup.spawnY) + 52;
      state.world = state.overworldBackup;
      state.overworldBackup = null;
      state.activeMine = null;
      state.player.x = retX;
      state.player.y = retY;
      state.mineTpCooldown = 0.7;
      playSfx('place');
      addFloatingText(state.player.x, state.player.y - 24, "Retour dans l'Overworld", '#ffd27a', true);
      return true;
    }
    return false;
  }

  // Entree dans une mine (touche E devant l'arche rocheuse)
  if (!Array.isArray(world.mineEntrances)) return false;
  for (const me of world.mineEntrances) {
    if (Math.hypot(state.player.x - me.x, state.player.y - me.y) <= 92) {
      if (!me.mineSeed) me.mineSeed = Math.floor(Math.random() * 1000000000) + 101;
      const mine = generateMineInstance(me.kind || 'deep', me.mineSeed);
      mine.returnX = me.x;
      mine.returnY = me.y;
      state.overworldBackup = state.world;
      state.activeMine = mine;
      state.world = mine;
      state.player.x = mine.spawnX;
      state.player.y = mine.spawnY + 34;
      state.mineTpCooldown = 0.7;
      playSfx('craft');
      const label = mine.kind === 'deep' ? 'Mine Profonde' : (mine.kind === 'large' ? 'Grande Mine' : 'Mine Etroite');
      addFloatingText(state.player.x, state.player.y - 24, `Entree : ${label}`, '#7dd3fc', true);
      return true;
    }
  }
  return false;
}
