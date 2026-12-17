// ==================== UTILITAIRES MONDE & GEOMETRIE ====================
import { TILE_SIZE } from './data.js';

export function worldToGrid(wx, wy) {
  return { gx: Math.floor(wx / TILE_SIZE), gy: Math.floor(wy / TILE_SIZE) };
}

export function gridToWorldCenter(gx, gy) {
  return { x: gx * TILE_SIZE + TILE_SIZE / 2, y: gy * TILE_SIZE + TILE_SIZE / 2 };
}

export function tileKey(gx, gy) {
  return `${gx},${gy}`;
}
