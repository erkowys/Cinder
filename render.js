import { TILE_SIZE, ITEMS, COOK_TIME_PER_ITEM, PURIFY_TIME_PER_ITEM } from './data.js';
import { getTileAndDecor, getTileAtGrid, getWaterDepthAt, getObjectsInBounds, isWallOrClosedDoor } from './world.js';
import { drawItemSprite, drawWaypointIcon } from './sprites.js';

const lightCanvas = document.createElement('canvas');
const lightCtx = lightCanvas.getContext('2d');

const indoorCanvas = document.createElement('canvas');
const indoorCtx = indoorCanvas.getContext('2d');

// Textures organiques pre-calculees en cache (4 variantes par biome = zero effet damier + 60 FPS fluides)
let TILE_CACHE = null;

function tileHash(x, y) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0);
}

function makeOffscreen(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  return c;
}

function getTileCache() {
  if (TILE_CACHE) return TILE_CACHE;
  const S = TILE_SIZE;
  const prng = (seed) => {
    let s = seed >>> 0;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  };

  const makeGrass = (seed, isForest) => makeOffscreen(S, S, (c) => {
    const rnd = prng(seed);
    c.fillStyle = isForest ? '#3c6e30' : '#538e42';
    c.fillRect(0, 0, S, S);
    // Nuances douces de mousse / herbe
    for (let i = 0; i < 12; i++) {
      c.fillStyle = rnd() < 0.5
        ? (isForest ? 'rgba(30, 58, 22, 0.24)' : 'rgba(65, 118, 48, 0.22)')
        : (isForest ? 'rgba(84, 134, 62, 0.16)' : 'rgba(116, 176, 78, 0.18)');
      c.beginPath();
      c.ellipse(rnd() * S, rnd() * S, 5 + rnd() * 9, 4 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
    // Fins brins d'herbe organiques
    c.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const bx = 3 + rnd() * (S - 6);
      const by = 5 + rnd() * (S - 7);
      c.strokeStyle = rnd() < 0.5
        ? (isForest ? 'rgba(24, 52, 18, 0.42)' : 'rgba(42, 86, 30, 0.36)')
        : (isForest ? 'rgba(104, 152, 74, 0.30)' : 'rgba(136, 194, 92, 0.32)');
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + (rnd() - 0.5) * 3.5, by - 3 - rnd() * 3.5);
      c.stroke();
    }
    if (isForest) {
      // Petites feuilles mortes / aiguilles au sol en foret
      for (let i = 0; i < 5; i++) {
        c.fillStyle = rnd() < 0.5 ? 'rgba(92, 62, 32, 0.35)' : 'rgba(54, 42, 24, 0.32)';
        c.beginPath();
        c.ellipse(rnd() * S, rnd() * S, 2.2, 1.1, rnd() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
    }
  });

  const makeSand = (seed) => makeOffscreen(S, S, (c) => {
    const rnd = prng(seed);
    c.fillStyle = '#d8bf87';
    c.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(182, 148, 92, 0.22)' : 'rgba(242, 224, 175, 0.22)';
      c.beginPath();
      c.ellipse(rnd() * S, rnd() * S, 6 + rnd() * 10, 3 + rnd() * 5, 0.2, 0, Math.PI * 2);
      c.fill();
    }
    // Grains de sable fins
    for (let i = 0; i < 24; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(128, 102, 58, 0.32)' : 'rgba(255, 244, 212, 0.36)';
      c.fillRect(rnd() * S, rnd() * S, 1.6, 1.6);
    }
  });

  const makeBirch = (seed) => makeOffscreen(S, S, (c) => {
    const rnd = prng(seed);
    c.fillStyle = '#6db550';
    c.fillRect(0, 0, S, S);
    for (let i = 0; i < 12; i++) {
      c.fillStyle = rnd() < 0.52 ? 'rgba(154, 214, 102, 0.24)' : 'rgba(72, 138, 52, 0.22)';
      c.beginPath();
      c.ellipse(rnd() * S, rnd() * S, 6 + rnd() * 9, 4 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
    c.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const bx = 3 + rnd() * (S - 6);
      const by = 5 + rnd() * (S - 7);
      c.strokeStyle = rnd() < 0.5 ? 'rgba(54, 112, 38, 0.36)' : 'rgba(182, 232, 120, 0.42)';
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (rnd() - 0.5) * 3.5, by - 3 - rnd() * 3.5); c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = rnd() < 0.55 ? 'rgba(235, 222, 140, 0.58)' : 'rgba(242, 236, 216, 0.48)';
      c.beginPath();
      c.ellipse(rnd() * S, rnd() * S, 2.3, 1.2, rnd() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
  });

  TILE_CACHE = {
    grass: [makeGrass(101, false), makeGrass(202, false), makeGrass(303, false), makeGrass(404, false)],
    forest: [makeGrass(505, true), makeGrass(606, true), makeGrass(707, true), makeGrass(808, true)],
    birch: [makeBirch(1313), makeBirch(1414), makeBirch(1515), makeBirch(1616)],
    sand: [makeSand(909), makeSand(1010), makeSand(1111), makeSand(1212)]
  };
  return TILE_CACHE;
}

function getSunShadow(timeOfDay) {
  // Jour : 0.00 -> 0.72 (6m30 jour + 42s crepuscule), Nuit : 0.72 -> 0.92, Aube : 0.92 -> 1.00
  if (timeOfDay < 0.72) {
    const t = Math.min(1, timeOfDay / 0.68);
    const sx = (t - 0.5) * 18;
    const sy = 5 + Math.abs(t - 0.5) * 9;
    const alpha = 0.28 * (1 - Math.max(0, (timeOfDay - 0.62) / 0.10) * 0.7);
    return { sx, sy, alpha };
  }
  if (timeOfDay > 0.92) {
    const t = (timeOfDay - 0.92) / 0.08;
    return { sx: -9, sy: 9, alpha: 0.12 + t * 0.14 };
  }
  return { sx: 2, sy: 6, alpha: 0.16 };
}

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

function isExteriorRoofTile(world, gx, gy) {
  return (
    !world.roofs[`${gx + 1},${gy}`] ||
    !world.roofs[`${gx - 1},${gy}`] ||
    !world.roofs[`${gx},${gy + 1}`] ||
    !world.roofs[`${gx},${gy - 1}`]
  );
}

export function renderGame(ctx, canvas, state) {
  const {
    world, player, camera, timeOfDay, now, shake,
    preview, isMenu, activeRoofKeys, roofAlpha, holdingRoof,
    interiorKeys, enclosedAlpha, underRoof, graphicsUltra = true, lockedMob = null
  } = state;
  const sun = graphicsUltra ? getSunShadow(timeOfDay) : { sx: 4, sy: 8, alpha: 0.24 };
  const tileCache = graphicsUltra ? getTileCache() : null;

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

  // 1. Tuiles + Sols + herbes animees par le vent
  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      const { tile: t, decor: d } = getTileAndDecor(world, x, y);
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      const hIdx = tileHash(x, y);
      if (t === 0) {
        const nTop = getTileAtGrid(world, x, y - 1) !== 0;
        const nBot = getTileAtGrid(world, x, y + 1) !== 0;
        const nLeft = getTileAtGrid(world, x - 1, y) !== 0;
        const nRight = getTileAtGrid(world, x + 1, y) !== 0;
        const isShallow = nTop || nBot || nLeft || nRight;

        const wave = Math.sin(now * 0.0028 + x * 0.9 + y * 0.7) * 6;
        if (isShallow) {
          // Eau claire (peu profonde, tete hors de l'eau)
          ctx.fillStyle = `rgb(${44 + wave}, ${142 + wave}, ${176 + wave * 0.5})`;
        } else {
          // Eau bleu fonce (profonde, sous l'eau -> oxygene)
          ctx.fillStyle = `rgb(${14 + wave * 0.6}, ${56 + wave * 0.7}, ${106 + wave * 0.5})`;
        }
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        ctx.fillStyle = 'rgba(225, 246, 255, 0.38)';
        const foam = 3.5 + Math.sin(now * 0.003 + x + y) * 1.0;
        if (nTop) ctx.fillRect(px, py, TILE_SIZE, foam);
        if (nBot) ctx.fillRect(px, py + TILE_SIZE - foam, TILE_SIZE, foam);
        if (nLeft) ctx.fillRect(px, py, foam, TILE_SIZE);
        if (nRight) ctx.fillRect(px + TILE_SIZE - foam, py, foam, TILE_SIZE);

        if (graphicsUltra) {
          if ((hIdx % 83) === 7) {
            const lx = px + 24 + Math.sin(now * 0.0015 + x) * 2;
            const ly = py + 24 + Math.cos(now * 0.0015 + y) * 2;
            ctx.fillStyle = '#246b33';
            ctx.beginPath(); ctx.arc(lx, ly, 8, 0.28, Math.PI * 2 - 0.28); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#3da150';
            ctx.beginPath(); ctx.arc(lx - 1.5, ly - 1.5, 4.5, 0.4, Math.PI * 1.6); ctx.fill();
            if ((hIdx % 3) === 0) {
              // Fleur de nenuphar rose/creme
              ctx.fillStyle = '#ffd1dc';
              ctx.beginPath(); ctx.arc(lx + 1, ly - 1, 2.8, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffe066';
              ctx.beginPath(); ctx.arc(lx + 1, ly - 1, 1.1, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      } else if (t === 1) {
        if (graphicsUltra) {
          ctx.drawImage(tileCache.sand[hIdx & 3], px, py);
          ctx.fillStyle = 'rgba(132, 100, 54, 0.30)';
          if (getTileAtGrid(world, x, y - 1) === 0) ctx.fillRect(px, py, TILE_SIZE, 9);
          if (getTileAtGrid(world, x, y + 1) === 0) ctx.fillRect(px, py + TILE_SIZE - 9, TILE_SIZE, 9);
          if (getTileAtGrid(world, x - 1, y) === 0) ctx.fillRect(px, py, 9, TILE_SIZE);
          if (getTileAtGrid(world, x + 1, y) === 0) ctx.fillRect(px + TILE_SIZE - 9, py, 9, TILE_SIZE);
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#dbc38c' : '#d3ba82';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      } else if (t === 2) {
        if (graphicsUltra) {
          ctx.drawImage(tileCache.grass[hIdx & 3], px, py);
          ctx.fillStyle = 'rgba(216, 192, 136, 0.30)';
          if (getTileAtGrid(world, x, y - 1) === 1) ctx.fillRect(px, py, TILE_SIZE, 7);
          if (getTileAtGrid(world, x, y + 1) === 1) ctx.fillRect(px, py + TILE_SIZE - 7, TILE_SIZE, 7);
          if (getTileAtGrid(world, x - 1, y) === 1) ctx.fillRect(px, py, 7, TILE_SIZE);
          if (getTileAtGrid(world, x + 1, y) === 1) ctx.fillRect(px + TILE_SIZE - 7, py, 7, TILE_SIZE);
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#579146' : '#518840';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      } else if (t === 4) {
        if (graphicsUltra) {
          ctx.drawImage(tileCache.birch[hIdx & 3], px, py);
          ctx.fillStyle = 'rgba(83, 142, 66, 0.24)';
          if (getTileAtGrid(world, x, y - 1) === 2) ctx.fillRect(px, py, TILE_SIZE, 6);
          if (getTileAtGrid(world, x, y + 1) === 2) ctx.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE, 6);
          if (getTileAtGrid(world, x - 1, y) === 2) ctx.fillRect(px, py, 6, TILE_SIZE);
          if (getTileAtGrid(world, x + 1, y) === 2) ctx.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE);
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#74b552' : '#6bab4b';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      } else {
        if (graphicsUltra) {
          ctx.drawImage(tileCache.forest[hIdx & 3], px, py);
          ctx.fillStyle = 'rgba(83, 142, 66, 0.24)';
          if (getTileAtGrid(world, x, y - 1) === 2) ctx.fillRect(px, py, TILE_SIZE, 6);
          if (getTileAtGrid(world, x, y + 1) === 2) ctx.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE, 6);
          if (getTileAtGrid(world, x - 1, y) === 2) ctx.fillRect(px, py, 6, TILE_SIZE);
          if (getTileAtGrid(world, x + 1, y) === 2) ctx.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE);
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#447937' : '#3e7031';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      }

      const key = `${x},${y}`;
      const fl = world.floors[key];
      if (fl) {
        const fType = typeof fl === 'string' ? fl : fl.type;
        if (fType === 'stone_floor') drawStoneFloor(ctx, px, py);
        else drawWoodFloor(ctx, px, py);
      } else if (d) {
        const dx = px + TILE_SIZE / 2 + d.ox;
        const dy = py + TILE_SIZE / 2 + d.oy;
        const wind = Math.sin(now * 0.0025 + x * 0.6 + y * 0.4) * 2.2;
        if (d.kind === 'tuft') {
          ctx.strokeStyle = t === 3 ? '#294d20' : '#38692b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(dx, dy); ctx.lineTo(dx - 3 + wind, dy - 6.5);
          ctx.moveTo(dx, dy); ctx.lineTo(dx + 1 + wind * 1.1, dy - 7.5);
          ctx.moveTo(dx, dy); ctx.lineTo(dx + 4 + wind * 0.9, dy - 5.5);
          ctx.stroke();
        } else if (d.kind === 'pebble') {
          ctx.fillStyle = 'rgba(65, 70, 76, 0.48)';
          ctx.beginPath();
          ctx.ellipse(dx, dy, 3.2, 2.2, 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === 'flower') {
          ctx.fillStyle = '#f7dc72';
          ctx.beginPath();
          ctx.arc(dx + wind * 0.5, dy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillRect(dx + wind * 0.5 - 0.8, dy - 0.8, 1.6, 1.6);
        }
      }
    }
  }

  // 2. Traces de pas dans le sable
  for (const fp of world.footprints) {
    if (
      fp.x < camera.x - halfW - 20 || fp.x > camera.x + halfW + 20 ||
      fp.y < camera.y - halfH - 20 || fp.y > camera.y + halfH + 20
    ) continue;
    ctx.save();
    ctx.translate(fp.x, fp.y);
    ctx.rotate(fp.angle);
    ctx.globalAlpha = Math.max(0, (fp.life / fp.maxLife) * 0.42);
    ctx.fillStyle = fp.isMob ? '#6e5c3b' : '#856f46';
    ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 3. Previsualisation sol/objet
  if (!isMenu && preview && preview.layer !== 'roof') drawPreview(ctx, preview);

  // 3b. Trous creuses & creusage en cours
  if (world.holes) {
    for (const key in world.holes) {
      const h = world.holes[key];
      if (!h) continue;
      const hx = h.gx * TILE_SIZE + TILE_SIZE / 2;
      const hy = h.gy * TILE_SIZE + TILE_SIZE / 2;
      if (hx < camera.x - halfW - 40 || hx > camera.x + halfW + 40 || hy < camera.y - halfH - 40 || hy > camera.y + halfH + 40) continue;

      const isSandHole = h.soil === 'sand' || getTileAtGrid(world, h.gx, h.gy) === 1;
      if (h.open) {
        const variant = h.variant || (['normal', 'stony', 'deep'][tileHash(h.gx, h.gy) % 3]);
        if (isSandHole) {
          if (variant === 'deep') {
            ctx.fillStyle = '#b89a5e';
            ctx.beginPath(); ctx.ellipse(hx, hy, 21.5, 16, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#8a6f3d';
            ctx.beginPath(); ctx.ellipse(hx, hy + 1, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#4d3b1d';
            ctx.beginPath(); ctx.ellipse(hx, hy + 2.5, 12, 8.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#e3cc98'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(hx, hy, 21, 15.5, 0, 0, Math.PI * 2); ctx.stroke();
          } else if (variant === 'stony') {
            ctx.fillStyle = '#bfa267';
            ctx.beginPath(); ctx.ellipse(hx, hy, 20.5, 15.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#755c31';
            ctx.beginPath(); ctx.ellipse(hx, hy + 1, 15.5, 11.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ebd6a7'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(hx, hy, 20, 14.8, 0, 0, Math.PI * 2); ctx.stroke();
            for (const [rx, ry, rr] of [[-14, -6, 3.0], [14, -7, 2.8], [-12, 8, 2.8], [13, 7, 3.2]]) {
              ctx.fillStyle = '#f2e8d5'; ctx.strokeStyle = '#8c7858'; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.arc(hx + rx, hy + ry, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
          } else {
            ctx.fillStyle = '#bda066';
            ctx.beginPath(); ctx.ellipse(hx, hy, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#6e562c';
            ctx.beginPath(); ctx.ellipse(hx, hy + 1, 15.8, 11.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#e6d19e'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(hx, hy, 19.5, 14.5, 0, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (variant === 'deep') {
          ctx.fillStyle = '#472f1b';
          ctx.beginPath(); ctx.ellipse(hx, hy, 21.5, 16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#291a0e';
          ctx.beginPath(); ctx.ellipse(hx, hy + 1, 17.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#090604';
          ctx.beginPath(); ctx.ellipse(hx, hy + 2.5, 12.5, 8.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#69472a'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.ellipse(hx, hy, 21, 15.5, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (variant === 'stony') {
          ctx.fillStyle = '#523b26';
          ctx.beginPath(); ctx.ellipse(hx, hy, 20.5, 15.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#211811';
          ctx.beginPath(); ctx.ellipse(hx, hy + 1, 15.5, 11.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#6b5540'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(hx, hy, 20, 14.8, 0, 0, Math.PI * 2); ctx.stroke();
          for (const [rx, ry, rr] of [[-15, -7, 3.8], [14, -8, 3.4], [-13, 9, 3.2], [15, 7, 4.0], [2, -13, 3.0]]) {
            ctx.fillStyle = '#808b94'; ctx.strokeStyle = '#2d3338'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(hx + rx, hy + ry, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        } else {
          ctx.fillStyle = '#4a321e';
          ctx.beginPath(); ctx.ellipse(hx, hy, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1c120a';
          ctx.beginPath(); ctx.ellipse(hx, hy + 1, 16, 11.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#6e4c2e'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(hx, hy, 19.5, 14.5, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (h.item && ITEMS[h.item.id]) {
          ctx.save();
          ctx.translate(hx - 9, hy - 9);
          ctx.globalAlpha = 0.85;
          drawItemSprite(ctx, h.item.id, 18, h.item);
          ctx.restore();
        }
      } else if (h.filled && h.item) {
        ctx.fillStyle = 'rgba(94, 62, 34, 0.72)';
        ctx.beginPath(); ctx.ellipse(hx, hy, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(130, 88, 50, 0.6)';
        ctx.beginPath(); ctx.ellipse(hx - 4, hy - 2, 5, 3, 0.2, 0, Math.PI * 2); ctx.fill();
      } else if (h.hits > 0) {
        const ratio = Math.min(1, h.hits / Math.max(1, h.maxHits));
        ctx.fillStyle = 'rgba(72, 46, 24, 0.75)';
        ctx.beginPath(); ctx.ellipse(hx, hy, 8 + ratio * 10, 6 + ratio * 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#140f0c'; ctx.fillRect(hx - 14, hy - 22, 28, 5);
        ctx.fillStyle = '#e0a94f'; ctx.fillRect(hx - 13, hy - 21, 26 * ratio, 3);
      }
    }
  }

  // 3c. Jeunes pousses (arbres et buissons a baies en cours de repousse)
  if (Array.isArray(world.saplings) && world.saplings.length > 0) {
    for (const sp of world.saplings) {
      if (sp.x < camera.x - halfW - 40 || sp.x > camera.x + halfW + 40 || sp.y < camera.y - halfH - 40 || sp.y > camera.y + halfH + 40) continue;
      const prog = Math.max(0, Math.min(1, 1 - (sp.growTimer / (sp.maxGrow || 120))));
      const sc = 0.72 + prog * 0.45;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.ellipse(0, 5, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      if (sp.targetType === 'bush') {
        ctx.fillStyle = '#2c7a3b'; ctx.strokeStyle = '#143d1c'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(-3, 0, 5, 0, Math.PI * 2); ctx.arc(3, 1, 4.5, 0, Math.PI * 2); ctx.arc(0, -3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (prog > 0.55) {
          ctx.fillStyle = '#e74c3c';
          ctx.beginPath(); ctx.arc(-2, -2, 1.5, 0, Math.PI * 2); ctx.arc(2.5, 0.5, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const isBirch = sp.targetType === 'birch_tree';
        ctx.fillStyle = isBirch ? '#ede7db' : '#6e4520';
        ctx.strokeStyle = '#24150a'; ctx.lineWidth = 1.3;
        ctx.fillRect(-2, -4, 4, 9); ctx.strokeRect(-2, -4, 4, 9);
        ctx.fillStyle = isBirch ? '#6ec95f' : '#3a8c3c';
        ctx.strokeStyle = '#174219'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(0, -8, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isBirch ? '#a4eb8a' : '#5bb850';
        ctx.beginPath(); ctx.arc(-2, -9.5, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // 3d. Objets jetes au sol (flottent dans les airs + clignotent avant despawn a 10s)
  if (Array.isArray(world.droppedItems) && world.droppedItems.length > 0) {
    for (const d of world.droppedItems) {
      if (d.x < camera.x - halfW - 40 || d.x > camera.x + halfW + 40 || d.y < camera.y - halfH - 40 || d.y > camera.y + halfH + 40) continue;
      if (d.life < 2.2 && Math.floor(now / 120) % 2 === 0) continue;
      const bob = Math.sin(now * 0.006 + (d.bobPhase || 0)) * 4.2;
      ctx.save();
      ctx.translate(d.x, d.y);
      const shScale = 1 - (bob + 4.2) * 0.03;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath(); ctx.ellipse(0, 9, 10 * shScale, 4.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -4 + bob, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.save();
      ctx.translate(-12, -16 + bob);
      drawItemSprite(ctx, d.item.id, 24, d.item);
      ctx.restore();
      if (d.item.count > 1) {
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#120c08';
        ctx.fillText(`x${d.item.count}`, 10, 6 + bob);
        ctx.fillStyle = '#ffeaa7';
        ctx.fillText(`x${d.item.count}`, 9, 5 + bob);
      }
      ctx.restore();
    }
  }

  // 4. Cadavres
  for (const corpse of world.corpses) {
    if (
      corpse.x < camera.x - halfW - 50 || corpse.x > camera.x + halfW + 50 ||
      corpse.y < camera.y - halfH - 50 || corpse.y > camera.y + halfH + 50
    ) continue;
    drawCorpse(ctx, corpse, now);
  }

  // 5. Objets tries par Y (avec vent subtil sur les arbres et buissons)
  const visibleObjects = getObjectsInBounds(world, startX - 2, endX + 2, startY - 2, endY + 2);
  visibleObjects.sort((a, b) => a.y - b.y);

  for (const obj of visibleObjects) {
    drawObject(ctx, obj, now, player.spawnBedId, sun, graphicsUltra);
  }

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

  // Pre-calcul unique des sources de lumiere actives (optimisation FPS la nuit : O(N) au lieu de O(N^2))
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

  // 11. Toits dynamiques (ombres portees 2.5D dirigees selon le soleil en mode Ultra)
  if (graphicsUltra) {
    const shX = Math.max(-10, Math.min(12, sun.sx * 0.75));
    const shY = Math.max(5, Math.min(12, sun.sy * 0.85));
    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const key = `${x},${y}`;
        if (!world.roofs[key]) continue;
        const isInsideCluster = activeRoofKeys && activeRoofKeys.has(key);
        const alpha = isInsideCluster ? roofAlpha : 1;
        if (alpha <= 0.15) continue;
        const px = x * TILE_SIZE; const py = y * TILE_SIZE;
        ctx.fillStyle = `rgba(8, 10, 16, ${sun.alpha * 1.15 * alpha})`;
        if (!world.roofs[`${x},${y + 1}`]) ctx.fillRect(px + Math.max(0, shX), py + TILE_SIZE, TILE_SIZE, shY);
        if (shX >= 0 && !world.roofs[`${x + 1},${y}`]) ctx.fillRect(px + TILE_SIZE, py + 4, Math.max(6, shX), TILE_SIZE);
        if (shX < 0 && !world.roofs[`${x - 1},${y}`]) ctx.fillRect(px + shX, py + 4, -shX, TILE_SIZE);
      }
    }
  }

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      const key = `${x},${y}`;
      const rf = world.roofs[key];
      if (!rf) continue;
      const isInsideCluster = activeRoofKeys && activeRoofKeys.has(key);
      const alpha = isInsideCluster ? roofAlpha : 1;
      const rType = typeof rf === 'string' ? rf : rf.type;

      if (alpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = alpha;
        if (rType === 'stone_roof') drawStoneRoof(ctx, x * TILE_SIZE, y * TILE_SIZE);
        else drawWoodRoof(ctx, x * TILE_SIZE, y * TILE_SIZE);
        ctx.restore();
      } else if (holdingRoof) {
        ctx.strokeStyle = 'rgba(245, 166, 73, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x * TILE_SIZE + 2, y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      }
    }
  }

  // 11b. Portes EXTERIEURES uniquement + renforts des murs fortifies visibles depuis dehors
  for (const obj of visibleObjects) {
    const key = `${obj.gx},${obj.gy}`;
    if (!world.roofs[key]) continue;
    const isInsideCluster = activeRoofKeys && activeRoofKeys.has(key);
    const alpha = isInsideCluster ? roofAlpha : 1;
    if (alpha <= 0.12) continue;

    const isExterior = isExteriorRoofTile(world, obj.gx, obj.gy);
    if (!isExterior) continue;

    if (obj.type === 'wood_door' || obj.type === 'stone_door') {
      // Integration realiste de la porte dans la facade exterieure sous le toit (jamais posee au-dessus du toit)
      const px = obj.gx * TILE_SIZE;
      const py = obj.gy * TILE_SIZE;
      const isStone = obj.type === 'stone_door';
      const frameCol = isStone ? '#3c434a' : '#3d240f';
      const leafCol = obj.open ? 'rgba(20, 14, 9, 0.72)' : (isStone ? '#7b8690' : '#966130');
      const handleCol = isStone ? '#d8e2eb' : '#f2c15a';

      ctx.save();
      ctx.globalAlpha = alpha;
      const drawDoorEdge = (ex, ey, ew, eh, horiz) => {
        ctx.fillStyle = frameCol;
        ctx.fillRect(ex, ey, ew, eh);
        ctx.fillStyle = leafCol;
        if (horiz) {
          ctx.fillRect(ex + 6, ey + 1, ew - 12, eh - 2);
          if (!obj.open) { ctx.fillStyle = handleCol; ctx.fillRect(ex + ew - 13, ey + 2, 4, eh - 4); }
        } else {
          ctx.fillRect(ex + 1, ey + 6, ew - 2, eh - 12);
          if (!obj.open) { ctx.fillStyle = handleCol; ctx.fillRect(ex + 2, ey + eh - 13, ew - 4, 4); }
        }
        ctx.strokeStyle = '#1a110a'; ctx.lineWidth = 1.2;
        ctx.strokeRect(ex, ey, ew, eh);
      };
      const rot = ((obj.rotation || 0) % 4 + 4) % 4;
      const openS = !world.roofs[`${obj.gx},${obj.gy + 1}`];
      const openN = !world.roofs[`${obj.gx},${obj.gy - 1}`];
      const openW = !world.roofs[`${obj.gx - 1},${obj.gy}`];
      const openE = !world.roofs[`${obj.gx + 1},${obj.gy}`];
      if (rot === 0) {
        if (openS || !openN) drawDoorEdge(px, py + TILE_SIZE - 8, TILE_SIZE, 8, true);
        else drawDoorEdge(px, py, TILE_SIZE, 8, true);
      } else if (rot === 2) {
        if (openN || !openS) drawDoorEdge(px, py, TILE_SIZE, 8, true);
        else drawDoorEdge(px, py + TILE_SIZE - 8, TILE_SIZE, 8, true);
      } else if (rot === 1) {
        if (openE || !openW) drawDoorEdge(px + TILE_SIZE - 8, py, 8, TILE_SIZE, false);
        else drawDoorEdge(px, py, 8, TILE_SIZE, false);
      } else {
        if (openW || !openE) drawDoorEdge(px, py, 8, TILE_SIZE, false);
        else drawDoorEdge(px + TILE_SIZE - 8, py, 8, TILE_SIZE, false);
      }
      ctx.restore();
    } else if (obj.type === 'wood_glass_wall' || obj.type === 'stone_glass_wall') {
      // Fenetre 3D qui ressort vers l'exterieur sur la facade sous le toit !
      const px = obj.gx * TILE_SIZE;
      const py = obj.gy * TILE_SIZE;
      const isStone = obj.type === 'stone_glass_wall';
      const frameCol = isStone ? '#565f66' : '#633c1b';
      const sillCol = isStone ? '#8c97a1' : '#8f5b2e';
      const hasIndoorLight = isNightTime && (
        ((player.heldItemId === 'torch' || player.heldItemId === 'bone_torch' || player.armor?.offhand?.id === 'torch' || player.armor?.offhand?.id === 'bone_torch') && Math.hypot(player.x - obj.x, player.y - obj.y) < 280) ||
        hasLightNear(obj.x, obj.y, 320)
      );
      const glassCol = hasIndoorLight ? '#ffd06b' : (isNightTime ? '#2d6a85' : '#7ae0ff');

      ctx.save();
      ctx.globalAlpha = alpha;
      const drawExtWindow = (side) => {
        // side: 'S', 'N', 'W', 'E' -> la fenetre ressort de 6px vers l'exterieur avec ombre 3D et rebord
        if (side === 'S') {
          ctx.fillStyle = 'rgba(0,0,0,0.38)';
          ctx.fillRect(px + 6, py + TILE_SIZE + 2, TILE_SIZE - 12, 6);
          ctx.fillStyle = frameCol; ctx.strokeStyle = '#1b140e'; ctx.lineWidth = 1.4;
          ctx.fillRect(px + 7, py + TILE_SIZE - 8, TILE_SIZE - 14, 12); ctx.strokeRect(px + 7, py + TILE_SIZE - 8, TILE_SIZE - 14, 12);
          ctx.fillStyle = glassCol;
          ctx.fillRect(px + 10, py + TILE_SIZE - 6, TILE_SIZE - 20, 6);
          ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(px + 12, py + TILE_SIZE - 5, 8, 2);
          ctx.fillStyle = sillCol;
          ctx.fillRect(px + 5, py + TILE_SIZE + 1, TILE_SIZE - 10, 4); ctx.strokeRect(px + 5, py + TILE_SIZE + 1, TILE_SIZE - 10, 4);
        } else if (side === 'N') {
          ctx.fillStyle = frameCol; ctx.strokeStyle = '#1b140e'; ctx.lineWidth = 1.4;
          ctx.fillRect(px + 7, py - 4, TILE_SIZE - 14, 12); ctx.strokeRect(px + 7, py - 4, TILE_SIZE - 14, 12);
          ctx.fillStyle = glassCol;
          ctx.fillRect(px + 10, py, TILE_SIZE - 20, 6);
          ctx.fillStyle = sillCol;
          ctx.fillRect(px + 5, py - 5, TILE_SIZE - 10, 4); ctx.strokeRect(px + 5, py - 5, TILE_SIZE - 10, 4);
        } else if (side === 'W') {
          ctx.fillStyle = frameCol; ctx.strokeStyle = '#1b140e'; ctx.lineWidth = 1.4;
          ctx.fillRect(px - 4, py + 7, 12, TILE_SIZE - 14); ctx.strokeRect(px - 4, py + 7, 12, TILE_SIZE - 14);
          ctx.fillStyle = glassCol;
          ctx.fillRect(px, py + 10, 6, TILE_SIZE - 20);
          ctx.fillStyle = sillCol;
          ctx.fillRect(px - 5, py + 5, 4, TILE_SIZE - 10); ctx.strokeRect(px - 5, py + 5, 4, TILE_SIZE - 10);
        } else if (side === 'E') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(px + TILE_SIZE + 2, py + 7, 5, TILE_SIZE - 12);
          ctx.fillStyle = frameCol; ctx.strokeStyle = '#1b140e'; ctx.lineWidth = 1.4;
          ctx.fillRect(px + TILE_SIZE - 8, py + 7, 12, TILE_SIZE - 14); ctx.strokeRect(px + TILE_SIZE - 8, py + 7, 12, TILE_SIZE - 14);
          ctx.fillStyle = glassCol;
          ctx.fillRect(px + TILE_SIZE - 6, py + 10, 6, TILE_SIZE - 20);
          ctx.fillStyle = sillCol;
          ctx.fillRect(px + TILE_SIZE + 1, py + 5, 4, TILE_SIZE - 10); ctx.strokeRect(px + TILE_SIZE + 1, py + 5, 4, TILE_SIZE - 10);
        }
      };
      if (!world.roofs[`${obj.gx},${obj.gy + 1}`]) drawExtWindow('S');
      else if (!world.roofs[`${obj.gx},${obj.gy - 1}`]) drawExtWindow('N');
      else if (!world.roofs[`${obj.gx - 1},${obj.gy}`]) drawExtWindow('W');
      else if (!world.roofs[`${obj.gx + 1},${obj.gy}`]) drawExtWindow('E');
      ctx.restore();
    } else if (obj.type === 'stone_wall' && obj.fortified) {
      // Renforts en bois visibles sur la bordure exterieure du mur fortifie meme sous le toit
      const px = obj.gx * TILE_SIZE;
      const py = obj.gy * TILE_SIZE;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#784820';
      ctx.strokeStyle = '#291608';
      ctx.lineWidth = 1.4;
      if (!world.roofs[`${obj.gx},${obj.gy - 1}`]) { ctx.fillRect(px, py, TILE_SIZE, 7); ctx.strokeRect(px, py, TILE_SIZE, 7); }
      if (!world.roofs[`${obj.gx},${obj.gy + 1}`]) { ctx.fillRect(px, py + TILE_SIZE - 7, TILE_SIZE, 7); ctx.strokeRect(px, py + TILE_SIZE - 7, TILE_SIZE, 7); }
      if (!world.roofs[`${obj.gx - 1},${obj.gy}`]) { ctx.fillRect(px, py, 7, TILE_SIZE); ctx.strokeRect(px, py, 7, TILE_SIZE); }
      if (!world.roofs[`${obj.gx + 1},${obj.gy}`]) { ctx.fillRect(px + TILE_SIZE - 7, py, 7, TILE_SIZE); ctx.strokeRect(px + TILE_SIZE - 7, py, 7, TILE_SIZE); }
      // Clous d'angle metalliques
      ctx.fillStyle = '#dce5ed';
      ctx.fillRect(px + 2, py + 2, 3, 3);
      ctx.fillRect(px + TILE_SIZE - 5, py + 2, 3, 3);
      ctx.fillRect(px + 2, py + TILE_SIZE - 5, 3, 3);
      ctx.fillRect(px + TILE_SIZE - 5, py + TILE_SIZE - 5, 3, 3);
      ctx.restore();
    }
  }

  if (!isMenu && preview && preview.layer === 'roof') drawPreview(ctx, preview);

  // 12. Ombres de nuages legeres le jour (uniquement dehors et jamais a l'interieur des maisons ni la nuit)
  const darkness = isMenu ? 0.34 : computeDarkness(timeOfDay);
  const showClouds = !underRoof && roofAlpha > 0.92 && darkness < 0.22 && enclosedAlpha < 0.05;
  if (showClouds) {
    const cloudAlpha = (1 - darkness / 0.22) * 0.085;
    ctx.save();
    ctx.fillStyle = `rgba(12, 22, 32, ${cloudAlpha})`;
    const driftX = (now * 0.012) % 640;
    const baseCx = Math.floor((camera.x - driftX) / 640) * 640 + driftX;
    const baseCy = Math.floor(camera.y / 520) * 520;
    for (let cy = baseCy - 520; cy <= baseCy + 520; cy += 520) {
      for (let cx = baseCx - 640; cx <= baseCx + 640; cx += 640) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 180, 75, 0.15, 0, Math.PI * 2);
        ctx.ellipse(cx + 110, cy + 25, 130, 58, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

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

  ctx.restore();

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

  // 21. Boussole Lit & Cadavres (avec distance exacte en metres)
  if (!isMenu) {
    if (player.spawnBedId) {
      const bed = world.objects.find(o => o.id === player.spawnBedId);
      if (bed) {
        const dM = Math.round(Math.hypot(bed.x - player.x, bed.y - player.y) / TILE_SIZE);
        drawEdgeIndicator(ctx, canvas, camera, bed.x, bed.y, '#e85545', `LIT ${dM}m`);
      }
    }
    for (const corpse of world.corpses) {
      if (corpse.isAncient) continue;
      const dM = Math.round(Math.hypot(corpse.x - player.x, corpse.y - player.y) / TILE_SIZE);
      drawEdgeIndicator(ctx, canvas, camera, corpse.x, corpse.y, '#f5c378', `STUFF ${dM}m`);
    }
  }
}

function drawWarmGlow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255, 130, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
}

export function renderMinimap(minimapCanvas, world, player) {
  const mctx = minimapCanvas.getContext('2d');
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const radiusTiles = 18;
  const cellSize = w / (radiusTiles * 2);

  mctx.fillStyle = '#184461';
  mctx.fillRect(0, 0, w, h);

  const pgx = Math.floor(player.x / TILE_SIZE);
  const pgy = Math.floor(player.y / TILE_SIZE);

  for (let dy = -radiusTiles; dy < radiusTiles; dy++) {
    for (let dx = -radiusTiles; dx < radiusTiles; dx++) {
      const gx = pgx + dx; const gy = pgy + dy;
      const key = `${gx},${gy}`;
      let col = '#1d5d8a';
      const t = getTileAtGrid(world, gx, gy);
      if (t === 1) col = '#d8c088';
      else if (t === 2) col = '#558c44';
      else if (t === 3) col = '#3d6e31';
      else if (t === 4) col = '#74b552';

      if (world.floors[key]) {
        const ft = typeof world.floors[key] === 'string' ? world.floors[key] : world.floors[key].type;
        col = ft === 'stone_floor' ? '#7b858d' : '#8f6034';
      }
      if (world.roofs[key]) {
        const rt = typeof world.roofs[key] === 'string' ? world.roofs[key] : world.roofs[key].type;
        col = rt === 'stone_roof' ? '#576068' : '#753b1e';
      }

      mctx.fillStyle = col;
      mctx.fillRect((dx + radiusTiles) * cellSize, (dy + radiusTiles) * cellSize, Math.ceil(cellSize), Math.ceil(cellSize));
    }
  }

  const nearObjs = getObjectsInBounds(world, pgx - radiusTiles - 1, pgx + radiusTiles + 1, pgy - radiusTiles - 1, pgy + radiusTiles + 1);
  for (const obj of nearObjs) {
    const rx = (obj.x / TILE_SIZE - pgx + radiusTiles) * cellSize;
    const ry = (obj.y / TILE_SIZE - pgy + radiusTiles) * cellSize;
    if (rx < 0 || ry < 0 || rx > w || ry > h) continue;

    if (obj.type === 'wood_wall' || obj.type === 'wood_door') {
      mctx.fillStyle = '#3b240f'; mctx.fillRect(rx - 2, ry - 2, 4, 4);
    } else if (obj.type === 'stone_wall' || obj.type === 'stone_door') {
      mctx.fillStyle = '#9aa5ad'; mctx.fillRect(rx - 2, ry - 2, 4, 4);
    } else if (obj.type === 'chest') {
      mctx.fillStyle = '#d9963b'; mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
    } else if (obj.type === 'bestiary') {
      mctx.fillStyle = '#c0392b'; mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
    } else if (obj.type === 'water_purifier') {
      mctx.fillStyle = '#5ee3ff'; mctx.fillRect(rx - 2.5, ry - 2.5, 5, 5);
    } else if (obj.type === 'campfire' || obj.type === 'bone_torch' || obj.type === 'furnace') {
      mctx.fillStyle = '#ff9f43'; mctx.beginPath(); mctx.arc(rx, ry, 2.6, 0, Math.PI * 2); mctx.fill();
    } else if (obj.type === 'smelter') {
      mctx.fillStyle = '#ff7b29'; mctx.beginPath(); mctx.arc(rx, ry, 2.8, 0, Math.PI * 2); mctx.fill();
    }
  }

  const playerCorpses = (world.corpses || []).filter(c => !c.isAncient);
  const lastDeath = playerCorpses.length > 0 ? playerCorpses[playerCorpses.length - 1] : null;
  if (lastDeath) {
    const rawX = (lastDeath.x / TILE_SIZE - pgx + radiusTiles) * cellSize;
    const rawY = (lastDeath.y / TILE_SIZE - pgy + radiusTiles) * cellSize;
    const dx = Math.max(9, Math.min(w - 9, rawX));
    const dy = Math.max(16, Math.min(h - 9, rawY));
    mctx.save();
    mctx.translate(dx, dy);
    drawWaypointIcon(mctx, 'skull', 13, '#ffffff');
    mctx.restore();
  }

  if (Array.isArray(world.waypoints)) {
    for (const wp of world.waypoints) {
      const rawX = (wp.gx + 0.5 - pgx + radiusTiles) * cellSize;
      const rawY = (wp.gy + 0.5 - pgy + radiusTiles) * cellSize;
      const wx = Math.max(8, Math.min(w - 8, rawX));
      const wy = Math.max(16, Math.min(h - 8, rawY));
      mctx.save();
      mctx.translate(wx, wy);
      drawWaypointIcon(mctx, wp.icon || 'star', 12, wp.color || '#ffd166');
      mctx.restore();
    }
  }

  // Radar creatures style Xaero's Minimap (animaux & monstres proches)
  if (world.animals) {
    for (const a of world.animals) {
      const rx = (a.x / TILE_SIZE - pgx + radiusTiles) * cellSize;
      const ry = (a.y / TILE_SIZE - pgy + radiusTiles) * cellSize;
      if (rx < 3 || ry < 3 || rx > w - 3 || ry > h - 3) continue;
      mctx.fillStyle = a.animalType === 'pig' ? '#ff9eb5' : a.animalType === 'sheep' ? '#f5f2eb' : '#b87a4b';
      mctx.beginPath(); mctx.arc(rx, ry, 2.0, 0, Math.PI * 2); mctx.fill();
    }
  }
  if (world.mobs) {
    for (const m of world.mobs) {
      const rx = (m.x / TILE_SIZE - pgx + radiusTiles) * cellSize;
      const ry = (m.y / TILE_SIZE - pgy + radiusTiles) * cellSize;
      if (rx < 3 || ry < 3 || rx > w - 3 || ry > h - 3) continue;
      mctx.fillStyle = m.mobType === 'skeleton' ? '#e6eef5' : '#ff3b3b';
      mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 0.8;
      mctx.beginPath(); mctx.arc(rx, ry, 2.4, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
    }
  }

  // Points cardinaux style Xaero
  mctx.fillStyle = 'rgba(14, 10, 8, 0.72)';
  mctx.fillRect(w / 2 - 7, 2, 14, 12);
  mctx.fillStyle = '#ffd166';
  mctx.font = '900 10px sans-serif';
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  mctx.fillText('N', w / 2, 8);

  // Croix rouge du tresor directement sur la minimap si le joueur a une Carte au Tresor !
  if (player && Array.isArray(player.slots)) {
    for (const s of player.slots) {
      if (!s || s.id !== 'treasure_map' || s.found || typeof s.tx !== 'number') continue;
      const rawX = (s.tx + 0.5 - pgx + radiusTiles) * cellSize;
      const rawY = (s.ty + 0.5 - pgy + radiusTiles) * cellSize;
      const cx = Math.max(8, Math.min(w - 8, rawX));
      const cy = Math.max(18, Math.min(h - 8, rawY));
      mctx.strokeStyle = '#ff2e2e';
      mctx.lineWidth = 2.6;
      mctx.lineCap = 'round';
      mctx.beginPath();
      mctx.moveTo(cx - 4.5, cy - 4.5); mctx.lineTo(cx + 4.5, cy + 4.5);
      mctx.moveTo(cx + 4.5, cy - 4.5); mctx.lineTo(cx - 4.5, cy + 4.5);
      mctx.stroke();
    }
  }

  mctx.fillStyle = '#ffffff';
  mctx.beginPath(); mctx.arc(w / 2, h / 2, 3.5, 0, Math.PI * 2); mctx.fill();
  mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 1.5; mctx.stroke();

  // Repere Nord (N) en haut au centre de la minimap
  mctx.fillStyle = 'rgba(18, 13, 10, 0.82)';
  mctx.fillRect(w / 2 - 8, 2, 16, 13);
  mctx.fillStyle = '#ffd166';
  mctx.font = '900 10px sans-serif';
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  mctx.fillText('N', w / 2, 9);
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

function drawEdgeIndicator(ctx, canvas, camera, wx, wy, color, label) {
  const sx = (wx - camera.x) * camera.zoom + canvas.width / 2;
  const sy = (wy - camera.y) * camera.zoom + canvas.height / 2;
  const pad = 42;
  if (sx > pad && sx < canvas.width - pad && sy > pad && sy < canvas.height - pad) return;

  const angle = Math.atan2(sy - canvas.height / 2, sx - canvas.width / 2);
  const cx = canvas.width / 2; const cy = canvas.height / 2;
  const maxX = cx - pad; const maxY = cy - pad;
  const cos = Math.cos(angle); const sin = Math.sin(angle);
  const t = Math.min(Math.abs(cos) > 0.001 ? maxX / Math.abs(cos) : Infinity, Math.abs(sin) > 0.001 ? maxY / Math.abs(sin) : Infinity);
  const ix = cx + cos * t; const iy = cy + sin * t;

  ctx.save();
  ctx.translate(ix, iy);
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = color; ctx.strokeStyle = '#140f0c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#140f0c'; ctx.fillText(label, 1, 19);
  ctx.fillStyle = color; ctx.fillText(label, 0, 18);
  ctx.restore();
}

function drawCorpse(ctx, corpse, now) {
  ctx.save();
  ctx.translate(corpse.x, corpse.y);
  if (corpse.isAncient) {
    const v = corpse.variant ?? (corpse.id % 3);
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath(); ctx.ellipse(0, 6, 20, 9, 0, 0, Math.PI * 2); ctx.fill();

    if (v === 2) {
      ctx.fillStyle = 'rgba(82, 58, 34, 0.65)';
      ctx.beginPath(); ctx.ellipse(-4, 4, 16, 8, 0.1, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = '#26221c'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 5); ctx.lineTo(-6, 2); ctx.lineTo(8, -1);
    ctx.moveTo(-13, -4); ctx.lineTo(-6, 2);
    ctx.moveTo(2, -1); ctx.lineTo(5, -10);
    ctx.moveTo(2, 0); ctx.lineTo(7, 9);
    ctx.stroke();

    ctx.strokeStyle = '#ebe4d3'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, 5); ctx.lineTo(-6, 2); ctx.lineTo(8, -1);
    ctx.moveTo(-13, -4); ctx.lineTo(-6, 2);
    ctx.moveTo(2, -1); ctx.lineTo(5, -10);
    ctx.moveTo(2, 0); ctx.lineTo(7, 9);
    ctx.stroke();

    ctx.strokeStyle = '#f2ece0'; ctx.lineWidth = 2.0;
    for (const rx of [-2, 1, 4]) {
      ctx.beginPath(); ctx.moveTo(rx, -6); ctx.lineTo(rx, 5); ctx.stroke();
    }

    ctx.fillStyle = '#efe8d8'; ctx.strokeStyle = '#24201a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(12, -1, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(15.5, -3.5, 3.5, 5); ctx.strokeRect(15.5, -3.5, 3.5, 5);
    ctx.fillStyle = '#1c1814';
    ctx.beginPath(); ctx.arc(13.2, -3.2, 1.7, 0, Math.PI * 2); ctx.arc(13.2, 1.2, 1.7, 0, Math.PI * 2); ctx.fill();

    if (v === 0) {
      ctx.fillStyle = '#6b492c'; ctx.strokeStyle = '#24170c'; ctx.lineWidth = 1.4;
      ctx.fillRect(-16, -9, 9, 8); ctx.strokeRect(-16, -9, 9, 8);
      ctx.fillStyle = '#d9b56c'; ctx.fillRect(-13, -6, 3, 2.5);
    } else if (v === 1) {
      ctx.fillStyle = '#754622'; ctx.strokeStyle = '#241307'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(11, -1, 7.2, Math.PI * 0.55, Math.PI * 1.45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9aa7b0'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(15, 13); ctx.stroke();
    } else {
      ctx.fillStyle = '#4a7a38';
      ctx.beginPath(); ctx.arc(-4, 2, 3.5, 0, Math.PI * 2); ctx.arc(2, -4, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  const pulse = 0.25 + Math.sin(now * 0.005) * 0.12;
  ctx.strokeStyle = `rgba(245, 195, 120, ${pulse + 0.25})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0, 6, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2d4b66'; ctx.strokeStyle = '#141e26'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(-3, 2, 13, 8, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#784a26'; ctx.strokeStyle = '#291608';
  ctx.fillRect(-14, -7, 10, 12); ctx.strokeRect(-14, -7, 10, 12);
  ctx.fillStyle = '#f5c378'; ctx.fillRect(-11, -3, 4, 3);
  ctx.fillStyle = '#d9ad8b';
  ctx.beginPath(); ctx.arc(10, -2, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawPreview(ctx, preview) {
  const px = preview.gx * TILE_SIZE; const py = preview.gy * TILE_SIZE;
  const rot = (preview.rotation || 0) * (Math.PI / 2);
  ctx.save();

  // QOL #3 : Apercu du rayon de lumiere avant pose pour Feu de Camp et Torche en Os
  if (preview.placeType === 'campfire' || preview.placeType === 'bone_torch') {
    const lightR = preview.placeType === 'campfire' ? 195 : 155;
    const cx = px + TILE_SIZE / 2;
    const cy = py + TILE_SIZE / 2;
    ctx.save();
    ctx.fillStyle = preview.valid ? 'rgba(255, 190, 90, 0.09)' : 'rgba(255, 90, 90, 0.08)';
    ctx.beginPath(); ctx.arc(cx, cy, lightR, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = preview.valid ? 'rgba(255, 206, 110, 0.65)' : 'rgba(255, 110, 110, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, lightR, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = preview.valid ? 'rgba(65, 210, 115, 0.28)' : 'rgba(230, 65, 65, 0.32)';
  ctx.strokeStyle = preview.valid ? '#4be381' : '#ff5e57'; ctx.lineWidth = 2;
  ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

  ctx.translate(px + TILE_SIZE / 2, py + TILE_SIZE / 2);
  ctx.rotate(rot);

  // Petite fleche directionnelle pour voir le sens de rotation (touche R)
  ctx.fillStyle = preview.valid ? '#b2f7c8' : '#ffb3b0';
  ctx.beginPath();
  ctx.moveTo(0, -TILE_SIZE / 2 + 3);
  ctx.lineTo(5, -TILE_SIZE / 2 + 9);
  ctx.lineTo(-5, -TILE_SIZE / 2 + 9);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.76;
  ctx.translate(-16, -16);
  drawItemSprite(ctx, preview.itemId, 32);
  ctx.restore();

  // QOL : Compteur d'elements restants sur l'apercu de construction
  if (typeof preview.count === 'number' && preview.count > 0) {
    ctx.save();
    const label = `x${preview.count}`;
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(label).width;
    const bx = px + TILE_SIZE - tw - 9;
    const by = py + TILE_SIZE - 16;
    ctx.fillStyle = 'rgba(18, 13, 9, 0.88)';
    ctx.fillRect(bx, by, tw + 7, 14);
    ctx.strokeStyle = preview.valid ? '#4be381' : '#ff5e57';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, tw + 7, 14);
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + 3.5, by + 7.5);
    ctx.restore();
  }
}

function drawWoodFloor(ctx, px, py) {
  ctx.fillStyle = '#8f6034'; ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#9c6b3c';
  ctx.fillRect(px + 1, py + 2, TILE_SIZE - 2, 13);
  ctx.fillRect(px + 1, py + 18, TILE_SIZE - 2, 13);
  ctx.fillRect(px + 1, py + 34, TILE_SIZE - 2, 12);
  ctx.strokeStyle = '#5c391a'; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px, py + 16); ctx.lineTo(px + TILE_SIZE, py + 16);
  ctx.moveTo(px, py + 32); ctx.lineTo(px + TILE_SIZE, py + 32);
  ctx.moveTo(px + 20, py); ctx.lineTo(px + 20, py + 16);
  ctx.moveTo(px + 34, py + 16); ctx.lineTo(px + 34, py + 32);
  ctx.moveTo(px + 14, py + 32); ctx.lineTo(px + 14, py + TILE_SIZE);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(42, 24, 10, 0.35)';
  ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
}

function drawStoneFloor(ctx, px, py) {
  ctx.fillStyle = '#5e676e'; ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#758088';
  ctx.fillRect(px + 2, py + 2, 20, 20); ctx.fillRect(px + 26, py + 2, 20, 20);
  ctx.fillRect(px + 2, py + 26, 20, 20); ctx.fillRect(px + 26, py + 26, 20, 20);
  ctx.fillStyle = '#8b969e';
  ctx.fillRect(px + 2, py + 2, 20, 3); ctx.fillRect(px + 26, py + 2, 20, 3);
  ctx.fillRect(px + 2, py + 26, 20, 3); ctx.fillRect(px + 26, py + 26, 20, 3);
  ctx.strokeStyle = 'rgba(30, 35, 40, 0.45)';
  ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
}

function drawWoodRoof(ctx, px, py) {
  ctx.fillStyle = '#6e361b'; ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  for (let i = 0; i < 3; i++) {
    const ry = py + i * 16;
    ctx.fillStyle = i % 2 === 0 ? '#874524' : '#7d3f20';
    ctx.fillRect(px + 1, ry + 1, TILE_SIZE - 2, 13);
    ctx.fillStyle = '#9e5631'; ctx.fillRect(px + 1, ry + 1, TILE_SIZE - 2, 3);
    ctx.fillStyle = '#4a210d'; ctx.fillRect(px, ry + 14, TILE_SIZE, 2);
  }
  ctx.strokeStyle = '#381809'; ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
}

function drawStoneRoof(ctx, px, py) {
  ctx.fillStyle = '#444b52'; ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  for (let i = 0; i < 3; i++) {
    const ry = py + i * 16;
    ctx.fillStyle = i % 2 === 0 ? '#626c75' : '#58626b';
    ctx.fillRect(px + 1, ry + 1, TILE_SIZE - 2, 13);
    ctx.fillStyle = '#7e8994'; ctx.fillRect(px + 1, ry + 1, TILE_SIZE - 2, 3);
    ctx.fillStyle = '#2d3238'; ctx.fillRect(px, ry + 14, TILE_SIZE, 2);
  }
  ctx.strokeStyle = '#24292e'; ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
}

function drawObject(ctx, obj, now, spawnBedId, sun = { sx: 5, sy: 12, alpha: 0.26 }, graphicsUltra = true) {
  ctx.save();
  const ox = obj.shakeTimer > 0 ? Math.sin(obj.shakeTimer * 55) * 4 : 0;
  ctx.translate(obj.x + ox, obj.y);

  const wind = Math.sin(now * 0.0018 + obj.gx * 0.5 + obj.gy * 0.3) * 1.8;
  ctx.save();
  if (obj.rotation) ctx.rotate(obj.rotation * (Math.PI / 2));

  if (obj.type === 'big_birch_tree') {
    ctx.fillStyle = `rgba(8, 12, 10, ${sun.alpha})`;
    ctx.beginPath(); ctx.ellipse(sun.sx * 1.15, 15 + sun.sy * 0.8, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Tronc massif blanc strie bouleau
    ctx.fillStyle = '#f4f0e8'; ctx.strokeStyle = '#24211c'; ctx.lineWidth = 2.2;
    ctx.fillRect(-11, -8, 22, 29); ctx.strokeRect(-11, -8, 22, 29);
    ctx.fillStyle = '#2e2a24';
    ctx.fillRect(-9, -2, 9, 2.5); ctx.fillRect(0, 4, 10, 2.5); ctx.fillRect(-8, 10, 8, 2.2); ctx.fillRect(1, 15, 9, 2.2);
    // Couronne geante vert lumineux
    ctx.fillStyle = '#327a2f'; ctx.beginPath(); ctx.arc(wind * 0.8, -16, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#174015'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#5bb84c';
    ctx.beginPath();
    ctx.arc(-11 + wind, -20, 19, 0, Math.PI * 2);
    ctx.arc(12 + wind, -16, 18, 0, Math.PI * 2);
    ctx.arc(0 + wind, -27, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#92e677';
    ctx.beginPath(); ctx.arc(-8 + wind, -26, 11, 0, Math.PI * 2); ctx.arc(7 + wind, -22, 9, 0, Math.PI * 2); ctx.fill();
  } else if (obj.type === 'birch_tree') {
    ctx.fillStyle = `rgba(8, 12, 10, ${sun.alpha})`;
    ctx.beginPath(); ctx.ellipse(sun.sx * 0.9, 11 + sun.sy * 0.6, 25, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#efeae0'; ctx.strokeStyle = '#2e2a24'; ctx.lineWidth = 1.8;
    ctx.fillRect(-6.5, -4, 13, 20); ctx.strokeRect(-6.5, -4, 13, 20);
    ctx.fillStyle = '#302c26';
    ctx.fillRect(-5.5, 0, 6, 2); ctx.fillRect(-1, 5, 6.5, 2); ctx.fillRect(-5, 10, 5.5, 1.8);
    ctx.fillStyle = '#3e8c3a'; ctx.beginPath(); ctx.arc(wind * 0.7, -11, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1f4f1d'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#62b853';
    ctx.beginPath(); ctx.arc(-7 + wind, -15, 14, 0, Math.PI * 2); ctx.arc(8 + wind, -11, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#89db72';
    ctx.beginPath(); ctx.arc(-6 + wind, -18, 8, 0, Math.PI * 2); ctx.fill();
  } else if (obj.type === 'tree') {
    ctx.fillStyle = `rgba(8, 12, 10, ${sun.alpha})`;
    ctx.beginPath(); ctx.ellipse(sun.sx, 10 + sun.sy * 0.55, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5e391c'; ctx.strokeStyle = '#29170a'; ctx.lineWidth = 1.6;
    ctx.fillRect(-6, -4, 12, 18); ctx.strokeRect(-6, -4, 12, 18);
    ctx.fillStyle = '#215426'; ctx.beginPath(); ctx.arc(wind, -10, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#143317'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#2e7334';
    ctx.beginPath(); ctx.arc(-5 + wind, -14, 16, 0, Math.PI * 2); ctx.arc(7 + wind, -9, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#439449'; ctx.beginPath(); ctx.arc(-7 + wind, -17, 9, 0, Math.PI * 2); ctx.fill();
  } else if (obj.type === 'big_tree' || obj.type === 'apple_big_tree') {
    ctx.fillStyle = `rgba(8, 12, 10, ${Math.min(0.42, sun.alpha * 1.2)})`;
    ctx.beginPath(); ctx.ellipse(sun.sx * 1.2, 13 + sun.sy * 0.7, 35, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4d2c14'; ctx.strokeStyle = '#211005'; ctx.lineWidth = 2;
    ctx.fillRect(-10, -4, 20, 22); ctx.strokeRect(-10, -4, 20, 22);
    ctx.fillStyle = '#173d1b'; ctx.beginPath(); ctx.arc(wind * 0.8, -13, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0d2610'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#225928';
    ctx.beginPath();
    ctx.arc(-11 + wind, -17, 20, 0, Math.PI * 2);
    ctx.arc(11 + wind, -14, 18, 0, Math.PI * 2);
    ctx.arc(wind, -24, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#367d3c';
    ctx.beginPath(); ctx.arc(-9 + wind, -22, 12, 0, Math.PI * 2); ctx.arc(6 + wind, -18, 10, 0, Math.PI * 2); ctx.fill();
    if (obj.type === 'apple_big_tree') {
      // Pommes rouges visibles dans le feuillage du Grand Arbre
      for (const [ax, ay] of [[-15, -14], [14, -18], [-4, -30], [7, -6], [-10, -4], [18, -8]]) {
        ctx.fillStyle = '#d63031'; ctx.strokeStyle = '#5e1111'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(ax + wind, ay, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffa8a8';
        ctx.beginPath(); ctx.arc(ax - 1.3 + wind, ay - 1.3, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (obj.type === 'rock' || obj.type === 'coal_rock') {
    const isCoal = obj.type === 'coal_rock';
    ctx.fillStyle = `rgba(8, 10, 12, ${sun.alpha})`;
    ctx.beginPath(); ctx.ellipse(sun.sx * 0.7, 9 + sun.sy * 0.45, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isCoal ? '#4b5257' : '#626c73';
    ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-19, 6); ctx.lineTo(-13, -14); ctx.lineTo(7, -17);
    ctx.lineTo(19, 1); ctx.lineTo(10, 14); ctx.lineTo(-12, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isCoal ? '#656e75' : '#8d99a1';
    ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(6, -14); ctx.lineTo(12, -2); ctx.lineTo(-4, 1); ctx.closePath(); ctx.fill();
    if (isCoal) {
      ctx.fillStyle = '#181a1c'; ctx.strokeStyle = '#0a0b0c'; ctx.lineWidth = 1;
      for (const [vx, vy, vr] of [[-7, -5, 4.5], [5, -6, 4.2], [7, 4, 4.8], [-5, 6, 4.2]]) {
        ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#484f57'; ctx.fillRect(vx - 1.5, vy - 1.5, 2, 1.5); ctx.fillStyle = '#181a1c';
      }
    } else {
      ctx.fillStyle = '#38424a'; ctx.beginPath(); ctx.ellipse(5, 6, 4.5, 2.5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#487a3b'; ctx.beginPath(); ctx.ellipse(-9, 8, 5, 3, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (obj.type === 'sand_pile') {
    ctx.fillStyle = 'rgba(80, 62, 30, 0.24)';
    ctx.beginPath(); ctx.ellipse(2, 8, 19, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e6cf95'; ctx.strokeStyle = '#786030'; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-18, 9); ctx.quadraticCurveTo(0, -17, 18, 9); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7e7ba';
    ctx.beginPath(); ctx.ellipse(-4, 1, 7, 3.8, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ba9a56';
    ctx.fillRect(-7, 5, 2.4, 2); ctx.fillRect(5, 4, 2.2, 1.8); ctx.fillRect(0, -4, 2, 1.8);
  } else if (obj.type === 'wood_glass_wall' || obj.type === 'stone_glass_wall') {
    const isStone = obj.type === 'stone_glass_wall';
    if (isStone) {
      // Exacte texture de base du Mur Pierre
      ctx.fillStyle = '#42494f'; ctx.fillRect(-24, -24, 48, 48);
      ctx.fillStyle = '#757f87';
      ctx.fillRect(-21, -21, 19, 18); ctx.fillRect(2, -21, 19, 18);
      ctx.fillRect(-21, 2, 11, 18); ctx.fillRect(-6, 2, 27, 18);
      ctx.fillStyle = '#9aa5ad';
      ctx.fillRect(-21, -21, 19, 4); ctx.fillRect(2, -21, 19, 4);
      ctx.fillRect(-21, 2, 11, 4); ctx.fillRect(-6, 2, 27, 4);
      if (graphicsUltra) {
        ctx.fillStyle = 'rgba(12, 16, 20, 0.36)'; ctx.fillRect(-24, 18, 48, 6);
        ctx.fillStyle = 'rgba(215, 230, 245, 0.16)'; ctx.fillRect(-24, -24, 48, 3);
      }
      ctx.strokeStyle = '#1f2326'; ctx.lineWidth = 2; ctx.strokeRect(-24, -24, 48, 48);
    } else {
      // Exacte texture de base du Mur Bois
      ctx.fillStyle = '#4a2d13'; ctx.fillRect(-24, -24, 48, 48);
      ctx.fillStyle = '#734822'; ctx.fillRect(-21, -21, 42, 18); ctx.fillRect(-21, 1, 42, 18);
      ctx.fillStyle = '#8c5a2e'; ctx.fillRect(-21, -21, 42, 4); ctx.fillRect(-21, 1, 42, 4);
      ctx.fillStyle = '#291709';
      ctx.fillRect(-15, -14, 3, 3); ctx.fillRect(12, -14, 3, 3);
      ctx.fillRect(-15, 8, 3, 3); ctx.fillRect(12, 8, 3, 3);
      if (graphicsUltra) {
        ctx.fillStyle = 'rgba(20, 10, 4, 0.34)'; ctx.fillRect(-24, 18, 48, 6);
        ctx.fillStyle = 'rgba(255, 215, 165, 0.14)'; ctx.fillRect(-24, -24, 48, 3);
      }
      ctx.strokeStyle = '#291709'; ctx.lineWidth = 2; ctx.strokeRect(-24, -24, 48, 48);
    }
    // Fenetre vitree incrustee sur le mur
    ctx.fillStyle = isStone ? '#39424a' : '#3d240f';
    ctx.fillRect(-14, -14, 28, 28);
    ctx.fillStyle = '#73d4f5'; ctx.strokeStyle = '#1a2329'; ctx.lineWidth = 1.6;
    ctx.fillRect(-11, -11, 22, 22); ctx.strokeRect(-11, -11, 22, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(0, -9); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = isStone ? '#49545e' : '#573316'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
  } else if (obj.type === 'smelter') {
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(-20, -16, 44, 40);
    ctx.fillStyle = '#6e452d'; ctx.strokeStyle = '#24140b'; ctx.lineWidth = 2;
    ctx.fillRect(-21, -21, 42, 42); ctx.strokeRect(-21, -21, 42, 42);
    ctx.fillStyle = '#474f57'; ctx.fillRect(-17, -18, 34, 11);
    ctx.fillStyle = '#23282e'; ctx.fillRect(-9, -15, 18, 5);
    ctx.fillStyle = '#1a120d'; ctx.fillRect(-13, -2, 26, 18);
    if ((obj.burnRemaining || 0) > 0) {
      const fl = 1 + Math.sin(now * 0.025 + obj.id) * 0.16;
      ctx.fillStyle = '#ff6b1a'; ctx.fillRect(-10, 4, 20, 10 * fl);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(-6, 7, 12, 6 * fl);
    }
  } else if (obj.type === 'bush') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(2, 9, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#24612b'; ctx.strokeStyle = '#143818'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(wind * 0.5, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#33803c'; ctx.beginPath(); ctx.arc(-4 + wind * 0.5, -3, 9, 0, Math.PI * 2); ctx.fill();
    for (const [bx, by] of [[-6, -2], [5, -5], [2, 5], [-1, 1]]) {
      ctx.fillStyle = '#d63031'; ctx.beginPath(); ctx.arc(bx + wind * 0.5, by, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9f9f'; ctx.fillRect(bx + wind * 0.5 - 1.2, by - 1.2, 1.2, 1.2);
    }
  } else if (obj.type === 'wood_wall') {
    ctx.fillStyle = '#4a2d13'; ctx.fillRect(-24, -24, 48, 48);
    ctx.fillStyle = '#734822'; ctx.fillRect(-21, -21, 42, 18); ctx.fillRect(-21, 1, 42, 18);
    ctx.fillStyle = '#8c5a2e'; ctx.fillRect(-21, -21, 42, 4); ctx.fillRect(-21, 1, 42, 4);
    ctx.fillStyle = '#291709';
    ctx.fillRect(-15, -14, 3, 3); ctx.fillRect(12, -14, 3, 3);
    ctx.fillRect(-15, 8, 3, 3); ctx.fillRect(12, 8, 3, 3);
    if (graphicsUltra) {
      ctx.fillStyle = 'rgba(20, 10, 4, 0.34)'; ctx.fillRect(-24, 18, 48, 6);
      ctx.fillStyle = 'rgba(255, 215, 165, 0.14)'; ctx.fillRect(-24, -24, 48, 3);
    }
    ctx.strokeStyle = '#291709'; ctx.lineWidth = 2; ctx.strokeRect(-24, -24, 48, 48);
  } else if (obj.type === 'stone_wall') {
    ctx.fillStyle = '#42494f'; ctx.fillRect(-24, -24, 48, 48);
    ctx.fillStyle = '#757f87';
    ctx.fillRect(-21, -21, 19, 18); ctx.fillRect(2, -21, 19, 18);
    ctx.fillRect(-21, 2, 11, 18); ctx.fillRect(-6, 2, 27, 18);
    ctx.fillStyle = '#9aa5ad';
    ctx.fillRect(-21, -21, 19, 4); ctx.fillRect(2, -21, 19, 4);
    ctx.fillRect(-21, 2, 11, 4); ctx.fillRect(-6, 2, 27, 4);
    if (graphicsUltra) {
      ctx.fillStyle = 'rgba(12, 16, 20, 0.36)'; ctx.fillRect(-24, 18, 48, 6);
      ctx.fillStyle = 'rgba(215, 230, 245, 0.16)'; ctx.fillRect(-24, -24, 48, 3);
    }
    ctx.strokeStyle = '#1f2326'; ctx.lineWidth = 2; ctx.strokeRect(-24, -24, 48, 48);

    if (obj.fortified) {
      // Renforts en bois cloues sur le mur en pierre (Marteau)
      ctx.fillStyle = '#6e431e'; ctx.strokeStyle = '#291608'; ctx.lineWidth = 1.4;
      // Poutres horizontales haut/bas
      ctx.fillRect(-24, -23, 48, 6); ctx.strokeRect(-24, -23, 48, 6);
      ctx.fillRect(-24, 17, 48, 6); ctx.strokeRect(-24, 17, 48, 6);
      // Traverse diagonale en bois
      ctx.save();
      ctx.beginPath(); ctx.rect(-23, -17, 46, 34); ctx.clip();
      ctx.fillStyle = '#855226';
      ctx.rotate(0.62);
      ctx.fillRect(-28, -4, 56, 8); ctx.strokeRect(-28, -4, 56, 8);
      ctx.restore();
      // Clous metalliques aux 4 coins
      ctx.fillStyle = '#cfd8e3';
      for (const [nx, ny] of [[-19, -20], [19, -20], [-19, 20], [19, 20]]) {
        ctx.fillRect(nx - 1.5, ny - 1.5, 3, 3);
      }
    }
  } else if (obj.type === 'wood_door' || obj.type === 'stone_door') {
    const isStone = obj.type === 'stone_door';
    ctx.fillStyle = isStone ? '#454c52' : '#4a2d13';
    ctx.fillRect(-24, -24, 7, 48); ctx.fillRect(17, -24, 7, 48);
    if (obj.fortified && isStone) {
      // Montants de porte renforces de bois
      ctx.fillStyle = '#73461f'; ctx.strokeStyle = '#291608'; ctx.lineWidth = 1.2;
      ctx.fillRect(-23, -22, 5, 44); ctx.strokeRect(-23, -22, 5, 44);
      ctx.fillRect(18, -22, 5, 44); ctx.strokeRect(18, -22, 5, 44);
    }
    if (obj.open) {
      ctx.fillStyle = isStone ? '#76808a' : '#855327';
      ctx.strokeStyle = isStone ? '#1f2326' : '#291608'; ctx.lineWidth = 1.6;
      ctx.fillRect(-18, -22, 8, 34); ctx.strokeRect(-18, -22, 8, 34);
      if (obj.fortified && isStone) {
        ctx.fillStyle = '#804f24';
        ctx.fillRect(-17, -18, 6, 5); ctx.fillRect(-17, -4, 6, 5);
      }
      ctx.fillStyle = isStone ? '#dce5ed' : '#f2c15a'; ctx.fillRect(-13, 4, 3, 3);
    } else {
      ctx.fillStyle = isStone ? '#6d7780' : '#7a4b22';
      ctx.strokeStyle = isStone ? '#1f2326' : '#291608'; ctx.lineWidth = 1.8;
      ctx.fillRect(-17, -8, 34, 16); ctx.strokeRect(-17, -8, 34, 16);
      if (obj.fortified && isStone) {
        // Traverses en bois cloutee sur la porte en pierre
        ctx.fillStyle = '#7d4c23'; ctx.strokeStyle = '#291608'; ctx.lineWidth = 1.2;
        ctx.fillRect(-16, -7, 32, 4.5); ctx.strokeRect(-16, -7, 32, 4.5);
        ctx.fillRect(-16, 2.5, 32, 4.5); ctx.strokeRect(-16, 2.5, 32, 4.5);
        ctx.fillStyle = '#cfd8e3';
        ctx.fillRect(-12, -5.5, 2.2, 2.2); ctx.fillRect(10, -5.5, 2.2, 2.2);
        ctx.fillRect(-12, 3.8, 2.2, 2.2); ctx.fillRect(10, 3.8, 2.2, 2.2);
      } else {
        ctx.fillStyle = isStone ? '#2d3338' : '#3a4045'; ctx.fillRect(-15, -3, 30, 6);
      }
      ctx.fillStyle = isStone ? '#dce5ed' : '#f2c15a';
      ctx.beginPath(); ctx.arc(9, 0, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (obj.type === 'workbench') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-20, -16, 44, 40);
    ctx.fillStyle = '#633c1b'; ctx.strokeStyle = '#241307'; ctx.lineWidth = 2;
    ctx.fillRect(-21, -21, 42, 42); ctx.strokeRect(-21, -21, 42, 42);
    ctx.fillStyle = '#ad7842'; ctx.fillRect(-18, -18, 36, 36);
    ctx.strokeStyle = '#5c3818'; ctx.lineWidth = 1.4; ctx.strokeRect(-12, -12, 24, 24);
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke();
    ctx.fillStyle = '#8d99a3'; ctx.fillRect(8, -16, 7, 4);
    ctx.fillStyle = '#593314'; ctx.fillRect(-15, 11, 10, 3);
  } else if (obj.type === 'combiner') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-20, -16, 44, 40);
    ctx.fillStyle = '#475057'; ctx.strokeStyle = '#1e2226'; ctx.lineWidth = 2;
    ctx.fillRect(-21, -21, 42, 42); ctx.strokeRect(-21, -21, 42, 42);
    ctx.fillStyle = '#6e7982'; ctx.fillRect(-17, -17, 34, 34);
    ctx.fillStyle = '#2a3036'; ctx.fillRect(-14, -12, 11, 11); ctx.fillRect(3, -12, 11, 11);
    const pulse = 5.5 + Math.sin(now * 0.008 + obj.id) * 1.3;
    ctx.fillStyle = '#f59833'; ctx.beginPath(); ctx.arc(0, 8, pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0b3'; ctx.beginPath(); ctx.arc(0, 8, pulse * 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (obj.type === 'bestiary') {
    // Pupitre + grimoire ouvert du Bestiaire
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(-18, -14, 40, 36);
    ctx.fillStyle = '#5c361a'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 2;
    ctx.fillRect(-19, -18, 38, 36); ctx.strokeRect(-19, -18, 38, 36);
    ctx.fillStyle = '#8c2d23'; ctx.strokeStyle = '#3b100b'; ctx.lineWidth = 1.6;
    ctx.fillRect(-15, -14, 30, 26); ctx.strokeRect(-15, -14, 30, 26);
    ctx.fillStyle = '#f2e8d5';
    ctx.fillRect(-12, -11, 11, 20);
    ctx.fillRect(1, -11, 11, 20);
    ctx.fillStyle = '#6b5a48';
    ctx.fillRect(-10, -7, 7, 2); ctx.fillRect(-10, -2, 7, 2); ctx.fillRect(-10, 3, 5, 2);
    ctx.fillRect(3, -7, 7, 2); ctx.fillRect(3, -2, 7, 2); ctx.fillRect(3, 3, 6, 2);
    ctx.fillStyle = '#f2c15a';
    ctx.fillRect(-1.2, -11, 2.4, 24);
  } else if (obj.type === 'chest') {
    if (obj.isTreasure) {
      // Sprite special : Trou creuse avec Coffre au Tresor dore encastre dedans !
      ctx.fillStyle = '#4a321e';
      ctx.beginPath(); ctx.ellipse(0, 7, 25, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c120a';
      ctx.beginPath(); ctx.ellipse(0, 8, 21, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6e4c2e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 7, 24.5, 15.5, 0, 0, Math.PI * 2); ctx.stroke();

      const emerge = (obj.emergeTimer && obj.emergeDuration) ? Math.max(0, obj.emergeTimer / obj.emergeDuration) : 0;
      ctx.save();
      if (emerge > 0) {
        ctx.beginPath(); ctx.rect(-28, -32, 56, 48); ctx.clip();
        ctx.translate(0, emerge * 24);
      }
      // Coffre acajou sombre + armatures en or + rubis rouge
      ctx.fillStyle = '#5c2c14'; ctx.strokeStyle = '#240f05'; ctx.lineWidth = 2;
      ctx.fillRect(-19, -14, 38, 28); ctx.strokeRect(-19, -14, 38, 28);
      ctx.fillStyle = '#7d3e1c'; ctx.fillRect(-17, -12, 34, 10);
      // Cerclages or brillant
      ctx.fillStyle = '#f5c542'; ctx.strokeStyle = '#6b4708'; ctx.lineWidth = 1;
      ctx.fillRect(-19, -3, 38, 4.5);
      ctx.fillRect(-14, -14, 4.5, 28);
      ctx.fillRect(9.5, -14, 4.5, 28);
      // Cadenas or + gemme rubis
      ctx.fillStyle = '#ffd966'; ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
      ctx.fillStyle = '#e83b3b'; ctx.fillRect(-2.5, -2.5, 5, 5);
      // Lueur subtile si encore plein
      if (obj.items && obj.items.some(Boolean)) {
        const gl = 0.25 + Math.sin(now * 0.007) * 0.15;
        ctx.strokeStyle = `rgba(255, 218, 102, ${gl})`; ctx.lineWidth = 2;
        ctx.strokeRect(-21, -16, 42, 32);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-19, -12, 42, 32);
      ctx.fillStyle = '#73441d'; ctx.strokeStyle = '#261407'; ctx.lineWidth = 2;
      ctx.fillRect(-20, -16, 40, 32); ctx.strokeRect(-20, -16, 40, 32);
      ctx.fillStyle = '#995f2e'; ctx.fillRect(-18, -14, 36, 11);
      ctx.fillStyle = '#495057';
      ctx.fillRect(-20, -3, 40, 4);
      ctx.fillRect(-13, -16, 4, 32);
      ctx.fillRect(9, -16, 4, 32);
      ctx.fillStyle = '#f2c15a'; ctx.strokeStyle = '#4a3208'; ctx.lineWidth = 1.2;
      ctx.fillRect(-4, -5, 8, 9); ctx.strokeRect(-4, -5, 8, 9);
    }
  } else if (obj.type === 'water_purifier') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-20, -16, 44, 40);
    ctx.fillStyle = '#3c4a57'; ctx.strokeStyle = '#182026'; ctx.lineWidth = 2;
    ctx.fillRect(-21, -21, 42, 42); ctx.strokeRect(-21, -21, 42, 42);
    // Bassin d'eau en haut
    ctx.fillStyle = '#205b82'; ctx.fillRect(-16, -17, 32, 15);
    ctx.fillStyle = '#56ccf2'; ctx.fillRect(-13, -14, 26, 9);
    // Filtre a charbon
    ctx.fillStyle = '#23272b'; ctx.fillRect(-15, 0, 30, 5);
    // Foyer de chauffe en bas
    ctx.fillStyle = '#191410'; ctx.fillRect(-12, 7, 24, 11);
    if ((obj.burnRemaining || 0) > 0) {
      const fl = 1 + Math.sin(now * 0.022 + obj.id) * 0.16;
      ctx.fillStyle = '#e86420'; ctx.fillRect(-9, 10, 18, 7 * fl);
      ctx.fillStyle = '#ffd15c'; ctx.fillRect(-5, 12, 10, 4.5 * fl);
    }
  } else if (obj.type === 'furnace') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-20, -16, 44, 40);
    ctx.fillStyle = '#485057'; ctx.strokeStyle = '#1c2024'; ctx.lineWidth = 2;
    ctx.fillRect(-21, -21, 42, 42); ctx.strokeRect(-21, -21, 42, 42);
    ctx.fillStyle = '#6d7780'; ctx.fillRect(-17, -17, 34, 14);
    ctx.fillStyle = '#1b1410'; ctx.fillRect(-13, 0, 26, 16);

    if ((obj.burnRemaining || 0) > 0) {
      const fl = 1 + Math.sin(now * 0.02 + obj.id) * 0.15;
      ctx.fillStyle = '#e86420'; ctx.fillRect(-10, 4, 20, 10 * fl);
      ctx.fillStyle = '#ffd15c'; ctx.fillRect(-6, 8, 12, 6 * fl);
    } else {
      ctx.fillStyle = '#332822'; ctx.fillRect(-9, 10, 18, 4);
    }
  } else if (obj.type === 'bed') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-16, -20, 36, 44);
    ctx.fillStyle = '#5c3618'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 2;
    ctx.fillRect(-16, -22, 32, 44); ctx.strokeRect(-16, -22, 32, 44);
    ctx.fillStyle = '#efe5d8'; ctx.fillRect(-12, -18, 24, 10);
    ctx.strokeStyle = '#b8a898'; ctx.lineWidth = 1; ctx.strokeRect(-12, -18, 24, 10);
    ctx.fillStyle = '#b8382c'; ctx.fillRect(-13, -5, 26, 24);
    ctx.fillStyle = '#d95345'; ctx.fillRect(-13, -5, 26, 5);
    if (obj.id === spawnBedId) {
      ctx.strokeStyle = '#f5c378'; ctx.lineWidth = 2; ctx.strokeRect(-18, -24, 36, 48);
    }
  } else if (obj.type === 'campfire') {
    ctx.fillStyle = '#5c666d'; ctx.strokeStyle = '#23282b'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#5c361a';
    ctx.save(); ctx.rotate(0.5); ctx.fillRect(-11, -3, 22, 6); ctx.rotate(-1.0); ctx.fillRect(-11, -3, 22, 6); ctx.restore();
    const s = 10 + Math.sin(now * 0.02 + obj.id) * 2.5;
    ctx.fillStyle = '#e86420'; ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd15c'; ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2); ctx.fill();
  } else if (obj.type === 'bone_torch') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 12, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e421f'; ctx.strokeStyle = '#291509'; ctx.lineWidth = 1.6;
    ctx.fillRect(-3.8, -14, 7.6, 25); ctx.strokeRect(-3.8, -14, 7.6, 25);
    ctx.fillStyle = '#ede5d5'; ctx.strokeStyle = '#2e2720'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(-10.5, 11.5); ctx.lineTo(-2.5, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(10.5, 11.5); ctx.lineTo(2.5, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 5); ctx.lineTo(3, 5); ctx.lineTo(0, 14.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9e5324'; ctx.fillRect(-4.8, 1, 9.6, 3.2);
    ctx.fillStyle = '#4a4e52'; ctx.fillRect(-5, -16, 10, 4);
    const sway = Math.sin(now * 0.018 + obj.id) * 1.8;
    const fl = 8.5 + Math.sin(now * 0.025 + obj.id) * 1.8;
    ctx.fillStyle = '#e85d1a';
    ctx.beginPath();
    ctx.moveTo(sway, -28 - fl * 0.35);
    ctx.quadraticCurveTo(9, -20, 6, -15); ctx.quadraticCurveTo(0, -13, -6, -15);
    ctx.quadraticCurveTo(-9, -20, sway, -28 - fl * 0.35);
    ctx.fill();
    ctx.fillStyle = '#ffd966';
    ctx.beginPath();
    ctx.moveTo(sway * 0.6, -24);
    ctx.quadraticCurveTo(4.5, -19, 3, -15.5); ctx.quadraticCurveTo(0, -14.5, -3, -15.5);
    ctx.quadraticCurveTo(-4.5, -19, sway * 0.6, -24);
    ctx.fill();
  }

  ctx.restore();

  if (obj.hp < obj.maxHp) {
    const barY = (obj.type === 'big_tree' || obj.type === 'apple_big_tree') ? -46 : -30;
    ctx.fillStyle = '#140f0c'; ctx.fillRect(-17, barY, 34, 6);
    ctx.fillStyle = '#e0483e'; ctx.fillRect(-16, barY + 1, 32 * (obj.hp / obj.maxHp), 4);
  }

  // QOL #1 : Barre de progression & pastille "Pret" au-dessus des Fours et Purificateurs
  if (obj.type === 'furnace' || obj.type === 'water_purifier') {
    const isPur = obj.type === 'water_purifier';
    const prog = isPur
      ? Math.min(1, (obj.purifyProgress || 0) / PURIFY_TIME_PER_ITEM)
      : Math.min(1, (obj.cookProgress || 0) / COOK_TIME_PER_ITEM);
    const hasOut = Boolean(obj.output);
    const baseY = obj.hp < obj.maxHp ? -39 : -31;

    if (prog > 0.01) {
      ctx.fillStyle = '#12151a';
      ctx.fillRect(-18, baseY, 36, 6);
      ctx.fillStyle = isPur ? '#4ce4ff' : '#ff9f43';
      ctx.fillRect(-17, baseY + 1, 34 * prog, 4);
    }
    if (hasOut) {
      const pulse = 0.75 + Math.sin(now * 0.008 + obj.id) * 0.25;
      const dotY = prog > 0.01 ? baseY - 8 : baseY - 2;
      ctx.fillStyle = isPur ? `rgba(94, 232, 255, ${pulse})` : `rgba(255, 217, 102, ${pulse})`;
      ctx.strokeStyle = '#140f0c';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, dotY, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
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
  const swing = player.swingTimer > 0 ? Math.sin(player.swingTimer * 30) * 0.95 : 0;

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
  ctx.beginPath(); ctx.arc(10, -11, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (player.armor?.offhand && (player.armor.offhand.id === 'torch' || player.armor.offhand.id === 'bone_torch')) {
    ctx.save();
    ctx.translate(12, -11);
    ctx.rotate(Math.PI / 2 - 0.12);
    ctx.translate(-12, -18);
    drawItemSprite(ctx, player.armor.offhand.id, 24);
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(swing);
  ctx.fillStyle = '#f0be97';
  ctx.beginPath(); ctx.arc(12, 10, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (player.heldItemId && ITEMS[player.heldItemId]) {
    const isTorch = player.heldItemId === 'torch' || player.heldItemId === 'bone_torch';
    if (isTorch) {
      ctx.save();
      ctx.translate(13, 10);
      ctx.rotate(Math.PI / 2 + 0.12);
      ctx.translate(-13, -19);
      drawItemSprite(ctx, player.heldItemId, 26);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(16, 11);
      ctx.rotate(0.7);
      ctx.translate(-13, -13);
      drawItemSprite(ctx, player.heldItemId, 26);
      ctx.restore();
    }
  }
  ctx.restore();

  const hasHelm = Boolean(player.armor?.helmet);
  const hasChest = Boolean(player.armor?.chestplate);
  const hasLegs = Boolean(player.armor?.leggings);

  if (hasLegs) {
    ctx.fillStyle = '#75411c'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-4, -9, 6.5, 4.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(-4, 9, 6.5, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = player.hurtTimer > 0 ? '#e74c3c' : (hasChest ? '#854b22' : '#355c7d');
  ctx.strokeStyle = hasChest ? '#291408' : '#182b3b'; ctx.lineWidth = 2;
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
    ctx.fillStyle = '#8c5228'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.6;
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

  if (mob.mobType === 'skeleton') {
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

export function renderTreasureMap(mapCanvas, world, player, mapData) {
  if (!mapCanvas || !world || !mapData) return;
  const mctx = mapCanvas.getContext('2d');
  const w = mapCanvas.width;
  const h = mapCanvas.height;
  const tx = mapData.tx;
  const ty = mapData.ty;
  const halfSpan = 28;
  const cell = w / (halfSpan * 2);

  // Parchemin antique (bien distinct de la World Map Xaero)
  mctx.fillStyle = '#d9bf8c';
  mctx.fillRect(0, 0, w, h);

  for (let dy = -halfSpan; dy < halfSpan; dy++) {
    for (let dx = -halfSpan; dx < halfSpan; dx++) {
      const gx = tx + dx;
      const gy = ty + dy;
      const t = getTileAtGrid(world, gx, gy);
      let col = '#b8a06a';
      if (t === 0) col = '#7599a6';
      else if (t === 1) col = '#e6d09c';
      else if (t === 2) col = '#aeb87b';
      else if (t === 3) col = '#7d945c';
      else if (t === 4) col = '#c2d48a';
      mctx.fillStyle = col;
      mctx.fillRect((dx + halfSpan) * cell, (dy + halfSpan) * cell, cell + 0.6, cell + 0.6);
    }
  }

  mctx.strokeStyle = '#6e4a26';
  mctx.lineWidth = 4;
  mctx.strokeRect(2, 2, w - 4, h - 4);
  mctx.fillStyle = '#472c14';
  mctx.font = '900 13px sans-serif';
  mctx.textAlign = 'center';
  mctx.fillText('N', w / 2, 18);

  const cx = w / 2;
  const cy = h / 2;
  mctx.strokeStyle = mapData.found ? '#2ecc71' : '#c92a2a';
  mctx.lineWidth = 4.8;
  mctx.lineCap = 'round';
  mctx.beginPath();
  mctx.moveTo(cx - 11, cy - 11); mctx.lineTo(cx + 11, cy + 11);
  mctx.moveTo(cx + 11, cy - 11); mctx.lineTo(cx - 11, cy + 11);
  mctx.stroke();

  const pgx = player.x / TILE_SIZE;
  const pgy = player.y / TILE_SIZE;
  const px = Math.max(11, Math.min(w - 11, (pgx - tx + halfSpan) * cell));
  const py = Math.max(11, Math.min(h - 11, (pgy - ty + halfSpan) * cell));

  mctx.save();
  mctx.translate(px, py);
  mctx.rotate(player.angle || 0);
  mctx.fillStyle = '#ffffff';
  mctx.strokeStyle = '#1b140e';
  mctx.lineWidth = 2;
  mctx.beginPath();
  mctx.moveTo(9, 0); mctx.lineTo(-6, -5.5); mctx.lineTo(-3, 0); mctx.lineTo(-6, 5.5);
  mctx.closePath();
  mctx.fill(); mctx.stroke();
  mctx.restore();
}

export function renderWorldMap(canvas, world, player, wmState) {
  if (!canvas || !world || !player) return;
  const mctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const zoom = wmState?.zoom || 5.5; // pixels par case
  const centerGx = wmState?.centerGx ?? (player.x / TILE_SIZE);
  const centerGy = wmState?.centerGy ?? (player.y / TILE_SIZE);

  mctx.fillStyle = '#0e1720';
  mctx.fillRect(0, 0, w, h);

  const halfTilesX = Math.ceil(w / (2 * zoom)) + 1;
  const halfTilesY = Math.ceil(h / (2 * zoom)) + 1;
  const minGx = Math.floor(centerGx - halfTilesX);
  const maxGx = Math.ceil(centerGx + halfTilesX);
  const minGy = Math.floor(centerGy - halfTilesY);
  const maxGy = Math.ceil(centerGy + halfTilesY);

  // Afficher uniquement les chunks deja explores (vrai style Xaero's World Map!)
  for (let gy = minGy; gy <= maxGy; gy++) {
    const cy = Math.floor(gy / 16);
    const ly = ((gy % 16) + 16) % 16;
    const sy = Math.floor(h / 2 + (gy - centerGy) * zoom);
    const sh = Math.ceil(zoom);
    for (let gx = minGx; gx <= maxGx; gx++) {
      const cx = Math.floor(gx / 16);
      const chunk = world.chunks[`${cx},${cy}`];
      if (!chunk) continue;
      const lx = ((gx % 16) + 16) % 16;
      const t = chunk.tiles[ly][lx];
      const key = `${gx},${gy}`;
      let col = '#1d5d8a';
      if (t === 1) col = '#d8c088';
      else if (t === 2) col = '#558c44';
      else if (t === 3) col = '#3d6e31';
      else if (t === 4) col = '#74b552';

      if (world.floors[key]) {
        const ft = typeof world.floors[key] === 'string' ? world.floors[key] : world.floors[key].type;
        col = ft === 'stone_floor' ? '#7b858d' : '#8f6034';
      }
      if (world.roofs[key]) {
        const rt = typeof world.roofs[key] === 'string' ? world.roofs[key] : world.roofs[key].type;
        col = rt === 'stone_roof' ? '#576068' : '#753b1e';
      }
      const sx = Math.floor(w / 2 + (gx - centerGx) * zoom);
      mctx.fillStyle = col;
      mctx.fillRect(sx, sy, Math.ceil(zoom), sh);
    }
  }

  // Grille de chunks subtile (style Xaero)
  mctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  mctx.lineWidth = 1;
  const startChunkX = Math.floor(minGx / 16) * 16;
  for (let gx = startChunkX; gx <= maxGx; gx += 16) {
    const sx = w / 2 + (gx - centerGx) * zoom;
    mctx.beginPath(); mctx.moveTo(sx, 0); mctx.lineTo(sx, h); mctx.stroke();
  }
  const startChunkY = Math.floor(minGy / 16) * 16;
  for (let gy = startChunkY; gy <= maxGy; gy += 16) {
    const sy = h / 2 + (gy - centerGy) * zoom;
    mctx.beginPath(); mctx.moveTo(0, sy); mctx.lineTo(w, sy); mctx.stroke();
  }

  // Structures notables (lits, coffres, feux, murs)
  const nearObjs = getObjectsInBounds(world, minGx, maxGx, minGy, maxGy);
  for (const obj of nearObjs) {
    const sx = w / 2 + (obj.x / TILE_SIZE - centerGx) * zoom;
    const sy = h / 2 + (obj.y / TILE_SIZE - centerGy) * zoom;
    if (obj.type === 'chest') {
      mctx.fillStyle = obj.isTreasure ? '#ffd166' : '#d9963b';
      mctx.fillRect(sx - 3, sy - 3, 6, 6);
    } else if (obj.type === 'campfire' || obj.type === 'furnace') {
      mctx.fillStyle = '#ff9f43'; mctx.beginPath(); mctx.arc(sx, sy, 2.8, 0, Math.PI * 2); mctx.fill();
    }
  }

  const pCorpses = (world.corpses || []).filter(c => !c.isAncient);
  const lastCorpse = pCorpses.length > 0 ? pCorpses[pCorpses.length - 1] : null;
  if (lastCorpse) {
    const sx = w / 2 + (lastCorpse.x / TILE_SIZE - centerGx) * zoom;
    const sy = h / 2 + (lastCorpse.y / TILE_SIZE - centerGy) * zoom;
    mctx.save();
    mctx.translate(sx, sy);
    drawWaypointIcon(mctx, 'skull', 20, '#ffffff');
    mctx.font = '900 11px sans-serif';
    mctx.textAlign = 'center';
    mctx.fillStyle = '#140f0c';
    mctx.fillText('Derniere mort', 1, 18);
    mctx.fillStyle = '#ffd166';
    mctx.fillText('Derniere mort', 0, 17);
    mctx.restore();
  }

  if (Array.isArray(world.waypoints)) {
    for (const wp of world.waypoints) {
      const sx = w / 2 + (wp.gx + 0.5 - centerGx) * zoom;
      const sy = h / 2 + (wp.gy + 0.5 - centerGy) * zoom;
      mctx.save();
      mctx.translate(sx, sy);
      drawWaypointIcon(mctx, wp.icon || 'star', 20, wp.color || '#ffd166');
      if (wp.name) {
        mctx.font = '900 11px sans-serif';
        mctx.textAlign = 'center';
        const tw = mctx.measureText(wp.name).width;
        mctx.fillStyle = 'rgba(12, 16, 22, 0.84)';
        mctx.fillRect(-tw / 2 - 4, 11, tw + 8, 14);
        mctx.fillStyle = '#fff5e0';
        mctx.fillText(wp.name, 0, 21);
      }
      mctx.restore();
    }
  }

  // Croix rouge sur la World Map si le joueur possede une Carte au Tresor
  for (const s of (player.slots || [])) {
    if (!s || s.id !== 'treasure_map' || s.found || typeof s.tx !== 'number') continue;
    const sx = w / 2 + (s.tx + 0.5 - centerGx) * zoom;
    const sy = h / 2 + (s.ty + 0.5 - centerGy) * zoom;
    mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 6;
    mctx.beginPath(); mctx.moveTo(sx - 8, sy - 8); mctx.lineTo(sx + 8, sy + 8); mctx.moveTo(sx + 8, sy - 8); mctx.lineTo(sx - 8, sy + 8); mctx.stroke();
    mctx.strokeStyle = '#ff2e2e'; mctx.lineWidth = 3.5;
    mctx.beginPath(); mctx.moveTo(sx - 8, sy - 8); mctx.lineTo(sx + 8, sy + 8); mctx.moveTo(sx + 8, sy - 8); mctx.lineTo(sx - 8, sy + 8); mctx.stroke();
  }

  // Fleche du joueur
  const px = w / 2 + (player.x / TILE_SIZE - centerGx) * zoom;
  const py = h / 2 + (player.y / TILE_SIZE - centerGy) * zoom;
  mctx.save();
  mctx.translate(px, py);
  mctx.rotate(player.angle || 0);
  mctx.fillStyle = '#ffffff'; mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 2;
  mctx.beginPath(); mctx.moveTo(9, 0); mctx.lineTo(-6, -5.5); mctx.lineTo(-3, 0); mctx.lineTo(-6, 5.5); mctx.closePath();
  mctx.fill(); mctx.stroke();
  mctx.restore();
}
