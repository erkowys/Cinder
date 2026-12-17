// ==================== MODULE LANCES LANCEES & PLANTEES v0.13 ====================
import { state, addFloatingText, addParticles } from './state.js';
import { isBlocked } from './world.js';

export function tickThrownSpears(dt) {
  const world = state.world;
  if (!world) return;
  if (!Array.isArray(world.thrownSpears)) world.thrownSpears = [];

  for (let i = world.thrownSpears.length - 1; i >= 0; i--) {
    const sp = world.thrownSpears[i];
    if (sp.stuckTargetId) {
      const target = (world.mobs || []).find(m => m.id === sp.stuckTargetId)
        || (world.animals || []).find(a => a.id === sp.stuckTargetId);
      if (!target || (target.hp !== undefined && target.hp <= 0)) {
        world.droppedItems.push({
          item: { id: sp.itemId, count: 1 },
          x: target ? target.x : sp.x,
          y: target ? target.y : sp.y,
          life: 24,
          pickupDelay: 0.2,
          bobPhase: Math.random() * Math.PI * 2
        });
        world.thrownSpears.splice(i, 1);
        continue;
      }
      sp.x = target.x;
      sp.y = target.y - 4;
      continue;
    }

    sp.life -= dt;
    if (sp.life <= 0) {
      world.droppedItems.push({
        item: { id: sp.itemId, count: 1 },
        x: sp.x, y: sp.y, life: 24, pickupDelay: 0.15, bobPhase: Math.random() * Math.PI * 2
      });
      world.thrownSpears.splice(i, 1);
      continue;
    }

    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    const hitMob = (world.mobs || []).find(m => m.hp > 0 && Math.hypot(m.x - sp.x, m.y - sp.y) < (m.radius || 16) + 10);
    if (hitMob) {
      hitMob.hp -= sp.dmg;
      hitMob.hurtTimer = 0.25;
      if (hitMob.isEyeman && hitMob.dormant) {
        hitMob.dormant = false;
        hitMob.state = 'chase';
        addFloatingText(hitMob.x, hitMob.y - 28, "L'Eyeman s'eveille !", '#7dd3fc', true);
      }
      sp.stuckTargetId = hitMob.id;
      addParticles(sp.x, sp.y, '#ef4444', 7);
      continue;
    }
    const hitAnimal = (world.animals || []).find(a => a.hp > 0 && Math.hypot(a.x - sp.x, a.y - sp.y) < (a.radius || 14) + 10);
    if (hitAnimal) {
      hitAnimal.hp -= sp.dmg;
      hitAnimal.hurtTimer = 0.25;
      if (state.player.heldItemId !== 'feather') hitAnimal.state = 'flee';
      sp.stuckTargetId = hitAnimal.id;
      addParticles(sp.x, sp.y, '#f59e0b', 6);
      continue;
    }
    if (isBlocked(world, sp.x, sp.y, 6, false)) {
      world.droppedItems.push({
        item: { id: sp.itemId, count: 1 },
        x: sp.x, y: sp.y, life: 24, pickupDelay: 0.2, bobPhase: Math.random() * Math.PI * 2
      });
      world.thrownSpears.splice(i, 1);
    }
  }
}
