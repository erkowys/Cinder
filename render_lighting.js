import { TILE_SIZE } from './data.js';
import { getTileAtGrid, getWaterDepthAt, getObjectsInBounds, isWallOrClosedDoor } from './world.js';

const lightCanvas = document.createElement('canvas');
const lightCtx = lightCanvas.getContext('2d');

const indoorCanvas = document.createElement('canvas');
const indoorCtx = indoorCanvas.getContext('2d');

function getWindowOutwardAngle(world, obj, player) {
  let ox = 0;
  let oy = 0;
  if (!world.roofs[`${obj.gx},${obj.gy - 1}`]) oy -= 1;
  if (!world.roofs[`${obj.gx},${obj.gy + 1}`]) oy += 1;
  if (!world.roofs[`${obj.gx - 1},${obj.gy}`]) ox -= 1;
  if (!world.roofs[`${obj.gx + 1},${obj.gy}`]) ox += 1;
  if (ox !== 0 || oy !== 0) return Math.atan2(oy, ox);
  return Math.atan2(obj.y - player.y, obj.x - player.x);
}

function buildSolidWallSet(world, cx, cy, rangeTiles) {
  const wallSet = new Set();
  const objs = getObjectsInBounds(world, cx - rangeTiles, cx + rangeTiles, cy - rangeTiles, cy + rangeTiles);
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i];
    if (isWallOrClosedDoor(o) && o.solid) wallSet.add(`${o.gx},${o.gy}`);
  }
  return wallSet;
}

function castWindowRay(winObj, angle, maxDist, wallSet) {
  const step = 10;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let d = 26; d <= maxDist; d += step) {
    const rx = winObj.x + cos * d;
    const ry = winObj.y + sin * d;
    const gx = Math.floor(rx / TILE_SIZE);
    const gy = Math.floor(ry / TILE_SIZE);
    if (gx === winObj.gx && gy === winObj.gy) continue;
    if (wallSet.has(`${gx},${gy}`)) {
      return { x: rx, y: ry, dist: d };
    }
  }
  return { x: winObj.x + cos * maxDist, y: winObj.y + sin * maxDist, dist: maxDist };
}

function isPointInWindowArc(winObj, world, player, ex, ey, winRadius, halfSpread, wallSet) {
  const dx = ex - winObj.x;
  const dy = ey - winObj.y;
  const d = Math.hypot(dx, dy);
  if (d > winRadius) return false;
  if (d < 28) return true;
  const outAng = getWindowOutwardAngle(world, winObj, player);
  let diff = Math.atan2(dy, dx) - outAng;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > halfSpread) return false;
  // Anti-X-Ray : verifier qu'aucun mur plein ou porte fermee ne bloque la ligne de vue !
  if (wallSet) {
    const hit = castWindowRay(winObj, Math.atan2(dy, dx), d, wallSet);
    if (hit.dist < d - 12) return false;
  }
  return true;
}


export { getWindowOutwardAngle, buildSolidWallSet, isPointInWindowArc, computeDarkness };

export function renderAmbientGlowsAndLife(ctx, rCtx) {
  const {
    world, player, camera, now, isMenu,
    enclosedAlpha, underRoof, graphicsUltra, halfW, halfH,
    visibleObjects, isNightTime, activeLightSources, hasLightNear, darkness
  } = rCtx;

  // 13. Halos de lumiere chaude (Feux de camp, Torches en os, Fours allumes, Torche en main)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const warmBoost = 0.22 + darkness * 0.38;
  for (const obj of visibleObjects) {
    if (obj.type === 'campfire') {
      const r = 135 + Math.sin(now * 0.016 + obj.id) * 10;
      drawWarmGlow(ctx, obj.x, obj.y, r, `rgba(255, 142, 46, ${warmBoost * 0.52})`);
    } else if (obj.type === 'bone_torch') {
      const r = 115 + Math.sin(now * 0.02 + obj.id * 2) * 7;
      drawWarmGlow(ctx, obj.x, obj.y - 12, r, `rgba(255, 168, 62, ${warmBoost * 0.46})`);
    } else if ((obj.type === 'furnace' || obj.type === 'smelter' || obj.type === 'water_purifier') && (obj.burnRemaining || 0) > 0) {
      const r = 95 + Math.sin(now * 0.022 + obj.id) * 7;
      const col = obj.type === 'water_purifier'
        ? `rgba(80, 195, 255, ${warmBoost * 0.45})`
        : `rgba(255, 115, 38, ${warmBoost * 0.5})`;
      drawWarmGlow(ctx, obj.x, obj.y + 6, r, col);
    }
  }
  if (!isMenu && (player.heldItemId === 'torch' || player.heldItemId === 'bone_torch' || player.armor?.offhand?.id === 'torch' || player.armor?.offhand?.id === 'bone_torch')) {
    const r = 138 + Math.sin(now * 0.02) * 8;
    drawWarmGlow(ctx, player.x, player.y, r, `rgba(255, 168, 64, ${warmBoost * 0.48})`);
  }
  // v0.12.15 : petite braise chaude autour du joueur la nuit (la lumiere de base n'etait que verte, celle de l'herbe)
  if (!isMenu && darkness > 0.25 && enclosedAlpha < 0.9) {
    const holding = player.heldItemId === 'torch' || player.heldItemId === 'bone_torch' || player.armor?.offhand?.id === 'torch' || player.armor?.offhand?.id === 'bone_torch';
    if (!holding) drawWarmGlow(ctx, player.x, player.y, 92 + Math.sin(now * 0.004) * 4, `rgba(255, 164, 82, ${0.17 * darkness})`);
  }
  if (isNightTime && enclosedAlpha < 0.5 && activeLightSources.length > 0) {
    for (const obj of visibleObjects) {
      if (obj.type !== 'wood_glass_wall' && obj.type !== 'stone_glass_wall') continue;
      if (!hasLightNear(obj.x, obj.y, 320)) continue;
      const outAng = getWindowOutwardAngle(world, obj, player);
      drawWarmGlow(ctx, obj.x + Math.cos(outAng) * 26, obj.y + Math.sin(outAng) * 26, 95, `rgba(255, 182, 74, ${0.34 * (1 - enclosedAlpha)})`);
    }
  }
  ctx.restore();

  // 14. Vie ambiante : lucioles avec halo la nuit + feuilles/pollens portes par le vent le jour (dehors)
  if (darkness > 0.3 && enclosedAlpha < 0.5) {
    const ffAlpha = Math.min(1, (darkness - 0.3) * 1.8) * (1 - enclosedAlpha);
    for (let i = 0; i < (graphicsUltra ? 20 : 14); i++) {
      const fx = camera.x + Math.sin(now * 0.00045 + i * 2.7) * (halfW * 0.92);
      const fy = camera.y + Math.cos(now * 0.00038 + i * 1.9) * (halfH * 0.92);
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.003 + i * 1.7));
      if (graphicsUltra) {
        ctx.fillStyle = `rgba(215, 255, 120, ${ffAlpha * pulse * 0.22})`;
        ctx.beginPath(); ctx.arc(fx, fy, 7.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = `rgba(235, 255, 145, ${ffAlpha * pulse * 0.92})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (graphicsUltra && !underRoof && darkness < 0.25 && enclosedAlpha < 0.1) {
    // Pollens et petites feuilles portees par le vent le jour
    for (let i = 0; i < 14; i++) {
      const lx = camera.x + ((((now * 0.028 + i * 197) % (halfW * 2.2)) - halfW * 1.1));
      const ly = camera.y + Math.sin(now * 0.0014 + i * 2.1) * (halfH * 0.85);
      const isLeaf = (i % 3) === 0;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(now * 0.003 + i);
      const pTile = getTileAtGrid(world, Math.floor(player.x / TILE_SIZE), Math.floor(player.y / TILE_SIZE));
      if (pTile === 4) ctx.fillStyle = isLeaf ? 'rgba(235, 214, 118, 0.65)' : 'rgba(245, 240, 218, 0.52)';
      else if (pTile === 1) ctx.fillStyle = 'rgba(235, 214, 162, 0.48)';
      else ctx.fillStyle = isLeaf ? 'rgba(92, 162, 68, 0.55)' : 'rgba(255, 248, 200, 0.42)';
      if (isLeaf) {
        ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

}

export function renderScreenLightingOverlays(ctx, canvas, rCtx) {
  const {
    world, player, camera, timeOfDay, now, isMenu,
    interiorKeys, enclosedAlpha, graphicsUltra,
    startX, endX, startY, endY, shakeX, shakeY,
    nearGlassWindows, windowArcRadius, windowArcHalfSpread, windowWallSet,
    activeLightSources, hasLightNear, darkness
  } = rCtx;

  // 16b. Teinte sous-marine quand le joueur nage en eau profonde
  if (!isMenu && getWaterDepthAt(world, player.x, player.y) === 2) {
    ctx.fillStyle = 'rgba(12, 72, 128, 0.28)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // 17. Cycle lumineux complet (Matin frais, Crepuscule 0.65..0.72 & Aube 0.92..1.00 dores)
  if (!isMenu) {
    let golden = 0;
    if (timeOfDay >= 0.62 && timeOfDay <= 0.75) {
      golden = 1 - Math.abs(timeOfDay - 0.685) / 0.065;
    } else if (timeOfDay >= 0.90 && timeOfDay <= 1.00) {
      golden = 1 - Math.abs(timeOfDay - 0.95) / 0.05;
    }
    if (golden > 0.02) {
      const gAlpha = golden * (graphicsUltra ? 0.21 : 0.15);
      ctx.fillStyle = `rgba(255, 132, 48, ${gAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (graphicsUltra && timeOfDay < 0.15) {
      const morn = 1 - timeOfDay / 0.15;
      ctx.fillStyle = `rgba(170, 215, 255, ${morn * 0.07})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  // 18. Effet scene interieure (isole la piece / maison close du reste et de l'exterieur)
  if (!isMenu && enclosedAlpha > 0.02 && interiorKeys && interiorKeys.size > 0) {
    if (indoorCanvas.width !== canvas.width || indoorCanvas.height !== canvas.height) {
      indoorCanvas.width = canvas.width;
      indoorCanvas.height = canvas.height;
    }
    indoorCtx.globalCompositeOperation = 'source-over';
    indoorCtx.clearRect(0, 0, indoorCanvas.width, indoorCanvas.height);
    const maskStrength = (timeOfDay >= 0.72 && timeOfDay < 0.92) ? 0.985 : 0.84;
    indoorCtx.fillStyle = `rgba(3, 3, 7, ${enclosedAlpha * maskStrength})`;
    indoorCtx.fillRect(0, 0, indoorCanvas.width, indoorCanvas.height);

    indoorCtx.save();
    indoorCtx.translate(canvas.width / 2, canvas.height / 2);
    indoorCtx.scale(camera.zoom, camera.zoom);
    indoorCtx.translate(-(camera.x + shakeX), -(camera.y + shakeY));
    indoorCtx.globalCompositeOperation = 'destination-out';
    indoorCtx.fillStyle = 'rgba(0,0,0,1)';
    for (const key of interiorKeys) {
      const [gx, gy] = key.split(',').map(Number);
      const inN = interiorKeys.has(`${gx},${gy - 1}`);
      const inS = interiorKeys.has(`${gx},${gy + 1}`);
      const inW = interiorKeys.has(`${gx - 1},${gy}`);
      const inE = interiorKeys.has(`${gx + 1},${gy}`);
      const x0 = gx * TILE_SIZE + (inW ? -0.5 : 1.5);
      const y0 = gy * TILE_SIZE + (inN ? -0.5 : 1.5);
      const x1 = (gx + 1) * TILE_SIZE + (inE ? 0.5 : -1.5);
      const y1 = (gy + 1) * TILE_SIZE + (inS ? 0.5 : -1.5);
      indoorCtx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    // Fenetres (Murs Vitres) : vrai lancer de rayons anti-X-Ray (s'arrete au premier mur/porte fermee !)
    for (const obj of nearGlassWindows) {
      const outAng = getWindowOutwardAngle(world, obj, player);
      const r = windowArcRadius;
      const rays = 36;
      const startA = outAng - windowArcHalfSpread;
      const stepA = (windowArcHalfSpread * 2) / rays;
      const g = indoorCtx.createRadialGradient(obj.x, obj.y, 26, obj.x, obj.y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.78, 'rgba(0,0,0,0.92)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      indoorCtx.fillStyle = g;
      indoorCtx.beginPath();
      indoorCtx.moveTo(obj.x, obj.y);
      for (let ri = 0; ri <= rays; ri++) {
        const hit = castWindowRay(obj, startA + ri * stepA, r, windowWallSet);
        indoorCtx.lineTo(hit.x, hit.y);
      }
      indoorCtx.closePath();
      indoorCtx.fill();
    }
    indoorCtx.restore();
    ctx.drawImage(indoorCanvas, 0, 0);
  }

  // 19. Obscurite nocturne + halos de lumiere
  if (darkness > 0.02) {
    if (lightCanvas.width !== canvas.width || lightCanvas.height !== canvas.height) {
      lightCanvas.width = canvas.width;
      lightCanvas.height = canvas.height;
    }
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.clearRect(0, 0, lightCanvas.width, lightCanvas.height);
    lightCtx.fillStyle = `rgba(3, 4, 10, ${darkness})`;
    lightCtx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);

    lightCtx.globalCompositeOperation = 'destination-out';
    if (!isMenu) {
      const px = (player.x - camera.x) * camera.zoom + canvas.width / 2;
      const py = (player.y - camera.y) * camera.zoom + canvas.height / 2;
      const holdingTorch = player.heldItemId === 'torch' || player.heldItemId === 'bone_torch' || player.armor?.offhand?.id === 'torch' || player.armor?.offhand?.id === 'bone_torch';
      const playerLightR = holdingTorch ? (275 + Math.sin(now * 0.02) * 10) : 104;
      punchLight(lightCtx, px, py, playerLightR * camera.zoom);
    }

    const lightObjs = getObjectsInBounds(world, startX - 6, endX + 6, startY - 6, endY + 6);
    for (const obj of lightObjs) {
      if (obj.type === 'campfire') {
        const flicker = Math.sin(now * 0.016 + obj.id) * 14;
        const ox = (obj.x - camera.x) * camera.zoom + canvas.width / 2;
        const oy = (obj.y - camera.y) * camera.zoom + canvas.height / 2;
        punchLight(lightCtx, ox, oy, (245 + flicker) * camera.zoom);
      } else if (obj.type === 'bone_torch') {
        const flicker = Math.sin(now * 0.02 + obj.id * 2) * 9;
        const ox = (obj.x - camera.x) * camera.zoom + canvas.width / 2;
        const oy = (obj.y - camera.y) * camera.zoom + canvas.height / 2;
        punchLight(lightCtx, ox, oy, (220 + flicker) * camera.zoom);
      } else if ((obj.type === 'furnace' || obj.type === 'smelter' || obj.type === 'water_purifier') && (obj.burnRemaining || 0) > 0) {
        const flicker = Math.sin(now * 0.02 + obj.id) * 8;
        const ox = (obj.x - camera.x) * camera.zoom + canvas.width / 2;
        const oy = (obj.y - camera.y) * camera.zoom + canvas.height / 2;
        punchLight(lightCtx, ox, oy, (170 + flicker) * camera.zoom);
      } else if ((obj.type === 'wood_glass_wall' || obj.type === 'stone_glass_wall') && enclosedAlpha < 0.5 && activeLightSources.length > 0) {
        if (hasLightNear(obj.x, obj.y, 320)) {
          const outAng = getWindowOutwardAngle(world, obj, player);
          const ox = (obj.x + Math.cos(outAng) * 24 - camera.x) * camera.zoom + canvas.width / 2;
          const oy = (obj.y + Math.sin(outAng) * 24 - camera.y) * camera.zoom + canvas.height / 2;
          punchLight(lightCtx, ox, oy, 115 * camera.zoom);
        }
      }
    }
    ctx.drawImage(lightCanvas, 0, 0);
  }

  // 20. Vignette cinematographique tres subtile pour renforcer l'immersion
  const vig = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.36,
    canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.74
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 6, 4, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

}

function drawWarmGlow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255, 130, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
}


function computeDarkness(t) {
  if (t < 0.64) return 0;
  if (t < 0.73) return ((t - 0.64) / 0.09) * 0.925;
  if (t < 0.92) return 0.925;
  return (1 - (t - 0.92) / 0.08) * 0.925;
}

function punchLight(ctx, x, y, radius) {
  const grad = ctx.createRadialGradient(x, y, radius * 0.18, x, y, radius);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
}
