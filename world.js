import { TILE_SIZE, MAP_SIZE } from './data.js';

let nextObjId = 1;

export function createWorld() {
  const tiles = [];
  const decor = [];
  const objects = [];
  const center = Math.floor(MAP_SIZE / 2);

  for (let y = 0; y < MAP_SIZE; y++) {
    const row = [];
    const decorRow = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const distEdge = Math.min(x, y, MAP_SIZE - 1 - x, MAP_SIZE - 1 - y);
      const distCenter = Math.hypot(x - center, y - center);

      let tile = 2;
      if (distEdge < 2) {
        tile = 0; // Eau
      } else if (distEdge === 2) {
        tile = 1; // Sable
      } else if (distCenter < 4.2) {
        tile = 2; // Clairiere de depart
      } else {
        const n = Math.sin(x * 0.25) * Math.cos(y * 0.25) + Math.sin((x + y) * 0.14) * 0.3 + (Math.random() - 0.5) * 0.28;
        if (n < -0.58) tile = 0;      // Lac
        else if (n < -0.38) tile = 1; // Sable
        else if (n > 0.34) tile = 3;  // Herbe dense
        else tile = 2;                // Herbe normale
      }
      row.push(tile);

      // Petits details de sol (touffes d'herbe, cailloux, fleurs)
      const r = Math.random();
      if ((tile === 2 || tile === 3) && r < 0.26) {
        decorRow.push({ kind: r < 0.05 ? 'flower' : r < 0.11 ? 'pebble' : 'tuft', ox: (Math.random() - 0.5) * 24, oy: (Math.random() - 0.5) * 24 });
      } else if (tile === 1 && r < 0.14) {
        decorRow.push({ kind: 'pebble', ox: (Math.random() - 0.5) * 24, oy: (Math.random() - 0.5) * 24 });
      } else {
        decorRow.push(null);
      }
    }
    tiles.push(row);
    decor.push(decorRow);
  }

  for (let y = 3; y < MAP_SIZE - 3; y++) {
    for (let x = 3; x < MAP_SIZE - 3; x++) {
      const distCenter = Math.hypot(x - center, y - center);
      if (distCenter < 3.4) continue;

      const tile = tiles[y][x];
      if (tile === 2 || tile === 3) {
        const r = Math.random();
        if (r < 0.088) {
          objects.push(makeObject('tree', x, y));
        } else if (r < 0.128) {
          objects.push(makeObject('rock', x, y));
        } else if (r < 0.155) {
          objects.push(makeObject('bush', x, y));
        }
      }
    }
  }

  return {
    tiles,
    decor,
    objects,
    mobs: [],
    particles: [],
    slashes: [],
    floatingTexts: []
  };
}

export function makeObject(type, gx, gy) {
  const x = gx * TILE_SIZE + TILE_SIZE / 2;
  const y = gy * TILE_SIZE + TILE_SIZE / 2;

  if (type === 'tree') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 60, maxHp: 60, radius: 18, solid: true, drop: 'wood', dropAmount: 3, shakeTimer: 0 };
  }
  if (type === 'rock') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 75, maxHp: 75, radius: 18, solid: true, drop: 'stone', dropAmount: 3, shakeTimer: 0 };
  }
  if (type === 'bush') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 25, maxHp: 25, radius: 14, solid: false, drop: 'berry', dropAmount: 2, shakeTimer: 0 };
  }
  if (type === 'wood_wall') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 110, maxHp: 110, radius: 22, solid: true, drop: 'wood', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'campfire') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 50, maxHp: 50, radius: 14, solid: false, drop: 'wood', dropAmount: 1, shakeTimer: 0 };
  }
  return null;
}

export function getTileAt(world, px, py) {
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  if (gx < 0 || gy < 0 || gx >= MAP_SIZE || gy >= MAP_SIZE) return 0;
  return world.tiles[gy][gx];
}

export function isNearWater(world, px, py) {
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = gx + dx;
      const ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_SIZE || ny >= MAP_SIZE) continue;
      if (world.tiles[ny][nx] === 0) {
        const cx = nx * TILE_SIZE + TILE_SIZE / 2;
        const cy = ny * TILE_SIZE + TILE_SIZE / 2;
        if (Math.hypot(px - cx, py - cy) < TILE_SIZE * 1.45) return true;
      }
    }
  }
  return false;
}

export function isBlocked(world, px, py, radius) {
  const checks = [
    [px - radius, py - radius],
    [px + radius, py - radius],
    [px - radius, py + radius],
    [px + radius, py + radius]
  ];
  for (const [cx, cy] of checks) {
    if (getTileAt(world, cx, cy) === 0) return true;
  }

  for (const obj of world.objects) {
    if (!obj.solid) continue;
    const dist = Math.hypot(px - obj.x, py - obj.y);
    if (dist < radius + obj.radius) return true;
  }
  return false;
}

export function spawnMob(world, player) {
  for (let tries = 0; tries < 15; tries++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 360 + Math.random() * 240;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;

    if (!isBlocked(world, x, y, 16)) {
      world.mobs.push({
        x,
        y,
        hp: 65,
        maxHp: 65,
        speed: 84,
        radius: 15,
        angle: 0,
        hurtTimer: 0,
        attackCooldown: 0
      });
      return;
    }
  }
}
