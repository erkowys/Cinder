import { TILE_SIZE } from './data.js';
import {
  getSunShadow, renderWorldGroundAndObjects, renderWorldRoofsAndClouds
} from './render_world.js';
import {
  renderWorldEntitiesAndFx, renderParticlesAndFloatingTexts
} from './render_entities.js';
import {
  getWindowOutwardAngle, buildSolidWallSet, isPointInWindowArc, computeDarkness,
  renderAmbientGlowsAndLife, renderScreenLightingOverlays
} from './render_lighting.js';
import { getRoomRoofKeys } from './world.js';
import {
  renderHudCompassIndicators, renderMinimap, renderTreasureMap, renderWorldMap
} from './render_ui.js';

export { renderMinimap, renderTreasureMap, renderWorldMap };

export function renderGame(ctx, canvas, state) {
  const {
    world, player, camera, timeOfDay, now, shake,
    preview, isMenu, activeRoofKeys, roofAlpha, holdingRoof,
    interiorKeys, enclosedAlpha, underRoof, graphicsUltra = true, lockedMob = null
  } = state;

  const sun = graphicsUltra ? getSunShadow(timeOfDay) : { sx: 4, sy: 8, alpha: 0.24 };

  ctx.fillStyle = world.isMine ? '#07080c' : '#143c57';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 8 : 0;
  const shakeY = shake > 0 ? (Math.random() - 0.5) * shake * 8 : 0;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-(camera.x + shakeX), -(camera.y + shakeY));

  const halfW = (canvas.width / 2) / camera.zoom;
  const halfH = (canvas.height / 2) / camera.zoom;
  const startX = Math.floor((camera.x - halfW) / TILE_SIZE) - 1;
  const endX = Math.ceil((camera.x + halfW) / TILE_SIZE) + 1;
  const startY = Math.floor((camera.y - halfH) / TILE_SIZE) - 1;
  const endY = Math.ceil((camera.y + halfH) / TILE_SIZE) + 1;

  const rCtx = {
    world, player, camera, timeOfDay, now, shake,
    preview, isMenu, activeRoofKeys, roofAlpha, holdingRoof,
    interiorKeys, enclosedAlpha, underRoof, graphicsUltra, lockedMob,
    sun, halfW, halfH, startX, endX, startY, endY, shakeX, shakeY
  };

  const visibleObjects = renderWorldGroundAndObjects(ctx, rCtx);
  rCtx.visibleObjects = visibleObjects;

  const isNightTime = Boolean(world.isMine) || (timeOfDay >= 0.72 && timeOfDay < 0.92);
  const windowArcRadius = isNightTime ? 225 : 440;
  const windowArcHalfSpread = isNightTime ? 0.88 : 1.15;
  const nearGlassWindows = (!isMenu)
    ? visibleObjects.filter(o => (o.type === 'wood_glass_wall' || o.type === 'stone_glass_wall') && Math.hypot(o.x - player.x, o.y - player.y) <= 145)
    : [];
  let peekRoofKeys = null;
  if (!isMenu && !underRoof && nearGlassWindows.length > 0 && world.roofs) {
    for (const w of nearGlassWindows) {
      if (Math.hypot(w.x - player.x, w.y - player.y) > 105) continue;
      // Regarder dans la direction opposee au joueur (l'interieur de la salle derriere la vitre)
      const dxP = w.x - player.x;
      const dyP = w.y - player.y;
      const primaryDirs = Math.abs(dxP) >= Math.abs(dyP)
        ? [[Math.sign(dxP) || 1, 0], [0, 1], [0, -1]]
        : [[0, Math.sign(dyP) || 1], [1, 0], [-1, 0]];
      for (const [dx, dy] of primaryDirs) {
        const rx = w.gx + dx, ry = w.gy + dy;
        const rk = `${rx},${ry}`;
        if (world.roofs[rk]) {
          peekRoofKeys = getRoomRoofKeys(world, rx, ry);
          peekRoofKeys.add(`${w.gx},${w.gy}`);
          break;
        }
      }
      if (peekRoofKeys) break;
    }
  }
  const windowWallSet = nearGlassWindows.length > 0
    ? buildSolidWallSet(world, Math.floor(player.x / TILE_SIZE), Math.floor(player.y / TILE_SIZE), 12)
    : null;
  const seenThroughWindow = (ex, ey) => nearGlassWindows.some(w => isPointInWindowArc(w, world, player, ex, ey, windowArcRadius, windowArcHalfSpread, windowWallSet));

  const activeLightSources = [];
  if (isNightTime) {
    for (let i = 0; i < visibleObjects.length; i++) {
      const lo = visibleObjects[i];
      if (lo.type === 'campfire' || lo.type === 'bone_torch' || ((lo.type === 'furnace' || lo.type === 'smelter') && (lo.burnRemaining || 0) > 0)) {
        activeLightSources.push(lo);
      }
    }
  }
  const hasLightNear = (wx, wy, rad) => {
    const r2 = rad * rad;
    for (let i = 0; i < activeLightSources.length; i++) {
      const dx = activeLightSources[i].x - wx;
      const dy = activeLightSources[i].y - wy;
      if (dx * dx + dy * dy < r2) return true;
    }
    return false;
  };

  const darkness = isMenu ? 0.34 : (world.isMine ? 0.84 : computeDarkness(timeOfDay));
  Object.assign(rCtx, {
    isNightTime, windowArcRadius, windowArcHalfSpread, nearGlassWindows, windowWallSet,
    seenThroughWindow, activeLightSources, hasLightNear, darkness, peekRoofKeys,
    milkGame: state.milkGame || null
  });

  renderWorldEntitiesAndFx(ctx, rCtx);
  renderWorldRoofsAndClouds(ctx, rCtx);
  renderAmbientGlowsAndLife(ctx, rCtx);
  renderParticlesAndFloatingTexts(ctx, rCtx);

  ctx.restore();

  renderScreenLightingOverlays(ctx, canvas, rCtx);
  renderHudCompassIndicators(ctx, canvas, rCtx);

  if (state.eyemanDeathAnimTimer > 0) {
    const t = Math.min(1, state.eyemanDeathAnimTimer / 1.6);
    const openAmt = Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.globalAlpha = Math.min(0.88, openAmt * 1.15);
    const rad = 110 + (1 - t) * 45;
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, rad * 1.4);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rad * 1.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-rad, 0);
    ctx.quadraticCurveTo(0, -rad * 0.72 * openAmt, rad, 0);
    ctx.quadraticCurveTo(0, rad * 0.72 * openAmt, -rad, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.28 * openAmt, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.ellipse(0, 0, rad * 0.09, rad * 0.24 * openAmt, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
