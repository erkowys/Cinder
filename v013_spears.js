// ==================== MODULE LANCES LANCEES & PLANTEES v0.13.5 ====================
import { state, addFloatingText, addParticles } from './state.js';
import { isBlocked } from './world.js';
import { handleMobDeath, handleAnimalDeath } from './ai.js';

export function tickThrownSpears(dt) {
  const world = state.world;
  if (!world) return;
  if (!Array.isArray(world.thrownSpears)) world.thrownSpears = [];

  const dropSpearAt = (sp, x, y) => {
    if (typeof sp.durability === 'number' && sp.durability <= 0) {
      addFloatingText(x, y - 16, 'Lance brisee !', '#ff7675', true);
      return;
    }
    const slotObj = { id: sp.itemId, count: 1 };
    if (typeof sp.durability === 'number') slotObj.durability = sp.durability;
    world.droppedItems.push({
      item: slotObj,
      x, y,
      life: 24,
      pickupDelay: 0.2,
      bobPhase: Math.random() * Math.PI * 2
    });
  };

  for (let i = world.thrownSpears.length - 1; i >= 0; i--) {
    const sp = world.thrownSpears[i];
    if (sp.stuckTargetId) {
      const target = (world.mobs || []).find(m => m.id === sp.stuckTargetId)
        || (world.animals || []).find(a => a.id === sp.stuckTargetId);
      if (!target || (target.hp !== undefined && target.hp <= 0)) {
        dropSpearAt(sp, target ? target.x : sp.x, target ? target.y : sp.y);
        world.thrownSpears.splice(i, 1);
        continue;
      }
      sp.x = target.x;
      sp.y = target.y - 4;
      continue;
    }

    sp.life -= dt;
    if (sp.life <= 0) {
      dropSpearAt(sp, sp.x, sp.y);
      world.thrownSpears.splice(i, 1);
      continue;
    }

    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    const hitMobIdx = (world.mobs || []).findIndex(m => m.hp > 0 && Math.hypot(m.x - sp.x, m.y - sp.y) < (m.radius || 16) + 10);
    if (hitMobIdx !== -1) {
      const hitMob = world.mobs[hitMobIdx];
      hitMob.hp -= sp.dmg;
      hitMob.hurtTimer = 0.25;
      if (typeof sp.durability === 'number') sp.durability -= 5;
      if (hitMob.isEyeman && hitMob.dormant) {
        hitMob.dormant = false;
        hitMob.state = 'chase';
        addFloatingText(hitMob.x, hitMob.y - 28, "L'Eyeman s'eveille !", '#7dd3fc', true);
      }
      addParticles(sp.x, sp.y, '#ef4444', 7);
      if (hitMob.hp <= 0) {
        const mx = hitMob.x, my = hitMob.y;
        handleMobDeath(hitMob, hitMobIdx);
        dropSpearAt(sp, mx, my);
        world.thrownSpears.splice(i, 1);
      } else {
        sp.stuckTargetId = hitMob.id;
      }
      continue;
    }
    const hitAnimalIdx = (world.animals || []).findIndex(a => a.hp > 0 && Math.hypot(a.x - sp.x, a.y - sp.y) < (a.radius || 14) + 10);
    if (hitAnimalIdx !== -1) {
      const hitAnimal = world.animals[hitAnimalIdx];
      hitAnimal.hp -= sp.dmg;
      hitAnimal.hurtTimer = 0.25;
      if (typeof sp.durability === 'number') sp.durability -= 5;
      if (state.player.heldItemId !== 'feather') hitAnimal.state = 'flee';
      addParticles(sp.x, sp.y, '#f59e0b', 6);
      if (hitAnimal.hp <= 0) {
        const ax = hitAnimal.x, ay = hitAnimal.y;
        handleAnimalDeath(hitAnimal, hitAnimalIdx);
        dropSpearAt(sp, ax, ay);
        world.thrownSpears.splice(i, 1);
      } else {
        sp.stuckTargetId = hitAnimal.id;
      }
      continue;
    }
    if (isBlocked(world, sp.x, sp.y, 6, false)) {
      dropSpearAt(sp, sp.x, sp.y);
      world.thrownSpears.splice(i, 1);
    }
  }
}
