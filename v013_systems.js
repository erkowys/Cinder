// ==================== MODULE DEDIE v0.13.4 (AGRICULTURE, LANCES, MINES & EYEMAN) ====================
import { TILE_SIZE } from './data.js';
import { state, addFloatingText, addParticles } from './state.js';
import { isBlocked, generateMineInstance } from './world.js';
import { addItem } from './inventory.js';
import { playSfx } from './audio.js';
import { unlockAchievement } from './codex.js';
import { showGameToast } from './toasts.js';

export function updateV013Systems(dt) {
  if (!state.world || state.mode !== 'playing' || state.paused || state.isDead) return;

  if (state.world.tilledPlots) {
    for (const k in state.world.tilledPlots) {
      const plot = state.world.tilledPlots[k];
      if (!plot) continue;
      plot.moisture = Math.max(0, (plot.moisture || 0) - dt * 0.014);
      if (plot.crop === 'wheat' && (plot.growth || 0) < 1) {
        const moistBoost = plot.moisture > 0.25 ? 1.45 : 0.75;
        plot.growth = Math.min(1, (plot.growth || 0) + dt * 0.032 * moistBoost);
      }
    }
  }

  if (Array.isArray(state.world.mineEntrances)) {
    state.mineTpCooldown = Math.max(0, (state.mineTpCooldown || 0) - dt);
    if (state.mineTpCooldown <= 0) {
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
      } else {
        for (const me of state.world.mineEntrances) {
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
    }
  }

  if (!state.world.thrownSpears) state.world.thrownSpears = [];
  for (let i = state.world.thrownSpears.length - 1; i >= 0; i--) {
    const sp = state.world.thrownSpears[i];
    if (sp.stuckTargetId) {
      const target = (state.world.mobs || []).find(m => m.id === sp.stuckTargetId)
        || (state.world.animals || []).find(a => a.id === sp.stuckTargetId);
      if (!target || (target.hp !== undefined && target.hp <= 0)) {
        state.world.droppedItems.push({
          item: { id: sp.itemId, count: 1 },
          x: target ? target.x : sp.x,
          y: target ? target.y : sp.y,
          life: 20,
          pickupDelay: 0.2,
          bobPhase: Math.random() * Math.PI * 2
        });
        state.world.thrownSpears.splice(i, 1);
        continue;
      }
      sp.x = target.x;
      sp.y = target.y - 4;
      continue;
    }

    sp.life -= dt;
    if (sp.life <= 0) {
      state.world.droppedItems.push({
        item: { id: sp.itemId, count: 1 },
        x: sp.x, y: sp.y, life: 20, pickupDelay: 0.15, bobPhase: Math.random() * Math.PI * 2
      });
      state.world.thrownSpears.splice(i, 1);
      continue;
    }

    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    const hitMob = (state.world.mobs || []).find(m => m.hp > 0 && Math.hypot(m.x - sp.x, m.y - sp.y) < (m.radius || 16) + 10);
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
    const hitAnimal = (state.world.animals || []).find(a => a.hp > 0 && Math.hypot(a.x - sp.x, a.y - sp.y) < (a.radius || 14) + 10);
    if (hitAnimal) {
      hitAnimal.hp -= sp.dmg;
      hitAnimal.hurtTimer = 0.25;
      if (state.player.heldItemId !== 'feather') hitAnimal.state = 'flee';
      sp.stuckTargetId = hitAnimal.id;
      addParticles(sp.x, sp.y, '#f59e0b', 6);
      continue;
    }
    if (isBlocked(state.world, sp.x, sp.y, 6, false)) {
      state.world.droppedItems.push({
        item: { id: sp.itemId, count: 1 },
        x: sp.x, y: sp.y, life: 20, pickupDelay: 0.2, bobPhase: Math.random() * Math.PI * 2
      });
      state.world.thrownSpears.splice(i, 1);
    }
  }

  for (const m of (state.world.mobs || [])) {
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
      if (!isBlocked(state.world, candX, candY, m.radius || 16, true)) {
        addParticles(m.x, m.y, '#38bdf8', 9);
        m.x = candX; m.y = candY; m.tpCooldown = 2.4;
        addParticles(m.x, m.y, '#7dd3fc', 10, true);
      }
    }
  }
  for (let i = (state.world.mobs || []).length - 1; i >= 0; i--) {
    const m = state.world.mobs[i];
    if (m.hp <= 0 && m.isEyeman && !state.eyemenUnleashed) {
      state.eyemenUnleashed = true;
      unlockAchievement('slay_eyeman');
      addItem('eyeman_eye', 1);
      showGameToast("LES EYEMEN ONT ETE DELIVRES DANS L'OVERWORLD", "La menace s'etend a la surface", 'eyeman_eye', true);
    }
  }
}
