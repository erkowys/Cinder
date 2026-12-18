import { TILE_SIZE, ITEMS, PLAYER_STRUCTURES } from './data.js';
import {
  makeObject, getTileAtGrid, isBlocked, isNearWater, markObjectGridDirty,
  findNearestInteractable, findBedAtPoint, hasWallBetween
} from './world.js';
import { playSfx } from './audio.js';
import { drawItemSprite } from './sprites.js';
import { findNearestOpenHole, tryShovelDig, tryShovelRefill, tryCollectHoleLootAt } from './holes.js';
import { tryInteractMinePortal } from './v013_mines.js';
import { wakeEyemanAndSealTemple } from './v013_eyeman.js';
import { openTreasureMapModal, closeTreasureMapModal } from './treasure.js';
import {
  dom, state, mouse, screenToWorld, addFloatingText, addParticles, spawnArrow, closeAllModals
} from './state.js';
import { discoverCodexEntry, unlockAchievement, checkShelterAchievement, openBestiaryModal } from './codex.js';
import { saveCurrentSurvival } from './saves.js';
import { countItem, addItem, consumeItem, damageHeldTool, spawnDroppedItemAt } from './inventory.js';
import { openInventory, refreshInventoryUI } from './crafting.js';
import { openFurnaceModal, openSmelterModal, openPurifierModal, openChestModal, openCorpseModal, openBucketTransferModal, openBookModal } from './stations.js';
import { alertHerd, handleAnimalDeath, handleMobDeath } from './ai.js';

export function getRepairCostsForStructure(type, fortified) {
  if (fortified) return [{ id: 'wood', need: 1 }, { id: 'stone', need: 1 }];
  const isStone = type.startsWith('stone') || type === 'combiner' || type === 'furnace';
  return [{ id: isStone ? 'stone' : 'wood', need: 1 }];
}

export function findHammerActionAtPoint(wx, wy, maxRange = 145) {
  if (Math.hypot(wx - state.player.x, wy - state.player.y) > maxRange) return null;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  // 1. Reparation prioritaire sur tout objet joueur endommage (jamais les structures naturelles)
  for (const obj of state.world.objects) {
    if (!PLAYER_STRUCTURES.has(obj.type) || obj.naturalStructure || obj.isTreasure || obj.gx !== gx || obj.gy !== gy) continue;
    if (obj.hp < obj.maxHp) {
      return {
        kind: 'repair',
        targetKind: 'object',
        target: obj,
        x: obj.x,
        y: obj.y,
        costs: getRepairCostsForStructure(obj.type, obj.fortified)
      };
    }
  }

  // 2. Reparation sur toit joueur endommage (jamais toit naturel)
  const rf = state.world.roofs[key];
  if (rf && typeof rf === 'object' && !rf.naturalStructure && rf.hp < rf.maxHp) {
    return {
      kind: 'repair',
      targetKind: 'roof',
      target: rf,
      x: cx,
      y: cy,
      costs: getRepairCostsForStructure(rf.type, false)
    };
  }

  // 3. Reparation sur sol joueur endommage (jamais sol naturel)
  const fl = state.world.floors[key];
  if (fl && typeof fl === 'object' && !fl.naturalStructure && fl.hp < fl.maxHp) {
    return {
      kind: 'repair',
      targetKind: 'floor',
      target: fl,
      x: cx,
      y: cy,
      costs: getRepairCostsForStructure(fl.type, false)
    };
  }

  // 4. Fortification uniquement sur Murs en Pierre et Portes en Pierre construits par le joueur
  for (const obj of state.world.objects) {
    if ((obj.type === 'stone_wall' || obj.type === 'stone_door') && !obj.naturalStructure && !obj.fortified && obj.gx === gx && obj.gy === gy) {
      return {
        kind: 'fortify',
        targetKind: 'object',
        target: obj,
        x: obj.x,
        y: obj.y,
        costs: [{ id: 'wood', need: 3 }]
      };
    }
  }
  return null;
}

export function tryHammerAction(wx, wy) {
  const action = findHammerActionAtPoint(wx, wy, 145);
  if (!action) return false;

  const canPay = action.costs.every(c => countItem(c.id) >= c.need);
  if (!canPay) {
    playSfx('denied');
    return true;
  }

  for (const c of action.costs) consumeItem(c.id, c.need);

  if (action.kind === 'repair') {
    action.target.hp = action.target.maxHp;
    if (action.targetKind === 'object') action.target.shakeTimer = 0.16;
    state.player.swingTimer = 0.18;
    state.screenShake = Math.max(state.screenShake, 0.22);
    playSfx('hammer');
    addParticles(action.x, action.y, '#72e69b', 10);
    addFloatingText(action.x, action.y - 24, 'Repare !', '#72e69b');
    damageHeldTool(1);
    saveCurrentSurvival();
    return true;
  }

  const target = action.target;
  const bonusHp = target.type === 'stone_wall' ? 110 : 95;
  target.fortified = true;
  target.maxHp += bonusHp;
  target.hp += bonusHp;
  target.shakeTimer = 0.2;
  state.player.swingTimer = 0.18;
  state.screenShake = Math.max(state.screenShake, 0.3);
  playSfx('hammer');
  addParticles(target.x, target.y, '#8b5a2b', 12);
  addFloatingText(target.x, target.y - 24, `Fortifie ! (+${bonusHp} PV)`, '#72e69b');
  unlockAchievement('fortify_wall');
  damageHeldTool(1);
  saveCurrentSurvival();
  return true;
}

export function findStructureHpAtPoint(wx, wy, maxRange = 145) {
  if (Math.hypot(wx - state.player.x, wy - state.player.y) > maxRange) return null;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;

  for (const obj of state.world.objects) {
    if (PLAYER_STRUCTURES.has(obj.type) && obj.gx === gx && obj.gy === gy) {
      return { hp: Math.ceil(obj.hp), maxHp: Math.ceil(obj.maxHp) };
    }
  }
  const rf = state.world.roofs[key];
  if (rf && typeof rf === 'object' && rf.maxHp) return { hp: Math.ceil(rf.hp), maxHp: Math.ceil(rf.maxHp) };
  const fl = state.world.floors[key];
  if (fl && typeof fl === 'object' && fl.maxHp) return { hp: Math.ceil(fl.hp), maxHp: Math.ceil(fl.maxHp) };
  return null;
}

export function renderCostPrompt(costs, hpInfo = null) {
  const hpKey = hpInfo ? `${hpInfo.hp}/${hpInfo.maxHp}` : '';
  const costKey = (costs || []).map(c => `${c.id}:${countItem(c.id)}/${c.need}`).join('|');
  const key = `${hpKey}#${costKey}`;
  if (key === state.lastCostPromptKey && !dom.costPrompt.classList.contains('hidden')) return;
  state.lastCostPromptKey = key;
  dom.costPrompt.innerHTML = '';

  if (hpInfo) {
    const pct = Math.max(0, Math.min(100, (hpInfo.hp / Math.max(1, hpInfo.maxHp)) * 100));
    const col = pct > 60 ? '#5ee886' : pct > 30 ? '#ffd166' : '#ff5e57';
    const hpWrap = document.createElement('span');
    hpWrap.className = 'cost-hp-wrap' + (!costs || costs.length === 0 ? ' solo' : '');
    hpWrap.innerHTML = `
      <span class="cost-hp-text">${hpInfo.hp} / ${hpInfo.maxHp} PV</span>
      <span class="cost-hp-bar-bg"><span class="cost-hp-bar-fill" style="width:${pct}%;background:${col};display:block;"></span></span>
    `;
    dom.costPrompt.appendChild(hpWrap);
  }

  for (const c of (costs || [])) {
    const have = countItem(c.id);
    const ok = have >= c.need;
    const itemWrap = document.createElement('span');
    itemWrap.className = 'cost-badge-item ' + (ok ? 'ok' : 'miss');

    const txt = document.createElement('span');
    txt.textContent = `${have}/${c.need}`;
    itemWrap.appendChild(txt);

    const icon = document.createElement('canvas');
    icon.width = 24;
    icon.height = 24;
    drawItemSprite(icon.getContext('2d'), c.id, 24);
    itemWrap.appendChild(icon);

    dom.costPrompt.appendChild(itemWrap);
  }
  dom.costPrompt.classList.remove('hidden');
}

export function hideCostPrompt() {
  if (!dom.costPrompt.classList.contains('hidden')) {
    dom.costPrompt.classList.add('hidden');
    state.lastCostPromptKey = '';
  }
}

export function performAttack() {
  if (state.isDead || state.paused || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.player.attackCooldown > 0) return;

  const held = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
  const cd = (held && held.cooldown) ? held.cooldown : 0.28;

  if (held && held.toolType === 'bow') {
    state.player.attackCooldown = cd;
    if (countItem('arrow') <= 0) {
      playSfx('denied');
      addFloatingText(state.player.x, state.player.y - 24, 'Plus de fleches', '#ff7675', true);
      return;
    }
    consumeItem('arrow', 1);
    state.player.swingTimer = 0.12;
    spawnArrow('player', state.player.x, state.player.y, state.player.angle, held.power, 480);
    damageHeldTool(1);
    playSfx('bow');
    return;
  }

  if (held && held.toolType === 'hammer') {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryHammerAction(wm.x, wm.y)) {
      state.player.attackCooldown = cd;
      return;
    }
  }

  if (held && held.toolType === 'shovel') {
    const wm = screenToWorld(mouse.x, mouse.y);
    const hasSandPileAtMouse = state.world.objects.some(o => o.type === 'sand_pile' && Math.hypot(o.x - wm.x, o.y - wm.y) < 34);
    if (!hasSandPileAtMouse && tryShovelDig(wm.x, wm.y, held)) {
      state.player.attackCooldown = cd;
      state.player.swingTimer = Math.min(0.18, cd * 0.85);
      return;
    }
  }

  state.player.attackCooldown = cd;
  state.player.swingTimer = Math.min(0.18, cd * 0.85);

  const isDagger = held && held.toolType === 'dagger';
  const isClub = held && held.toolType === 'club';
  const isSpear = held && held.weaponKind === 'spear';
  const isBucket = held && (held.id === 'bucket_empty' || held.id === 'bucket_water' || held.id === 'milk_bucket');
  const isTorch = !isSpear && held && (held.id === 'torch' || held.id === 'bone_torch');
  if (isSpear && state.player.armor) {
    state.player.armor.offhand = null;
  }
  const slashColor = isTorch ? 'rgba(255, 145, 45, 0.85)' : ((held && held.slashColor) ? held.slashColor : 'rgba(255, 255, 255, 0.55)');

  state.world.slashes.push({
    x: state.player.x, y: state.player.y, angle: state.player.angle, color: slashColor,
    radius: isDagger ? 22 : 27, width: isDagger ? 4 : 6,
    life: isDagger ? 0.09 : 0.14, maxLife: isDagger ? 0.09 : 0.14
  });

  const reach = isSpear ? (held.range || 68) : (isDagger ? 31 : 36);
  const hitX = state.player.x + Math.cos(state.player.angle) * reach;
  const hitY = state.player.y + Math.sin(state.player.angle) * reach;

  // 1. Monstres
  for (let i = state.world.mobs.length - 1; i >= 0; i--) {
    const mob = state.world.mobs[i];
    if (mob.spawnTimer > 0) continue;
    if (Math.hypot(mob.x - hitX, mob.y - hitY) < mob.radius + 24) {
      if (hasWallBetween(state.world, state.player.x, state.player.y, mob.x, mob.y)) continue;

      let dmg = 10;
      if (isClub) {
        dmg = held.power || held.dmg || 20;
        playSfx('club'); addParticles(mob.x, mob.y - 10, '#ffe066', 9, true);
        addFloatingText(mob.x, mob.y - 34, 'KO !', '#ffe066');
        unlockAchievement('ko_club');
      } else if (isTorch) {
        dmg = 8; mob.burnTimer = 4.2; mob.burnTickTimer = 0.6;
        playSfx('fire'); addParticles(mob.x, mob.y, '#ff9f43', 10, true);
        addFloatingText(mob.x, mob.y - 34, 'Enflamme !', '#ffb142', true);
        unlockAchievement('burn_enemy');
      } else if (isSpear) { dmg = held.dmg || held.power || 24; } else if (held && (held.toolType === 'sword' || held.toolType === 'dagger' || held.weaponKind === 'sword')) {
        dmg = held.power || held.dmg || 20;
      } else if (held && held.type === 'tool') { dmg = 14; }

      mob.hp -= dmg; mob.hurtTimer = 0.14; mob.aiState = 'chase'; mob.loseAggroTimer = 0;
      state.screenShake = Math.max(state.screenShake, isDagger ? 0.22 : 0.42);
      if (!isTorch && !isClub) playSfx(mob.mobType === 'skeleton' ? 'bone' : 'hitMob');

      if (!(mob.trappedTimer > 0)) {
        const kbDist = isDagger ? 11 : 22;
        const kbAngle = Math.atan2(mob.y - state.player.y, mob.x - state.player.x);
        const nx = mob.x + Math.cos(kbAngle) * kbDist; const ny = mob.y + Math.sin(kbAngle) * kbDist;
        if (!isBlocked(state.world, nx, ny, mob.radius)) { mob.x = nx; mob.y = ny; }
      }

      addParticles(mob.x, mob.y, mob.mobType === 'skeleton' ? '#e8e0d0' : '#e74c3c', 7);
      addFloatingText(mob.x, mob.y - 20, `-${dmg}`, isClub ? '#ffe066' : (isTorch ? '#ff9f43' : '#ff7675'));
      if (held && held.maxDurability) damageHeldTool(1);
      if (mob.hp <= 0) handleMobDeath(mob, i);
      else if (mob.isEyeman && mob.dormant) wakeEyemanAndSealTemple(mob);
      return;
    }
  }

  // 2. Animaux (le seau ne blesse pas les animaux)
  for (let i = state.world.animals.length - 1; i >= 0; i--) {
    const animal = state.world.animals[i];
    if (Math.hypot(animal.x - hitX, animal.y - hitY) < animal.radius + 24) {
      if (hasWallBetween(state.world, state.player.x, state.player.y, animal.x, animal.y)) continue;
      if (isBucket) {
        addFloatingText(animal.x, animal.y - 22, 'Clic droit avec un seau vide pour traire', '#e2e8f0', true);
        return;
      }

      let dmg = 10;
      if (isClub) {
        dmg = held.power || held.dmg || 20;
        playSfx('club'); addParticles(animal.x, animal.y - 10, '#ffe066', 9, true);
        addFloatingText(animal.x, animal.y - 34, 'KO !', '#ffe066');
        unlockAchievement('ko_club');
      } else if (isTorch) {
        dmg = 8; animal.burnTimer = 4.0; animal.burnTickTimer = 0.65;
        playSfx('fire'); addParticles(animal.x, animal.y, '#ff9f43', 8, true);
      } else if (isSpear) { dmg = held.dmg || held.power || 24; } else if (held && (held.toolType === 'sword' || held.toolType === 'dagger' || held.weaponKind === 'sword')) {
        dmg = held.power || held.dmg || 20;
      } else if (held && held.type === 'tool') { dmg = 14; }

      animal.hp -= dmg; animal.hurtTimer = 0.14;
      state.screenShake = Math.max(state.screenShake, 0.25);
      if (!isTorch && !isClub) playSfx('animal');

      const hitChickenWithFeather = animal.animalType === 'chicken' && state.player.heldItemId === 'feather';
      if (!hitChickenWithFeather) alertHerd(animal.herdId);

      if (!(animal.trappedTimer > 0)) {
        const kbAngle = Math.atan2(animal.y - state.player.y, animal.x - state.player.x);
        const nx = animal.x + Math.cos(kbAngle) * 14; const ny = animal.y + Math.sin(kbAngle) * 14;
        if (!isBlocked(state.world, nx, ny, animal.radius)) { animal.x = nx; animal.y = ny; }
      }

      addParticles(animal.x, animal.y, '#e74c3c', 6);
      addFloatingText(animal.x, animal.y - 20, `-${dmg}`, isClub ? '#ffe066' : '#ff7675');
      if (held && held.maxDurability) damageHeldTool(1);
      if (animal.hp <= 0) handleAnimalDeath(animal, i);
      return;
    }
  }

  // 3. Ressources naturelles & Structures naturelles uniquement (les constructions du joueur / Base Plate s'enlevent uniquement avec X)
  const STONE_STRUCTURES = new Set(['stone_wall', 'stone_door', 'stone_glass_wall', 'furnace', 'smelter', 'water_purifier', 'combiner']);
  for (let i = state.world.objects.length - 1; i >= 0; i--) {
    const obj = state.world.objects[i];
    const isStruct = PLAYER_STRUCTURES.has(obj.type);
    if (isStruct && !obj.naturalStructure) continue;
    const isStoneStruct = STONE_STRUCTURES.has(obj.type);

    if (Math.hypot(obj.x - hitX, obj.y - hitY) < obj.radius + 22) {
      if (!isStruct && hasWallBetween(state.world, state.player.x, state.player.y, obj.x, obj.y)) continue;

      if ((obj.type === 'rock' || obj.type === 'coal_rock' || obj.type === 'iron_ore_rock') && (!held || held.toolType !== 'pick')) {
        obj.shakeTimer = 0.12; playSfx('denied'); addParticles(obj.x, obj.y, '#7f8c8d', 3);
        addFloatingText(obj.x, obj.y - 20, 'Pioche requise', '#ff7675'); return;
      }
      if ((obj.type === 'big_tree' || obj.type === 'apple_big_tree' || obj.type === 'big_birch_tree') && (!held || held.toolType !== 'axe')) {
        obj.shakeTimer = 0.12; playSfx('denied'); addParticles(obj.x, obj.y, '#5e391c', 3);
        addFloatingText(obj.x, obj.y - 26, 'Hache requise', '#ff7675'); return;
      }
      if (obj.type === 'sand_pile' && (!held || held.toolType !== 'shovel')) {
        obj.shakeTimer = 0.12; playSfx('denied'); addParticles(obj.x, obj.y, '#e3cc98', 4);
        addFloatingText(obj.x, obj.y - 22, 'Pelle requise', '#ff7675'); return;
      }

      let dmg = 10;
      if (held && held.type === 'tool') {
        if (held.toolType === 'dagger' && obj.type === 'bush') dmg = held.bushPower || 25;
        else if (held.toolType === 'axe' && (obj.type === 'tree' || obj.type === 'birch_tree' || obj.type === 'big_tree' || obj.type === 'apple_big_tree' || obj.type === 'big_birch_tree' || (isStruct && !isStoneStruct))) dmg = held.power;
        else if (held.toolType === 'pick' && (obj.type === 'rock' || obj.type === 'coal_rock' || obj.type === 'iron_ore_rock' || isStoneStruct)) dmg = held.power || 24;
        else if (held.toolType === 'shovel' && obj.type === 'sand_pile') dmg = held.power;
        else dmg = 12;
      }

      obj.hp -= dmg; obj.shakeTimer = 0.18; state.screenShake = Math.max(state.screenShake, 0.24);
      if (held && held.maxDurability) damageHeldTool(1);
      if (obj.type === 'rock' || obj.type === 'coal_rock' || obj.type === 'iron_ore_rock' || isStoneStruct) playSfx('stone');
      else if (obj.type === 'bush') playSfx('bush');
      else playSfx('wood');

      const pColor = obj.type === 'coal_rock' ? '#2b2d30' : (obj.type === 'rock' || isStoneStruct) ? '#95a5a6' : obj.type === 'bush' ? '#2ecc71' : obj.type === 'sand_pile' ? '#e3cc98' : '#8b5a2b';
      addParticles(obj.x, obj.y, pColor, 7);

      if (obj.hp <= 0) {
        breakWorldObjectAtIndex(i);
      }
      return;
    }
  }
  // 4. Parois cassables dans une mine (mt === 1 -> +1 Pierre ; bordure mt === 0 indestructible)
  if (state.world.isMine && state.world.mineTiles) {
    const hgx = Math.floor(hitX / TILE_SIZE);
    const hgy = Math.floor(hitY / TILE_SIZE);
    if (hgy >= 0 && hgy < state.world.heightTiles && hgx >= 0 && hgx < state.world.widthTiles) {
      const mt = state.world.mineTiles[hgy][hgx];
      const cx = hgx * TILE_SIZE + 24;
      const cy = hgy * TILE_SIZE + 24;
      if (mt === 0 || mt === 6) {
        playSfx('denied');
        addParticles(cx, cy, mt === 6 ? '#38bdf8' : '#334155', mt === 6 ? 6 : 3);
        return;
      }
      if (mt === 1 || mt === 4 || mt === 5) {
        if (!held || held.toolType !== 'pick') {
          playSfx('denied');
          addParticles(cx, cy, '#64748b', 4);
          addFloatingText(cx, cy - 18, 'Pioche requise', '#ff7675', true);
          return;
        }
        if (!state.world.mineWallHp) state.world.mineWallHp = {};
        const wKey = `${hgx},${hgy}`;
        const curHp = typeof state.world.mineWallHp[wKey] === 'number' ? state.world.mineWallHp[wKey] : (mt === 4 ? 48 : 72);
        const dmg = held.id === 'iron_pick' ? 72 : (held.id === 'flint_pick' ? 36 : (held.id === 'stone_pick' || held.id === 'stone_pick_birch' ? 40 : 18));
        const nextHp = curHp - dmg;
        playSfx('stone');
        state.screenShake = Math.max(state.screenShake, 0.22);
        addParticles(cx, cy, mt === 5 ? '#efd2d8' : '#94a3b8', 7);
        if (held.maxDurability) damageHeldTool(1);
        if (nextHp <= 0) {
          state.world.mineTiles[hgy][hgx] = 2;
          delete state.world.mineWallHp[wKey];
          addItem('stone', 1);
          addFloatingText(cx, cy - 14, '+1 Pierre', '#ffeaa7');
          if (mt === 4) {
            playSfx('craft');
            addFloatingText(cx, cy - 32, 'Passage secret decouvert !', '#7dd3fc', true);
          } else if (mt === 5) {
            const bonusRoll = Math.random();
            if (bonusRoll < 0.35) { addItem('iron_ore', 1); addFloatingText(cx, cy - 32, '+1 Minerai de Fer enfoui !', '#efd2d8'); }
            else if (bonusRoll < 0.72) { addItem('coal', 1); addFloatingText(cx, cy - 32, '+1 Charbon enfoui', '#cbd5e1'); }
            else { addItem('flint', 1); addFloatingText(cx, cy - 32, '+1 Silex enfoui', '#a4b0be'); }
          }
          state.zombieFlowField = null;
        } else {
          state.world.mineWallHp[wKey] = nextHp;
        }
        return;
      }
    }
  }
  playSfx(isDagger ? 'dagger' : 'slash');
}

export function getBuildPreview() {
  const itemId = state.player.heldItemId;
  if (!itemId) return null;
  const item = ITEMS[itemId];
  if (!item || item.type !== 'placeable') return null;

  const wm = screenToWorld(mouse.x, mouse.y);
  const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
  const cx = gx * TILE_SIZE + TILE_SIZE / 2; const cy = gy * TILE_SIZE + TILE_SIZE / 2;
  const key = `${gx},${gy}`;

  const inRange = Math.hypot(wm.x - state.player.x, wm.y - state.player.y) <= 145;
  const notWater = getTileAtGrid(state.world, gx, gy) !== 0;

  let valid = inRange && notWater;
  if (item.layer === 'floor') {
    const existing = state.world.floors[key];
    const exType = existing ? (typeof existing === 'string' ? existing : existing.type) : null;
    valid = valid && (!exType || (exType === 'wood_floor' && item.placeType === 'stone_floor'));
  } else if (item.layer === 'roof') {
    const existing = state.world.roofs[key];
    const exType = existing ? (typeof existing === 'string' ? existing : existing.type) : null;
    valid = valid && (!exType || (exType === 'wood_roof' && item.placeType === 'stone_roof'));
  } else {
    const nonBlocking = item.placeType === 'bed' || item.placeType === 'bone_torch' || item.placeType === 'campfire';
    const notOnPlayer = nonBlocking ? true : Math.hypot(cx - state.player.x, cy - state.player.y) >= 28;
    const tileFree = !state.world.objects.some(o => o.gx === gx && o.gy === gy);
    valid = valid && notOnPlayer && tileFree;
  }
  return { gx, gy, cx, cy, key, itemId, count: countItem(itemId), layer: item.layer, placeType: item.placeType, color: item.color, rotation: state.buildRotation, valid };
}

export function dismantleUnderMouse() {
  if (state.isDead || state.paused || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
  const wm = screenToWorld(mouse.x, mouse.y);
  if (Math.hypot(wm.x - state.player.x, wm.y - state.player.y) > 155) {
    addFloatingText(state.player.x, state.player.y - 24, 'Trop loin', '#ff7675', true); return;
  }
  const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
  const key = `${gx},${gy}`;
  const cx = gx * TILE_SIZE + TILE_SIZE / 2; const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  const objIdx = state.world.objects.findIndex(o => o.gx === gx && o.gy === gy && PLAYER_STRUCTURES.has(o.type));
  if (objIdx !== -1) {
    const obj = state.world.objects[objIdx];
    if (obj.naturalStructure || obj.isTreasure) {
      playSfx('denied');
      addFloatingText(cx, cy - 18, 'Structure naturelle : cassez-la a la hache / main', '#ff7675', true);
      return;
    }
    // Si c'est un coffre ou un four avec du contenu, on restitue les objets (ou dans un sac au sol si plein)
    const leftover = [];
    if (obj.type === 'chest' && Array.isArray(obj.items)) {
      for (const s of obj.items) {
        if (!s) continue;
        const added = addItem(s.id, s.count);
        if (added < s.count) leftover.push({ id: s.id, count: s.count - added });
      }
    } else if (obj.type === 'furnace' || obj.type === 'water_purifier') {
      for (const s of [obj.input, obj.fuel, obj.output]) {
        if (!s) continue;
        const added = addItem(s.id, s.count);
        if (added < s.count) leftover.push({ id: s.id, count: s.count - added });
      }
    }
    for (const s of leftover) spawnDroppedItemAt(s, cx, cy);

    addItem(obj.drop, obj.dropAmount);
    if (obj.fortified) addItem('wood', 3);
    if (obj.type === 'bed' && state.player.spawnBedId === obj.id) {
      state.player.spawnBedId = null; state.player.spawnX = state.world.spawnX; state.player.spawnY = state.world.spawnY;
    }
    state.world.objects.splice(objIdx, 1);
    state.zombieFlowField = null;
    playSfx(obj.type.startsWith('stone') || obj.type === 'combiner' || obj.type === 'furnace' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[obj.drop]?.color || '#8b5a2b', 7);
    addFloatingText(cx, cy - 14, `+1 ${ITEMS[obj.drop].name}`, '#ffeaa7');
    return;
  }

  if (state.world.roofs[key]) {
    const rf = state.world.roofs[key];
    if (rf && typeof rf === 'object' && rf.naturalStructure) {
      playSfx('denied'); addFloatingText(cx, cy - 18, 'Structure naturelle : non demontable avec X', '#ff7675', true); return;
    }
    const rType = typeof rf === 'string' ? rf : rf.type;
    delete state.world.roofs[key]; addItem(rType, 1);
    playSfx(rType === 'stone_roof' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[rType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[rType].name}`, '#ffeaa7');
    return;
  }
  if (state.world.floors[key]) {
    const fl = state.world.floors[key];
    if (fl && typeof fl === 'object' && fl.naturalStructure) {
      playSfx('denied'); addFloatingText(cx, cy - 18, 'Structure naturelle : non demontable avec X', '#ff7675', true); return;
    }
    const fType = typeof fl === 'string' ? fl : fl.type;
    delete state.world.floors[key]; addItem(fType, 1);
    playSfx(fType === 'stone_floor' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[fType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[fType].name}`, '#ffeaa7');
  }
}

export function tryFillHeldCanteen(item) {
  const slot = state.player.slots[state.player.selectedSlot];
  if (item.type === 'purifying_canteen' && slot) {
    if (slot.fresh === undefined) slot.fresh = 0;
    if (slot.salt === undefined) slot.salt = 0;
    if (slot.purifyProgress === undefined) slot.purifyProgress = 0;
    const total = slot.fresh + slot.salt;
    if (total >= 2) {
      addFloatingText(state.player.x, state.player.y - 24, 'Gourde deja pleine', '#74c0fc', true);
      return;
    }
    slot.salt = 2 - slot.fresh;
    playSfx('fill');
    addParticles(state.player.x, state.player.y, '#5ee3ff', 10);
    addFloatingText(state.player.x, state.player.y - 24, 'Remplie (purification 30s/dose)', '#74c0fc');
    refreshInventoryUI();
    return;
  }

  const target = item.fillItem || 'canteen_salt';
  consumeItem(item.id, 1, state.player.selectedSlot);
  addItem(target, 1);
  playSfx('fill');
  addParticles(state.player.x, state.player.y, '#5c918e', 10);
  addFloatingText(state.player.x, state.player.y - 24, 'Eau salee puisee', '#7fd1c8');
}

export function useSelectedItem(allowBedClick = false) {
  if (state.isDead || state.paused || state.mode !== 'playing' || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;

  const itemId = state.player.heldItemId;
  const item = itemId ? ITEMS[itemId] : null;
  const nearWater = isNearWater(state.world, state.player.x, state.player.y);

  if (allowBedClick && itemId === 'eye_sword') {
    const nowSec = performance.now() / 1000;
    if (nowSec < (state.eyeSwordCooldownEnd || 0)) {
      const rem = Math.ceil((state.eyeSwordCooldownEnd - nowSec));
      playSfx('denied');
      addFloatingText(state.player.x, state.player.y - 24, `Teleportation en recharge (${rem}s)`, '#7dd3fc', true);
      return;
    }
    const ang = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 240;
    const nx = state.player.x + Math.cos(ang) * dist;
    const ny = state.player.y + Math.sin(ang) * dist;
    if (!isBlocked(state.world, nx, ny, state.player.radius, false)) {
      addParticles(state.player.x, state.player.y, '#38bdf8', 12);
      state.player.x = nx; state.player.y = ny;
      state.eyeSwordCooldownEnd = nowSec + 30;
      playSfx('craft');
      addParticles(nx, ny, '#7dd3fc', 14, true);
      addFloatingText(nx, ny - 26, 'Teleportation (CD 30s)', '#38bdf8', true);
      return;
    }
  }

  if (allowBedClick && item && item.weaponKind === 'spear') {
    const wm = screenToWorld(mouse.x, mouse.y);
    const angle = Math.atan2(wm.y - state.player.y, wm.x - state.player.x);
    if (!state.world.thrownSpears) state.world.thrownSpears = [];
    const heldSlotObj = state.player.slots[state.player.selectedSlot];
    state.world.thrownSpears.push({
      id: Date.now() + Math.random(), itemId: item.id,
      durability: heldSlotObj && typeof heldSlotObj.durability === 'number' ? heldSlotObj.durability : (item.maxDurability || 85),
      x: state.player.x + Math.cos(angle) * 18, y: state.player.y + Math.sin(angle) * 18,
      vx: Math.cos(angle) * 520, vy: Math.sin(angle) * 520, angle,
      dmg: item.throwDmg || item.dmg || 24, stuckTargetId: null, life: 0.72
    });
    consumeItem(item.id, 1, state.player.selectedSlot);
    playSfx('swing');
    return;
  }

  if (allowBedClick && itemId === 'book_item') {
    openBookModal(state.player.selectedSlot);
    return;
  }

  if (allowBedClick && state.world.tilledPlots) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
    const plot = state.world.tilledPlots[`${gx},${gy}`];
    if (plot && plot.crop === 'wheat' && plot.growth >= 1) {
      plot.crop = null;
      plot.growth = 0;
      addItem('wheat', 2);
      unlockAchievement('first_wheat_harvest');
      playSfx('craft');
      addFloatingText(gx * TILE_SIZE + 24, gy * TILE_SIZE - 16, '+2 Ble recolte', '#f2c94c', true);
      return;
    }
  }

  if (allowBedClick && item && item.toolType === 'hoe') {
    const wm = screenToWorld(mouse.x, mouse.y);
    const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
    const tile = getTileAtGrid(state.world, gx, gy);
    if (tile !== 2 && tile !== 3 && tile !== 4) {
      playSfx('denied');
      addFloatingText(gx * TILE_SIZE + 24, gy * TILE_SIZE - 12, 'Labour possible sur herbe uniquement', '#ff7675', true);
      return;
    }
    const key = `${gx},${gy}`;
    if (!state.world.tilledPlots) state.world.tilledPlots = {};
    if (!state.world.tilledPlots[key]) {
      state.world.tilledPlots[key] = { gx, gy, moisture: 0.35, crop: null, growth: 0 };
      playSfx('place');
      addParticles(gx * TILE_SIZE + 24, gy * TILE_SIZE + 24, '#8b5a2b', 7);
      addFloatingText(gx * TILE_SIZE + 24, gy * TILE_SIZE - 12, 'Parcelle labouree', '#e6be45', true);
    }
    return;
  }

  if (allowBedClick && itemId === 'wheat_seed') {
    const wm = screenToWorld(mouse.x, mouse.y);
    const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
    const plot = state.world.tilledPlots && state.world.tilledPlots[`${gx},${gy}`];
    if (plot && !plot.crop) {
      plot.crop = 'wheat'; plot.growth = 0;
      consumeItem('wheat_seed', 1, state.player.selectedSlot);
      playSfx('place');
      addFloatingText(gx * TILE_SIZE + 24, gy * TILE_SIZE - 14, 'Ble plante', '#e6be45', true);
      return;
    }
  }

  if (allowBedClick && item && item.toolType === 'watering_can') {
    const slot = state.player.slots[state.player.selectedSlot];
    if (nearWater) {
      slot.waterCharges = item.maxWaterCharges || 8;
      playSfx('drink');
      addFloatingText(state.player.x, state.player.y - 24, 'Arrosoir rempli', '#4ea8de', true);
      return;
    }
    if ((slot?.waterCharges || 0) > 0 && state.world.tilledPlots) {
      const wm = screenToWorld(mouse.x, mouse.y);
      const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
      const pgx = Math.floor(state.player.x / TILE_SIZE); const pgy = Math.floor(state.player.y / TILE_SIZE);
      const key = state.world.tilledPlots[`${gx},${gy}`] ? `${gx},${gy}` : (state.world.tilledPlots[`${pgx},${pgy}`] ? `${pgx},${pgy}` : null);
      if (key) {
        const plot = state.world.tilledPlots[key];
        plot.moisture = 1.0;
        slot.waterCharges -= 1;
        playSfx('drink');
        addParticles(plot.gx * TILE_SIZE + 24, plot.gy * TILE_SIZE + 24, '#4ea8de', 8);
        addFloatingText(plot.gx * TILE_SIZE + 24, plot.gy * TILE_SIZE - 14, `Champ arrose (${slot.waterCharges}/${item.maxWaterCharges || 8})`, '#7dd3fc', true);
        refreshInventoryUI();
        return;
      }
    }
  }

  if (allowBedClick && itemId === 'bucket_empty') {
    const wm = screenToWorld(mouse.x, mouse.y);
    const nearbyCow = (state.world.animals || []).find(a => a.animalType === 'cow' && Math.hypot(a.x - state.player.x, a.y - state.player.y) < 76 && Math.hypot(a.x - wm.x, a.y - wm.y) < 56);
    if (nearbyCow) {
      if (!state.milkGame || state.milkGame.cowId !== nearbyCow.id) {
        state.milkGame = { cowId: nearbyCow.id, clicksDone: 0, targetClicks: 3, cursorPos: 0.05, dir: 1, speed: 1.15 };
        addFloatingText(nearbyCow.x, nearbyCow.y - 30, 'Traite : clique dans le vert (0/3)', '#f8fafc', true);
        playSfx('place');
        return;
      }
      const inGreen = state.milkGame.cursorPos >= 0.32 && state.milkGame.cursorPos <= 0.68;
      if (!inGreen) {
        state.milkGame = null;
        playSfx('denied');
        addFloatingText(nearbyCow.x, nearbyCow.y - 30, 'Rate ! Reessaie', '#ff7675', true);
        return;
      }
      state.milkGame.clicksDone += 1;
      state.milkGame.speed += 0.55;
      if (state.milkGame.clicksDone >= state.milkGame.targetClicks) {
        state.milkGame = null;
        consumeItem('bucket_empty', 1, state.player.selectedSlot);
        addItem('milk_bucket', 1);
        playSfx('drink');
        addFloatingText(nearbyCow.x, nearbyCow.y - 30, '+1 Seau de Lait !', '#72e69b', true);
        refreshInventoryUI();
      } else {
        playSfx('craft');
        addFloatingText(nearbyCow.x, nearbyCow.y - 30, `Reussi ${state.milkGame.clicksDone}/3 ! Plus vite !`, '#fde047', true);
      }
      return;
    }
    if (nearWater) {
      consumeItem('bucket_empty', 1, state.player.selectedSlot);
      addItem('bucket_water', 1);
      playSfx('drink');
      addFloatingText(state.player.x, state.player.y - 24, '+1 Seau d Eau', '#4ea8de', true);
      return;
    }
  }

  if (allowBedClick && itemId === 'bucket_water') {
    const hasCan = state.player.slots.some(s => s && s.id === 'watering_can');
    const canteens = state.player.slots.filter(s => s && (s.id === 'canteen_empty' || s.id === 'purifying_canteen' || s.id === 'big_canteen_0' || s.id === 'big_canteen_1' || s.id === 'big_canteen_2'));
    if ((hasCan ? 1 : 0) + canteens.length > 1) {
      openBucketTransferModal();
      return;
    }
    if (hasCan) {
      const canSlot = state.player.slots.find(s => s && s.id === 'watering_can');
      canSlot.waterCharges = ITEMS.watering_can.maxWaterCharges || 8;
      consumeItem('bucket_water', 1, state.player.selectedSlot);
      addItem('bucket_empty', 1);
      playSfx('drink');
      addFloatingText(state.player.x, state.player.y - 24, 'Eau transferee vers Arrosoir', '#4ea8de', true);
      return;
    }
    if (canteens.length === 1) {
      const cSlot = canteens[0];
      if (cSlot.id === 'canteen_empty') { cSlot.id = 'purifying_canteen'; cSlot.fresh = 2; cSlot.salt = 0; }
      else if (cSlot.id === 'purifying_canteen') { cSlot.fresh = Math.min(2, (cSlot.fresh || 0) + 1); }
      consumeItem('bucket_water', 1, state.player.selectedSlot);
      addItem('bucket_empty', 1);
      playSfx('drink');
      addFloatingText(state.player.x, state.player.y - 24, 'Eau transferee vers Gourde', '#4ea8de', true);
      return;
    }
  }

  if (allowBedClick && item && item.type === 'food') {
    state.player.hunger = Math.min(state.player.maxHunger || 100, (state.player.hunger || 0) + (item.hunger || 0));
    state.player.thirst = Math.min(state.player.maxThirst || 100, (state.player.thirst || 0) + (item.thirst || 0));
    state.player.hp = Math.min(state.player.maxHp || 100, (state.player.hp || 0) + (item.heal || 0));
    consumeItem(item.id, 1, state.player.selectedSlot);
    playSfx('eat');
    addFloatingText(state.player.x, state.player.y - 24, `+${item.hunger || 0} Faim` + (item.heal ? ` / +${item.heal} PV` : ''), '#72e69b', true);
    return;
  }

  if (allowBedClick && item && item.type === 'drink') {
    state.player.thirst = Math.min(state.player.maxThirst || 100, (state.player.thirst || 0) + (item.thirst || 0));
    state.player.hunger = Math.min(state.player.maxHunger || 100, (state.player.hunger || 0) + (item.hunger || 0));
    state.player.hp = Math.min(state.player.maxHp || 100, (state.player.hp || 0) + (item.heal || 0));
    const nextId = item.nextItem || null;
    consumeItem(item.id, 1, state.player.selectedSlot);
    if (nextId) addItem(nextId, 1);
    playSfx('drink');
    addFloatingText(state.player.x, state.player.y - 24, `+${item.thirst || 0} Soif`, '#7dd3fc', true);
    return;
  }

  if (item && item.toolType === 'hammer') {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryHammerAction(wm.x, wm.y)) return;
  }

  // Clic Droit sur un trou contenant des pierres/bois trouves en creusant -> ramasser !
  {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryCollectHoleLootAt(wm.x, wm.y)) return;
  }

  if (item && item.toolType === 'shovel') {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryShovelRefill(wm.x, wm.y)) return;
  }

  if (item && item.type === 'map') {
    const slot = state.player.slots[state.player.selectedSlot];
    if (slot) {
      if (state.activeMap) closeTreasureMapModal();
      else openTreasureMapModal(slot);
    }
    return;
  }

  if (allowBedClick && (!item || item.type !== 'placeable')) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const bed = findBedAtPoint(state.world, wm.x, wm.y, state.player.x, state.player.y);
    if (bed) {
      state.player.spawnX = bed.x; state.player.spawnY = bed.y; state.player.spawnBedId = bed.id;
      playSfx('bed'); addParticles(bed.x, bed.y, '#f5c378', 10, true);
      addFloatingText(bed.x, bed.y - 26, 'Spawn point ajoute au lit', '#72e69b');
      saveCurrentSurvival(); return;
    }
  }

  if (item && item.type === 'purifying_canteen') {
    const slot = state.player.slots[state.player.selectedSlot];
    const fr = slot?.fresh || 0;
    const sa = slot?.salt || 0;
    const total = fr + sa;
    if (nearWater && (total === 0 || (total < 2 && state.player.thirst >= state.player.maxThirst))) {
      tryFillHeldCanteen(item);
      return;
    }
    if (total === 0) {
      playSfx('denied'); addFloatingText(state.player.x, state.player.y - 24, 'Approchez de l eau', '#74c0fc');
      return;
    }
    if (state.player.thirst >= state.player.maxThirst) return;
    if (fr > 0) {
      slot.fresh -= 1;
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + 55);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#4ba8f5', 8);
      addFloatingText(state.player.x, state.player.y - 24, '+55 Soif (Eau douce)', '#74c0fc');
    } else {
      slot.salt -= 1;
      if (slot.salt === 0) slot.purifyProgress = 0;
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + 45);
      state.player.hunger = Math.max(0, state.player.hunger - 12);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#5c918e', 8);
      addFloatingText(state.player.x, state.player.y - 24, '+45 Soif  -12 Faim (Salee)', '#ffb142');
    }
    refreshInventoryUI();
    return;
  }

  if (item && (item.type === 'canteen_empty' || (item.fillItem && nearWater && state.player.thirst >= state.player.maxThirst))) {
    if (nearWater) tryFillHeldCanteen(item);
    else { playSfx('denied'); addFloatingText(state.player.x, state.player.y - 24, 'Approchez de l eau', '#74c0fc'); }
    return;
  }

  if (item && item.type === 'drink') {
    if (state.player.thirst >= state.player.maxThirst) return;
    state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
    if (item.hungerCost) state.player.hunger = Math.max(0, state.player.hunger - item.hungerCost);
    consumeItem(item.id, 1, state.player.selectedSlot);
    addItem(item.nextItem || 'canteen_empty', 1);
    playSfx('drink'); addParticles(state.player.x, state.player.y, item.salty ? '#5c918e' : '#4ba8f5', 8);
    if (item.salty) addFloatingText(state.player.x, state.player.y - 24, `+${item.thirst} Soif  -${item.hungerCost} Faim (Salee)`, '#ffb142');
    else addFloatingText(state.player.x, state.player.y - 24, `+${item.thirst} Soif`, '#74c0fc');
    return;
  }

  if (item && item.type === 'food') {
    if (state.player.hunger >= state.player.maxHunger && state.player.hp >= state.player.maxHp) return;
    state.player.hunger = Math.min(state.player.maxHunger, state.player.hunger + item.hunger);
    if (item.thirst) state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + item.heal);
    consumeItem(itemId, 1, state.player.selectedSlot);
    playSfx('eat'); addFloatingText(state.player.x, state.player.y - 22, `+${item.hunger} Faim`, '#fab1a0');
    return;
  }

  if (item && item.type === 'placeable') {
    const preview = getBuildPreview();
    if (preview && preview.valid) {
      if (preview.layer === 'floor') {
        const old = state.world.floors[preview.key];
        if (old) addItem(typeof old === 'string' ? old : old.type, 1);
        const hp = item.hp || 100;
        state.world.floors[preview.key] = { type: preview.placeType, hp, maxHp: hp };
      } else if (preview.layer === 'roof') {
        const old = state.world.roofs[preview.key];
        if (old) addItem(typeof old === 'string' ? old : old.type, 1);
        const hp = item.hp || 100;
        state.world.roofs[preview.key] = { type: preview.placeType, hp, maxHp: hp };
      } else {
        const newObj = makeObject(preview.placeType, preview.gx, preview.gy, preview.rotation || 0);
        if (newObj) state.world.objects.push(newObj);
      }
      if (preview.placeType === 'chest') unlockAchievement('place_chest');
      if (preview.placeType === 'bestiary') unlockAchievement('build_bestiary');
      checkShelterAchievement();
      consumeItem(itemId, 1, state.player.selectedSlot);
      playSfx(preview.placeType.startsWith('stone') || preview.placeType === 'combiner' || preview.placeType === 'furnace' ? 'stone' : 'place');
      addParticles(preview.cx, preview.cy, preview.color, 9);
      state.screenShake = Math.max(state.screenShake, 0.2);
      state.zombieFlowField = null;
    } else {
      playSfx('denied'); addFloatingText(state.player.x, state.player.y - 24, 'Placement impossible', '#ff7675', true);
    }
    return;
  }

  if (nearWater) {
    playSfx('denied');
    addFloatingText(state.player.x, state.player.y - 24, 'Gourde requise pour puiser l eau', '#ffb142', true);
  }
}

export function handleInteractKey() {
  if (state.isDead || state.paused || state.mode !== 'playing') return;
  if (state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.bucketTransferOpen || state.bookModalItemSlot !== null) { closeAllModals(); refreshInventoryUI(); return; }

  if (tryInteractMinePortal()) return;

  const near = findNearestInteractable(state.world, state.player.x, state.player.y, 74);
  if (near) {
    if (near.kind === 'corpse') { openCorpseModal(near.ref); return; }
    if (near.kind === 'combiner') { openInventory('combiner'); return; }
    if (near.kind === 'furnace') { openFurnaceModal(near.ref); return; }
    if (near.kind === 'smelter') { openSmelterModal(near.ref); return; }
    if (near.kind === 'water_purifier') { openPurifierModal(near.ref); return; }
    if (near.kind === 'chest') { openChestModal(near.ref); return; }
    if (near.kind === 'bestiary') { openBestiaryModal(); return; }
    if (near.kind === 'door') {
      const door = near.ref;
      if (door.open) {
        const playerBlocking = Math.hypot(state.player.x - door.x, state.player.y - door.y) < (state.player.radius + door.radius + 4);
        const mobBlocking = state.world.mobs.some(m => Math.hypot(m.x - door.x, m.y - door.y) < (m.radius + door.radius + 2));
        if (playerBlocking || mobBlocking) {
          addFloatingText(door.x, door.y - 22, 'Passage bloque', '#cbb9a8', true); return;
        }
      }
      door.open = !door.open; door.solid = !door.open;
      playSfx('door');
      addParticles(door.x, door.y, door.type === 'stone_door' ? '#7f8c8d' : '#8a582b', 4);
      state.zombieFlowField = null;
      return;
    }
  }

  const nearHole = findNearestOpenHole(state.player.x, state.player.y, 72);
  if (nearHole) {
    if (nearHole.item) {
      const hidden = nearHole.item;
      const emptyIdx = state.player.slots.findIndex(s => !s);
      if (emptyIdx !== -1) {
        state.player.slots[emptyIdx] = hidden;
        nearHole.item = null;
        nearHole.naturalLoot = false;
        playSfx('chest');
        addFloatingText(nearHole.gx * TILE_SIZE + 24, nearHole.gy * TILE_SIZE, `Recupere : ${ITEMS[hidden.id]?.name || hidden.id}`, '#72e69b');
        refreshInventoryUI();
        saveCurrentSurvival();
      } else {
        playSfx('denied');
        addFloatingText(state.player.x, state.player.y - 24, 'Inventaire plein', '#ff7675', true);
      }
      return;
    }
    const heldSlot = state.player.slots[state.player.selectedSlot];
    if (heldSlot) {
      nearHole.item = { ...heldSlot };
      state.player.slots[state.player.selectedSlot] = null;
      playSfx('dig');
      addFloatingText(nearHole.gx * TILE_SIZE + 24, nearHole.gy * TILE_SIZE, `Cache : ${ITEMS[heldSlot.id]?.name || heldSlot.id}`, '#f5c378');
      refreshInventoryUI();
      saveCurrentSurvival();
      return;
    }
  }

  if (isNearWater(state.world, state.player.x, state.player.y)) {
    const item = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
    if (item && (item.type === 'canteen_empty' || item.type === 'purifying_canteen' || item.fillItem)) {
      tryFillHeldCanteen(item);
    } else {
      playSfx('denied');
      addFloatingText(state.player.x, state.player.y - 24, 'Gourde requise pour puiser l eau', '#ffb142', true);
    }
  }
}

export function quickEat() {
  if (state.isDead || state.paused || state.mode !== 'playing' || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
  if (state.player.hunger >= state.player.maxHunger && state.player.hp >= state.player.maxHp) {
    addFloatingText(state.player.x, state.player.y - 24, 'Deja rassasie', '#cbb9a8', true);
    return;
  }

  const missingHunger = state.player.maxHunger - state.player.hunger;
  let bestIdx = -1;
  let bestScore = -Infinity;
  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
    if (!s) continue;
    const it = ITEMS[s.id];
    if (!it || it.type !== 'food') continue;
    // Privilegie la nourriture cuite / fruits, et evite de gaspiller un gros steak si on manque tres peu de faim
    const isRaw = s.id.includes('_raw');
    const waste = Math.max(0, it.hunger - missingHunger);
    const score = it.hunger + (it.heal || 0) * 0.6 - (isRaw ? 40 : 0) - waste * 0.45;
    if (score > bestScore) { bestScore = score; bestIdx = i; }
  }

  if (bestIdx === -1) {
    playSfx('denied');
    addFloatingText(state.player.x, state.player.y - 24, 'Aucune nourriture dans le sac', '#ff7675', true);
    return;
  }

  const slot = state.player.slots[bestIdx];
  const item = ITEMS[slot.id];
  state.player.hunger = Math.min(state.player.maxHunger, state.player.hunger + item.hunger);
  if (item.thirst) state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + (item.heal || 0));
  consumeItem(slot.id, 1, bestIdx);
  playSfx('eat');
  addFloatingText(state.player.x, state.player.y - 22, `+${item.hunger} Faim (${item.name})`, '#fab1a0');
}

export function quickDrink() {
  if (state.isDead || state.paused || state.mode !== 'playing' || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
  if (state.player.thirst >= state.player.maxThirst) {
    addFloatingText(state.player.x, state.player.y - 24, 'Soif deja pleine', '#74c0fc', true);
    return;
  }

  // 1. Eau douce prioritaire : Gourde Purificatrice (dose douce) -> Gourde Cuir douce -> Gourde douce
  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
    if (s && s.id === 'purifying_canteen' && (s.fresh || 0) > 0) {
      s.fresh -= 1;
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + 55);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#4ba8f5', 8);
      addFloatingText(state.player.x, state.player.y - 24, '+55 Soif (Eau douce)', '#74c0fc');
      refreshInventoryUI();
      return;
    }
  }
  for (const id of ['big_canteen_1', 'big_canteen_2', 'canteen_full']) {
    const idx = state.player.slots.findIndex(s => s && s.id === id);
    if (idx !== -1) {
      const item = ITEMS[id];
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
      consumeItem(id, 1, idx);
      addItem(item.nextItem || 'canteen_empty', 1);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#4ba8f5', 8);
      addFloatingText(state.player.x, state.player.y - 24, `+${item.thirst} Soif (Eau douce)`, '#74c0fc');
      return;
    }
  }

  // 2. En secours uniquement : Eau salee
  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
    if (s && s.id === 'purifying_canteen' && (s.salt || 0) > 0) {
      s.salt -= 1;
      if (s.salt === 0) s.purifyProgress = 0;
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + 45);
      state.player.hunger = Math.max(0, state.player.hunger - 12);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#6f8a68', 8);
      addFloatingText(state.player.x, state.player.y - 24, '+45 Soif  -12 Faim (Salee)', '#ffb142');
      refreshInventoryUI();
      return;
    }
  }
  for (const id of ['big_canteen_salt_1', 'big_canteen_salt_2', 'canteen_salt']) {
    const idx = state.player.slots.findIndex(s => s && s.id === id);
    if (idx !== -1) {
      const item = ITEMS[id];
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
      state.player.hunger = Math.max(0, state.player.hunger - (item.hungerCost || 12));
      consumeItem(id, 1, idx);
      addItem(item.nextItem || 'canteen_empty', 1);
      playSfx('drink'); addParticles(state.player.x, state.player.y, '#6f8a68', 8);
      addFloatingText(state.player.x, state.player.y - 24, `+${item.thirst} Soif  -${item.hungerCost || 12} Faim (Salee)`, '#ffb142');
      return;
    }
  }

  playSfx('denied');
  addFloatingText(state.player.x, state.player.y - 24, 'Aucune gourde pleine', '#74c0fc', true);
}

export function findNearestLockTarget() {
  let best = null;
  let bestScore = Infinity;
  for (const m of state.world.mobs) {
    if (m.spawnTimer > 0 || m.hp <= 0) continue;
    const d = Math.hypot(m.x - state.player.x, m.y - state.player.y);
    if (d > 520) continue;
    const blocked = hasWallBetween(state.world, state.player.x, state.player.y, m.x, m.y);
    const score = d + (blocked ? 260 : 0);
    if (score < bestScore) { bestScore = score; best = m; }
  }
  for (const a of state.world.animals) {
    if (a.hp <= 0) continue;
    const d = Math.hypot(a.x - state.player.x, a.y - state.player.y);
    if (d > 520) continue;
    const blocked = hasWallBetween(state.world, state.player.x, state.player.y, a.x, a.y);
    const score = d + 90 + (blocked ? 260 : 0);
    if (score < bestScore) { bestScore = score; best = a; }
  }
  return best;
}

export function toggleLockOn() {
  if (state.isDead || state.paused || state.mode !== 'playing' || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
  if (state.lockedTarget) {
    state.lockedTarget = null;
    playSfx('place');
    return;
  }
  const target = findNearestLockTarget();
  if (target) {
    state.lockedTarget = target;
    playSfx('craft');
  } else {
    playSfx('denied');
    addFloatingText(state.player.x, state.player.y - 24, 'Aucune cible proche', '#cbb9a8', true);
  }
}

// ==================== DESTRUCTION D'OBJET / COFFRE (DROP FLOTTANT + 1 BOIS, 0 CADAVRE) ====================
export function breakWorldObjectAtIndex(idx) {
  if (!state.world || !Array.isArray(state.world.objects) || idx < 0 || idx >= state.world.objects.length) return false;
  const obj = state.world.objects[idx];
  const isStruct = PLAYER_STRUCTURES.has(obj.type) || obj.naturalStructure;
  const isStoneStruct = obj.type.startsWith('stone') || obj.type === 'combiner' || obj.type === 'furnace' || obj.type === 'smelter' || obj.type === 'water_purifier';

  state.screenShake = Math.max(state.screenShake, 0.5);
  if (isStruct) {
    // Dropper tous les objets internes en items flottants au sol (jamais de cadavre !)
    const stored = [];
    if (obj.type === 'chest' && Array.isArray(obj.items)) {
      for (const s of obj.items) if (s) stored.push(s);
    } else if (obj.type === 'furnace' || obj.type === 'smelter' || obj.type === 'water_purifier') {
      for (const s of [obj.input, obj.fuel, obj.output]) if (s) stored.push(s);
    }
    for (const s of stored) {
      spawnDroppedItemAt(s, obj.x, obj.y);
    }
    if (obj.type === 'bed' && state.player.spawnBedId === obj.id) {
      state.player.spawnBedId = null;
      state.player.spawnX = state.world.spawnX;
      state.player.spawnY = state.world.spawnY;
    }
    const matId = isStoneStruct ? 'stone' : 'wood';
    addItem(matId, 1);
    addFloatingText(obj.x, obj.y - 16, `+1 ${ITEMS[matId].name}`, '#ffeaa7');
  } else {
    discoverCodexEntry('entity_' + obj.type);
    if (obj.type === 'big_tree' || obj.type === 'apple_big_tree' || obj.type === 'big_birch_tree') unlockAchievement('big_tree_cut');
    addItem(obj.drop, obj.dropAmount);
    addFloatingText(obj.x, obj.y - 16, `+${obj.dropAmount} ${ITEMS[obj.drop].name}`, '#ffeaa7');
    if (obj.type === 'apple_big_tree') {
      const appleCount = Math.random() < 0.20 ? 3 : 1;
      addItem('apple', appleCount);
      addFloatingText(obj.x, obj.y - 34, `+${appleCount} Pomme${appleCount > 1 ? 's' : ''}`, '#ff7675');
    }
    if (obj.type === 'rock' && Math.random() < 0.30) { addItem('flint', 1); addFloatingText(obj.x, obj.y - 34, '+1 Silex', '#a4b0be'); }
    if (obj.type === 'coal_rock') { addItem('stone', 1); addFloatingText(obj.x, obj.y - 34, '+1 Pierre', '#95a5a6'); }
    if (obj.type === 'iron_ore_rock') { addItem('iron_ore', 2); addFloatingText(obj.x, obj.y - 34, '+2 Minerai de Fer', '#cbd5e1'); }

    const REGROW_TYPES = new Set(['bush', 'tree', 'big_tree', 'apple_big_tree', 'birch_tree']);
    if (REGROW_TYPES.has(obj.type) && Math.random() < 0.50) {
      if (!Array.isArray(state.world.saplings)) state.world.saplings = [];
      const growDuration = obj.type === 'bush' ? 90 : 300;
      state.world.saplings.push({
        gx: obj.gx, gy: obj.gy, x: obj.x, y: obj.y,
        targetType: obj.type,
        growTimer: growDuration,
        maxGrow: growDuration
      });
      addFloatingText(obj.x, obj.y - 34, 'Jeune pousse laissee', '#8be072', true);
    }
  }
  state.world.objects.splice(idx, 1);
  markObjectGridDirty(state.world);
  state.zombieFlowField = null;
  return true;
}