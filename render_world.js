import { TILE_SIZE, ITEMS, COOK_TIME_PER_ITEM, PURIFY_TIME_PER_ITEM } from './data.js';
import { getTileAndDecor, getTileAtGrid, getObjectsInBounds } from './world.js';
import { drawItemSprite } from './sprites.js';

let TILE_CACHE = null;

function tileHash(x, y) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0);
}


// v0.12.15 : transitions douces entre herbe, foret et bouleaux (fini les bords carres)
const LAND_RGB = { 1: [212, 184, 122], 2: [83, 142, 66], 3: [60, 110, 48], 4: [109, 181, 80] };
function isLandGrassLike(t) { return t === 2 || t === 3 || t === 4; }
function blendEdge(ctx, px, py, side, rgb, len, a) {
  let g, rx = px, ry = py, rw = TILE_SIZE, rh = TILE_SIZE;
  if (side === 0) { g = ctx.createLinearGradient(0, py, 0, py + len); rh = len; }
  else if (side === 1) { g = ctx.createLinearGradient(0, py + TILE_SIZE, 0, py + TILE_SIZE - len); ry = py + TILE_SIZE - len; rh = len; }
  else if (side === 2) { g = ctx.createLinearGradient(px, 0, px + len, 0); rw = len; }
  else { g = ctx.createLinearGradient(px + TILE_SIZE, 0, px + TILE_SIZE - len, 0); rx = px + TILE_SIZE - len; rw = len; }
  g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`);
  g.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(rx, ry, rw, rh);
}
function blendLandEdges(ctx, world, x, y, px, py, t) {
  const n = [
    getTileAtGrid(world, x, y - 1), getTileAtGrid(world, x, y + 1),
    getTileAtGrid(world, x - 1, y), getTileAtGrid(world, x + 1, y)
  ];
  for (let side = 0; side < 4; side++) {
    const nt = n[side];
    if (nt === t) continue;
    if (isLandGrassLike(t) && isLandGrassLike(nt)) {
      blendEdge(ctx, px, py, side, LAND_RGB[nt], 24, 0.55);
    } else if (t === 1 && isLandGrassLike(nt)) {
      blendEdge(ctx, px, py, side, LAND_RGB[nt], 18, 0.38);
    } else if (isLandGrassLike(t) && nt === 1) {
      blendEdge(ctx, px, py, side, LAND_RGB[1], 18, 0.42);
    }
  }
}

// Grandes taches douces (plus claires / plus sombres) qui cassent la repetition des 4 tuiles de sol
function drawGroundPatches(ctx, world, startX, endX, startY, endY) {
  const CELL = 5;
  const c0x = Math.floor(startX / CELL) - 1, c1x = Math.floor(endX / CELL) + 1;
  const c0y = Math.floor(startY / CELL) - 1, c1y = Math.floor(endY / CELL) + 1;
  for (let cy = c0y; cy <= c1y; cy++) {
    for (let cx = c0x; cx <= c1x; cx++) {
      const h1 = tileHash(cx * 7 + 13, cy * 11 + 5);
      const h2 = tileHash(cx * 3 + 101, cy * 5 + 77);
      const gx = cx * CELL + ((h1 % 100) / 100) * CELL;
      const gy = cy * CELL + (((h1 >>> 8) % 100) / 100) * CELL;
      const rad = 1.7 + ((h2 % 100) / 100) * 1.5;
      const ok = (ax, ay) => isLandGrassLike(getTileAtGrid(world, Math.floor(ax), Math.floor(ay)));
      const rr = rad * 0.75;
      if (!ok(gx, gy) || !ok(gx + rr, gy) || !ok(gx - rr, gy) || !ok(gx, gy + rr) || !ok(gx, gy - rr)) continue;
      if (world.floors[`${Math.floor(gx)},${Math.floor(gy)}`]) continue;
      const wx = gx * TILE_SIZE, wy = gy * TILE_SIZE, wr = rad * TILE_SIZE;
      const light = ((h2 >>> 8) & 1) === 0;
      const g = ctx.createRadialGradient(wx, wy, wr * 0.1, wx, wy, wr);
      g.addColorStop(0, light ? 'rgba(168, 214, 96, 0.13)' : 'rgba(22, 62, 30, 0.14)');
      g.addColorStop(1, light ? 'rgba(168, 214, 96, 0)' : 'rgba(22, 62, 30, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill();
    }
  }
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
  // v0.12.14 : les taches de texture restent a l'interieur de la tuile (14 px de marge) pour ne plus etre coupees net sur les bords -> fini le quadrillage visible, surtout la nuit.
  const EDGE = 14;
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
        ? (isForest ? 'rgba(30, 58, 22, 0.13)' : 'rgba(65, 118, 48, 0.12)')
        : (isForest ? 'rgba(84, 134, 62, 0.09)' : 'rgba(116, 176, 78, 0.10)');
      c.beginPath();
      c.ellipse(EDGE + rnd() * (S - 2 * EDGE), EDGE + rnd() * (S - 2 * EDGE), 5 + rnd() * 9, 4 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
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
      c.ellipse(EDGE + 3 + rnd() * (S - 2 * EDGE - 6), EDGE + rnd() * (S - 2 * EDGE), 6 + rnd() * 10, 3 + rnd() * 5, 0.2, 0, Math.PI * 2);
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
      c.fillStyle = rnd() < 0.52 ? 'rgba(154, 214, 102, 0.13)' : 'rgba(72, 138, 52, 0.12)';
      c.beginPath();
      c.ellipse(EDGE + rnd() * (S - 2 * EDGE), EDGE + rnd() * (S - 2 * EDGE), 6 + rnd() * 9, 4 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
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


function isExteriorRoofTile(world, gx, gy) {
  return (
    !world.roofs[`${gx + 1},${gy}`] ||
    !world.roofs[`${gx - 1},${gy}`] ||
    !world.roofs[`${gx},${gy + 1}`] ||
    !world.roofs[`${gx},${gy - 1}`]
  );
}


export { getSunShadow };

export function renderWorldGroundAndObjects(ctx, rCtx) {
  const {
    world, player, camera, now, preview, isMenu,
    graphicsUltra, sun, startX, endX, startY, endY, halfW, halfH
  } = rCtx;
  const tileCache = graphicsUltra ? getTileCache() : null;

  // 1. Tuiles + Sols + herbes animees par le vent (uniquement dans l'Overworld, jamais dans une mine)
  if (!world.isMine) {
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
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#74b552' : '#6bab4b';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      } else {
        if (graphicsUltra) {
          ctx.drawImage(tileCache.forest[hIdx & 3], px, py);
        } else {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#447937' : '#3e7031';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      }

      if (graphicsUltra && (t === 2 || t === 3 || t === 4)) blendLandEdges(ctx, world, x, y, px, py, t);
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

  if (graphicsUltra) drawGroundPatches(ctx, world, startX, endX, startY, endY);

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

  } // fin rendu sol Overworld

  // Sol, parois cassables & limites indestructibles si le joueur est dans une mine instanciee (v0.13.8)
  if (world.isMine && world.mineTiles) {
    for (let y = Math.max(0, startY); y <= Math.min(world.heightTiles - 1, endY); y++) {
      for (let x = Math.max(0, startX); x <= Math.min(world.widthTiles - 1, endX); x++) {
        const mt = world.mineTiles[y][x];
        const px = x * TILE_SIZE, py = y * TILE_SIZE;
        if (mt === 2) {
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#242730' : '#21242d';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = 'rgba(255,255,255,0.025)';
          ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        } else if (mt === 3) {
          // Dalles sacrees du Temple des Yeux (bleu-ardoise grave avec filets cyan)
          ctx.fillStyle = ((x + y) & 1) === 0 ? '#1b2234' : '#171d2c';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else if (mt === 1 || mt === 4 || mt === 5) {
          ctx.fillStyle = '#161820';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = mt === 4 ? '#232633' : '#20232e';
          ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 10);
          ctx.strokeStyle = '#2d3240';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(px + 1.5, py + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
          if (mt === 4) {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(px + 12, py + 8); ctx.lineTo(px + 23, py + 20); ctx.lineTo(px + 35, py + 18);
            ctx.moveTo(px + 23, py + 20); ctx.lineTo(px + 16, py + 34);
            ctx.stroke();
          } else if (mt === 5) {
            ctx.fillStyle = '#efd2d8';
            ctx.fillRect(px + 12, py + 14, 4, 3);
            ctx.fillRect(px + 29, py + 24, 4, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px + 13, py + 14, 1.5, 1.5);
          }
          const hp = world.mineWallHp && world.mineWallHp[`${x},${y}`];
          if (typeof hp === 'number' && hp < 72) {
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px + 10, py + 10); ctx.lineTo(px + 24, py + 22); ctx.lineTo(px + 36, py + 16);
            if (hp < 36) { ctx.moveTo(px + 24, py + 22); ctx.lineTo(px + 18, py + 38); }
            ctx.stroke();
          }
        } else if (mt === 6) {
          ctx.fillStyle = '#0c1d30';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.4;
          ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(px + 8, py + 8); ctx.lineTo(px + TILE_SIZE - 8, py + TILE_SIZE - 8);
          ctx.moveTo(px + TILE_SIZE - 8, py + 8); ctx.lineTo(px + 8, py + TILE_SIZE - 8);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#090a0f';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#141620';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        }
      }
    }
    if (world.templePos) {
      const tx = world.templePos.gx * TILE_SIZE;
      const ty = world.templePos.gy * TILE_SIZE;
      const pulse = 0.72 + Math.sin(now * 0.004) * 0.28;
      ctx.save();
      ctx.translate(tx, ty);
      const tg = ctx.createRadialGradient(0, 0, 12, 0, 0, 110);
      tg.addColorStop(0, `rgba(56, 189, 248, ${0.26 * pulse})`);
      tg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.55 * pulse})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.quadraticCurveTo(0, -34, 48, 0); ctx.quadraticCurveTo(0, 34, -48, 0);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (world.exitPos) {
      const ex = world.exitPos.gx * TILE_SIZE + 24;
      const ey = world.exitPos.gy * TILE_SIZE + 24;
      ctx.save();
      ctx.translate(ex, ey);
      const exGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
      exGlow.addColorStop(0, 'rgba(255, 226, 150, 0.35)');
      exGlow.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.fillStyle = exGlow;
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c88b4b';
      ctx.fillRect(-7, -11, 3.2, 22); ctx.fillRect(3.8, -11, 3.2, 22);
      for (const ry of [-7, -2, 3, 8]) ctx.fillRect(-6, ry, 12, 2.2);
      if (player && Math.hypot(player.x - ex, player.y - ey) <= 68) {
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
        ctx.fillRect(-64, -38, 128, 18);
        ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.2;
        ctx.strokeRect(-64, -38, 128, 18);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('[E] Sortir de la mine', 0, -25);
      }
      ctx.restore();
    }
  }

  // 3d. Objets jetes au sol (flottent dans les airs + clignotent avant despawn a 10s)
  if (Array.isArray(world.droppedItems) && world.droppedItems.length > 0) {
    for (const d of world.droppedItems) {
      if (d.x < camera.x - halfW - 40 || d.x > camera.x + halfW + 40 || d.y < camera.y - halfH - 40 || d.y > camera.y + halfH + 40) continue;
      if (d.life < 2.2 && Math.floor(now / 120) % 2 === 0) continue;
      const itemObj = d.item || (d.id ? { id: d.id, count: d.count || 1 } : null);
      if (!itemObj || !itemObj.id) continue;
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
      drawItemSprite(ctx, itemObj.id, 24, itemObj);
      ctx.restore();
      if (itemObj.count > 1) {
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#120c08';
        ctx.fillText(`x${itemObj.count}`, 10, 6 + bob);
        ctx.fillStyle = '#ffeaa7';
        ctx.fillText(`x${itemObj.count}`, 9, 5 + bob);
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


  // 3 types d'entrees de mines bien distinctes (Profonde, Standard, Etroite) + invite [E]
  if (Array.isArray(world.mineEntrances)) {
    for (const me of world.mineEntrances) {
      if (me.x < camera.x - halfW - 90 || me.x > camera.x + halfW + 90 || me.y < camera.y - halfH - 90 || me.y > camera.y + halfH + 90) continue;
      const isDeep = me.kind === 'deep';
      const isTight = me.kind === 'tight';
      ctx.save();
      ctx.translate(me.x, me.y);
      ctx.save();
      ctx.scale(isTight ? 1.2 : 1.42, isTight ? 1.15 : 1.42);

      ctx.fillStyle = 'rgba(6, 9, 14, 0.45)';
      ctx.beginPath(); ctx.ellipse(2, 16, isTight ? 32 : 42, 15, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#525861'; ctx.strokeStyle = '#1e2126'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 14, isTight ? 24 : 32, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = isDeep ? '#363d4a' : (isTight ? '#524b44' : '#57606a');
      ctx.strokeStyle = '#181b20'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (isTight) {
        ctx.moveTo(-28, 14); ctx.lineTo(-26, -4); ctx.lineTo(-14, -22); ctx.lineTo(2, -25);
        ctx.lineTo(16, -20); ctx.lineTo(26, -2); ctx.lineTo(28, 14); ctx.closePath();
      } else if (isDeep) {
        ctx.moveTo(-38, 14); ctx.lineTo(-35, -12); ctx.lineTo(-23, -32); ctx.lineTo(-3, -38);
        ctx.lineTo(19, -32); ctx.lineTo(34, -14); ctx.lineTo(38, 14); ctx.closePath();
      } else {
        ctx.moveTo(-36, 14); ctx.lineTo(-33, -10); ctx.lineTo(-20, -26); ctx.lineTo(0, -30);
        ctx.lineTo(20, -26); ctx.lineTo(33, -10); ctx.lineTo(36, 14); ctx.closePath();
      }
      ctx.fill(); ctx.stroke();

      const cavGrad = ctx.createRadialGradient(0, 6, 3, 0, 2, 24);
      cavGrad.addColorStop(0, isDeep ? '#082d46' : '#050507');
      cavGrad.addColorStop(0.65, '#090a0e');
      cavGrad.addColorStop(1, '#181a20');
      ctx.fillStyle = cavGrad;
      ctx.beginPath();
      if (isTight) {
        ctx.moveTo(-11, 15); ctx.lineTo(-9, -4); ctx.quadraticCurveTo(0, -15, 9, -4); ctx.lineTo(11, 15);
      } else {
        ctx.moveTo(-21, 15); ctx.lineTo(-20, -5); ctx.quadraticCurveTo(0, -24, 20, -5); ctx.lineTo(21, 15);
      }
      ctx.closePath(); ctx.fill();

      if (isDeep) {
        const pulse = 0.65 + Math.sin(now * 0.005) * 0.35;
        const deepGlow = ctx.createRadialGradient(0, 2, 2, 0, 2, 22);
        deepGlow.addColorStop(0, `rgba(56, 189, 248, ${0.52 * pulse})`);
        deepGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = deepGlow;
        ctx.beginPath(); ctx.arc(0, 2, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(0, -24, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090d16';
        ctx.beginPath(); ctx.arc(0, -24, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4a3525'; ctx.strokeStyle = '#1c120a'; ctx.lineWidth = 1.5;
        ctx.fillRect(-24, -10, 6, 26); ctx.strokeRect(-24, -10, 6, 26);
        ctx.fillRect(18, -10, 6, 26); ctx.strokeRect(18, -10, 6, 26);
        ctx.fillRect(-27, -15, 54, 6); ctx.strokeRect(-27, -15, 54, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(14, -5, 3.6, 0, Math.PI * 2); ctx.fill();
      } else if (isTight) {
        ctx.fillStyle = '#6b4226'; ctx.strokeStyle = '#2b180a'; ctx.lineWidth = 1.4;
        ctx.save(); ctx.rotate(-0.18); ctx.fillRect(-15, -10, 4.5, 24); ctx.strokeRect(-15, -10, 4.5, 24); ctx.restore();
        ctx.save(); ctx.rotate(0.14); ctx.fillRect(10, -10, 4.5, 24); ctx.strokeRect(10, -10, 4.5, 24); ctx.restore();
        ctx.fillStyle = '#6c737d'; ctx.strokeStyle = '#1e2126';
        ctx.beginPath(); ctx.arc(-14, 14, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(15, 13, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#8b5a2b'; ctx.strokeStyle = '#331d0c'; ctx.lineWidth = 1.6;
        ctx.fillRect(-23, -10, 6, 26); ctx.strokeRect(-23, -10, 6, 26);
        ctx.fillRect(17, -10, 6, 26); ctx.strokeRect(17, -10, 6, 26);
        ctx.fillRect(-26, -14, 52, 6); ctx.strokeRect(-26, -14, 52, 6);
        ctx.fillStyle = '#a06a34'; ctx.fillRect(-31, 6, 9, 9); ctx.strokeRect(-31, 6, 9, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(14, -5, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();

      // Invite [E] quand le joueur s'approche de la mine (texte net hors echelle)
      if (!isMenu && player && Math.hypot(player.x - me.x, player.y - me.y) <= 92) {
        const label = isDeep ? '[E] Entrer : Mine Profonde' : (me.kind === 'large' ? '[E] Entrer : Grande Mine' : '[E] Entrer : Mine');
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width + 18;
        ctx.fillStyle = 'rgba(10, 14, 22, 0.90)';
        ctx.fillRect(-tw / 2, -74, tw, 20);
        ctx.strokeStyle = isDeep ? '#38bdf8' : '#ffd27a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-tw / 2, -74, tw, 20);
        ctx.fillStyle = isDeep ? '#bae6fd' : '#fef08a';
        ctx.fillText(label, 0, -60);
      }
      ctx.restore();
    }
  }

  // 5. Objets tries par Y (avec vent subtil sur les arbres et buissons)
  const visibleObjects = getObjectsInBounds(world, startX - 2, endX + 2, startY - 2, endY + 2);
  visibleObjects.sort((a, b) => a.y - b.y);

  for (const obj of visibleObjects) {
    drawObject(ctx, obj, now, player.spawnBedId, sun, graphicsUltra);
  }


  return visibleObjects;
}

export function renderWorldRoofsAndClouds(ctx, rCtx) {
  const {
    world, player, camera, now, preview, isMenu,
    activeRoofKeys, roofAlpha, holdingRoof, enclosedAlpha, underRoof,
    graphicsUltra, sun, startX, endX, startY, endY, visibleObjects,
    isNightTime, hasLightNear, darkness
  } = rCtx;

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
      const isPeekCluster = rCtx.peekRoofKeys && rCtx.peekRoofKeys.has(key);
      const alpha = isInsideCluster ? roofAlpha : (isPeekCluster ? 0.16 : 1);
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
  const showClouds = !world.isMine && !underRoof && roofAlpha > 0.92 && darkness < 0.22 && enclosedAlpha < 0.05;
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
  } else if (obj.type === 'rock' || obj.type === 'coal_rock' || obj.type === 'iron_ore_rock') {
    const isCoal = obj.type === 'coal_rock';
    const isIron = obj.type === 'iron_ore_rock';
    ctx.fillStyle = `rgba(8, 10, 12, ${sun.alpha})`;
    ctx.beginPath(); ctx.ellipse(sun.sx * 0.7, 9 + sun.sy * 0.45, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isCoal ? '#4b5257' : (isIron ? '#58626e' : '#626c73');
    ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-19, 6); ctx.lineTo(-13, -14); ctx.lineTo(7, -17);
    ctx.lineTo(19, 1); ctx.lineTo(10, 14); ctx.lineTo(-12, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isCoal ? '#656e75' : (isIron ? '#778494' : '#8d99a1');
    ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(6, -14); ctx.lineTo(12, -2); ctx.lineTo(-4, 1); ctx.closePath(); ctx.fill();
    if (isCoal) {
      ctx.fillStyle = '#181a1c'; ctx.strokeStyle = '#0a0b0c'; ctx.lineWidth = 1;
      for (const [vx, vy, vr] of [[-7, -5, 4.5], [5, -6, 4.2], [7, 4, 4.8], [-5, 6, 4.2]]) {
        ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#484f57'; ctx.fillRect(vx - 1.5, vy - 1.5, 2, 1.5); ctx.fillStyle = '#181a1c';
      }
    } else if (isIron) {
      // Veines de minerai de fer blanc-rose brillant
      for (const [vx, vy, vr] of [[-8, -4, 4.6], [6, -6, 4.2], [7, 5, 4.8], [-4, 6, 4.0], [0, -1, 3.4]]) {
        ctx.fillStyle = '#e5b8c2';
        ctx.strokeStyle = '#73505a';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8e2e7';
        ctx.beginPath(); ctx.arc(vx - 0.8, vy - 0.8, vr * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(vx - 1.8, vy - 1.8, 2.0, 1.6);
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

