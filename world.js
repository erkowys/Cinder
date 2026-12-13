import { TILE_SIZE, MAP_SIZE } from './data.js';

let nextObjId = 1;

export function syncNextObjId(objects, corpses) {
  let maxId = nextObjId;
  for (const o of objects) if (o.id >= maxId) maxId = o.id + 1;
  for (const c of corpses) if (c.id >= maxId) maxId = c.id + 1;
  nextObjId = maxId;
}

function makeNoise2D(seed) {
  function hash(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);

    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);

    const ab = a + (b - a) * fx;
    const cd = c + (d - c) * fx;
    return ab + (cd - ab) * fy;
  }

  return function fbm(x, y) {
    return (
      valueNoise(x, y) * 0.62 +
      valueNoise(x * 2.05 + 17.3, y * 2.05 + 9.1) * 0.28 +
      valueNoise(x * 4.1 + 3.7, y * 4.1 + 23.4) * 0.10
    );
  };
}

export function createWorld() {
  const seed = Math.floor(Math.random() * 1000000000);
  const elevNoise = makeNoise2D(seed);
  const forestNoise = makeNoise2D(seed + 7919);
  const rockNoise = makeNoise2D(seed + 15485);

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
        tile = 0;
      } else if (distEdge === 2) {
        tile = 1;
      } else {
        let e = elevNoise(x * 0.085, y * 0.085);
        if (distCenter < 6) e = Math.max(e, 0.50);
        if (distEdge < 5) e -= (5 - distEdge) * 0.08;

        if (e < 0.34) tile = 0;
        else if (e < 0.41) tile = 1;
        else if (forestNoise(x * 0.11, y * 0.11) > 0.56) tile = 3;
        else tile = 2;
      }
      row.push(tile);

      const r = Math.random();
      if ((tile === 2 || tile === 3) && r < 0.28) {
        decorRow.push({
          kind: r < 0.055 ? 'flower' : r < 0.11 ? 'pebble' : 'tuft',
          ox: (Math.random() - 0.5) * 24,
          oy: (Math.random() - 0.5) * 24
        });
      } else if (tile === 1 && r < 0.15) {
        decorRow.push({
          kind: 'pebble',
          ox: (Math.random() - 0.5) * 24,
          oy: (Math.random() - 0.5) * 24
        });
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
      if (tile !== 2 && tile !== 3) continue;

      const fVal = forestNoise(x * 0.11, y * 0.11);
      const rVal = rockNoise(x * 0.13, y * 0.13);
      const roll = Math.random();

      const treeChance = tile === 3 ? 0.16 : (fVal > 0.48 ? 0.075 : 0.035);
      const rockChance = rVal > 0.60 ? 0.12 : 0.025;
      const bushChance = tile === 3 ? 0.035 : 0.022;

      if (roll < treeChance) {
        objects.push(makeObject('tree', x, y));
      } else if (roll < treeChance + rockChance) {
        objects.push(makeObject('rock', x, y));
      } else if (roll < treeChance + rockChance + bushChance) {
        objects.push(makeObject('bush', x, y));
      }
    }
  }

  return {
    seed,
    tiles,
    decor,
    floors: {},
    roofs: {},
    objects,
    corpses: [],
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
    return { id: nextObjId++, type, gx, gy, x, y, hp: 110, maxHp: 110, radius: 22, solid: true, drop: 'wood_wall', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'wood_door') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 95, maxHp: 95, radius: 20, solid: true, open: false, drop: 'wood_door', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'workbench') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 85, maxHp: 85, radius: 20, solid: true, drop: 'workbench', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'bed') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 70, maxHp: 70, radius: 16, solid: false, drop: 'bed', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'campfire') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 50, maxHp: 50, radius: 14, solid: false, drop: 'campfire', dropAmount: 1, shakeTimer: 0 };
  }
  return null;
}

export function createCorpse(x, y, slots) {
  const items = slots.filter(Boolean).map(s => ({ id: s.id, count: s.count }));
  return {
    id: nextObjId++,
    x,
    y,
    items
  };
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

export function findNearestInteractable(world, px, py, maxDist = 72) {
  let best = null;
  let bestDist = maxDist;

  for (const corpse of world.corpses) {
    const d = Math.hypot(corpse.x - px, corpse.y - py);
    if (d < bestDist) {
      bestDist = d;
      best = { kind: 'corpse', ref: corpse };
    }
  }

  for (const obj of world.objects) {
    if (obj.type !== 'workbench' && obj.type !== 'wood_door') continue;
    const d = Math.hypot(obj.x - px, obj.y - py);
    if (d < bestDist) {
      bestDist = d;
      best = { kind: obj.type, ref: obj };
    }
  }
  return best;
}

export function findBedAtPoint(world, wx, wy, playerX, playerY, maxRange = 115) {
  for (const obj of world.objects) {
    if (obj.type !== 'bed') continue;
    if (Math.hypot(obj.x - wx, obj.y - wy) < 28 && Math.hypot(obj.x - playerX, obj.y - playerY) <= maxRange) {
      return obj;
    }
  }
  return null;
}

export function getConnectedRoofKeys(world, startGx, startGy) {
  const startKey = `${startGx},${startGy}`;
  if (!world.roofs[startKey]) return new Set();

  const visited = new Set([startKey]);
  const queue = [[startGx, startGy]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const key = `${nx},${ny}`;
      if (!visited.has(key) && world.roofs[key]) {
        visited.add(key);
        queue.push([nx, ny]);
      }
    }
  }
  return visited;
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

// ==================== PATHFINDING INTELLIGENT (FLOW FIELD BFS) ====================
export function computeZombieFlowField(world, targetX, targetY, maxRadius = 20) {
  const tgx = Math.floor(targetX / TILE_SIZE);
  const tgy = Math.floor(targetY / TILE_SIZE);

  // Carte des tuiles solides (arbres, rochers, murs, portes fermees, etablis)
  const blockedTiles = new Set();
  for (const obj of world.objects) {
    if (obj.solid) {
      blockedTiles.add(`${obj.gx},${obj.gy}`);
    }
  }

  const distMap = new Map();
  const startKey = `${tgx},${tgy}`;
  distMap.set(startKey, 0);
  const queue = [[tgx, tgy, 0]];
  let head = 0;

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1]
  ];

  while (head < queue.length) {
    const [cx, cy, d] = queue[head++];
    if (d >= maxRadius) continue;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_SIZE || ny >= MAP_SIZE) continue;
      if (world.tiles[ny][nx] === 0) continue;

      const nKey = `${nx},${ny}`;
      if (blockedTiles.has(nKey)) continue;

      // Empecher de couper les coins en diagonale a travers un obstacle
      if (dx !== 0 && dy !== 0) {
        if (
          world.tiles[cy][nx] === 0 || world.tiles[ny][cx] === 0 ||
          blockedTiles.has(`${nx},${cy}`) || blockedTiles.has(`${cx},${ny}`)
        ) {
          continue;
        }
      }

      const stepCost = (dx !== 0 && dy !== 0) ? 1.414 : 1;
      const nd = d + stepCost;
      const prev = distMap.get(nKey);
      if (prev === undefined || nd < prev) {
        distMap.set(nKey, nd);
        queue.push([nx, ny, nd]);
      }
    }
  }

  return { distMap, blockedTiles };
}

export function getFlowDirection(world, flowField, mobX, mobY, playerX, playerY) {
  if (!flowField) {
    return Math.atan2(playerY - mobY, playerX - mobX);
  }

  const mgx = Math.floor(mobX / TILE_SIZE);
  const mgy = Math.floor(mobY / TILE_SIZE);
  const pgx = Math.floor(playerX / TILE_SIZE);
  const pgy = Math.floor(playerY / TILE_SIZE);

  // Si sur la meme tuile ou tres proche sans obstacle, ligne directe
  if (mgx === pgx && mgy === pgy) {
    return Math.atan2(playerY - mobY, playerX - mobX);
  }

  const { distMap, blockedTiles } = flowField;
  let bestDist = Infinity;
  let bestX = null;
  let bestY = null;

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1]
  ];

  for (const [dx, dy] of dirs) {
    const nx = mgx + dx;
    const ny = mgy + dy;
    const key = `${nx},${ny}`;
    const d = distMap.get(key);
    if (d === undefined) continue;

    if (dx !== 0 && dy !== 0) {
      if (
        world.tiles[mgy]?.[nx] === 0 || world.tiles[ny]?.[mgx] === 0 ||
        blockedTiles.has(`${nx},${mgy}`) || blockedTiles.has(`${mgx},${ny}`)
      ) {
        continue;
      }
    }

    if (d < bestDist) {
      bestDist = d;
      bestX = nx * TILE_SIZE + TILE_SIZE / 2;
      bestY = ny * TILE_SIZE + TILE_SIZE / 2;
    }
  }

  if (bestX !== null) {
    return Math.atan2(bestY - mobY, bestX - mobX);
  }
  return Math.atan2(playerY - mobY, playerX - mobX);
}

export function spawnMob(world, player) {
  for (let tries = 0; tries < 15; tries++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 340 + Math.random() * 220;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;

    const gx = Math.floor(x / TILE_SIZE);
    const gy = Math.floor(y / TILE_SIZE);
    const key = `${gx},${gy}`;
    if (world.roofs[key] || world.floors[key]) continue;

    if (!isBlocked(world, x, y, 16)) {
      world.mobs.push({
        x,
        y,
        hp: 70,
        maxHp: 70,
        speed: 86,
        radius: 14,
        angle: 0,
        hurtTimer: 0,
        attackCooldown: 0
      });
      return;
    }
  }
}
