// ==================== MODULE IA EYEMAN v0.13.9.1 (EVEIL AU COUP + PORTE TEMPLE SCELLEE) ====================
import { TILE_SIZE } from './data.js';
import { state, addFloatingText, addParticles } from './state.js';
import { isBlocked } from './world.js';
import { playSfx } from './audio.js';

export function sealTempleDoor(world) {
  if (!world || !world.isMine || !world.mineTiles || world.templeDoorSealed) return;
  if (!Array.isArray(world.templeDoorTiles) || world.templeDoorTiles.length === 0) return;
  world.templeDoorSealed = true;
  for (const [gx, gy] of world.templeDoorTiles) {
    if (world.mineTiles[gy] && world.mineTiles[gy][gx] !== undefined) {
      world.mineTiles[gy][gx] = 6;
      addParticles(gx * TILE_SIZE + 24, gy * TILE_SIZE + 24, '#38bdf8', 10, true);
    }
  }
  state.zombieFlowField = null;
  addFloatingText(state.player.x, state.player.y - 36, "La porte du Temple de l'Oeil se referme !", '#38bdf8', true);
}

export function unsealTempleDoor(world) {
  if (!world || !world.isMine || !world.mineTiles || !world.templeDoorSealed) return;
  world.templeDoorSealed = false;
  for (const [gx, gy] of (world.templeDoorTiles || [])) {
    if (world.mineTiles[gy] && world.mineTiles[gy][gx] === 6) {
      world.mineTiles[gy][gx] = 3;
      addParticles(gx * TILE_SIZE + 24, gy * TILE_SIZE + 24, '#7dd3fc', 10, true);
    }
  }
  state.zombieFlowField = null;
  addFloatingText(state.player.x, state.player.y - 36, "La porte du Temple se rouvre !", '#72e69b', true);
}

export function wakeEyemanAndSealTemple(mob) {
  if (!mob || !mob.isEyeman || !mob.dormant) return;
  const world = state.world;
  mob.dormant = false;
  mob.aiState = 'chase';
  mob.state = 'chase';
  mob.loseAggroTimer = 0;

  addParticles(mob.x, mob.y, '#312e81', 14, true);
  addParticles(mob.x, mob.y, '#38bdf8', 16, true);
  if (world) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 95 + Math.random() * 75;
      const candX = state.player.x + Math.cos(ang) * dist;
      const candY = state.player.y + Math.sin(ang) * dist;
      if (!isBlocked(world, candX, candY, mob.radius || 16, true)) {
        mob.x = candX;
        mob.y = candY;
        break;
      }
    }
  }
  mob.tpCooldown = 2.2;
  addParticles(mob.x, mob.y, '#312e81', 14, true);
  addParticles(mob.x, mob.y, '#7dd3fc', 18, true);
  playSfx('craft');
  addFloatingText(mob.x, mob.y - 30, "L'EYEMAN S'EVEILLE !", '#38bdf8', true);
  if (world && world.isMine) sealTempleDoor(world);
}

export function tickEyemen(dt) {
  const world = state.world;
  if (!world || !Array.isArray(world.mobs)) return;
  for (const m of world.mobs) {
    if (!m.isEyeman || m.hp <= 0) continue;
    if (m.dormant) continue;

    m.tpCooldown = Math.max(0, (m.tpCooldown || 0) - dt);
    if (Math.hypot(state.player.x - m.x, state.player.y - m.y) > 130 && m.tpCooldown <= 0) {
      const ang = Math.atan2(state.player.y - m.y, state.player.x - m.x) + (Math.random() - 0.5) * 0.7;
      const candX = state.player.x - Math.cos(ang) * 76;
      const candY = state.player.y - Math.sin(ang) * 76;
      if (!isBlocked(world, candX, candY, m.radius || 16, true)) {
        addParticles(m.x, m.y, '#312e81', 12, true);
        addParticles(m.x, m.y, '#38bdf8', 14, true);
        m.x = candX;
        m.y = candY;
        m.tpCooldown = 2.1;
        addParticles(m.x, m.y, '#312e81', 12, true);
        addParticles(m.x, m.y, '#7dd3fc', 16, true);
        playSfx('craft');
      }
    }
  }
}
