import { TILE_SIZE } from './data.js';
import { getTileAtGrid, getObjectsInBounds } from './world.js';
import { drawWaypointIcon } from './sprites.js';

export function renderHudCompassIndicators(ctx, canvas, rCtx) {
  const { world, player, camera, isMenu } = rCtx;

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

export function renderMinimap(minimapCanvas, world, player) {
  const mctx = minimapCanvas.getContext('2d');
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const radiusTiles = 18;
  const cellSize = w / (radiusTiles * 2);

  if (world.isMine && world.mineTiles) {
    mctx.fillStyle = '#0b0c10';
    mctx.fillRect(0, 0, w, h);
    const pgxM = Math.floor(player.x / TILE_SIZE);
    const pgyM = Math.floor(player.y / TILE_SIZE);
    for (let dy = -radiusTiles; dy <= radiusTiles; dy++) {
      for (let dx = -radiusTiles; dx <= radiusTiles; dx++) {
        const tx = pgxM + dx, ty = pgyM + dy;
        if (ty < 0 || ty >= world.heightTiles || tx < 0 || tx >= world.widthTiles) continue;
        const mt = world.mineTiles[ty][tx];
        if (mt === 2 || mt === 3 || mt === 6) {
          mctx.fillStyle = mt === 6 ? '#38bdf8' : (mt === 3 ? '#1e3a5f' : '#3a3f4b');
          mctx.fillRect(w / 2 + dx * cellSize, h / 2 + dy * cellSize, cellSize + 0.5, cellSize + 0.5);
        }
      }
    }
    if (world.exitPos) {
      const ex = w / 2 + (world.exitPos.gx - pgxM) * cellSize;
      const ey = h / 2 + (world.exitPos.gy - pgyM) * cellSize;
      mctx.fillStyle = '#ffd27a';
      mctx.beginPath(); mctx.arc(ex, ey, 4.2, 0, Math.PI * 2); mctx.fill();
    }
    for (const m of (world.mobs || [])) {
      const mx = w / 2 + (m.x / TILE_SIZE - pgxM) * cellSize;
      const my = h / 2 + (m.y / TILE_SIZE - pgyM) * cellSize;
      mctx.fillStyle = m.isEyeman ? '#38bdf8' : '#ef4444';
      mctx.beginPath(); mctx.arc(mx, my, m.isEyeman ? 4 : 2.5, 0, Math.PI * 2); mctx.fill();
    }
    mctx.fillStyle = '#ffffff';
    mctx.beginPath(); mctx.arc(w / 2, h / 2, 3.5, 0, Math.PI * 2); mctx.fill();
    return;
  }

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

  // Mines (cercles sombres bordes d'or) sur la minimap
  if (Array.isArray(world.mineEntrances)) {
    for (const me of world.mineEntrances) {
      const mgx = me.x / TILE_SIZE;
      const mgy = me.y / TILE_SIZE;
      const mx = w / 2 + (mgx - pgx) * cellSize;
      const my = h / 2 + (mgy - pgy) * cellSize;
      if (mx >= -6 && mx <= w + 6 && my >= -6 && my <= h + 6) {
        mctx.fillStyle = '#090706';
        mctx.strokeStyle = '#ffd27a';
        mctx.lineWidth = 1.6;
        mctx.beginPath(); mctx.arc(mx, my, 4.2, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
      }
    }
  }

  // Poulets (ronds bleus) sur la minimap
  if (Array.isArray(world.animals)) {
    mctx.fillStyle = '#38bdf8';
    for (const a of world.animals) {
      if (a.animalType !== 'chicken') continue;
      const agx = a.x / TILE_SIZE;
      const agy = a.y / TILE_SIZE;
      const mx = w / 2 + (agx - pgx) * cellSize;
      const my = h / 2 + (agy - pgy) * cellSize;
      if (mx >= -4 && mx <= w + 4 && my >= -4 && my <= h + 4) {
        mctx.beginPath(); mctx.arc(mx, my, 2.8, 0, Math.PI * 2); mctx.fill();
      }
    }
  }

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

  // Carte complete dediee (touche U) a l'interieur d'une mine (v0.13.9)
  if (world.isMine && world.mineTiles) {
    mctx.fillStyle = '#07080d';
    mctx.fillRect(0, 0, w, h);
    const mineZoom = Math.max(6, zoom * 1.4);
    for (let ty = 0; ty < world.heightTiles; ty++) {
      for (let tx = 0; tx < world.widthTiles; tx++) {
        const mt = world.mineTiles[ty][tx];
        const sx = w / 2 + (tx - centerGx) * mineZoom;
        const sy = h / 2 + (ty - centerGy) * mineZoom;
        if (sx + mineZoom < 0 || sx > w || sy + mineZoom < 0 || sy > h) continue;
        if (mt === 2) mctx.fillStyle = '#3b404e';
        else if (mt === 3) mctx.fillStyle = '#1e3a5f';
        else if (mt === 6) mctx.fillStyle = '#38bdf8';
        else if (mt === 1 || mt === 4 || mt === 5) mctx.fillStyle = '#161922';
        else mctx.fillStyle = '#090a0f';
        mctx.fillRect(sx, sy, mineZoom + 0.6, mineZoom + 0.6);
      }
    }
    if (world.exitPos) {
      const ex = w / 2 + (world.exitPos.gx + 0.5 - centerGx) * mineZoom;
      const ey = h / 2 + (world.exitPos.gy + 0.5 - centerGy) * mineZoom;
      mctx.fillStyle = '#ffd27a'; mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 2;
      mctx.beginPath(); mctx.arc(ex, ey, 6, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
    }
    for (const m of (world.mobs || [])) {
      const mx = w / 2 + (m.x / TILE_SIZE - centerGx) * mineZoom;
      const my = h / 2 + (m.y / TILE_SIZE - centerGy) * mineZoom;
      mctx.fillStyle = m.isEyeman ? '#38bdf8' : '#ef4444';
      mctx.beginPath(); mctx.arc(mx, my, m.isEyeman ? 5.5 : 3.2, 0, Math.PI * 2); mctx.fill();
    }
    const px = w / 2 + (player.x / TILE_SIZE - centerGx) * mineZoom;
    const py = h / 2 + (player.y / TILE_SIZE - centerGy) * mineZoom;
    mctx.save();
    mctx.translate(px, py);
    mctx.rotate(player.angle || 0);
    mctx.fillStyle = '#ffffff'; mctx.strokeStyle = '#140f0c'; mctx.lineWidth = 2;
    mctx.beginPath(); mctx.moveTo(9, 0); mctx.lineTo(-6, -5.5); mctx.lineTo(-3, 0); mctx.lineTo(-6, 5.5); mctx.closePath();
    mctx.fill(); mctx.stroke();
    mctx.restore();
    return;
  }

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

  if (Array.isArray(world.mineEntrances)) {
    for (const me of world.mineEntrances) {
      const sx = w / 2 + (me.x / TILE_SIZE - centerGx) * zoom;
      const sy = h / 2 + (me.y / TILE_SIZE - centerGy) * zoom;
      if (sx >= -12 && sx <= w + 12 && sy >= -12 && sy <= h + 12) {
        mctx.fillStyle = '#090706'; mctx.strokeStyle = '#ffd27a'; mctx.lineWidth = 2;
        mctx.beginPath(); mctx.arc(sx, sy, 6, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
      }
    }
  }
  if (Array.isArray(world.animals)) {
    mctx.fillStyle = '#38bdf8';
    for (const a of world.animals) {
      if (a.animalType !== 'chicken') continue;
      const sx = w / 2 + (a.x / TILE_SIZE - centerGx) * zoom;
      const sy = h / 2 + (a.y / TILE_SIZE - centerGy) * zoom;
      if (sx >= -6 && sx <= w + 6 && sy >= -6 && sy <= h + 6) {
        mctx.beginPath(); mctx.arc(sx, sy, 3.5, 0, Math.PI * 2); mctx.fill();
      }
    }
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
