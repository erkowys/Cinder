import { TILE_SIZE, MAP_SIZE, ITEMS, RECIPES } from './data.js';
import {
  createWorld, makeObject, isBlocked, isNearWater,
  findNearestInteractable, getConnectedRoofKeys, spawnMob
} from './world.js';
import { drawItemSprite, drawHudIcon, drawLogoEmblem } from './sprites.js';
import { renderGame } from './render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('main-menu');
const logoCanvas = document.getElementById('logo-canvas');
const gameUI = document.getElementById('game-ui');
const settingsModal = document.getElementById('settings-modal');
const changelogModal = document.getElementById('changelog-modal');

const hpBar = document.getElementById('hp-bar');
const hungerBar = document.getElementById('hunger-bar');
const thirstBar = document.getElementById('thirst-bar');
const dayInfo = document.getElementById('day-info');
const contextPrompt = document.getElementById('context-prompt');
const hotbarEl = document.getElementById('hotbar');

const invOverlay = document.getElementById('inventory-overlay');
const invTitle = document.getElementById('inv-title');
const craftSectionTitle = document.getElementById('craft-section-title');
const bagGrid = document.getElementById('bag-grid');
const invHotbarGrid = document.getElementById('inv-hotbar-grid');
const craftList = document.getElementById('craft-list');

const gameoverScreen = document.getElementById('gameover-screen');
const gameoverStats = document.getElementById('gameover-stats');

let mode = 'menu'; // 'menu' | 'playing'
let invOpen = false;
let invStation = 'hand'; // 'hand' | 'workbench'
let pickedSlotIndex = null;

let world, player, camera, dayCount, timeOfDay, isDead, spawnTimer;
let screenShake = 0;
let emberTimer = 0;
let activeRoofKeys = new Set();
let roofAlpha = 1;

const BASE_ZOOM = 1.48;
const INDOOR_ZOOM = 1.72;

const keys = {};
const mouse = { x: 0, y: 0, down: false };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

document.querySelectorAll('.stat-icon').forEach(el => {
  drawHudIcon(el, el.dataset.icon);
});

function screenToWorld(sx, sy) {
  return {
    x: (sx - canvas.width / 2) / camera.zoom + camera.x,
    y: (sy - canvas.height / 2) / camera.zoom + camera.y
  };
}

function initWorldAndPlayer() {
  world = createWorld();
  const startPos = (MAP_SIZE / 2) * TILE_SIZE;
  const slots = Array(24).fill(null);
  slots[0] = { id: 'berry', count: 2 };

  player = {
    x: startPos,
    y: startPos,
    speed: 175,
    radius: 14,
    angle: 0,
    hp: 100,
    maxHp: 100,
    hunger: 100,
    maxHunger: 100,
    thirst: 100,
    maxThirst: 100,
    swingTimer: 0,
    attackCooldown: 0,
    hurtTimer: 0,
    slots,
    selectedSlot: 0,
    get heldItemId() {
      const s = this.slots[this.selectedSlot];
      return s ? s.id : null;
    }
  };

  camera = { x: player.x, y: player.y, zoom: BASE_ZOOM };
  dayCount = 1;
  timeOfDay = 0.08;
  spawnTimer = 0;
  screenShake = 0;
  isDead = false;
  invOpen = false;
  pickedSlotIndex = null;
  activeRoofKeys = new Set();
  roofAlpha = 1;

  gameoverScreen.classList.add('hidden');
  invOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function startGame() {
  initWorldAndPlayer();
  mode = 'playing';
  mainMenu.classList.add('hidden');
  settingsModal.classList.add('hidden');
  changelogModal.classList.add('hidden');
  gameUI.classList.remove('hidden');
}

function returnToMenu() {
  mode = 'menu';
  invOpen = false;
  pickedSlotIndex = null;
  gameUI.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  invOverlay.classList.add('hidden');
  mainMenu.classList.remove('hidden');
}

// ==================== SYSTEME D'INVENTAIRE (24 SLOTS) ====================
function countItem(id) {
  let total = 0;
  for (const s of player.slots) {
    if (s && s.id === id) total += s.count;
  }
  return total;
}

function addItem(id, amount) {
  const item = ITEMS[id];
  if (!item) return false;
  let remaining = amount;
  const maxStack = item.maxStack || 64;

  // 1. Empiler dans des slots existants
  if (maxStack > 1) {
    for (let i = 0; i < player.slots.length && remaining > 0; i++) {
      const s = player.slots[i];
      if (s && s.id === id && s.count < maxStack) {
        const add = Math.min(remaining, maxStack - s.count);
        s.count += add;
        remaining -= add;
      }
    }
  }

  // 2. Remplir des slots vides (hotbar d'abord, puis sac)
  for (let i = 0; i < player.slots.length && remaining > 0; i++) {
    if (!player.slots[i]) {
      const add = Math.min(remaining, maxStack);
      player.slots[i] = { id, count: add };
      remaining -= add;
    }
  }

  refreshInventoryUI();
  return remaining === 0;
}

function consumeItem(id, amount, preferredSlot = -1) {
  let remaining = amount;

  if (preferredSlot >= 0) {
    const s = player.slots[preferredSlot];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take;
      remaining -= take;
      if (s.count <= 0) player.slots[preferredSlot] = null;
    }
  }

  for (let i = 0; i < player.slots.length && remaining > 0; i++) {
    const s = player.slots[i];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take;
      remaining -= take;
      if (s.count <= 0) player.slots[i] = null;
    }
  }

  refreshInventoryUI();
}

function openInventory(station = 'hand') {
  invOpen = true;
  invStation = station;
  pickedSlotIndex = null;
  mouse.down = false;
  invTitle.textContent = station === 'workbench' ? 'ETABLI & INVENTAIRE' : 'INVENTAIRE & CRAFT RAPIDE';
  craftSectionTitle.textContent = station === 'workbench' ? 'RECETTES DE L ETABLI' : 'CRAFT A MAIN NUE (POSEZ UN ETABLI POUR PLUS)';
  invOverlay.classList.remove('hidden');
  refreshInventoryUI();
}

function closeInventory() {
  invOpen = false;
  pickedSlotIndex = null;
  invOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function handleSlotClick(index, isShift) {
  if (isShift) {
    const src = player.slots[index];
    if (!src) return;
    const isHotbar = index < 6;
    const start = isHotbar ? 6 : 0;
    const end = isHotbar ? 24 : 6;
    const maxStack = ITEMS[src.id].maxStack || 64;

    if (maxStack > 1) {
      for (let i = start; i < end && src.count > 0; i++) {
        const dst = player.slots[i];
        if (dst && dst.id === src.id && dst.count < maxStack) {
          const move = Math.min(src.count, maxStack - dst.count);
          dst.count += move;
          src.count -= move;
        }
      }
    }
    if (src.count > 0) {
      for (let i = start; i < end; i++) {
        if (!player.slots[i]) {
          player.slots[i] = { id: src.id, count: src.count };
          src.count = 0;
          break;
        }
      }
    }
    if (src.count <= 0) player.slots[index] = null;
    pickedSlotIndex = null;
    refreshInventoryUI();
    return;
  }

  if (pickedSlotIndex === null) {
    if (player.slots[index]) {
      pickedSlotIndex = index;
      refreshInventoryUI();
    }
    return;
  }

  if (pickedSlotIndex === index) {
    pickedSlotIndex = null;
    refreshInventoryUI();
    return;
  }

  const from = player.slots[pickedSlotIndex];
  const to = player.slots[index];
  if (from && to && from.id === to.id) {
    const maxStack = ITEMS[from.id].maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move;
      from.count -= move;
      if (from.count <= 0) player.slots[pickedSlotIndex] = null;
      pickedSlotIndex = null;
      refreshInventoryUI();
      return;
    }
  }

  // Echange simple
  player.slots[index] = from;
  player.slots[pickedSlotIndex] = to;
  pickedSlotIndex = null;
  refreshInventoryUI();
}

function buildSlotElement(index, isHudHotbar = false) {
  const slot = document.createElement('div');
  slot.className = 'slot';
  if (isHudHotbar && index === player.selectedSlot) slot.classList.add('active');
  if (!isHudHotbar && index === pickedSlotIndex) slot.classList.add('picked');

  if (index < 6) {
    const keyLabel = document.createElement('span');
    keyLabel.className = 'slot-key';
    keyLabel.textContent = index + 1;
    slot.appendChild(keyLabel);
  }

  const data = player.slots[index];
  if (data && ITEMS[data.id]) {
    const item = ITEMS[data.id];
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 30;
    iconCanvas.height = 30;
    iconCanvas.className = 'slot-sprite';
    drawItemSprite(iconCanvas.getContext('2d'), data.id, 30);
    slot.appendChild(iconCanvas);

    const name = document.createElement('div');
    name.className = 'slot-name';
    name.textContent = item.name;
    slot.appendChild(name);

    if (data.count > 1 || (item.maxStack || 64) > 1) {
      const count = document.createElement('span');
      count.className = 'slot-count';
      count.textContent = data.count;
      slot.appendChild(count);
    }
  }

  slot.onclick = e => {
    if (isHudHotbar) {
      player.selectedSlot = index;
      refreshInventoryUI();
    } else {
      handleSlotClick(index, e.shiftKey);
    }
  };
  return slot;
}

function refreshInventoryUI() {
  // Hotbar HUD
  hotbarEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    hotbarEl.appendChild(buildSlotElement(i, true));
  }

  if (!invOpen) return;

  // Grille Sac (6..23)
  bagGrid.innerHTML = '';
  for (let i = 6; i < 24; i++) {
    bagGrid.appendChild(buildSlotElement(i, false));
  }

  // Grille Hotbar dans l'inventaire (0..5)
  invHotbarGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    invHotbarGrid.appendChild(buildSlotElement(i, false));
  }

  // Recettes filtrees selon la station
  craftList.innerHTML = '';
  const visibleRecipes = RECIPES.filter(r =>
    invStation === 'workbench' ? true : r.station === 'hand'
  );

  // Trier : les recettes de la station ouverte d'abord si workbench
  visibleRecipes.sort((a, b) => {
    if (invStation === 'workbench') {
      if (a.station !== b.station) return a.station === 'workbench' ? -1 : 1;
    }
    return 0;
  });

  for (const r of visibleRecipes) {
    const outItem = ITEMS[r.output];
    const canCraft = Object.entries(r.cost).every(([k, v]) => countItem(k) >= v);

    const card = document.createElement('div');
    card.className = 'recipe-card ' + (canCraft ? 'craftable' : 'locked');

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 36;
    iconCanvas.height = 36;
    iconCanvas.className = 'recipe-icon';
    drawItemSprite(iconCanvas.getContext('2d'), r.output, 36);
    card.appendChild(iconCanvas);

    const body = document.createElement('div');
    body.className = 'recipe-body';

    const titleText = r.amount > 1 ? `${outItem.name} x${r.amount}` : outItem.name;
    body.innerHTML = `
      <div class="recipe-head"><strong>${titleText}</strong></div>
      <div class="recipe-desc">${r.desc}</div>
    `;

    const costsWrap = document.createElement('div');
    costsWrap.className = 'recipe-costs';
    for (const [matId, needed] of Object.entries(r.cost)) {
      const have = countItem(matId);
      const pill = document.createElement('span');
      pill.className = 'cost-pill ' + (have >= needed ? 'ok' : 'miss');

      const mini = document.createElement('canvas');
      mini.width = 14;
      mini.height = 14;
      drawItemSprite(mini.getContext('2d'), matId, 14);
      pill.appendChild(mini);

      const txt = document.createElement('span');
      txt.textContent = `${have}/${needed}`;
      pill.appendChild(txt);
      costsWrap.appendChild(pill);
    }
    body.appendChild(costsWrap);
    card.appendChild(body);

    const tag = document.createElement('div');
    tag.className = 'craft-tag';
    tag.textContent = 'CRAFT';
    card.appendChild(tag);

    if (canCraft) {
      card.onclick = () => {
        for (const [k, v] of Object.entries(r.cost)) consumeItem(k, v);
        addItem(r.output, r.amount);
        addFloatingText(player.x, player.y - 26, `+${r.amount} ${outItem.name}`, '#f5c378');
      };
    }

    craftList.appendChild(card);
  }
}

// ==================== EFFETS & COMBAT ====================
function addFloatingText(x, y, text, color = '#fff') {
  world.floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
}

function addParticles(x, y, color, count = 6, upward = false) {
  for (let i = 0; i < count; i++) {
    const a = upward ? (-Math.PI / 2 + (Math.random() - 0.5) * 0.9) : Math.random() * Math.PI * 2;
    const sp = upward ? (20 + Math.random() * 35) : (40 + Math.random() * 85);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 3 + Math.random() * 4,
      color,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65
    });
  }
}

function performAttack() {
  if (isDead || invOpen || player.attackCooldown > 0) return;

  const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
  const cd = (held && held.cooldown) ? held.cooldown : 0.28;
  player.attackCooldown = cd;
  player.swingTimer = Math.min(0.18, cd * 0.85);

  const isDagger = held && held.toolType === 'dagger';
  const slashColor = (held && held.slashColor) ? held.slashColor : 'rgba(255, 255, 255, 0.55)';
  world.slashes.push({
    x: player.x,
    y: player.y,
    angle: player.angle,
    color: slashColor,
    radius: isDagger ? 22 : 27,
    width: isDagger ? 4 : 6,
    life: isDagger ? 0.09 : 0.14,
    maxLife: isDagger ? 0.09 : 0.14
  });

  const reach = isDagger ? 31 : 36;
  const hitX = player.x + Math.cos(player.angle) * reach;
  const hitY = player.y + Math.sin(player.angle) * reach;

  // 1. Monstres
  for (let i = world.mobs.length - 1; i >= 0; i--) {
    const mob = world.mobs[i];
    if (Math.hypot(mob.x - hitX, mob.y - hitY) < mob.radius + 24) {
      let dmg = 10;
      if (held && (held.toolType === 'sword' || held.toolType === 'dagger')) {
        dmg = held.power;
      } else if (held && held.type === 'tool') {
        dmg = 14;
      }
      mob.hp -= dmg;
      mob.hurtTimer = 0.14;
      screenShake = Math.max(screenShake, isDagger ? 0.22 : 0.42);

      const kbDist = isDagger ? 11 : 22;
      const kbAngle = Math.atan2(mob.y - player.y, mob.x - player.x);
      const nx = mob.x + Math.cos(kbAngle) * kbDist;
      const ny = mob.y + Math.sin(kbAngle) * kbDist;
      if (!isBlocked(world, nx, ny, mob.radius)) {
        mob.x = nx;
        mob.y = ny;
      }
      addParticles(mob.x, mob.y, '#e74c3c', 7);
      addFloatingText(mob.x, mob.y - 20, `-${dmg}`, isDagger ? '#ffd166' : '#ff7675');
      if (mob.hp <= 0) {
        world.mobs.splice(i, 1);
        screenShake = Math.max(screenShake, 0.65);
        addItem('berry', 1);
        addFloatingText(mob.x, mob.y - 30, '+1 Baies', '#55efc4');
      }
      return;
    }
  }

  // 2. Objets recoltables et constructions
  for (let i = world.objects.length - 1; i >= 0; i--) {
    const obj = world.objects[i];
    if (Math.hypot(obj.x - hitX, obj.y - hitY) < obj.radius + 22) {
      // Progression : il faut une pioche pour miner la pierre
      if (obj.type === 'rock' && (!held || held.toolType !== 'pick')) {
        obj.shakeTimer = 0.12;
        addParticles(obj.x, obj.y, '#7f8c8d', 3);
        addFloatingText(obj.x, obj.y - 20, 'Pioche requise', '#ff7675');
        return;
      }

      let dmg = 10;
      const isWoodStruct = obj.type === 'tree' || obj.type === 'wood_wall' || obj.type === 'wood_door' || obj.type === 'workbench';
      if (held && held.type === 'tool') {
        if (held.toolType === 'axe' && isWoodStruct) dmg = held.power;
        else if (held.toolType === 'pick' && obj.type === 'rock') dmg = held.power;
        else dmg = 12;
      }

      obj.hp -= dmg;
      obj.shakeTimer = 0.18;
      screenShake = Math.max(screenShake, 0.25);

      const pColor = obj.type === 'rock' ? '#95a5a6' : obj.type === 'bush' ? '#2ecc71' : '#8b5a2b';
      addParticles(obj.x, obj.y, pColor, 7);

      if (obj.hp <= 0) {
        screenShake = Math.max(screenShake, 0.5);
        addItem(obj.drop, obj.dropAmount);
        addFloatingText(obj.x, obj.y - 16, `+${obj.dropAmount} ${ITEMS[obj.drop].name}`, '#ffeaa7');

        // 30% de chance de drop du Silex en cassant un rocher
        if (obj.type === 'rock' && Math.random() < 0.30) {
          addItem('flint', 1);
          addFloatingText(obj.x, obj.y - 34, '+1 Silex', '#a4b0be');
        }

        world.objects.splice(i, 1);
      }
      return;
    }
  }
}

// ==================== CONSTRUCTION & INTERACTIONS ====================
function getBuildPreview() {
  const itemId = player.heldItemId;
  if (!itemId) return null;
  const item = ITEMS[itemId];
  if (!item || item.type !== 'placeable') return null;

  const wm = screenToWorld(mouse.x, mouse.y);
  const gx = Math.floor(wm.x / TILE_SIZE);
  const gy = Math.floor(wm.y / TILE_SIZE);
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;
  const key = `${gx},${gy}`;

  const inRange = Math.hypot(wm.x - player.x, wm.y - player.y) <= 145;
  const notWater = world.tiles[gy]?.[gx] !== 0 && world.tiles[gy]?.[gx] !== undefined;

  let valid = inRange && notWater;
  if (item.layer === 'floor') {
    valid = valid && !world.floors[key];
  } else if (item.layer === 'roof') {
    valid = valid && !world.roofs[key];
  } else {
    const notOnPlayer = Math.hypot(cx - player.x, cy - player.y) >= 28;
    const tileFree = !world.objects.some(o => o.gx === gx && o.gy === gy);
    valid = valid && notOnPlayer && tileFree;
  }

  return {
    gx, gy, cx, cy, key,
    itemId,
    layer: item.layer,
    placeType: item.placeType,
    color: item.color,
    valid
  };
}

function useSelectedItem() {
  if (isDead || mode !== 'playing' || invOpen) return;

  const itemId = player.heldItemId;
  const item = itemId ? ITEMS[itemId] : null;
  const nearWater = isNearWater(world, player.x, player.y);

  // 1. Gourde vide pres de l'eau
  if (item && item.type === 'canteen_empty') {
    if (nearWater) {
      consumeItem('canteen_empty', 1, player.selectedSlot);
      addItem('canteen_full', 1);
      addParticles(player.x, player.y, '#4ba8f5', 10);
      addFloatingText(player.x, player.y - 24, 'Gourde remplie', '#74c0fc');
    } else {
      addFloatingText(player.x, player.y - 24, 'Approchez de l eau', '#74c0fc');
    }
    return;
  }

  // 2. Boire gourde pleine
  if (item && item.type === 'drink') {
    if (player.thirst >= player.maxThirst) return;
    player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    consumeItem('canteen_full', 1, player.selectedSlot);
    addItem('canteen_empty', 1);
    addParticles(player.x, player.y, '#4ba8f5', 8);
    addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif`, '#74c0fc');
    return;
  }

  // 3. Manger
  if (item && item.type === 'food') {
    if (player.hunger >= player.maxHunger && player.hp >= player.maxHp) return;
    player.hunger = Math.min(player.maxHunger, player.hunger + item.hunger);
    if (item.thirst) player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    player.hp = Math.min(player.maxHp, player.hp + item.heal);
    consumeItem(itemId, 1, player.selectedSlot);
    addFloatingText(player.x, player.y - 22, `+${item.hunger} Faim`, '#fab1a0');
    return;
  }

  // 4. Poser une construction (sol, toit, mur, porte, etabli, feu)
  if (item && item.type === 'placeable') {
    const preview = getBuildPreview();
    if (preview && preview.valid) {
      if (preview.layer === 'floor') {
        world.floors[preview.key] = preview.placeType;
      } else if (preview.layer === 'roof') {
        world.roofs[preview.key] = preview.placeType;
      } else {
        const newObj = makeObject(preview.placeType, preview.gx, preview.gy);
        if (newObj) world.objects.push(newObj);
      }
      consumeItem(itemId, 1, player.selectedSlot);
      addParticles(preview.cx, preview.cy, preview.color, 9);
      screenShake = Math.max(screenShake, 0.2);
    } else {
      addFloatingText(player.x, player.y - 24, 'Placement impossible', '#ff7675');
    }
    return;
  }

  // 5. Boire a mains nues pres de l'eau
  if (nearWater && player.thirst < player.maxThirst) {
    player.thirst = Math.min(player.maxThirst, player.thirst + 32);
    addParticles(player.x, player.y, '#4ba8f5', 10);
    addFloatingText(player.x, player.y - 24, '+32 Soif', '#74c0fc');
  }
}

function handleInteractKey() {
  if (isDead || mode !== 'playing') return;
  if (invOpen) {
    closeInventory();
    return;
  }

  // 1. Etabli ou Porte a proximite
  const nearObj = findNearestInteractable(world, player.x, player.y, 72);
  if (nearObj) {
    if (nearObj.type === 'workbench') {
      openInventory('workbench');
      return;
    }
    if (nearObj.type === 'wood_door') {
      nearObj.open = !nearObj.open;
      nearObj.solid = !nearObj.open;
      addParticles(nearObj.x, nearObj.y, '#8a582b', 4);
      return;
    }
  }

  // 2. Sinon : boire / remplir gourde / utiliser l'objet en main
  useSelectedItem();
}

// ==================== BOUCLE DE JEU ====================
function update(dt, now) {
  if (mode === 'menu') {
    const center = (MAP_SIZE / 2) * TILE_SIZE;
    camera.zoom = 1.25;
    camera.x = center + Math.cos(now * 0.00025) * 200;
    camera.y = center + Math.sin(now * 0.0002) * 150;
    drawLogoEmblem(logoCanvas, now);
    return;
  }

  if (isDead) return;

  // Cycle Jour / Nuit (~95s)
  timeOfDay += dt / 95;
  if (timeOfDay >= 1) {
    timeOfDay -= 1;
    dayCount++;
  }
  const isNight = timeOfDay > 0.54 && timeOfDay < 0.90;
  const phase = timeOfDay < 0.45 ? 'Jour' : timeOfDay < 0.55 ? 'Crepuscule' : timeOfDay < 0.90 ? 'Nuit' : 'Aube';
  dayInfo.textContent = `Jour ${dayCount} - ${phase}`;

  // Mouvement (bloque si inventaire ouvert)
  if (!invOpen) {
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const nx = player.x + dx * player.speed * dt;
      const ny = player.y + dy * player.speed * dt;
      if (!isBlocked(world, nx, player.y, player.radius)) player.x = nx;
      if (!isBlocked(world, player.x, ny, player.radius)) player.y = ny;
    }

    const wm = screenToWorld(mouse.x, mouse.y);
    player.angle = Math.atan2(wm.y - player.y, wm.x - player.x);
    if (mouse.down) performAttack();
  }

  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 2.8);

  // Detection d'interieur (sous un toit) -> fondu du toit + zoom interieur
  const pgx = Math.floor(player.x / TILE_SIZE);
  const pgy = Math.floor(player.y / TILE_SIZE);
  const underRoof = Boolean(world.roofs[`${pgx},${pgy}`]);

  if (underRoof) {
    activeRoofKeys = getConnectedRoofKeys(world, pgx, pgy);
    roofAlpha = Math.max(0, roofAlpha - dt * 5.5);
  } else {
    roofAlpha = Math.min(1, roofAlpha + dt * 4.5);
    if (roofAlpha >= 0.99) activeRoofKeys = new Set();
  }

  const targetZoom = underRoof ? INDOOR_ZOOM : BASE_ZOOM;
  camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 5.5);

  // Faim, Soif, Vie
  player.hunger = Math.max(0, player.hunger - dt * 0.65);
  player.thirst = Math.max(0, player.thirst - dt * 0.95);
  if (player.hunger === 0) player.hp = Math.max(0, player.hp - dt * 3.5);
  if (player.thirst === 0) player.hp = Math.max(0, player.hp - dt * 4.5);

  hpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
  hungerBar.style.width = `${(player.hunger / player.maxHunger) * 100}%`;
  thirstBar.style.width = `${(player.thirst / player.maxThirst) * 100}%`;

  // Prompt contextuel (Etabli, Porte, Eau)
  if (!invOpen) {
    const nearObj = findNearestInteractable(world, player.x, player.y, 72);
    const nearWater = isNearWater(world, player.x, player.y);
    if (nearObj && nearObj.type === 'workbench') {
      contextPrompt.textContent = 'E : Ouvrir l Etabli';
      contextPrompt.classList.remove('hidden');
    } else if (nearObj && nearObj.type === 'wood_door') {
      contextPrompt.textContent = nearObj.open ? 'E : Fermer la porte' : 'E : Ouvrir la porte';
      contextPrompt.classList.remove('hidden');
    } else if (nearWater) {
      if (player.heldItemId === 'canteen_empty') {
        contextPrompt.textContent = 'E / Clic Droit : Remplir la Gourde';
        contextPrompt.classList.remove('hidden');
      } else if (!player.heldItemId || ITEMS[player.heldItemId].type === 'tool' || ITEMS[player.heldItemId].type === 'resource') {
        contextPrompt.textContent = 'E / Clic Droit : Boire de l eau';
        contextPrompt.classList.remove('hidden');
      } else {
        contextPrompt.classList.add('hidden');
      }
    } else {
      contextPrompt.classList.add('hidden');
    }
  } else {
    contextPrompt.classList.add('hidden');
  }

  if (player.hp <= 0) {
    isDead = true;
    closeInventory();
    gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}.`;
    gameoverScreen.classList.remove('hidden');
    return;
  }

  // Tremblement des objets + braises des feux de camp
  emberTimer -= dt;
  for (const obj of world.objects) {
    if (obj.shakeTimer > 0) obj.shakeTimer = Math.max(0, obj.shakeTimer - dt);
    if (obj.type === 'campfire' && emberTimer <= 0 && Math.random() < 0.5) {
      addParticles(obj.x + (Math.random() - 0.5) * 10, obj.y - 4, Math.random() < 0.5 ? '#ff9f43' : '#ffd166', 1, true);
    }
  }
  if (emberTimer <= 0) emberTimer = 0.16;

  // Monstres nocturnes
  if (isNight) {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && world.mobs.length < 8) {
      spawnMob(world, player);
      spawnTimer = 4.5;
    }
  } else {
    for (let i = world.mobs.length - 1; i >= 0; i--) {
      world.mobs[i].hp -= dt * 25;
      if (world.mobs[i].hp <= 0) world.mobs.splice(i, 1);
    }
  }

  for (const mob of world.mobs) {
    if (mob.hurtTimer > 0) mob.hurtTimer -= dt;
    if (mob.attackCooldown > 0) mob.attackCooldown -= dt;

    const dist = Math.hypot(player.x - mob.x, player.y - mob.y);
    mob.angle = Math.atan2(player.y - mob.y, player.x - mob.x);
    if (dist > 22) {
      const nx = mob.x + Math.cos(mob.angle) * mob.speed * dt;
      const ny = mob.y + Math.sin(mob.angle) * mob.speed * dt;
      if (!isBlocked(world, nx, mob.y, mob.radius)) mob.x = nx;
      if (!isBlocked(world, mob.x, ny, mob.radius)) mob.y = ny;
    } else if (mob.attackCooldown <= 0) {
      player.hp = Math.max(0, player.hp - 12);
      player.hurtTimer = 0.22;
      screenShake = Math.max(screenShake, 0.55);
      mob.attackCooldown = 1.0;
      addFloatingText(player.x, player.y - 20, '-12', '#ff7675');
    }
  }

  // Arcs de frappe, particules, textes
  for (let i = world.slashes.length - 1; i >= 0; i--) {
    world.slashes[i].life -= dt;
    if (world.slashes[i].life <= 0) world.slashes.splice(i, 1);
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floatingTexts.length - 1; i >= 0; i--) {
    const ft = world.floatingTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt;
    if (ft.life <= 0) world.floatingTexts.splice(i, 1);
  }

  // Camera fluide centree sur le joueur
  camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
  camera.y += (player.y - camera.y) * Math.min(1, dt * 8);
}

// ==================== EVENEMENTS ====================
window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (mode !== 'playing') {
    if (e.code === 'Escape') {
      settingsModal.classList.add('hidden');
      changelogModal.classList.add('hidden');
    }
    return;
  }

  // Tab ou I pour ouvrir/fermer l'inventaire
  if (e.code === 'Tab' || e.code === 'KeyI') {
    e.preventDefault();
    if (invOpen) closeInventory();
    else openInventory('hand');
    return;
  }

  if (e.code === 'Escape') {
    if (invOpen) closeInventory();
    return;
  }

  if (e.code === 'KeyE') {
    handleInteractKey();
    return;
  }

  if (!invOpen && e.code.startsWith('Digit')) {
    const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
    if (idx >= 0 && idx < 6) {
      player.selectedSlot = idx;
      refreshInventoryUI();
    }
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
canvas.addEventListener('mousedown', e => {
  if (mode !== 'playing' || invOpen) return;
  if (e.button === 0) mouse.down = true;
  if (e.button === 2) useSelectedItem();
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) mouse.down = false;
});
canvas.addEventListener('wheel', e => {
  if (mode !== 'playing' || invOpen) return;
  const dir = e.deltaY > 0 ? 1 : -1;
  player.selectedSlot = (player.selectedSlot + dir + 6) % 6;
  refreshInventoryUI();
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

// Boutons UI
document.getElementById('btn-play').onclick = startGame;
document.getElementById('btn-settings').onclick = () => settingsModal.classList.remove('hidden');
document.getElementById('btn-changelog').onclick = () => changelogModal.classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

document.getElementById('inv-toggle').onclick = () => {
  if (invOpen) closeInventory();
  else openInventory('hand');
};
document.getElementById('inv-close').onclick = closeInventory;
document.getElementById('restart-btn').onclick = startGame;
document.getElementById('menu-return-btn').onclick = returnToMenu;

// Demarrage
initWorldAndPlayer();
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  const preview = mode === 'playing' && !isDead && !invOpen ? getBuildPreview() : null;
  renderGame(ctx, canvas, {
    world,
    player,
    camera,
    timeOfDay,
    now,
    shake: screenShake,
    preview,
    isMenu: mode === 'menu',
    activeRoofKeys,
    roofAlpha,
    holdingRoof: player.heldItemId === 'wood_roof'
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
