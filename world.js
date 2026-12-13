import { TILE_SIZE, MAP_SIZE } from './data.js';

let nextObjId = 1;

export function createWorld() {
  const tiles = [];
  const objects = [];
  const center = Math.floor(MAP_SIZE / 2);

  for (let y = 0; y < MAP_SIZE; y++) {
    const row = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const distEdge = Math.min(x, y, MAP_SIZE - 1 - x, MAP_SIZE - 1 - y);
      const distCenter = Math.hypot(x - center, y - center);

      if (distEdge < 2) {
        row.push(0); // Eau en bordure de carte
      } else if (distEdge === 2) {
        row.push(1); // Sable
      } else if (distCenter < 4) {
        row.push(2); // Zone de depart sure
      } else {
        const n = Math.sin(x * 0.28) * Math.cos(y * 0.28) + (Math.random() - 0.5) * 0.35;
        if (n < -0.58) row.push(0);      // Lac
        else if (n < -0.42) row.push(1); // Sable
        else if (n > 0.35) row.push(3);  // Herbe dense
        else row.push(2);                // Herbe normale
      }
    }
    tiles.push(row);
  }

  for (let y = 3; y < MAP_SIZE - 3; y++) {
    for (let x = 3; x < MAP_SIZE - 3; x++) {
      const distCenter = Math.hypot(x - center, y - center);
      if (distCenter < 3.2) continue;

      const tile = tiles[y][x];
      if (tile === 2 || tile === 3) {
        const r = Math.random();
        if (r < 0.085) {
          objects.push(makeObject('tree', x, y));
        } else if (r < 0.125) {
          objects.push(makeObject('rock', x, y));
        } else if (r < 0.15) {
          objects.push(makeObject('bush', x, y));
        }
      }
    }
  }

  return {
    tiles,
    objects,
    mobs: [],
    particles: [],
    floatingTexts: []
  };
}

export function makeObject(type, gx, gy) {
  const x = gx * TILE_SIZE + TILE_SIZE / 2;
  const y = gy * TILE_SIZE + TILE_SIZE / 2;

  if (type === 'tree') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 60, maxHp: 60, radius: 18, solid: true, drop: 'wood', dropAmount: 3 };
  }
  if (type === 'rock') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 75, maxHp: 75, radius: 18, solid: true, drop: 'stone', dropAmount: 3 };
  }
  if (type === 'bush') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 25, maxHp: 25, radius: 14, solid: false, drop: 'berry', dropAmount: 2 };
  }
  if (type === 'wood_wall') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 100, maxHp: 100, radius: 22, solid: true, drop: 'wood', dropAmount: 1 };
  }
  if (type === 'campfire') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 50, maxHp: 50, radius: 14, solid: false, drop: 'wood', dropAmount: 1 };
  }
  return null;
}

export function getTileAt(world, px, py) {
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  if (gx < 0 || gy < 0 || gx >= MAP_SIZE || gy >= MAP_SIZE) return 0;
  return world.tiles[gy][gx];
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
        speed: 82,
        radius: 15,
        hurtTimer: 0,
        attackCooldown: 0
      });
      return;
    }
  }
}
