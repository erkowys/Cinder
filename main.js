import { TILE_SIZE, MAP_SIZE, ITEMS, RECIPES, PLAYER_STRUCTURES } from './data.js';
import {
  createWorld, makeObject, createCorpse, syncNextObjId,
  getTileAt, isBlocked, isNearWater, findNearestWorkbench,
  findNearestInteractable, findBedAtPoint, hasWallBetween,
  getConnectedRoofKeys, checkEnclosedIndoors, computeZombieFlowField,
  getFlowDirection, findSiegeTarget, findNearbyZombieForRaid, spawnMobAroundPlayer
} from './world.js';
import { drawItemSprite, drawHudIcon, drawDayNightClock, drawLogoEmblem } from './sprites.js';
import { playSfx, isSoundEnabled, setSoundEnabled } from './audio.js';
import { renderGame, renderMinimap } from './render.js';

const SAVE_KEY = 'cinder_save_v06';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('main-menu');
const btnContinue = document.getElementById('btn-continue');
const logoCanvas = document.getElementById('logo-canvas');
const gameUI = document.getElementById('game-ui');
const lowHpVignette = document.getElementById('low-hp-vignette');

const settingsModal = document.getElementById('settings-modal');
const changelogModal = document.getElementById('changelog-modal');
const settingSoundBtn = document.getElementById('setting-sound-btn');
const settingMinimapBtn = document.getElementById('setting-minimap-btn');

const statHp = document.getElementById('stat-hp');
const statHunger = document.getElementById('stat-hunger');
const statThirst = document.getElementById('stat-thirst');
const hpBar = document.getElementById('hp-bar');
const hungerBar = document.getElementById('hunger-bar');
const thirstBar = document.getElementById('thirst-bar');
const clockCanvas = document.getElementById('clock-canvas');
const dayInfo = document.getElementById('day-info');
const minimapWrap = document.getElementById('minimap-wrap');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapBiome = document.getElementById('minimap-biome');
const contextPrompt = document.getElementById('context-prompt');
const hotbarEl = document.getElementById('hotbar');

const invOverlay = document.getElementById('inventory-overlay');
const invTitle = document.getElementById('inv-title');
const craftSectionTitle = document.getElementById('craft-section-title');
const craftTabsEl = document.getElementById('craft-tabs');
const bagGrid = document.getElementById('bag-grid');
const invHotbarGrid = document.getElementById('inv-hotbar-grid');
const craftList = document.getElementById('craft-list');

const corpseOverlay = document.getElementById('corpse-overlay');
const corpseGrid = document.getElementById('corpse-grid');

const pauseOverlay = document.getElementById('pause-overlay');
const pauseSoundBtn = document.getElementById('pause-sound');

const gameoverScreen = document.getElementById('gameover-screen');
const gameoverStats = document.getElementById('gameover-stats');
const tooltipEl = document.getElementById('item-tooltip');

let mode = 'menu';
let paused = false;
let invOpen = false;
let invStation = 'hand'; // 'hand' | 'workbench' | 'combiner'
let craftCategory = 'all';
let pickedSlotIndex = null;
let activeCorpse = null;
let showMinimap = true;

let world, player, camera, dayCount, timeOfDay, isDead, spawnTimer;
let screenShake = 0;
let emberTimer = 0;
let pathTimer = 0;
let autosaveTimer = 0;
let minimapTimer = 0;
let zombieFlowField = null;
let activeRoofKeys = new Set();
let roofAlpha = 1;
let interiorKeys = new Set();
let enclosedAlpha = 0;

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

// ==================== SAUVEGARDE AUTO ====================
function hasSave() {
  try { return Boolean(localStorage.getItem(SAVE_KEY)); } catch { return false; }
}

function saveGame(showFeedback = false) {
  if (mode !== 'playing' || !world || !player) return;
  try {
    const payload = {
      dayCount,
      timeOfDay,
      isDead,
      player: {
        x: player.x,
        y: player.y,
        hp: player.hp,
        hunger: player.hunger,
        thirst: player.thirst,
        slots: player.slots,
        selectedSlot: player.selectedSlot,
        spawnX: player.spawnX,
        spawnY: player.spawnY,
        spawnBedId: player.spawnBedId
      },
      world: {
        seed: world.seed,
        profileName: world.profileName,
        spawnX: world.spawnX,
        spawnY: world.spawnY,
        tiles: world.tiles,
        decor: world.decor,
        floors: world.floors,
        roofs: world.roofs,
        objects: world.objects,
        corpses: world.corpses,
        mobs: world.mobs
      }
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    updateContinueButton();
    if (showFeedback) addFloatingText(player.x, player.y - 28, 'Partie sauvegardee', '#72e69b');
  } catch {}
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);

    world = {
      ...data.world,
      projectiles: [],
      footprints: [],
      particles: [],
      slashes: [],
      floatingTexts: []
    };
    syncNextObjId(world.objects, world.corpses);

    player = {
      x: data.player.x,
      y: data.player.y,
      speed: 175,
      radius: 14,
      angle: 0,
      hp: data.player.hp,
      maxHp: 100,
      hunger: data.player.hunger,
      maxHunger: 100,
      thirst: data.player.thirst,
      maxThirst: 100,
      swingTimer: 0,
      attackCooldown: 0,
      hurtTimer: 0,
      stepDist: 0,
      stepSide: 1,
      slots: data.player.slots,
      selectedSlot: data.player.selectedSlot || 0,
      spawnX: data.player.spawnX ?? world.spawnX,
      spawnY: data.player.spawnY ?? world.spawnY,
      spawnBedId: data.player.spawnBedId ?? null,
      get heldItemId() {
        const s = this.slots[this.selectedSlot];
        return s ? s.id : null;
      }
    };

    camera = { x: player.x, y: player.y, zoom: BASE_ZOOM };
    dayCount = data.dayCount || 1;
    timeOfDay = data.timeOfDay ?? 0.08;
    isDead = Boolean(data.isDead);
    spawnTimer = 2;
    screenShake = 0;
    paused = false;
    invOpen = false;
    activeCorpse = null;
    pickedSlotIndex = null;
    activeRoofKeys = new Set();
    roofAlpha = 1;
    interiorKeys = new Set();
    enclosedAlpha = 0;
    zombieFlowField = null;

    mode = 'playing';
    minimapBiome.textContent = world.profileName || 'CARTE';
    mainMenu.classList.add('hidden');
    settingsModal.classList.add('hidden');
    changelogModal.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    invOverlay.classList.add('hidden');
    corpseOverlay.classList.add('hidden');
    gameUI.classList.remove('hidden');

    if (isDead) {
      gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}. Votre equipement repose sur votre cadavre.`;
      gameoverScreen.classList.remove('hidden');
    } else {
      gameoverScreen.classList.add('hidden');
    }

    refreshInventoryUI();
    return true;
  } catch {
    return false;
  }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  updateContinueButton();
}

function updateContinueButton() {
  if (hasSave()) {
    btnContinue.classList.remove('hidden');
    document.getElementById('btn-play').classList.remove('primary');
  } else {
    btnContinue.classList.add('hidden');
    document.getElementById('btn-play').classList.add('primary');
  }
}

// ==================== INITIALISATION ====================
function initWorldAndPlayer() {
  world = createWorld();
  const slots = Array(24).fill(null);
  slots[0] = { id: 'berry', count: 2 };

  player = {
    x: world.spawnX,
    y: world.spawnY,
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
    stepDist: 0,
    stepSide: 1,
    slots,
    selectedSlot: 0,
    spawnX: world.spawnX,
    spawnY: world.spawnY,
    spawnBedId: null,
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
  paused = false;
  invOpen = false;
  activeCorpse = null;
  pickedSlotIndex = null;
  activeRoofKeys = new Set();
  roofAlpha = 1;
  interiorKeys = new Set();
  enclosedAlpha = 0;
  zombieFlowField = null;
  minimapBiome.textContent = world.profileName || 'CARTE';

  gameoverScreen.classList.add('hidden');
  invOverlay.classList.add('hidden');
  corpseOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  refreshInventoryUI();
}

function startNewGame() {
  clearSave();
  initWorldAndPlayer();
  mode = 'playing';
  mainMenu.classList.add('hidden');
  settingsModal.classList.add('hidden');
  changelogModal.classList.add('hidden');
  gameUI.classList.remove('hidden');
  saveGame();
}

function returnToMenu() {
  if (mode === 'playing') saveGame();
  mode = 'menu';
  paused = false;
  invOpen = false;
  activeCorpse = null;
  pickedSlotIndex = null;
  hideTooltip();
  gameUI.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  invOverlay.classList.add('hidden');
  corpseOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  mainMenu.classList.remove('hidden');
  updateContinueButton();
}

function respawnInWorld() {
  if (!isDead) return;
  let rx = player.spawnX;
  let ry = player.spawnY;

  if (player.spawnBedId) {
    const bed = world.objects.find(o => o.id === player.spawnBedId);
    if (bed) {
      rx = bed.x;
      ry = bed.y;
    } else {
      player.spawnBedId = null;
      rx = world.spawnX;
      ry = world.spawnY;
      player.spawnX = rx;
      player.spawnY = ry;
    }
  }

  player.x = rx;
  player.y = ry;
  player.hp = player.maxHp;
  player.hunger = 80;
  player.thirst = 80;
  player.hurtTimer = 0;
  player.slots = Array(24).fill(null);
  player.selectedSlot = 0;
  isDead = false;

  for (const mob of world.mobs) {
    if (Math.hypot(mob.x - rx, mob.y - ry) < 160) {
      const a = Math.atan2(mob.y - ry, mob.x - rx);
      mob.x = rx + Math.cos(a) * 200;
      mob.y = ry + Math.sin(a) * 200;
      mob.aiState = 'wander';
    }
  }

  gameoverScreen.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  refreshInventoryUI();
  addFloatingText(player.x, player.y - 26, 'Reapparu ! Retrouvez votre cadavre', '#f5c378');
  saveGame();
}

// ==================== PAUSE & PARAMETRES ====================
function togglePause() {
  if (mode !== 'playing' || isDead) return;
  if (invOpen) { closeInventory(); return; }
  if (activeCorpse) { closeCorpseModal(); return; }
  paused = !paused;
  mouse.down = false;
  hideTooltip();
  if (paused) {
    saveGame();
    pauseOverlay.classList.remove('hidden');
  } else {
    pauseOverlay.classList.add('hidden');
  }
}

function updateSettingsUI() {
  const sOn = isSoundEnabled();
  settingSoundBtn.textContent = sOn ? 'ACTIVE' : 'COUPE';
  pauseSoundBtn.textContent = sOn ? 'SON : ACTIVE' : 'SON : COUPE';
  settingMinimapBtn.textContent = showMinimap ? 'ACTIVE' : 'MASQUE';
  minimapWrap.classList.toggle('hidden', !showMinimap);
}

// ==================== TOOLTIPS ====================
function showTooltip(itemId, x, y) {
  const item = ITEMS[itemId];
  if (!item) return;

  let statsHtml = '';
  if (item.type === 'tool') {
    const speedTxt = item.cooldown <= 0.16 ? 'Tres rapide' : item.cooldown <= 0.28 ? 'Rapide' : 'Normale';
    statsHtml += `<div class="tt-stat">Puissance : ${item.power} &bull; Vitesse : ${speedTxt}</div>`;
  } else if (item.type === 'food') {
    statsHtml += `<div class="tt-stat">+${item.hunger} Faim &bull; +${item.heal} Vie${item.thirst ? ` &bull; +${item.thirst} Soif` : ''}</div>`;
  } else if (item.type === 'drink') {
    statsHtml += `<div class="tt-stat">+${item.thirst} Soif</div>`;
  } else if (item.hp) {
    statsHtml += `<div class="tt-stat">Resistance : ${item.hp} PV</div>`;
  }

  tooltipEl.innerHTML = `
    <div class="tt-title">${item.name}</div>
    ${statsHtml}
    ${item.info ? `<div class="tt-note">${item.info}</div>` : ''}
  `;
  tooltipEl.classList.remove('hidden');

  const pad = 14;
  let tx = x + pad;
  let ty = y + pad;
  const rect = tooltipEl.getBoundingClientRect();
  if (tx + rect.width > window.innerWidth - 10) tx = x - rect.width - pad;
  if (ty + rect.height > window.innerHeight - 10) ty = y - rect.height - pad;
  tooltipEl.style.left = `${tx}px`;
  tooltipEl.style.top = `${ty}px`;
}

function hideTooltip() {
  tooltipEl.classList.add('hidden');
}

// ==================== INVENTAIRE & TRI ====================
function countItem(id) {
  let total = 0;
  for (const s of player.slots) {
    if (s && s.id === id) total += s.count;
  }
  return total;
}

function addItem(id, amount) {
  const item = ITEMS[id];
  if (!item) return 0;
  let remaining = amount;
  const maxStack = item.maxStack || 64;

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

  for (let i = 0; i < player.slots.length && remaining > 0; i++) {
    if (!player.slots[i]) {
      const add = Math.min(remaining, maxStack);
      player.slots[i] = { id, count: add };
      remaining -= add;
    }
  }

  refreshInventoryUI();
  return amount - remaining;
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

function sortBackpack() {
  const bagItems = [];
  for (let i = 6; i < 24; i++) {
    const s = player.slots[i];
    if (!s) continue;
    const maxStack = ITEMS[s.id]?.maxStack || 64;
    let rem = s.count;
    if (maxStack > 1) {
      for (const existing of bagItems) {
        if (existing.id === s.id && existing.count < maxStack && rem > 0) {
          const add = Math.min(rem, maxStack - existing.count);
          existing.count += add;
          rem -= add;
        }
      }
    }
    while (rem > 0) {
      const take = Math.min(rem, maxStack);
      bagItems.push({ id: s.id, count: take });
      rem -= take;
    }
  }

  bagItems.sort((a, b) => {
    const ia = ITEMS[a.id];
    const ib = ITEMS[b.id];
    if (ia.sortGroup !== ib.sortGroup) return ia.sortGroup - ib.sortGroup;
    return ia.name.localeCompare(ib.name);
  });

  for (let i = 6; i < 24; i++) {
    player.slots[i] = bagItems[i - 6] || null;
  }
  pickedSlotIndex = null;
  playSfx('place');
  refreshInventoryUI();
}

function openInventory(station = 'hand') {
  if (paused || isDead) return;
  closeCorpseModal();
  invOpen = true;
  invStation = station;
  craftCategory = 'all';
  pickedSlotIndex = null;
  mouse.down = false;

  document.querySelectorAll('.craft-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === 'all');
  });

  if (station === 'combiner') {
    invTitle.textContent = 'COMBINEUR & INVENTAIRE';
    craftSectionTitle.textContent = 'RECETTES DE COMBINAISON';
    craftTabsEl.classList.add('hidden');
  } else if (station === 'workbench') {
    invTitle.textContent = 'ETABLI & INVENTAIRE';
    craftSectionTitle.textContent = 'ATELIER DE L ETABLI';
    craftTabsEl.classList.remove('hidden');
  } else {
    invTitle.textContent = 'INVENTAIRE & CRAFT RAPIDE';
    craftSectionTitle.textContent = 'CRAFT A MAIN NUE (APPROCHEZ UN ETABLI POUR PLUS)';
    craftTabsEl.classList.remove('hidden');
  }

  invOverlay.classList.remove('hidden');
  refreshInventoryUI();
}

function closeInventory() {
  invOpen = false;
  pickedSlotIndex = null;
  hideTooltip();
  invOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function openCorpseModal(corpse) {
  if (paused || isDead) return;
  closeInventory();
  activeCorpse = corpse;
  mouse.down = false;
  corpseOverlay.classList.remove('hidden');
  renderCorpseUI();
}

function closeCorpseModal() {
  activeCorpse = null;
  hideTooltip();
  corpseOverlay.classList.add('hidden');
}

function renderCorpseUI() {
  if (!activeCorpse) return;
  corpseGrid.innerHTML = '';

  for (let i = 0; i < 18; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = activeCorpse.items[i];

    if (data && ITEMS[data.id]) {
      const item = ITEMS[data.id];
      const iconCanvas = document.createElement('canvas');
      iconCanvas.width = 34;
      iconCanvas.height = 34;
      iconCanvas.className = 'slot-sprite';
      drawItemSprite(iconCanvas.getContext('2d'), data.id, 34);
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

      slot.onmouseenter = e => showTooltip(data.id, e.clientX, e.clientY);
      slot.onmousemove = e => showTooltip(data.id, e.clientX, e.clientY);
      slot.onmouseleave = hideTooltip;

      slot.onclick = () => {
        const added = addItem(data.id, data.count);
        if (added > 0) {
          data.count -= added;
          if (data.count <= 0) activeCorpse.items.splice(i, 1);
          playSfx('place');
          checkCorpseEmpty();
        } else {
          playSfx('denied');
          addFloatingText(player.x, player.y - 24, 'Inventaire plein', '#ff7675');
        }
      };
    }
    corpseGrid.appendChild(slot);
  }
}

function takeAllFromCorpse() {
  if (!activeCorpse) return;
  let tookAny = false;
  for (let i = activeCorpse.items.length - 1; i >= 0; i--) {
    const data = activeCorpse.items[i];
    const added = addItem(data.id, data.count);
    if (added > 0) {
      tookAny = true;
      data.count -= added;
      if (data.count <= 0) activeCorpse.items.splice(i, 1);
    }
  }
  if (tookAny) {
    playSfx('craft');
    addFloatingText(player.x, player.y - 26, 'Equipement recupere', '#72e69b');
  } else {
    playSfx('denied');
  }
  checkCorpseEmpty();
}

function checkCorpseEmpty() {
  if (!activeCorpse) return;
  if (activeCorpse.items.length === 0) {
    const idx = world.corpses.indexOf(activeCorpse);
    if (idx !== -1) world.corpses.splice(idx, 1);
    closeCorpseModal();
    saveGame();
  } else {
    renderCorpseUI();
  }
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
    const iconSize = isHudHotbar ? 32 : 36;
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = iconSize;
    iconCanvas.height = iconSize;
    iconCanvas.className = 'slot-sprite';
    drawItemSprite(iconCanvas.getContext('2d'), data.id, iconSize);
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

    slot.onmouseenter = e => showTooltip(data.id, e.clientX, e.clientY);
    slot.onmousemove = e => showTooltip(data.id, e.clientX, e.clientY);
    slot.onmouseleave = hideTooltip;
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
  hotbarEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    hotbarEl.appendChild(buildSlotElement(i, true));
  }

  if (!invOpen) return;

  bagGrid.innerHTML = '';
  for (let i = 6; i < 24; i++) {
    bagGrid.appendChild(buildSlotElement(i, false));
  }

  invHotbarGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    invHotbarGrid.appendChild(buildSlotElement(i, false));
  }

  craftList.innerHTML = '';
  const visibleRecipes = RECIPES.filter(r => {
    if (invStation === 'combiner') return r.station === 'combiner';
    if (invStation === 'workbench') {
      if (r.station !== 'workbench' && r.station !== 'hand') return false;
    } else {
      if (r.station !== 'hand') return false;
    }
    if (craftCategory !== 'all' && r.category !== craftCategory) return false;
    return true;
  });

  visibleRecipes.sort((a, b) => {
    if (invStation === 'workbench' && a.station !== b.station) {
      return a.station === 'workbench' ? -1 : 1;
    }
    return 0;
  });

  for (const r of visibleRecipes) {
    const outItem = ITEMS[r.output];
    const canCraft = Object.entries(r.cost).every(([k, v]) => countItem(k) >= v);

    const card = document.createElement('div');
    card.className = 'recipe-card ' + (canCraft ? 'craftable' : 'locked');

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 42;
    iconCanvas.height = 42;
    iconCanvas.className = 'recipe-icon';
    drawItemSprite(iconCanvas.getContext('2d'), r.output, 42);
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
      mini.width = 16;
      mini.height = 16;
      drawItemSprite(mini.getContext('2d'), matId, 16);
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
    tag.textContent = invStation === 'combiner' ? 'COMBINER' : 'CRAFT';
    card.appendChild(tag);

    if (canCraft) {
      card.onclick = () => {
        for (const [k, v] of Object.entries(r.cost)) consumeItem(k, v);
        addItem(r.output, r.amount);
        playSfx('craft');
        addFloatingText(player.x, player.y - 26, `+${r.amount} ${outItem.name}`, '#f5c378');
        saveGame();
      };
    }

    craftList.appendChild(card);
  }
}

// ==================== EFFETS, PROJECTILES & COMBAT ====================
function addFloatingText(x, y, text, color = '#fff', small = false) {
  world.floatingTexts.push({ x, y, text, color, small, life: small ? 0.75 : 1.0, maxLife: small ? 0.75 : 1.0 });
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

function addFootprint(x, y, angle, isMob = false) {
  if (world.footprints.length > 140) world.footprints.shift();
  world.footprints.push({ x, y, angle, isMob, life: 4.5, maxLife: 4.5 });
}

function spawnArrow(owner, x, y, angle, damage, speed = 440) {
  world.projectiles.push({
    owner,
    x: x + Math.cos(angle) * 16,
    y: y + Math.sin(angle) * 16,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    damage,
    life: 1.35
  });
}

function handleMobDeath(mob, idx) {
  world.mobs.splice(idx, 1);
  screenShake = Math.max(screenShake, 0.55);
  if (mob.mobType === 'skeleton') {
    playSfx('bone');
    addParticles(mob.x, mob.y, '#e8e0d0', 14);
    addItem('bone', 1);
    addFloatingText(mob.x, mob.y - 24, '+1 Os', '#f2ece1');
    if (Math.random() < 0.05) {
      addItem('bow', 1);
      addFloatingText(mob.x, mob.y - 42, '+1 Arc !', '#ffd166');
    }
    if (Math.random() < 0.05) {
      addItem('arrow', 4);
      addFloatingText(mob.x, mob.y - 56, '+4 Fleches !', '#ffd166');
    }
  } else {
    addParticles(mob.x, mob.y, '#35542d', 12);
  }
}

function performAttack() {
  if (isDead || paused || invOpen || activeCorpse || player.attackCooldown > 0) return;

  const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
  const cd = (held && held.cooldown) ? held.cooldown : 0.28;

  // Tir a l'Arc
  if (held && held.toolType === 'bow') {
    player.attackCooldown = cd;
    if (countItem('arrow') <= 0) {
      playSfx('denied');
      addFloatingText(player.x, player.y - 24, 'Plus de fleches', '#ff7675', true);
      return;
    }
    consumeItem('arrow', 1);
    player.swingTimer = 0.12;
    spawnArrow('player', player.x, player.y, player.angle, held.power, 480);
    playSfx('bow');
    return;
  }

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
    if (mob.spawnTimer > 0) continue;
    if (Math.hypot(mob.x - hitX, mob.y - hitY) < mob.radius + 24) {
      if (hasWallBetween(world, player.x, player.y, mob.x, mob.y)) continue;

      let dmg = 10;
      if (held && (held.toolType === 'sword' || held.toolType === 'dagger')) {
        dmg = held.power;
      } else if (held && held.type === 'tool') {
        dmg = 14;
      }
      mob.hp -= dmg;
      mob.hurtTimer = 0.14;
      mob.aiState = 'chase';
      mob.loseAggroTimer = 0;
      screenShake = Math.max(screenShake, isDagger ? 0.22 : 0.42);
      playSfx(mob.mobType === 'skeleton' ? 'bone' : 'hitMob');

      const kbDist = isDagger ? 11 : 22;
      const kbAngle = Math.atan2(mob.y - player.y, mob.x - player.x);
      const nx = mob.x + Math.cos(kbAngle) * kbDist;
      const ny = mob.y + Math.sin(kbAngle) * kbDist;
      if (!isBlocked(world, nx, ny, mob.radius)) {
        mob.x = nx;
        mob.y = ny;
      }
      addParticles(mob.x, mob.y, mob.mobType === 'skeleton' ? '#e8e0d0' : '#e74c3c', 7);
      addFloatingText(mob.x, mob.y - 20, `-${dmg}`, isDagger ? '#ffd166' : '#ff7675');
      if (mob.hp <= 0) handleMobDeath(mob, i);
      return;
    }
  }

  // 2. Ressources naturelles (constructions protegees : X pour demonter)
  for (let i = world.objects.length - 1; i >= 0; i--) {
    const obj = world.objects[i];
    if (PLAYER_STRUCTURES.has(obj.type)) continue;

    if (Math.hypot(obj.x - hitX, obj.y - hitY) < obj.radius + 22) {
      if (hasWallBetween(world, player.x, player.y, obj.x, obj.y)) continue;

      if (obj.type === 'rock' && (!held || held.toolType !== 'pick')) {
        obj.shakeTimer = 0.12;
        playSfx('denied');
        addParticles(obj.x, obj.y, '#7f8c8d', 3);
        addFloatingText(obj.x, obj.y - 20, 'Pioche requise', '#ff7675');
        return;
      }

      if (obj.type === 'big_tree' && (!held || held.toolType !== 'axe')) {
        obj.shakeTimer = 0.12;
        playSfx('denied');
        addParticles(obj.x, obj.y, '#5e391c', 3);
        addFloatingText(obj.x, obj.y - 26, 'Hache requise', '#ff7675');
        return;
      }

      let dmg = 10;
      if (held && held.type === 'tool') {
        if (held.toolType === 'dagger' && obj.type === 'bush') dmg = held.bushPower || 25;
        else if (held.toolType === 'axe' && (obj.type === 'tree' || obj.type === 'big_tree')) dmg = held.power;
        else if (held.toolType === 'pick' && obj.type === 'rock') dmg = held.power;
        else dmg = 12;
      }

      obj.hp -= dmg;
      obj.shakeTimer = 0.18;
      screenShake = Math.max(screenShake, 0.24);

      if (obj.type === 'rock') playSfx('stone');
      else if (obj.type === 'bush') playSfx('bush');
      else playSfx('wood');

      const pColor = obj.type === 'rock' ? '#95a5a6' : obj.type === 'bush' ? '#2ecc71' : '#8b5a2b';
      addParticles(obj.x, obj.y, pColor, 7);

      if (obj.hp <= 0) {
        screenShake = Math.max(screenShake, 0.5);
        addItem(obj.drop, obj.dropAmount);
        addFloatingText(obj.x, obj.y - 16, `+${obj.dropAmount} ${ITEMS[obj.drop].name}`, '#ffeaa7');

        if (obj.type === 'rock' && Math.random() < 0.30) {
          addItem('flint', 1);
          addFloatingText(obj.x, obj.y - 34, '+1 Silex', '#a4b0be');
        }

        world.objects.splice(i, 1);
        zombieFlowField = null;
      }
      return;
    }
  }

  playSfx(isDagger ? 'dagger' : 'slash');
}

// ==================== CONSTRUCTION, DEMONTAGE (X) & INTERACTIONS ====================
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
    const existing = world.floors[key];
    const exType = existing ? (typeof existing === 'string' ? existing : existing.type) : null;
    valid = valid && (!exType || (exType === 'wood_floor' && item.placeType === 'stone_floor'));
  } else if (item.layer === 'roof') {
    const existing = world.roofs[key];
    const exType = existing ? (typeof existing === 'string' ? existing : existing.type) : null;
    valid = valid && (!exType || (exType === 'wood_roof' && item.placeType === 'stone_roof'));
  } else {
    const nonBlocking = item.placeType === 'bed' || item.placeType === 'bone_torch' || item.placeType === 'campfire';
    const notOnPlayer = nonBlocking ? true : Math.hypot(cx - player.x, cy - player.y) >= 28;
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

function dismantleUnderMouse() {
  if (isDead || paused || invOpen || activeCorpse) return;
  const wm = screenToWorld(mouse.x, mouse.y);
  if (Math.hypot(wm.x - player.x, wm.y - player.y) > 155) {
    addFloatingText(player.x, player.y - 24, 'Trop loin', '#ff7675', true);
    return;
  }
  const gx = Math.floor(wm.x / TILE_SIZE);
  const gy = Math.floor(wm.y / TILE_SIZE);
  const key = `${gx},${gy}`;
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  const objIdx = world.objects.findIndex(o => o.gx === gx && o.gy === gy && PLAYER_STRUCTURES.has(o.type));
  if (objIdx !== -1) {
    const obj = world.objects[objIdx];
    addItem(obj.drop, obj.dropAmount);
    if (obj.type === 'bed' && player.spawnBedId === obj.id) {
      player.spawnBedId = null;
      player.spawnX = world.spawnX;
      player.spawnY = world.spawnY;
    }
    world.objects.splice(objIdx, 1);
    zombieFlowField = null;
    playSfx(obj.type.startsWith('stone') || obj.type === 'combiner' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[obj.drop]?.color || '#8b5a2b', 7);
    addFloatingText(cx, cy - 14, `+1 ${ITEMS[obj.drop].name}`, '#ffeaa7');
    return;
  }

  if (world.roofs[key]) {
    const rf = world.roofs[key];
    const rType = typeof rf === 'string' ? rf : rf.type;
    delete world.roofs[key];
    addItem(rType, 1);
    playSfx(rType === 'stone_roof' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[rType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[rType].name}`, '#ffeaa7');
    return;
  }

  if (world.floors[key]) {
    const fl = world.floors[key];
    const fType = typeof fl === 'string' ? fl : fl.type;
    delete world.floors[key];
    addItem(fType, 1);
    playSfx(fType === 'stone_floor' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[fType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[fType].name}`, '#ffeaa7');
  }
}

function useSelectedItem(allowBedClick = false) {
  if (isDead || paused || mode !== 'playing' || invOpen || activeCorpse) return;

  const itemId = player.heldItemId;
  const item = itemId ? ITEMS[itemId] : null;
  const nearWater = isNearWater(world, player.x, player.y);

  if (allowBedClick && (!item || item.type !== 'placeable')) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const bed = findBedAtPoint(world, wm.x, wm.y, player.x, player.y);
    if (bed) {
      player.spawnX = bed.x;
      player.spawnY = bed.y;
      player.spawnBedId = bed.id;
      playSfx('bed');
      addParticles(bed.x, bed.y, '#f5c378', 10, true);
      addFloatingText(bed.x, bed.y - 26, 'Spawn point ajoute au lit', '#72e69b');
      saveGame();
      return;
    }
  }

  if (item && item.type === 'canteen_empty') {
    if (nearWater) {
      consumeItem('canteen_empty', 1, player.selectedSlot);
      addItem('canteen_full', 1);
      playSfx('drink');
      addParticles(player.x, player.y, '#4ba8f5', 10);
      addFloatingText(player.x, player.y - 24, 'Gourde remplie', '#74c0fc');
    } else {
      playSfx('denied');
      addFloatingText(player.x, player.y - 24, 'Approchez de l eau', '#74c0fc');
    }
    return;
  }

  if (item && item.type === 'drink') {
    if (player.thirst >= player.maxThirst) return;
    player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    consumeItem('canteen_full', 1, player.selectedSlot);
    addItem('canteen_empty', 1);
    playSfx('drink');
    addParticles(player.x, player.y, '#4ba8f5', 8);
    addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif`, '#74c0fc');
    return;
  }

  if (item && item.type === 'food') {
    if (player.hunger >= player.maxHunger && player.hp >= player.maxHp) return;
    player.hunger = Math.min(player.maxHunger, player.hunger + item.hunger);
    if (item.thirst) player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    player.hp = Math.min(player.maxHp, player.hp + item.heal);
    consumeItem(itemId, 1, player.selectedSlot);
    playSfx('bush');
    addFloatingText(player.x, player.y - 22, `+${item.hunger} Faim`, '#fab1a0');
    return;
  }

  if (item && item.type === 'placeable') {
    const preview = getBuildPreview();
    if (preview && preview.valid) {
      if (preview.layer === 'floor') {
        const old = world.floors[preview.key];
        if (old) addItem(typeof old === 'string' ? old : old.type, 1);
        const hp = item.hp || 100;
        world.floors[preview.key] = { type: preview.placeType, hp, maxHp: hp };
      } else if (preview.layer === 'roof') {
        const old = world.roofs[preview.key];
        if (old) addItem(typeof old === 'string' ? old : old.type, 1);
        const hp = item.hp || 100;
        world.roofs[preview.key] = { type: preview.placeType, hp, maxHp: hp };
      } else {
        const newObj = makeObject(preview.placeType, preview.gx, preview.gy);
        if (newObj) world.objects.push(newObj);
      }
      consumeItem(itemId, 1, player.selectedSlot);
      playSfx(preview.placeType.startsWith('stone') || preview.placeType === 'combiner' ? 'stone' : 'place');
      addParticles(preview.cx, preview.cy, preview.color, 9);
      screenShake = Math.max(screenShake, 0.2);
      zombieFlowField = null;
    } else {
      playSfx('denied');
      addFloatingText(player.x, player.y - 24, 'Placement impossible', '#ff7675', true);
    }
    return;
  }

  if (nearWater && player.thirst < player.maxThirst) {
    player.thirst = Math.min(player.maxThirst, player.thirst + 32);
    playSfx('drink');
    addParticles(player.x, player.y, '#4ba8f5', 10);
    addFloatingText(player.x, player.y - 24, '+32 Soif', '#74c0fc');
  }
}

// Touche E : Cadavre, Combineur, Porte, Eau
function handleInteractKey() {
  if (isDead || paused || mode !== 'playing') return;
  if (invOpen) { closeInventory(); return; }
  if (activeCorpse) { closeCorpseModal(); return; }

  const near = findNearestInteractable(world, player.x, player.y, 74);
  if (near) {
    if (near.kind === 'corpse') {
      openCorpseModal(near.ref);
      return;
    }
    if (near.kind === 'combiner') {
      openInventory('combiner');
      return;
    }
    if (near.kind === 'door') {
      const door = near.ref;
      if (door.open) {
        const playerBlocking = Math.hypot(player.x - door.x, player.y - door.y) < (player.radius + door.radius + 4);
        const mobBlocking = world.mobs.some(m => Math.hypot(m.x - door.x, m.y - door.y) < (m.radius + door.radius + 2));
        if (playerBlocking || mobBlocking) {
          addFloatingText(door.x, door.y - 22, 'Passage bloque', '#cbb9a8', true);
          return;
        }
      }
      door.open = !door.open;
      door.solid = !door.open;
      playSfx('door');
      addParticles(door.x, door.y, door.type === 'stone_door' ? '#7f8c8d' : '#8a582b', 4);
      zombieFlowField = null;
      return;
    }
  }

  if (isNearWater(world, player.x, player.y)) {
    const itemId = player.heldItemId;
    if (itemId === 'canteen_empty') {
      consumeItem('canteen_empty', 1, player.selectedSlot);
      addItem('canteen_full', 1);
      playSfx('drink');
      addParticles(player.x, player.y, '#4ba8f5', 10);
      addFloatingText(player.x, player.y - 24, 'Gourde remplie', '#74c0fc');
    } else if (player.thirst < player.maxThirst) {
      player.thirst = Math.min(player.maxThirst, player.thirst + 32);
      playSfx('drink');
      addParticles(player.x, player.y, '#4ba8f5', 10);
      addFloatingText(player.x, player.y - 24, '+32 Soif', '#74c0fc');
    }
  }
}

function toggleSmartInventory() {
  if (invOpen) {
    closeInventory();
  } else {
    const nearBench = findNearestWorkbench(world, player.x, player.y, 86);
    openInventory(nearBench ? 'workbench' : 'hand');
  }
}

// ==================== BOUCLE PRINCIPALE ====================
function update(dt, now) {
  if (mode === 'menu') {
    camera.zoom = 1.25;
    camera.x = world.spawnX + Math.cos(now * 0.00025) * 200;
    camera.y = world.spawnY + Math.sin(now * 0.0002) * 150;
    drawLogoEmblem(logoCanvas, now);
    return;
  }

  if (isDead || paused) return;

  autosaveTimer += dt;
  if (autosaveTimer >= 10) {
    autosaveTimer = 0;
    saveGame();
  }

  timeOfDay += dt / 95;
  if (timeOfDay >= 1) {
    timeOfDay -= 1;
    dayCount++;
  }
  const isNight = timeOfDay > 0.54 && timeOfDay < 0.90;
  const phase = timeOfDay < 0.45 ? 'Jour' : timeOfDay < 0.55 ? 'Crepuscule' : timeOfDay < 0.90 ? 'Nuit' : 'Aube';
  dayInfo.textContent = `Jour ${dayCount} - ${phase}`;
  drawDayNightClock(clockCanvas, timeOfDay);

  const uiBusy = invOpen || Boolean(activeCorpse);

  if (!uiBusy) {
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const oldX = player.x;
      const oldY = player.y;
      const nx = player.x + dx * player.speed * dt;
      const ny = player.y + dy * player.speed * dt;
      if (!isBlocked(world, nx, player.y, player.radius)) player.x = nx;
      if (!isBlocked(world, player.x, ny, player.radius)) player.y = ny;

      const movedDist = Math.hypot(player.x - oldX, player.y - oldY);
      if (movedDist > 0.1) {
        player.stepDist += movedDist;
        const pKey = `${Math.floor(player.x / TILE_SIZE)},${Math.floor(player.y / TILE_SIZE)}`;
        if (player.stepDist >= 16 && getTileAt(world, player.x, player.y) === 1 && !world.floors[pKey]) {
          player.stepDist = 0;
          player.stepSide *= -1;
          const moveAng = Math.atan2(dy, dx);
          const sideX = Math.cos(moveAng + Math.PI / 2) * 4 * player.stepSide;
          const sideY = Math.sin(moveAng + Math.PI / 2) * 4 * player.stepSide;
          addFootprint(player.x + sideX, player.y + sideY + 6, moveAng, false);
        }
      }
    }

    const wm = screenToWorld(mouse.x, mouse.y);
    player.angle = Math.atan2(wm.y - player.y, wm.x - player.x);
    if (mouse.down) performAttack();
  }

  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 2.8);

  // Toit dynamique + vision reduite exterieure si interieur clos + zoom interieur
  const pgx = Math.floor(player.x / TILE_SIZE);
  const pgy = Math.floor(player.y / TILE_SIZE);
  const underRoof = Boolean(world.roofs[`${pgx},${pgy}`]);

  if (underRoof) {
    activeRoofKeys = getConnectedRoofKeys(world, pgx, pgy);
    roofAlpha = Math.max(0, roofAlpha - dt * 5.5);

    const enc = checkEnclosedIndoors(world, activeRoofKeys);
    interiorKeys = enc.interiorKeys;
    if (enc.enclosed) {
      enclosedAlpha = Math.min(1, enclosedAlpha + dt * 4.5);
    } else {
      enclosedAlpha = Math.max(0, enclosedAlpha - dt * 5.0);
    }
  } else {
    roofAlpha = Math.min(1, roofAlpha + dt * 4.5);
    enclosedAlpha = Math.max(0, enclosedAlpha - dt * 5.0);
    if (roofAlpha >= 0.99) activeRoofKeys = new Set();
    if (enclosedAlpha <= 0.01) interiorKeys = new Set();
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

  statHp.classList.toggle('critical', player.hp <= 25);
  statHunger.classList.toggle('critical', player.hunger <= 20);
  statThirst.classList.toggle('critical', player.thirst <= 20);
  lowHpVignette.classList.toggle('hidden', player.hp > 25);

  // Prompt contextuel
  if (!uiBusy) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const heldItem = player.heldItemId ? ITEMS[player.heldItemId] : null;
    const hoverBed = (!heldItem || heldItem.type !== 'placeable')
      ? findBedAtPoint(world, wm.x, wm.y, player.x, player.y)
      : null;
    const nearBench = findNearestWorkbench(world, player.x, player.y, 86);
    const near = findNearestInteractable(world, player.x, player.y, 74);
    const nearWater = isNearWater(world, player.x, player.y);

    if (hoverBed) {
      contextPrompt.textContent = 'Clic Droit : Definir le point de spawn sur ce lit';
      contextPrompt.classList.remove('hidden');
    } else if (near && near.kind === 'corpse') {
      contextPrompt.textContent = 'E : Fouiller le cadavre';
      contextPrompt.classList.remove('hidden');
    } else if (near && near.kind === 'combiner') {
      contextPrompt.textContent = 'E : Ouvrir le Combineur';
      contextPrompt.classList.remove('hidden');
    } else if (near && near.kind === 'door') {
      contextPrompt.textContent = near.ref.open ? 'E : Fermer la porte' : 'E : Ouvrir la porte';
      contextPrompt.classList.remove('hidden');
    } else if (nearBench) {
      contextPrompt.textContent = 'Tab / I : Ouvrir l Etabli';
      contextPrompt.classList.remove('hidden');
    } else if (nearWater) {
      contextPrompt.textContent = player.heldItemId === 'canteen_empty'
        ? 'E / Clic Droit : Remplir la Gourde'
        : 'E : Boire de l eau';
      contextPrompt.classList.remove('hidden');
    } else {
      contextPrompt.classList.add('hidden');
    }
  } else {
    contextPrompt.classList.add('hidden');
  }

  // Mort du joueur
  if (player.hp <= 0) {
    isDead = true;
    closeInventory();
    closeCorpseModal();
    const hasLoot = player.slots.some(Boolean);
    if (hasLoot) {
      world.corpses.push(createCorpse(player.x, player.y, player.slots));
      player.slots = Array(24).fill(null);
    }
    refreshInventoryUI();
    playSfx('hurt');
    gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}. ${hasLoot ? 'Votre equipement repose sur votre cadavre.' : ''}`;
    gameoverScreen.classList.remove('hidden');
    saveGame();
    return;
  }

  // Objets, braises des feux de camp et torches en os
  emberTimer -= dt;
  for (const obj of world.objects) {
    if (obj.shakeTimer > 0) obj.shakeTimer = Math.max(0, obj.shakeTimer - dt);
    if ((obj.type === 'campfire' || obj.type === 'bone_torch') && emberTimer <= 0 && Math.random() < 0.45) {
      const oy = obj.type === 'bone_torch' ? obj.y - 14 : obj.y - 4;
      addParticles(obj.x + (Math.random() - 0.5) * 8, oy, Math.random() < 0.5 ? '#ff9f43' : '#ffd166', 1, true);
    }
  }
  if (emberTimer <= 0) emberTimer = 0.16;

  // ==================== PROJECTILES (FLECHES) ====================
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const p = world.projectiles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;

    let hit = false;
    // Collision avec murs, portes fermees, arbres, rochers
    for (const obj of world.objects) {
      if (!obj.solid) continue;
      if (Math.hypot(p.x - obj.x, p.y - obj.y) < obj.radius + 4) {
        addParticles(p.x, p.y, '#c49a6c', 4);
        hit = true;
        break;
      }
    }

    if (!hit && p.owner === 'player') {
      for (let mIdx = world.mobs.length - 1; mIdx >= 0; mIdx--) {
        const mob = world.mobs[mIdx];
        if (mob.spawnTimer > 0) continue;
        if (Math.hypot(p.x - mob.x, p.y - mob.y) < mob.radius + 6) {
          mob.hp -= p.damage;
          mob.hurtTimer = 0.14;
          mob.aiState = 'chase';
          mob.loseAggroTimer = 0;
          playSfx(mob.mobType === 'skeleton' ? 'bone' : 'hitMob');
          addParticles(mob.x, mob.y, mob.mobType === 'skeleton' ? '#e8e0d0' : '#e74c3c', 7);
          addFloatingText(mob.x, mob.y - 20, `-${p.damage}`, '#ffd166');
          if (mob.hp <= 0) handleMobDeath(mob, mIdx);
          hit = true;
          break;
        }
      }
    } else if (!hit && p.owner === 'skeleton') {
      if (Math.hypot(p.x - player.x, p.y - player.y) < player.radius + 5) {
        player.hp = Math.max(0, player.hp - p.damage);
        player.hurtTimer = 0.22;
        screenShake = Math.max(screenShake, 0.45);
        playSfx('hurt');
        addParticles(player.x, player.y, '#e74c3c', 6);
        addFloatingText(player.x, player.y - 22, `-${p.damage}`, '#ff7675');
        hit = true;
      }
    }

    if (hit || p.life <= 0) world.projectiles.splice(i, 1);
  }

  // ==================== SPAWN & IA (ZOMBIES + SQUELETTES + RAIDS) ====================
  if (isNight) {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && world.mobs.length < 10) {
      const spawned = spawnMobAroundPlayer(world, player);
      if (spawned) {
        addParticles(spawned.x, spawned.y + 6, '#5c3c20', 10, true);
        if (Math.hypot(spawned.x - player.x, spawned.y - player.y) < 380) playSfx('emerge');
      }
      spawnTimer = 4.2;
    }
  } else {
    for (let i = world.mobs.length - 1; i >= 0; i--) {
      world.mobs[i].hp -= dt * 25;
      if (world.mobs[i].hp <= 0) world.mobs.splice(i, 1);
    }
  }

  const anyChasing = world.mobs.some(m => m.aiState === 'chase' && m.spawnTimer <= 0);
  if (anyChasing) {
    pathTimer -= dt;
    if (pathTimer <= 0 || !zombieFlowField) {
      zombieFlowField = computeZombieFlowField(world, player.x, player.y, 22);
      pathTimer = 0.34;
    }
  }

  const VISION_RANGE = 265;
  const LOSE_RANGE = 430;

  for (const mob of world.mobs) {
    if (mob.hurtTimer > 0) mob.hurtTimer -= dt;
    if (mob.attackCooldown > 0) mob.attackCooldown -= dt;

    // Animation de sortie de terre : ne bouge pas encore, projette de la terre
    if (mob.spawnTimer > 0) {
      mob.spawnTimer -= dt;
      if (Math.random() < 0.25) {
        addParticles(mob.x + (Math.random() - 0.5) * 14, mob.y + 6, '#5c3c20', 1, true);
      }
      continue;
    }

    const oldMx = mob.x;
    const oldMy = mob.y;
    const distToPlayer = Math.hypot(player.x - mob.x, player.y - mob.y);
    const wallBlocksSight = hasWallBetween(world, mob.x, mob.y, player.x, player.y);

    // Detection visuelle
    if (mob.aiState !== 'chase') {
      if (distToPlayer < VISION_RANGE && !wallBlocksSight) {
        mob.aiState = 'chase';
        mob.loseAggroTimer = 0;
      }
    } else {
      if (distToPlayer > LOSE_RANGE) {
        mob.loseAggroTimer = (mob.loseAggroTimer || 0) + dt;
        if (mob.loseAggroTimer > 4.5) {
          mob.aiState = 'wander';
          mob.loseAggroTimer = 0;
          mob.raidTargetId = null;
        }
      } else {
        mob.loseAggroTimer = 0;
      }
    }

    if (mob.aiState !== 'chase') {
      // Errance libre
      mob.wanderTimer = (mob.wanderTimer || 0) - dt;
      if (mob.wanderTimer <= 0) {
        mob.wanderAngle = Math.random() * Math.PI * 2;
        mob.wanderTimer = 1.8 + Math.random() * 3.0;
      }
      const step = (mob.wanderSpeed || 40) * dt;
      const nx = mob.x + Math.cos(mob.wanderAngle) * step;
      const ny = mob.y + Math.sin(mob.wanderAngle) * step;
      if (!isBlocked(world, nx, ny, mob.radius)) {
        mob.x = nx;
        mob.y = ny;
        mob.angle = mob.wanderAngle;
      } else {
        mob.wanderAngle += Math.PI * 0.6 + (Math.random() - 0.5) * 0.8;
        mob.wanderTimer = 1.2;
      }
    } else if (mob.mobType === 'skeleton') {
      // ==================== IA SQUELETTE (DISTANCE + STRAFE + RAID ZOMBIE) ====================
      const flow = getFlowDirection(world, zombieFlowField, mob.x, mob.y, player.x, player.y);
      const angToPlayer = Math.atan2(player.y - mob.y, player.x - mob.x);

      if (!flow.reachable && wallBlocksSight) {
        // Joueur enferme -> le squelette va chercher un zombie en le touchant pour le ramener casser la porte
        let ally = mob.raidTargetId ? world.mobs.find(m => m.id === mob.raidTargetId && m.mobType === 'zombie') : null;
        if (!ally) {
          ally = findNearbyZombieForRaid(world, mob.x, mob.y, 440);
          mob.raidTargetId = ally ? ally.id : null;
        }

        if (ally && ally.aiState !== 'chase') {
          const dAlly = Math.hypot(ally.x - mob.x, ally.y - mob.y);
          const angAlly = Math.atan2(ally.y - mob.y, ally.x - mob.x);
          mob.angle = angAlly;
          if (dAlly <= mob.radius + ally.radius + 10) {
            // Il touche le zombie pour l'alerter et lancer le raid !
            ally.aiState = 'chase';
            ally.loseAggroTimer = 0;
            addFloatingText(ally.x, ally.y - 24, '!', '#ff9f43');
            addParticles(ally.x, ally.y, '#ff9f43', 6, true);
            mob.raidTargetId = null;
          } else {
            moveMobSmart(mob, angAlly, mob.speed * 1.05 * dt);
          }
        } else {
          // Attendre en retrait pres de la porte pendant que les zombies la cassent
          const targetStruct = findSiegeTarget(world, mob.x, mob.y, player.x, player.y);
          if (targetStruct) {
            const dStruct = Math.hypot(targetStruct.x - mob.x, targetStruct.y - mob.y);
            const angStruct = Math.atan2(targetStruct.y - mob.y, targetStruct.x - mob.x);
            mob.angle = angStruct;
            if (dStruct > 120) {
              moveMobSmart(mob, angStruct, mob.speed * 0.85 * dt);
            } else if (dStruct < 80) {
              moveMobSmart(mob, angStruct + Math.PI, mob.speed * 0.6 * dt);
            }
          }
        }
      } else {
        // Combat a distance normal : recule si trop proche, strafe gauche/droite, tire des fleches
        mob.raidTargetId = null;
        mob.angle = angToPlayer;
        mob.strafeTimer = (mob.strafeTimer || 1.5) - dt;
        if (mob.strafeTimer <= 0) {
          mob.strafeDir = (mob.strafeDir || 1) * -1;
          mob.strafeTimer = 1.2 + Math.random() * 1.4;
        }

        if (wallBlocksSight) {
          // Contournement jusqu'a avoir une ligne de tir
          moveMobSmart(mob, flow.angle, mob.speed * dt);
        } else {
          if (distToPlayer < 130) {
            // Recule tout en strafant legerement
            const retreatAng = angToPlayer + Math.PI + (mob.strafeDir || 1) * 0.35;
            moveMobSmart(mob, retreatAng, mob.speed * 0.95 * dt);
          } else if (distToPlayer > 225) {
            // Se rapproche
            moveMobSmart(mob, flow.angle, mob.speed * 0.9 * dt);
          } else {
            // Strafe gauche / droite
            const strafeAng = angToPlayer + (mob.strafeDir || 1) * (Math.PI / 2);
            moveMobSmart(mob, strafeAng, mob.speed * 0.72 * dt);
          }

          if (mob.attackCooldown <= 0 && distToPlayer < 310) {
            mob.attackCooldown = 1.65;
            const spread = (Math.random() - 0.5) * 0.1;
            spawnArrow('skeleton', mob.x, mob.y, angToPlayer + spread, 10, 340);
            playSfx('bow');
          }
        }
      }
    } else {
      // ==================== IA ZOMBIE (POURSUITE + SIEGE) ====================
      const canHitPlayerDirectly = distToPlayer <= 26 && !wallBlocksSight;

      if (canHitPlayerDirectly) {
        mob.angle = Math.atan2(player.y - mob.y, player.x - mob.x);
        if (mob.attackCooldown <= 0) {
          player.hp = Math.max(0, player.hp - 12);
          player.hurtTimer = 0.22;
          screenShake = Math.max(screenShake, 0.55);
          mob.attackCooldown = 1.0;
          playSfx('hurt');
          addFloatingText(player.x, player.y - 20, '-12', '#ff7675');
        }
      } else {
        const flow = getFlowDirection(world, zombieFlowField, mob.x, mob.y, player.x, player.y);

        if (flow.reachable) {
          mob.angle = flow.angle;
          moveMobSmart(mob, flow.angle, mob.speed * dt);
        } else {
          const targetStruct = findSiegeTarget(world, mob.x, mob.y, player.x, player.y);
          if (targetStruct) {
            const dStruct = Math.hypot(targetStruct.x - mob.x, targetStruct.y - mob.y);
            const angStruct = Math.atan2(targetStruct.y - mob.y, targetStruct.x - mob.x);
            mob.angle = angStruct;

            if (dStruct <= mob.radius + targetStruct.radius + 10) {
              if (mob.attackCooldown <= 0) {
                mob.attackCooldown = 1.05;
                targetStruct.hp -= 14;
                targetStruct.shakeTimer = 0.18;
                playSfx('siege');
                const pCol = targetStruct.type.startsWith('stone') ? '#95a5a6' : '#8b5a2b';
                addParticles(targetStruct.x, targetStruct.y, pCol, 6);

                if (targetStruct.hp <= 0) {
                  const idx = world.objects.indexOf(targetStruct);
                  if (idx !== -1) world.objects.splice(idx, 1);
                  addParticles(targetStruct.x, targetStruct.y, pCol, 14);
                  zombieFlowField = null;
                }
              }
            } else {
              moveMobSmart(mob, angStruct, mob.speed * dt);
            }
          }
        }
      }
    }

    // Traces de pas des monstres dans le sable
    const mobMoved = Math.hypot(mob.x - oldMx, mob.y - oldMy);
    if (mobMoved > 0.1) {
      mob.stepDist = (mob.stepDist || 0) + mobMoved;
      const mKey = `${Math.floor(mob.x / TILE_SIZE)},${Math.floor(mob.y / TILE_SIZE)}`;
      if (mob.stepDist >= 20 && getTileAt(world, mob.x, mob.y) === 1 && !world.floors[mKey]) {
        mob.stepDist = 0;
        addFootprint(mob.x, mob.y + 6, mob.angle, true);
      }
    }
  }

  // Traces de pas, arcs, particules, textes
  for (let i = world.footprints.length - 1; i >= 0; i--) {
    world.footprints[i].life -= dt;
    if (world.footprints[i].life <= 0) world.footprints.splice(i, 1);
  }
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
    ft.y -= 26 * dt;
    ft.life -= dt;
    if (ft.life <= 0) world.floatingTexts.splice(i, 1);
  }

  camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
  camera.y += (player.y - camera.y) * Math.min(1, dt * 8);

  if (showMinimap) {
    minimapTimer -= dt;
    if (minimapTimer <= 0) {
      renderMinimap(minimapCanvas, world, player);
      minimapTimer = 0.1;
    }
  }
}

function moveMobSmart(mob, moveAngle, step) {
  const nx = mob.x + Math.cos(moveAngle) * step;
  const ny = mob.y + Math.sin(moveAngle) * step;
  let moved = false;
  if (!isBlocked(world, nx, mob.y, mob.radius)) {
    mob.x = nx;
    moved = true;
  }
  if (!isBlocked(world, mob.x, ny, mob.radius)) {
    mob.y = ny;
    moved = true;
  }
  if (!moved) {
    for (const offset of [0.65, -0.65, 1.25, -1.25]) {
      const alt = moveAngle + offset;
      const ax = mob.x + Math.cos(alt) * step;
      const ay = mob.y + Math.sin(alt) * step;
      if (!isBlocked(world, ax, ay, mob.radius)) {
        mob.x = ax;
        mob.y = ay;
        mob.angle = alt;
        return;
      }
    }
  }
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

  if (e.code === 'Escape') {
    togglePause();
    return;
  }

  if (paused || isDead) return;

  if (e.code === 'Tab' || e.code === 'KeyI') {
    e.preventDefault();
    toggleSmartInventory();
    return;
  }

  if (e.code === 'KeyE') {
    handleInteractKey();
    return;
  }

  if (e.code === 'KeyC') {
    useSelectedItem(false);
    return;
  }

  if (e.code === 'KeyX') {
    dismantleUnderMouse();
    return;
  }

  if (!invOpen && !activeCorpse && e.code.startsWith('Digit')) {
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
  if (mode !== 'playing' || paused || isDead || invOpen || activeCorpse) return;
  if (e.button === 0) mouse.down = true;
  if (e.button === 2) useSelectedItem(true);
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) mouse.down = false;
});
canvas.addEventListener('wheel', e => {
  if (mode !== 'playing' || paused || invOpen || activeCorpse) return;
  const dir = e.deltaY > 0 ? 1 : -1;
  player.selectedSlot = (player.selectedSlot + dir + 6) % 6;
  refreshInventoryUI();
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

document.querySelectorAll('.craft-tab').forEach(btn => {
  btn.onclick = () => {
    craftCategory = btn.dataset.cat;
    document.querySelectorAll('.craft-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    refreshInventoryUI();
  };
});

btnContinue.onclick = () => {
  if (!loadSavedGame()) startNewGame();
};
document.getElementById('btn-play').onclick = startNewGame;
document.getElementById('btn-settings').onclick = () => {
  updateSettingsUI();
  settingsModal.classList.remove('hidden');
};
document.getElementById('btn-changelog').onclick = () => changelogModal.classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

settingSoundBtn.onclick = () => {
  setSoundEnabled(!isSoundEnabled());
  updateSettingsUI();
};
settingMinimapBtn.onclick = () => {
  showMinimap = !showMinimap;
  updateSettingsUI();
};

document.getElementById('inv-toggle').onclick = toggleSmartInventory;
document.getElementById('inv-close').onclick = closeInventory;
document.getElementById('sort-bag-btn').onclick = sortBackpack;

document.getElementById('corpse-close').onclick = closeCorpseModal;
document.getElementById('corpse-take-all').onclick = takeAllFromCorpse;

document.getElementById('pause-toggle').onclick = togglePause;
document.getElementById('pause-resume').onclick = togglePause;
pauseSoundBtn.onclick = () => {
  setSoundEnabled(!isSoundEnabled());
  updateSettingsUI();
};
document.getElementById('pause-save').onclick = () => {
  saveGame(true);
  togglePause();
};
document.getElementById('pause-menu').onclick = returnToMenu;

document.getElementById('respawn-btn').onclick = respawnInWorld;
document.getElementById('restart-btn').onclick = startNewGame;
document.getElementById('menu-return-btn').onclick = returnToMenu;

initWorldAndPlayer();
updateContinueButton();
updateSettingsUI();

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  const preview = mode === 'playing' && !paused && !isDead && !invOpen && !activeCorpse ? getBuildPreview() : null;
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
    holdingRoof: player.heldItemId === 'wood_roof' || player.heldItemId === 'stone_roof',
    interiorKeys,
    enclosedAlpha
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
