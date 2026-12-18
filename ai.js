import { getWaterSpeedMultiplier, isBlocked , computeChaseOrBreachPath, computeFleePathTileByTile } from './world.js';
import { playSfx } from './audio.js';
import { state, addParticles, addFloatingText } from './state.js';
import { discoverCodexEntry, unlockAchievement } from './codex.js';
import { unsealTempleDoor } from './v013_eyeman.js';
import { addItem } from './inventory.js';

export function alertHerd(herdId) {
  for (const other of state.world.animals) {
    if (other.herdId !== herdId || other.stunTimer > 0) continue;
    other.state = 'flee';
  }
}

export function handleAnimalDeath(animal, idx) {
  state.world.animals.splice(idx, 1);
  state.screenShake = Math.max(state.screenShake, 0.38);
  playSfx('animal');
  const codexId = animal.animalType === 'sheep' ? 'entity_sheep'
    : animal.animalType === 'pig' ? 'entity_pig'
    : animal.animalType === 'chicken' ? 'entity_chicken' : 'entity_cow';
  discoverCodexEntry(codexId);
  if (animal.animalType === 'sheep') unlockAchievement('hunt_sheep');
  else if (animal.animalType === 'cow') unlockAchievement('hunt_cow');
  if (animal.animalType === 'chicken') {
    addParticles(animal.x, animal.y, '#f8fafc', 12);
    addItem('chicken_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Viande de Poulet Cru', '#fab1a0');
    if (Math.random() < 0.40) { addItem('feather', 1); addFloatingText(animal.x, animal.y - 38, '+1 Plume', '#f8fafc'); }
    if (Math.random() < 0.05) { addItem('egg_raw', 1); addFloatingText(animal.x, animal.y - 54, '+1 Oeuf', '#fde68a'); }
  } else if (animal.animalType === 'sheep') {
    addParticles(animal.x, animal.y, '#f2ede4', 12);
    addItem('mutton_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Mouton Cru', '#fab1a0');
    if (Math.random() < 0.50) { addItem('wool', 1); addFloatingText(animal.x, animal.y - 38, '+1 Laine', '#ffffff'); }
  } else if (animal.animalType === 'pig') {
    addParticles(animal.x, animal.y, '#f0a6b4', 12);
    addItem('pork_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Cotelette Crue', '#ffb3c1');
  } else {
    addParticles(animal.x, animal.y, '#8f4d24', 12);
    addItem('beef_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Boeuf Cru', '#fab1a0');
    if (Math.random() < 0.50) { addItem('leather', 1); addFloatingText(animal.x, animal.y - 38, '+1 Cuir', '#d9965b'); }
    if (Math.random() < 0.30) { addItem('bone', 1); addFloatingText(animal.x, animal.y - 54, '+1 Os', '#f2ece1'); }
  }
}

export function handleMobDeath(mob, idx) {
  state.world.mobs.splice(idx, 1);
  state.screenShake = Math.max(state.screenShake, 0.55);
  discoverCodexEntry(mob.mobType === 'eyeman' ? 'entity_eyeman' : (mob.mobType === 'skeleton' ? 'entity_skeleton' : 'entity_zombie'));
  if (mob.mobType === 'eyeman' || mob.isEyeman) {
    unlockAchievement('slay_eyeman');
    state.eyemanDeathAnimTimer = 1.6;
    addParticles(mob.x, mob.y, '#38bdf8', 22, true);
    addParticles(mob.x, mob.y, '#312e81', 14, true);
    addItem('eyeman_eye', 1);
    addFloatingText(mob.x, mob.y - 28, "+1 Oeil d'Eyeman", '#7dd3fc');
    unsealTempleDoor(state.world);
    if (!state.eyemenUnleashed) {
      state.eyemenUnleashed = true;
      addFloatingText(state.player.x, state.player.y - 44, "LES EYEMEN ONT ETE DELIVRES DANS L'OVERWORLD !", '#38bdf8');
    }
    return;
  }
  unlockAchievement(mob.mobType === 'skeleton' ? 'slay_skeleton' : 'slay_zombie');
  if (mob.mobType === 'skeleton') {
    playSfx('bone');
    addParticles(mob.x, mob.y, '#e8e0d0', 14);
    const boneCount = Math.random() < 0.40 ? 2 : 1;
    addItem('bone', boneCount);
    addFloatingText(mob.x, mob.y - 24, `+${boneCount} Os`, '#f2ece1');
    if (Math.random() < 0.05) { addItem('bow', 1); addFloatingText(mob.x, mob.y - 42, '+1 Arc !', '#ffd166'); }
    if (Math.random() < 0.05) { addItem('arrow', 4); addFloatingText(mob.x, mob.y - 56, '+4 Fleches !', '#ffd166'); }
  } else {
    addParticles(mob.x, mob.y, '#35542d', 12);
    if (Math.random() < 0.25) { addItem('bone', 1); addFloatingText(mob.x, mob.y - 24, '+1 Os', '#f2ece1'); }
  }
}

export function moveMobSmart(mob, moveAngle, step) {
  step *= getWaterSpeedMultiplier(state.world, mob.x, mob.y);
  const nx = mob.x + Math.cos(moveAngle) * step;
  const ny = mob.y + Math.sin(moveAngle) * step;
  let moved = false;
  if (!isBlocked(state.world, nx, mob.y, mob.radius)) { mob.x = nx; moved = true; }
  if (!isBlocked(state.world, mob.x, ny, mob.radius)) { mob.y = ny; moved = true; }
  if (!moved) {
    for (const offset of [0.65, -0.65, 1.25, -1.25]) {
      const alt = moveAngle + offset;
      const ax = mob.x + Math.cos(alt) * step;
      const ay = mob.y + Math.sin(alt) * step;
      if (!isBlocked(state.world, ax, ay, mob.radius)) { mob.x = ax; mob.y = ay; mob.angle = alt; return; }
    }
  }
}

export function moveAnimalFlee(animal, desiredAngle, step) {
  const lookNear = Math.max(step * 3.5, 20);
  const lookFar = Math.max(step * 8.0, 52);
  const awayX = Math.cos(desiredAngle);
  const awayY = Math.sin(desiredAngle);
  const prevX = Math.cos(animal.angle || desiredAngle);
  const prevY = Math.sin(animal.angle || desiredAngle);

  let bestLandAng = null;
  let bestLandScore = -Infinity;

  // 1. Evalue 16 directions sur 360 degres en TERRE FERME UNIQUEMENT
  const numDirs = 16;
  for (let i = 0; i < numDirs; i++) {
    const cand = (i / numDirs) * Math.PI * 2;
    const cx = Math.cos(cand);
    const cy = Math.sin(cand);
    const nx = animal.x + cx * step;
    const ny = animal.y + cy * step;
    if (isBlocked(state.world, nx, ny, animal.radius, false)) continue;
    if (isBlocked(state.world, animal.x + cx * lookNear, animal.y + cy * lookNear, animal.radius, false)) continue;

    // Bonus si la voie reste degagee et seche plus loin devant
    const farClear = !isBlocked(state.world, animal.x + cx * lookFar, animal.y + cy * lookFar, animal.radius, false);
    const alignAway = cx * awayX + cy * awayY;       // +1 = directement loin du joueur, -1 = vers le joueur
    const alignPrev = cx * prevX + cy * prevY;       // evite les zigzags nerveux le long d'une rive
    const score = alignAway * 2.2 + alignPrev * 0.55 + (farClear ? 0.9 : -0.4);

    if (score > bestLandScore) {
      bestLandScore = score;
      bestLandAng = cand;
    }
  }

  const bestAlignAway = bestLandAng !== null ? (Math.cos(bestLandAng) * awayX + Math.sin(bestLandAng) * awayY) : -1;
  if (bestLandAng !== null && bestAlignAway > 0.12) {
    animal.x += Math.cos(bestLandAng) * step;
    animal.y += Math.sin(bestLandAng) * step;
    animal.angle = bestLandAng;
    return;
  }

  // 2. Impasse entre toi et l'eau : l'animal bascule franchement dans l'eau (meme profonde) pour s'enfuir sans glitcher
  const offsets = [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2];
  for (const off of offsets) {
    const cand = desiredAngle + off;
    const nx = animal.x + Math.cos(cand) * step;
    const ny = animal.y + Math.sin(cand) * step;
    if (!isBlocked(state.world, nx, ny, animal.radius, true)) {
      animal.x = nx;
      animal.y = ny;
      animal.angle = cand;
      return;
    }
  }
}

// ==================== NOUVEL ETAT IA : REMISE EN QUESTION AVEC PATHFINDING CASE PAR CASE ====================
export function tickEntityRethink(entity, dt, mode = 'chase', targetX = 0, targetY = 0, isTryingToMove = true) {
  if (!isTryingToMove) {
    entity._rethinkTimer = 0;
    entity._rethinkX = entity.x;
    entity._rethinkY = entity.y;
    entity.rethinkPath = null;
    return null;
  }

  if (entity.rethinkPath && entity.rethinkPath.length > 0) {
    entity.rethinkPathTimer = (entity.rethinkPathTimer || 0) - dt;
    while (entity.rethinkPath.length > 0 && Math.hypot(entity.rethinkPath[0].x - entity.x, entity.rethinkPath[0].y - entity.y) < 18) {
      entity.rethinkPath.shift();
    }
    if (entity.rethinkPath.length > 0 && entity.rethinkPathTimer > 0) {
      return entity.rethinkPath[0];
    }
    entity.rethinkPath = null;
  }

  if (entity._rethinkX === undefined) {
    entity._rethinkX = entity.x;
    entity._rethinkY = entity.y;
    entity._rethinkTimer = 0;
  }

  entity._rethinkTimer = (entity._rethinkTimer || 0) + dt;
  const checkInterval = mode === 'flee' ? 0.55 : 0.85;
  if (entity._rethinkTimer >= checkInterval) {
    const moved = Math.hypot(entity.x - entity._rethinkX, entity.y - entity._rethinkY);
    entity._rethinkX = entity.x;
    entity._rethinkY = entity.y;
    entity._rethinkTimer = 0;

    if (moved < 14 || mode === 'flee') {
      let path = null;
      if (mode === 'flee') {
        path = computeFleePathTileByTile(state.world, entity.x, entity.y, targetX, targetY, 11);
      } else if (mode === 'chase') {
        path = computeChaseOrBreachPath(state.world, entity.x, entity.y, targetX, targetY, 18);
      }
      if (path && path.length > 0) {
        entity.rethinkPath = path;
        entity.rethinkPathTimer = mode === 'flee' ? 1.4 : 2.6;
        return path[0];
      }
    }
  }
  return null;
}
