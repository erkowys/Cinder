// ==================== MODULE IA EYEMAN v0.13 ====================
import { state, addFloatingText, addParticles } from './state.js';
import { isBlocked } from './world.js';

export function tickEyemen(dt) {
  const world = state.world;
  if (!world || !Array.isArray(world.mobs)) return;
  for (const m of world.mobs) {
    if (!m.isEyeman || m.hp <= 0) continue;
    if (m.dormant) {
      if (Math.hypot(state.player.x - m.x, state.player.y - m.y) < 52) {
        m.dormant = false;
        m.state = 'chase';
        addFloatingText(m.x, m.y - 28, "L'Eyeman s'eveille !", '#7dd3fc', true);
      }
      continue;
    }
    m.tpCooldown = Math.max(0, (m.tpCooldown || 0) - dt);
    if (Math.hypot(state.player.x - m.x, state.player.y - m.y) > 140 && m.tpCooldown <= 0) {
      const ang = Math.atan2(state.player.y - m.y, state.player.x - m.x) + (Math.random() - 0.5) * 0.6;
      const candX = state.player.x - Math.cos(ang) * 76;
      const candY = state.player.y - Math.sin(ang) * 76;
      if (!isBlocked(world, candX, candY, m.radius || 16, true)) {
        addParticles(m.x, m.y, '#38bdf8', 9);
        m.x = candX;
        m.y = candY;
        m.tpCooldown = 2.4;
        addParticles(m.x, m.y, '#7dd3fc', 10, true);
      }
    }
  }
}
