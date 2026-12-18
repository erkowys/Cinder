import { TILE_SIZE, ITEMS } from './data.js';
import { getWaterDepthAt } from './world.js';
import { drawItemSprite } from './sprites.js';

export function renderWorldEntitiesAndFx(ctx, rCtx) {
  const {
    world, player, camera, now, isMenu,
    interiorKeys, enclosedAlpha, lockedMob, halfW, halfH, seenThroughWindow
  } = rCtx;

  // Parcelles labourees & cultures de ble (v0.13)
  if (world.tilledPlots) {
    for (const k in world.tilledPlots) {
      const plot = world.tilledPlots[k];
      if (!plot) continue;
      const px = plot.gx * TILE_SIZE;
      const py = plot.gy * TILE_SIZE;
      if (px + TILE_SIZE < camera.x - halfW || px > camera.x + halfW || py + TILE_SIZE < camera.y - halfH || py > camera.y + halfH) continue;
      const wet = Math.max(0, Math.min(1, plot.moisture || 0));
      const baseCol = wet > 0.55 ? '#3a2211' : (wet > 0.2 ? '#613d22' : '#875a35');
      const lineCol = wet > 0.55 ? '#211208' : (wet > 0.2 ? '#3d2513' : '#5e3d21');
      // Carre simple avec plusieurs traits paralleles separant les rangees du champ
      ctx.fillStyle = baseCol;
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 2;
      for (let r = 1; r <= 4; r++) {
        const ly = py + Math.round((TILE_SIZE / 5) * r);
        ctx.beginPath(); ctx.moveTo(px + 4, ly); ctx.lineTo(px + TILE_SIZE - 4, ly); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      if (plot.crop === 'wheat') {
        const g = Math.max(0.15, Math.min(1, plot.growth || 0));
        const h = Math.round(7 + g * 24);
        ctx.fillStyle = g >= 1 ? '#f2c94c' : '#88b04b';
        for (let r = 0; r < 3; r++) {
          const sx = px + 9 + r * 13;
          ctx.fillRect(sx, py + TILE_SIZE - 6 - h, 4, h);
          ctx.fillRect(sx + 4, py + TILE_SIZE - 8 - Math.round(h * 0.8), 3, Math.round(h * 0.8));
        }
      }
    }
  }
  // 6. Animaux
  for (const animal of world.animals) {
    if (
      animal.x < camera.x - halfW - 50 || animal.x > camera.x + halfW + 50 ||
      animal.y < camera.y - halfH - 50 || animal.y > camera.y + halfH + 50
    ) continue;
    if (!isMenu && enclosedAlpha >= 0.72) {
      const agx = Math.floor(animal.x / TILE_SIZE);
      const agy = Math.floor(animal.y / TILE_SIZE);
      if ((!interiorKeys || !interiorKeys.has(`${agx},${agy}`)) && !seenThroughWindow(animal.x, animal.y)) continue;
    }
    drawAnimal(ctx, animal, now, world);
    if (rCtx.milkGame && rCtx.milkGame.cowId === animal.id) {
      const mg = rCtx.milkGame;
      const bw = 64, bh = 10;
      const bx = animal.x - bw / 2, by = animal.y - 36;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bx + bw * 0.34, by, bw * 0.32, bh);
      const cx = bx + Math.max(0, Math.min(1, mg.cursorPos)) * bw;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 2, by - 2, 4, bh + 4);
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`TRAITE ${mg.clicksDone}/${mg.targetClicks}`, animal.x, by - 6);
    }
  }

  // 7. Monstres (Caches dehors en maison close la nuit)
  for (const mob of world.mobs) {
    if (
      mob.x < camera.x - halfW - 50 || mob.x > camera.x + halfW + 50 ||
      mob.y < camera.y - halfH - 50 || mob.y > camera.y + halfH + 50
    ) continue;
    if (!isMenu && enclosedAlpha > 0.04) {
      const mgx = Math.floor(mob.x / TILE_SIZE);
      const mgy = Math.floor(mob.y / TILE_SIZE);
      const insideHouse = (interiorKeys && interiorKeys.has(`${mgx},${mgy}`)) || seenThroughWindow(mob.x, mob.y);
      if (!insideHouse) {
        if (enclosedAlpha >= 0.72) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - enclosedAlpha * 1.4);
        drawMob(ctx, mob, now, world);
        ctx.restore();
        continue;
      }
    }
    drawMob(ctx, mob, now, world);
  }

  // Lances lancees & plantees : dessinees AU-DESSUS des animaux et monstres pour etre bien visibles (v0.13.1)
  if (Array.isArray(world.thrownSpears)) {
    for (const sp of world.thrownSpears) {
      if (sp.x < camera.x - halfW - 60 || sp.x > camera.x + halfW + 60 || sp.y < camera.y - halfH - 60 || sp.y > camera.y + halfH + 60) continue;
      const tipCol = sp.itemId && sp.itemId.startsWith('wood_') ? '#c78b52'
        : sp.itemId && sp.itemId.startsWith('stone_') ? '#b0bac5'
        : sp.itemId && sp.itemId.startsWith('flint_') ? '#718096' : '#dce6f0';
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle || 0);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(12, 0); ctx.stroke();
      ctx.strokeStyle = '#7c4d28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(11, 0); ctx.stroke();
      ctx.fillStyle = tipCol; ctx.strokeStyle = '#1f2933'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(20, 0); ctx.lineTo(8, 5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  // 8. Joueur
  if (!isMenu) drawPlayer(ctx, player, now, world);

  // 9. Projectiles
  for (const proj of world.projectiles) {
    if (!isMenu && enclosedAlpha >= 0.72) {
      const pgx = Math.floor(proj.x / TILE_SIZE);
      const pgy = Math.floor(proj.y / TILE_SIZE);
      if (!interiorKeys || !interiorKeys.has(`${pgx},${pgy}`)) continue;
    }
    drawProjectile(ctx, proj);
  }

  // 9b. Reticule de verrouillage universel (Rouge = ennemi agressif | Vert/Dore = animal passif)
  if (!isMenu && lockedMob) {
    const isPassive = Boolean(lockedMob.animalType);
    ctx.save();
    ctx.translate(lockedMob.x, lockedMob.y);
    const pulse = 1 + Math.sin(now * 0.012) * 0.08;
    const r = (lockedMob.radius + 11) * pulse;
    ctx.rotate(now * 0.0022);
    ctx.strokeStyle = isPassive ? '#5ee886' : '#ff5e57';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.34, 0.34);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(0, -r - 4, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 10. Arcs de frappe
  for (const sl of world.slashes) {
    const prog = 1 - sl.life / sl.maxLife;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = Math.max(0, 1 - prog);
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = (sl.width || 6) * (1 - prog * 0.45);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, (sl.radius || 26) + prog * 8, -0.85, 0.85); ctx.stroke();
    ctx.restore();
  }

}

export function renderParticlesAndFloatingTexts(ctx, rCtx) {
  const { world, isMenu, interiorKeys, enclosedAlpha } = rCtx;

  // 15. Particules
  for (const p of world.particles) {
    if (!isMenu && enclosedAlpha >= 0.72) {
      const pgx = Math.floor(p.x / TILE_SIZE);
      const pgy = Math.floor(p.y / TILE_SIZE);
      if (!interiorKeys || !interiorKeys.has(`${pgx},${pgy}`)) continue;
    }
    const ratio = Math.max(0, p.life / p.maxLife);
    if (p.smoke) {
      ctx.globalAlpha = ratio * 0.36;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.45 - ratio * 0.55), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = ratio;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }
  ctx.globalAlpha = 1;

  // 16. Textes flottants
  ctx.textAlign = 'center';
  for (const ft of world.floatingTexts) {
    ctx.font = ft.small ? '700 10px "Trebuchet MS", sans-serif' : '800 12px "Trebuchet MS", sans-serif';
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = '#120c08'; ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

}

function drawStunStars(ctx, now, yOffset = -22) {
  ctx.save();
  ctx.translate(0, yOffset);
  for (let i = 0; i < 3; i++) {
    const a = now * 0.007 + (i * Math.PI * 2) / 3;
    const sx = Math.cos(a) * 11;
    const sy = Math.sin(a) * 4.5;
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#5c3c00'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sx, sy, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawWaterRipple(ctx, radius, depth, now, seed = 0) {
  if (depth <= 0) return;
  const r = radius + 4 + Math.sin(now * 0.008 + seed) * 2.5;
  ctx.strokeStyle = depth === 2 ? 'rgba(130, 225, 255, 0.55)' : 'rgba(220, 248, 255, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 4, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAnimal(ctx, a, now, world) {
  ctx.save();
  ctx.translate(a.x, a.y);
  const wDepth = world ? getWaterDepthAt(world, a.x, a.y) : 0;
  if (wDepth > 0) {
    drawWaterRipple(ctx, a.radius, wDepth, now, a.id);
    if (wDepth === 2) ctx.globalAlpha = 0.76;
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath(); ctx.ellipse(0, 10, a.radius + 2, 7, 0, 0, Math.PI * 2); ctx.fill();
  }

  const bob = a.stunTimer > 0 ? 0 : Math.sin(now * 0.012 + a.id) * 1.1;

  ctx.save();
  ctx.rotate(a.angle || 0);

  if (a.animalType === 'sheep') {
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffb3b3' : '#f2ede4';
    ctx.strokeStyle = '#4a4339'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-1, bob, 13, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffc7c7' : '#faf7f0';
    ctx.beginPath();
    ctx.arc(-5, -4 + bob, 5, 0, Math.PI * 2); ctx.arc(2, 4 + bob, 5, 0, Math.PI * 2); ctx.arc(-6, 4 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d3630'; ctx.strokeStyle = '#1c1815';
    ctx.beginPath(); ctx.ellipse(11, bob, 6.2, 5.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(8, -7.5 + bob, 3.5, 3); ctx.fillRect(8, 4.5 + bob, 3.5, 3);
    if (a.gender === 'male') {
      ctx.strokeStyle = '#d9cbb3'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, -4 + bob); ctx.quadraticCurveTo(15, -9 + bob, 12, -10 + bob);
      ctx.moveTo(10, 4 + bob); ctx.quadraticCurveTo(15, 9 + bob, 12, 10 + bob);
      ctx.stroke();
    }
  } else if (a.animalType === 'chicken') {
    const peckShift = a.pecking ? 3.5 : 0;
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffd6d6' : '#f8fafc';
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(-1, bob, 8.5, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffc7c7' : '#e2e8f0';
    ctx.beginPath(); ctx.ellipse(-2, -5.5 + bob, 4.5, 2.2, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, 5.5 + bob, 4.5, 2.2, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffd6d6' : '#ffffff';
    ctx.beginPath(); ctx.arc(6.5 + peckShift, bob, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(4.5 + peckShift, -2 + bob, 3.5, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(10.5 + peckShift, -1.8 + bob); ctx.lineTo(14.5 + peckShift, bob); ctx.lineTo(10.5 + peckShift, 1.8 + bob); ctx.closePath(); ctx.fill();
  } else if (a.animalType === 'pig') {
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffd6d6' : '#f0a6b4';
    ctx.strokeStyle = '#5c2e38'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-1, bob, 13.5, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d98496'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-14.5, bob, 2.5, 0, Math.PI * 1.6); ctx.stroke();
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffd6d6' : '#f2b0bc';
    ctx.strokeStyle = '#5c2e38'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(11, bob, 6.2, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0899a';
    ctx.fillRect(8, -7.2 + bob, 3.8, 3.2); ctx.fillRect(8, 4.0 + bob, 3.8, 3.2);
    ctx.fillStyle = '#e07b8e';
    ctx.beginPath(); ctx.ellipse(16, bob, 3.0, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c2e38';
    ctx.fillRect(15.3, -1.6 + bob, 1.3, 1.3); ctx.fillRect(15.3, 0.6 + bob, 1.3, 1.3);
  } else {
    ctx.fillStyle = a.hurtTimer > 0 ? '#ffb3b3' : '#ece7df';
    ctx.strokeStyle = '#2e261f'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(-2, bob, 17, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.ellipse(-7, -4 + bob, 6, 4.5, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, 5 + bob, 5.5, 4, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c3f28'; ctx.strokeStyle = '#24180f';
    ctx.beginPath(); ctx.ellipse(14, bob, 7.5, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9a396';
    ctx.beginPath(); ctx.ellipse(18.5, bob, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8dfd0'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(12, -5.5 + bob); ctx.lineTo(15, -10 + bob);
    ctx.moveTo(12, 5.5 + bob); ctx.lineTo(15, 10 + bob);
    ctx.stroke();
  }
  ctx.restore();

  if (a.burnTimer > 0) drawFireSprite(ctx, now, a.id || 1);
  if (a.stunTimer > 0) drawStunStars(ctx, now, -20);
  ctx.restore();

  if (a.hp < a.maxHp) {
    ctx.fillStyle = '#140f0c'; ctx.fillRect(a.x - 16, a.y - 24, 32, 5);
    ctx.fillStyle = a.stunTimer > 0 ? '#ffe066' : '#e0483e';
    ctx.fillRect(a.x - 15, a.y - 23, 30 * (a.hp / a.maxHp), 3);
  }
}

function drawProjectile(ctx, proj) {
  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.rotate(proj.angle);
  // Trainee visuelle de fleche
  const trail = ctx.createLinearGradient(-28, 0, -8, 0);
  trail.addColorStop(0, 'rgba(255, 235, 180, 0)');
  trail.addColorStop(1, proj.owner === 'player' ? 'rgba(255, 224, 130, 0.42)' : 'rgba(255, 120, 120, 0.36)');
  ctx.strokeStyle = trail;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-8, 0); ctx.stroke();
  ctx.strokeStyle = '#2e1a0b'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.strokeStyle = proj.owner === 'player' ? '#d4a36a' : '#e8e0d0'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.fillStyle = '#aeb8c2';
  ctx.beginPath(); ctx.moveTo(6, -3.2); ctx.lineTo(12, 0); ctx.lineTo(6, 3.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = proj.owner === 'player' ? '#ffd166' : '#ff6b6b';
  ctx.fillRect(-11, -2.2, 4, 4.4);
  ctx.restore();
}


function drawPlayer(ctx, player, now, world) {
  ctx.save();
  ctx.translate(player.x, player.y);
  const wDepth = world ? getWaterDepthAt(world, player.x, player.y) : 0;

  const walkPhase = (player.walkCycle || 0);
  const walkBob = player.isMoving ? Math.sin(walkPhase) * 1.6 : Math.sin(now * 0.004) * 0.55;
  const footShift = player.isMoving ? Math.sin(walkPhase) * 3.8 : 0;

  if (wDepth > 0) {
    drawWaterRipple(ctx, 14, wDepth, now, 1);
    if (wDepth === 2) ctx.globalAlpha = 0.72;
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 12, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  ctx.translate(0, walkBob);
  ctx.rotate(player.angle);
  const holdingSpearAnim = player.heldItemId && ITEMS[player.heldItemId]?.weaponKind === 'spear';
  const swing = (!holdingSpearAnim && player.swingTimer > 0) ? Math.sin(player.swingTimer * 30) * 0.95 : 0;
  const spearThrust = (holdingSpearAnim && player.swingTimer > 0) ? Math.sin((player.swingTimer / 0.18) * Math.PI) * 20 : 0;

  // Petits pas visibles en mouvement (uniquement sur terre)
  if (player.isMoving && wDepth === 0) {
    ctx.fillStyle = '#3b2414';
    ctx.beginPath();
    ctx.ellipse(footShift, -7, 4.2, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(-footShift, 7, 4.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#6b4223'; ctx.strokeStyle = '#29160a'; ctx.lineWidth = 1.6;
  ctx.fillRect(-16, -9, 7, 18); ctx.strokeRect(-16, -9, 7, 18);

  ctx.fillStyle = '#f0be97'; ctx.strokeStyle = '#3d2515'; ctx.lineWidth = 1.4;
  const holdingSpearRender = player.heldItemId && ITEMS[player.heldItemId]?.weaponKind === 'spear';
  ctx.beginPath(); ctx.arc(holdingSpearRender ? 16 : 10, holdingSpearRender ? 2 : -11, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (!holdingSpearRender && player.armor?.offhand && (player.armor.offhand.id === 'torch' || player.armor.offhand.id === 'bone_torch')) {
    ctx.save();
    ctx.translate(12, -11);
    ctx.rotate(Math.PI / 2 - 0.12);
    ctx.translate(-12, -18);
    drawItemSprite(ctx, player.armor.offhand.id, 24, player.armor.offhand);
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(swing);
  if (holdingSpearAnim) ctx.translate(spearThrust, 0);
  ctx.fillStyle = '#f0be97';
  ctx.beginPath(); ctx.arc(12, 10, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const heldSlot = Array.isArray(player.slots) ? player.slots[player.selectedSlot] : null;
  if (player.heldItemId && ITEMS[player.heldItemId]) {
    const isTorch = player.heldItemId === 'torch' || player.heldItemId === 'bone_torch';
    if (isTorch) {
      ctx.save();
      ctx.translate(13, 10);
      ctx.rotate(Math.PI / 2 + 0.12);
      ctx.translate(-13, -19);
      drawItemSprite(ctx, player.heldItemId, 26, heldSlot);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(16, 11);
      ctx.rotate(0.7);
      ctx.translate(-13, -13);
      drawItemSprite(ctx, player.heldItemId, 26, heldSlot);
      ctx.restore();
    }
  }
  ctx.restore();

  const hasHelm = Boolean(player.armor?.helmet);
  const hasChest = Boolean(player.armor?.chestplate);
  const hasLegs = Boolean(player.armor?.leggings);
  const isIronHelm = player.armor?.helmet?.id === 'iron_helmet';
  const isIronChest = player.armor?.chestplate?.id === 'iron_chestplate';
  const isIronLegs = player.armor?.leggings?.id === 'iron_leggings';

  if (hasLegs) {
    ctx.fillStyle = isIronLegs ? '#94a3b8' : '#75411c'; ctx.strokeStyle = isIronLegs ? '#1e293b' : '#241206'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-4, -9, 6.5, 4.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(-4, 9, 6.5, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = player.hurtTimer > 0 ? '#e74c3c' : (hasChest ? (isIronChest ? '#cbd5e1' : '#854b22') : '#355c7d');
  ctx.strokeStyle = hasChest ? (isIronChest ? '#334155' : '#291408') : '#182b3b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 15.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (hasChest) {
    ctx.fillStyle = '#a36130'; ctx.strokeStyle = '#291408'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, -13, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 13, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d49a62'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(8, 9); ctx.stroke();
  }

  ctx.fillStyle = '#f0be97'; ctx.strokeStyle = '#3d2515'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(2, 0, 8.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (hasHelm) {
    ctx.fillStyle = isIronHelm ? '#cbd5e1' : '#8c5228'; ctx.strokeStyle = isIronHelm ? '#334155' : '#241206'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(1, 0, 9.6, Math.PI * 0.42, Math.PI * 1.58); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d49a62'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(1, 0, 6.5, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
  } else {
    ctx.fillStyle = '#3d2618';
    ctx.beginPath(); ctx.arc(0, 0, 8.5, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
  }
  ctx.restore();

  if (player.trappedHoleKey) {
    const pct = Math.min(1, (player.escapeProgress || 0) / 1.2);
    ctx.save();
    ctx.translate(player.x, player.y - 30);
    ctx.fillStyle = '#140f0c'; ctx.fillRect(-18, 0, 36, 6);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-17, 1, 34 * pct, 4);
    ctx.restore();
  }
}

function drawFireSprite(ctx, now, seed) {
  const sway = Math.sin(now * 0.022 + seed) * 2.5;
  const h = 15 + Math.sin(now * 0.03 + seed * 2) * 3;
  ctx.fillStyle = 'rgba(235, 82, 24, 0.9)';
  ctx.beginPath();
  ctx.moveTo(sway, -h - 6); ctx.quadraticCurveTo(11, -6, 8, 6);
  ctx.quadraticCurveTo(0, 11, -8, 6); ctx.quadraticCurveTo(-11, -6, sway, -h - 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 140, 35, 0.9)';
  ctx.beginPath();
  ctx.moveTo(-5 - sway * 0.5, -h * 0.7 - 4); ctx.quadraticCurveTo(2, -3, -1, 5);
  ctx.quadraticCurveTo(-8, 6, -9, -1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 232, 120, 0.95)';
  ctx.beginPath();
  ctx.moveTo(sway * 0.5, -h * 0.65); ctx.quadraticCurveTo(5, -2, 3.5, 5);
  ctx.quadraticCurveTo(0, 8, -3.5, 5); ctx.quadraticCurveTo(-5, -2, sway * 0.5, -h * 0.65);
  ctx.fill();
}

function drawMob(ctx, mob, now, world) {
  ctx.save();
  ctx.translate(mob.x, mob.y);
  const wDepth = world ? getWaterDepthAt(world, mob.x, mob.y) : 0;

  const emerging = mob.spawnTimer > 0;
  let emergeProg = 1;
  if (emerging) {
    emergeProg = Math.max(0.05, 1 - mob.spawnTimer / (mob.spawnDuration || 1.15));
    ctx.fillStyle = '#4a321d'; ctx.strokeStyle = '#24170c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 9, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b1b0e'; ctx.beginPath(); ctx.ellipse(0, 7, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, (1 - emergeProg) * 14);
    ctx.scale(0.55 + emergeProg * 0.45, 0.35 + emergeProg * 0.65);
    ctx.globalAlpha = Math.min(1, emergeProg * 1.25);
  } else if (wDepth > 0) {
    drawWaterRipple(ctx, mob.radius, wDepth, now, mob.id || 2);
    if (wDepth === 2) ctx.globalAlpha = 0.75;
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 11, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  }

  const bob = (emerging || mob.stunTimer > 0) ? 0 : Math.sin(now * 0.01 + mob.x) * 1.2;

  ctx.save();
  ctx.rotate(mob.angle || 0);

  if (mob.mobType === 'eyeman' || mob.isEyeman) {
    const isCrouched = Boolean(mob.dormant);
    const pulse = isCrouched ? (0.45 + Math.sin(now * 0.004) * 0.15) : (0.78 + Math.sin(now * 0.008) * 0.22);
    if (isCrouched) ctx.scale(0.86, 0.86);
    ctx.save();
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
    aura.addColorStop(0, `rgba(56, 189, 248, ${0.34 * pulse})`);
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = mob.hurtTimer > 0 ? '#ffffff' : '#120f24';
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(10, -11, 5.5, 3.2, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(10, 11, 5.5, 3.2, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = mob.hurtTimer > 0 ? '#e0f2fe' : '#110e21';
    ctx.strokeStyle = mob.dormant ? '#475569' : '#38bdf8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, bob, mob.radius || 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath(); ctx.ellipse(3, bob, 6.2, 8.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mob.dormant ? '#0284c7' : '#38bdf8';
    ctx.beginPath(); ctx.arc(4, bob, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.ellipse(4.6, bob, 1.8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(2.5, -2.5 + bob, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (mob.mobType === 'skeleton') {
    ctx.fillStyle = mob.hurtTimer > 0 ? '#ff9999' : '#e8e0d0';
    ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(10, -9, 3.6, 0, Math.PI * 2); ctx.arc(11, 9, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(15, 6); ctx.rotate(0.45); ctx.translate(-11, -11);
    drawItemSprite(ctx, 'bow', 22); ctx.restore();
    ctx.fillStyle = mob.hurtTimer > 0 ? '#ff9999' : '#d6cebe';
    ctx.beginPath(); ctx.ellipse(-1, bob, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mob.hurtTimer > 0 ? '#ffffff' : '#f2ece1';
    ctx.beginPath(); ctx.arc(2, bob, 9.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mob.aiState === 'chase' ? '#ff6b4a' : '#241e1a';
    ctx.fillRect(5, -4.5 + bob, 3.5, 3.2); ctx.fillRect(5, 1.3 + bob, 3.5, 3.2);
  } else {
    ctx.fillStyle = mob.hurtTimer > 0 ? '#ffffff' : '#2a4224';
    ctx.strokeStyle = '#121f0f'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(11, -9, 4.5, 0, Math.PI * 2); ctx.arc(11, 9, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mob.hurtTimer > 0 ? '#ffffff' : '#35542d';
    ctx.beginPath(); ctx.arc(0, bob, mob.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mob.aiState === 'chase' ? '#ff3b30' : '#b86b35';
    ctx.fillRect(5, -5 + bob, 4, 3.5); ctx.fillRect(5, 1.5 + bob, 4, 3.5);
  }
  ctx.restore();

  if (!emerging && mob.burnTimer > 0) drawFireSprite(ctx, now, mob.id || 1);
  if (!emerging && mob.stunTimer > 0) drawStunStars(ctx, now, -22);
  ctx.restore();

  if (!emerging && mob.hp < mob.maxHp) {
    ctx.fillStyle = '#140f0c'; ctx.fillRect(mob.x - 16, mob.y - 26, 32, 5);
    ctx.fillStyle = mob.stunTimer > 0 ? '#ffe066' : (mob.burnTimer > 0 ? '#ff9f43' : '#e0483e');
    ctx.fillRect(mob.x - 15, mob.y - 25, 30 * (mob.hp / mob.maxHp), 3);
  }
}
