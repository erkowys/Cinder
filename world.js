import { TILE_SIZE, MAP_SIZE } from './data.js';

let nextObjId = 1;

export function syncNextObjId(objects, corpses) {
  let maxId = nextObjId;
  for (const o of objects) if (o.id >= maxId) maxId = o.id + 1;
  for (const c of corpses) if (c.id >= maxId) maxId = c.id + 1;
  nextObjId = maxId;
}

const WORLD_PROFILES = [
  { name: 'Grands Lacs', elevFreq: 0.075, waterLevel: 0.39, sandBand: 0.06, forestThreshold: 0.54, treeMul: 1.0, rockMul: 1.0, bushMul: 1.0 },
  { name: 'Archipel Sauvage', elevFreq: 0.105, waterLevel: 0.45, sandBand: 0.085, forestThreshold: 0.58, treeMul: 0.85, rockMul: 0.9, bushMul: 1.15 },
  { name: 'Foret Profonde', elevFreq: 0.07, waterLevel: 0.30, sandBand: 0.05, forestThreshold: 0.43, treeMul: 1.45, rockMul: 0.75, bushMul: 1.3 },
  { name: 'Terres Rocheuses', elevFreq: 0.085, waterLevel: 0.32, sandBand: 0.055, forestThreshold: 0.62, treeMul: 0.72, rockMul: 1.65, bushMul: 0.85 },
  { name: 'Plaines Cotieres', elevFreq: 0.065, waterLevel: 0.36, sandBand: 0.095, forestThreshold: 0.60, treeMul: 0.8, rockMul: 1.05, bushMul: 1.2 }
];

function makeNoise2D(seed) {
  const ox = ((seed * 1664525) % 10000) / 13.7;
  const oy = ((seed * 22695477) % 10000) / 11.3;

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
    const px = x + ox;
    const py = y + oy;
    return (
      valueNoise(px, py) * 0.58 +
      valueNoise(px * 2.07 + 19.3, py * 2.07 + 7.1) * 0.29 +
      valueNoise(px * 4.15 + 5.7, py * 4.15 + 29.4) * 0.13
    );
  };
}

export function createWorld() {
  const seed = Math.floor(Math.random() * 2000000000) + Date.now() % 100000;
  const profile = WORLD_PROFILES[Math.floor(Math.random() * WORLD_PROFILES.length)];

  const elevNoise = makeNoise2D(seed);
  const warpNoise = makeNoise2D(seed + 4211);
  const forestNoise = makeNoise2D(seed + 13337);
  const rockNoise = makeNoise2D(seed + 27191);

  const tiles = [];
  const decor = [];
  const objects = [];
  const center = Math.floor(MAP_SIZE / 2);

  const spawnGx = center + Math.floor((Math.random() - 0.5) * 14);
  const spawnGy = center + Math.floor((Math.random() - 0.5) * 14);

  for (let y = 0; y < MAP_SIZE; y++) {
    const row = [];
    const decorRow = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const distEdge = Math.min(x, y, MAP_SIZE - 1 - x, MAP_SIZE - 1 - y);
      const distSpawn = Math.hypot(x - spawnGx, y - spawnGy);

      let tile = 2;
      if (distEdge < 2) {
        tile = 0;
      } else if (distEdge === 2) {
        tile = 1;
      } else {
        const wx = (warpNoise(x * 0.06, y * 0.06) - 0.5) * 5.5;
        const wy = (warpNoise(x * 0.06 + 31, y * 0.06 + 17) - 0.5) * 5.5;
        let e = elevNoise((x + wx) * profile.elevFreq, (y + wy) * profile.elevFreq);

        if (distSpawn < 5.5) e = Math.max(e, profile.waterLevel + profile.sandBand + 0.12);
        if (distEdge < 5) e -= (5 - distEdge) * 0.09;

        if (e < profile.waterLevel) tile = 0;
        else if (e < profile.waterLevel + profile.sandBand) tile = 1;
        else if (forestNoise(x * 0.10, y * 0.10) > profile.forestThreshold) tile = 3;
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
      } else if (tile === 1 && r < 0.16) {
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
      const distSpawn = Math.hypot(x - spawnGx, y - spawnGy);
      if (distSpawn < 3.4) continue;

      const tile = tiles[y][x];
      if (tile !== 2 && tile !== 3) continue;

      const fVal = forestNoise(x * 0.10, y * 0.10);
      const rVal = rockNoise(x * 0.12, y * 0.12);
      const roll = Math.random();

      const treeChance = (tile === 3 ? 0.155 : (fVal > 0.46 ? 0.07 : 0.032)) * profile.treeMul;
      const rockChance = (rVal > 0.58 ? 0.115 : 0.024) * profile.rockMul;
      const bushChance = (tile === 3 ? 0.032 : 0.022) * profile.bushMul;

      if (roll < treeChance) {
        const bigChance = tile === 3 ? 0.24 : 0.12;
        objects.push(makeObject(Math.random() < bigChance ? 'big_tree' : 'tree', x, y));
      } else if (roll < treeChance + rockChance) {
        objects.push(makeObject('rock', x, y));
      } else if (roll < treeChance + rockChance + bushChance) {
        objects.push(makeObject('bush', x, y));
      }
    }
  }

  return {
    seed,
    profileName: profile.name,
    isBasePlate: false,
    spawnX: spawnGx * TILE_SIZE + TILE_SIZE / 2,
    spawnY: spawnGy * TILE_SIZE + TILE_SIZE / 2,
    spawnBedId: null,
    tiles,
    decor,
    floors: {},
    roofs: {},
    objects,
    corpses: [],
    mobs: [],
    projectiles: [],
    footprints: [],
    particles: [],
    slashes: [],
    floatingTexts: []
  };
}

// ==================== BASE PLATE (SANDBOX DE TEST AUTO-MAJ) ====================
export function createBasePlateWorld() {
  const tiles = [];
  const decor = [];
  const objects = [];
  const floors = {};
  const roofs = {};

  const cx = Math.floor(MAP_SIZE / 2);
  const cy = Math.floor(MAP_SIZE / 2);

  // Terrain plat propre + petit lac de test a l'ouest
  for (let y = 0; y < MAP_SIZE; y++) {
    const row = [];
    const decorRow = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const distEdge = Math.min(x, y, MAP_SIZE - 1 - x, MAP_SIZE - 1 - y);
      const distLake = Math.hypot(x - (cx - 12), y - cy);

      let tile = 2;
      if (distEdge < 2 || distLake < 3.6) tile = 0;
      else if (distEdge === 2 || distLake < 5.3) tile = 1;
      else tile = 2;

      row.push(tile);
      decorRow.push(null);
    }
    tiles.push(row);
    decor.push(decorRow);
  }

  // Grande Villa / Forteresse 100% Pierre au centre (9x9)
  const half = 4;
  for (let gy = cy - half; gy <= cy + half; gy++) {
    for (let gx = cx - half; gx <= cx + half; gx++) {
      const key = `${gx},${gy}`;
      floors[key] = { type: 'stone_floor', hp: 300, maxHp: 300 };
      roofs[key] = { type: 'stone_roof', hp: 300, maxHp: 300 };

      const isBorder = gx === cx - half || gx === cx + half || gy === cy - half || gy === cy + half;
      if (isBorder) {
        if (gx === cx && gy === cy + half) {
          objects.push(makeObject('stone_door', gx, gy));
        } else {
          objects.push(makeObject('stone_wall', gx, gy));
        }
      }
    }
  }

  // Equipement complet a l'interieur de la villa
  objects.push(makeObject('workbench', cx - 3, cy - 3));
  objects.push(makeObject('combiner', cx - 1, cy - 3));
  const bed = makeObject('bed', cx + 3, cy - 3);
  objects.push(bed);
  objects.push(makeObject('campfire', cx, cy));

  // Plusieurs Torches en Os a l'interieur
  objects.push(makeObject('bone_torch', cx - 3, cy + 3));
  objects.push(makeObject('bone_torch', cx + 3, cy + 3));
  objects.push(makeObject('bone_torch', cx - 3, cy));
  objects.push(makeObject('bone_torch', cx + 3, cy));

  // Zones de ressources organisees autour (pour tester haches, pioches, dague, etc.)
  const testTrees = [[cx + 9, cy - 5], [cx + 11, cy - 3], [cx + 10, cy - 1]];
  const testBigTrees = [[cx + 12, cy + 2], [cx + 9, cy + 4]];
  const testRocks = [[cx - 5, cy - 10], [cx - 2, cy - 10], [cx + 1, cy - 10], [cx + 4, cy - 10]];
  const testBushes = [[cx - 4, cy + 9], [cx - 2, cy + 9], [cx + 2, cy + 9], [cx + 4, cy + 9]];

  for (const [gx, gy] of testTrees) objects.push(makeObject('tree', gx, gy));
  for (const [gx, gy] of testBigTrees) objects.push(makeObject('big_tree', gx, gy));
  for (const [gx, gy] of testRocks) objects.push(makeObject('rock', gx, gy));
  for (const [gx, gy] of testBushes) objects.push(makeObject('bush', gx, gy));

  return {
    seed: 777007,
    profileName: 'Base Plate (Test)',
    isBasePlate: true,
    spawnX: cx * TILE_SIZE + TILE_SIZE / 2,
    spawnY: (cy + 2) * TILE_SIZE + TILE_SIZE / 2,
    spawnBedId: bed.id,
    tiles,
    decor,
    floors,
    roofs,
    objects,
    corpses: [],
    mobs: [],
    projectiles: [],
    footprints: [],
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
  if (type === 'big_tree') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 155, maxHp: 155, radius: 22, solid: true, drop: 'wood', dropAmount: 5, shakeTimer: 0 };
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
  if (type === 'stone_wall') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 330, maxHp: 330, radius: 22, solid: true, drop: 'stone_wall', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'wood_door') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 95, maxHp: 95, radius: 20, solid: true, open: false, drop: 'wood_door', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'stone_door') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 285, maxHp: 285, radius: 20, solid: true, open: false, drop: 'stone_door', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'workbench') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 85, maxHp: 85, radius: 20, solid: true, drop: 'workbench', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'combiner') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 90, maxHp: 90, radius: 20, solid: true, drop: 'combiner', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'bed') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 70, maxHp: 70, radius: 16, solid: false, drop: 'bed', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'campfire') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 50, maxHp: 50, radius: 14, solid: false, drop: 'campfire', dropAmount: 1, shakeTimer: 0 };
  }
  if (type === 'bone_torch') {
    return { id: nextObjId++, type, gx, gy, x, y, hp: 40, maxHp: 40, radius: 10, solid: false, drop: 'bone_torch', dropAmount: 1, shakeTimer: 0 };
  }
  return null;
}

export function createCorpse(x, y, slots) {
  const items = slots.filter(Boolean).map(s => ({ id: s.id, count: s.count }));
  return { id: nextObjId++, x, y, items };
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

export function findNearestWorkbench(world, px, py, maxDist = 86) {
  let best = null;
  let bestDist = maxDist;
  for (const obj of world.objects) {
    if (obj.type !== 'workbench') continue;
    const d = Math.hypot(obj.x - px, obj.y - py);
    if (d < bestDist) {
      bestDist = d;
      best = obj;
    }
  }
  return best;
}

export function findNearestInteractable(world, px, py, maxDist = 74) {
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
    if (obj.type !== 'combiner' && obj.type !== 'wood_door' && obj.type !== 'stone_door') continue;
    const d = Math.hypot(obj.x - px, obj.y - py);
    if (d < bestDist) {
      bestDist = d;
      best = { kind: obj.type === 'combiner' ? 'combiner' : 'door', ref: obj };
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

export function isWallOrClosedDoor(obj) {
  if (!obj.solid) return false;
  return (
    obj.type === 'wood_wall' || obj.type === 'stone_wall' ||
    obj.type === 'wood_door' || obj.type === 'stone_door'
  );
}

export function hasWallBetween(world, x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 4) return false;
  const steps = Math.max(3, Math.ceil(dist / 8));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (const obj of world.objects) {
      if (!isWallOrClosedDoor(obj)) continue;
      if (Math.abs(px - obj.x) < 24 && Math.abs(py - obj.y) < 24) {
        return true;
      }
    }
  }
  return false;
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

export function checkEnclosedIndoors(world, roofKeys) {
  if (!roofKeys || roofKeys.size === 0) return { enclosed: false, interiorKeys: new Set() };

  const objByTile = new Map();
  for (const obj of world.objects) {
    objByTile.set(`${obj.gx},${obj.gy}`, obj);
  }

  const interiorKeys = new Set(roofKeys);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let boundaryCount = 0;
  let walledCount = 0;

  for (const key of roofKeys) {
    const [gx, gy] = key.split(',').map(Number);

    const selfObj = objByTile.get(key);
    if (selfObj && (selfObj.type === 'wood_door' || selfObj.type === 'stone_door') && selfObj.open) {
      return { enclosed: false, interiorKeys };
    }

    for (const [dx, dy] of dirs) {
      const nKey = `${gx + dx},${gy + dy}`;
      if (roofKeys.has(nKey)) continue;

      const nObj = objByTile.get(nKey);
      if (nObj && (nObj.type === 'wood_door' || nObj.type === 'stone_door')) {
        if (nObj.open) return { enclosed: false, interiorKeys };
        interiorKeys.add(nKey);
        boundaryCount++;
        walledCount++;
      } else if (nObj && (nObj.type === 'wood_wall' || nObj.type === 'stone_wall')) {
        interiorKeys.add(nKey);
        boundaryCount++;
        walledCount++;
      } else if (selfObj && isWallOrClosedDoor(selfObj)) {
        boundaryCount++;
        walledCount++;
      } else {
        boundaryCount++;
      }
    }
  }

  const enclosed = boundaryCount > 0 && (walledCount / boundaryCount) >= 0.75;
  return { enclosed, interiorKeys };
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

// ==================== PATHFINDING & SIEGE ====================
export function computeZombieFlowField(world, targetX, targetY, maxRadius = 22) {
  const tgx = Math.floor(targetX / TILE_SIZE);
  const tgy = Math.floor(targetY / TILE_SIZE);

  const blockedTiles = new Set();
  for (const obj of world.objects) {
    if (obj.solid) blockedTiles.add(`${obj.gx},${obj.gy}`);
  }

  const distMap = new Map();
  distMap.set(`${tgx},${tgy}`, 0);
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

      if (dx !== 0 && dy !== 0) {
        if (
          world.tiles[cy][nx] === 0 || world.tiles[ny][cx] === 0 ||
          blockedTiles.has(`${nx},${cy}`) || blockedTiles.has(`${cx},${ny}`)
        ) continue;
      }

      const nd = d + ((dx !== 0 && dy !== 0) ? 1.414 : 1);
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
    return { reachable: true, angle: Math.atan2(playerY - mobY, playerX - mobX) };
  }

  const mgx = Math.floor(mobX / TILE_SIZE);
  const mgy = Math.floor(mobY / TILE_SIZE);
  const pgx = Math.floor(playerX / TILE_SIZE);
  const pgy = Math.floor(playerY / TILE_SIZE);

  if (mgx === pgx && mgy === pgy) {
    return { reachable: true, angle: Math.atan2(playerY - mobY, playerX - mobX) };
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
    const d = distMap.get(`${nx},${ny}`);
    if (d === undefined) continue;

    if (dx !== 0 && dy !== 0) {
      if (
        world.tiles[mgy]?.[nx] === 0 || world.tiles[ny]?.[mgx] === 0 ||
        blockedTiles.has(`${nx},${mgy}`) || blockedTiles.has(`${mgx},${ny}`)
      ) continue;
    }

    if (d < bestDist) {
      bestDist = d;
      bestX = nx * TILE_SIZE + TILE_SIZE / 2;
      bestY = ny * TILE_SIZE + TILE_SIZE / 2;
    }
  }

  if (bestX !== null) {
    return { reachable: true, angle: Math.atan2(bestY - mobY, bestX - mobX) };
  }
  return { reachable: false, angle: Math.atan2(playerY - mobY, playerX - mobX) };
}

export function findSiegeTarget(world, mobX, mobY, playerX, playerY) {
  let bestDoor = null;
  let bestDoorScore = Infinity;
  let bestWall = null;
  let bestWallScore = Infinity;

  for (const obj of world.objects) {
    if (!isWallOrClosedDoor(obj)) continue;
    const distToPlayer = Math.hypot(obj.x - playerX, obj.y - playerY);
    if (distToPlayer > 360) continue;

    const distToMob = Math.hypot(obj.x - mobX, obj.y - mobY);
    const score = distToMob + distToPlayer * 0.45;

    if (obj.type === 'wood_door' || obj.type === 'stone_door') {
      if (score < bestDoorScore) {
        bestDoorScore = score;
        bestDoor = obj;
      }
    } else {
      if (score < bestWallScore) {
        bestWallScore = score;
        bestWall = obj;
      }
    }
  }

  return bestDoor || bestWall;
}

export function findNearbyZombieForRaid(world, skelX, skelY, maxDist = 420) {
  let best = null;
  let bestDist = maxDist;
  for (const m of world.mobs) {
    if (m.mobType !== 'zombie' || m.spawnTimer > 0) continue;
    const d = Math.hypot(m.x - skelX, m.y - skelY);
    const priority = m.aiState === 'chase' ? d + 180 : d;
    if (d < maxDist && priority < bestDist) {
      bestDist = priority;
      best = m;
    }
  }
  return best;
}

export function spawnMobAroundPlayer(world, player) {
  for (let tries = 0; tries < 20; tries++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 210 + Math.random() * 290;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;

    const gx = Math.floor(x / TILE_SIZE);
    const gy = Math.floor(y / TILE_SIZE);
    if (gx < 3 || gy < 3 || gx >= MAP_SIZE - 3 || gy >= MAP_SIZE - 3) continue;

    const key = `${gx},${gy}`;
    if (world.roofs[key] || world.floors[key]) continue;

    if (!isBlocked(world, x, y, 16)) {
      const isSkeleton = Math.random() < 0.45;
      world.mobs.push({
        id: nextObjId++,
        mobType: isSkeleton ? 'skeleton' : 'zombie',
        x,
        y,
        hp: isSkeleton ? 55 : 70,
        maxHp: isSkeleton ? 55 : 70,
        speed: isSkeleton ? 90 : 86,
        wanderSpeed: 40,
        radius: 14,
        angle: Math.random() * Math.PI * 2,
        aiState: 'wander',
        wanderTimer: 1 + Math.random() * 2.5,
        wanderAngle: Math.random() * Math.PI * 2,
        strafeDir: Math.random() < 0.5 ? 1 : -1,
        strafeTimer: 1.5,
        raidTargetId: null,
        loseAggroTimer: 0,
        stepDist: 0,
        hurtTimer: 0,
        burnTimer: 0,
        burnTickTimer: 0,
        attackCooldown: isSkeleton ? 0.9 : 0,
        spawnTimer: 1.15,
        spawnDuration: 1.15
      });
      return { x, y, isSkeleton };
    }
  }
  return null;
}
