import {
  GAME_VERSION, TILE_SIZE, ITEMS, RECIPES,
  PLAYER_STRUCTURES, COOK_TIME_PER_ITEM, FURNACE_FUEL_VALUES, FURNACE_COOK_MAP,
  PURIFY_TIME_PER_ITEM, AUTO_PURIFY_TIME, PURIFIER_FUEL_VALUES, PURIFIER_MAP,
  CODEX_ENTITIES, CODEX_BONUS_INFO, ACHIEVEMENT_BRANCHES, ACHIEVEMENTS
} from './data.js';
import {
  createWorld, createBasePlateWorld, migrateLegacyTilesToChunks, ensureChunksAround,
  makeObject, createCorpse, syncNextObjId, getTileAt, getTileAtGrid,
  getWaterDepthAt, getWaterSpeedMultiplier,
  isBlocked, isNearWater, findNearestWorkbench, findNearestInteractable,
  findBedAtPoint, hasWallBetween, getConnectedRoofKeys, checkEnclosedIndoors,
  computeZombieFlowField, getFlowDirection, computePathToPoint, findSiegeTarget,
  findNearestZombieForRaid, spawnMobAroundPlayer
} from './world.js';
import { drawItemSprite, drawHudIcon, drawDayNightClock, drawLogoEmblem } from './sprites.js';
import { playSfx, isSoundEnabled, setSoundEnabled } from './audio.js';
import { renderGame, renderMinimap } from './render.js';

const SURVIVALS_DB_KEY = 'cinder_survivals_db';
const LEGACY_V06_KEY = 'cinder_save_v06';
const BASEPLATE_ID = 'baseplate_default';
const ACHIEVEMENTS_DB_KEY = 'cinder_achievements_v1';
const BESTIARY_SETTINGS_KEY = 'cinder_bestiary_settings_v1';
const KEYBINDS_DB_KEY = 'cinder_keybinds_v1';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('main-menu');
const logoCanvas = document.getElementById('logo-canvas');
const gameUI = document.getElementById('game-ui');
const lowHpVignette = document.getElementById('low-hp-vignette');

const survivalsModal = document.getElementById('survivals-modal');
const survivalsListEl = document.getElementById('survivals-list');
const newSurvivalNameInput = document.getElementById('new-survival-name');
const importFileInput = document.getElementById('import-file-input');

const settingsModal = document.getElementById('settings-modal');
const changelogModal = document.getElementById('changelog-modal');
const settingSoundBtn = document.getElementById('setting-sound-btn');
const settingMinimapBtn = document.getElementById('setting-minimap-btn');
const settingGraphicsBtn = document.getElementById('setting-graphics-btn');
const settingBackupRemindBtn = document.getElementById('setting-backup-remind-btn');
const settingAutoExportBtn = document.getElementById('setting-auto-export-btn');
const controlsModal = document.getElementById('controls-modal');
const controlsListEl = document.getElementById('controls-list');
const tutorialBox = document.getElementById('tutorial-box');
const tutStepLabel = document.getElementById('tut-step-label');
const tutTitleEl = document.getElementById('tut-title');
const tutHintEl = document.getElementById('tut-hint');
const tutDotsEl = document.getElementById('tut-dots');
const invToggleBtn = document.getElementById('inv-toggle');
const pauseExportStatusEl = document.getElementById('pause-export-status');

const statHp = document.getElementById('stat-hp');
const statHunger = document.getElementById('stat-hunger');
const statThirst = document.getElementById('stat-thirst');
const hpBar = document.getElementById('hp-bar');
const hungerBar = document.getElementById('hunger-bar');
const thirstBar = document.getElementById('thirst-bar');
const hpValEl = document.getElementById('hp-val');
const hungerValEl = document.getElementById('hunger-val');
const thirstValEl = document.getElementById('thirst-val');
const statOxygen = document.getElementById('stat-oxygen');
const oxygenBar = document.getElementById('oxygen-bar');
const clockCanvas = document.getElementById('clock-canvas');
const dayInfo = document.getElementById('day-info');
const minimapWrap = document.getElementById('minimap-wrap');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapBiome = document.getElementById('minimap-biome');
const contextPrompt = document.getElementById('context-prompt');
const costPrompt = document.getElementById('cost-prompt');
const hotbarEl = document.getElementById('hotbar');

const invOverlay = document.getElementById('inventory-overlay');
const invTitle = document.getElementById('inv-title');
const craftSectionTitle = document.getElementById('craft-section-title');
const craftTabsEl = document.getElementById('craft-tabs');
const bagGrid = document.getElementById('bag-grid');
const invHotbarGrid = document.getElementById('inv-hotbar-grid');
const craftList = document.getElementById('craft-list');

const furnaceOverlay = document.getElementById('furnace-overlay');
const furnaceInputSlotEl = document.getElementById('furnace-input-slot');
const furnaceFuelSlotEl = document.getElementById('furnace-fuel-slot');
const furnaceOutputSlotEl = document.getElementById('furnace-output-slot');
const furnaceFlameFillEl = document.getElementById('furnace-flame-fill');
const furnaceCookFillEl = document.getElementById('furnace-cook-fill');
const furnaceStatusTxtEl = document.getElementById('furnace-status-txt');
const furnacePlayerGridEl = document.getElementById('furnace-player-grid');

const purifierOverlay = document.getElementById('purifier-overlay');
const purifierInputSlotEl = document.getElementById('purifier-input-slot');
const purifierFuelSlotEl = document.getElementById('purifier-fuel-slot');
const purifierOutputSlotEl = document.getElementById('purifier-output-slot');
const purifierFlameFillEl = document.getElementById('purifier-flame-fill');
const purifierProgFillEl = document.getElementById('purifier-prog-fill');
const purifierStatusTxtEl = document.getElementById('purifier-status-txt');
const purifierPlayerGridEl = document.getElementById('purifier-player-grid');

const chestOverlay = document.getElementById('chest-overlay');
const chestGridEl = document.getElementById('chest-grid');
const chestPlayerGridEl = document.getElementById('chest-player-grid');

const corpseOverlay = document.getElementById('corpse-overlay');
const corpseGrid = document.getElementById('corpse-grid');

const pauseOverlay = document.getElementById('pause-overlay');
const pauseSoundBtn = document.getElementById('pause-sound');
const pauseGraphicsBtn = document.getElementById('pause-graphics');

const gameoverScreen = document.getElementById('gameover-screen');
const gameoverStats = document.getElementById('gameover-stats');
const tooltipEl = document.getElementById('item-tooltip');
const achievementsModal = document.getElementById('achievements-modal');
const achModalTitle = document.getElementById('ach-modal-title');
const achModalBar = document.getElementById('ach-modal-bar');
const achModalList = document.getElementById('ach-modal-list');
const bestiaryOverlay = document.getElementById('bestiary-overlay');
const bestiaryTitle = document.getElementById('bestiary-title');
const bestiaryContent = document.getElementById('bestiary-content');
const toastContainer = document.getElementById('toast-container');
const gamepadCursorEl = document.getElementById('gamepad-cursor');

let mode = 'menu';
let paused = false;
let invOpen = false;
let invStation = 'hand';
let craftCategory = 'all';
let pickedSlotIndex = null;
let chestPicked = null; // { zone: 'chest' | 'player', index: number }
let activeCorpse = null;
let activeFurnace = null;
let activePurifier = null;
let activeChest = null;
let bestiaryOpen = false;
let bestiaryTab = 'creatures';
let showMinimap = true;
let graphicsUltra = true;
let backupReminderEnabled = true;
let autoExportOnMenu = false;
let lastExportAt = 0;
let playTimeSinceExport = 0;
let tutorialStep = 0;
let tutorialDismissed = false;
let lastTutorialKey = '';
let rebindingAction = null;

const KEYBIND_ACTIONS = [
  { id: 'up', label: 'Avancer (Haut)' },
  { id: 'down', label: 'Reculer (Bas)' },
  { id: 'left', label: 'Aller a gauche' },
  { id: 'right', label: 'Aller a droite' },
  { id: 'interact', label: 'Interagir (Porte / Coffre / Four / Eau)' },
  { id: 'inventory', label: 'Inventaire / Etabli' },
  { id: 'use', label: 'Poser / Utiliser (alternatif Clic Droit)' },
  { id: 'dismantle', label: 'Demonter une construction' },
  { id: 'rotate', label: 'Tourner une construction' },
  { id: 'quickEat', label: 'Manger rapide (depuis le sac)' },
  { id: 'quickDrink', label: 'Boire rapide (eau douce prioritaire)' },
  { id: 'lockOn', label: 'Lock-On creature la plus proche (maintenir)' }
];

function getPresetKeybinds(layout = 'azerty') {
  const isQwerty = layout === 'qwerty';
  return {
    up: { code: 'KeyW', label: isQwerty ? 'W' : 'Z' },
    down: { code: 'KeyS', label: 'S' },
    left: { code: 'KeyA', label: isQwerty ? 'A' : 'Q' },
    right: { code: 'KeyD', label: 'D' },
    interact: { code: 'KeyE', label: 'E' },
    inventory: { code: 'Tab', label: 'Tab' },
    use: { code: 'KeyC', label: 'C' },
    dismantle: { code: 'KeyX', label: 'X' },
    rotate: { code: 'KeyR', label: 'R' },
    quickEat: { code: 'KeyF', label: 'F' },
    quickDrink: { code: 'KeyG', label: 'G' },
    lockOn: { code: 'ControlLeft', label: 'Ctrl' }
  };
}

// ==================== ETAT MANETTE (BLUETOOTH & FILAIRE) ====================
let inputMode = 'keyboard';
let gpMoveX = 0;
let gpMoveY = 0;
let gpAimAngle = 0;
let gpAttackDown = false;
let gpLockHeld = false;
let gpLtBuildHeld = false;
let gpLtHoldTime = 0;
let gpLtUsedOnPress = false;
let lockedTarget = null;
let lastDragBuildKey = '';
const CONTINUOUS_BUILD_TYPES = new Set(['wood_wall', 'stone_wall', 'wood_floor', 'stone_floor', 'wood_roof', 'stone_roof']);
let gpPrevButtons = [];
let gpCursorX = window.innerWidth / 2;
let gpCursorY = window.innerHeight / 2;

let keybinds = getPresetKeybinds('azerty');
let bestiaryNotifsEnabled = true;
let achievementsSortedMode = true;
let selectedBestiaryId = null;
let discoveredSet = new Set();
let unlockedAchievements = new Set();
let discoverScanTimer = 0;

let currentSurvivalId = null;
let currentSurvivalName = '';
let isCurrentBasePlate = false;

let world, player, camera, dayCount, timeOfDay, isDead, spawnTimer;
let screenShake = 0;
let emberTimer = 0;
let pathTimer = 0;
let autosaveTimer = 0;
let minimapTimer = 0;
let furnaceUiTimer = 0;
let purifierUiTimer = 0;
let canteenUiTimer = 0;
let critAlertTimer = 0;
let lowOxyAlertTimer = 0;
let zombieFlowField = null;
let activeRoofKeys = new Set();
let roofAlpha = 1;
let interiorKeys = new Set();
let enclosedAlpha = 0;

let buildRotation = 0;
let lastCostPromptKey = '';

const BASE_ZOOM = 1.74;
const INDOOR_ZOOM = 2.18;
const INDOOR_NIGHT_ZOOM = 2.52;
const ANIMAL_VISION_RANGE = 345;

const keys = {};
const mouse = { x: 0, y: 0, down: false, rightDown: false };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

document.querySelectorAll('.vital-icon').forEach(el => {
  drawHudIcon(el, el.dataset.icon);
});

function loadGlobalCodexMeta() {
  try {
    const rawAch = localStorage.getItem(ACHIEVEMENTS_DB_KEY);
    if (rawAch) unlockedAchievements = new Set(JSON.parse(rawAch));
  } catch {}
  try {
    const rawSet = localStorage.getItem(BESTIARY_SETTINGS_KEY);
    if (rawSet) {
      const parsed = JSON.parse(rawSet);
      if (typeof parsed.notifs === 'boolean') bestiaryNotifsEnabled = parsed.notifs;
      if (typeof parsed.sortedAch === 'boolean') achievementsSortedMode = parsed.sortedAch;
      if (typeof parsed.graphicsUltra === 'boolean') graphicsUltra = parsed.graphicsUltra;
      if (typeof parsed.backupReminder === 'boolean') backupReminderEnabled = parsed.backupReminder;
      if (typeof parsed.autoExport === 'boolean') autoExportOnMenu = parsed.autoExport;
      if (typeof parsed.lastExportAt === 'number') lastExportAt = parsed.lastExportAt;
    }
  } catch {}
  try {
    const rawKeys = localStorage.getItem(KEYBINDS_DB_KEY);
    if (rawKeys) {
      const parsed = JSON.parse(rawKeys);
      const def = getPresetKeybinds('azerty');
      for (const act of KEYBIND_ACTIONS) {
        if (parsed[act.id] && parsed[act.id].code) {
          def[act.id] = { code: parsed[act.id].code, label: parsed[act.id].label || formatKeyCode(parsed[act.id].code) };
        }
      }
      keybinds = def;
    }
  } catch {}
}

function saveGlobalAchievements() {
  try { localStorage.setItem(ACHIEVEMENTS_DB_KEY, JSON.stringify([...unlockedAchievements])); } catch {}
}

function saveBestiarySettings() {
  try {
    localStorage.setItem(BESTIARY_SETTINGS_KEY, JSON.stringify({
      notifs: bestiaryNotifsEnabled,
      sortedAch: achievementsSortedMode,
      graphicsUltra,
      backupReminder: backupReminderEnabled,
      autoExport: autoExportOnMenu,
      lastExportAt
    }));
  } catch {}
}

function saveKeybinds() {
  try { localStorage.setItem(KEYBINDS_DB_KEY, JSON.stringify(keybinds)); } catch {}
}

function formatKeyCode(code, keyStr = '') {
  if (code === 'Space') return 'Espace';
  if (code === 'Tab') return 'Tab';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'Enter') return 'Entree';
  if (code === 'Backspace') return 'Retour';
  if (code === 'ArrowUp') return 'Haut';
  if (code === 'ArrowDown') return 'Bas';
  if (code === 'ArrowLeft') return 'Gauche';
  if (code === 'ArrowRight') return 'Droite';
  if (keyStr && keyStr.length === 1 && keyStr !== ' ') return keyStr.toUpperCase();
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

function kbLabel(actionId) {
  return keybinds[actionId]?.label || '?';
}

function isActionCode(actionId, code) {
  return keybinds[actionId]?.code === code;
}

function isArrowBoundElsewhere(arrowCode) {
  return KEYBIND_ACTIONS.some(a => keybinds[a.id].code === arrowCode);
}

function updateDynamicKeyLabels() {
  if (invToggleBtn) invToggleBtn.textContent = `Sac (${kbLabel('inventory')})`;
  lastTutorialKey = '';
  updateTutorialUI(true);
}

function renderControlsModal() {
  controlsListEl.innerHTML = '';
  for (const act of KEYBIND_ACTIONS) {
    const row = document.createElement('div');
    row.className = 'keybind-row';

    const lbl = document.createElement('strong');
    lbl.textContent = act.label;
    row.appendChild(lbl);

    const btn = document.createElement('button');
    const isListening = rebindingAction === act.id;
    btn.className = 'keybind-btn' + (isListening ? ' listening' : '');
    btn.textContent = isListening ? 'Appuyez...' : kbLabel(act.id);
    btn.onclick = () => {
      rebindingAction = isListening ? null : act.id;
      renderControlsModal();
    };
    row.appendChild(btn);
    controlsListEl.appendChild(row);
  }
}

function openControlsModal() {
  rebindingAction = null;
  renderControlsModal();
  controlsModal.classList.remove('hidden');
}

function closeControlsModal() {
  rebindingAction = null;
  controlsModal.classList.add('hidden');
}

function formatExportStatusText() {
  if (!lastExportAt) return { text: 'Dernier export : Jamais exportee', warn: true };
  const mins = Math.floor((Date.now() - lastExportAt) / 60000);
  if (mins < 1) return { text: 'Dernier export : A l instant', warn: false };
  if (mins < 60) return { text: `Dernier export : il y a ${mins} min`, warn: mins >= 20 };
  const hrs = Math.floor(mins / 60);
  return { text: `Dernier export : il y a ${hrs} h`, warn: true };
}

function updatePauseExportStatus() {
  if (!pauseExportStatusEl) return;
  const st = formatExportStatusText();
  pauseExportStatusEl.textContent = st.text;
  pauseExportStatusEl.classList.toggle('warn', st.warn);
}

function exportCurrentSurvivalFromGame() {
  if (!currentSurvivalId) return;
  saveCurrentSurvival(false);
  const db = readSurvivalsDB();
  const rec = db.survivals.find(s => s.id === currentSurvivalId);
  if (!rec) return;
  exportSurvivalRecord(rec);
  lastExportAt = Date.now();
  playTimeSinceExport = 0;
  saveBestiarySettings();
  updatePauseExportStatus();
  showGameToast('Sauvegarde exportee', rec.name + ' (.json)', 'chest', false);
}

function exportFullBackup() {
  if (mode === 'playing') saveCurrentSurvival(false);
  const db = readSurvivalsDB();
  const payload = {
    cinderFullBackup: true,
    version: GAME_VERSION,
    exportedAt: Date.now(),
    survivals: db.survivals.filter(s => !s.isBasePlate),
    achievements: [...unlockedAchievements],
    settings: {
      notifs: bestiaryNotifsEnabled,
      sortedAch: achievementsSortedMode,
      graphicsUltra,
      backupReminder: backupReminderEnabled,
      autoExport: autoExportOnMenu
    },
    keybinds
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinder-sauvegarde-complete-v${GAME_VERSION}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  lastExportAt = Date.now();
  playTimeSinceExport = 0;
  saveBestiarySettings();
  updatePauseExportStatus();
  showGameToast('Sauvegarde complete exportee', `${payload.survivals.length} survie(s) + succes`, 'chest', false);
}

// ==================== TUTORIEL DE DEPART (5 OBJECTIFS) ====================
function getTutorialDefinitions() {
  const woodCount = player ? countItem('wood') : 0;
  return [
    {
      title: `Recolter 4 Bois (${Math.min(4, woodCount)}/4)`,
      hint: 'Maintiens Clic Gauche sur un arbre proche',
      done: () => countItem('wood') >= 4 || countItem('workbench') >= 1 || world.objects.some(o => o.type === 'workbench')
    },
    {
      title: 'Fabriquer et poser un Etabli',
      hint: `Ouvre le sac (${kbLabel('inventory')}), craft l Etabli puis pose-le (Clic Droit / ${kbLabel('use')})`,
      done: () => world.objects.some(o => o.type === 'workbench')
    },
    {
      title: 'Fabriquer un outil ou une arme',
      hint: `Ouvre le sac (${kbLabel('inventory')}) pres de l Etabli : Hache, Pioche ou Epee`,
      done: () => player.slots.some(s => s && ITEMS[s.id]?.type === 'tool')
    },
    {
      title: 'Survivre a la premiere nuit',
      hint: 'Tiens jusqu au Jour 2 (pense aux baies et a une Gourde pour l eau)',
      done: () => dayCount >= 2
    }
  ];
}

function updateTutorialUI(force = false) {
  if (!tutorialBox) return;
  const defs = getTutorialDefinitions();
  if (mode !== 'playing' || isCurrentBasePlate || tutorialDismissed || tutorialStep >= defs.length || !world || !player) {
    tutorialBox.classList.add('hidden');
    if (invToggleBtn) invToggleBtn.classList.remove('tut-glow');
    return;
  }

  let advanced = false;
  while (tutorialStep < defs.length && defs[tutorialStep].done()) {
    tutorialStep++;
    advanced = true;
  }

  if (advanced) {
    playSfx('craft');
    if (tutorialStep >= defs.length) {
      showGameToast('Tutoriel termine !', 'Bonne survie dans CINDER', 'campfire', true);
      tutorialBox.classList.add('hidden');
      if (invToggleBtn) invToggleBtn.classList.remove('tut-glow');
      saveCurrentSurvival();
      return;
    } else {
      tutorialBox.classList.add('pulse-done');
      setTimeout(() => tutorialBox.classList.remove('pulse-done'), 700);
    }
  }

  const cur = defs[tutorialStep];
  const renderKey = `${tutorialStep}|${cur.title}|${cur.hint}`;
  if (!force && renderKey === lastTutorialKey && !tutorialBox.classList.contains('hidden')) return;
  lastTutorialKey = renderKey;

  tutStepLabel.textContent = `OBJECTIF ${tutorialStep + 1}/${defs.length}`;
  tutTitleEl.textContent = cur.title;
  tutHintEl.textContent = cur.hint;

  tutDotsEl.innerHTML = '';
  for (let i = 0; i < defs.length; i++) {
    const dot = document.createElement('div');
    dot.className = 'tut-dot' + (i < tutorialStep ? ' done' : i === tutorialStep ? ' current' : '');
    tutDotsEl.appendChild(dot);
  }
  tutorialBox.classList.remove('hidden');
  if (invToggleBtn) invToggleBtn.classList.toggle('tut-glow', !invOpen && (tutorialStep === 1 || tutorialStep === 2));
}

function hasBestiaryStation() {
  if (!world || !player) return false;
  if (world.objects.some(o => o.type === 'bestiary')) return true;
  if (player.slots && player.slots.some(s => s && s.id === 'bestiary')) return true;
  return false;
}

function showGameToast(kicker, title, spriteId, isAch = false) {
  const toast = document.createElement('div');
  toast.className = 'game-toast' + (isAch ? ' ach-toast' : '');

  const icon = document.createElement('canvas');
  icon.width = 48; icon.height = 48; icon.className = 'toast-icon';
  drawItemSprite(icon.getContext('2d'), spriteId || 'bestiary', 48);
  toast.appendChild(icon);

  const textWrap = document.createElement('div');
  textWrap.innerHTML = `<div class="toast-text-kicker">${kicker}</div><div class="toast-text-title">${title}</div>`;
  toast.appendChild(textWrap);

  toastContainer.appendChild(toast);
  while (toastContainer.children.length > 3) toastContainer.firstChild.remove();

  setTimeout(() => {
    toast.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-32px)';
    setTimeout(() => toast.remove(), 380);
  }, 4000);
}

function discoverCodexEntry(entryId) {
  if (mode !== 'playing' || !entryId || discoveredSet.has(entryId)) return;
  discoveredSet.add(entryId);

  if (hasBestiaryStation() && bestiaryNotifsEnabled) {
    const entity = CODEX_ENTITIES.find(e => e.id === entryId);
    const item = ITEMS[entryId];
    const label = entity ? entity.name : (item ? item.name : entryId);
    const sprite = entity ? entity.sprite : entryId;
    showGameToast('Nouvel element dans le Bestiaire', label, sprite, false);
  }
}

function unlockAchievement(achId) {
  if (unlockedAchievements.has(achId)) return;
  const ach = ACHIEVEMENTS.find(a => a.id === achId);
  if (!ach) return;
  unlockedAchievements.add(achId);
  saveGlobalAchievements();
  playSfx('craft');
  showGameToast('Succes debloque !', ach.name, ach.icon, true);
}

function checkShelterAchievement() {
  if (unlockedAchievements.has('first_shelter') || !world) return;
  const hasWall = world.objects.some(o => o.type === 'wood_wall' || o.type === 'stone_wall');
  const hasDoor = world.objects.some(o => o.type === 'wood_door' || o.type === 'stone_door');
  const hasRoof = Object.keys(world.roofs || {}).length > 0;
  if (hasWall && hasDoor && hasRoof) unlockAchievement('first_shelter');
}

function renderAdvancementTree(containerEl) {
  containerEl.innerHTML = '';
  containerEl.classList.add('tree-host');

  const wrap = document.createElement('div');
  wrap.className = 'adv-wrap';

  const toolbar = document.createElement('div');
  toolbar.className = 'adv-toolbar';
  toolbar.innerHTML = `<span>Maintenez Clic Gauche et glissez pour explorer l arbre des succes (Mode trie ON)</span>`;
  const recenterBtn = document.createElement('button');
  recenterBtn.className = 'hud-btn secondary';
  recenterBtn.textContent = 'RECENTRER';
  toolbar.appendChild(recenterBtn);
  wrap.appendChild(toolbar);

  const viewport = document.createElement('div');
  viewport.className = 'adv-viewport';

  const board = document.createElement('div');
  board.className = 'adv-board';

  // Lignes de connexion SVG entre succes parent -> enfant
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'adv-lines');
  svg.setAttribute('viewBox', '0 0 1080 650');

  const achMap = new Map(ACHIEVEMENTS.map(a => [a.id, a]));
  for (const ach of ACHIEVEMENTS) {
    if (!ach.parent) continue;
    const p = achMap.get(ach.parent);
    if (!p) continue;
    const bothUnlocked = unlockedAchievements.has(ach.id) && unlockedAchievements.has(p.id);
    const midX = Math.round((p.x + ach.x) / 2);
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', `M ${p.x} ${p.y} L ${midX} ${p.y} L ${midX} ${ach.y} L ${ach.x} ${ach.y}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', bothUnlocked ? '#f5b942' : '#574131');
    path.setAttribute('stroke-width', bothUnlocked ? '4' : '3');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
  }
  board.appendChild(svg);

  // Etiquettes de branches
  for (const br of ACHIEVEMENT_BRANCHES) {
    const tag = document.createElement('div');
    tag.className = 'adv-branch-tag';
    tag.style.top = `${br.y - 54}px`;
    tag.style.color = br.color;
    tag.style.borderColor = br.color;
    tag.textContent = br.title;
    board.appendChild(tag);
  }

  // Barre d'info en bas
  const infoBar = document.createElement('div');
  infoBar.className = 'adv-info-bar';

  let selectedAch = ACHIEVEMENTS[0];
  const nodeEls = new Map();

  function selectAdv(ach) {
    selectedAch = ach;
    nodeEls.forEach((el, id) => el.classList.toggle('selected', id === ach.id));
    const unlocked = unlockedAchievements.has(ach.id);
    const br = ACHIEVEMENT_BRANCHES.find(b => b.id === ach.branch);

    infoBar.innerHTML = '';
    const iconBox = document.createElement('div');
    iconBox.className = 'adv-info-icon';
    const cv = document.createElement('canvas');
    cv.width = 34; cv.height = 34;
    drawItemSprite(cv.getContext('2d'), ach.icon, 34);
    iconBox.appendChild(cv);
    infoBar.appendChild(iconBox);

    const body = document.createElement('div');
    body.className = 'adv-info-body';
    body.innerHTML = `<strong>${ach.name}</strong><p>${ach.desc}${br ? ` &bull; <em>${br.title}</em>` : ''}</p>`;
    infoBar.appendChild(body);

    const pill = document.createElement('div');
    pill.className = 'adv-status-pill ' + (unlocked ? 'ok' : 'lock');
    pill.textContent = unlocked ? 'DEBLOQUE' : 'VERROUILLE';
    infoBar.appendChild(pill);
  }

  for (const ach of ACHIEVEMENTS) {
    const unlocked = unlockedAchievements.has(ach.id);
    const node = document.createElement('div');
    node.className = 'adv-node ' + (unlocked ? 'unlocked' : 'locked') + (ach.challenge ? ' challenge' : '');
    node.style.left = `${ach.x}px`;
    node.style.top = `${ach.y}px`;

    const cv = document.createElement('canvas');
    cv.width = 34; cv.height = 34;
    drawItemSprite(cv.getContext('2d'), ach.icon, 34);
    node.appendChild(cv);

    const lbl = document.createElement('div');
    lbl.className = 'adv-node-label';
    lbl.textContent = ach.name;
    node.appendChild(lbl);

    node.onmouseenter = () => selectAdv(ach);
    node.onclick = e => { e.stopPropagation(); selectAdv(ach); };

    nodeEls.set(ach.id, node);
    board.appendChild(node);
  }

  viewport.appendChild(board);
  wrap.appendChild(viewport);
  wrap.appendChild(infoBar);
  containerEl.appendChild(wrap);

  // Navigation clic-glisser a la souris dans la zone des succes
  let panX = 12;
  let panY = 12;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  function applyPan() {
    const minX = Math.min(20, viewport.clientWidth - 1080 - 20);
    const minY = Math.min(20, viewport.clientHeight - 650 - 20);
    panX = Math.max(minX, Math.min(24, panX));
    panY = Math.max(minY, Math.min(24, panY));
    board.style.transform = `translate(${panX}px, ${panY}px)`;
  }

  viewport.onmousedown = e => {
    if (e.button !== 0) return;
    dragging = true;
    startX = e.clientX - panX;
    startY = e.clientY - panY;
    viewport.classList.add('dragging');
  };
  const onMove = e => {
    if (!dragging) return;
    panX = e.clientX - startX;
    panY = e.clientY - startY;
    applyPan();
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove('dragging');
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);

  recenterBtn.onclick = () => { panX = 12; panY = 12; applyPan(); };

  selectAdv(selectedAch);
  requestAnimationFrame(applyPan);
}

function renderAchievementsInto(containerEl, titleEl = null, barEl = null) {
  const count = unlockedAchievements.size;
  const total = ACHIEVEMENTS.length;
  if (titleEl) titleEl.textContent = `SUCCES — CINDER (${count}/${total})`;
  if (barEl) barEl.style.width = `${Math.round((count / total) * 100)}%`;

  if (achievementsSortedMode) {
    renderAdvancementTree(containerEl);
    return;
  }

  containerEl.classList.remove('tree-host');
  containerEl.innerHTML = '';
  for (const ach of ACHIEVEMENTS) {
    const unlocked = unlockedAchievements.has(ach.id);
    const card = document.createElement('div');
    card.className = 'ach-card ' + (unlocked ? 'unlocked' : 'locked');

    const iconWrap = document.createElement('div');
    iconWrap.className = 'ach-icon-wrap';
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    drawItemSprite(cv.getContext('2d'), ach.icon, 32);
    iconWrap.appendChild(cv);
    card.appendChild(iconWrap);

    const info = document.createElement('div');
    info.className = 'ach-info';
    info.innerHTML = `<strong>${ach.name}</strong><span>${ach.desc}</span>`;
    card.appendChild(info);

    containerEl.appendChild(card);
  }
}

function openBestiaryModal() {
  if (paused || isDead) return;
  closeAllModals();
  bestiaryOpen = true;
  mouse.down = false;
  playSfx('chest');
  bestiaryOverlay.classList.remove('hidden');
  renderBestiaryUI();
}

function closeBestiaryModal() {
  bestiaryOpen = false;
  hideTooltip();
  bestiaryOverlay.classList.add('hidden');
}

function getBestiaryEntriesForTab(tab) {
  const entries = [];
  if (tab === 'creatures') {
    for (const e of CODEX_ENTITIES.filter(x => x.tab === 'creatures')) {
      entries.push({
        id: e.id, name: e.name, sprite: e.sprite,
        category: 'Creature / Animal',
        stats: e.stats,
        baseInfo: e.lore,
        bonusInfo: CODEX_BONUS_INFO[e.id] || e.lore
      });
    }
  } else if (tab === 'nature') {
    for (const e of CODEX_ENTITIES.filter(x => x.tab === 'nature')) {
      entries.push({
        id: e.id, name: e.name, sprite: e.sprite,
        category: 'Ressource naturelle',
        stats: e.stats,
        baseInfo: e.lore,
        bonusInfo: CODEX_BONUS_INFO[e.id] || e.lore
      });
    }
    for (const item of Object.values(ITEMS)) {
      if (item.type === 'resource' || item.type === 'food') {
        const st = item.type === 'food'
          ? `+${item.hunger} Faim${item.heal ? ` | +${item.heal} Vie` : ''}${item.thirst ? ` | +${item.thirst} Soif` : ''}`
          : `Ressource | Pile max : ${item.maxStack || 64}`;
        entries.push({
          id: item.id, name: item.name, sprite: item.id,
          category: item.type === 'food' ? 'Nourriture' : 'Ressource',
          stats: st,
          baseInfo: item.info || 'Element recoltable en survie.',
          bonusInfo: CODEX_BONUS_INFO[item.id] || item.info || ''
        });
      }
    }
  } else {
    for (const item of Object.values(ITEMS)) {
      if (item.type !== 'resource' && item.type !== 'food') {
        let st = 'Objet / Construction';
        let cat = 'Equipement';
        if (item.type === 'tool') { st = `Puissance : ${item.power} | Cadence : ${item.cooldown}s`; cat = 'Outil / Arme'; }
        else if (item.hp) { st = `Resistance : ${item.hp} PV`; cat = 'Construction'; }
        else if (item.thirst) { st = `+${item.thirst} Soif`; cat = 'Hydratation'; }
        else if (item.type === 'placeable') { st = 'Station / Mobilier posable (R pour tourner, X pour demonter)'; cat = 'Station'; }
        entries.push({
          id: item.id, name: item.name, sprite: item.id,
          category: cat,
          stats: st,
          baseInfo: item.info || 'Objet fabricable pour votre survie.',
          bonusInfo: CODEX_BONUS_INFO[item.id] || item.info || ''
        });
      }
    }
  }
  return entries;
}

function renderBestiaryUI() {
  if (!bestiaryOpen) return;
  document.querySelectorAll('[data-btab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.btab === bestiaryTab);
  });

  const totalDiscoverables = CODEX_ENTITIES.length + Object.keys(ITEMS).length;
  bestiaryTitle.textContent = `BESTIAIRE & CODEX (${discoveredSet.size}/${totalDiscoverables})`;
  bestiaryContent.innerHTML = '';

  if (bestiaryTab === 'achievements') {
    const progWrap = document.createElement('div');
    progWrap.className = 'ach-progress-wrap';
    progWrap.innerHTML = `
      <div class="section-label" style="margin-bottom:6px;">PROGRESSION DES SUCCES (${unlockedAchievements.size}/${ACHIEVEMENTS.length})</div>
      <div class="ach-progress-bg"><div id="bestiary-ach-bar" class="ach-progress-fill"></div></div>
    `;
    bestiaryContent.appendChild(progWrap);

    const list = document.createElement('div');
    list.className = achievementsSortedMode ? 'ach-list tree-host' : 'ach-list bestiary-scroll-pane';
    bestiaryContent.appendChild(list);
    renderAchievementsInto(list, null, progWrap.querySelector('#bestiary-ach-bar'));
    return;
  }

  if (bestiaryTab === 'settings') {
    const pane = document.createElement('div');
    pane.className = 'bestiary-scroll-pane';
    const list = document.createElement('div');
    list.className = 'settings-list';
    list.innerHTML = `
      <div class="setting-row">
        <div>
          <strong>Notifications du Bestiaire</strong>
          <span>Afficher une grande notification en haut de l ecran a chaque nouvel element decouvert</span>
        </div>
        <button id="bestiary-notif-toggle" class="hud-btn">${bestiaryNotifsEnabled ? 'ACTIVE (ON)' : 'COUPE (OFF)'}</button>
      </div>
      <div class="setting-row">
        <div>
          <strong>Mode trie des Succes (Style Minecraft)</strong>
          <span>ON : grand arbre navigable a la souris par branches &bull; OFF : liste classique non triee</span>
        </div>
        <button id="ach-sort-toggle" class="hud-btn">${achievementsSortedMode ? 'MODE TRIE : ON' : 'MODE TRIE : OFF'}</button>
      </div>
    `;
    pane.appendChild(list);
    bestiaryContent.appendChild(pane);

    list.querySelector('#bestiary-notif-toggle').onclick = () => {
      bestiaryNotifsEnabled = !bestiaryNotifsEnabled;
      saveBestiarySettings();
      renderBestiaryUI();
    };
    list.querySelector('#ach-sort-toggle').onclick = () => {
      achievementsSortedMode = !achievementsSortedMode;
      saveBestiarySettings();
      renderBestiaryUI();
    };
    return;
  }

  // Affichage 2 panneaux style Grounded (Liste a gauche + Fiche detaillee a droite)
  const entries = getBestiaryEntriesForTab(bestiaryTab);
  if (!entries.some(e => e.id === selectedBestiaryId)) {
    const firstFound = entries.find(e => discoveredSet.has(e.id));
    selectedBestiaryId = (firstFound || entries[0])?.id || null;
  }

  const split = document.createElement('div');
  split.className = 'bestiary-split';

  const leftCol = document.createElement('div');
  leftCol.className = 'bestiary-list-col';

  const rightCol = document.createElement('div');
  rightCol.className = 'bestiary-detail-col';

  function renderDetail(ent) {
    rightCol.innerHTML = '';
    if (!ent) return;
    const found = discoveredSet.has(ent.id);

    const hero = document.createElement('div');
    hero.className = 'codex-detail-hero';

    const pedestal = document.createElement('div');
    pedestal.className = 'codex-big-pedestal';
    if (found) {
      const cv = document.createElement('canvas');
      cv.width = 96; cv.height = 96;
      drawItemSprite(cv.getContext('2d'), ent.sprite, 96);
      pedestal.appendChild(cv);
    } else {
      pedestal.textContent = '?';
    }
    hero.appendChild(pedestal);

    const title = document.createElement('div');
    title.className = 'codex-detail-title';
    title.textContent = found ? ent.name : 'Element inconnu (???)';
    hero.appendChild(title);

    const badge = document.createElement('div');
    badge.className = 'codex-detail-badge';
    badge.textContent = found ? ent.category : 'Non decouvert';
    hero.appendChild(badge);
    rightCol.appendChild(hero);

    const baseSec = document.createElement('div');
    baseSec.className = 'codex-detail-section';
    if (found) {
      baseSec.innerHTML = `
        <h4>Informations de base</h4>
        <div class="codex-detail-stats">${ent.stats}</div>
        <div class="codex-detail-text">${ent.baseInfo}</div>
      `;
    } else {
      baseSec.innerHTML = `
        <h4>Informations de base</h4>
        <div class="codex-detail-text">Vous n avez pas encore decouvert cet element. Explorez le monde, recoltez des ressources, fabriquez de nouveaux objets ou affrontez des creatures pour debloquer cette fiche.</div>
      `;
    }
    rightCol.appendChild(baseSec);

    const bonusSec = document.createElement('div');
    bonusSec.className = 'codex-detail-section bonus';
    if (found) {
      bonusSec.innerHTML = `
        <h4>Informations bonus</h4>
        <div class="codex-detail-text">${ent.bonusInfo}</div>
      `;
    } else {
      bonusSec.innerHTML = `
        <h4>Informations bonus</h4>
        <div class="codex-detail-text">Decouvrez cet element pour acceder aux notes de survie et astuces avancees.</div>
      `;
    }
    rightCol.appendChild(bonusSec);
  }

  for (const ent of entries) {
    const found = discoveredSet.has(ent.id);
    const row = document.createElement('div');
    row.className = 'codex-list-item ' + (found ? 'discovered' : 'locked') + (ent.id === selectedBestiaryId ? ' active' : '');

    const mini = document.createElement('div');
    mini.className = 'codex-mini-icon';
    if (found) {
      const cv = document.createElement('canvas');
      cv.width = 28; cv.height = 28;
      drawItemSprite(cv.getContext('2d'), ent.sprite, 28);
      mini.appendChild(cv);
    } else {
      mini.textContent = '?';
    }
    row.appendChild(mini);

    const meta = document.createElement('div');
    meta.className = 'codex-list-meta';
    meta.innerHTML = `<strong>${found ? ent.name : '???'}</strong><span>${found ? ent.category : 'Non decouvert'}</span>`;
    row.appendChild(meta);

    row.onclick = () => {
      selectedBestiaryId = ent.id;
      leftCol.querySelectorAll('.codex-list-item').forEach(el => el.classList.remove('active'));
      row.classList.add('active');
      renderDetail(ent);
    };

    leftCol.appendChild(row);
  }

  const initialEnt = entries.find(e => e.id === selectedBestiaryId) || entries[0];
  renderDetail(initialEnt);

  split.appendChild(leftCol);
  split.appendChild(rightCol);
  bestiaryContent.appendChild(split);
}

function screenToWorld(sx, sy) {
  return {
    x: (sx - canvas.width / 2) / camera.zoom + camera.x,
    y: (sy - canvas.height / 2) / camera.zoom + camera.y
  };
}

// ==================== BASE DE SAUVEGARDES PERMANENTE ====================
function createBasePlateRecord() {
  const bpWorld = createBasePlateWorld();
  const slots = Array(24).fill(null);
  slots[0] = { id: 'stone_sword', count: 1 };
  slots[1] = { id: 'club', count: 1 };
  slots[2] = { id: 'flint_axe', count: 1 };
  slots[3] = { id: 'flint_pick', count: 1 };
  slots[4] = { id: 'bow', count: 1 };
  slots[5] = { id: 'torch', count: 4 };
  slots[6] = { id: 'arrow', count: 32 };
  slots[7] = { id: 'big_canteen_2', count: 1 };
  slots[8] = { id: 'mutton_raw', count: 6 };
  slots[9] = { id: 'beef_raw', count: 6 };
  slots[10] = { id: 'coal', count: 8 };
  slots[11] = { id: 'wood', count: 32 };
  slots[12] = { id: 'stone', count: 32 };
  slots[13] = { id: 'flint', count: 16 };
  slots[14] = { id: 'bone', count: 16 };
  slots[15] = { id: 'wool', count: 8 };
  slots[16] = { id: 'leather', count: 8 };
  slots[17] = { id: 'wood_pick', count: 1 };
  slots[18] = { id: 'canteen_empty', count: 1 };
  slots[19] = { id: 'hammer', count: 1 };

  return {
    id: BASEPLATE_ID,
    name: `Base Plate — Test (v${GAME_VERSION})`,
    isBasePlate: true,
    version: GAME_VERSION,
    updatedAt: Date.now(),
    dayCount: 1,
    timeOfDay: 0.08,
    isDead: false,
    player: {
      x: bpWorld.spawnX, y: bpWorld.spawnY,
      hp: 100, hunger: 100, thirst: 100,
      slots, selectedSlot: 1,
      spawnX: bpWorld.spawnX, spawnY: bpWorld.spawnY, spawnBedId: bpWorld.spawnBedId
    },
    world: {
      seed: bpWorld.seed, profileIndex: bpWorld.profileIndex, profileName: bpWorld.profileName,
      isBasePlate: true, spawnX: bpWorld.spawnX, spawnY: bpWorld.spawnY,
      chunks: bpWorld.chunks, floors: bpWorld.floors, roofs: bpWorld.roofs,
      objects: bpWorld.objects, animals: bpWorld.animals, corpses: [], mobs: []
    }
  };
}

function createNewSurvivalRecord(name) {
  const w = createWorld();
  const slots = Array(24).fill(null);
  slots[0] = { id: 'berry', count: 2 };
  return {
    id: 'surv_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
    name: name || 'Ma Survie',
    isBasePlate: false,
    version: GAME_VERSION,
    updatedAt: Date.now(),
    dayCount: 1, timeOfDay: 0.08, isDead: false, tutorialStep: 0, tutorialDismissed: false,
    player: {
      x: w.spawnX, y: w.spawnY, hp: 100, hunger: 100, thirst: 100,
      slots, selectedSlot: 0, spawnX: w.spawnX, spawnY: w.spawnY, spawnBedId: null
    },
    world: {
      seed: w.seed, profileIndex: w.profileIndex, profileName: w.profileName,
      isBasePlate: false, spawnX: w.spawnX, spawnY: w.spawnY,
      chunks: w.chunks, floors: {}, roofs: {}, objects: w.objects, animals: w.animals, corpses: [], mobs: []
    }
  };
}

function readSurvivalsDB() {
  let db = { basePlateVersion: null, survivals: [] };
  try {
    const raw = localStorage.getItem(SURVIVALS_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.survivals)) db = parsed;
    }
  } catch {}

  try {
    const legacyRaw = localStorage.getItem(LEGACY_V06_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw);
      if (leg && leg.world && leg.player) {
        db.survivals.push({
          id: 'surv_migrated_v06_' + Date.now(),
          name: 'Survie importee (v0.6)',
          isBasePlate: false, version: GAME_VERSION, updatedAt: Date.now(),
          dayCount: leg.dayCount || 1, timeOfDay: leg.timeOfDay ?? 0.08, isDead: Boolean(leg.isDead),
          player: leg.player, world: leg.world
        });
      }
      localStorage.removeItem(LEGACY_V06_KEY);
    }
  } catch {}

  const bpIdx = db.survivals.findIndex(s => s.id === BASEPLATE_ID);
  if (db.basePlateVersion !== GAME_VERSION || bpIdx === -1) {
    const freshBP = createBasePlateRecord();
    if (bpIdx !== -1) db.survivals.splice(bpIdx, 1);
    db.survivals.unshift(freshBP);
    db.basePlateVersion = GAME_VERSION;
    writeSurvivalsDB(db);
  } else if (bpIdx > 0) {
    const [bp] = db.survivals.splice(bpIdx, 1);
    db.survivals.unshift(bp);
    writeSurvivalsDB(db);
  }
  return db;
}

function writeSurvivalsDB(db) {
  try { localStorage.setItem(SURVIVALS_DB_KEY, JSON.stringify(db)); } catch {}
}

function saveCurrentSurvival(showFeedback = false) {
  if (mode !== 'playing' || !world || !player || !currentSurvivalId) return;
  const db = readSurvivalsDB();
  const idx = db.survivals.findIndex(s => s.id === currentSurvivalId);
  const record = {
    id: currentSurvivalId, name: currentSurvivalName, isBasePlate: isCurrentBasePlate,
    version: GAME_VERSION, updatedAt: Date.now(), dayCount, timeOfDay, isDead,
    discovered: [...discoveredSet],
    tutorialStep, tutorialDismissed,
    player: {
      x: player.x, y: player.y, hp: player.hp, hunger: player.hunger, thirst: player.thirst, oxygen: player.oxygen,
      slots: player.slots, selectedSlot: player.selectedSlot,
      spawnX: player.spawnX, spawnY: player.spawnY, spawnBedId: player.spawnBedId
    },
    world: {
      seed: world.seed, profileIndex: world.profileIndex ?? 0, profileName: world.profileName,
      isBasePlate: isCurrentBasePlate, spawnX: world.spawnX, spawnY: world.spawnY,
      chunks: world.chunks, floors: world.floors, roofs: world.roofs,
      objects: world.objects, animals: world.animals, corpses: world.corpses, mobs: world.mobs
    }
  };
  if (idx !== -1) db.survivals[idx] = record;
  else db.survivals.push(record);
  writeSurvivalsDB(db);
  if (showFeedback) addFloatingText(player.x, player.y - 28, 'Survie sauvegardee', '#72e69b');
}

function launchSurvivalRecord(rec) {
  currentSurvivalId = rec.id;
  currentSurvivalName = rec.name;
  isCurrentBasePlate = Boolean(rec.isBasePlate);

  const migratedWorld = migrateLegacyTilesToChunks(rec.world);

  // Mise a niveau des fours et coffres existants
  for (const obj of (migratedWorld.objects || [])) {
    if (obj.type === 'furnace') {
      if (obj.input === undefined) obj.input = null;
      if (obj.fuel === undefined) obj.fuel = null;
      if (obj.output === undefined) obj.output = null;
      if (obj.burnRemaining === undefined) obj.burnRemaining = (obj.fuelCharges || 0) * COOK_TIME_PER_ITEM;
      if (obj.burnMax === undefined) obj.burnMax = Math.max(COOK_TIME_PER_ITEM, obj.burnRemaining);
      if (obj.cookProgress === undefined) obj.cookProgress = 0;
    }
    if (obj.type === 'chest' && !Array.isArray(obj.items)) {
      obj.items = Array(18).fill(null);
    }
    if (obj.type === 'water_purifier') {
      if (obj.input === undefined) obj.input = null;
      if (obj.fuel === undefined) obj.fuel = null;
      if (obj.output === undefined) obj.output = null;
      if (obj.burnRemaining === undefined) obj.burnRemaining = 0;
      if (obj.burnMax === undefined) obj.burnMax = PURIFY_TIME_PER_ITEM;
      if (obj.purifyProgress === undefined) obj.purifyProgress = 0;
    }
  }

  const upgradedMobs = (migratedWorld.mobs || []).map(m => ({
    burnTimer: 0, burnTickTimer: 0, stunTimer: 0, spawnTimer: 0, spawnDuration: 1.15,
    raidCommitted: false, raidPath: null, raidPathTimer: 0, ...m
  }));

  const upgradedAnimals = (migratedWorld.animals || []).map(a => ({
    burnTimer: 0, burnTickTimer: 0, stunTimer: 0, ...a
  }));

  world = {
    ...migratedWorld,
    mobs: upgradedMobs, animals: upgradedAnimals,
    projectiles: [], footprints: [], particles: [], slashes: [], floatingTexts: []
  };
  syncNextObjId(world.objects, world.corpses, world.animals, world.mobs);

  player = {
    x: rec.player.x, y: rec.player.y, speed: 175, radius: 14, angle: 0,
    hp: rec.player.hp ?? 100, maxHp: 100,
    hunger: rec.player.hunger ?? 100, maxHunger: 100,
    thirst: rec.player.thirst ?? 100, maxThirst: 100,
    oxygen: rec.player.oxygen ?? 15, maxOxygen: 15,
    swingTimer: 0, attackCooldown: 0, hurtTimer: 0, stepDist: 0, stepSide: 1,
    slots: rec.player.slots || Array(24).fill(null),
    selectedSlot: rec.player.selectedSlot || 0,
    spawnX: rec.player.spawnX ?? world.spawnX, spawnY: rec.player.spawnY ?? world.spawnY,
    spawnBedId: rec.player.spawnBedId ?? null,
    get heldItemId() { const s = this.slots[this.selectedSlot]; return s ? s.id : null; }
  };

  ensureChunksAround(world, player.x, player.y, 2);

  camera = { x: player.x, y: player.y, zoom: BASE_ZOOM };
  dayCount = rec.dayCount || 1;
  timeOfDay = rec.timeOfDay ?? 0.08;
  isDead = Boolean(rec.isDead);
  spawnTimer = 2; screenShake = 0; paused = false;
  invOpen = false; activeCorpse = null; activeFurnace = null; activePurifier = null; activeChest = null; bestiaryOpen = false;
  discoveredSet = new Set(Array.isArray(rec.discovered) ? rec.discovered : []);
  tutorialStep = typeof rec.tutorialStep === 'number' ? rec.tutorialStep : (isCurrentBasePlate ? 5 : 0);
  tutorialDismissed = Boolean(rec.tutorialDismissed) || isCurrentBasePlate;
  playTimeSinceExport = 0;
  for (const s of player.slots) if (s) discoveredSet.add(s.id);
  pickedSlotIndex = null; chestPicked = null;
  activeRoofKeys = new Set(); roofAlpha = 1; interiorKeys = new Set(); enclosedAlpha = 0;
  zombieFlowField = null;

  mode = 'playing';
  minimapBiome.textContent = world.profileName || 'CARTE';
  mainMenu.classList.add('hidden');
  survivalsModal.classList.add('hidden');
  settingsModal.classList.add('hidden');
  changelogModal.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  invOverlay.classList.add('hidden');
  furnaceOverlay.classList.add('hidden');
  purifierOverlay.classList.add('hidden');
  chestOverlay.classList.add('hidden');
  corpseOverlay.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  gameUI.classList.remove('hidden');

  if (isDead) {
    gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}. Votre equipement repose sur votre cadavre.`;
    gameoverScreen.classList.remove('hidden');
  } else {
    gameoverScreen.classList.add('hidden');
  }
  refreshInventoryUI();
  updateDynamicKeyLabels();
}

function renderSurvivalsModal() {
  const db = readSurvivalsDB();
  survivalsListEl.innerHTML = '';

  for (const rec of db.survivals) {
    const card = document.createElement('div');
    card.className = 'survival-card' + (rec.isBasePlate ? ' baseplate' : '');

    const info = document.createElement('div');
    info.className = 'survival-info';
    const badge = rec.isBasePlate
      ? `<span class="survival-badge">AUTO v${GAME_VERSION}</span>`
      : `<span class="survival-badge" style="background:#382a20;border-color:#6b4e38;color:#d4c3b2;">v${rec.version || GAME_VERSION}</span>`;
    info.innerHTML = `
      <div class="survival-title-row"><strong>${rec.name}</strong>${badge}</div>
      <div class="survival-meta">Jour ${rec.dayCount || 1} &bull; ${rec.world?.profileName || 'Survie'}</div>
    `;
    card.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'survival-actions';

    const playBtn = document.createElement('button');
    playBtn.className = 'hud-btn'; playBtn.textContent = 'JOUER';
    playBtn.onclick = () => launchSurvivalRecord(rec);
    actions.appendChild(playBtn);

    if (rec.isBasePlate) {
      const resetBtn = document.createElement('button');
      resetBtn.className = 'hud-btn secondary'; resetBtn.textContent = 'REINITIALISER';
      resetBtn.onclick = () => {
        const fresh = createBasePlateRecord();
        const curDb = readSurvivalsDB();
        const idx = curDb.survivals.findIndex(s => s.id === BASEPLATE_ID);
        if (idx !== -1) curDb.survivals[idx] = fresh;
        else curDb.survivals.unshift(fresh);
        writeSurvivalsDB(curDb);
        renderSurvivalsModal();
      };
      actions.appendChild(resetBtn);
    } else {
      const expBtn = document.createElement('button');
      expBtn.className = 'hud-btn secondary'; expBtn.textContent = 'EXPORTER';
      expBtn.onclick = () => exportSurvivalRecord(rec);
      actions.appendChild(expBtn);

      const delBtn = document.createElement('button');
      delBtn.className = 'hud-btn danger'; delBtn.textContent = 'X';
      delBtn.onclick = () => {
        const curDb = readSurvivalsDB();
        curDb.survivals = curDb.survivals.filter(s => s.id !== rec.id);
        writeSurvivalsDB(curDb);
        renderSurvivalsModal();
      };
      actions.appendChild(delBtn);
    }

    card.appendChild(actions);
    survivalsListEl.appendChild(card);
  }
}

function exportSurvivalRecord(rec) {
  const blob = new Blob([JSON.stringify(rec)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinder-${(rec.name || 'survie').toLowerCase().replace(/[^a-z0-9_-]+/g, '_')}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function createAndLaunchNewSurvival() {
  const db = readSurvivalsDB();
  const userCount = db.survivals.filter(s => !s.isBasePlate).length;
  const name = newSurvivalNameInput.value.trim() || `Survie #${userCount + 1}`;
  newSurvivalNameInput.value = '';
  const rec = createNewSurvivalRecord(name);
  db.survivals.push(rec);
  writeSurvivalsDB(db);
  launchSurvivalRecord(rec);
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data) return;

      if (data.cinderFullBackup && Array.isArray(data.survivals)) {
        const db = readSurvivalsDB();
        let importedCount = 0;
        for (const s of data.survivals) {
          if (!s || !s.world || !s.player) continue;
          s.id = 'surv_imp_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
          s.isBasePlate = false;
          s.version = GAME_VERSION;
          s.name = (s.name || 'Survie importee').slice(0, 26);
          db.survivals.push(s);
          importedCount++;
        }
        writeSurvivalsDB(db);

        if (Array.isArray(data.achievements)) {
          for (const a of data.achievements) unlockedAchievements.add(a);
          saveGlobalAchievements();
        }
        if (data.settings) {
          if (typeof data.settings.notifs === 'boolean') bestiaryNotifsEnabled = data.settings.notifs;
          if (typeof data.settings.sortedAch === 'boolean') achievementsSortedMode = data.settings.sortedAch;
          if (typeof data.settings.graphicsUltra === 'boolean') graphicsUltra = data.settings.graphicsUltra;
          if (typeof data.settings.backupReminder === 'boolean') backupReminderEnabled = data.settings.backupReminder;
          if (typeof data.settings.autoExport === 'boolean') autoExportOnMenu = data.settings.autoExport;
          saveBestiarySettings();
        }
        if (data.keybinds) {
          const def = getPresetKeybinds('azerty');
          for (const act of KEYBIND_ACTIONS) {
            if (data.keybinds[act.id]?.code) def[act.id] = data.keybinds[act.id];
          }
          keybinds = def;
          saveKeybinds();
          updateDynamicKeyLabels();
        }
        updateSettingsUI();
        renderSurvivalsModal();
        showGameToast('Sauvegarde complete importee', `${importedCount} survie(s) restauree(s)`, 'chest', true);
        return;
      }

      if (!data.world || !data.player) return;
      data.id = 'surv_imp_' + Date.now();
      data.isBasePlate = false; data.version = GAME_VERSION;
      data.name = (data.name || 'Survie importee').slice(0, 26);
      const db = readSurvivalsDB();
      db.survivals.push(data);
      writeSurvivalsDB(db);
      renderSurvivalsModal();
      showGameToast('Survie importee', data.name, 'chest', false);
    } catch {}
  };
  reader.readAsText(file);
}

// ==================== MENU & RESPAWN ====================
function initMenuPreviewWorld() {
  world = createWorld();
  player = {
    x: world.spawnX, y: world.spawnY, angle: 0,
    slots: Array(24).fill(null), selectedSlot: 0, spawnBedId: null,
    get heldItemId() { return null; }
  };
  camera = { x: world.spawnX, y: world.spawnY, zoom: 1.25 };
  timeOfDay = 0.08;
}

function returnToMenu() {
  if (mode === 'playing') {
    saveCurrentSurvival();
    if (autoExportOnMenu && !isCurrentBasePlate) exportCurrentSurvivalFromGame();
  }
  mode = 'menu'; paused = false;
  if (tutorialBox) tutorialBox.classList.add('hidden');
  closeAllModals();
  gameUI.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  mainMenu.classList.remove('hidden');
}

function closeAllModals() {
  invOpen = false; activeCorpse = null; activeFurnace = null; activePurifier = null; activeChest = null; bestiaryOpen = false;
  pickedSlotIndex = null; chestPicked = null;
  hideTooltip();
  invOverlay.classList.add('hidden');
  furnaceOverlay.classList.add('hidden');
  purifierOverlay.classList.add('hidden');
  chestOverlay.classList.add('hidden');
  corpseOverlay.classList.add('hidden');
  bestiaryOverlay.classList.add('hidden');
}

function resetCurrentSurvival() {
  const db = readSurvivalsDB();
  const fresh = isCurrentBasePlate ? createBasePlateRecord() : createNewSurvivalRecord(currentSurvivalName || 'Survie');
  if (!isCurrentBasePlate) fresh.id = currentSurvivalId;
  const idx = db.survivals.findIndex(s => s.id === fresh.id);
  if (idx !== -1) db.survivals[idx] = fresh; else db.survivals.push(fresh);
  writeSurvivalsDB(db);
  launchSurvivalRecord(fresh);
}

function respawnInWorld() {
  if (!isDead) return;
  let rx = player.spawnX; let ry = player.spawnY;
  if (player.spawnBedId) {
    const bed = world.objects.find(o => o.id === player.spawnBedId);
    if (bed) { rx = bed.x; ry = bed.y; }
    else { player.spawnBedId = null; rx = world.spawnX; ry = world.spawnY; player.spawnX = rx; player.spawnY = ry; }
  }
  player.x = rx; player.y = ry;
  player.hp = player.maxHp; player.hunger = 80; player.thirst = 80; player.oxygen = player.maxOxygen;
  player.hurtTimer = 0; player.slots = Array(24).fill(null); player.selectedSlot = 0;
  isDead = false;

  for (const mob of world.mobs) {
    if (Math.hypot(mob.x - rx, mob.y - ry) < 160) {
      const a = Math.atan2(mob.y - ry, mob.x - rx);
      mob.x = rx + Math.cos(a) * 200; mob.y = ry + Math.sin(a) * 200; mob.aiState = 'wander';
    }
  }
  gameoverScreen.classList.add('hidden');
  lowHpVignette.classList.add('hidden');
  refreshInventoryUI();
  addFloatingText(player.x, player.y - 26, 'Reapparu ! Retrouvez votre cadavre', '#f5c378');
  saveCurrentSurvival();
}

function togglePause() {
  if (mode !== 'playing' || isDead) return;
  if (!controlsModal.classList.contains('hidden')) { closeControlsModal(); return; }
  if (invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) { closeAllModals(); refreshInventoryUI(); return; }
  paused = !paused;
  mouse.down = false; hideTooltip();
  if (paused) {
    saveCurrentSurvival();
    updatePauseExportStatus();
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
  settingGraphicsBtn.textContent = graphicsUltra ? 'ULTRA' : 'CLASSIQUE';
  pauseGraphicsBtn.textContent = graphicsUltra ? 'GRAPHISMES : ULTRA' : 'GRAPHISMES : CLASSIQUE';
  if (settingBackupRemindBtn) settingBackupRemindBtn.textContent = backupReminderEnabled ? 'ACTIVE' : 'COUPE';
  if (settingAutoExportBtn) {
    settingAutoExportBtn.textContent = autoExportOnMenu ? 'ACTIVE' : 'COUPE';
    settingAutoExportBtn.classList.toggle('secondary', !autoExportOnMenu);
  }
}

// ==================== TOOLTIPS ====================
function showTooltip(itemId, x, y, slotData = null) {
  const item = ITEMS[itemId];
  if (!item) return;
  let statsHtml = '';
  if (item.type === 'tool') {
    const speedTxt = item.cooldown <= 0.18 ? 'Tres rapide' : item.cooldown <= 0.28 ? 'Rapide' : 'Normale';
    statsHtml += `<div class="tt-stat">Puissance : ${item.power} &bull; Vitesse : ${speedTxt}</div>`;
  } else if (item.type === 'food') {
    statsHtml += `<div class="tt-stat">+${item.hunger} Faim &bull; +${item.heal} Vie${item.thirst ? ` &bull; +${item.thirst} Soif` : ''}</div>`;
  } else if (item.type === 'drink') {
    statsHtml += `<div class="tt-stat">+${item.thirst} Soif${item.hungerCost ? ` &bull; -${item.hungerCost} Faim (Eau salee)` : ' (Eau douce)'}</div>`;
  } else if (item.type === 'purifying_canteen') {
    const fr = slotData?.fresh || 0;
    const sa = slotData?.salt || 0;
    const rem = sa > 0 ? Math.max(1, Math.ceil(AUTO_PURIFY_TIME - (slotData?.purifyProgress || 0))) : 0;
    statsHtml += `<div class="tt-stat">Douce : ${fr}/2 &bull; Salee : ${sa}/2${sa > 0 ? ` &bull; Prochaine dose : ${rem}s` : ''}</div>`;
  } else if (item.hp) {
    statsHtml += `<div class="tt-stat">Resistance : ${item.hp} PV</div>`;
  }
  tooltipEl.innerHTML = `<div class="tt-title">${item.name}</div>${statsHtml}${item.info ? `<div class="tt-note">${item.info}</div>` : ''}`;
  tooltipEl.classList.remove('hidden');

  const pad = 14;
  let tx = x + pad; let ty = y + pad;
  const rect = tooltipEl.getBoundingClientRect();
  if (tx + rect.width > window.innerWidth - 10) tx = x - rect.width - pad;
  if (ty + rect.height > window.innerHeight - 10) ty = y - rect.height - pad;
  tooltipEl.style.left = `${tx}px`; tooltipEl.style.top = `${ty}px`;
}
function hideTooltip() { tooltipEl.classList.add('hidden'); }

// ==================== INVENTAIRE & HELPER SLOTS ====================
function countItem(id) {
  let total = 0;
  for (const s of player.slots) if (s && s.id === id) total += s.count;
  return total;
}

function addItemToArray(arr, id, amount) {
  const item = ITEMS[id];
  if (!item) return 0;
  let remaining = amount;
  const maxStack = item.maxStack || 64;

  if (maxStack > 1) {
    for (let i = 0; i < arr.length && remaining > 0; i++) {
      const s = arr[i];
      if (s && s.id === id && s.count < maxStack) {
        const add = Math.min(remaining, maxStack - s.count);
        s.count += add; remaining -= add;
      }
    }
  }
  for (let i = 0; i < arr.length && remaining > 0; i++) {
    if (!arr[i]) {
      const add = Math.min(remaining, maxStack);
      arr[i] = { id, count: add }; remaining -= add;
    }
  }
  return amount - remaining;
}

function addItem(id, amount) {
  const added = addItemToArray(player.slots, id, amount);
  if (added > 0) {
    discoverCodexEntry(id);
    if (id === 'wood') unlockAchievement('first_wood');
    else if (id === 'stone') unlockAchievement('first_stone');
    else if (id === 'flint') unlockAchievement('first_flint');
    else if (id === 'coal') unlockAchievement('mine_coal');
    else if (id === 'workbench') unlockAchievement('first_workbench');
    else if (id === 'bed') unlockAchievement('craft_bed');
    else if (id === 'big_canteen_0' || id === 'big_canteen_1' || id === 'big_canteen_2') unlockAchievement('leather_canteen');
  }
  refreshInventoryUI();
  return added;
}

function consumeItem(id, amount, preferredSlot = -1) {
  let remaining = amount;
  if (preferredSlot >= 0) {
    const s = player.slots[preferredSlot];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take; remaining -= take;
      if (s.count <= 0) player.slots[preferredSlot] = null;
    }
  }
  for (let i = 0; i < player.slots.length && remaining > 0; i++) {
    const s = player.slots[i];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take; remaining -= take;
      if (s.count <= 0) player.slots[i] = null;
    }
  }
  refreshInventoryUI();
}

function renderSlotContent(slotEl, data, iconSize = 36) {
  slotEl.innerHTML = '';
  if (!data || !ITEMS[data.id]) {
    slotEl.onmouseenter = null; slotEl.onmousemove = null; slotEl.onmouseleave = null;
    return;
  }
  const item = ITEMS[data.id];
  const iconCanvas = document.createElement('canvas');
  iconCanvas.width = iconSize; iconCanvas.height = iconSize; iconCanvas.className = 'slot-sprite';
  drawItemSprite(iconCanvas.getContext('2d'), data.id, iconSize, data);
  slotEl.appendChild(iconCanvas);

  const name = document.createElement('div');
  name.className = 'slot-name'; name.textContent = item.name;
  slotEl.appendChild(name);

  if (data.count > 1 || (item.maxStack || 64) > 1) {
    const count = document.createElement('span');
    count.className = 'slot-count'; count.textContent = data.count;
    slotEl.appendChild(count);
  }

  // QOL #1 : Compteur de fleches directement sur le slot de l'Arc
  if (data.id === 'bow' && player && player.slots) {
    const arrows = countItem('arrow');
    const ammo = document.createElement('span');
    ammo.className = 'slot-ammo-count' + (arrows <= 0 ? ' empty' : '');
    ammo.textContent = arrows;
    slotEl.appendChild(ammo);
  }

  if (data.id === 'purifying_canteen') {
    const fr = data.fresh || 0;
    const sa = data.salt || 0;
    const pct = sa > 0 ? Math.min(100, ((data.purifyProgress || 0) / AUTO_PURIFY_TIME) * 100) : (fr > 0 ? 100 : 0);

    const barWrap = document.createElement('div');
    barWrap.className = 'slot-purify-bar';
    const barFill = document.createElement('div');
    barFill.className = 'slot-purify-fill';
    barFill.style.width = `${pct}%`;
    barWrap.appendChild(barFill);
    slotEl.appendChild(barWrap);
  }

  slotEl.onmouseenter = e => showTooltip(data.id, e.clientX, e.clientY, data);
  slotEl.onmousemove = e => showTooltip(data.id, e.clientX, e.clientY, data);
  slotEl.onmouseleave = hideTooltip;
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
          existing.count += add; rem -= add;
        }
      }
    }
    while (rem > 0) {
      const take = Math.min(rem, maxStack);
      bagItems.push(maxStack === 1 ? { ...s, count: 1 } : { id: s.id, count: take });
      rem -= take;
    }
  }
  bagItems.sort((a, b) => {
    const ia = ITEMS[a.id]; const ib = ITEMS[b.id];
    if (ia.sortGroup !== ib.sortGroup) return ia.sortGroup - ib.sortGroup;
    return ia.name.localeCompare(ib.name);
  });
  for (let i = 6; i < 24; i++) player.slots[i] = bagItems[i - 6] || null;
  pickedSlotIndex = null;
  playSfx('place');
  refreshInventoryUI();
}

function openInventory(station = 'hand') {
  if (paused || isDead) return;
  closeAllModals();
  invOpen = true; invStation = station; craftCategory = 'all'; mouse.down = false;

  document.querySelectorAll('.craft-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.cat === 'all'));

  if (station === 'combiner') {
    invTitle.textContent = 'COMBINEUR & INVENTAIRE';
    craftSectionTitle.textContent = 'FUSION D OUTILS & OBJETS';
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
  invOpen = false; pickedSlotIndex = null; hideTooltip();
  invOverlay.classList.add('hidden');
  refreshInventoryUI();
}

// ==================== FOUR EN TEMPS REEL (STYLE MINECRAFT / ARK) ====================
function openFurnaceModal(furnace) {
  if (paused || isDead) return;
  closeAllModals();
  activeFurnace = furnace;
  mouse.down = false;
  furnaceOverlay.classList.remove('hidden');
  renderFurnaceUI();
}

function closeFurnaceModal() {
  activeFurnace = null; hideTooltip();
  furnaceOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function updateFurnaceProgressBars() {
  if (!activeFurnace) return;
  const f = activeFurnace;
  const flamePct = f.burnMax > 0 ? Math.min(100, (f.burnRemaining / f.burnMax) * 100) : 0;
  const cookPct = Math.min(100, (f.cookProgress / COOK_TIME_PER_ITEM) * 100);
  furnaceFlameFillEl.style.width = `${flamePct}%`;
  furnaceCookFillEl.style.width = `${cookPct}%`;
  furnaceStatusTxtEl.textContent = f.burnRemaining > 0 ? `Allume (${Math.ceil(f.burnRemaining)}s)` : 'Eteint';
}

function renderFurnaceUI() {
  if (!activeFurnace) return;
  const f = activeFurnace;

  renderSlotContent(furnaceInputSlotEl, f.input, 38);
  renderSlotContent(furnaceFuelSlotEl, f.fuel, 38);
  renderSlotContent(furnaceOutputSlotEl, f.output, 38);
  updateFurnaceProgressBars();

  furnaceInputSlotEl.onclick = () => {
    if (!f.input) return;
    const added = addItem(f.input.id, f.input.count);
    if (added > 0) {
      f.input.count -= added;
      if (f.input.count <= 0) { f.input = null; f.cookProgress = 0; }
      playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };
  furnaceFuelSlotEl.onclick = () => {
    if (!f.fuel) return;
    const added = addItem(f.fuel.id, f.fuel.count);
    if (added > 0) {
      f.fuel.count -= added;
      if (f.fuel.count <= 0) f.fuel = null;
      playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };
  furnaceOutputSlotEl.onclick = () => {
    if (!f.output) return;
    const added = addItem(f.output.id, f.output.count);
    if (added > 0) {
      f.output.count -= added;
      if (f.output.count <= 0) f.output = null;
      playSfx('craft'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };

  furnacePlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = player.slots[i];
    if (data) {
      renderSlotContent(slot, data, 34);
      const isCookable = Boolean(FURNACE_COOK_MAP[data.id]);
      const isFuel = Boolean(FURNACE_FUEL_VALUES[data.id]);
      if (!isCookable && !isFuel) slot.style.opacity = '0.42';

      slot.onclick = e => {
        if (isCookable) {
          const amount = e.shiftKey ? data.count : 1;
          if (!f.input) {
            f.input = { id: data.id, count: amount };
            consumeItem(data.id, amount, i);
            playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
          } else if (f.input.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 32;
            const take = Math.min(amount, maxStack - f.input.count);
            if (take > 0) {
              f.input.count += take;
              consumeItem(data.id, take, i);
              playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
            }
          }
        } else if (isFuel) {
          const amount = e.shiftKey ? data.count : 1;
          if (!f.fuel) {
            f.fuel = { id: data.id, count: amount };
            consumeItem(data.id, amount, i);
            playSfx('fire'); renderFurnaceUI(); saveCurrentSurvival();
          } else if (f.fuel.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 64;
            const take = Math.min(amount, maxStack - f.fuel.count);
            if (take > 0) {
              f.fuel.count += take;
              consumeItem(data.id, take, i);
              playSfx('fire'); renderFurnaceUI(); saveCurrentSurvival();
            }
          }
        }
      };
    }
    furnacePlayerGridEl.appendChild(slot);
  }
}

function tickAllFurnaces(dt) {
  let uiDirty = false;
  for (const obj of world.objects) {
    if (obj.type !== 'furnace') continue;

    const canCookInput = obj.input && FURNACE_COOK_MAP[obj.input.id];
    const targetOutId = canCookInput ? FURNACE_COOK_MAP[obj.input.id] : null;
    const outputHasSpace = !targetOutId ? false : (!obj.output || (obj.output.id === targetOutId && obj.output.count < (ITEMS[targetOutId].maxStack || 32)));

    if (obj.burnRemaining > 0) {
      obj.burnRemaining = Math.max(0, obj.burnRemaining - dt);
    }

    // Consomme 1 combustible automatiquement si besoin de cuire
    if (obj.burnRemaining <= 0 && canCookInput && outputHasSpace && obj.fuel && FURNACE_FUEL_VALUES[obj.fuel.id]) {
      const fuelTime = FURNACE_FUEL_VALUES[obj.fuel.id];
      obj.burnRemaining = fuelTime;
      obj.burnMax = fuelTime;
      obj.fuel.count -= 1;
      if (obj.fuel.count <= 0) obj.fuel = null;
      if (activeFurnace === obj) uiDirty = true;
    }

    if (obj.burnRemaining > 0 && canCookInput && outputHasSpace) {
      obj.cookProgress = (obj.cookProgress || 0) + dt;
      if (obj.cookProgress >= COOK_TIME_PER_ITEM) {
        obj.cookProgress -= COOK_TIME_PER_ITEM;
        obj.input.count -= 1;
        if (obj.input.count <= 0) obj.input = null;

        if (!obj.output) obj.output = { id: targetOutId, count: 1 };
        else obj.output.count += 1;
        discoverCodexEntry(targetOutId);
        unlockAchievement('cook_meat');

        if (Math.hypot(obj.x - player.x, obj.y - player.y) < 350) playSfx('cook');
        addParticles(obj.x, obj.y - 6, '#ffd166', 6, true);
        if (activeFurnace === obj) uiDirty = true;
      }
    } else if (!canCookInput || !outputHasSpace) {
      obj.cookProgress = 0;
    }
  }

  if (activeFurnace) {
    if (uiDirty) renderFurnaceUI();
    else {
      furnaceUiTimer -= dt;
      if (furnaceUiTimer <= 0) { updateFurnaceProgressBars(); furnaceUiTimer = 0.08; }
    }
  }
}

// ==================== PURIFICATEUR D EAU (2.5s) & GOURDE PURIFICATRICE (30s/DOSE) ====================
function openPurifierModal(purifier) {
  if (paused || isDead) return;
  closeAllModals();
  activePurifier = purifier;
  mouse.down = false;
  purifierOverlay.classList.remove('hidden');
  renderPurifierUI();
}

function closePurifierModal() {
  activePurifier = null; hideTooltip();
  purifierOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function updatePurifierProgressBars() {
  if (!activePurifier) return;
  const p = activePurifier;
  const flamePct = p.burnMax > 0 ? Math.min(100, (p.burnRemaining / p.burnMax) * 100) : 0;
  const progPct = Math.min(100, ((p.purifyProgress || 0) / PURIFY_TIME_PER_ITEM) * 100);
  purifierFlameFillEl.style.width = `${flamePct}%`;
  purifierProgFillEl.style.width = `${progPct}%`;
  purifierStatusTxtEl.textContent = p.burnRemaining > 0 ? `Actif (${Math.ceil(p.burnRemaining)}s)` : 'Eteint';
}

function renderPurifierUI() {
  if (!activePurifier) return;
  const p = activePurifier;

  renderSlotContent(purifierInputSlotEl, p.input, 38);
  renderSlotContent(purifierFuelSlotEl, p.fuel, 38);
  renderSlotContent(purifierOutputSlotEl, p.output, 38);
  updatePurifierProgressBars();

  purifierInputSlotEl.onclick = () => {
    if (!p.input) return;
    const added = addItem(p.input.id, p.input.count);
    if (added > 0) {
      p.input.count -= added;
      if (p.input.count <= 0) { p.input = null; p.purifyProgress = 0; }
      playSfx('place'); renderPurifierUI(); saveCurrentSurvival();
    }
  };
  purifierFuelSlotEl.onclick = () => {
    if (!p.fuel) return;
    const added = addItem(p.fuel.id, p.fuel.count);
    if (added > 0) {
      p.fuel.count -= added;
      if (p.fuel.count <= 0) p.fuel = null;
      playSfx('place'); renderPurifierUI(); saveCurrentSurvival();
    }
  };
  purifierOutputSlotEl.onclick = () => {
    if (!p.output) return;
    const added = addItem(p.output.id, p.output.count);
    if (added > 0) {
      p.output.count -= added;
      if (p.output.count <= 0) p.output = null;
      playSfx('craft'); renderPurifierUI(); saveCurrentSurvival();
    }
  };

  purifierPlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = player.slots[i];
    if (data) {
      renderSlotContent(slot, data, 34);
      const isSaltCanteen = Boolean(PURIFIER_MAP[data.id]);
      const isFuel = Boolean(PURIFIER_FUEL_VALUES[data.id]);
      if (!isSaltCanteen && !isFuel) slot.style.opacity = '0.42';

      slot.onclick = e => {
        if (isSaltCanteen) {
          if (!p.input) {
            p.input = { id: data.id, count: 1 };
            consumeItem(data.id, 1, i);
            playSfx('place'); renderPurifierUI(); saveCurrentSurvival();
          }
        } else if (isFuel) {
          const amount = e.shiftKey ? data.count : 1;
          if (!p.fuel) {
            p.fuel = { id: data.id, count: amount };
            consumeItem(data.id, amount, i);
            playSfx('fire'); renderPurifierUI(); saveCurrentSurvival();
          } else if (p.fuel.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 64;
            const take = Math.min(amount, maxStack - p.fuel.count);
            if (take > 0) {
              p.fuel.count += take;
              consumeItem(data.id, take, i);
              playSfx('fire'); renderPurifierUI(); saveCurrentSurvival();
            }
          }
        }
      };
    }
    purifierPlayerGridEl.appendChild(slot);
  }
}

function tickAllPurifiers(dt) {
  let uiDirty = false;
  for (const obj of world.objects) {
    if (obj.type !== 'water_purifier') continue;

    const canPurify = obj.input && PURIFIER_MAP[obj.input.id];
    const targetOutId = canPurify ? PURIFIER_MAP[obj.input.id] : null;
    const outputHasSpace = Boolean(targetOutId) && !obj.output;

    if (obj.burnRemaining > 0) {
      obj.burnRemaining = Math.max(0, obj.burnRemaining - dt);
    }

    if (obj.burnRemaining <= 0 && canPurify && outputHasSpace && obj.fuel && PURIFIER_FUEL_VALUES[obj.fuel.id]) {
      const fuelTime = PURIFIER_FUEL_VALUES[obj.fuel.id];
      obj.burnRemaining = fuelTime;
      obj.burnMax = fuelTime;
      obj.fuel.count -= 1;
      if (obj.fuel.count <= 0) obj.fuel = null;
      if (activePurifier === obj) uiDirty = true;
    }

    if (obj.burnRemaining > 0 && canPurify && outputHasSpace) {
      obj.purifyProgress = (obj.purifyProgress || 0) + dt;
      if (obj.purifyProgress >= PURIFY_TIME_PER_ITEM) {
        obj.purifyProgress = 0;
        obj.input.count -= 1;
        if (obj.input.count <= 0) obj.input = null;
        obj.output = { id: targetOutId, count: 1 };
        discoverCodexEntry(targetOutId);
        if (Math.hypot(obj.x - player.x, obj.y - player.y) < 350) playSfx('fill');
        addParticles(obj.x, obj.y - 6, '#5ee3ff', 8, true);
        if (activePurifier === obj) uiDirty = true;
      }
    } else if (!canPurify || !outputHasSpace) {
      obj.purifyProgress = 0;
    }
  }

  if (activePurifier) {
    if (uiDirty) renderPurifierUI();
    else {
      purifierUiTimer -= dt;
      if (purifierUiTimer <= 0) { updatePurifierProgressBars(); purifierUiTimer = 0.08; }
    }
  }
}

function tickPurifyingCanteens(dt) {
  let completedDose = false;
  let anyActive = false;

  for (let i = 0; i < player.slots.length; i++) {
    const s = player.slots[i];
    if (!s || s.id !== 'purifying_canteen') continue;
    if (s.fresh === undefined) s.fresh = 0;
    if (s.salt === undefined) s.salt = 0;
    if (s.purifyProgress === undefined) s.purifyProgress = 0;

    if (s.salt > 0) {
      anyActive = true;
      s.purifyProgress += dt;
      if (s.purifyProgress >= AUTO_PURIFY_TIME) {
        s.purifyProgress -= AUTO_PURIFY_TIME;
        s.salt = Math.max(0, s.salt - 1);
        s.fresh = Math.min(2, s.fresh + 1);
        if (s.salt === 0) s.purifyProgress = 0;
        completedDose = true;
        playSfx('fill');
        addFloatingText(player.x, player.y - 26, '1 dose purifiee !', '#5ee3ff', true);
      }
    } else {
      s.purifyProgress = 0;
    }
  }

  if (completedDose) {
    refreshInventoryUI();
    saveCurrentSurvival();
  } else if (anyActive) {
    canteenUiTimer -= dt;
    if (canteenUiTimer <= 0) {
      canteenUiTimer = 0.15;
      document.querySelectorAll('.slot[data-slot-index]').forEach(el => {
        const idx = Number(el.dataset.slotIndex);
        const s = player.slots[idx];
        if (!s || s.id !== 'purifying_canteen') return;
        const fill = el.querySelector('.slot-purify-fill');
        if (fill) {
          const pct = s.salt > 0 ? Math.min(100, (s.purifyProgress / AUTO_PURIFY_TIME) * 100) : (s.fresh > 0 ? 100 : 0);
          fill.style.width = `${pct}%`;
        }
      });
    }
  }
}

// ==================== COFFRE DE STOCKAGE (18 SLOTS) ====================
function sortChest() {
  if (!activeChest) return;
  const items = [];
  for (let i = 0; i < activeChest.items.length; i++) {
    const s = activeChest.items[i];
    if (!s) continue;
    const maxStack = ITEMS[s.id]?.maxStack || 64;
    let rem = s.count;
    if (maxStack > 1) {
      for (const existing of items) {
        if (existing.id === s.id && existing.count < maxStack && rem > 0) {
          const add = Math.min(rem, maxStack - existing.count);
          existing.count += add; rem -= add;
        }
      }
    }
    while (rem > 0) {
      const take = Math.min(rem, maxStack);
      items.push(maxStack === 1 ? { ...s, count: 1 } : { id: s.id, count: take });
      rem -= take;
    }
  }
  items.sort((a, b) => {
    const ia = ITEMS[a.id]; const ib = ITEMS[b.id];
    if (ia.sortGroup !== ib.sortGroup) return ia.sortGroup - ib.sortGroup;
    return ia.name.localeCompare(ib.name);
  });
  for (let i = 0; i < activeChest.items.length; i++) activeChest.items[i] = items[i] || null;
  chestPicked = null;
  playSfx('place');
  renderChestUI();
  saveCurrentSurvival();
}

function depositDuplicatesToChest() {
  if (!activeChest) return;
  const chestIds = new Set();
  for (const s of activeChest.items) if (s) chestIds.add(s.id);
  if (chestIds.size === 0) {
    playSfx('denied');
    addFloatingText(player.x, player.y - 24, 'Aucun doublon dans ce coffre', '#cbb9a8', true);
    return;
  }

  let movedTotal = 0;
  // Depose uniquement depuis le sac (slots 6..23) pour ne pas vider la barre rapide
  for (let i = 6; i < 24; i++) {
    const src = player.slots[i];
    if (!src || !chestIds.has(src.id)) continue;
    const maxStack = ITEMS[src.id]?.maxStack || 64;
    let rem = src.count;

    // 1. Completer les piles existantes dans le coffre
    for (const dst of activeChest.items) {
      if (rem <= 0) break;
      if (dst && dst.id === src.id && dst.count < maxStack) {
        const take = Math.min(rem, maxStack - dst.count);
        dst.count += take;
        rem -= take;
        movedTotal += take;
      }
    }
    // 2. Utiliser un slot libre du coffre si meme type deja present
    for (let c = 0; c < activeChest.items.length && rem > 0; c++) {
      if (!activeChest.items[c]) {
        const take = Math.min(rem, maxStack);
        activeChest.items[c] = { ...src, count: take };
        rem -= take;
        movedTotal += take;
      }
    }

    if (rem <= 0) player.slots[i] = null;
    else src.count = rem;
  }

  if (movedTotal > 0) {
    playSfx('chest');
    addFloatingText(player.x, player.y - 24, `${movedTotal} objet(s) range(s)`, '#72e69b');
    renderChestUI();
    refreshInventoryUI();
    saveCurrentSurvival();
  } else {
    playSfx('denied');
    addFloatingText(player.x, player.y - 24, 'Rien a ranger (ou coffre plein)', '#cbb9a8', true);
  }
}

function openChestModal(chest) {
  if (paused || isDead) return;
  closeAllModals();
  activeChest = chest;
  if (!Array.isArray(activeChest.items)) activeChest.items = Array(18).fill(null);
  chestPicked = null;
  mouse.down = false;
  playSfx('chest');
  chestOverlay.classList.remove('hidden');
  renderChestUI();
}

function closeChestModal() {
  activeChest = null; chestPicked = null; hideTooltip();
  chestOverlay.classList.add('hidden');
  refreshInventoryUI();
}

function handleChestSlotClick(zone, index, isShift) {
  if (!activeChest) return;
  const srcArr = zone === 'chest' ? activeChest.items : player.slots;
  const dstArr = zone === 'chest' ? player.slots : activeChest.items;

  if (isShift) {
    const src = srcArr[index];
    if (!src) return;
    const moved = addItemToArray(dstArr, src.id, src.count);
    if (moved > 0) {
      src.count -= moved;
      if (src.count <= 0) srcArr[index] = null;
      playSfx('place');
    } else {
      playSfx('denied');
    }
    chestPicked = null;
    renderChestUI();
    refreshInventoryUI();
    saveCurrentSurvival();
    return;
  }

  if (!chestPicked) {
    if (srcArr[index]) { chestPicked = { zone, index }; renderChestUI(); }
    return;
  }
  if (chestPicked.zone === zone && chestPicked.index === index) {
    chestPicked = null; renderChestUI(); return;
  }

  const fromArr = chestPicked.zone === 'chest' ? activeChest.items : player.slots;
  const from = fromArr[chestPicked.index];
  const to = srcArr[index];

  if (from && to && from.id === to.id) {
    const maxStack = ITEMS[from.id].maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move; from.count -= move;
      if (from.count <= 0) fromArr[chestPicked.index] = null;
      chestPicked = null; playSfx('place'); renderChestUI(); refreshInventoryUI(); saveCurrentSurvival();
      return;
    }
  }

  srcArr[index] = from;
  fromArr[chestPicked.index] = to;
  chestPicked = null;
  playSfx('place');
  renderChestUI();
  refreshInventoryUI();
  saveCurrentSurvival();
}

function renderChestUI() {
  if (!activeChest) return;
  chestGridEl.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (chestPicked && chestPicked.zone === 'chest' && chestPicked.index === i) slot.classList.add('picked');
    renderSlotContent(slot, activeChest.items[i], 36);
    slot.onclick = e => handleChestSlotClick('chest', i, e.shiftKey);
    chestGridEl.appendChild(slot);
  }

  chestPlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (chestPicked && chestPicked.zone === 'player' && chestPicked.index === i) slot.classList.add('picked');
    renderSlotContent(slot, player.slots[i], 36);
    if (i < 6) {
      const keyLabel = document.createElement('span');
      keyLabel.className = 'slot-key'; keyLabel.textContent = i + 1;
      slot.appendChild(keyLabel);
    }
    slot.onclick = e => handleChestSlotClick('player', i, e.shiftKey);
    chestPlayerGridEl.appendChild(slot);
  }
}

// ==================== CADAVRE ====================
function openCorpseModal(corpse) {
  if (paused || isDead) return;
  closeAllModals();
  activeCorpse = corpse; mouse.down = false;
  corpseOverlay.classList.remove('hidden');
  renderCorpseUI();
}

function closeCorpseModal() {
  activeCorpse = null; hideTooltip();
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
      renderSlotContent(slot, data, 34);
      slot.onclick = () => {
        const added = addItem(data.id, data.count);
        if (added > 0) {
          data.count -= added;
          if (data.count <= 0) activeCorpse.items.splice(i, 1);
          playSfx('place'); checkCorpseEmpty();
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
      tookAny = true; data.count -= added;
      if (data.count <= 0) activeCorpse.items.splice(i, 1);
    }
  }
  if (tookAny) { playSfx('craft'); addFloatingText(player.x, player.y - 26, 'Equipement recupere', '#72e69b'); }
  else { playSfx('denied'); }
  checkCorpseEmpty();
}

function checkCorpseEmpty() {
  if (!activeCorpse) return;
  if (activeCorpse.items.length === 0) {
    const idx = world.corpses.indexOf(activeCorpse);
    if (idx !== -1) world.corpses.splice(idx, 1);
    closeCorpseModal(); saveCurrentSurvival();
  } else { renderCorpseUI(); }
}

// ==================== GRILLE INVENTAIRE & CRAFT ====================
function handleSlotClick(index, isShift) {
  if (isShift) {
    const src = player.slots[index];
    if (!src) return;
    const isHotbar = index < 6;
    const start = isHotbar ? 6 : 0; const end = isHotbar ? 24 : 6;
    const maxStack = ITEMS[src.id].maxStack || 64;
    if (maxStack > 1) {
      for (let i = start; i < end && src.count > 0; i++) {
        const dst = player.slots[i];
        if (dst && dst.id === src.id && dst.count < maxStack) {
          const move = Math.min(src.count, maxStack - dst.count);
          dst.count += move; src.count -= move;
        }
      }
    }
    if (src.count > 0) {
      for (let i = start; i < end; i++) {
        if (!player.slots[i]) { player.slots[i] = { id: src.id, count: src.count }; src.count = 0; break; }
      }
    }
    if (src.count <= 0) player.slots[index] = null;
    pickedSlotIndex = null; refreshInventoryUI(); return;
  }

  if (pickedSlotIndex === null) {
    if (player.slots[index]) { pickedSlotIndex = index; refreshInventoryUI(); }
    return;
  }
  if (pickedSlotIndex === index) { pickedSlotIndex = null; refreshInventoryUI(); return; }

  const from = player.slots[pickedSlotIndex];
  const to = player.slots[index];
  if (from && to && from.id === to.id) {
    const maxStack = ITEMS[from.id].maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move; from.count -= move;
      if (from.count <= 0) player.slots[pickedSlotIndex] = null;
      pickedSlotIndex = null; refreshInventoryUI(); return;
    }
  }
  player.slots[index] = from; player.slots[pickedSlotIndex] = to;
  pickedSlotIndex = null; refreshInventoryUI();
}

function buildSlotElement(index, isHudHotbar = false) {
  const slot = document.createElement('div');
  slot.className = 'slot';
  slot.dataset.slotIndex = String(index);
  if (isHudHotbar && index === player.selectedSlot) slot.classList.add('active');
  if (!isHudHotbar && index === pickedSlotIndex) slot.classList.add('picked');

  renderSlotContent(slot, player.slots[index], isHudHotbar ? 32 : 36);

  if (index < 6) {
    const keyLabel = document.createElement('span');
    keyLabel.className = 'slot-key'; keyLabel.textContent = index + 1;
    slot.appendChild(keyLabel);
  }
  slot.onclick = e => {
    if (isHudHotbar) { player.selectedSlot = index; refreshInventoryUI(); }
    else { handleSlotClick(index, e.shiftKey); }
  };
  return slot;
}

function refreshInventoryUI() {
  hotbarEl.innerHTML = '';
  for (let i = 0; i < 6; i++) hotbarEl.appendChild(buildSlotElement(i, true));
  if (!invOpen) return;

  bagGrid.innerHTML = '';
  for (let i = 6; i < 24; i++) bagGrid.appendChild(buildSlotElement(i, false));

  invHotbarGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) invHotbarGrid.appendChild(buildSlotElement(i, false));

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
    if (invStation === 'workbench' && a.station !== b.station) return a.station === 'workbench' ? -1 : 1;
    return 0;
  });

  const BIG_CANTEEN_IDS = ['big_canteen_0', 'big_canteen_salt_1', 'big_canteen_salt_2', 'big_canteen_1', 'big_canteen_2'];
  for (const r of visibleRecipes) {
    const outItem = ITEMS[r.output];
    const haveCanteenTotal = countItem('canteen_empty') + countItem('canteen_salt') + countItem('canteen_full');
    const haveBigCanteenTotal = BIG_CANTEEN_IDS.reduce((acc, id) => acc + countItem(id), 0);
    const canCraftCanteen = !r.anyCanteen || haveCanteenTotal >= 1;
    const canCraftBigCanteen = !r.anyBigCanteen || haveBigCanteenTotal >= 1;
    const canCraft = canCraftCanteen && canCraftBigCanteen && Object.entries(r.cost).every(([k, v]) => countItem(k) >= v);

    const card = document.createElement('div');
    card.className = 'recipe-card ' + (canCraft ? 'craftable' : 'locked');

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 42; iconCanvas.height = 42; iconCanvas.className = 'recipe-icon';
    drawItemSprite(iconCanvas.getContext('2d'), r.output, 42);
    card.appendChild(iconCanvas);

    const body = document.createElement('div');
    body.className = 'recipe-body';
    const baseName = r.displayTitle || outItem.name;
    const titleText = r.amount > 1 ? `${baseName} x${r.amount}` : baseName;
    body.innerHTML = `<div class="recipe-head"><strong>${titleText}</strong></div><div class="recipe-desc">${r.desc}</div>`;

    const costsWrap = document.createElement('div');
    costsWrap.className = 'recipe-costs';

    if (r.anyCanteen) {
      const pill = document.createElement('span');
      pill.className = 'cost-pill ' + (haveCanteenTotal >= 1 ? 'ok' : 'miss');
      const mini = document.createElement('canvas');
      mini.width = 16; mini.height = 16;
      drawItemSprite(mini.getContext('2d'), 'canteen_empty', 16);
      pill.appendChild(mini);
      const txt = document.createElement('span');
      txt.textContent = `${haveCanteenTotal}/1`;
      pill.appendChild(txt);
      costsWrap.appendChild(pill);
    }
    if (r.anyBigCanteen) {
      const pill = document.createElement('span');
      pill.className = 'cost-pill ' + (haveBigCanteenTotal >= 1 ? 'ok' : 'miss');
      const mini = document.createElement('canvas');
      mini.width = 16; mini.height = 16;
      drawItemSprite(mini.getContext('2d'), 'big_canteen_0', 16);
      pill.appendChild(mini);
      const txt = document.createElement('span');
      txt.textContent = `${haveBigCanteenTotal}/1`;
      pill.appendChild(txt);
      costsWrap.appendChild(pill);
    }

    for (const [matId, needed] of Object.entries(r.cost)) {
      const have = countItem(matId);
      const pill = document.createElement('span');
      pill.className = 'cost-pill ' + (have >= needed ? 'ok' : 'miss');
      const mini = document.createElement('canvas');
      mini.width = 16; mini.height = 16;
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
        let outId = r.output;
        let carryFresh = 0;
        let carrySalt = 0;
        if (r.anyCanteen) {
          if (countItem('canteen_full') >= 1) {
            consumeItem('canteen_full', 1); outId = 'big_canteen_1';
          } else if (countItem('canteen_salt') >= 1) {
            consumeItem('canteen_salt', 1); outId = 'big_canteen_salt_1';
          } else {
            consumeItem('canteen_empty', 1); outId = 'big_canteen_0';
          }
        }
        if (r.anyBigCanteen) {
          for (const bid of BIG_CANTEEN_IDS) {
            if (countItem(bid) >= 1) {
              consumeItem(bid, 1);
              if (bid === 'big_canteen_2') carryFresh = 2;
              else if (bid === 'big_canteen_1') carryFresh = 1;
              else if (bid === 'big_canteen_salt_2') carrySalt = 2;
              else if (bid === 'big_canteen_salt_1') carrySalt = 1;
              break;
            }
          }
        }
        for (const [k, v] of Object.entries(r.cost)) consumeItem(k, v);
        addItem(outId, r.amount);
        if (outId === 'purifying_canteen') {
          const slot = player.slots.find(s => s && s.id === 'purifying_canteen' && s.fresh === undefined);
          if (slot) { slot.fresh = carryFresh; slot.salt = carrySalt; slot.purifyProgress = 0; }
          refreshInventoryUI();
        }
        playSfx('craft');
        addFloatingText(player.x, player.y - 26, `+${r.amount} ${baseName}`, '#f5c378');
        saveCurrentSurvival();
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
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      size: 3 + Math.random() * 4, color,
      life: 0.35 + Math.random() * 0.3, maxLife: 0.65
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
    x: x + Math.cos(angle) * 16, y: y + Math.sin(angle) * 16,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    angle, damage, life: 1.35
  });
}

// Fuite realiste : tout le troupeau fuit jusqu'a ce que le joueur sorte de leur champ de vision
function alertHerd(herdId) {
  for (const other of world.animals) {
    if (other.herdId !== herdId || other.stunTimer > 0) continue;
    other.state = 'flee';
  }
}

function handleAnimalDeath(animal, idx) {
  world.animals.splice(idx, 1);
  screenShake = Math.max(screenShake, 0.38);
  playSfx('animal');
  discoverCodexEntry(animal.animalType === 'sheep' ? 'entity_sheep' : 'entity_cow');
  unlockAchievement(animal.animalType === 'sheep' ? 'hunt_sheep' : 'hunt_cow');
  if (animal.animalType === 'sheep') {
    addParticles(animal.x, animal.y, '#f2ede4', 12);
    addItem('mutton_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Mouton Cru', '#fab1a0');
    if (Math.random() < 0.50) { addItem('wool', 1); addFloatingText(animal.x, animal.y - 38, '+1 Laine', '#ffffff'); }
  } else {
    addParticles(animal.x, animal.y, '#8f4d24', 12);
    addItem('beef_raw', 1);
    addFloatingText(animal.x, animal.y - 22, '+1 Boeuf Cru', '#fab1a0');
    if (Math.random() < 0.50) { addItem('leather', 1); addFloatingText(animal.x, animal.y - 38, '+1 Cuir', '#d9965b'); }
  }
}

function handleMobDeath(mob, idx) {
  world.mobs.splice(idx, 1);
  screenShake = Math.max(screenShake, 0.55);
  discoverCodexEntry(mob.mobType === 'skeleton' ? 'entity_skeleton' : 'entity_zombie');
  unlockAchievement(mob.mobType === 'skeleton' ? 'slay_skeleton' : 'slay_zombie');
  if (mob.mobType === 'skeleton') {
    playSfx('bone');
    addParticles(mob.x, mob.y, '#e8e0d0', 14);
    addItem('bone', 1);
    addFloatingText(mob.x, mob.y - 24, '+1 Os', '#f2ece1');
    if (Math.random() < 0.05) { addItem('bow', 1); addFloatingText(mob.x, mob.y - 42, '+1 Arc !', '#ffd166'); }
    if (Math.random() < 0.05) { addItem('arrow', 4); addFloatingText(mob.x, mob.y - 56, '+4 Fleches !', '#ffd166'); }
  } else {
    addParticles(mob.x, mob.y, '#35542d', 12);
  }
}

function getRepairCostsForStructure(type, fortified) {
  if (fortified) return [{ id: 'wood', need: 1 }, { id: 'stone', need: 1 }];
  const isStone = type.startsWith('stone') || type === 'combiner' || type === 'furnace';
  return [{ id: isStone ? 'stone' : 'wood', need: 1 }];
}

function findHammerActionAtPoint(wx, wy, maxRange = 145) {
  if (Math.hypot(wx - player.x, wy - player.y) > maxRange) return null;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  // 1. Reparation prioritaire sur tout objet joueur endommage
  for (const obj of world.objects) {
    if (!PLAYER_STRUCTURES.has(obj.type) || obj.gx !== gx || obj.gy !== gy) continue;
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

  // 2. Reparation sur toit endommage
  const rf = world.roofs[key];
  if (rf && typeof rf === 'object' && rf.hp < rf.maxHp) {
    return {
      kind: 'repair',
      targetKind: 'roof',
      target: rf,
      x: cx,
      y: cy,
      costs: getRepairCostsForStructure(rf.type, false)
    };
  }

  // 3. Reparation sur sol endommage
  const fl = world.floors[key];
  if (fl && typeof fl === 'object' && fl.hp < fl.maxHp) {
    return {
      kind: 'repair',
      targetKind: 'floor',
      target: fl,
      x: cx,
      y: cy,
      costs: getRepairCostsForStructure(fl.type, false)
    };
  }

  // 4. Fortification uniquement sur Murs en Pierre et Portes en Pierre (jamais sols/toits)
  for (const obj of world.objects) {
    if ((obj.type === 'stone_wall' || obj.type === 'stone_door') && !obj.fortified && obj.gx === gx && obj.gy === gy) {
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

function tryHammerAction(wx, wy) {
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
    player.swingTimer = 0.18;
    screenShake = Math.max(screenShake, 0.22);
    playSfx('hammer');
    addParticles(action.x, action.y, '#72e69b', 10);
    addFloatingText(action.x, action.y - 24, 'Repare !', '#72e69b');
    saveCurrentSurvival();
    return true;
  }

  const target = action.target;
  const bonusHp = target.type === 'stone_wall' ? 110 : 95;
  target.fortified = true;
  target.maxHp += bonusHp;
  target.hp += bonusHp;
  target.shakeTimer = 0.2;
  player.swingTimer = 0.18;
  screenShake = Math.max(screenShake, 0.3);
  playSfx('hammer');
  addParticles(target.x, target.y, '#8b5a2b', 12);
  addFloatingText(target.x, target.y - 24, `Fortifie ! (+${bonusHp} PV)`, '#72e69b');
  unlockAchievement('fortify_wall');
  saveCurrentSurvival();
  return true;
}

function findStructureHpAtPoint(wx, wy, maxRange = 145) {
  if (Math.hypot(wx - player.x, wy - player.y) > maxRange) return null;
  const gx = Math.floor(wx / TILE_SIZE);
  const gy = Math.floor(wy / TILE_SIZE);
  const key = `${gx},${gy}`;

  for (const obj of world.objects) {
    if (PLAYER_STRUCTURES.has(obj.type) && obj.gx === gx && obj.gy === gy) {
      return { hp: Math.ceil(obj.hp), maxHp: Math.ceil(obj.maxHp) };
    }
  }
  const rf = world.roofs[key];
  if (rf && typeof rf === 'object' && rf.maxHp) return { hp: Math.ceil(rf.hp), maxHp: Math.ceil(rf.maxHp) };
  const fl = world.floors[key];
  if (fl && typeof fl === 'object' && fl.maxHp) return { hp: Math.ceil(fl.hp), maxHp: Math.ceil(fl.maxHp) };
  return null;
}

function renderCostPrompt(costs, hpInfo = null) {
  const hpKey = hpInfo ? `${hpInfo.hp}/${hpInfo.maxHp}` : '';
  const costKey = (costs || []).map(c => `${c.id}:${countItem(c.id)}/${c.need}`).join('|');
  const key = `${hpKey}#${costKey}`;
  if (key === lastCostPromptKey && !costPrompt.classList.contains('hidden')) return;
  lastCostPromptKey = key;
  costPrompt.innerHTML = '';

  if (hpInfo) {
    const pct = Math.max(0, Math.min(100, (hpInfo.hp / Math.max(1, hpInfo.maxHp)) * 100));
    const col = pct > 60 ? '#5ee886' : pct > 30 ? '#ffd166' : '#ff5e57';
    const hpWrap = document.createElement('span');
    hpWrap.className = 'cost-hp-wrap' + (!costs || costs.length === 0 ? ' solo' : '');
    hpWrap.innerHTML = `
      <span class="cost-hp-text">${hpInfo.hp} / ${hpInfo.maxHp} PV</span>
      <span class="cost-hp-bar-bg"><span class="cost-hp-bar-fill" style="width:${pct}%;background:${col};display:block;"></span></span>
    `;
    costPrompt.appendChild(hpWrap);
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

    costPrompt.appendChild(itemWrap);
  }
  costPrompt.classList.remove('hidden');
}

function hideCostPrompt() {
  if (!costPrompt.classList.contains('hidden')) {
    costPrompt.classList.add('hidden');
    lastCostPromptKey = '';
  }
}

function performAttack() {
  if (isDead || paused || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen || player.attackCooldown > 0) return;

  const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
  const cd = (held && held.cooldown) ? held.cooldown : 0.28;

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

  if (held && held.toolType === 'hammer') {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryHammerAction(wm.x, wm.y)) {
      player.attackCooldown = cd;
      return;
    }
  }

  player.attackCooldown = cd;
  player.swingTimer = Math.min(0.18, cd * 0.85);

  const isDagger = held && held.toolType === 'dagger';
  const isClub = held && held.toolType === 'club';
  const isTorch = held && (held.id === 'torch' || held.id === 'bone_torch');
  const slashColor = isTorch ? 'rgba(255, 145, 45, 0.85)' : ((held && held.slashColor) ? held.slashColor : 'rgba(255, 255, 255, 0.55)');

  world.slashes.push({
    x: player.x, y: player.y, angle: player.angle, color: slashColor,
    radius: isDagger ? 22 : 27, width: isDagger ? 4 : 6,
    life: isDagger ? 0.09 : 0.14, maxLife: isDagger ? 0.09 : 0.14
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
      if (isClub) {
        dmg = held.power; mob.stunTimer = held.stunDuration || 3.6;
        playSfx('club'); addParticles(mob.x, mob.y - 10, '#ffe066', 9, true);
        addFloatingText(mob.x, mob.y - 34, 'KO !', '#ffe066');
        unlockAchievement('ko_club');
      } else if (isTorch) {
        dmg = 8; mob.burnTimer = 4.2; mob.burnTickTimer = 0.6;
        playSfx('fire'); addParticles(mob.x, mob.y, '#ff9f43', 10, true);
        addFloatingText(mob.x, mob.y - 34, 'Enflamme !', '#ffb142', true);
        unlockAchievement('burn_enemy');
      } else if (held && (held.toolType === 'sword' || held.toolType === 'dagger')) {
        dmg = held.power;
      } else if (held && held.type === 'tool') { dmg = 14; }

      mob.hp -= dmg; mob.hurtTimer = 0.14; mob.aiState = 'chase'; mob.loseAggroTimer = 0;
      screenShake = Math.max(screenShake, isDagger ? 0.22 : 0.42);
      if (!isTorch && !isClub) playSfx(mob.mobType === 'skeleton' ? 'bone' : 'hitMob');

      const kbDist = isDagger ? 11 : 22;
      const kbAngle = Math.atan2(mob.y - player.y, mob.x - player.x);
      const nx = mob.x + Math.cos(kbAngle) * kbDist; const ny = mob.y + Math.sin(kbAngle) * kbDist;
      if (!isBlocked(world, nx, ny, mob.radius)) { mob.x = nx; mob.y = ny; }

      addParticles(mob.x, mob.y, mob.mobType === 'skeleton' ? '#e8e0d0' : '#e74c3c', 7);
      addFloatingText(mob.x, mob.y - 20, `-${dmg}`, isClub ? '#ffe066' : (isTorch ? '#ff9f43' : '#ff7675'));
      if (mob.hp <= 0) handleMobDeath(mob, i);
      return;
    }
  }

  // 2. Animaux
  for (let i = world.animals.length - 1; i >= 0; i--) {
    const animal = world.animals[i];
    if (Math.hypot(animal.x - hitX, animal.y - hitY) < animal.radius + 24) {
      if (hasWallBetween(world, player.x, player.y, animal.x, animal.y)) continue;

      let dmg = 10;
      if (isClub) {
        dmg = held.power; animal.stunTimer = held.stunDuration || 3.6; animal.state = 'wander';
        playSfx('club'); addParticles(animal.x, animal.y - 10, '#ffe066', 9, true);
        addFloatingText(animal.x, animal.y - 34, 'KO !', '#ffe066');
        unlockAchievement('ko_club');
      } else if (isTorch) {
        dmg = 8; animal.burnTimer = 4.0; animal.burnTickTimer = 0.65;
        playSfx('fire'); addParticles(animal.x, animal.y, '#ff9f43', 8, true);
      } else if (held && (held.toolType === 'sword' || held.toolType === 'dagger')) {
        dmg = held.power;
      } else if (held && held.type === 'tool') { dmg = 14; }

      animal.hp -= dmg; animal.hurtTimer = 0.14;
      screenShake = Math.max(screenShake, 0.25);
      if (!isTorch && !isClub) playSfx('animal');

      alertHerd(animal.herdId);

      const kbAngle = Math.atan2(animal.y - player.y, animal.x - player.x);
      const nx = animal.x + Math.cos(kbAngle) * 14; const ny = animal.y + Math.sin(kbAngle) * 14;
      if (!isBlocked(world, nx, ny, animal.radius)) { animal.x = nx; animal.y = ny; }

      addParticles(animal.x, animal.y, '#e74c3c', 6);
      addFloatingText(animal.x, animal.y - 20, `-${dmg}`, isClub ? '#ffe066' : '#ff7675');
      if (animal.hp <= 0) handleAnimalDeath(animal, i);
      return;
    }
  }

  // 3. Ressources naturelles
  for (let i = world.objects.length - 1; i >= 0; i--) {
    const obj = world.objects[i];
    if (PLAYER_STRUCTURES.has(obj.type)) continue;

    if (Math.hypot(obj.x - hitX, obj.y - hitY) < obj.radius + 22) {
      if (hasWallBetween(world, player.x, player.y, obj.x, obj.y)) continue;

      if ((obj.type === 'rock' || obj.type === 'coal_rock') && (!held || held.toolType !== 'pick')) {
        obj.shakeTimer = 0.12; playSfx('denied'); addParticles(obj.x, obj.y, '#7f8c8d', 3);
        addFloatingText(obj.x, obj.y - 20, 'Pioche requise', '#ff7675'); return;
      }
      if ((obj.type === 'big_tree' || obj.type === 'apple_big_tree') && (!held || held.toolType !== 'axe')) {
        obj.shakeTimer = 0.12; playSfx('denied'); addParticles(obj.x, obj.y, '#5e391c', 3);
        addFloatingText(obj.x, obj.y - 26, 'Hache requise', '#ff7675'); return;
      }

      let dmg = 10;
      if (held && held.type === 'tool') {
        if (held.toolType === 'dagger' && obj.type === 'bush') dmg = held.bushPower || 25;
        else if (held.toolType === 'axe' && (obj.type === 'tree' || obj.type === 'big_tree' || obj.type === 'apple_big_tree')) dmg = held.power;
        else if (held.toolType === 'pick' && (obj.type === 'rock' || obj.type === 'coal_rock')) dmg = held.power;
        else dmg = 12;
      }

      obj.hp -= dmg; obj.shakeTimer = 0.18; screenShake = Math.max(screenShake, 0.24);
      if (obj.type === 'rock' || obj.type === 'coal_rock') playSfx('stone');
      else if (obj.type === 'bush') playSfx('bush');
      else playSfx('wood');

      const pColor = obj.type === 'coal_rock' ? '#2b2d30' : obj.type === 'rock' ? '#95a5a6' : obj.type === 'bush' ? '#2ecc71' : '#8b5a2b';
      addParticles(obj.x, obj.y, pColor, 7);

      if (obj.hp <= 0) {
        screenShake = Math.max(screenShake, 0.5);
        discoverCodexEntry('entity_' + obj.type);
        if (obj.type === 'big_tree' || obj.type === 'apple_big_tree') unlockAchievement('big_tree_cut');
        addItem(obj.drop, obj.dropAmount);
        addFloatingText(obj.x, obj.y - 16, `+${obj.dropAmount} ${ITEMS[obj.drop].name}`, '#ffeaa7');
        if (obj.type === 'apple_big_tree') {
          const appleCount = Math.random() < 0.20 ? 3 : 1;
          addItem('apple', appleCount);
          addFloatingText(obj.x, obj.y - 34, `+${appleCount} Pomme${appleCount > 1 ? 's' : ''}`, '#ff7675');
        }
        if (obj.type === 'rock' && Math.random() < 0.30) { addItem('flint', 1); addFloatingText(obj.x, obj.y - 34, '+1 Silex', '#a4b0be'); }
        if (obj.type === 'coal_rock') { addItem('stone', 1); addFloatingText(obj.x, obj.y - 34, '+1 Pierre', '#95a5a6'); }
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
  const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
  const cx = gx * TILE_SIZE + TILE_SIZE / 2; const cy = gy * TILE_SIZE + TILE_SIZE / 2;
  const key = `${gx},${gy}`;

  const inRange = Math.hypot(wm.x - player.x, wm.y - player.y) <= 145;
  const notWater = getTileAtGrid(world, gx, gy) !== 0;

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
  return { gx, gy, cx, cy, key, itemId, count: countItem(itemId), layer: item.layer, placeType: item.placeType, color: item.color, rotation: buildRotation, valid };
}

function dismantleUnderMouse() {
  if (isDead || paused || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;
  const wm = screenToWorld(mouse.x, mouse.y);
  if (Math.hypot(wm.x - player.x, wm.y - player.y) > 155) {
    addFloatingText(player.x, player.y - 24, 'Trop loin', '#ff7675', true); return;
  }
  const gx = Math.floor(wm.x / TILE_SIZE); const gy = Math.floor(wm.y / TILE_SIZE);
  const key = `${gx},${gy}`;
  const cx = gx * TILE_SIZE + TILE_SIZE / 2; const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  const objIdx = world.objects.findIndex(o => o.gx === gx && o.gy === gy && PLAYER_STRUCTURES.has(o.type));
  if (objIdx !== -1) {
    const obj = world.objects[objIdx];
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
    if (leftover.length > 0) world.corpses.push(createCorpse(cx, cy, leftover));

    addItem(obj.drop, obj.dropAmount);
    if (obj.fortified) addItem('wood', 3);
    if (obj.type === 'bed' && player.spawnBedId === obj.id) {
      player.spawnBedId = null; player.spawnX = world.spawnX; player.spawnY = world.spawnY;
    }
    world.objects.splice(objIdx, 1);
    zombieFlowField = null;
    playSfx(obj.type.startsWith('stone') || obj.type === 'combiner' || obj.type === 'furnace' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[obj.drop]?.color || '#8b5a2b', 7);
    addFloatingText(cx, cy - 14, `+1 ${ITEMS[obj.drop].name}`, '#ffeaa7');
    return;
  }

  if (world.roofs[key]) {
    const rf = world.roofs[key]; const rType = typeof rf === 'string' ? rf : rf.type;
    delete world.roofs[key]; addItem(rType, 1);
    playSfx(rType === 'stone_roof' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[rType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[rType].name}`, '#ffeaa7');
    return;
  }
  if (world.floors[key]) {
    const fl = world.floors[key]; const fType = typeof fl === 'string' ? fl : fl.type;
    delete world.floors[key]; addItem(fType, 1);
    playSfx(fType === 'stone_floor' ? 'stone' : 'wood');
    addParticles(cx, cy, ITEMS[fType].color, 7);
    addFloatingText(cx, cy - 12, `+1 ${ITEMS[fType].name}`, '#ffeaa7');
  }
}

function tryFillHeldCanteen(item) {
  const slot = player.slots[player.selectedSlot];
  if (item.type === 'purifying_canteen' && slot) {
    if (slot.fresh === undefined) slot.fresh = 0;
    if (slot.salt === undefined) slot.salt = 0;
    if (slot.purifyProgress === undefined) slot.purifyProgress = 0;
    const total = slot.fresh + slot.salt;
    if (total >= 2) {
      addFloatingText(player.x, player.y - 24, 'Gourde deja pleine', '#74c0fc', true);
      return;
    }
    slot.salt = 2 - slot.fresh;
    playSfx('fill');
    addParticles(player.x, player.y, '#5ee3ff', 10);
    addFloatingText(player.x, player.y - 24, 'Remplie (purification 30s/dose)', '#74c0fc');
    refreshInventoryUI();
    return;
  }

  const target = item.fillItem || 'canteen_salt';
  consumeItem(item.id, 1, player.selectedSlot);
  addItem(target, 1);
  playSfx('fill');
  addParticles(player.x, player.y, '#5c918e', 10);
  addFloatingText(player.x, player.y - 24, 'Eau salee puisee', '#7fd1c8');
}

function useSelectedItem(allowBedClick = false) {
  if (isDead || paused || mode !== 'playing' || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;

  const itemId = player.heldItemId;
  const item = itemId ? ITEMS[itemId] : null;
  const nearWater = isNearWater(world, player.x, player.y);

  if (item && item.toolType === 'hammer') {
    const wm = screenToWorld(mouse.x, mouse.y);
    if (tryHammerAction(wm.x, wm.y)) return;
  }

  if (allowBedClick && (!item || item.type !== 'placeable')) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const bed = findBedAtPoint(world, wm.x, wm.y, player.x, player.y);
    if (bed) {
      player.spawnX = bed.x; player.spawnY = bed.y; player.spawnBedId = bed.id;
      playSfx('bed'); addParticles(bed.x, bed.y, '#f5c378', 10, true);
      addFloatingText(bed.x, bed.y - 26, 'Spawn point ajoute au lit', '#72e69b');
      saveCurrentSurvival(); return;
    }
  }

  if (item && item.type === 'purifying_canteen') {
    const slot = player.slots[player.selectedSlot];
    const fr = slot?.fresh || 0;
    const sa = slot?.salt || 0;
    const total = fr + sa;
    if (nearWater && (total === 0 || (total < 2 && player.thirst >= player.maxThirst))) {
      tryFillHeldCanteen(item);
      return;
    }
    if (total === 0) {
      playSfx('denied'); addFloatingText(player.x, player.y - 24, 'Approchez de l eau', '#74c0fc');
      return;
    }
    if (player.thirst >= player.maxThirst) return;
    if (fr > 0) {
      slot.fresh -= 1;
      player.thirst = Math.min(player.maxThirst, player.thirst + 55);
      playSfx('drink'); addParticles(player.x, player.y, '#4ba8f5', 8);
      addFloatingText(player.x, player.y - 24, '+55 Soif (Eau douce)', '#74c0fc');
    } else {
      slot.salt -= 1;
      if (slot.salt === 0) slot.purifyProgress = 0;
      player.thirst = Math.min(player.maxThirst, player.thirst + 45);
      player.hunger = Math.max(0, player.hunger - 12);
      playSfx('drink'); addParticles(player.x, player.y, '#5c918e', 8);
      addFloatingText(player.x, player.y - 24, '+45 Soif  -12 Faim (Salee)', '#ffb142');
    }
    refreshInventoryUI();
    return;
  }

  if (item && (item.type === 'canteen_empty' || (item.fillItem && nearWater && player.thirst >= player.maxThirst))) {
    if (nearWater) tryFillHeldCanteen(item);
    else { playSfx('denied'); addFloatingText(player.x, player.y - 24, 'Approchez de l eau', '#74c0fc'); }
    return;
  }

  if (item && item.type === 'drink') {
    if (player.thirst >= player.maxThirst) return;
    player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    if (item.hungerCost) player.hunger = Math.max(0, player.hunger - item.hungerCost);
    consumeItem(item.id, 1, player.selectedSlot);
    addItem(item.nextItem || 'canteen_empty', 1);
    playSfx('drink'); addParticles(player.x, player.y, item.salty ? '#5c918e' : '#4ba8f5', 8);
    if (item.salty) addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif  -${item.hungerCost} Faim (Salee)`, '#ffb142');
    else addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif`, '#74c0fc');
    return;
  }

  if (item && item.type === 'food') {
    if (player.hunger >= player.maxHunger && player.hp >= player.maxHp) return;
    player.hunger = Math.min(player.maxHunger, player.hunger + item.hunger);
    if (item.thirst) player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    player.hp = Math.min(player.maxHp, player.hp + item.heal);
    consumeItem(itemId, 1, player.selectedSlot);
    playSfx('eat'); addFloatingText(player.x, player.y - 22, `+${item.hunger} Faim`, '#fab1a0');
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
        const newObj = makeObject(preview.placeType, preview.gx, preview.gy, preview.rotation || 0);
        if (newObj) world.objects.push(newObj);
      }
      if (preview.placeType === 'chest') unlockAchievement('place_chest');
      if (preview.placeType === 'bestiary') unlockAchievement('build_bestiary');
      checkShelterAchievement();
      consumeItem(itemId, 1, player.selectedSlot);
      playSfx(preview.placeType.startsWith('stone') || preview.placeType === 'combiner' || preview.placeType === 'furnace' ? 'stone' : 'place');
      addParticles(preview.cx, preview.cy, preview.color, 9);
      screenShake = Math.max(screenShake, 0.2);
      zombieFlowField = null;
    } else {
      playSfx('denied'); addFloatingText(player.x, player.y - 24, 'Placement impossible', '#ff7675', true);
    }
    return;
  }

  if (nearWater) {
    playSfx('denied');
    addFloatingText(player.x, player.y - 24, 'Gourde requise pour puiser l eau', '#ffb142', true);
  }
}

function handleInteractKey() {
  if (isDead || paused || mode !== 'playing') return;
  if (invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) { closeAllModals(); refreshInventoryUI(); return; }

  const near = findNearestInteractable(world, player.x, player.y, 74);
  if (near) {
    if (near.kind === 'corpse') { openCorpseModal(near.ref); return; }
    if (near.kind === 'combiner') { openInventory('combiner'); return; }
    if (near.kind === 'furnace') { openFurnaceModal(near.ref); return; }
    if (near.kind === 'water_purifier') { openPurifierModal(near.ref); return; }
    if (near.kind === 'chest') { openChestModal(near.ref); return; }
    if (near.kind === 'bestiary') { openBestiaryModal(); return; }
    if (near.kind === 'door') {
      const door = near.ref;
      if (door.open) {
        const playerBlocking = Math.hypot(player.x - door.x, player.y - door.y) < (player.radius + door.radius + 4);
        const mobBlocking = world.mobs.some(m => Math.hypot(m.x - door.x, m.y - door.y) < (m.radius + door.radius + 2));
        if (playerBlocking || mobBlocking) {
          addFloatingText(door.x, door.y - 22, 'Passage bloque', '#cbb9a8', true); return;
        }
      }
      door.open = !door.open; door.solid = !door.open;
      playSfx('door');
      addParticles(door.x, door.y, door.type === 'stone_door' ? '#7f8c8d' : '#8a582b', 4);
      zombieFlowField = null;
      return;
    }
  }

  if (isNearWater(world, player.x, player.y)) {
    const item = player.heldItemId ? ITEMS[player.heldItemId] : null;
    if (item && (item.type === 'canteen_empty' || item.type === 'purifying_canteen' || item.fillItem)) {
      tryFillHeldCanteen(item);
    } else {
      playSfx('denied');
      addFloatingText(player.x, player.y - 24, 'Gourde requise pour puiser l eau', '#ffb142', true);
    }
  }
}

// ==================== QOL #5 : CONSOMMATION RAPIDE (MANGER / BOIRE) ====================
function quickEat() {
  if (isDead || paused || mode !== 'playing' || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;
  if (player.hunger >= player.maxHunger && player.hp >= player.maxHp) {
    addFloatingText(player.x, player.y - 24, 'Deja rassasie', '#cbb9a8', true);
    return;
  }

  const missingHunger = player.maxHunger - player.hunger;
  let bestIdx = -1;
  let bestScore = -Infinity;
  for (let i = 0; i < player.slots.length; i++) {
    const s = player.slots[i];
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
    addFloatingText(player.x, player.y - 24, 'Aucune nourriture dans le sac', '#ff7675', true);
    return;
  }

  const slot = player.slots[bestIdx];
  const item = ITEMS[slot.id];
  player.hunger = Math.min(player.maxHunger, player.hunger + item.hunger);
  if (item.thirst) player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
  player.hp = Math.min(player.maxHp, player.hp + (item.heal || 0));
  consumeItem(slot.id, 1, bestIdx);
  playSfx('eat');
  addFloatingText(player.x, player.y - 22, `+${item.hunger} Faim (${item.name})`, '#fab1a0');
}

function quickDrink() {
  if (isDead || paused || mode !== 'playing' || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;
  if (player.thirst >= player.maxThirst) {
    addFloatingText(player.x, player.y - 24, 'Soif deja pleine', '#74c0fc', true);
    return;
  }

  // 1. Eau douce prioritaire : Gourde Purificatrice (dose douce) -> Gourde Cuir douce -> Gourde douce
  for (let i = 0; i < player.slots.length; i++) {
    const s = player.slots[i];
    if (s && s.id === 'purifying_canteen' && (s.fresh || 0) > 0) {
      s.fresh -= 1;
      player.thirst = Math.min(player.maxThirst, player.thirst + 55);
      playSfx('drink'); addParticles(player.x, player.y, '#4ba8f5', 8);
      addFloatingText(player.x, player.y - 24, '+55 Soif (Eau douce)', '#74c0fc');
      refreshInventoryUI();
      return;
    }
  }
  for (const id of ['big_canteen_1', 'big_canteen_2', 'canteen_full']) {
    const idx = player.slots.findIndex(s => s && s.id === id);
    if (idx !== -1) {
      const item = ITEMS[id];
      player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
      consumeItem(id, 1, idx);
      addItem(item.nextItem || 'canteen_empty', 1);
      playSfx('drink'); addParticles(player.x, player.y, '#4ba8f5', 8);
      addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif (Eau douce)`, '#74c0fc');
      return;
    }
  }

  // 2. En secours uniquement : Eau salee
  for (let i = 0; i < player.slots.length; i++) {
    const s = player.slots[i];
    if (s && s.id === 'purifying_canteen' && (s.salt || 0) > 0) {
      s.salt -= 1;
      if (s.salt === 0) s.purifyProgress = 0;
      player.thirst = Math.min(player.maxThirst, player.thirst + 45);
      player.hunger = Math.max(0, player.hunger - 12);
      playSfx('drink'); addParticles(player.x, player.y, '#6f8a68', 8);
      addFloatingText(player.x, player.y - 24, '+45 Soif  -12 Faim (Salee)', '#ffb142');
      refreshInventoryUI();
      return;
    }
  }
  for (const id of ['big_canteen_salt_1', 'big_canteen_salt_2', 'canteen_salt']) {
    const idx = player.slots.findIndex(s => s && s.id === id);
    if (idx !== -1) {
      const item = ITEMS[id];
      player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
      player.hunger = Math.max(0, player.hunger - (item.hungerCost || 12));
      consumeItem(id, 1, idx);
      addItem(item.nextItem || 'canteen_empty', 1);
      playSfx('drink'); addParticles(player.x, player.y, '#6f8a68', 8);
      addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif  -${item.hungerCost || 12} Faim (Salee)`, '#ffb142');
      return;
    }
  }

  playSfx('denied');
  addFloatingText(player.x, player.y - 24, 'Aucune gourde pleine', '#74c0fc', true);
}

// ==================== SUPPORT MANETTE (BLUETOOTH & FILAIRE PC) ====================
function isMenuOrModalVisible() {
  if (mode !== 'playing' || paused || isDead) return true;
  if (invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return true;
  if (!controlsModal.classList.contains('hidden')) return true;
  return false;
}

function triggerVirtualClick(shiftKey = false) {
  if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden');
  const el = document.elementFromPoint(gpCursorX, gpCursorY);
  if (gamepadCursorEl && inputMode === 'gamepad' && isMenuOrModalVisible()) {
    gamepadCursorEl.classList.remove('hidden');
  }
  if (!el) return;
  const target = el.closest('button, .slot, .recipe-card, .codex-list-item, .adv-node, .craft-tab, input') || el;
  const ev = new MouseEvent('click', {
    bubbles: true, cancelable: true, clientX: gpCursorX, clientY: gpCursorY, shiftKey
  });
  target.dispatchEvent(ev);
}

function closeTopOverlayFromGamepad() {
  if (!controlsModal.classList.contains('hidden')) { closeControlsModal(); return; }
  if (mode !== 'playing') {
    survivalsModal.classList.add('hidden');
    achievementsModal.classList.add('hidden');
    settingsModal.classList.add('hidden');
    changelogModal.classList.add('hidden');
    return;
  }
  if (invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) {
    closeAllModals(); refreshInventoryUI(); return;
  }
  if (paused) { togglePause(); }
}

function pollGamepad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) { gp = pads[i]; break; }
  }

  if (!gp) {
    gpMoveX = 0; gpMoveY = 0; gpAttackDown = false; gpLockHeld = false; gpLtBuildHeld = false;
    if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden');
    return;
  }

  const dead = (v, dz = 0.2) => (Math.abs(v) < dz ? 0 : (v - Math.sign(v) * dz) / (1 - dz));
  const lx = dead(gp.axes[0] || 0, 0.2);
  const ly = dead(gp.axes[1] || 0, 0.2);
  const rx = dead(gp.axes[2] || 0, 0.22);
  const ry = dead(gp.axes[3] || 0, 0.22);

  const btnDown = (idx) => Boolean(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.35));
  const btnEdge = (idx) => btnDown(idx) && !gpPrevButtons[idx];

  let anyInput = Math.abs(lx) > 0 || Math.abs(ly) > 0 || Math.abs(rx) > 0 || Math.abs(ry) > 0;
  if (!anyInput) {
    for (let i = 0; i < gp.buttons.length; i++) {
      if (btnDown(i)) { anyInput = true; break; }
    }
  }
  if (anyInput && inputMode !== 'gamepad') {
    inputMode = 'gamepad';
    gpCursorX = mouse.x || window.innerWidth / 2;
    gpCursorY = mouse.y || window.innerHeight / 2;
  }

  const inUi = isMenuOrModalVisible();

  // Start / Options (9) : Pause en jeu
  if (btnEdge(9) && mode === 'playing' && !isDead) {
    togglePause();
  }

  if (inUi) {
    gpMoveX = 0; gpMoveY = 0; gpAttackDown = false; gpLockHeld = false; gpLtBuildHeld = false;
    // Stick Gauche ou Droit deplace le curseur virtuel dans tous les menus/modales
    const cx = Math.abs(rx) > Math.abs(lx) ? rx : lx;
    const cy = Math.abs(ry) > Math.abs(ly) ? ry : ly;
    if (Math.abs(cx) > 0 || Math.abs(cy) > 0) {
      const speed = 640;
      gpCursorX = Math.max(8, Math.min(window.innerWidth - 8, gpCursorX + cx * speed * dt));
      gpCursorY = Math.max(8, Math.min(window.innerHeight - 8, gpCursorY + cy * speed * dt));
      mouse.x = gpCursorX; mouse.y = gpCursorY;
    }

    // D-Pad Haut/Bas fait defiler le conteneur scrollable sous le curseur
    if (btnDown(12) || btnDown(13)) {
      const scrollDir = btnDown(12) ? -1 : 1;
      const hovered = document.elementFromPoint(gpCursorX, gpCursorY);
      const scroller = hovered?.closest('.modal-body, .bestiary-list-col, .bestiary-detail-col, #craft-list, .bestiary-scroll-pane');
      if (scroller) scroller.scrollTop += scrollDir * 420 * dt;
    }

    if (gamepadCursorEl) {
      const showCur = inputMode === 'gamepad';
      gamepadCursorEl.classList.toggle('hidden', !showCur);
      if (showCur) {
        gamepadCursorEl.style.left = `${gpCursorX}px`;
        gamepadCursorEl.style.top = `${gpCursorY}px`;
      }
    }

    // A (0) : Cliquer | Y (3) : Shift+Cliquer (transfert rapide) | B (1) : Fermer/Retour | X (2) : Fermer Sac si ouvert
    if (btnEdge(0)) triggerVirtualClick(false);
    if (btnEdge(3)) triggerVirtualClick(true);
    if (btnEdge(1)) closeTopOverlayFromGamepad();
    if (btnEdge(2) && mode === 'playing' && invOpen) { closeInventory(); }
  } else {
    if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden');
    gpMoveX = lx;
    gpMoveY = ly;

    // Stick Droit vise autour du joueur (et met a jour mouse.x/y pour la preview, le marteau et le tir a l'arc)
    if (Math.abs(rx) > 0 || Math.abs(ry) > 0) {
      gpAimAngle = Math.atan2(ry, rx);
      const aimDist = 96 * camera.zoom;
      const pScreenX = (player.x - camera.x) * camera.zoom + canvas.width / 2;
      const pScreenY = (player.y - camera.y) * camera.zoom + canvas.height / 2;
      mouse.x = pScreenX + Math.cos(gpAimAngle) * aimDist;
      mouse.y = pScreenY + Math.sin(gpAimAngle) * aimDist;
    } else if (inputMode === 'gamepad' && (Math.abs(lx) > 0 || Math.abs(ly) > 0)) {
      // Si on marche sans toucher le stick droit, le viseur suit doucement devant soi
      gpAimAngle = Math.atan2(ly, lx);
      const aimDist = 86 * camera.zoom;
      const pScreenX = (player.x - camera.x) * camera.zoom + canvas.width / 2;
      const pScreenY = (player.y - camera.y) * camera.zoom + canvas.height / 2;
      mouse.x = pScreenX + Math.cos(gpAimAngle) * aimDist;
      mouse.y = pScreenY + Math.sin(gpAimAngle) * aimDist;
    }

    // RT / R2 (7) : Taper / Recolter / Tirer (maintenir)
    gpAttackDown = btnDown(7);

    // LT / L2 (6) : Construction continue si mur/sol/toit en main, sinon Maintenir = Lock-On / Appui court = Poser/Utiliser
    const ltNow = btnDown(6);
    const heldNow = player.heldItemId ? ITEMS[player.heldItemId] : null;
    const isDragBuildable = Boolean(heldNow && heldNow.type === 'placeable' && CONTINUOUS_BUILD_TYPES.has(heldNow.placeType));

    if (btnEdge(6)) {
      gpLtHoldTime = 0;
      lastDragBuildKey = '';
      const isUtilityItem = heldNow && (heldNow.type === 'placeable' || heldNow.type === 'food' || heldNow.type === 'drink' || heldNow.type === 'canteen_empty' || heldNow.type === 'purifying_canteen' || heldNow.toolType === 'hammer');
      if (isUtilityItem) {
        if (isDragBuildable) {
          const pv = getBuildPreview();
          if (pv && pv.valid) lastDragBuildKey = pv.key;
        }
        useSelectedItem(true);
        gpLtUsedOnPress = true;
      } else {
        gpLtUsedOnPress = false;
      }
    }
    if (ltNow) {
      gpLtHoldTime += dt;
      if (isDragBuildable) {
        gpLtBuildHeld = true;
        gpLockHeld = false;
      } else {
        gpLtBuildHeld = false;
        gpLockHeld = true;
      }
    } else {
      if (gpPrevButtons[6] && !gpLtUsedOnPress && gpLtHoldTime < 0.22 && !lockedTarget) {
        useSelectedItem(true);
      }
      gpLockHeld = false;
      gpLtBuildHeld = false;
      gpLtHoldTime = 0;
      gpLtUsedOnPress = false;
      if (!mouse.rightDown) lastDragBuildKey = '';
    }

    // LB / L1 (4) & RB / R1 (5) : Changer de slot barre rapide
    if (btnEdge(4)) { player.selectedSlot = (player.selectedSlot + 5) % 6; refreshInventoryUI(); }
    if (btnEdge(5)) { player.selectedSlot = (player.selectedSlot + 1) % 6; refreshInventoryUI(); }

    // A (0) : Interagir | X (2) : Sac/Etabli | Y (3) : Tourner | B (1) : Demonter
    if (btnEdge(0)) handleInteractKey();
    if (btnEdge(2)) toggleSmartInventory();
    if (btnEdge(3)) {
      const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
      if (held && held.type === 'placeable') { buildRotation = (buildRotation + 1) % 4; playSfx('place'); }
    }
    if (btnEdge(1)) dismantleUnderMouse();

    // Fleche Haut (12) : Manger rapide | Fleche Bas (13) : Boire rapide
    if (btnEdge(12)) quickEat();
    if (btnEdge(13)) quickDrink();
  }

  gpPrevButtons = gp.buttons.map(b => Boolean(b && (b.pressed || b.value > 0.35)));
}

function toggleSmartInventory() {
  if (invOpen) closeInventory();
  else {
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

  ensureChunksAround(world, player.x, player.y, 2);
  tickAllFurnaces(dt);
  tickAllPurifiers(dt);
  tickPurifyingCanteens(dt);

  autosaveTimer += dt;
  if (autosaveTimer >= 10) { autosaveTimer = 0; saveCurrentSurvival(); }

  if (backupReminderEnabled && !isCurrentBasePlate) {
    playTimeSinceExport += dt;
    if (playTimeSinceExport >= 900) {
      playTimeSinceExport = 0;
      showGameToast('Pensez a exporter votre survie', 'Menu Pause -> Exporter (.json)', 'chest', false);
    }
  }

  // Cycle Jour/Nuit de 10 minutes (600 s) : Jour 6m30, Crepuscule 42s, Nuit 2m, Aube 48s
  timeOfDay += dt / 600;
  if (timeOfDay >= 1) {
    timeOfDay -= 1;
    dayCount++;
    if (dayCount >= 2) unlockAchievement('survive_night');
    if (backupReminderEnabled && !isCurrentBasePlate && dayCount >= 2 && dayCount % 2 === 0 && (Date.now() - lastExportAt) > 600000) {
      playTimeSinceExport = 0;
      showGameToast(`Jour ${dayCount} atteint !`, 'Exportez votre survie (.json) depuis Pause', 'chest', false);
    }
  }
  const isNight = timeOfDay >= 0.72 && timeOfDay < 0.92;
  const phase = timeOfDay < 0.65 ? 'Jour' : timeOfDay < 0.72 ? 'Crepuscule' : timeOfDay < 0.92 ? 'Nuit' : 'Aube';
  dayInfo.textContent = `Jour ${dayCount} - ${phase}`;
  drawDayNightClock(clockCanvas, timeOfDay);

  updateTutorialUI(false);

  const uiBusy = invOpen || Boolean(activeFurnace) || Boolean(activePurifier) || Boolean(activeChest) || Boolean(activeCorpse) || bestiaryOpen;

  if (!uiBusy) {
    let dx = gpMoveX, dy = gpMoveY;
    if (keys[keybinds.up.code] || (!isArrowBoundElsewhere('ArrowUp') && keys['ArrowUp'])) dy -= 1;
    if (keys[keybinds.down.code] || (!isArrowBoundElsewhere('ArrowDown') && keys['ArrowDown'])) dy += 1;
    if (keys[keybinds.left.code] || (!isArrowBoundElsewhere('ArrowLeft') && keys['ArrowLeft'])) dx -= 1;
    if (keys[keybinds.right.code] || (!isArrowBoundElsewhere('ArrowRight') && keys['ArrowRight'])) dx += 1;

    player.isMoving = false;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      const oldX = player.x; const oldY = player.y;
      const waterMul = getWaterSpeedMultiplier(world, player.x, player.y);
      const nx = player.x + dx * player.speed * waterMul * dt;
      const ny = player.y + dy * player.speed * waterMul * dt;
      if (!isBlocked(world, nx, player.y, player.radius)) player.x = nx;
      if (!isBlocked(world, player.x, ny, player.radius)) player.y = ny;

      const movedDist = Math.hypot(player.x - oldX, player.y - oldY);
      if (movedDist > 0.1) {
        player.isMoving = true;
        player.walkCycle = (player.walkCycle || 0) + dt * 13;
        player.stepDist += movedDist;
        const pKey = `${Math.floor(player.x / TILE_SIZE)},${Math.floor(player.y / TILE_SIZE)}`;
        if (player.stepDist >= 16 && getTileAt(world, player.x, player.y) === 1 && !world.floors[pKey]) {
          player.stepDist = 0; player.stepSide *= -1;
          const moveAng = Math.atan2(dy, dx);
          addFootprint(player.x + Math.cos(moveAng + Math.PI / 2) * 4 * player.stepSide, player.y + Math.sin(moveAng + Math.PI / 2) * 4 * player.stepSide + 6, moveAng, false);
        }
      }
    }

    // Verrouillage Lock-On universel (agressifs, neutres & passifs : zombies, squelettes, vaches, moutons...)
    const pcLockDown = Boolean(
      keys[keybinds.lockOn.code] ||
      (keybinds.lockOn.code === 'ControlLeft' && keys['ControlRight'])
    );
    if (gpLockHeld || pcLockDown) {
      let best = null;
      let bestScore = Infinity;
      for (const m of world.mobs) {
        if (m.spawnTimer > 0 || m.hp <= 0) continue;
        const d = Math.hypot(m.x - player.x, m.y - player.y);
        if (d > 480) continue;
        const blocked = hasWallBetween(world, player.x, player.y, m.x, m.y);
        const score = d + (blocked ? 260 : 0);
        if (score < bestScore) { bestScore = score; best = m; }
      }
      for (const a of world.animals) {
        if (a.hp <= 0) continue;
        const d = Math.hypot(a.x - player.x, a.y - player.y);
        if (d > 480) continue;
        const blocked = hasWallBetween(world, player.x, player.y, a.x, a.y);
        // Legere priorite aux ennemis agressifs s'il y en a un tout proche en combat
        const score = d + 90 + (blocked ? 260 : 0);
        if (score < bestScore) { bestScore = score; best = a; }
      }
      lockedTarget = best;
    } else {
      lockedTarget = null;
    }

    if (lockedTarget) {
      player.angle = Math.atan2(lockedTarget.y - player.y, lockedTarget.x - player.x);
      if (inputMode === 'gamepad') {
        mouse.x = (lockedTarget.x - camera.x) * camera.zoom + canvas.width / 2;
        mouse.y = (lockedTarget.y - camera.y) * camera.zoom + canvas.height / 2;
      }
    } else {
      const wm = screenToWorld(mouse.x, mouse.y);
      player.angle = Math.atan2(wm.y - player.y, wm.x - player.x);
    }

    // QOL : Construction continue en maintenant Clic Droit (PC) ou LT/L2 (Manette) sur murs, sols et toits
    if (mouse.rightDown || gpLtBuildHeld) {
      const heldItem = player.heldItemId ? ITEMS[player.heldItemId] : null;
      if (heldItem && heldItem.type === 'placeable' && CONTINUOUS_BUILD_TYPES.has(heldItem.placeType)) {
        const pv = getBuildPreview();
        if (pv && pv.valid && pv.key !== lastDragBuildKey) {
          lastDragBuildKey = pv.key;
          useSelectedItem(false);
        }
      }
    }

    if (mouse.down || gpAttackDown) performAttack();
  } else {
    lockedTarget = null;
    mouse.rightDown = false;
  }

  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 2.8);

  // Toit dynamique + Vision piece par piece (isole la salle/maison des que les portes vers l'exterieur sont fermees)
  const pgx = Math.floor(player.x / TILE_SIZE);
  const pgy = Math.floor(player.y / TILE_SIZE);
  const underRoof = Boolean(world.roofs[`${pgx},${pgy}`]);
  let isEnclosedRoom = false;

  if (underRoof) {
    activeRoofKeys = getConnectedRoofKeys(world, pgx, pgy);
    roofAlpha = Math.max(0, roofAlpha - dt * 5.5);
    const enc = checkEnclosedIndoors(world, pgx, pgy);
    interiorKeys = enc.interiorKeys;
    isEnclosedRoom = enc.enclosed;
    if (isEnclosedRoom) enclosedAlpha = Math.min(1, enclosedAlpha + dt * 5.0);
    else enclosedAlpha = Math.max(0, enclosedAlpha - dt * 5.5);
  } else {
    roofAlpha = Math.min(1, roofAlpha + dt * 4.5);
    enclosedAlpha = Math.max(0, enclosedAlpha - dt * 5.5);
    if (roofAlpha >= 0.99) activeRoofKeys = new Set();
    if (enclosedAlpha <= 0.01) interiorKeys = new Set();
  }

  let targetZoom = BASE_ZOOM;
  if (underRoof && activeRoofKeys.size > 0) {
    const zoomKeys = (isEnclosedRoom && interiorKeys.size > 0) ? interiorKeys : activeRoofKeys;
    let minGx = Infinity, maxGx = -Infinity, minGy = Infinity, maxGy = -Infinity;
    for (const k of zoomKeys) {
      const [rx, ry] = k.split(',').map(Number);
      if (rx < minGx) minGx = rx;
      if (rx > maxGx) maxGx = rx;
      if (ry < minGy) minGy = ry;
      if (ry > maxGy) maxGy = ry;
    }
    const roomW = (maxGx - minGx + 1) * TILE_SIZE;
    const roomH = (maxGy - minGy + 1) * TILE_SIZE;
    const fitW = canvas.width / (roomW + TILE_SIZE * 1.4);
    const fitH = canvas.height / (roomH + TILE_SIZE * 1.4);
    const fitZoom = Math.min(fitW, fitH);
    const dayIndoorZoom = Math.max(INDOOR_ZOOM, Math.min(2.55, fitZoom));
    targetZoom = (isEnclosedRoom && isNight) ? Math.min(2.75, Math.max(INDOOR_NIGHT_ZOOM, dayIndoorZoom * 1.08)) : dayIndoorZoom;
  }
  camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 5.5);

  // Faim, Soif, Vie & Mise a jour des jauges verticales style ARK
  player.hunger = Math.max(0, player.hunger - dt * 0.14);
  player.thirst = Math.max(0, player.thirst - dt * 0.20);
  if (player.hunger === 0) player.hp = Math.max(0, player.hp - dt * 3.5);
  if (player.thirst === 0) player.hp = Math.max(0, player.hp - dt * 4.5);

  // Oxygene en eau profonde (15 secondes sous l'eau)
  const playerWaterDepth = getWaterDepthAt(world, player.x, player.y);
  if (playerWaterDepth === 2) {
    player.oxygen = Math.max(0, player.oxygen - dt);
    if (Math.random() < dt * 3.5) {
      addParticles(player.x + (Math.random() - 0.5) * 12, player.y - 6, '#9be8ff', 1, true);
    }
    if (player.oxygen <= 0) {
      player.hp = Math.max(0, player.hp - dt * 8.0);
    }
  } else {
    player.oxygen = Math.min(player.maxOxygen, player.oxygen + dt * 5.0);
  }

  const hpPct = (player.hp / player.maxHp) * 100;
  const hunPct = (player.hunger / player.maxHunger) * 100;
  const thiPct = (player.thirst / player.maxThirst) * 100;
  const oxyPct = (player.oxygen / player.maxOxygen) * 100;

  hpBar.style.height = `${hpPct}%`;
  hungerBar.style.height = `${hunPct}%`;
  thirstBar.style.height = `${thiPct}%`;
  hpValEl.textContent = Math.ceil(player.hp);
  hungerValEl.textContent = Math.ceil(player.hunger);
  thirstValEl.textContent = Math.ceil(player.thirst);

  if (oxygenBar && statOxygen) {
    const showOxygen = playerWaterDepth > 0 || player.oxygen < player.maxOxygen - 0.05;
    statOxygen.classList.toggle('hidden', !showOxygen);
    oxygenBar.style.width = `${oxyPct}%`;
    statOxygen.classList.toggle('submerged', playerWaterDepth === 2);
    statOxygen.classList.toggle('critical', player.oxygen <= 4);
  }

  statHp.classList.toggle('critical', player.hp <= 25);
  statHunger.classList.toggle('critical', player.hunger <= 20);
  statThirst.classList.toggle('critical', player.thirst <= 20);
  lowHpVignette.classList.toggle('hidden', player.hp > 25 && player.oxygen > 3);

  // QOL #4 : Sons d'alerte critique discrets
  if (player.hp > 0 && (player.hp <= 25 || player.hunger <= 15 || player.thirst <= 15)) {
    critAlertTimer -= dt;
    if (critAlertTimer <= 0) {
      playSfx('heartbeat');
      critAlertTimer = player.hp <= 20 ? 1.25 : 1.85;
    }
  } else {
    critAlertTimer = 0.2;
  }

  if (playerWaterDepth === 2 && player.oxygen <= 4.5 && player.hp > 0) {
    lowOxyAlertTimer -= dt;
    if (lowOxyAlertTimer <= 0) {
      playSfx('lowOxygen');
      lowOxyAlertTimer = 1.1;
    }
  } else {
    lowOxyAlertTimer = 0.15;
  }

  // Prompt contextuel
  if (!uiBusy) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const heldItem = player.heldItemId ? ITEMS[player.heldItemId] : null;
    const hoverBed = (!heldItem || heldItem.type !== 'placeable') ? findBedAtPoint(world, wm.x, wm.y, player.x, player.y) : null;
    const nearBench = findNearestWorkbench(world, player.x, player.y, 86);
    const near = findNearestInteractable(world, player.x, player.y, 74);
    const nearWater = isNearWater(world, player.x, player.y);

    const isHammerHeld = Boolean(heldItem && heldItem.toolType === 'hammer');
    const hoverHammer = isHammerHeld ? findHammerActionAtPoint(wm.x, wm.y, 145) : null;
    const hoverStructHp = isHammerHeld ? (hoverHammer ? { hp: Math.ceil(hoverHammer.target.hp), maxHp: Math.ceil(hoverHammer.target.maxHp) } : findStructureHpAtPoint(wm.x, wm.y, 145)) : null;
    if (hoverHammer || hoverStructHp) {
      contextPrompt.classList.add('hidden');
      renderCostPrompt(hoverHammer ? hoverHammer.costs : [], hoverStructHp);
    } else {
      hideCostPrompt();
      const isGp = inputMode === 'gamepad';
      const kInt = isGp ? 'A / Croix' : kbLabel('interact');
      const kInv = isGp ? 'X / Carre' : kbLabel('inventory');
      const kUse = isGp ? 'LT / L2' : 'Clic Droit';
      if (hoverBed) { contextPrompt.textContent = `${kUse} : Definir le point de spawn sur ce lit`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'corpse') { contextPrompt.textContent = `${kInt} : Fouiller le cadavre`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'chest') { contextPrompt.textContent = `${kInt} : Ouvrir le Coffre`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'bestiary') { contextPrompt.textContent = `${kInt} : Ouvrir le Bestiaire`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'furnace') { contextPrompt.textContent = `${kInt} : Ouvrir le Four`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'water_purifier') { contextPrompt.textContent = `${kInt} : Ouvrir le Purificateur d Eau`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'combiner') { contextPrompt.textContent = `${kInt} : Ouvrir le Combineur`; contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'door') { contextPrompt.textContent = near.ref.open ? `${kInt} : Fermer la porte` : `${kInt} : Ouvrir la porte`; contextPrompt.classList.remove('hidden'); }
      else if (nearBench) { contextPrompt.textContent = `${kInv} : Ouvrir l Etabli`; contextPrompt.classList.remove('hidden'); }
      else if (nearWater) {
        const canFill = heldItem && (heldItem.type === 'canteen_empty' || heldItem.type === 'purifying_canteen' || heldItem.fillItem);
        contextPrompt.textContent = canFill ? `${kInt} / ${kUse} : Puiser de l eau salee` : 'Gourde requise pour puiser l eau';
        contextPrompt.classList.remove('hidden');
      } else { contextPrompt.classList.add('hidden'); }
    }
  } else {
    contextPrompt.classList.add('hidden');
    hideCostPrompt();
  }

  // Mort du joueur
  if (player.hp <= 0) {
    isDead = true;
    closeAllModals();
    const hasLoot = player.slots.some(Boolean);
    if (hasLoot) { world.corpses.push(createCorpse(player.x, player.y, player.slots)); player.slots = Array(24).fill(null); }
    refreshInventoryUI();
    playSfx('hurt');
    gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}. ${hasLoot ? 'Votre equipement repose sur votre cadavre.' : ''}`;
    gameoverScreen.classList.remove('hidden');
    saveCurrentSurvival();
    return;
  }

  // Braises
  emberTimer -= dt;
  for (const obj of world.objects) {
    if (obj.shakeTimer > 0) obj.shakeTimer = Math.max(0, obj.shakeTimer - dt);
    if ((obj.type === 'campfire' || obj.type === 'bone_torch' || (obj.type === 'furnace' && (obj.burnRemaining || 0) > 0)) && emberTimer <= 0 && Math.random() < 0.45) {
      const oy = obj.type === 'bone_torch' ? obj.y - 22 : obj.y - 4;
      addParticles(obj.x + (Math.random() - 0.5) * 8, oy, Math.random() < 0.5 ? '#ff9f43' : '#ffd166', 1, true);
      if (graphicsUltra && (obj.type === 'campfire' || obj.type === 'furnace') && Math.random() < 0.55) {
        world.particles.push({
          x: obj.x + (Math.random() - 0.5) * 6,
          y: oy - 4,
          vx: 8 + Math.random() * 8,
          vy: -18 - Math.random() * 14,
          size: 5 + Math.random() * 4,
          color: '#b8b0a8',
          smoke: true,
          life: 1.15,
          maxLife: 1.15
        });
      }
    }
  }
  if (emberTimer <= 0) emberTimer = 0.16;

  // ==================== PROJECTILES ====================
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const p = world.projectiles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    let hit = false;
    for (const obj of world.objects) {
      if (!obj.solid) continue;
      if (Math.hypot(p.x - obj.x, p.y - obj.y) < obj.radius + 4) { addParticles(p.x, p.y, '#c49a6c', 4); hit = true; break; }
    }
    if (!hit && p.owner === 'player') {
      for (let mIdx = world.mobs.length - 1; mIdx >= 0; mIdx--) {
        const mob = world.mobs[mIdx];
        if (mob.spawnTimer > 0) continue;
        if (Math.hypot(p.x - mob.x, p.y - mob.y) < mob.radius + 6) {
          mob.hp -= p.damage; mob.hurtTimer = 0.14; mob.aiState = 'chase'; mob.loseAggroTimer = 0;
          playSfx(mob.mobType === 'skeleton' ? 'bone' : 'hitMob');
          addParticles(mob.x, mob.y, mob.mobType === 'skeleton' ? '#e8e0d0' : '#e74c3c', 7);
          addFloatingText(mob.x, mob.y - 20, `-${p.damage}`, '#ffd166');
          if (mob.hp <= 0) handleMobDeath(mob, mIdx);
          hit = true; break;
        }
      }
      if (!hit) {
        for (let aIdx = world.animals.length - 1; aIdx >= 0; aIdx--) {
          const animal = world.animals[aIdx];
          if (Math.hypot(p.x - animal.x, p.y - animal.y) < animal.radius + 6) {
            animal.hp -= p.damage; animal.hurtTimer = 0.14; playSfx('animal');
            alertHerd(animal.herdId);
            addParticles(animal.x, animal.y, '#e74c3c', 6);
            addFloatingText(animal.x, animal.y - 20, `-${p.damage}`, '#ffd166');
            if (animal.hp <= 0) handleAnimalDeath(animal, aIdx);
            hit = true; break;
          }
        }
      }
    } else if (!hit && p.owner === 'skeleton') {
      if (Math.hypot(p.x - player.x, p.y - player.y) < player.radius + 5) {
        player.hp = Math.max(0, player.hp - p.damage);
        player.hurtTimer = 0.22; screenShake = Math.max(screenShake, 0.45);
        playSfx('hurt'); addParticles(player.x, player.y, '#e74c3c', 6);
        addFloatingText(player.x, player.y - 22, `-${p.damage}`, '#ff7675');
        hit = true;
      }
    }
    if (hit || p.life <= 0) world.projectiles.splice(i, 1);
  }

  // ==================== IA ANIMAUX (TROUPEAUX SOUDES + FUITE REALISTE) ====================
  const herdStats = new Map();
  for (const a of world.animals) {
    if (Math.hypot(a.x - player.x, a.y - player.y) > 1400) continue;
    let h = herdStats.get(a.herdId);
    if (!h) { h = { sumX: 0, sumY: 0, count: 0, leaderAngle: a.wanderAngle, members: [] }; herdStats.set(a.herdId, h); }
    h.sumX += a.x; h.sumY += a.y; h.count++; h.members.push(a);
  }

  const animalWakeDist = Math.max(canvas.width, canvas.height) / Math.max(0.8, camera.zoom) * 0.65 + 240;
  for (let aIdx = world.animals.length - 1; aIdx >= 0; aIdx--) {
    const a = world.animals[aIdx];
    const distToPlayer = Math.hypot(a.x - player.x, a.y - player.y);
    if (distToPlayer > animalWakeDist) continue;

    if (a.hurtTimer > 0) a.hurtTimer -= dt;
    if (a.burnTimer > 0) {
      a.burnTimer -= dt;
      a.burnTickTimer = (a.burnTickTimer || 0) - dt;
      if (a.burnTickTimer <= 0) {
        a.burnTickTimer = 0.65; a.hp -= 5; a.hurtTimer = 0.1;
        addFloatingText(a.x, a.y - 22, '-5', '#ff9f43', true);
        if (a.hp <= 0) { handleAnimalDeath(a, aIdx); continue; }
      }
    }

    if (a.stunTimer > 0) { a.stunTimer -= dt; continue; }

    const herd = herdStats.get(a.herdId);
    const centerX = herd && herd.count > 0 ? herd.sumX / herd.count : a.x;
    const centerY = herd && herd.count > 0 ? herd.sumY / herd.count : a.y;
    const distToHerd = Math.hypot(centerX - a.x, centerY - a.y);

    let sepX = 0, sepY = 0;
    if (herd && herd.count > 1) {
      const minSep = a.radius * 2.15;
      for (const other of herd.members) {
        if (other === a) continue;
        const d = Math.hypot(a.x - other.x, a.y - other.y);
        if (d > 0.1 && d < minSep) {
          sepX += ((a.x - other.x) / d) * (minSep - d) * 0.08;
          sepY += ((a.y - other.y) / d) * (minSep - d) * 0.08;
        }
      }
    }

    if (a.state === 'flee') {
      const playerOutOfSight = distToPlayer > ANIMAL_VISION_RANGE || hasWallBetween(world, a.x, a.y, player.x, player.y);
      if (playerOutOfSight) {
        a.state = 'wander';
        a.wanderTimer = 1.8 + Math.random() * 2.2;
      } else {
        // Direction de fuite coherente loin du joueur (partagee par le troupeau + contournement propre)
        const baseAwayX = (herd && herd.count > 1) ? (centerX - player.x) : (a.x - player.x);
        const baseAwayY = (herd && herd.count > 1) ? (centerY - player.y) : (a.y - player.y);
        const selfAwayAng = Math.atan2(a.y - player.y, a.x - player.x);
        const herdAwayAng = Math.atan2(baseAwayY, baseAwayX);

        let vx = Math.cos(selfAwayAng) * 0.65 + Math.cos(herdAwayAng) * 0.45 + sepX * 0.6;
        let vy = Math.sin(selfAwayAng) * 0.65 + Math.sin(herdAwayAng) * 0.45 + sepY * 0.6;

        // Cohesion uniquement laterale (jamais tirer une vache en arriere vers le joueur)
        if (herd && herd.count > 1 && distToHerd > 72) {
          const toCenterX = (centerX - a.x) / distToHerd;
          const toCenterY = (centerY - a.y) / distToHerd;
          const dotAway = toCenterX * Math.cos(selfAwayAng) + toCenterY * Math.sin(selfAwayAng);
          if (dotAway >= -0.15) {
            vx += toCenterX * 0.28;
            vy += toCenterY * 0.28;
          }
        }
        const desiredAng = Math.atan2(vy, vx);
        moveAnimalFlee(a, desiredAng, a.fleeSpeed * getWaterSpeedMultiplier(world, a.x, a.y) * dt);
      }
    } else {
      a.wanderTimer -= dt;
      if (a.wanderTimer <= 0) {
        const isLeader = herd && herd.members[0] === a;
        if (isLeader || !herd) {
          a.wanderAngle = Math.random() * Math.PI * 2;
        } else {
          a.wanderAngle = herd.leaderAngle + (Math.random() - 0.5) * 0.7;
        }
        a.wanderTimer = 2.2 + Math.random() * 3.0;
      }

      const maxSpread = a.animalType === 'sheep' ? 42 : 66;
      let vx = Math.cos(a.wanderAngle) + sepX;
      let vy = Math.sin(a.wanderAngle) + sepY;
      if (herd && herd.count > 1 && distToHerd > maxSpread) {
        const pull = Math.min(2.2, (distToHerd - maxSpread) / 28);
        vx += ((centerX - a.x) / distToHerd) * pull;
        vy += ((centerY - a.y) / distToHerd) * pull;
      }

      const moveAng = Math.atan2(vy, vx);
      const speedMul = (herd && herd.count > 1 && distToHerd > maxSpread * 1.4) ? 1.55 : 1.0;
      const step = a.wanderSpeed * speedMul * getWaterSpeedMultiplier(world, a.x, a.y) * dt;
      const nx = a.x + Math.cos(moveAng) * step;
      const ny = a.y + Math.sin(moveAng) * step;
      if (!isBlocked(world, nx, ny, a.radius, false)) {
        a.x = nx; a.y = ny; a.angle = moveAng;
      } else {
        a.wanderAngle += Math.PI * 0.65;
        a.wanderTimer = 1.1;
      }
    }
  }

  // ==================== SPAWN & IA MONSTRES (PATHFINDING AMELIORE) ====================
  if (isNight) {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && world.mobs.length < 14) {
      const spawned = spawnMobAroundPlayer(world, player);
      if (spawned) {
        addParticles(spawned.x, spawned.y + 6, '#5c3c20', 10, true);
        if (Math.hypot(spawned.x - player.x, spawned.y - player.y) < 380) playSfx('emerge');
      }
      spawnTimer = 3.2;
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
      zombieFlowField = computeZombieFlowField(world, player.x, player.y, 24);
      pathTimer = 0.30;
    }
  }

  const VISION_RANGE = 265;
  const LOSE_RANGE = 430;

  for (let mIdx = world.mobs.length - 1; mIdx >= 0; mIdx--) {
    const mob = world.mobs[mIdx];
    if (mob.hurtTimer > 0) mob.hurtTimer -= dt;
    if (mob.attackCooldown > 0) mob.attackCooldown -= dt;

    if (mob.burnTimer > 0) {
      mob.burnTimer -= dt;
      mob.burnTickTimer = (mob.burnTickTimer || 0) - dt;
      if (Math.random() < 0.32) addParticles(mob.x + (Math.random() - 0.5) * 10, mob.y - 6, Math.random() < 0.5 ? '#ff7b29' : '#ffd166', 1, true);
      if (mob.burnTickTimer <= 0) {
        mob.burnTickTimer = 0.65; mob.hp -= 5; mob.hurtTimer = 0.1;
        addFloatingText(mob.x, mob.y - 24, '-5', '#ff9f43', true);
        if (mob.hp <= 0) { handleMobDeath(mob, mIdx); continue; }
      }
    }

    if (mob.spawnTimer > 0) {
      mob.spawnTimer -= dt;
      if (Math.random() < 0.25) addParticles(mob.x + (Math.random() - 0.5) * 14, mob.y + 6, '#5c3c20', 1, true);
      continue;
    }

    if (mob.stunTimer > 0) { mob.stunTimer -= dt; continue; }

    const oldMx = mob.x; const oldMy = mob.y;
    const distToPlayer = Math.hypot(player.x - mob.x, player.y - mob.y);
    if (distToPlayer > 1150) { world.mobs.splice(mIdx, 1); continue; }
    const wallBlocksSight = hasWallBetween(world, mob.x, mob.y, player.x, player.y);

    if (mob.aiState !== 'chase') {
      if (distToPlayer < VISION_RANGE && !wallBlocksSight) { mob.aiState = 'chase'; mob.loseAggroTimer = 0; }
    } else if (!mob.raidCommitted) {
      if (distToPlayer > LOSE_RANGE) {
        mob.loseAggroTimer = (mob.loseAggroTimer || 0) + dt;
        if (mob.loseAggroTimer > 4.5) { mob.aiState = 'wander'; mob.loseAggroTimer = 0; mob.raidTargetId = null; }
      } else { mob.loseAggroTimer = 0; }
    }

    if (mob.aiState !== 'chase') {
      mob.wanderTimer = (mob.wanderTimer || 0) - dt;
      if (mob.wanderTimer <= 0) { mob.wanderAngle = Math.random() * Math.PI * 2; mob.wanderTimer = 1.8 + Math.random() * 3.0; }
      const step = (mob.wanderSpeed || 40) * getWaterSpeedMultiplier(world, mob.x, mob.y) * dt;
      const nx = mob.x + Math.cos(mob.wanderAngle) * step;
      const ny = mob.y + Math.sin(mob.wanderAngle) * step;
      if (!isBlocked(world, nx, ny, mob.radius, false)) { mob.x = nx; mob.y = ny; mob.angle = mob.wanderAngle; }
      else { mob.wanderAngle += Math.PI * 0.6 + (Math.random() - 0.5) * 0.8; mob.wanderTimer = 1.2; }
    } else if (mob.mobType === 'skeleton') {
      const flow = getFlowDirection(world, zombieFlowField, mob.x, mob.y, player.x, player.y);
      const angToPlayer = Math.atan2(player.y - mob.y, player.x - mob.x);

      // Si le squelette est deja engage dans un raid vers un zombie, il TERMINE sa course meme si la porte s'ouvre !
      if (!mob.raidCommitted && !flow.reachable && wallBlocksSight) {
        const ally = findNearestZombieForRaid(world, mob.x, mob.y, 560);
        if (ally && ally.aiState !== 'chase') {
          mob.raidTargetId = ally.id;
          mob.raidCommitted = true;
          mob.raidPath = null;
          mob.raidPathTimer = 0;
        }
      }

      if (mob.raidCommitted) {
        const ally = world.mobs.find(m => m.id === mob.raidTargetId && m.mobType === 'zombie');
        if (!ally || ally.aiState === 'chase') {
          mob.raidCommitted = false;
          mob.raidTargetId = null;
          mob.raidPath = null;
        } else {
          const dAlly = Math.hypot(ally.x - mob.x, ally.y - mob.y);
          if (dAlly <= mob.radius + ally.radius + 14) {
            // Il touche le zombie et l'alerte -> mission accomplie !
            ally.aiState = 'chase';
            ally.loseAggroTimer = 0;
            if (enclosedAlpha < 0.72) {
              addFloatingText(ally.x, ally.y - 24, '!', '#ff9f43');
              addParticles(ally.x, ally.y, '#ff9f43', 6, true);
            }
            mob.raidCommitted = false;
            mob.raidTargetId = null;
            mob.raidPath = null;
          } else {
            // Vrai pathfinding A* vers le zombie pour contourner proprement tous les murs
            mob.raidPathTimer = (mob.raidPathTimer || 0) - dt;
            if (mob.raidPathTimer <= 0 || !mob.raidPath || mob.raidPath.length === 0) {
              mob.raidPath = computePathToPoint(world, mob.x, mob.y, ally.x, ally.y, 22);
              mob.raidPathTimer = 0.45;
            }
            let targetX = ally.x; let targetY = ally.y;
            if (mob.raidPath && mob.raidPath.length > 0) {
              const wp = mob.raidPath[0];
              if (Math.hypot(wp.x - mob.x, wp.y - mob.y) < 18) mob.raidPath.shift();
              if (mob.raidPath.length > 0) { targetX = mob.raidPath[0].x; targetY = mob.raidPath[0].y; }
            }
            const moveAng = Math.atan2(targetY - mob.y, targetX - mob.x);
            mob.angle = moveAng;
            moveMobSmart(mob, moveAng, mob.speed * 1.08 * dt);
          }
        }
      } else if (!flow.reachable && wallBlocksSight) {
        // Aucun zombie libre a alerter : attendre en retrait pres de la porte pendant que les zombies cassent
        const targetStruct = findSiegeTarget(world, mob.x, mob.y, player.x, player.y);
        if (targetStruct) {
          const dStruct = Math.hypot(targetStruct.x - mob.x, targetStruct.y - mob.y);
          const angStruct = Math.atan2(targetStruct.y - mob.y, targetStruct.x - mob.x);
          mob.angle = angStruct;
          if (dStruct > 125) moveMobSmart(mob, angStruct, mob.speed * 0.85 * dt);
          else if (dStruct < 80) moveMobSmart(mob, angStruct + Math.PI, mob.speed * 0.6 * dt);
        }
      } else {
        mob.angle = angToPlayer;
        mob.strafeTimer = (mob.strafeTimer || 1.5) - dt;
        if (mob.strafeTimer <= 0) { mob.strafeDir = (mob.strafeDir || 1) * -1; mob.strafeTimer = 1.2 + Math.random() * 1.4; }
        if (wallBlocksSight) {
          moveMobSmart(mob, flow.angle, mob.speed * dt);
        } else {
          const firingSlow = mob.attackCooldown > 1.25 ? 0.55 : 1.0;
          if (distToPlayer < 130) moveMobSmart(mob, angToPlayer + Math.PI + (mob.strafeDir || 1) * 0.3, mob.speed * 0.66 * firingSlow * dt);
          else if (distToPlayer > 225) moveMobSmart(mob, flow.angle, mob.speed * 0.86 * firingSlow * dt);
          else moveMobSmart(mob, angToPlayer + (mob.strafeDir || 1) * (Math.PI / 2), mob.speed * 0.65 * firingSlow * dt);

          if (mob.attackCooldown <= 0 && distToPlayer < 310) {
            mob.attackCooldown = 1.75;
            spawnArrow('skeleton', mob.x, mob.y, angToPlayer + (Math.random() - 0.5) * 0.1, 10, 330);
            playSfx('bow');
          }
        }
      }
    } else {
      const canHitPlayerDirectly = distToPlayer <= 26 && !wallBlocksSight;
      if (canHitPlayerDirectly) {
        mob.angle = Math.atan2(player.y - mob.y, player.x - mob.x);
        if (mob.attackCooldown <= 0) {
          player.hp = Math.max(0, player.hp - 12);
          player.hurtTimer = 0.22; screenShake = Math.max(screenShake, 0.55);
          mob.attackCooldown = 1.0; playSfx('hurt');
          addFloatingText(player.x, player.y - 20, '-12', '#ff7675');
        }
      } else {
        const flow = getFlowDirection(world, zombieFlowField, mob.x, mob.y, player.x, player.y);
        if (flow.reachable) { mob.angle = flow.angle; moveMobSmart(mob, flow.angle, mob.speed * dt); }
        else {
          const targetStruct = findSiegeTarget(world, mob.x, mob.y, player.x, player.y);
          if (targetStruct) {
            const dStruct = Math.hypot(targetStruct.x - mob.x, targetStruct.y - mob.y);
            const angStruct = Math.atan2(targetStruct.y - mob.y, targetStruct.x - mob.x);
            mob.angle = angStruct;
            if (dStruct <= mob.radius + targetStruct.radius + 10) {
              if (mob.attackCooldown <= 0) {
                mob.attackCooldown = 1.05;
                targetStruct.hp -= 14; targetStruct.shakeTimer = 0.18; playSfx('siege');
                const pCol = targetStruct.type.startsWith('stone') ? '#95a5a6' : '#8b5a2b';
                addParticles(targetStruct.x, targetStruct.y, pCol, 6);
                if (targetStruct.hp <= 0) {
                  const idx = world.objects.indexOf(targetStruct);
                  if (idx !== -1) world.objects.splice(idx, 1);
                  addParticles(targetStruct.x, targetStruct.y, pCol, 14);
                  zombieFlowField = null;
                }
              }
            } else { moveMobSmart(mob, angStruct, mob.speed * dt); }
          }
        }
      }
    }

    const mobMoved = Math.hypot(mob.x - oldMx, mob.y - oldMy);
    if (mobMoved > 0.1) {
      mob.stepDist = (mob.stepDist || 0) + mobMoved;
      const mKey = `${Math.floor(mob.x / TILE_SIZE)},${Math.floor(mob.y / TILE_SIZE)}`;
      if (mob.stepDist >= 20 && getTileAt(world, mob.x, mob.y) === 1 && !world.floors[mKey]) {
        mob.stepDist = 0; addFootprint(mob.x, mob.y + 6, mob.angle, true);
      }
    }
  }

  for (let i = world.footprints.length - 1; i >= 0; i--) { world.footprints[i].life -= dt; if (world.footprints[i].life <= 0) world.footprints.splice(i, 1); }
  for (let i = world.slashes.length - 1; i >= 0; i--) { world.slashes[i].life -= dt; if (world.slashes[i].life <= 0) world.slashes.splice(i, 1); }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floatingTexts.length - 1; i >= 0; i--) {
    const ft = world.floatingTexts[i]; ft.y -= 26 * dt; ft.life -= dt;
    if (ft.life <= 0) world.floatingTexts.splice(i, 1);
  }

  let camTargetX = player.x;
  let camTargetY = player.y;
  if (lockedTarget && (world.mobs.includes(lockedTarget) || world.animals.includes(lockedTarget))) {
    camTargetX = player.x + (lockedTarget.x - player.x) * 0.30;
    camTargetY = player.y + (lockedTarget.y - player.y) * 0.30;
  } else {
    lockedTarget = null;
  }
  camera.x += (camTargetX - camera.x) * Math.min(1, dt * 8.5);
  camera.y += (camTargetY - camera.y) * Math.min(1, dt * 8.5);

  // Bestiaire v0.11 : les ressources se decouvrent uniquement en les cassant et les creatures en les tuant.

  if (showMinimap) {
    minimapTimer -= dt;
    if (minimapTimer <= 0) {
      renderMinimap(minimapCanvas, world, player);
      if (player.spawnBedId) {
        const bed = world.objects.find(o => o.id === player.spawnBedId);
        if (bed) {
          const distM = Math.round(Math.hypot(bed.x - player.x, bed.y - player.y) / TILE_SIZE);
          minimapBiome.textContent = `Lit : ${distM}m`;
        } else {
          minimapBiome.textContent = world.profileName || 'CARTE';
        }
      } else {
        minimapBiome.textContent = world.profileName || 'CARTE';
      }
      minimapTimer = 0.1;
    }
  }
}

function moveMobSmart(mob, moveAngle, step) {
  step *= getWaterSpeedMultiplier(world, mob.x, mob.y);
  const nx = mob.x + Math.cos(moveAngle) * step;
  const ny = mob.y + Math.sin(moveAngle) * step;
  let moved = false;
  if (!isBlocked(world, nx, mob.y, mob.radius)) { mob.x = nx; moved = true; }
  if (!isBlocked(world, mob.x, ny, mob.radius)) { mob.y = ny; moved = true; }
  if (!moved) {
    for (const offset of [0.65, -0.65, 1.25, -1.25]) {
      const alt = moveAngle + offset;
      const ax = mob.x + Math.cos(alt) * step;
      const ay = mob.y + Math.sin(alt) * step;
      if (!isBlocked(world, ax, ay, mob.radius)) { mob.x = ax; mob.y = ay; mob.angle = alt; return; }
    }
  }
}

// IA de fuite universelle (Vaches, Moutons & futurs animaux) :
// Priorite absolue a la terre ferme ; longe les rives pour s'eloigner au maximum du joueur sans jamais foncer dans l'eau,
// et n'entre dans l'eau qu'en tout dernier recours si aucune case terrestre n'est libre.
function moveAnimalFlee(animal, desiredAngle, step) {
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
    if (isBlocked(world, nx, ny, animal.radius, false)) continue;
    if (isBlocked(world, animal.x + cx * lookNear, animal.y + cy * lookNear, animal.radius, false)) continue;

    // Bonus si la voie reste degagee et seche plus loin devant
    const farClear = !isBlocked(world, animal.x + cx * lookFar, animal.y + cy * lookFar, animal.radius, false);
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
    if (!isBlocked(world, nx, ny, animal.radius, true)) {
      animal.x = nx;
      animal.y = ny;
      animal.angle = cand;
      return;
    }
  }
}

// ==================== EVENEMENTS ====================
window.addEventListener('keydown', e => {
  if (rebindingAction) {
    e.preventDefault();
    if (e.code === 'Escape') {
      rebindingAction = null;
      renderControlsModal();
      return;
    }
    const newCode = e.code;
    const newLabel = formatKeyCode(e.code, e.key);
    const oldBind = { ...keybinds[rebindingAction] };
    for (const act of KEYBIND_ACTIONS) {
      if (act.id !== rebindingAction && keybinds[act.id].code === newCode) {
        keybinds[act.id] = oldBind;
      }
    }
    keybinds[rebindingAction] = { code: newCode, label: newLabel };
    rebindingAction = null;
    saveKeybinds();
    renderControlsModal();
    updateDynamicKeyLabels();
    playSfx('place');
    return;
  }

  if (document.activeElement === newSurvivalNameInput) {
    if (e.code === 'Enter') createAndLaunchNewSurvival();
    return;
  }

  inputMode = 'keyboard';
  if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden');
  keys[e.code] = true;

  if (mode !== 'playing') {
    if (e.code === 'Escape') {
      closeControlsModal();
      survivalsModal.classList.add('hidden');
      achievementsModal.classList.add('hidden');
      settingsModal.classList.add('hidden');
      changelogModal.classList.add('hidden');
    }
    return;
  }

  if (e.code === 'Escape') { togglePause(); return; }
  if (paused || isDead) return;

  const isInvFallbackI = e.code === 'KeyI' && keybinds.inventory.code === 'Tab' && !KEYBIND_ACTIONS.some(a => keybinds[a.id].code === 'KeyI');
  if (isActionCode('inventory', e.code) || isInvFallbackI) { e.preventDefault(); toggleSmartInventory(); return; }
  if (isActionCode('interact', e.code)) { handleInteractKey(); return; }
  if (isActionCode('use', e.code)) { useSelectedItem(false); return; }
  if (isActionCode('dismantle', e.code)) { dismantleUnderMouse(); return; }
  if (isActionCode('quickEat', e.code)) { quickEat(); return; }
  if (isActionCode('quickDrink', e.code)) { quickDrink(); return; }
  if (isActionCode('rotate', e.code) && !invOpen && !activeFurnace && !activePurifier && !activeChest && !activeCorpse && !bestiaryOpen) {
    const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
    if (held && held.type === 'placeable') {
      buildRotation = (buildRotation + 1) % 4;
      playSfx('place');
    }
    return;
  }

  if (!invOpen && !activeFurnace && !activePurifier && !activeChest && !activeCorpse && !bestiaryOpen && e.code.startsWith('Digit')) {
    const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
    if (idx >= 0 && idx < 6) { player.selectedSlot = idx; refreshInventoryUI(); }
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

window.addEventListener('mousemove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (inputMode === 'gamepad') { inputMode = 'keyboard'; if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden'); }
});
canvas.addEventListener('mousedown', e => {
  if (mode !== 'playing' || paused || isDead || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;
  if (e.button === 0) mouse.down = true;
  if (e.button === 2) {
    mouse.rightDown = true;
    const pv = getBuildPreview();
    lastDragBuildKey = (pv && pv.valid) ? pv.key : '';
    useSelectedItem(true);
  }
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) mouse.down = false;
  if (e.button === 2) { mouse.rightDown = false; lastDragBuildKey = ''; }
});
window.addEventListener('blur', () => { mouse.down = false; mouse.rightDown = false; lastDragBuildKey = ''; });
canvas.addEventListener('wheel', e => {
  if (mode !== 'playing' || paused || invOpen || activeFurnace || activePurifier || activeChest || activeCorpse || bestiaryOpen) return;
  player.selectedSlot = (player.selectedSlot + (e.deltaY > 0 ? 1 : -1) + 6) % 6;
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

document.getElementById('btn-survivals').onclick = () => { renderSurvivalsModal(); survivalsModal.classList.remove('hidden'); };
document.getElementById('btn-achievements').onclick = () => { renderAchievementsInto(achModalList, achModalTitle, achModalBar); achievementsModal.classList.remove('hidden'); };
document.getElementById('bestiary-close').onclick = closeBestiaryModal;
document.querySelectorAll('[data-btab]').forEach(btn => {
  btn.onclick = () => { bestiaryTab = btn.dataset.btab; renderBestiaryUI(); };
});
document.getElementById('btn-create-survival').onclick = createAndLaunchNewSurvival;
document.getElementById('btn-export-all').onclick = exportFullBackup;
document.getElementById('btn-import-survival').onclick = () => importFileInput.click();
importFileInput.onchange = e => { handleImportFile(e.target.files?.[0]); importFileInput.value = ''; };

document.getElementById('btn-settings').onclick = () => { updateSettingsUI(); settingsModal.classList.remove('hidden'); };
document.getElementById('btn-changelog').onclick = () => changelogModal.classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

settingSoundBtn.onclick = () => { setSoundEnabled(!isSoundEnabled()); updateSettingsUI(); };
settingMinimapBtn.onclick = () => { showMinimap = !showMinimap; updateSettingsUI(); };
settingGraphicsBtn.onclick = () => { graphicsUltra = !graphicsUltra; saveBestiarySettings(); updateSettingsUI(); };
document.getElementById('setting-controls-btn').onclick = openControlsModal;
settingBackupRemindBtn.onclick = () => { backupReminderEnabled = !backupReminderEnabled; saveBestiarySettings(); updateSettingsUI(); };
settingAutoExportBtn.onclick = () => { autoExportOnMenu = !autoExportOnMenu; saveBestiarySettings(); updateSettingsUI(); };

document.getElementById('preset-azerty-btn').onclick = () => {
  keybinds = getPresetKeybinds('azerty'); rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('craft');
};
document.getElementById('preset-qwerty-btn').onclick = () => {
  keybinds = getPresetKeybinds('qwerty'); rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('craft');
};
document.getElementById('preset-reset-btn').onclick = () => {
  keybinds = getPresetKeybinds('azerty'); rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('place');
};

document.getElementById('tut-skip-btn').onclick = () => {
  tutorialDismissed = true;
  tutorialBox.classList.add('hidden');
  saveCurrentSurvival();
};

document.getElementById('inv-toggle').onclick = toggleSmartInventory;
document.getElementById('inv-close').onclick = closeInventory;
document.getElementById('sort-bag-btn').onclick = sortBackpack;

document.getElementById('furnace-close').onclick = closeFurnaceModal;
document.getElementById('purifier-close').onclick = closePurifierModal;
document.getElementById('chest-sort-btn').onclick = sortChest;
document.getElementById('chest-deposit-btn').onclick = depositDuplicatesToChest;
window.addEventListener('gamepadconnected', e => {
  inputMode = 'gamepad';
  showGameToast('Manette connectee', (e.gamepad?.id || 'Controleur').slice(0, 36), 'stone_sword', false);
});
window.addEventListener('gamepaddisconnected', () => {
  inputMode = 'keyboard'; gpMoveX = 0; gpMoveY = 0; gpAttackDown = false;
  if (gamepadCursorEl) gamepadCursorEl.classList.add('hidden');
  showGameToast('Manette deconnectee', 'Retour au clavier / souris', 'workbench', false);
});
document.getElementById('chest-close').onclick = closeChestModal;
document.getElementById('corpse-close').onclick = closeCorpseModal;
document.getElementById('corpse-take-all').onclick = takeAllFromCorpse;

document.getElementById('pause-toggle').onclick = togglePause;
document.getElementById('pause-resume').onclick = togglePause;
pauseSoundBtn.onclick = () => { setSoundEnabled(!isSoundEnabled()); updateSettingsUI(); };
pauseGraphicsBtn.onclick = () => { graphicsUltra = !graphicsUltra; saveBestiarySettings(); updateSettingsUI(); };
document.getElementById('pause-controls').onclick = openControlsModal;
document.getElementById('pause-save').onclick = () => { saveCurrentSurvival(true); togglePause(); };
document.getElementById('pause-export').onclick = exportCurrentSurvivalFromGame;
document.getElementById('pause-menu').onclick = returnToMenu;

document.getElementById('respawn-btn').onclick = respawnInWorld;
document.getElementById('restart-btn').onclick = resetCurrentSurvival;
document.getElementById('menu-return-btn').onclick = returnToMenu;

loadGlobalCodexMeta();
readSurvivalsDB();
initMenuPreviewWorld();
updateSettingsUI();
updateDynamicKeyLabels();

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  pollGamepad(dt);
  update(dt, now);
  const preview = mode === 'playing' && !paused && !isDead && !invOpen && !activeFurnace && !activePurifier && !activeChest && !activeCorpse && !bestiaryOpen ? getBuildPreview() : null;
  renderGame(ctx, canvas, {
    world, player, camera, timeOfDay, now,
    shake: screenShake, preview,
    isMenu: mode === 'menu',
    activeRoofKeys, roofAlpha,
    holdingRoof: player.heldItemId === 'wood_roof' || player.heldItemId === 'stone_roof',
    interiorKeys, enclosedAlpha,
    underRoof: Boolean(world.roofs[`${Math.floor(player.x / TILE_SIZE)},${Math.floor(player.y / TILE_SIZE)}`]),
    graphicsUltra,
    lockedMob: lockedTarget
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
