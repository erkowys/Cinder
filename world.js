import { TILE_SIZE, CHUNK_SIZE } from './data.js';

let nextObjId = 1;

export function syncNextObjId(objects, corpses, animals = [], mobs = []) {
  let maxId = nextObjId;
  for (const o of objects) if (o.id >= maxId) maxId = o.id + 1;
  for (const c of corpses) if (c.id >= maxId) maxId = c.id + 1;
  for (const a of animals) if (a.id >= maxId) maxId = a.id + 1;
  for (const m of mobs) if (m.id >= maxId) maxId = m.id + 1;
  nextObjId = maxId;
}

const WORLD_PROFILES = [
  { name: 'Grands Lacs', elevFreq: 0.072, waterLevel: 0.37, sandBand: 0.06, forestThreshold: 0.54, treeMul: 1.0, rockMul: 1.0, bushMul: 1.0 },
  { name: 'Archipel Sauvage', elevFreq: 0.098, waterLevel: 0.43, sandBand: 0.08, forestThreshold: 0.58, treeMul: 0.85, rockMul: 0.9, bushMul: 1.15 },
  { name: 'Foret Profonde', elevFreq: 0.068, waterLevel: 0.29, sandBand: 0.05, forestThreshold: 0.43, treeMul: 1.45, rockMul: 0.75, bushMul: 1.3 },
  { name: 'Terres Rocheuses', elevFreq: 0.082, waterLevel: 0.31, sandBand: 0.055, forestThreshold: 0.62, treeMul: 0.72, rockMul: 1.65, bushMul: 0.85 },
  { name: 'Plaines Cotieres', elevFreq: 0.064, waterLevel: 0.35, sandBand: 0.09, forestThreshold: 0.60, treeMul: 0.8, rockMul: 1.05, bushMul: 1.2 }
];

function makeNoise2D(seed) {
  const ox = ((seed * 1664525) % 10000) / 13.7;
  const oy = ((seed * 22695477) % 10000) / 11.3;

  function hash(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smooth(t) { return t * t * (3 - 2 * t); }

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

function seededRand(seed, a, b, salt = 0) {
  let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed + salt, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

// ==================== SYSTEME DE CHUNKS INFINIS ====================
export function getChunkCoords(gx, gy) {
  return [Math.floor(gx / CHUNK_SIZE), Math.floor(gy / CHUNK_SIZE)];
}

export function getTileAndDecor(world, gx, gy) {
  const cx = Math.floor(gx / CHUNK_SIZE);
  const cy = Math.floor(gy / CHUNK_SIZE);
  const chunk = world.chunks[`${cx},${cy}`];
  if (!chunk) return { tile: 2, decor: null };
  const lx = gx - cx * CHUNK_SIZE;
  const ly = gy - cy * CHUNK_SIZE;
  return {
    tile: chunk.tiles[ly]?.[lx] ?? 2,
    decor: chunk.decor?.[ly]?.[lx] ?? null
  };
}

export function getTileAtGrid(world, gx, gy) {
  const cx = Math.floor(gx / CHUNK_SIZE);
  const cy = Math.floor(gy / CHUNK_SIZE);
  const chunk = world.chunks[`${cx},${cy}`];
  if (!chunk) return 2;
  const lx = gx - cx * CHUNK_SIZE;
  const ly = gy - cy * CHUNK_SIZE;
  return chunk.tiles[ly]?.[lx] ?? 2;
}

export function getTileAt(world, px, py) {
  return getTileAtGrid(world, Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE));
}

// Profondeur d'eau : 0 = terre, 1 = eau claire (peu profonde, touche la rive), 2 = eau bleu fonce (profonde)
export function getWaterDepthAtGrid(world, gx, gy) {
  if (getTileAtGrid(world, gx, gy) !== 0) return 0;
  if (
    getTileAtGrid(world, gx, gy - 1) !== 0 ||
    getTileAtGrid(world, gx, gy + 1) !== 0 ||
    getTileAtGrid(world, gx - 1, gy) !== 0 ||
    getTileAtGrid(world, gx + 1, gy) !== 0
  ) return 1;
  return 2;
}

export function getWaterDepthAt(world, px, py) {
  return getWaterDepthAtGrid(world, Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE));
}

export function getWaterSpeedMultiplier(world, px, py) {
  const depth = getWaterDepthAt(world, px, py);
  if (depth === 1) return 0.70; // -30% en eau peu profonde
  if (depth === 2) return 0.50; // -50% en eau profonde
  return 1.0;
}

function getWorldNoises(world) {
  if (!world._noises) {
    world._noises = {
      elev: makeNoise2D(world.seed),
      warp: makeNoise2D(world.seed + 4211),
      forest: makeNoise2D(world.seed + 13337),
      rock: makeNoise2D(world.seed + 27191),
      coal: makeNoise2D(world.seed + 51827),
      birch: makeNoise2D(world.seed + 73121)
    };
  }
  return world._noises;
}

export function makeAnimal(animalType, x, y, herdId, gender = null) {
  const isSheep = animalType === 'sheep';
  const isPig = animalType === 'pig';
  return {
    id: nextObjId++,
    animalType,
    herdId,
    gender: gender || (Math.random() < 0.5 ? 'male' : 'female'),
    x, y,
    hp: isSheep ? 42 : (isPig ? 55 : 75),
    maxHp: isSheep ? 42 : (isPig ? 55 : 75),
    radius: isSheep ? 12 : (isPig ? 13 : 16),
    wanderSpeed: isSheep ? 34 : (isPig ? 33 : 30),
    fleeSpeed: 175,
    angle: Math.random() * Math.PI * 2,
    state: 'wander',
    wanderTimer: 1.5 + Math.random() * 3,
    wanderAngle: Math.random() * Math.PI * 2,
    hurtTimer: 0,
    stunTimer: 0,
    burnTimer: 0,
    burnTickTimer: 0
  };
}

function spawnAnimalGroupInChunk(world, cx, cy, chunkTiles) {
  if (world.animals.length > 175) return;

  const baseLx = 4 + Math.floor(seededRand(world.seed, cx, cy, 902) * (CHUNK_SIZE - 8));
  const baseLy = 4 + Math.floor(seededRand(world.seed, cx, cy, 903) * (CHUNK_SIZE - 8));
  const centerTile = chunkTiles[baseLy][baseLx];
  if (centerTile !== 2 && centerTile !== 3 && centerTile !== 4) return;

  // Empecher tout animal de spawn dans ou autour d'un cabanon / structure
  const checkGx = cx * CHUNK_SIZE + baseLx;
  const checkGy = cy * CHUNK_SIZE + baseLy;
  if (world.objects.some(o => o.naturalStructure && Math.hypot(o.gx - checkGx, o.gy - checkGy) < 6.5)) return;

  const roll = seededRand(world.seed, cx, cy, 901);
  let groupType = null;
  if (centerTile === 4) {
    if (roll < 0.42) groupType = 'pig';
    else if (roll < 0.58) groupType = 'sheep';
    else if (roll < 0.68) groupType = 'cow';
    else if (roll < 0.94) groupType = 'chicken';
  } else {
    if (roll < 0.22) groupType = 'sheep';
    else if (roll < 0.33) groupType = 'cow';
    else if (roll < 0.41) groupType = 'pig';
    else if (roll < 0.84) groupType = 'chicken';
  }
  if (!groupType) return;

  const gx0 = cx * CHUNK_SIZE + baseLx;
  const gy0 = cy * CHUNK_SIZE + baseLy;
  const centerX = gx0 * TILE_SIZE + TILE_SIZE / 2;
  const centerY = gy0 * TILE_SIZE + TILE_SIZE / 2;

  const findSafeAnimalSpot = (baseX, baseY, radius) => {
    const probes = [
      [0, 0], [28, 0], [-28, 0], [0, 28], [0, -28],
      [26, 26], [-26, 26], [26, -26], [-26, -26],
      [48, 0], [-48, 0], [0, 48], [0, -48]
    ];
    for (const [dx, dy] of probes) {
      const px = baseX + dx;
      const py = baseY + dy;
      if (getTileAt(world, px, py) === 0) continue;
      if (!isBlocked(world, px, py, radius + 4, true)) {
        return { x: px, y: py };
      }
    }
    return null;
  };

  const herdId = 'herd_' + nextObjId++;
  if (groupType === 'sheep') {
    const sheepOffsets = seededRand(world.seed, cx, cy, 904) < 0.45
      ? [[-24, 0, 'male'], [22, 8, 'female'], [0, -24, 'female']]
      : [[-22, 0, 'male'], [22, 8, 'female']];
    for (const [ox, oy, gender] of sheepOffsets) {
      const spot = findSafeAnimalSpot(centerX + ox, centerY + oy, 15);
      if (spot) world.animals.push(makeAnimal('sheep', spot.x, spot.y, herdId, gender));
    }
  } else if (groupType === 'pig') {
    const pigOffsets = [[0, 0], [-28, -12], [28, 12]];
    for (let i = 0; i < pigOffsets.length; i++) {
      const [ox, oy] = pigOffsets[i];
      const spot = findSafeAnimalSpot(centerX + ox, centerY + oy, 15);
      if (spot) world.animals.push(makeAnimal('pig', spot.x, spot.y, herdId, i === 0 ? 'male' : 'female'));
    }
  } else if (groupType === 'chicken') {
    const flockSize = 2 + Math.floor(seededRand(world.seed, cx, cy, 905) * 3);
    const chickenOffsets = [[0, 0], [-22, -10], [22, 12], [0, -24]];
    for (let i = 0; i < Math.min(flockSize, chickenOffsets.length); i++) {
      const [ox, oy] = chickenOffsets[i];
      const spot = findSafeAnimalSpot(centerX + ox, centerY + oy, 12);
      if (spot) {
        const ch = makeAnimal('chicken', spot.x, spot.y, herdId, i === 0 ? 'male' : 'female');
        ch.hp = 22; ch.maxHp = 22; ch.radius = 10;
        ch.fleeSpeed = Math.round(175 * 1.10);
        ch.peckTimer = 0.6 + Math.random() * 1.8; ch.pecking = false;
        world.animals.push(ch);
      }
    }
  } else {
    const offsets = [[0, 0], [-34, -16], [36, -14], [0, 28]];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oy] = offsets[i];
      const spot = findSafeAnimalSpot(centerX + ox, centerY + oy, 18);
      if (spot) world.animals.push(makeAnimal('cow', spot.x, spot.y, herdId, i === 0 ? 'male' : 'female'));
    }
  }
}

export function buildAbandonedCabin(world, originGx, originGy, fixedTreasure = null) {
  const minX = originGx - 2, maxX = originGx + 2;
  const minY = originGy - 2, maxY = originGy + 2;

  // Nettoyer objets ET animaux dans / autour du cabanon (aucun mouton coince dans un mur)
  world.objects = world.objects.filter(o => o.gx < minX - 1 || o.gx > maxX + 1 || o.gy < minY - 1 || o.gy > maxY + 1);
  const cabCx = originGx * TILE_SIZE + TILE_SIZE / 2;
  const cabCy = originGy * TILE_SIZE + TILE_SIZE / 2;
  world.animals = world.animals.filter(a => Math.hypot(a.x - cabCx, a.y - cabCy) > 5.5 * TILE_SIZE);

  for (let gy = minY; gy <= maxY; gy++) {
    for (let gx = minX; gx <= maxX; gx++) {
      const k = `${gx},${gy}`;
      world.floors[k] = { type: 'wood_floor', hp: 100, maxHp: 100, naturalStructure: true };
      if (!(gx === maxX && gy === minY)) {
        world.roofs[k] = { type: 'wood_roof', hp: 100, maxHp: 100, naturalStructure: true };
      }
      const isBorder = gx === minX || gx === maxX || gy === minY || gy === maxY;
      if (!isBorder) continue;
      if (gx === originGx && gy === maxY) {
        const door = makeObject('wood_door', gx, gy, 0);
        door.naturalStructure = true;
        world.objects.push(door);
      } else if (!(gx === maxX && gy === originGy)) {
        const wall = makeObject('wood_wall', gx, gy, 0);
        wall.naturalStructure = true;
        world.objects.push(wall);
      }
    }
  }

  let tx = fixedTreasure ? fixedTreasure.gx : originGx + 22;
  let ty = fixedTreasure ? fixedTreasure.gy : originGy - 12;
  if (!fixedTreasure) {
    const noises = getWorldNoises(world);
    const profile = WORLD_PROFILES[world.profileIndex || 0] || WORLD_PROFILES[0];
    for (let tries = 0; tries < 32; tries++) {
      const ang = seededRand(world.seed, originGx + tries, originGy, 551) * Math.PI * 2;
      const dist = 18 + Math.floor(seededRand(world.seed, originGx, originGy + tries, 552) * 16);
      const candX = originGx + Math.round(Math.cos(ang) * dist);
      const candY = originGy + Math.round(Math.sin(ang) * dist);
      const wx = (noises.warp(candX * 0.06, candY * 0.06) - 0.5) * 5.5;
      const wy = (noises.warp(candX * 0.06 + 31, candY * 0.06 + 17) - 0.5) * 5.5;
      const elev = noises.elev((candX + wx) * profile.elevFreq, (candY + wy) * profile.elevFreq);
      if (elev > profile.waterLevel + 0.03) {
        tx = candX; ty = candY; break;
      }
    }
  }

  if (!world.treasures) world.treasures = [];
  const treasureId = 'tr_' + nextObjId++;
  world.treasures.push({ id: treasureId, gx: tx, gy: ty, found: false });

  const chest = makeObject('chest', originGx - 1, originGy - 1, 0);
  chest.naturalStructure = true;
  chest.items[0] = { id: 'treasure_map', count: 1, tx, ty, treasureId, found: false };
  chest.items[1] = { id: 'wood', count: 6 };
  chest.items[2] = { id: 'flint', count: 3 };
  chest.items[3] = { id: 'berry', count: 4 };
  world.objects.push(chest);
  markObjectGridDirty(world);
}

export function generateChunk(world, cx, cy) {
  const key = `${cx},${cy}`;
  if (world.chunks[key]) return;

  const tiles = [];
  const decor = [];

  if (world.isBasePlate) {
    for (let ly = 0; ly < CHUNK_SIZE; ly++) {
      const row = [];
      const decorRow = [];
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const gx = cx * CHUNK_SIZE + lx;
        const gy = cy * CHUNK_SIZE + ly;
        const distLake = Math.hypot(gx - (-16), gy - 0);
        const distBirch = Math.hypot(gx - 15, gy - (-10));
        let tile = 2;
        if (distLake < 4.8) tile = 0;
        else if (distLake < 6.3) tile = 1;
        else if (distBirch < 6.2) tile = 4;
        row.push(tile);
        decorRow.push(null);
      }
      tiles.push(row);
      decor.push(decorRow);
    }
    world.chunks[key] = { tiles, decor };
    return;
  }

  const profile = WORLD_PROFILES[world.profileIndex || 0] || WORLD_PROFILES[0];
  const noises = getWorldNoises(world);

  for (let ly = 0; ly < CHUNK_SIZE; ly++) {
    const row = [];
    const decorRow = [];
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const gx = cx * CHUNK_SIZE + lx;
      const gy = cy * CHUNK_SIZE + ly;
      const distSpawn = Math.hypot(gx, gy);

      const wx = (noises.warp(gx * 0.06, gy * 0.06) - 0.5) * 5.5;
      const wy = (noises.warp(gx * 0.06 + 31, gy * 0.06 + 17) - 0.5) * 5.5;
      let e = noises.elev((gx + wx) * profile.elevFreq, (gy + wy) * profile.elevFreq);

      if (distSpawn < 6.0) e = Math.max(e, profile.waterLevel + profile.sandBand + 0.14);

      let tile = 2;
      if (e < profile.waterLevel) {
        tile = 0;
      } else if (e < profile.waterLevel + profile.sandBand + 0.04) {
        // Plage uniquement au bord reel de l'eau (jamais de plaques de sable isolees en pleine plaine/foret)
        const beachNoise = noises.rock(gx * 0.045, gy * 0.045);
        const searchDist = beachNoise > 0.68 ? 4 : (beachNoise > 0.46 ? 3 : 2);
        let touchesWater = false;
        for (let dy = -searchDist; dy <= searchDist && !touchesWater; dy++) {
          for (let dx = -searchDist; dx <= searchDist; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = gx + dx, ny = gy + dy;
            const nwx = (noises.warp(nx * 0.06, ny * 0.06) - 0.5) * 5.5;
            const nwy = (noises.warp(nx * 0.06 + 31, ny * 0.06 + 17) - 0.5) * 5.5;
            let ne = noises.elev((nx + nwx) * profile.elevFreq, (ny + nwy) * profile.elevFreq);
            if (Math.hypot(nx, ny) < 6.0) ne = Math.max(ne, profile.waterLevel + profile.sandBand + 0.14);
            if (ne < profile.waterLevel) {
              touchesWater = true;
              break;
            }
          }
        }
        if (touchesWater) {
          tile = 1;
        } else if (noises.birch(gx * 0.055, gy * 0.055) > 0.62) {
          tile = 4;
        } else if (noises.forest(gx * 0.10, gy * 0.10) > profile.forestThreshold) {
          tile = 3;
        }
      } else if (noises.birch(gx * 0.055, gy * 0.055) > 0.62) {
        tile = 4;
      } else if (noises.forest(gx * 0.10, gy * 0.10) > profile.forestThreshold) {
        tile = 3;
      }
      row.push(tile);

      const r = seededRand(world.seed, gx, gy, 11);
      if ((tile === 2 || tile === 3 || tile === 4) && r < 0.28) {
        decorRow.push({
          kind: r < 0.055 ? 'flower' : r < 0.105 ? 'pebble' : 'tuft',
          ox: (seededRand(world.seed, gx, gy, 12) - 0.5) * 24,
          oy: (seededRand(world.seed, gx, gy, 13) - 0.5) * 24
        });
      } else if (tile === 1 && r < 0.15) {
        decorRow.push({
          kind: 'pebble',
          ox: (seededRand(world.seed, gx, gy, 14) - 0.5) * 24,
          oy: (seededRand(world.seed, gx, gy, 15) - 0.5) * 24
        });
      } else {
        decorRow.push(null);
      }
    }
    tiles.push(row);
    decor.push(decorRow);
  }

  world.chunks[key] = { tiles, decor };

  for (let ly = 0; ly < CHUNK_SIZE; ly++) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const gx = cx * CHUNK_SIZE + lx;
      const gy = cy * CHUNK_SIZE + ly;
      if (Math.hypot(gx, gy) < 3.6) continue;

      const tile = tiles[ly][lx];
      if (tile === 1) {
        if (seededRand(world.seed, gx, gy, 41) < 0.045) {
          world.objects.push(makeObject('sand_pile', gx, gy));
        }
        continue;
      }
      if (tile !== 2 && tile !== 3 && tile !== 4) continue;

      const fVal = noises.forest(gx * 0.075, gy * 0.075);
      const rVal = noises.rock(gx * 0.072, gy * 0.072);
      const cVal = noises.coal(gx * 0.085, gy * 0.085);
      const roll = seededRand(world.seed, gx, gy, 21);

      // Zones bien separees : forets denses, zones rocheuses, poches de charbon rares, et plaines aerees
      let treeChance = 0;
      let rockChance = 0;
      let coalChance = 0;
      let bushChance = 0;

      if (tile === 4) {
        treeChance = 0.135 * profile.treeMul;
        rockChance = 0.006 * profile.rockMul;
        bushChance = 0.020 * profile.bushMul;
      } else if (tile === 3) {
        treeChance = 0.145 * profile.treeMul;
        rockChance = 0.004 * profile.rockMul;
        bushChance = 0.022 * profile.bushMul;
      } else if (rVal > 0.60) {
        // Zone Rocheuse : gisements de pierre + poches de charbon rares
        treeChance = 0.008 * profile.treeMul;
        rockChance = 0.115 * profile.rockMul;
        coalChance = (cVal > 0.61 ? 0.042 : 0.007) * profile.rockMul;
        bushChance = 0.008 * profile.bushMul;
      } else {
        // Plaines aerees : beaucoup d'espace propre pour construire + quelques arbres et buissons
        treeChance = (fVal > 0.48 ? 0.038 : 0.015) * profile.treeMul;
        rockChance = 0.009 * profile.rockMul;
        coalChance = (cVal > 0.72 ? 0.006 : 0) * profile.rockMul;
        bushChance = 0.018 * profile.bushMul;
      }

      if (roll < treeChance) {
        if (tile === 4) {
          const bigBirchRoll = seededRand(world.seed, gx, gy, 29);
          const hasNearBigBirch = world.objects.some(o => o.type === 'big_birch_tree' && Math.hypot(o.gx - gx, o.gy - gy) < 28);
          if (bigBirchRoll < 0.07 && !hasNearBigBirch) {
            world.objects.push(makeObject('big_birch_tree', gx, gy));
          } else {
            world.objects.push(makeObject('birch_tree', gx, gy));
          }
        } else {
          const bigRoll = seededRand(world.seed, gx, gy, 22);
          const bigChance = tile === 3 ? 0.28 : 0.08;
          if (bigRoll < bigChance) {
            const appleRoll = seededRand(world.seed, gx, gy, 23);
            world.objects.push(makeObject(appleRoll < 0.14 ? 'apple_big_tree' : 'big_tree', gx, gy));
          } else {
            world.objects.push(makeObject('tree', gx, gy));
          }
        }
      } else if (roll < treeChance + rockChance) {
        world.objects.push(makeObject('rock', gx, gy));
      } else if (roll < treeChance + rockChance + coalChance) {
        const ironSurfaceRoll = seededRand(world.seed, gx, gy, 91);
        if (ironSurfaceRoll < 0.16) world.objects.push(makeObject('iron_ore_rock', gx, gy));
        else world.objects.push(makeObject('coal_rock', gx, gy));
      } else if (roll < treeChance + rockChance + coalChance + bushChance) {
        world.objects.push(makeObject('bush', gx, gy));
      }
    }
  }

  if (Math.hypot(cx, cy) >= 1) {
    // Cabanon abandonne : beaucoup plus rare (loin du depart, ~3% des chunks)
    let spawnedCabin = false;
    if (Math.hypot(cx, cy) >= 3.2 && seededRand(world.seed, cx, cy, 808) < 0.032) {
      const midTile = tiles[8][8];
      if (midTile === 2 || midTile === 3 || midTile === 4) {
        let dryArea = true;
        for (let dy = -3; dy <= 3 && dryArea; dy++) {
          for (let dx = -3; dx <= 3 && dryArea; dx++) {
            if (tiles[8 + dy][8 + dx] === 0) dryArea = false;
          }
        }
        if (dryArea) {
          buildAbandonedCabin(world, cx * CHUNK_SIZE + 8, cy * CHUNK_SIZE + 8);
          spawnedCabin = true;
        }
      }
    }
    if (!spawnedCabin && Math.hypot(cx, cy) >= 2.2 && seededRand(world.seed, cx, cy, 819) < 0.036) {
      const mlx = 4 + Math.floor(seededRand(world.seed, cx, cy, 820) * (CHUNK_SIZE - 8));
      const mly = 4 + Math.floor(seededRand(world.seed, cx, cy, 821) * (CHUNK_SIZE - 8));
      const mt = tiles[mly][mlx];
      if (mt === 2 || mt === 3 || mt === 4) {
        const mgx = cx * CHUNK_SIZE + mlx;
        const mgy = cy * CHUNK_SIZE + mly;
        if (!world.mineEntrances) world.mineEntrances = [];
        if (!world.objects.some(o => Math.hypot(o.gx - mgx, o.gy - mgy) < 3)) {
          const kindRoll = seededRand(world.seed, cx, cy, 822);
          const kind = kindRoll < 0.34 ? 'tight' : (kindRoll < 0.67 ? 'large' : 'deep');
          world.mineEntrances.push({
            id: `mine_${mgx}_${mgy}`,
            mineSeed: Math.floor(seededRand(world.seed, mgx, mgy, 909) * 1000000000) + 17,
            kind, gx: mgx, gy: mgy,
            x: mgx * TILE_SIZE + 24, y: mgy * TILE_SIZE + 24
          });
        }
      }
    }
    if (!spawnedCabin) spawnAnimalGroupInChunk(world, cx, cy, tiles);

    // Rare cadavre d'ancien joueur a l'air libre (~3.5% des chunks hors spawn)
    if (!spawnedCabin && Math.hypot(cx, cy) >= 1.8 && seededRand(world.seed, cx, cy, 842) < 0.035) {
      const alx = 4 + Math.floor(seededRand(world.seed, cx, cy, 843) * (CHUNK_SIZE - 8));
      const aly = 4 + Math.floor(seededRand(world.seed, cx, cy, 844) * (CHUNK_SIZE - 8));
      const at = tiles[aly][alx];
      if (at === 1 || at === 2 || at === 3 || at === 4) {
        const agx = cx * CHUNK_SIZE + alx;
        const agy = cy * CHUNK_SIZE + aly;
        if (!world.objects.some(o => o.gx === agx && o.gy === agy)) {
          world.corpses.push(createCorpse(agx * TILE_SIZE + TILE_SIZE / 2, agy * TILE_SIZE + TILE_SIZE / 2, generateAncientCorpseLoot(), true));
        }
      }
    }
  }
}

export function ensureChunksAround(world, px, py, radiusChunks = 1) {
  if (!world || world.isMine) return;
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  const [ccx, ccy] = getChunkCoords(gx, gy);

  for (let dy = -radiusChunks; dy <= radiusChunks; dy++) {
    for (let dx = -radiusChunks; dx <= radiusChunks; dx++) {
      const k = `${ccx + dx},${ccy + dy}`;
      if (!world.chunks[k]) generateChunk(world, ccx + dx, ccy + dy);
    }
  }
}

export function createWorld() {
  const seed = Math.floor(Math.random() * 2000000000) + Date.now() % 100000;
  const profileIndex = Math.floor(Math.random() * WORLD_PROFILES.length);
  const profile = WORLD_PROFILES[profileIndex];

  const world = {
    seed,
    profileIndex,
    profileName: profile.name,
    isBasePlate: false,
    spawnX: TILE_SIZE / 2,
    spawnY: TILE_SIZE / 2,
    spawnBedId: null,
    chunks: {},
    floors: {},
    roofs: {},
    holes: {},
    treasures: [],
    waypoints: [],
    saplings: [],
    droppedItems: [],
    tilledPlots: {},
    mineEntrances: [],
    thrownSpears: [],
    objects: [],
    animals: [],
    corpses: [],
    mobs: [],
    projectiles: [],
    footprints: [],
    particles: [],
    slashes: [],
    floatingTexts: []
  };

  ensureChunksAround(world, world.spawnX, world.spawnY, 1);

  // Garantir au moins un couple de moutons a portee raisonnable du depart (laine pour le lit)
  const hasNearSheep = world.animals.some(
    a => a.animalType === 'sheep' && Math.hypot(a.x - world.spawnX, a.y - world.spawnY) < 16 * TILE_SIZE
  );
  if (!hasNearSheep) {
    for (let r = 8; r <= 16; r += 2) {
      let placed = false;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + seededRand(world.seed, r, i, 777) * 0.3;
        const gx = Math.round(Math.cos(ang) * r);
        const gy = Math.round(Math.sin(ang) * r);
        const t = getTileAtGrid(world, gx, gy);
        if (t === 2 || t === 3) {
          const cx = gx * TILE_SIZE + TILE_SIZE / 2;
          const cy = gy * TILE_SIZE + TILE_SIZE / 2;
          if (!isBlocked(world, cx, cy, 18, false)) {
            const herdId = 'herd_' + nextObjId++;
            world.animals.push(makeAnimal('sheep', cx - 18, cy, herdId, 'male'));
            world.animals.push(makeAnimal('sheep', cx + 18, cy + 6, herdId, 'female'));
            placed = true;
            break;
          }
        }
      }
      if (placed) break;
    }
  }

  return world;
}

// ==================== BASE PLATE VILLA (RENOUVELEE v0.13.2) ====================
export function createBasePlateWorld() {
  const world = {
    seed: 999132,
    profileIndex: 0,
    profileName: 'Base Plate Villa',
    isBasePlate: true,
    spawnX: 0,
    spawnY: 5 * TILE_SIZE + TILE_SIZE / 2,
    spawnBedId: null,
    chunks: {},
    floors: {},
    roofs: {},
    holes: {},
    treasures: [],
    waypoints: [],
    saplings: [],
    droppedItems: [],
    tilledPlots: {},
    mineEntrances: [],
    thrownSpears: [],
    objects: [],
    animals: [],
    corpses: [],
    mobs: [],
    projectiles: [],
    footprints: [],
    particles: [],
    slashes: [],
    floatingTexts: []
  };

  ensureChunksAround(world, 0, 0, 1);
  // Aucun animal dans la villa ou sous un toit de la Base Plate
  world.animals = (world.animals || []).filter(a => {
    const agx = Math.floor(a.x / TILE_SIZE);
    const agy = Math.floor(a.y / TILE_SIZE);
    const insideVillaArea = agx >= -10 && agx <= 10 && agy >= -8 && agy <= 8;
    const onRoof = Boolean(world.roofs && world.roofs[`${agx},${agy}`]);
    return !insideVillaArea && !onRoof;
  });

  // Nouvelle Villa multi-salles avec fenetres (wood_glass_wall / stone_glass_wall)
  const minX = -8, maxX = 8, minY = -6, maxY = 6;
  for (let gy = minY; gy <= maxY; gy++) {
    for (let gx = minX; gx <= maxX; gx++) {
      const key = `${gx},${gy}`;
      world.floors[key] = { type: 'stone_floor', hp: 300, maxHp: 300 };
      world.roofs[key] = { type: 'stone_roof', hp: 300, maxHp: 300 };

      const isOuter = gx === minX || gx === maxX || gy === minY || gy === maxY;
      const isLeftDiv = gx === -3 && !isOuter;
      const isRightDiv = gx === 3 && !isOuter;
      const isEastMidDiv = gy === 0 && gx > 3 && gx < maxX;

      if (isOuter) {
        if (gx === 0 && gy === maxY) {
          world.objects.push(makeObject('stone_door', gx, gy, 0));
        } else if ((gx === -5 || gx === 5) && (gy === minY || gy === maxY)) {
          world.objects.push(makeObject('stone_glass_wall', gx, gy, 0));
        } else if ((gy === -3 || gy === 3) && (gx === minX || gx === maxX)) {
          world.objects.push(makeObject('wood_glass_wall', gx, gy, 0));
        } else {
          world.objects.push(makeObject('stone_wall', gx, gy, 0));
        }
      } else if (isLeftDiv) {
        if (gy === 0) world.objects.push(makeObject('stone_door', gx, gy, 1));
        else if (gy === -4 || gy === 4) world.objects.push(makeObject('wood_glass_wall', gx, gy, 0));
        else world.objects.push(makeObject('stone_wall', gx, gy, 0));
      } else if (isRightDiv) {
        if (gy === -3 || gy === 3) world.objects.push(makeObject('stone_door', gx, gy, 1));
        else if (gy === -5 || gy === 5) world.objects.push(makeObject('wood_glass_wall', gx, gy, 0));
        else world.objects.push(makeObject('stone_wall', gx, gy, 0));
      } else if (isEastMidDiv) {
        if (gx === 6) world.objects.push(makeObject('wood_door', gx, gy, 0));
        else world.objects.push(makeObject('stone_wall', gx, gy, 0));
      }
    }
  }

  // Mobilier de la villa
  world.objects.push(makeObject('campfire', 0, 0));
  world.objects.push(makeObject('bestiary', 0, -4, 0));
  world.objects.push(makeObject('bone_torch', -2, -5));
  world.objects.push(makeObject('bone_torch', 2, -5));
  world.objects.push(makeObject('bone_torch', -2, 5));
  world.objects.push(makeObject('bone_torch', 2, 5));

  // Coffre complet v0.13 (sauf Epee de l'Oeil)
  const chestV013 = makeObject('chest', -7, -4, 1);
  chestV013.items[0] = { id: 'wood', count: 64 };
  chestV013.items[1] = { id: 'stone', count: 64 };
  chestV013.items[2] = { id: 'iron_ingot', count: 32 };
  chestV013.items[3] = { id: 'iron_ore', count: 24 };
  chestV013.items[4] = { id: 'wheat_seed', count: 24 };
  chestV013.items[5] = { id: 'wheat', count: 24 };
  chestV013.items[6] = { id: 'flour', count: 16 };
  chestV013.items[7] = { id: 'bread', count: 12 };
  chestV013.items[8] = { id: 'cake', count: 8 };
  chestV013.items[9] = { id: 'watering_can', count: 1 };
  chestV013.items[10] = { id: 'bucket_empty', count: 2 };
  chestV013.items[11] = { id: 'bucket_water', count: 2 };
  chestV013.items[12] = { id: 'milk_bucket', count: 2 };
  chestV013.items[13] = { id: 'iron_hoe', count: 1 };
  chestV013.items[14] = { id: 'iron_spear', count: 1 };
  chestV013.items[15] = { id: 'iron_axe', count: 1 };
  chestV013.items[16] = { id: 'iron_pick', count: 1 };
  chestV013.items[17] = { id: 'iron_sword', count: 1 };
  world.objects.push(chestV013);

  const chestArmorBook = makeObject('chest', -7, 2, 1);
  chestArmorBook.items[0] = { id: 'iron_helmet', count: 1 };
  chestArmorBook.items[1] = { id: 'iron_chestplate', count: 1 };
  chestArmorBook.items[2] = { id: 'iron_leggings', count: 1 };
  chestArmorBook.items[3] = { id: 'book_item', count: 3 };
  chestArmorBook.items[4] = { id: 'feather', count: 16 };
  chestArmorBook.items[5] = { id: 'egg_raw', count: 12 };
  chestArmorBook.items[6] = { id: 'egg_cooked', count: 8 };
  chestArmorBook.items[7] = { id: 'chicken_raw', count: 12 };
  chestArmorBook.items[8] = { id: 'chicken_cooked', count: 12 };
  chestArmorBook.items[9] = { id: 'eyeman_eye', count: 5 };
  world.objects.push(chestArmorBook);

  // Atelier, Forge & Chambre
  world.objects.push(makeObject('workbench', 5, -5));
  world.objects.push(makeObject('combiner', 7, -5));
  world.objects.push(makeObject('furnace', 7, -3));
  world.objects.push(makeObject('smelter', 7, -1));
  world.objects.push(makeObject('water_purifier', 5, -3));
  const bed = makeObject('bed', 6, 3, 0);
  world.objects.push(bed);
  world.spawnBedId = bed.id;

  // Parcelles de champs cultivees + passerelle de bois a cote de la villa
  for (let fx = 10; fx <= 13; fx++) {
    for (let fy = -2; fy <= 1; fy++) {
      const pKey = `${fx},${fy}`;
      world.tilledPlots[pKey] = {
        gx: fx, gy: fy,
        moisture: 0.85,
        crop: (fx + fy) % 2 === 0 ? 'wheat' : null,
        growth: (fx + fy) % 2 === 0 ? 1.0 : 0
      };
    }
  }
  ensureChunksAround(world, 0, 0, 2);

  // Vrai biome Foret de Bouleaux au nord-est (autour de gx=15, gy=-10), loin du lac (-16, 0)
  for (const [bx, by] of [[12, -10], [14, -12], [16, -9], [18, -11], [15, -7], [13, -8], [17, -13]]) {
    if (getTileAtGrid(world, bx, by) !== 0) {
      world.objects.push(makeObject('birch_tree', bx, by));
    }
  }
  if (getTileAtGrid(world, 15, -10) !== 0) {
    world.objects.push(makeObject('big_birch_tree', 15, -10));
  }

  // Ressources de test (arbres, rochers, charbon, minerai de fer, buissons) sur sol sec
  for (const [gx, gy] of [[-5, -11], [-2, -11], [1, -11]]) world.objects.push(makeObject('rock', gx, gy));
  for (const [gx, gy] of [[4, -11], [6, -11]]) world.objects.push(makeObject('coal_rock', gx, gy));
  for (const [gx, gy] of [[8, -11], [9, -9]]) world.objects.push(makeObject('iron_ore_rock', gx, gy));
  for (const [gx, gy] of [[-4, 10], [-2, 10], [2, 10], [4, 10]]) world.objects.push(makeObject('bush', gx, gy));

  // Cabanon abandonne + LES 3 TYPES DE MINES sur la Base Plate (Profonde, Standard, Etroite)
  buildAbandonedCabin(world, -14, -12, { gx: 16, gy: 10 });
  world.mineEntrances.push(
    { id: 'bp_mine_deep', mineSeed: 913001, kind: 'deep', gx: -9, gy: -12, x: -9 * TILE_SIZE + 24, y: -12 * TILE_SIZE + 24 },
    { id: 'bp_mine_large', mineSeed: 913002, kind: 'large', gx: -4, gy: -14, x: -4 * TILE_SIZE + 24, y: -14 * TILE_SIZE + 24 },
    { id: 'bp_mine_tight', mineSeed: 913003, kind: 'tight', gx: -14, gy: -17, x: -14 * TILE_SIZE + 24, y: -17 * TILE_SIZE + 24 }
  );


  // Tous les animaux reunis ensemble, avec les poulets juste a cote des champs (gx 10..13, gy -2..1)
  const roster = [
    ['chicken', 11 * TILE_SIZE + 24, 3 * TILE_SIZE + 12],
    ['chicken', 12 * TILE_SIZE + 12, 3 * TILE_SIZE + 28],
    ['chicken', 13 * TILE_SIZE + 18, 3 * TILE_SIZE + 16],
    ['cow', 11 * TILE_SIZE + 20, 5 * TILE_SIZE + 24],
    ['cow', 13 * TILE_SIZE + 10, 5 * TILE_SIZE + 18],
    ['sheep', 10 * TILE_SIZE + 24, 7 * TILE_SIZE + 10],
    ['sheep', 12 * TILE_SIZE + 10, 7 * TILE_SIZE + 22],
    ['pig', 14 * TILE_SIZE + 10, 7 * TILE_SIZE + 14],
    ['pig', 15 * TILE_SIZE + 22, 6 * TILE_SIZE + 24]
  ];
  // Purger tout objet qui se serait retrouve sur une tuile d'eau (lac 100% propre)
  world.objects = world.objects.filter(o => getTileAtGrid(world, o.gx, o.gy) !== 0);

  for (let i = 0; i < roster.length; i++) {
    const [kind, ax, ay] = roster[i];
    if (getTileAt(world, ax, ay) !== 0) {
      const an = makeAnimal(kind, ax, ay, `bp_${kind}_v0136`, i % 2 === 0 ? 'male' : 'female');
      if (kind === 'chicken') {
        an.hp = 22; an.maxHp = 22; an.radius = 10;
        an.fleeSpeed = Math.round(175 * 1.10);
        an.peckTimer = 0.6 + Math.random() * 1.8; an.pecking = false;
      }
      world.animals.push(an);
    }
  }

  return world;
}


export function migrateLegacyTilesToChunks(savedWorld) {
  if (savedWorld.chunks && typeof savedWorld.chunks === 'object') return savedWorld;
  const chunks = {};
  const tiles = savedWorld.tiles || [];
  const decor = savedWorld.decor || [];
  const h = tiles.length;
  const w = h > 0 ? tiles[0].length : 0;

  for (let gy = 0; gy < h; gy++) {
    for (let gx = 0; gx < w; gx++) {
      const cx = Math.floor(gx / CHUNK_SIZE);
      const cy = Math.floor(gy / CHUNK_SIZE);
      const key = `${cx},${cy}`;
      if (!chunks[key]) {
        chunks[key] = {
          tiles: Array.from({ length: CHUNK_SIZE }, () => Array(CHUNK_SIZE).fill(2)),
          decor: Array.from({ length: CHUNK_SIZE }, () => Array(CHUNK_SIZE).fill(null))
        };
      }
      const lx = gx - cx * CHUNK_SIZE;
      const ly = gy - cy * CHUNK_SIZE;
      chunks[key].tiles[ly][lx] = tiles[gy][gx];
      chunks[key].decor[ly][lx] = decor[gy]?.[gx] ?? null;
    }
  }

  return { ...savedWorld, profileIndex: savedWorld.profileIndex ?? 0, chunks, animals: savedWorld.animals || [] };
}

export function makeObject(type, gx, gy, rotation = 0) {
  const x = gx * TILE_SIZE + TILE_SIZE / 2;
  const y = gy * TILE_SIZE + TILE_SIZE / 2;

  if (type === 'tree') return { id: nextObjId++, type, gx, gy, x, y, hp: 60, maxHp: 60, radius: 18, solid: true, drop: 'wood', dropAmount: 3, shakeTimer: 0 };
  if (type === 'birch_tree') return { id: nextObjId++, type, gx, gy, x, y, hp: 75, maxHp: 75, radius: 18, solid: true, drop: 'birch_wood', dropAmount: 2, shakeTimer: 0 };
  if (type === 'big_birch_tree') return { id: nextObjId++, type, gx, gy, x, y, hp: 320, maxHp: 320, radius: 22, solid: true, drop: 'birch_wood', dropAmount: 10, shakeTimer: 0 };
  if (type === 'big_tree') return { id: nextObjId++, type, gx, gy, x, y, hp: 155, maxHp: 155, radius: 22, solid: true, drop: 'wood', dropAmount: 5, shakeTimer: 0 };
  if (type === 'apple_big_tree') return { id: nextObjId++, type, gx, gy, x, y, hp: 155, maxHp: 155, radius: 22, solid: true, drop: 'wood', dropAmount: 5, shakeTimer: 0 };
  if (type === 'rock') return { id: nextObjId++, type, gx, gy, x, y, hp: 75, maxHp: 75, radius: 18, solid: true, drop: 'stone', dropAmount: 3, shakeTimer: 0 };
  if (type === 'coal_rock') return { id: nextObjId++, type, gx, gy, x, y, hp: 90, maxHp: 90, radius: 18, solid: true, drop: 'coal', dropAmount: 2, shakeTimer: 0 };
  if (type === 'iron_ore_rock') return { id: nextObjId++, type, gx, gy, x, y, hp: 110, maxHp: 110, radius: 18, solid: true, drop: 'iron_ore', dropAmount: 2, shakeTimer: 0 };
  if (type === 'bush') return { id: nextObjId++, type, gx, gy, x, y, hp: 25, maxHp: 25, radius: 14, solid: false, drop: 'berry', dropAmount: 2, shakeTimer: 0 };
  if (type === 'sand_pile') return { id: nextObjId++, type, gx, gy, x, y, hp: 40, maxHp: 40, radius: 15, solid: false, drop: 'sand', dropAmount: 2, shakeTimer: 0 };
  if (type === 'wood_glass_wall') return { id: nextObjId++, type, gx, gy, x, y, hp: 95, maxHp: 95, radius: 22, solid: true, rotation, drop: 'wood_glass_wall', dropAmount: 1, shakeTimer: 0 };
  if (type === 'stone_glass_wall') return { id: nextObjId++, type, gx, gy, x, y, hp: 280, maxHp: 280, radius: 22, solid: true, rotation, drop: 'stone_glass_wall', dropAmount: 1, shakeTimer: 0 };
  if (type === 'wood_wall') return { id: nextObjId++, type, gx, gy, x, y, hp: 110, maxHp: 110, radius: 22, solid: true, rotation, drop: 'wood_wall', dropAmount: 1, shakeTimer: 0 };
  if (type === 'stone_wall') return { id: nextObjId++, type, gx, gy, x, y, hp: 330, maxHp: 330, radius: 22, solid: true, rotation, fortified: false, drop: 'stone_wall', dropAmount: 1, shakeTimer: 0 };
  if (type === 'wood_door') return { id: nextObjId++, type, gx, gy, x, y, hp: 95, maxHp: 95, radius: 20, solid: true, open: false, rotation, drop: 'wood_door', dropAmount: 1, shakeTimer: 0 };
  if (type === 'stone_door') return { id: nextObjId++, type, gx, gy, x, y, hp: 285, maxHp: 285, radius: 20, solid: true, open: false, rotation, fortified: false, drop: 'stone_door', dropAmount: 1, shakeTimer: 0 };
  if (type === 'workbench') return { id: nextObjId++, type, gx, gy, x, y, hp: 85, maxHp: 85, radius: 20, solid: true, rotation, drop: 'workbench', dropAmount: 1, shakeTimer: 0 };
  if (type === 'combiner') return { id: nextObjId++, type, gx, gy, x, y, hp: 90, maxHp: 90, radius: 20, solid: true, rotation, drop: 'combiner', dropAmount: 1, shakeTimer: 0 };
  if (type === 'chest') return { id: nextObjId++, type, gx, gy, x, y, hp: 95, maxHp: 95, radius: 19, solid: true, rotation, items: Array(18).fill(null), drop: 'chest', dropAmount: 1, shakeTimer: 0 };
  if (type === 'bestiary') return { id: nextObjId++, type, gx, gy, x, y, hp: 80, maxHp: 80, radius: 18, solid: true, rotation, drop: 'bestiary', dropAmount: 1, shakeTimer: 0 };
  if (type === 'water_purifier') {
    return {
      id: nextObjId++, type, gx, gy, x, y, hp: 110, maxHp: 110, radius: 20, solid: true, rotation,
      input: null, fuel: null, output: null,
      burnRemaining: 0, burnMax: 0, purifyProgress: 0,
      drop: 'water_purifier', dropAmount: 1, shakeTimer: 0
    };
  }
  if (type === 'furnace') {
    return {
      id: nextObjId++, type, gx, gy, x, y, hp: 120, maxHp: 120, radius: 20, solid: true, rotation,
      input: null, fuel: null, output: null,
      burnRemaining: 0, burnMax: 0, cookProgress: 0,
      drop: 'furnace', dropAmount: 1, shakeTimer: 0
    };
  }
  if (type === 'smelter') {
    return {
      id: nextObjId++, type, gx, gy, x, y, hp: 150, maxHp: 150, radius: 21, solid: true, rotation,
      input: null, fuel: null, output: null,
      burnRemaining: 0, burnMax: 0, smeltProgress: 0,
      drop: 'smelter', dropAmount: 1, shakeTimer: 0
    };
  }
  if (type === 'bed') return { id: nextObjId++, type, gx, gy, x, y, hp: 70, maxHp: 70, radius: 16, solid: false, rotation, drop: 'bed', dropAmount: 1, shakeTimer: 0 };
  if (type === 'campfire') return { id: nextObjId++, type, gx, gy, x, y, hp: 50, maxHp: 50, radius: 14, solid: false, rotation, drop: 'campfire', dropAmount: 1, shakeTimer: 0 };
  if (type === 'bone_torch') return { id: nextObjId++, type, gx, gy, x, y, hp: 40, maxHp: 40, radius: 10, solid: false, rotation, drop: 'bone_torch', dropAmount: 1, shakeTimer: 0 };
  return null;
}

export function generateAncientCorpseLoot() {
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pool = [
    () => ({ id: 'wood_sword', count: 1, durability: randInt(12, 38) }),
    () => ({ id: 'wood_pick', count: 1, durability: randInt(12, 36) }),
    () => ({ id: 'wood_axe', count: 1, durability: randInt(14, 38) }),
    () => ({ id: 'wood_shovel', count: 1, durability: randInt(12, 38) }),
    () => ({ id: 'stone_pick', count: 1, durability: randInt(35, 90) }),
    () => ({ id: 'flint_dagger', count: 1, durability: randInt(25, 65) }),
    () => ({ id: 'leather_helmet', count: 1, durability: randInt(25, 68) }),
    () => ({ id: 'leather_leggings', count: 1, durability: randInt(30, 75) }),
    () => ({ id: 'berry', count: randInt(2, 6) }),
    () => ({ id: 'wood', count: randInt(2, 6) }),
    () => ({ id: 'stone', count: randInt(2, 5) }),
    () => ({ id: 'flint', count: randInt(1, 3) }),
    () => ({ id: 'bone', count: randInt(1, 2) }),
    () => ({ id: 'arrow', count: randInt(3, 8) }),
    () => ({ id: 'coal', count: randInt(1, 3) })
  ];
  const count = randInt(3, 5);
  const picked = [];
  const used = new Set();
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    if (used.has(idx) && Math.random() < 0.7) continue;
    used.add(idx);
    picked.push(pool[idx]());
  }
  return picked;
}

export function createCorpse(x, y, slots, isAncient = false) {
  const items = slots.filter(Boolean).map(s => ({ ...s }));
  const variant = isAncient ? Math.floor(Math.random() * 3) : 0;
  return { id: nextObjId++, x, y, items, isAncient, variant };
}

export function getBiomeNameAt(world, px, py) {
  if (!world) return 'Plains';
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  const t = getTileAtGrid(world, gx, gy);
  if (t === 0) return world.isBasePlate ? 'Lake' : 'Ocean';
  if (t === 1) return 'Beach';
  if (t === 4) return 'Birch Biome';
  if (t === 3) return 'Forest';
  if (!world.isBasePlate) {
    const noises = getWorldNoises(world);
    if (noises.rock(gx * 0.072, gy * 0.072) > 0.60) return 'Rock Biome';
  }
  return world.isBasePlate ? 'Base Plate' : 'Plains';
}

export function isNearWater(world, px, py) {
  const gx = Math.floor(px / TILE_SIZE);
  const gy = Math.floor(py / TILE_SIZE);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = gx + dx; const ny = gy + dy;
      if (getTileAtGrid(world, nx, ny) === 0) {
        const cx = nx * TILE_SIZE + TILE_SIZE / 2;
        const cy = ny * TILE_SIZE + TILE_SIZE / 2;
        if (Math.hypot(px - cx, py - cy) < TILE_SIZE * 1.45) return true;
      }
    }
  }
  return false;
}

export function findNearestWorkbench(world, px, py, maxDist = 86) {
  let best = null; let bestDist = maxDist;
  for (const obj of world.objects) {
    if (obj.type !== 'workbench') continue;
    const d = Math.hypot(obj.x - px, obj.y - py);
    if (d < bestDist) { bestDist = d; best = obj; }
  }
  return best;
}

export function findNearestInteractable(world, px, py, maxDist = 74) {
  let best = null; let bestDist = maxDist;

  for (const corpse of world.corpses) {
    const d = Math.hypot(corpse.x - px, corpse.y - py);
    if (d < bestDist) { bestDist = d; best = { kind: 'corpse', ref: corpse }; }
  }

  for (const obj of world.objects) {
    if (obj.type !== 'combiner' && obj.type !== 'furnace' && obj.type !== 'smelter' && obj.type !== 'water_purifier' && obj.type !== 'chest' && obj.type !== 'bestiary' && obj.type !== 'wood_door' && obj.type !== 'stone_door') continue;
    const d = Math.hypot(obj.x - px, obj.y - py);
    if (d < bestDist) {
      bestDist = d;
      const kind = obj.type === 'combiner' ? 'combiner' : obj.type === 'furnace' ? 'furnace' : obj.type === 'smelter' ? 'smelter' : obj.type === 'water_purifier' ? 'water_purifier' : obj.type === 'chest' ? 'chest' : obj.type === 'bestiary' ? 'bestiary' : 'door';
      best = { kind, ref: obj };
    }
  }
  return best;
}

export function findBedAtPoint(world, wx, wy, playerX, playerY, maxRange = 115) {
  for (const obj of world.objects) {
    if (obj.type !== 'bed') continue;
    if (Math.hypot(obj.x - wx, obj.y - wy) < 28 && Math.hypot(obj.x - playerX, obj.y - playerY) <= maxRange) return obj;
  }
  return null;
}

export function markObjectGridDirty(world) {
  if (world) world._objGridDirty = true;
}

export function getObjectGrid(world) {
  const objs = world.objects;
  const len = objs.length;
  const first = len > 0 ? objs[0] : null;
  const last = len > 0 ? objs[len - 1] : null;
  if (
    !world._objGrid ||
    world._objGridDirty ||
    world._objGridLen !== len ||
    world._objGridFirst !== first ||
    world._objGridLast !== last
  ) {
    const grid = new Map();
    for (let i = 0; i < len; i++) {
      const o = objs[i];
      const key = `${o.gx},${o.gy}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(o);
      else grid.set(key, [o]);
    }
    world._objGrid = grid;
    world._objGridDirty = false;
    world._objGridLen = len;
    world._objGridFirst = first;
    world._objGridLast = last;
  }
  return world._objGrid;
}

export function getObjectsInBounds(world, minGx, maxGx, minGy, maxGy) {
  const grid = getObjectGrid(world);
  const res = [];
  for (let gy = minGy; gy <= maxGy; gy++) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      const bucket = grid.get(`${gx},${gy}`);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) res.push(bucket[i]);
    }
  }
  return res;
}

export function isWallOrClosedDoor(obj) {
  if (!obj.solid) return false;
  return obj.type === 'wood_wall' || obj.type === 'stone_wall' || obj.type === 'wood_glass_wall' || obj.type === 'stone_glass_wall' || obj.type === 'wood_door' || obj.type === 'stone_door';
}

export function hasWallBetween(world, x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 4) return false;
  const grid = getObjectGrid(world);
  const steps = Math.max(3, Math.ceil(dist / 8));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    const gx = Math.floor(px / TILE_SIZE);
    const gy = Math.floor(py / TILE_SIZE);
    const bucket = grid.get(`${gx},${gy}`);
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      const obj = bucket[i];
      if (isWallOrClosedDoor(obj) && Math.abs(px - obj.x) < 24 && Math.abs(py - obj.y) < 24) return true;
    }
  }
  return false;
}

export function getRoomRoofKeys(world, startGx, startGy) {
  const startKey = `${startGx},${startGy}`;
  if (!world.roofs || !world.roofs[startKey]) return new Set();
  const grid = getObjectGrid(world);
  const hasBarrier = (k) => {
    const b = grid.get(k);
    if (!b || !b.length) return false;
    const o = b[0];
    return o && (o.type === 'wood_wall' || o.type === 'stone_wall' || o.type === 'wood_glass_wall' || o.type === 'stone_glass_wall' || o.type === 'wood_door' || o.type === 'stone_door');
  };
  const visited = new Set([startKey]);
  const queue = [[startGx, startGy]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0 && visited.size < 180) {
    const [cx, cy] = queue.shift();
    if (hasBarrier(`${cx},${cy}`) && `${cx},${cy}` !== startKey) continue;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy, k = `${nx},${ny}`;
      if (!visited.has(k) && world.roofs[k]) {
        visited.add(k);
        if (!hasBarrier(k)) queue.push([nx, ny]);
      }
    }
  }
  return visited;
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
      const nx = cx + dx; const ny = cy + dy; const key = `${nx},${ny}`;
      if (!visited.has(key) && world.roofs[key]) { visited.add(key); queue.push([nx, ny]); }
    }
  }
  return visited;
}

export function checkEnclosedIndoors(world, startGx, startGy) {
  const startKey = `${startGx},${startGy}`;
  if (!world.roofs[startKey]) return { enclosed: false, interiorKeys: new Set() };

  const grid = getObjectGrid(world);
  const getTileObj = (k) => { const b = grid.get(k); return b ? b[0] : undefined; };

  const visited = new Set([startKey]);
  const interiorKeys = new Set([startKey]);
  const queue = [[startGx, startGy]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let touchesExterior = false;

  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    const cKey = `${cx},${cy}`;
    const cObj = getTileObj(cKey);
    const cIsBarrier = cObj && isWallOrClosedDoor(cObj);

    // Si on est sur un mur ou une porte fermee, on ne propage pas a travers
    if (cIsBarrier) continue;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const nKey = `${nx},${ny}`;
      const nObj = getTileObj(nKey);

      if (nObj && isWallOrClosedDoor(nObj)) {
        // Mur ou porte fermee : ferme cette direction mais reste visible dans la piece
        interiorKeys.add(nKey);
        continue;
      }

      if (!world.roofs[nKey]) {
        // Case adjacente sans toit ni mur/porte fermee => ouverture directe sur l'exterieur !
        touchesExterior = true;
        continue;
      }

      if (!visited.has(nKey)) {
        visited.add(nKey);
        interiorKeys.add(nKey);
        queue.push([nx, ny]);
      }
    }
  }

  // Ajouter aussi les coins (murs diagonaux) qui encadrent la piece pour un rendu propre sans coins noirs
  const cornerChecks = [...visited];
  for (const key of cornerChecks) {
    const [gx, gy] = key.split(',').map(Number);
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const cKey = `${gx + dx},${gy + dy}`;
      const cObj = getTileObj(cKey);
      if (cObj && isWallOrClosedDoor(cObj)) {
        const adj1 = interiorKeys.has(`${gx + dx},${gy}`);
        const adj2 = interiorKeys.has(`${gx},${gy + dy}`);
        if (adj1 && adj2) interiorKeys.add(cKey);
      }
    }
  }

  return { enclosed: !touchesExterior && visited.size > 0, interiorKeys };
}

export function isBlocked(world, px, py, radius, allowWater = true) {
  if (world && world.isMine && world.mineTiles) {
    const pts = [
      [px - radius * 0.72, py - radius * 0.72],
      [px + radius * 0.72, py - radius * 0.72],
      [px - radius * 0.72, py + radius * 0.72],
      [px + radius * 0.72, py + radius * 0.72]
    ];
    for (const [cxp, cyp] of pts) {
      const gx = Math.floor(cxp / TILE_SIZE);
      const gy = Math.floor(cyp / TILE_SIZE);
      if (gy < 0 || gy >= world.heightTiles || gx < 0 || gx >= world.widthTiles) return true;
      if (world.mineTiles[gy][gx] !== 2 && world.mineTiles[gy][gx] !== 3) return true;
    }
  }
  if (!allowWater) {
    const checks = [
      [px - radius, py - radius], [px + radius, py - radius],
      [px - radius, py + radius], [px + radius, py + radius]
    ];
    for (const [cx, cy] of checks) {
      if (getTileAt(world, cx, cy) === 0) return true;
    }
  }
  const grid = getObjectGrid(world);
  const gx0 = Math.floor(px / TILE_SIZE);
  const gy0 = Math.floor(py / TILE_SIZE);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const bucket = grid.get(`${gx0 + dx},${gy0 + dy}`);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const obj = bucket[i];
        if (!obj.solid) continue;
        // Collision carre exacte (Circle vs AABB) pour les murs et portes -> glissement ultra fluide sans jamais bloquer !
        if (isWallOrClosedDoor(obj)) {
          const minX = obj.gx * TILE_SIZE;
          const minY = obj.gy * TILE_SIZE;
          const closestX = Math.max(minX, Math.min(px, minX + TILE_SIZE));
          const closestY = Math.max(minY, Math.min(py, minY + TILE_SIZE));
          const dx2 = px - closestX;
          const dy2 = py - closestY;
          if (dx2 * dx2 + dy2 * dy2 < radius * radius) return true;
        } else {
          const r = radius + obj.radius;
          const ox = px - obj.x;
          const oy = py - obj.y;
          if (ox * ox + oy * oy < r * r) return true;
        }
      }
    }
  }
  return false;
}

// ==================== PATHFINDING AVANCE (ZOMBIES & SQUELETTES) ====================
export function computeZombieFlowField(world, targetX, targetY, maxRadius = 22) {
  const tgx = Math.floor(targetX / TILE_SIZE);
  const tgy = Math.floor(targetY / TILE_SIZE);

  const grid = getObjectGrid(world);
  const blockedTiles = new Set();
  const lim = maxRadius + 2;
  for (let gy = tgy - lim; gy <= tgy + lim; gy++) {
    for (let gx = tgx - lim; gx <= tgx + lim; gx++) {
      const k = `${gx},${gy}`;
      const bucket = grid.get(k);
      if (bucket && bucket.some(o => o.solid)) blockedTiles.add(k);
    }
  }

  const distMap = new Map();
  const startKey = `${tgx},${tgy}`;
  distMap.set(startKey, 0);
  const open = [[tgx, tgy, 0]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

  // Dijkstra pondere : la terre coute 1, l'eau peu profonde 4.5, l'eau profonde 6.5
  // => Contournement par la terre prioritaire, MAIS poursuite garantie dans l'eau et l'eau profonde si besoin !
  let steps = 0;
  while (open.length > 0 && steps < 3200) {
    steps++;
    let bestIdx = 0;
    let bestD = open[0][2];
    for (let i = 1; i < open.length; i++) {
      if (open[i][2] < bestD) { bestD = open[i][2]; bestIdx = i; }
    }
    const [cx, cy, d] = open.splice(bestIdx, 1)[0];
    const cKey = `${cx},${cy}`;
    if (d > (distMap.get(cKey) ?? Infinity)) continue;
    if (Math.abs(cx - tgx) > maxRadius || Math.abs(cy - tgy) > maxRadius) continue;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx; const ny = cy + dy;
      if (Math.abs(nx - tgx) > maxRadius || Math.abs(ny - tgy) > maxRadius) continue;
      const nKey = `${nx},${ny}`;
      if (blockedTiles.has(nKey)) continue;
      if (dx !== 0 && dy !== 0) {
        if (blockedTiles.has(`${nx},${cy}`) || blockedTiles.has(`${cx},${ny}`)) continue;
      }
      const wDepth = getWaterDepthAtGrid(world, nx, ny);
      const baseCost = (dx !== 0 && dy !== 0) ? 1.414 : 1;
      const tilePenalty = wDepth === 2 ? 5.5 : (wDepth === 1 ? 3.5 : 0);
      const nd = d + baseCost + tilePenalty;
      const prev = distMap.get(nKey);
      if (prev === undefined || nd < prev) {
        distMap.set(nKey, nd);
        open.push([nx, ny, nd]);
      }
    }
  }
  return { distMap, blockedTiles };
}

export function getFlowDirection(world, flowField, mobX, mobY, targetX, targetY) {
  if (!flowField) return { reachable: true, angle: Math.atan2(targetY - mobY, targetX - mobX) };

  const mgx = Math.floor(mobX / TILE_SIZE);
  const mgy = Math.floor(mobY / TILE_SIZE);
  const tgx = Math.floor(targetX / TILE_SIZE);
  const tgy = Math.floor(targetY / TILE_SIZE);
  if (mgx === tgx && mgy === tgy) return { reachable: true, angle: Math.atan2(targetY - mobY, targetX - mobX) };

  const { distMap, blockedTiles } = flowField;
  let bestDist = Infinity; let bestX = null; let bestY = null;

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dx, dy] of dirs) {
    const nx = mgx + dx; const ny = mgy + dy;
    const d = distMap.get(`${nx},${ny}`);
    if (d === undefined) continue;
    if (dx !== 0 && dy !== 0) {
      if (blockedTiles.has(`${nx},${mgy}`) || blockedTiles.has(`${mgx},${ny}`)) continue;
    }
    if (d < bestDist) {
      bestDist = d;
      bestX = nx * TILE_SIZE + TILE_SIZE / 2;
      bestY = ny * TILE_SIZE + TILE_SIZE / 2;
    }
  }

  if (bestX !== null) return { reachable: true, angle: Math.atan2(bestY - mobY, bestX - mobX) };
  return { reachable: false, angle: Math.atan2(targetY - mobY, targetX - mobX) };
}

// Pathfinding A* / BFS dedie pour qu'un squelette contourne les murs et rejoigne le zombie cible sans jamais se bloquer
export function computePathToPoint(world, startX, startY, goalX, goalY, maxRadius = 22) {
  const sgx = Math.floor(startX / TILE_SIZE);
  const sgy = Math.floor(startY / TILE_SIZE);
  const ggx = Math.floor(goalX / TILE_SIZE);
  const ggy = Math.floor(goalY / TILE_SIZE);
  if (sgx === ggx && sgy === ggy) return [{ x: goalX, y: goalY }];

  const grid = getObjectGrid(world);
  const blockedTiles = new Set();
  const lim = maxRadius + 3;
  for (let gy = sgy - lim; gy <= sgy + lim; gy++) {
    for (let gx = sgx - lim; gx <= sgx + lim; gx++) {
      const k = `${gx},${gy}`;
      const bucket = grid.get(k);
      if (bucket && bucket.some(o => o.solid)) blockedTiles.add(k);
    }
  }

  const startKey = `${sgx},${sgy}`;
  const goalKey = `${ggx},${ggy}`;
  const open = [[sgx, sgy, 0]];
  const cameFrom = new Map();
  const gScore = new Map([[startKey, 0]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  let iterations = 0;

  while (open.length > 0 && iterations < 550) {
    iterations++;
    // Prend le noeud avec le meilleur f = g + h
    let bestIdx = 0;
    let bestF = Infinity;
    for (let i = 0; i < open.length; i++) {
      const [ox, oy, og] = open[i];
      const f = og + Math.hypot(ggx - ox, ggy - oy);
      if (f < bestF) { bestF = f; bestIdx = i; }
    }
    const [cx, cy, cg] = open.splice(bestIdx, 1)[0];
    const cKey = `${cx},${cy}`;
    if (cKey === goalKey) {
      const path = [];
      let cur = goalKey;
      while (cur && cur !== startKey) {
        const [px, py] = cur.split(',').map(Number);
        path.push({ x: px * TILE_SIZE + TILE_SIZE / 2, y: py * TILE_SIZE + TILE_SIZE / 2 });
        cur = cameFrom.get(cur);
      }
      path.reverse();
      return path;
    }

    if (cg > maxRadius) continue;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx; const ny = cy + dy;
      if (Math.abs(nx - sgx) > maxRadius || Math.abs(ny - sgy) > maxRadius) continue;
      const nKey = `${nx},${ny}`;
      if (blockedTiles.has(nKey) && nKey !== goalKey) continue;
      if (dx !== 0 && dy !== 0) {
        if (blockedTiles.has(`${nx},${cy}`) || blockedTiles.has(`${cx},${ny}`)) continue;
      }
      const wDepth = getWaterDepthAtGrid(world, nx, ny);
      const waterCost = wDepth === 2 ? 5.5 : (wDepth === 1 ? 3.5 : 0);
      const ng = cg + ((dx !== 0 && dy !== 0) ? 1.414 : 1) + waterCost;
      const prev = gScore.get(nKey);
      if (prev === undefined || ng < prev) {
        gScore.set(nKey, ng);
        cameFrom.set(nKey, cKey);
        open.push([nx, ny, ng]);
      }
    }
  }
  return null;
}

export function findSiegeTarget(world, mobX, mobY, playerX, playerY) {
  let bestDoor = null; let bestDoorScore = Infinity;
  let bestWall = null; let bestWallScore = Infinity;

  for (const obj of world.objects) {
    if (!isWallOrClosedDoor(obj)) continue;
    const distToPlayer = Math.hypot(obj.x - playerX, obj.y - playerY);
    if (distToPlayer > 360) continue;
    const distToMob = Math.hypot(obj.x - mobX, obj.y - mobY);
    const score = distToMob + distToPlayer * 0.45;
    if (obj.type === 'wood_door' || obj.type === 'stone_door') {
      if (score < bestDoorScore) { bestDoorScore = score; bestDoor = obj; }
    } else {
      if (score < bestWallScore) { bestWallScore = score; bestWall = obj; }
    }
  }
  return bestDoor || bestWall;
}

// Selectionne le zombie le plus proche (priorite a ceux qui ne sont pas deja en chasse)
export function findNearestZombieForRaid(world, skelX, skelY, maxDist = 560) {
  let bestIdle = null; let bestIdleDist = maxDist;
  let bestAny = null; let bestAnyDist = maxDist;
  for (const m of world.mobs) {
    if (m.mobType !== 'zombie' || m.spawnTimer > 0) continue;
    const d = Math.hypot(m.x - skelX, m.y - skelY);
    if (d >= maxDist) continue;
    if (m.aiState !== 'chase' && d < bestIdleDist) { bestIdleDist = d; bestIdle = m; }
    if (d < bestAnyDist) { bestAnyDist = d; bestAny = m; }
  }
  return bestIdle || bestAny;
}

export function spawnMobAroundPlayer(world, player) {
  for (let tries = 0; tries < 28; tries++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 260 + Math.random() * 340;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;

    const gx = Math.floor(x / TILE_SIZE);
    const gy = Math.floor(y / TILE_SIZE);
    const key = `${gx},${gy}`;
    if (world.roofs[key] || world.floors[key]) continue;
    if (getTileAtGrid(world, gx, gy) === 0) continue;

    // Eparpillement obligatoire : aucun mob ne spawn a moins de 230px d'un autre mob (fini les packs en armee)
    let tooClose = false;
    for (let m = 0; m < world.mobs.length; m++) {
      if (Math.hypot(world.mobs[m].x - x, world.mobs[m].y - y) < 230) { tooClose = true; break; }
    }
    if (tooClose) continue;

    if (!isBlocked(world, x, y, 16, false)) {
      const skelCount = world.mobs.filter(m => m.mobType === 'skeleton').length;
      const isSkeleton = skelCount < 4 && Math.random() < 0.22;
      world.mobs.push({
        id: nextObjId++,
        mobType: isSkeleton ? 'skeleton' : 'zombie',
        x, y,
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
        raidCommitted: false,
        raidPath: null,
        raidPathTimer: 0,
        loseAggroTimer: 0,
        stepDist: 0,
        hurtTimer: 0,
        stunTimer: 0,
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

// ==================== PATHFINDING CASE PAR CASE (REMISE EN QUESTION IA) ====================
export function computeChaseOrBreachPath(world, startX, startY, targetX, targetY, maxRadius = 18) {
  const direct = computePathToPoint(world, startX, startY, targetX, targetY, maxRadius);
  if (direct && direct.length > 0) return direct;

  const sgx = Math.floor(startX / TILE_SIZE);
  const sgy = Math.floor(startY / TILE_SIZE);
  const grid = getObjectGrid(world);
  let bestTarget = null;
  let bestScore = Infinity;

  for (let gy = sgy - maxRadius; gy <= sgy + maxRadius; gy++) {
    for (let gx = sgx - maxRadius; gx <= sgx + maxRadius; gx++) {
      const bucket = grid.get(`${gx},${gy}`);
      if (!bucket) continue;
      for (const obj of bucket) {
        if (!isWallOrClosedDoor(obj) || !obj.solid) continue;
        const isDoor = obj.type === 'wood_door' || obj.type === 'stone_door';
        const dPlayer = Math.hypot(obj.x - targetX, obj.y - targetY);
        const dMob = Math.hypot(obj.x - startX, obj.y - startY);
        const score = dPlayer + dMob * 0.45 - (isDoor ? 260 : 0);
        if (score < bestScore) {
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const adjX = (gx + dx) * TILE_SIZE + TILE_SIZE / 2;
            const adjY = (gy + dy) * TILE_SIZE + TILE_SIZE / 2;
            if (!isBlocked(world, adjX, adjY, 13, true)) {
              const pathToAdj = computePathToPoint(world, startX, startY, adjX, adjY, maxRadius);
              if (pathToAdj && pathToAdj.length > 0) {
                bestScore = score;
                bestTarget = pathToAdj;
                break;
              }
            }
          }
        }
      }
    }
  }
  return bestTarget;
}

export function computeFleePathTileByTile(world, startX, startY, avoidX, avoidY, maxRadius = 11) {
  const sgx = Math.floor(startX / TILE_SIZE);
  const sgy = Math.floor(startY / TILE_SIZE);
  const grid = getObjectGrid(world);
  const startKey = `${sgx},${sgy}`;
  const queue = [[sgx, sgy, 0]];
  const cameFrom = new Map();
  const visited = new Set([startKey]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

  let bestKey = startKey;
  let bestScore = Math.hypot(startX - avoidX, startY - avoidY);

  let qIdx = 0;
  while (qIdx < queue.length && qIdx < 320) {
    const [cx, cy, depth] = queue[qIdx++];
    if (depth >= maxRadius) continue;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const nKey = `${nx},${ny}`;
      if (visited.has(nKey)) continue;
      if (Math.abs(nx - sgx) > maxRadius || Math.abs(ny - sgy) > maxRadius) continue;

      if (getTileAtGrid(world, nx, ny) === 0) continue;
      const bucket = grid.get(nKey);
      if (bucket && bucket.some(o => o.solid)) continue;
      if (dx !== 0 && dy !== 0) {
        const b1 = grid.get(`${cx + dx},${cy}`);
        const b2 = grid.get(`${cx},${cy + dy}`);
        if ((b1 && b1.some(o => o.solid)) || (b2 && b2.some(o => o.solid))) continue;
      }

      visited.add(nKey);
      cameFrom.set(nKey, `${cx},${cy}`);
      queue.push([nx, ny, depth + 1]);

      const wx = nx * TILE_SIZE + TILE_SIZE / 2;
      const wy = ny * TILE_SIZE + TILE_SIZE / 2;
      const distFromPlayer = Math.hypot(wx - avoidX, wy - avoidY);
      if (distFromPlayer > bestScore) {
        bestScore = distFromPlayer;
        bestKey = nKey;
      }
    }
  }

  if (bestKey === startKey) return null;
  const path = [];
  let cur = bestKey;
  while (cur && cur !== startKey) {
    const [px, py] = cur.split(',').map(Number);
    path.push({ x: px * TILE_SIZE + TILE_SIZE / 2, y: py * TILE_SIZE + TILE_SIZE / 2 });
    cur = cameFrom.get(cur);
  }
  path.reverse();
  return path;
}

export function generateMineInstance(mineType = 'deep', seed = Date.now()) {
  const kind = ['tight', 'large', 'deep'].includes(mineType) ? mineType : 'deep';
  const widthTiles = kind === 'tight' ? 42 : (kind === 'large' ? 54 : 66);
  const heightTiles = kind === 'tight' ? 42 : (kind === 'large' ? 50 : 60);

  // Legende mineTiles: 0=bordure indestructible, 1=paroi cassable (+1 pierre), 2=sol grotte, 3=sol Temple de l'Oeil, 4=paroi fissuree (salle secrete), 5=filon enfoui dans mur, 6=porte scellee du Temple
  const tiles = [];
  for (let y = 0; y < heightTiles; y++) {
    const row = [];
    for (let x = 0; x < widthTiles; x++) {
      row.push((x <= 1 || y <= 1 || x >= widthTiles - 2 || y >= heightTiles - 2) ? 0 : 1);
    }
    tiles.push(row);
  }

  let rng = ((seed ^ (kind === 'deep' ? 0x51a7 : (kind === 'large' ? 0x2c93 : 0x77b1))) >>> 0) || 1337;
  const rand = () => { rng = (rng * 1664525 + 1013904223) >>> 0; return rng / 4294967296; };

  const exitPos = { gx: 4, gy: Math.floor(heightTiles / 2) };
  const carveTile = (x, y, val = 2) => {
    if (x >= 2 && x <= widthTiles - 3 && y >= 2 && y <= heightTiles - 3) tiles[y][x] = val;
  };
  const carveRoom = (rx, ry, rw, rh, val = 2) => {
    for (let yy = ry; yy < ry + rh; yy++) {
      for (let xx = rx; xx < rx + rw; xx++) carveTile(xx, yy, val);
    }
  };

  carveRoom(exitPos.gx - 1, exitPos.gy - 1, 4, 4, 2);

  const branchCount = kind === 'tight' ? 4 : (kind === 'large' ? 6 : 8);
  const stepsPerBranch = kind === 'tight' ? 58 : (kind === 'large' ? 75 : 95);
  const rooms = [];
  let deepestX = exitPos.gx, deepestY = exitPos.gy;

  for (let b = 0; b < branchCount; b++) {
    let cx = b === 0 ? exitPos.gx + 2 : (rooms.length > 0 ? rooms[Math.floor(rand() * rooms.length)].x : exitPos.gx + 3);
    let cy = b === 0 ? exitPos.gy : (rooms.length > 0 ? rooms[Math.floor(rand() * rooms.length)].y : exitPos.gy);
    let dir = b === 0 ? 1 : Math.floor(rand() * 4);

    for (let s = 0; s < stepsPerBranch; s++) {
      if (rand() < 0.34) {
        if (b === 0 && rand() < 0.52) dir = 1;
        else dir = Math.floor(rand() * 4);
      }
      const dx = dir === 1 ? 1 : (dir === 3 ? -1 : 0);
      const dy = dir === 0 ? 1 : (dir === 2 ? -1 : 0);
      cx = Math.max(3, Math.min(widthTiles - 13, cx + dx));
      cy = Math.max(3, Math.min(heightTiles - 5, cy + dy));

      const cw = kind === 'tight'
        ? (rand() < 0.72 ? 1 : 2)
        : (kind === 'deep' ? (rand() < 0.45 ? 1 : 3) : (rand() < 0.35 ? 2 : 3));
      for (let oy = 0; oy < cw; oy++) {
        for (let ox = 0; ox < cw; ox++) carveTile(cx + ox, cy + oy, 2);
      }

      if (cx > deepestX) { deepestX = cx; deepestY = cy; }

      const roomChance = kind === 'tight' ? 0.055 : (kind === 'large' ? 0.11 : 0.095);
      if (rand() < roomChance) {
        const rw = kind === 'tight' ? 3 : (4 + Math.floor(rand() * 3));
        const rh = kind === 'tight' ? 3 : (4 + Math.floor(rand() * 3));
        carveRoom(cx - 1, cy - 1, rw, rh, 2);
        rooms.push({ x: cx, y: cy, w: rw, h: rh });
      }
    }
  }

  const objects = [];
  const mobs = [];
  let templePos = null;
  let templeDoorTiles = [];
  let bossRoomX = widthTiles - 12;
  let bossRoomY = Math.max(6, Math.min(heightTiles - 14, deepestY - 4));

  if (kind === 'deep') {
    let tx = deepestX, ty = deepestY;
    const doorX = bossRoomX - 1;
    const doorY = bossRoomY + 4;
    while (tx < doorX - 1) { tx++; carveTile(tx, ty, 2); carveTile(tx, ty + 1, 2); }
    while (ty !== doorY) { ty += ty < doorY ? 1 : -1; carveTile(tx, ty, 2); carveTile(tx - 1, ty, 2); }
    for (let yy = bossRoomY - 1; yy <= bossRoomY + 9; yy++) {
      for (let xx = bossRoomX - 1; xx <= bossRoomX + 9; xx++) {
        if (xx >= 2 && xx <= widthTiles - 3 && yy >= 2 && yy <= heightTiles - 3) tiles[yy][xx] = 0;
      }
    }
    carveRoom(bossRoomX, bossRoomY, 9, 9, 3);
    tiles[doorY][doorX] = 3;
    tiles[doorY + 1][doorX] = 3;
    carveTile(doorX - 1, doorY, 2);
    carveTile(doorX - 1, doorY + 1, 2);
    templeDoorTiles = [[doorX, doorY], [doorX, doorY + 1]];
    templePos = { gx: bossRoomX + 4, gy: bossRoomY + 4 };

    mobs.push({
      id: nextObjId++, mobType: 'eyeman', isEyeman: true, dormant: true,
      x: (bossRoomX + 4) * TILE_SIZE + 24, y: (bossRoomY + 4) * TILE_SIZE + 24,
      hp: 210, maxHp: 210, radius: 16, speed: 152, wanderSpeed: 55, dmg: 26,
      aiState: 'wander', state: 'dormant', angle: Math.PI,
      wanderAngle: Math.PI, wanderTimer: 2, loseAggroTimer: 0,
      hitCooldown: 0, shootCooldown: 0, tpCooldown: 0,
      hurtTimer: 0, stunTimer: 0, burnTimer: 0, burnTickTimer: 0,
      spawnTimer: 0, spawnDuration: 0.6
    });
  }

  const makeMineChest = (gx, gy, isSecret = false) => {
    const ch = makeObject('chest', gx, gy, 0);
    ch.naturalStructure = true;
    const pool = isSecret
      ? [['iron_ingot', 2 + Math.floor(rand() * 3)], ['iron_ore', 3 + Math.floor(rand() * 4)], ['coal', 5 + Math.floor(rand() * 6)], ['bone_torch', 3], ['egg_cooked', 2], ['bread', 3]]
      : [['coal', 3 + Math.floor(rand() * 5)], ['iron_ore', 1 + Math.floor(rand() * 3)], ['torch', 3 + Math.floor(rand() * 4)], ['arrow', 8 + Math.floor(rand() * 10)], ['bread', 2], ['flint', 4]];
    let slotIdx = 0;
    const count = isSecret ? 4 : 3;
    for (let k = 0; k < count; k++) {
      const pick = pool[Math.floor(rand() * pool.length)];
      ch.items[slotIdx++] = { id: pick[0], count: pick[1] };
    }
    return ch;
  };

  // Mecanique 1 : Salles secretes cachees derriere des parois fissurees (mt === 4)
  const secretCount = kind === 'tight' ? 2 : (kind === 'large' ? 3 : 4);
  let placedSecrets = 0;
  for (let tries = 0; tries < 90 && placedSecrets < secretCount; tries++) {
    const sx = 5 + Math.floor(rand() * (widthTiles - 16));
    const sy = 5 + Math.floor(rand() * (heightTiles - 10));
    if (tiles[sy][sx] !== 2) continue;
    if (Math.hypot(sx - exitPos.gx, sy - exitPos.gy) < 8) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const wx = sx + dx, wy = sy + dy;
      const rx = sx + dx * 2, ry = sy + dy * 2;
      if (rx < 4 || rx > widthTiles - 14 || ry < 4 || ry > heightTiles - 6) continue;
      if (tiles[wy][wx] !== 1) continue;
      let allRock = true;
      for (let oy = -1; oy <= 1 && allRock; oy++) {
        for (let ox = -1; ox <= 1 && allRock; ox++) {
          if (tiles[ry + oy][rx + ox] !== 1) allRock = false;
        }
      }
      if (allRock) {
        tiles[wy][wx] = 4;
        carveRoom(rx - 1, ry - 1, 3, 3, 2);
        objects.push(makeMineChest(rx, ry, true));
        placedSecrets++;
        break;
      }
    }
  }

  // Mecanique 2 : Filons enfouis dans certaines parois rocheuses cassables (mt === 5)
  for (let y = 2; y < heightTiles - 2; y++) {
    for (let x = 2; x < widthTiles - 2; x++) {
      if (tiles[y][x] !== 1) continue;
      const touchesFloor = tiles[y - 1][x] === 2 || tiles[y + 1][x] === 2 || tiles[y][x - 1] === 2 || tiles[y][x + 1] === 2;
      if (touchesFloor && rand() < 0.032) tiles[y][x] = 5;
    }
  }

  const chestTarget = kind === 'large' ? 5 : (kind === 'deep' ? 2 : 1);
  let placedChests = 0;
  for (const rm of rooms) {
    if (placedChests >= chestTarget) break;
    if (Math.hypot(rm.x - exitPos.gx, rm.y - exitPos.gy) < 7) continue;
    if (tiles[rm.y][rm.x] === 2 && !objects.some(o => o.gx === rm.x && o.gy === rm.y)) {
      objects.push(makeMineChest(rm.x, rm.y, false));
      placedChests++;
    }
  }

  const maxMobs = kind === 'tight' ? 22 : (kind === 'large' ? 24 : 34);
  const mobChance = kind === 'tight' ? 0.068 : (kind === 'large' ? 0.048 : 0.056);
  const hpMult = kind === 'deep' ? 1.35 : (kind === 'tight' ? 1.15 : 1.0);
  const dmgBonus = kind === 'deep' ? 5 : (kind === 'tight' ? 2 : 0);

  for (let y = 2; y < heightTiles - 2; y++) {
    for (let x = 2; x < widthTiles - 2; x++) {
      if (tiles[y][x] !== 2) continue;
      if (Math.hypot(x - exitPos.gx, y - exitPos.gy) < 4.5) continue;
      if (objects.some(o => o.gx === x && o.gy === y)) continue;

      const roll = rand();
      if (roll < 0.011) {
        objects.push({ id: nextObjId++, type: 'iron_ore_rock', gx: x, gy: y, x: x * TILE_SIZE + 24, y: y * TILE_SIZE + 24, hp: 110, maxHp: 110, radius: 18, solid: true, drop: 'iron_ore', dropAmount: 2 });
      } else if (roll < 0.025) {
        objects.push({ id: nextObjId++, type: 'coal_rock', gx: x, gy: y, x: x * TILE_SIZE + 24, y: y * TILE_SIZE + 24, hp: 90, maxHp: 90, radius: 17, solid: true, drop: 'coal', dropAmount: 2 });
      } else if (roll < 0.025 + mobChance && mobs.length < maxMobs) {
        const mobKind = rand() < 0.52 ? 'zombie' : 'skeleton';
        const baseHp = mobKind === 'zombie' ? 75 : 60;
        const maxHp = Math.round(baseHp * hpMult);
        mobs.push({
          id: nextObjId++, mobType: mobKind, x: x * TILE_SIZE + 24, y: y * TILE_SIZE + 24,
          hp: maxHp, maxHp, radius: 15,
          speed: mobKind === 'zombie' ? 76 : 84, wanderSpeed: 38,
          dmg: (mobKind === 'zombie' ? 15 : 16) + dmgBonus,
          aiState: 'wander', state: 'patrol', angle: rand() * Math.PI * 2,
          wanderAngle: rand() * Math.PI * 2, wanderTimer: 1 + rand() * 2, loseAggroTimer: 0,
          hitCooldown: 0, shootCooldown: 0.4 + rand() * 0.8,
          hurtTimer: 0, stunTimer: 0, burnTimer: 0, burnTickTimer: 0,
          spawnTimer: 0, spawnDuration: 0.5
        });
      }
    }
  }

  return {
    id: 'mine_' + seed, isMine: true, kind, profileName: kind === 'deep' ? 'Mine Profonde' : (kind === 'large' ? 'Mine Standard' : 'Mine Etroite'),
    widthTiles, heightTiles, mineTiles: tiles, mineWallHp: {}, exitPos, templePos, templeDoorTiles, templeDoorSealed: false,
    chunks: {}, floors: {}, roofs: {}, holes: {}, treasures: [], waypoints: [],
    saplings: [], droppedItems: [], tilledPlots: {}, mineEntrances: [], thrownSpears: [],
    objects, mobs, animals: [], corpses: [], projectiles: [], footprints: [],
    particles: [], slashes: [], floatingTexts: [],
    spawnX: exitPos.gx * TILE_SIZE + 24, spawnY: exitPos.gy * TILE_SIZE + 24
  };
}
