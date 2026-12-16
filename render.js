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

  ctx.fillStyle = '#143c57';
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

  const isNightTime = timeOfDay >= 0.72 && timeOfDay < 0.92;
  const windowArcRadius = isNightTime ? 225 : 440;
  const windowArcHalfSpread = isNightTime ? 0.88 : 1.15;
  const nearGlassWindows = (!isMenu && enclosedAlpha > 0.04)
    ? visibleObjects.filter(o => (o.type === 'wood_glass_wall' || o.type === 'stone_glass_wall') && Math.hypot(o.x - player.x, o.y - player.y) <= 140)
    : [];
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

  const darkness = isMenu ? 0.34 : computeDarkness(timeOfDay);
  Object.assign(rCtx, {
    isNightTime, windowArcRadius, windowArcHalfSpread, nearGlassWindows, windowWallSet,
    seenThroughWindow, activeLightSources, hasLightNear, darkness
  });

  renderWorldEntitiesAndFx(ctx, rCtx);
  renderWorldRoofsAndClouds(ctx, rCtx);
  renderAmbientGlowsAndLife(ctx, rCtx);
  renderParticlesAndFloatingTexts(ctx, rCtx);

  ctx.restore();

  renderScreenLightingOverlays(ctx, canvas, rCtx);
  renderHudCompassIndicators(ctx, canvas, rCtx);
}
