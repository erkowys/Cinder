import { ITEMS, AUTO_PURIFY_TIME } from './data.js';

export const SURVIVALS_DB_KEY = 'cinder_survivals_db';
export const SURVIVALS_INDEX_KEY = 'cinder_survivals_index';
export const SURVIVAL_ITEM_PREFIX = 'cinder_survival_';
export const LEGACY_V06_KEY = 'cinder_save_v06';
export const BASEPLATE_ID = 'baseplate_default';
export const ACHIEVEMENTS_DB_KEY = 'cinder_achievements_v1';
export const BESTIARY_SETTINGS_KEY = 'cinder_bestiary_settings_v1';
export const KEYBINDS_DB_KEY = 'cinder_keybinds_v1';

export const BASE_ZOOM = 1.74;
export const INDOOR_ZOOM = 2.18;
export const INDOOR_NIGHT_ZOOM = 2.52;
export const ANIMAL_VISION_RANGE = 345;
export const CONTINUOUS_BUILD_TYPES = new Set([
  'wood_wall', 'stone_wall', 'wood_glass_wall', 'stone_glass_wall', 'wood_floor', 'stone_floor', 'wood_roof', 'stone_roof'
]);

const canvasEl = document.getElementById('gameCanvas');

export const dom = {
  canvas: canvasEl,
  ctx: canvasEl ? canvasEl.getContext('2d') : null,
  mainMenu: document.getElementById('main-menu'),
  logoCanvas: document.getElementById('logo-canvas'),
  gameUI: document.getElementById('game-ui'),
  lowHpVignette: document.getElementById('low-hp-vignette'),

  survivalsModal: document.getElementById('survivals-modal'),
  survivalsListEl: document.getElementById('survivals-list'),
  newSurvivalNameInput: document.getElementById('new-survival-name'),
  importFileInput: document.getElementById('import-file-input'),

  settingsModal: document.getElementById('settings-modal'),
  changelogModal: document.getElementById('changelog-modal'),
  changelogListEl: document.getElementById('changelog-list'),
  loadingOverlay: document.getElementById('loading-overlay'),
  loadingTitle: document.getElementById('loading-title'),
  loadingBar: document.getElementById('loading-bar'),
  loadingStep: document.getElementById('loading-step'),
  settingsTestsList: document.getElementById('settings-tests-list'),
  storageQuotaBanner: document.getElementById('storage-quota-banner'),
  storageQuotaMsg: document.getElementById('storage-quota-msg'),
  settingSoundBtn: document.getElementById('setting-sound-btn'),
  settingMinimapBtn: document.getElementById('setting-minimap-btn'),
  settingGraphicsBtn: document.getElementById('setting-graphics-btn'),
  settingBackupRemindBtn: document.getElementById('setting-backup-remind-btn'),
  settingAutoExportBtn: document.getElementById('setting-auto-export-btn'),
  controlsModal: document.getElementById('controls-modal'),
  controlsListEl: document.getElementById('controls-list'),
  tutorialBox: document.getElementById('tutorial-box'),
  tutStepLabel: document.getElementById('tut-step-label'),
  tutTitleEl: document.getElementById('tut-title'),
  tutHintEl: document.getElementById('tut-hint'),
  tutDotsEl: document.getElementById('tut-dots'),
  invToggleBtn: document.getElementById('inv-toggle'),
  pauseExportStatusEl: document.getElementById('pause-export-status'),

  statHp: document.getElementById('stat-hp'),
  statHunger: document.getElementById('stat-hunger'),
  statThirst: document.getElementById('stat-thirst'),
  hpBar: document.getElementById('hp-bar'),
  hungerBar: document.getElementById('hunger-bar'),
  thirstBar: document.getElementById('thirst-bar'),
  hpValEl: document.getElementById('hp-val'),
  hungerValEl: document.getElementById('hunger-val'),
  thirstValEl: document.getElementById('thirst-val'),
  statOxygen: document.getElementById('stat-oxygen'),
  oxygenBar: document.getElementById('oxygen-bar'),
  clockCanvas: document.getElementById('clock-canvas'),
  dayInfo: document.getElementById('day-info'),
  minimapWrap: document.getElementById('minimap-wrap'),
  minimapCanvas: document.getElementById('minimap-canvas'),
  minimapBiome: document.getElementById('minimap-biome'),
  minimapCoords: document.getElementById('minimap-coords'),
  contextPrompt: document.getElementById('context-prompt'),
  fpsCounter: document.getElementById('fps-counter'),
  costPrompt: document.getElementById('cost-prompt'),
  hotbarEl: document.getElementById('hotbar'),

  invOverlay: document.getElementById('inventory-overlay'),
  invDropBtn: document.getElementById('inv-drop-btn'),
  invTitle: document.getElementById('inv-title'),
  craftSectionTitle: document.getElementById('craft-section-title'),
  craftTabsEl: document.getElementById('craft-tabs'),
  bagGrid: document.getElementById('bag-grid'),
  invHotbarGrid: document.getElementById('inv-hotbar-grid'),
  craftList: document.getElementById('craft-list'),

  furnaceOverlay: document.getElementById('furnace-overlay'),
  furnaceInputSlotEl: document.getElementById('furnace-input-slot'),
  furnaceFuelSlotEl: document.getElementById('furnace-fuel-slot'),
  furnaceOutputSlotEl: document.getElementById('furnace-output-slot'),
  furnaceFlameFillEl: document.getElementById('furnace-flame-fill'),
  furnaceCookFillEl: document.getElementById('furnace-cook-fill'),
  furnaceStatusTxtEl: document.getElementById('furnace-status-txt'),
  furnacePlayerGridEl: document.getElementById('furnace-player-grid'),
  furnaceFeedbackEl: document.getElementById('furnace-feedback'),
  smelterOverlay: document.getElementById('smelter-overlay'),
  smelterInputSlotEl: document.getElementById('smelter-input-slot'),
  smelterFuelSlotEl: document.getElementById('smelter-fuel-slot'),
  smelterOutputSlotEl: document.getElementById('smelter-output-slot'),
  smelterFlameFillEl: document.getElementById('smelter-flame-fill'),
  smelterCookFillEl: document.getElementById('smelter-cook-fill'),
  smelterStatusTxtEl: document.getElementById('smelter-status-txt'),
  smelterPlayerGridEl: document.getElementById('smelter-player-grid'),
  smelterFeedbackEl: document.getElementById('smelter-feedback'),

  purifierOverlay: document.getElementById('purifier-overlay'),
  purifierInputSlotEl: document.getElementById('purifier-input-slot'),
  purifierFuelSlotEl: document.getElementById('purifier-fuel-slot'),
  purifierOutputSlotEl: document.getElementById('purifier-output-slot'),
  purifierFlameFillEl: document.getElementById('purifier-flame-fill'),
  purifierProgFillEl: document.getElementById('purifier-prog-fill'),
  purifierStatusTxtEl: document.getElementById('purifier-status-txt'),
  purifierPlayerGridEl: document.getElementById('purifier-player-grid'),
  purifierFeedbackEl: document.getElementById('purifier-feedback'),

  chestOverlay: document.getElementById('chest-overlay'),
  chestGridEl: document.getElementById('chest-grid'),
  chestPlayerGridEl: document.getElementById('chest-player-grid'),

  corpseOverlay: document.getElementById('corpse-overlay'),
  corpseGrid: document.getElementById('corpse-grid'),

  pauseOverlay: document.getElementById('pause-overlay'),
  pauseSoundBtn: document.getElementById('pause-sound'),
  pauseGraphicsBtn: document.getElementById('pause-graphics'),

  gameoverScreen: document.getElementById('gameover-screen'),
  gameoverStats: document.getElementById('gameover-stats'),
  gameoverActionsCol: document.querySelector('#gameover-screen .gameover-actions-col'),
  tooltipEl: document.getElementById('item-tooltip'),
  achievementsModal: document.getElementById('achievements-modal'),
  achModalTitle: document.getElementById('ach-modal-title'),
  achModalBar: document.getElementById('ach-modal-bar'),
  achModalList: document.getElementById('ach-modal-list'),
  bestiaryOverlay: document.getElementById('bestiary-overlay'),
  bestiaryTitle: document.getElementById('bestiary-title'),
  bestiaryContent: document.getElementById('bestiary-content'),
  bucketTransferOverlay: document.getElementById('bucket-transfer-overlay'),
  bucketTransferList: document.getElementById('bucket-transfer-list'),
  bucketTransferClose: document.getElementById('bucket-transfer-close'),
  bookOverlay: document.getElementById('book-overlay'),
  bookModalHeader: document.getElementById('book-modal-header'),
  bookTitleInput: document.getElementById('book-title-input'),
  bookPageInput: document.getElementById('book-page-input'),
  bookPageLabel: document.getElementById('book-page-label'),
  bookPrevBtn: document.getElementById('book-prev-btn'),
  bookNextBtn: document.getElementById('book-next-btn'),
  bookSaveBtn: document.getElementById('book-save-btn'),
  bookSignBtn: document.getElementById('book-sign-btn'),
  bookClose: document.getElementById('book-close'),
  toastContainer: document.getElementById('toast-container'),
  gamepadCursorEl: document.getElementById('gamepad-cursor'),
  hudArmor: document.getElementById('hud-armor'),
  invRightPrev: document.getElementById('inv-right-prev'),
  invRightNext: document.getElementById('inv-right-next'),
  invRightModeLabel: document.getElementById('inv-right-mode-label'),
  invCraftPane: document.getElementById('inv-craft-pane'),
  invArmorPane: document.getElementById('inv-armor-pane'),
  settingMobileBtn: document.getElementById('setting-mobile-btn'),
  mobileControls: document.getElementById('mobile-controls'),
  mobileJoyBase: document.getElementById('mobile-joy-base'),
  mobileJoyKnob: document.getElementById('mobile-joy-knob'),
  invArmorSummary: document.getElementById('inv-armor-summary'),
  armorSlotHelmet: document.getElementById('armor-slot-helmet'),
  armorSlotChestplate: document.getElementById('armor-slot-chestplate'),
  armorSlotLeggings: document.getElementById('armor-slot-leggings'),
  armorSlotOffhand: document.getElementById('armor-slot-offhand'),
  armorPaperdoll: document.getElementById('armor-paperdoll'),
  mapOverlay: document.getElementById('map-overlay'),
  treasureMapCanvas: document.getElementById('treasure-map-canvas'),
  treasureMapHint: document.getElementById('treasure-map-hint'),
  worldmapOverlay: document.getElementById('worldmap-overlay'),
  worldmapCanvas: document.getElementById('worldmap-canvas'),
  worldmapCoords: document.getElementById('worldmap-coords'),
  mapTearFx: document.getElementById('map-tear-fx'),
  wmWpListPanel: document.getElementById('wm-wp-list-panel'),
  wmWpList: document.getElementById('wm-wp-list'),
  wmWpDialog: document.getElementById('wm-wp-dialog'),
  wmWpName: document.getElementById('wm-wp-name'),
  wmWpIcons: document.getElementById('wm-wp-icons'),
  wmWpColors: document.getElementById('wm-wp-colors'),
  wmWpCoordsPreview: document.getElementById('wm-wp-coords-preview')
};

export const state = {
  mode: 'menu',
  paused: false,
  invOpen: false,
  invStation: 'hand',
  invRightView: 'craft',
  uiMemory: {
    hand: { view: 'craft', category: 'all' },
    workbench: { view: 'craft', category: 'all' },
    combiner: { view: 'craft', category: 'all' },
    bestiaryTab: 'creatures'
  },
  dragPayload: null,
  mobileControlsMode: 'auto',
  touchMoveX: 0,
  touchMoveY: 0,
  touchAttackDown: false,
  craftCategory: 'all',
  pickedSlotIndex: null,
  chestPicked: null,
  activeCorpse: null,
  activeFurnace: null,
  activeSmelter: null,
  activePurifier: null,
  activeChest: null,
  bestiaryOpen: false,
  activeMap: null,
  worldMapOpen: false,
  worldMapState: { zoom: 5.5, centerGx: 0, centerGy: 0, dragging: false, lastX: 0, lastY: 0 },
  bestiaryTab: 'creatures',
  showMinimap: true,
  graphicsUltra: true,
  backupReminderEnabled: true,
  autoExportOnMenu: false,
  lastExportAt: 0,
  playTimeSinceExport: 0,
  eyemenUnleashed: false,
  eyemanDeathAnimTimer: 0,
  eyeSwordCooldownEnd: 0,
  activeMine: null,
  overworldBackup: null,
  bucketTransferOpen: false,
  bookModalItemSlot: null,
  bookPageIdx: 0,
  milkGame: null,
  storageQuotaError: null,
  cabinChestFixV01211: true,
  consoleErrors: [],
  tutorialStep: 0,
  tutorialDismissed: false,
  lastTutorialKey: '',
  rebindingAction: null,

  inputMode: 'keyboard',
  gpMoveX: 0,
  gpMoveY: 0,
  gpAimAngle: 0,
  gpAttackDown: false,
  gpLtBuildHeld: false,
  lockedTarget: null,
  lastDragBuildKey: '',
  gpPrevButtons: [],
  gpCursorX: window.innerWidth / 2,
  gpCursorY: window.innerHeight / 2,

  keybinds: null,
  bestiaryNotifsEnabled: true,
  achievementsSortedMode: true,
  selectedBestiaryId: null,
  discoveredSet: new Set(),
  seenMaterials: new Set(),
  unlockedRecipes: new Set(),
  selectedRecipeKey: null,
  unlockedAchievements: new Set(),
  discoverScanTimer: 0,

  currentSurvivalId: null,
  currentSurvivalName: '',
  isCurrentBasePlate: false,

  world: null,
  player: null,
  camera: null,
  dayCount: 1,
  timeOfDay: 0.08,
  isDead: false,
  spawnTimer: 0,
  screenShake: 0,
  emberTimer: 0,
  pathTimer: 0,
  autosaveTimer: 0,
  minimapTimer: 0,
  furnaceUiTimer: 0,
  smelterUiTimer: 0,
  purifierUiTimer: 0,
  canteenUiTimer: 0,
  critAlertTimer: 0,
  lowOxyAlertTimer: 0,
  deathLockTimer: 0,
  furnaceFeedbackTimer: 0,
  smelterFeedbackTimer: 0,
  purifierFeedbackTimer: 0,
  zombieFlowField: null,
  activeRoofKeys: new Set(),
  roofAlpha: 1,
  interiorKeys: new Set(),
  enclosedAlpha: 0,

  buildRotation: 0,
  lastCostPromptKey: ''
};

export const keys = {};
export const mouse = { x: 0, y: 0, down: false, rightDown: false };

export const callbacks = {
  refreshInventoryUI: () => {},
  updateDynamicKeyLabels: () => {},
  updateSettingsUI: () => {},
  togglePause: () => {}
};

export function screenToWorld(sx, sy) {
  const rect = dom.canvas && typeof dom.canvas.getBoundingClientRect === 'function'
    ? dom.canvas.getBoundingClientRect()
    : null;
  const cw = (rect && rect.width > 1) ? rect.width : (dom.canvas && dom.canvas.width > 1 ? dom.canvas.width : (typeof window !== 'undefined' ? window.innerWidth : 800));
  const ch = (rect && rect.height > 1) ? rect.height : (dom.canvas && dom.canvas.height > 1 ? dom.canvas.height : (typeof window !== 'undefined' ? window.innerHeight : 600));
  return {
    x: (sx - cw / 2) / state.camera.zoom + state.camera.x,
    y: (sy - ch / 2) / state.camera.zoom + state.camera.y
  };
}

export function addFloatingText(x, y, text, color = '#fff', small = false) {
  state.world.floatingTexts.push({ x, y, text, color, small, life: small ? 0.75 : 1.0, maxLife: small ? 0.75 : 1.0 });
}

export function addParticles(x, y, color, count = 6, upward = false) {
  for (let i = 0; i < count; i++) {
    const a = upward ? (-Math.PI / 2 + (Math.random() - 0.5) * 0.9) : Math.random() * Math.PI * 2;
    const sp = upward ? (20 + Math.random() * 35) : (40 + Math.random() * 85);
    state.world.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      size: 3 + Math.random() * 4, color,
      life: 0.35 + Math.random() * 0.3, maxLife: 0.65
    });
  }
}

export function addFootprint(x, y, angle, isMob = false) {
  if (state.world.footprints.length > 140) state.world.footprints.shift();
  state.world.footprints.push({ x, y, angle, isMob, life: 4.5, maxLife: 4.5 });
}

export function spawnArrow(owner, x, y, angle, damage, speed = 440) {
  state.world.projectiles.push({
    owner,
    x: x + Math.cos(angle) * 16, y: y + Math.sin(angle) * 16,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    angle, damage, life: 1.35
  });
}

export function showTooltip(itemId, x, y, slotData = null) {
  const item = ITEMS[itemId];
  if (!item) return;
  let statsHtml = '';
  if (item.type === 'tool') {
    const speedTxt = item.cooldown <= 0.18 ? 'Tres rapide' : item.cooldown <= 0.28 ? 'Rapide' : 'Normale';
    const durTxt = item.maxDurability ? ` &bull; Durabilite : ${slotData?.durability ?? item.maxDurability}/${item.maxDurability}` : '';
    statsHtml += `<div class="tt-stat">Puissance : ${item.power} &bull; Vitesse : ${speedTxt}${durTxt}</div>`;
  } else if (item.type === 'armor') {
    const pct = Math.round((item.defense || 0) * 100);
    const dur = slotData?.durability ?? item.maxDurability;
    statsHtml += `<div class="tt-stat">Protection : -${pct}% degats &bull; Durabilite : ${dur}/${item.maxDurability}</div>`;
  } else if (item.type === 'map') {
    statsHtml += `<div class="tt-stat">${slotData?.found ? 'Tresor deja deterre' : 'Clic Droit ou C pour ouvrir la carte'}</div>`;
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
  const durBadge = item.maxDurability ? ` (${slotData?.durability ?? item.maxDurability}/${item.maxDurability})` : '';
  dom.tooltipEl.innerHTML = `<div class="tt-title">${item.name}${durBadge}</div>${statsHtml}${item.info ? `<div class="tt-note">${item.info}</div>` : ''}`;
  dom.tooltipEl.classList.remove('hidden');

  const pad = 14;
  let tx = x + pad; let ty = y + pad;
  const rect = dom.tooltipEl.getBoundingClientRect();
  if (tx + rect.width > window.innerWidth - 10) tx = x - rect.width - pad;
  if (ty + rect.height > window.innerHeight - 10) ty = y - rect.height - pad;
  dom.tooltipEl.style.left = `${tx}px`; dom.tooltipEl.style.top = `${ty}px`;
}

export function hideTooltip() { dom.tooltipEl.classList.add('hidden'); }

export function closeAllModals() {
  state.invOpen = false; state.activeCorpse = null; state.activeFurnace = null; state.activeSmelter = null; state.activePurifier = null; state.activeChest = null; state.bestiaryOpen = false; state.activeMap = null;
  state.pickedSlotIndex = null; state.chestPicked = null;
  hideTooltip();
  dom.invOverlay.classList.add('hidden');
  dom.furnaceOverlay.classList.add('hidden');
  if (dom.smelterOverlay) dom.smelterOverlay.classList.add('hidden');
  dom.purifierOverlay.classList.add('hidden');
  dom.chestOverlay.classList.add('hidden');
  dom.corpseOverlay.classList.add('hidden');
  dom.bestiaryOverlay.classList.add('hidden');
  if (dom.bucketTransferOverlay) dom.bucketTransferOverlay.classList.add('hidden');
  if (dom.bookOverlay) dom.bookOverlay.classList.add('hidden');
  state.bucketTransferOpen = false;
  state.bookModalItemSlot = null;
  state.worldMapOpen = false;
  if (dom.mapOverlay) dom.mapOverlay.classList.add('hidden');
  if (dom.worldmapOverlay) dom.worldmapOverlay.classList.add('hidden');
}

// ==================== CAPTEUR GLOBAL D'ERREURS CONSOLE & RUNTIME ====================
(function installGlobalConsoleErrorMonitor() {
  if (typeof window === 'undefined' || window.__cinderErrorMonitorInstalled) return;
  window.__cinderErrorMonitorInstalled = true;

  const pushError = (source, msg) => {
    const clean = String(msg || 'Erreur inconnue').slice(0, 260);
    state.consoleErrors.push({ source, msg: clean, at: Date.now() });
    if (state.consoleErrors.length > 30) state.consoleErrors.shift();
    if (typeof callbacks.onConsoleErrorCaptured === 'function') {
      try { callbacks.onConsoleErrorCaptured(); } catch {}
    }
  };

  const origConsoleError = console.error.bind(console);
  console.error = (...args) => {
    origConsoleError(...args);
    const formatted = args.map(a => (a instanceof Error ? `${a.name}: ${a.message}` : String(a))).join(' ');
    pushError('console.error', formatted);
  };

  window.addEventListener('error', e => {
    if (e && e.target && e.target !== window && (e.target.src || e.target.href)) {
      pushError('resource-404', `Ressource introuvable: ${e.target.src || e.target.href}`);
      return;
    }
    const loc = e?.filename ? ` (${e.filename.split('/').pop()}:${e.lineno || 0})` : '';
    pushError('runtime', `${e?.message || 'Script error'}${loc}`);
  }, true);

  window.addEventListener('unhandledrejection', e => {
    const reason = e?.reason;
    const msg = reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason || 'Promise rejected');
    pushError('promise', msg);
  });
})();
