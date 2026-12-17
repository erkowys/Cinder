import { TILE_SIZE, ITEMS } from './data.js';
import {
  ensureChunksAround, makeObject, markObjectGridDirty, createCorpse, getTileAt, getBiomeNameAt, getWaterDepthAt, getWaterSpeedMultiplier,
  isBlocked, isNearWater, findNearestWorkbench, findNearestInteractable, findBedAtPoint,
  hasWallBetween, getConnectedRoofKeys, checkEnclosedIndoors, computeZombieFlowField,
  getFlowDirection, computePathToPoint, findSiegeTarget, findNearestZombieForRaid, spawnMobAroundPlayer
} from './world.js';
import { drawHudIcon, drawDayNightClock, drawLogoEmblem, drawWaypointIcon } from './sprites.js';
import { playSfx, isSoundEnabled, setSoundEnabled } from './audio.js';
import { renderGame, renderMinimap, renderTreasureMap, renderWorldMap } from './render.js';
import {
  BASE_ZOOM, INDOOR_ZOOM, INDOOR_NIGHT_ZOOM, ANIMAL_VISION_RANGE, CONTINUOUS_BUILD_TYPES,
  dom, state, keys, mouse, callbacks,
  screenToWorld, addFloatingText, addParticles, addFootprint, spawnArrow, hideTooltip, closeAllModals
} from './state.js';
import { showGameToast } from './toasts.js';
import {
  loadGlobalCodexMeta, saveBestiarySettings, unlockAchievement,
  renderAchievementsInto, closeBestiaryModal, renderBestiaryUI
} from './codex.js';
import {
  getPresetKeybinds, loadKeybinds, saveKeybinds, kbLabel, isArrowBoundElsewhere,
  renderControlsModal, openControlsModal, closeControlsModal
} from './keybinds.js';
import {
  readSurvivalsIndex, readSingleSurvivalRecord, launchSurvivalRecord, saveCurrentSurvival, renderSurvivalsModal, createAndLaunchNewSurvival, hydrateSurvivalsDatabase,
  handleImportFile, updatePauseExportStatus, exportCurrentSurvivalFromGame, exportFullBackup,
  initMenuPreviewWorld, returnToMenu, resetCurrentSurvival, respawnInWorld
} from './saves.js';
import { sortBackpack, applyPlayerDamage, updateArmorHud, getArmorDefense , addExistingSlotObject } from './inventory.js';
import { refreshInventoryUI, closeInventory, toggleSmartInventory } from './crafting.js';
import { updateTutorialUI, updateDynamicKeyLabels } from './tutorial.js';
import {
  closeFurnaceModal, tickAllFurnaces, closeSmelterModal, tickAllSmelters, closePurifierModal, tickAllPurifiers, tickPurifyingCanteens,
  sortChest, depositDuplicatesToChest, closeChestModal, closeCorpseModal, takeAllFromCorpse
} from './stations.js';
import { alertHerd, handleAnimalDeath, handleMobDeath, moveMobSmart, moveAnimalFlee, tickEntityRethink } from './ai.js';
import {
  findHammerActionAtPoint, findStructureHpAtPoint, renderCostPrompt, hideCostPrompt,
  performAttack, getBuildPreview, useSelectedItem
} from './combat.js';
import { findNearestOpenHole } from './holes.js';
import { closeTreasureMapModal, closeWorldMapModal } from './treasure.js';
import { renderChangelog } from './changelog.js';
import { runCepaDiagnostics, renderCepaDiagnosticsInto, getCepaReportText, broadcastLiveGameTick } from './cepa.js';
import { initClaudeMenuScene } from './menu_scene.js';
import { pollGamepad, bindInputEvents } from './input.js';

function resize() {
  dom.canvas.width = window.innerWidth;
  dom.canvas.height = window.innerHeight;
  if (dom.worldmapCanvas && state.worldMapOpen) {
    dom.worldmapCanvas.width = window.innerWidth;
    dom.worldmapCanvas.height = window.innerHeight;
  }
}
window.addEventListener('resize', resize);
resize();

document.querySelectorAll('.vital-icon').forEach(el => {
  drawHudIcon(el, el.dataset.icon);
});

function togglePause() {
  if (state.mode !== 'playing' || state.isDead) return;
  if (!dom.controlsModal.classList.contains('hidden')) { closeControlsModal(); return; }
  if (state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.activeMap || state.worldMapOpen) { closeAllModals(); refreshInventoryUI(); return; }
  state.paused = !state.paused;
  mouse.down = false; hideTooltip();
  if (state.paused) {
    saveCurrentSurvival();
    updatePauseExportStatus();
    dom.pauseOverlay.classList.remove('hidden');
  } else {
    dom.pauseOverlay.classList.add('hidden');
  }
}

function updateSettingsUI() {
  const sOn = isSoundEnabled();
  dom.settingSoundBtn.textContent = sOn ? 'ACTIVE' : 'COUPE';
  dom.pauseSoundBtn.textContent = sOn ? 'SON : ACTIVE' : 'SON : COUPE';
  dom.settingMinimapBtn.textContent = state.showMinimap ? 'ACTIVE' : 'MASQUE';
  dom.minimapWrap.classList.toggle('hidden', !state.showMinimap);
  dom.settingGraphicsBtn.textContent = state.graphicsUltra ? 'ULTRA' : 'CLASSIQUE';
  dom.pauseGraphicsBtn.textContent = state.graphicsUltra ? 'GRAPHISMES : ULTRA' : 'GRAPHISMES : CLASSIQUE';
  if (dom.settingBackupRemindBtn) dom.settingBackupRemindBtn.textContent = state.backupReminderEnabled ? 'ACTIVE' : 'COUPE';
  if (dom.settingAutoExportBtn) {
    dom.settingAutoExportBtn.textContent = state.autoExportOnMenu ? 'ACTIVE' : 'COUPE';
    dom.settingAutoExportBtn.classList.toggle('secondary', !state.autoExportOnMenu);
  }
  if (dom.settingMobileBtn) {
    dom.settingMobileBtn.textContent = state.mobileControlsMode === 'on' ? 'TOUJOURS' : state.mobileControlsMode === 'off' ? 'DESACTIVE' : 'AUTO';
  }
  updateMobileControlsVisibility();
}

const HAS_TOUCH_DEVICE = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0)
  || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '')
  || (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(hover: hover)').matches);
if (HAS_TOUCH_DEVICE) state.inputMode = 'touch';

let touchModuleRequested = false;
function ensureTouchModuleLoaded() {
  if (touchModuleRequested) return;
  if (!HAS_TOUCH_DEVICE && state.mobileControlsMode !== 'on') return;
  touchModuleRequested = true;
  import('./touch.js').then(m => m.initTouchControls()).catch(() => {});
}

function updateMobileControlsVisibility() {
  ensureTouchModuleLoaded();
  if (!dom.mobileControls) return;
  const enabled = state.mobileControlsMode === 'on' || (state.mobileControlsMode === 'auto' && state.inputMode === 'touch');
  const uiBusy = state.mode !== 'playing' || state.paused || state.isDead || state.invOpen || Boolean(state.activeFurnace) || Boolean(state.activeSmelter) || Boolean(state.activePurifier) || Boolean(state.activeChest) || Boolean(state.activeCorpse) || state.bestiaryOpen;
  dom.mobileControls.classList.toggle('hidden', !enabled || uiBusy);
}

// Enregistrer les callbacks partages pour eviter tout import circulaire
callbacks.refreshInventoryUI = refreshInventoryUI;
callbacks.updateDynamicKeyLabels = updateDynamicKeyLabels;
callbacks.updateSettingsUI = updateSettingsUI;
callbacks.togglePause = togglePause;
callbacks.onConsoleErrorCaptured = () => {
  if (dom.settingsTestsList) renderCepaDiagnosticsInto(dom.settingsTestsList, document.getElementById('setting-cepa-summary'));
  broadcastLiveGameTick(true);
};
let lastCepaBroadcastAt = 0;

function update(dt, now) {
  if (state.mode === 'menu') {
    state.camera.zoom = 1.25;
    state.camera.x = state.world.spawnX + Math.cos(now * 0.00025) * 200;
    state.camera.y = state.world.spawnY + Math.sin(now * 0.0002) * 150;
    drawLogoEmblem(dom.logoCanvas, now);
    return;
  }

  if (state.isDead || state.paused) return;

  ensureChunksAround(state.world, state.player.x, state.player.y, 1);
  tickAllFurnaces(dt);
  tickAllSmelters(dt);

  if (Array.isArray(state.world.droppedItems) && state.world.droppedItems.length > 0) {
    for (let di = state.world.droppedItems.length - 1; di >= 0; di--) {
      const d = state.world.droppedItems[di];
      d.life -= dt;
      if (d.pickupDelay > 0) d.pickupDelay -= dt;
      if (d.life <= 0) {
        addParticles(d.x, d.y, '#cbb89d', 5, true);
        state.world.droppedItems.splice(di, 1);
        continue;
      }
      if (!state.isDead && d.pickupDelay <= 0 && Math.hypot(d.x - state.player.x, d.y - state.player.y) < 34) {
        if (addExistingSlotObject(d.item)) {
          playSfx('place');
          state.world.droppedItems.splice(di, 1);
          saveCurrentSurvival();
        }
      }
    }
  }

  if (Array.isArray(state.world.saplings) && state.world.saplings.length > 0) {
    for (let si = state.world.saplings.length - 1; si >= 0; si--) {
      const sp = state.world.saplings[si];
      sp.growTimer -= dt;
      if (sp.growTimer <= 0) {
        const sKey = `${sp.gx},${sp.gy}`;
        const blockedByStruct = Boolean(state.world.floors[sKey]) || state.world.objects.some(o => o.gx === sp.gx && o.gy === sp.gy);
        const playerOnTile = Math.hypot(state.player.x - sp.x, state.player.y - sp.y) < 34;
        if (!blockedByStruct && !playerOnTile) {
          const grown = makeObject(sp.targetType, sp.gx, sp.gy);
          if (grown) {
            state.world.objects.push(grown);
            markObjectGridDirty(state.world);
            addParticles(sp.x, sp.y, '#72e69b', 8, true);
          }
          state.world.saplings.splice(si, 1);
        } else {
          sp.growTimer = 5;
        }
      }
    }
  }
  tickAllPurifiers(dt);
  tickPurifyingCanteens(dt);

  state.autosaveTimer += dt;
  if (state.autosaveTimer >= 10) { state.autosaveTimer = 0; saveCurrentSurvival(); }

  if (state.backupReminderEnabled && !state.isCurrentBasePlate) {
    state.playTimeSinceExport += dt;
    if (state.playTimeSinceExport >= 900) {
      state.playTimeSinceExport = 0;
      showGameToast('Pensez a exporter votre survie', 'Menu Pause -> Exporter (.json)', 'chest', false);
    }
  }

  // Cycle Jour/Nuit de 10 minutes (600 s) : Jour 6m30, Crepuscule 42s, Nuit 2m, Aube 48s
  state.timeOfDay += dt / 600;
  if (state.timeOfDay >= 1) {
    state.timeOfDay -= 1;
    state.dayCount++;
    if (state.dayCount >= 2) unlockAchievement('survive_night');
    if (state.backupReminderEnabled && !state.isCurrentBasePlate && state.dayCount >= 2 && state.dayCount % 2 === 0 && (Date.now() - state.lastExportAt) > 600000) {
      state.playTimeSinceExport = 0;
      showGameToast(`Jour ${state.dayCount} atteint !`, 'Exportez votre survie (.json) depuis Pause', 'chest', false);
    }
  }
  const isNight = state.timeOfDay >= 0.72 && state.timeOfDay < 0.92;
  const phase = state.timeOfDay < 0.65 ? 'Jour' : state.timeOfDay < 0.72 ? 'Crepuscule' : state.timeOfDay < 0.92 ? 'Nuit' : 'Aube';
  dom.dayInfo.textContent = `Jour ${state.dayCount} - ${phase}`;
  drawDayNightClock(dom.clockCanvas, state.timeOfDay);

  updateTutorialUI(false);
  updateMobileControlsVisibility();

  const uiBusy = state.invOpen || Boolean(state.activeFurnace) || Boolean(state.activeSmelter) || Boolean(state.activePurifier) || Boolean(state.activeChest) || Boolean(state.activeCorpse) || state.bestiaryOpen || state.worldMapOpen;

  if (!uiBusy) {
    let dx = state.gpMoveX + state.touchMoveX, dy = state.gpMoveY + state.touchMoveY;
    if (keys[state.keybinds.up.code] || (!isArrowBoundElsewhere('ArrowUp') && keys['ArrowUp'])) dy -= 1;
    if (keys[state.keybinds.down.code] || (!isArrowBoundElsewhere('ArrowDown') && keys['ArrowDown'])) dy += 1;
    if (keys[state.keybinds.left.code] || (!isArrowBoundElsewhere('ArrowLeft') && keys['ArrowLeft'])) dx -= 1;
    if (keys[state.keybinds.right.code] || (!isArrowBoundElsewhere('ArrowRight') && keys['ArrowRight'])) dx += 1;

    if (state.player.holeImmunityTimer > 0) state.player.holeImmunityTimer = Math.max(0, state.player.holeImmunityTimer - dt);
    const pHoleKey = `${Math.floor(state.player.x / TILE_SIZE)},${Math.floor(state.player.y / TILE_SIZE)}`;
    const curHole = state.world.holes?.[pHoleKey];
    if (!state.player.trappedHoleKey && curHole && curHole.open && !(state.player.holeImmunityTimer > 0)) {
      const hx = curHole.gx * TILE_SIZE + TILE_SIZE / 2;
      const hy = curHole.gy * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(state.player.x - hx, state.player.y - hy) < 16) {
        state.player.trappedHoleKey = pHoleKey;
        state.player.escapeProgress = 0;
        state.player.x = hx; state.player.y = hy;
        addFloatingText(hx, hy - 26, 'Tombe dans un trou ! Maintenez une direction pour sortir', '#ffd166', true);
      }
    }
    if (state.player.trappedHoleKey && !state.world.holes?.[state.player.trappedHoleKey]?.open) {
      state.player.trappedHoleKey = null;
      state.player.escapeProgress = 0;
    }

    state.player.isMoving = false;
    if (state.player.trappedHoleKey) {
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy); dx /= len; dy /= len;
        state.player.escapeProgress = (state.player.escapeProgress || 0) + dt;
        if (state.player.escapeProgress >= 1.2) {
          state.player.trappedHoleKey = null;
          state.player.escapeProgress = 0;
          state.player.holeImmunityTimer = 1.6;
          const ex = state.player.x + dx * 32;
          const ey = state.player.y + dy * 32;
          if (!isBlocked(state.world, ex, ey, state.player.radius)) { state.player.x = ex; state.player.y = ey; }
          playSfx('dig');
          addFloatingText(state.player.x, state.player.y - 24, 'Sorti du trou !', '#72e69b', true);
        }
      } else {
        state.player.escapeProgress = Math.max(0, (state.player.escapeProgress || 0) - dt * 0.6);
      }
    } else if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      const oldX = state.player.x; const oldY = state.player.y;
      const waterMul = getWaterSpeedMultiplier(state.world, state.player.x, state.player.y);
      const nx = state.player.x + dx * state.player.speed * waterMul * dt;
      const ny = state.player.y + dy * state.player.speed * waterMul * dt;
      if (!isBlocked(state.world, nx, state.player.y, state.player.radius)) state.player.x = nx;
      if (!isBlocked(state.world, state.player.x, ny, state.player.radius)) state.player.y = ny;

      const movedDist = Math.hypot(state.player.x - oldX, state.player.y - oldY);
      if (movedDist > 0.1) {
        state.player.isMoving = true;
        state.player.walkCycle = (state.player.walkCycle || 0) + dt * 13;
        state.player.stepDist += movedDist;
        const pKey = `${Math.floor(state.player.x / TILE_SIZE)},${Math.floor(state.player.y / TILE_SIZE)}`;
        const pTileNow = getTileAt(state.world, state.player.x, state.player.y);
        if (state.player.stepDist >= 16 && pTileNow === 1 && !state.world.floors[pKey]) {
          state.player.stepDist = 0; state.player.stepSide *= -1;
          const moveAng = Math.atan2(dy, dx);
          addFootprint(state.player.x + Math.cos(moveAng + Math.PI / 2) * 4 * state.player.stepSide, state.player.y + Math.sin(moveAng + Math.PI / 2) * 4 * state.player.stepSide + 6, moveAng, false);
        }
      }
    }

    // Verrouillage Lock-On en mode Toggle (reste actif jusqu'au 2e clic, mort de la cible ou trop loin)
    if (state.lockedTarget) {
      const stillAlive = state.lockedTarget.hp > 0 && (state.world.mobs.includes(state.lockedTarget) || state.world.animals.includes(state.lockedTarget));
      const inRange = stillAlive && Math.hypot(state.lockedTarget.x - state.player.x, state.lockedTarget.y - state.player.y) <= 640;
      if (!inRange) state.lockedTarget = null;
    }

    if (state.lockedTarget) {
      state.player.angle = Math.atan2(state.lockedTarget.y - state.player.y, state.lockedTarget.x - state.player.x);
      if (state.inputMode === 'gamepad') {
        mouse.x = (state.lockedTarget.x - state.camera.x) * state.camera.zoom + dom.canvas.width / 2;
        mouse.y = (state.lockedTarget.y - state.camera.y) * state.camera.zoom + dom.canvas.height / 2;
      }
    } else {
      const wm = screenToWorld(mouse.x, mouse.y);
      state.player.angle = Math.atan2(wm.y - state.player.y, wm.x - state.player.x);
    }

    // QOL : Construction continue en maintenant Clic Droit (PC) ou LT/L2 (Manette) sur murs, sols et toits
    if (mouse.rightDown || state.gpLtBuildHeld) {
      const heldItem = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
      if (heldItem && heldItem.type === 'placeable' && CONTINUOUS_BUILD_TYPES.has(heldItem.placeType)) {
        const pv = getBuildPreview();
        if (pv && pv.valid && pv.key !== state.lastDragBuildKey) {
          state.lastDragBuildKey = pv.key;
          useSelectedItem(false);
        }
      }
    }

    if (mouse.down || state.gpAttackDown || state.touchAttackDown) performAttack();
  } else {
    state.lockedTarget = null;
    mouse.rightDown = false;
  }

  if (state.player.attackCooldown > 0) state.player.attackCooldown -= dt;
  if (state.player.swingTimer > 0) state.player.swingTimer -= dt;
  if (state.player.hurtTimer > 0) state.player.hurtTimer -= dt;
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 2.8);

  // Toit dynamique + Vision piece par piece (isole la salle/maison des que les portes vers l'exterieur sont fermees)
  const pgx = Math.floor(state.player.x / TILE_SIZE);
  const pgy = Math.floor(state.player.y / TILE_SIZE);
  const underRoof = Boolean(state.world.roofs[`${pgx},${pgy}`]);
  let isEnclosedRoom = false;

  if (underRoof) {
    state.activeRoofKeys = getConnectedRoofKeys(state.world, pgx, pgy);
    state.roofAlpha = Math.max(0, state.roofAlpha - dt * 5.5);
    const enc = checkEnclosedIndoors(state.world, pgx, pgy);
    state.interiorKeys = enc.interiorKeys;
    isEnclosedRoom = enc.enclosed;
    if (isEnclosedRoom) state.enclosedAlpha = Math.min(1, state.enclosedAlpha + dt * 5.0);
    else state.enclosedAlpha = Math.max(0, state.enclosedAlpha - dt * 5.5);
  } else {
    state.roofAlpha = Math.min(1, state.roofAlpha + dt * 4.5);
    state.enclosedAlpha = Math.max(0, state.enclosedAlpha - dt * 5.5);
    if (state.roofAlpha >= 0.99) state.activeRoofKeys = new Set();
    if (state.enclosedAlpha <= 0.01) state.interiorKeys = new Set();
  }

  let targetZoom = BASE_ZOOM;
  if (underRoof && state.activeRoofKeys.size > 0) {
    const zoomKeys = (isEnclosedRoom && state.interiorKeys.size > 0) ? state.interiorKeys : state.activeRoofKeys;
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
    const fitW = dom.canvas.width / (roomW + TILE_SIZE * 1.4);
    const fitH = dom.canvas.height / (roomH + TILE_SIZE * 1.4);
    const fitZoom = Math.min(fitW, fitH);
    const dayIndoorZoom = Math.max(INDOOR_ZOOM, Math.min(2.55, fitZoom));
    targetZoom = (isEnclosedRoom && isNight) ? Math.min(2.75, Math.max(INDOOR_NIGHT_ZOOM, dayIndoorZoom * 1.08)) : dayIndoorZoom;
  }
  state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 5.5);

  // Faim, Soif, Vie & Mise a jour des jauges verticales style ARK
  state.player.hunger = Math.max(0, state.player.hunger - dt * 0.14);
  state.player.thirst = Math.max(0, state.player.thirst - dt * 0.20);
  if (state.player.hunger === 0) state.player.hp = Math.max(0, state.player.hp - dt * 3.5);
  if (state.player.thirst === 0) state.player.hp = Math.max(0, state.player.hp - dt * 4.5);

  // Oxygene en eau profonde (15 secondes sous l'eau)
  const playerWaterDepth = getWaterDepthAt(state.world, state.player.x, state.player.y);
  if (playerWaterDepth === 2) {
    state.player.oxygen = Math.max(0, state.player.oxygen - dt);
    if (Math.random() < dt * 3.5) {
      addParticles(state.player.x + (Math.random() - 0.5) * 12, state.player.y - 6, '#9be8ff', 1, true);
    }
    if (state.player.oxygen <= 0) {
      state.player.hp = Math.max(0, state.player.hp - dt * 8.0);
    }
  } else {
    state.player.oxygen = Math.min(state.player.maxOxygen, state.player.oxygen + dt * 5.0);
  }

  const hpPct = (state.player.hp / state.player.maxHp) * 100;
  const hunPct = (state.player.hunger / state.player.maxHunger) * 100;
  const thiPct = (state.player.thirst / state.player.maxThirst) * 100;
  const oxyPct = (state.player.oxygen / state.player.maxOxygen) * 100;

  dom.hpBar.style.height = `${hpPct}%`;
  dom.hungerBar.style.height = `${hunPct}%`;
  dom.thirstBar.style.height = `${thiPct}%`;
  dom.hpValEl.textContent = Math.ceil(state.player.hp);
  dom.hungerValEl.textContent = Math.ceil(state.player.hunger);
  dom.thirstValEl.textContent = Math.ceil(state.player.thirst);

  if (dom.oxygenBar && dom.statOxygen) {
    const showOxygen = playerWaterDepth > 0 || state.player.oxygen < state.player.maxOxygen - 0.05;
    dom.statOxygen.classList.toggle('hidden', !showOxygen);
    dom.oxygenBar.style.width = `${oxyPct}%`;
    dom.statOxygen.classList.toggle('submerged', playerWaterDepth === 2);
    dom.statOxygen.classList.toggle('critical', state.player.oxygen <= 4);
  }

  dom.statHp.classList.toggle('critical', state.player.hp <= 25);
  dom.statHunger.classList.toggle('critical', state.player.hunger <= 20);
  dom.statThirst.classList.toggle('critical', state.player.thirst <= 20);
  dom.lowHpVignette.classList.toggle('hidden', state.player.hp > 25 && state.player.oxygen > 3);

  // QOL #4 : Sons d'alerte critique discrets
  if (state.player.hp > 0 && (state.player.hp <= 25 || state.player.hunger <= 15 || state.player.thirst <= 15)) {
    state.critAlertTimer -= dt;
    if (state.critAlertTimer <= 0) {
      playSfx('heartbeat');
      state.critAlertTimer = state.player.hp <= 20 ? 1.25 : 1.85;
    }
  } else {
    state.critAlertTimer = 0.2;
  }

  if (playerWaterDepth === 2 && state.player.oxygen <= 4.5 && state.player.hp > 0) {
    state.lowOxyAlertTimer -= dt;
    if (state.lowOxyAlertTimer <= 0) {
      playSfx('lowOxygen');
      state.lowOxyAlertTimer = 1.1;
    }
  } else {
    state.lowOxyAlertTimer = 0.15;
  }

  // Prompt contextuel
  if (!uiBusy) {
    const wm = screenToWorld(mouse.x, mouse.y);
    const heldItem = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
    const hoverBed = (!heldItem || heldItem.type !== 'placeable') ? findBedAtPoint(state.world, wm.x, wm.y, state.player.x, state.player.y) : null;
    const nearBench = findNearestWorkbench(state.world, state.player.x, state.player.y, 86);
    const near = findNearestInteractable(state.world, state.player.x, state.player.y, 74);
    const nearWater = isNearWater(state.world, state.player.x, state.player.y);

    const isHammerHeld = Boolean(heldItem && heldItem.toolType === 'hammer');
    const hoverHammer = isHammerHeld ? findHammerActionAtPoint(wm.x, wm.y, 145) : null;
    const hoverStructHp = isHammerHeld ? (hoverHammer ? { hp: Math.ceil(hoverHammer.target.hp), maxHp: Math.ceil(hoverHammer.target.maxHp) } : findStructureHpAtPoint(wm.x, wm.y, 145)) : null;
    if (hoverHammer || hoverStructHp) {
      dom.contextPrompt.classList.add('hidden');
      renderCostPrompt(hoverHammer ? hoverHammer.costs : [], hoverStructHp);
    } else {
      hideCostPrompt();
      const isGp = state.inputMode === 'gamepad';
      const kInt = isGp ? 'A / Croix' : kbLabel('interact');
      const kInv = isGp ? 'X / Carre' : kbLabel('inventory');
      const kUse = isGp ? 'LT / L2' : 'Clic Droit';
      if (hoverBed) { dom.contextPrompt.textContent = `${kUse} : Definir le point de spawn sur ce lit`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'corpse') { dom.contextPrompt.textContent = `${kInt} : Fouiller le cadavre`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'chest') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Coffre`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'bestiary') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Bestiaire`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'furnace') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Four`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'smelter') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Fourneau`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'water_purifier') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Purificateur d Eau`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'combiner') { dom.contextPrompt.textContent = `${kInt} : Ouvrir le Combineur`; dom.contextPrompt.classList.remove('hidden'); }
      else if (near && near.kind === 'door') { dom.contextPrompt.textContent = near.ref.open ? `${kInt} : Fermer la porte` : `${kInt} : Ouvrir la porte`; dom.contextPrompt.classList.remove('hidden'); }
      else if (nearBench) { dom.contextPrompt.textContent = `${kInv} : Ouvrir l Etabli`; dom.contextPrompt.classList.remove('hidden'); }
      else {
        const nearHole = findNearestOpenHole(state.player.x, state.player.y, 72);
        if (nearHole) {
          dom.contextPrompt.textContent = nearHole.item ? `${kInt} : Recuperer l objet cache` : (heldItem ? `${kInt} : Cacher l objet dans le trou` : 'Trou ouvert (Pelle + Clic Droit : reboucher)');
          dom.contextPrompt.classList.remove('hidden');
        } else if (nearWater) {
          const canFill = heldItem && (heldItem.type === 'canteen_empty' || heldItem.type === 'purifying_canteen' || heldItem.fillItem);
          dom.contextPrompt.textContent = canFill ? `${kInt} / ${kUse} : Puiser de l eau salee` : 'Gourde requise pour puiser l eau';
          dom.contextPrompt.classList.remove('hidden');
        } else { dom.contextPrompt.classList.add('hidden'); }
      }
    }
  } else {
    dom.contextPrompt.classList.add('hidden');
    hideCostPrompt();
  }

  // Mort du joueur
  if (state.player.hp <= 0) {
    state.isDead = true;
    state.deathLockTimer = 1.05;
    mouse.down = false; mouse.rightDown = false; state.gpAttackDown = false;
    closeAllModals();
    const armorPieces = state.player.armor ? Object.values(state.player.armor).filter(Boolean) : [];
    const allLoot = [...state.player.slots.filter(Boolean), ...armorPieces];
    const hasLoot = allLoot.length > 0;
    if (hasLoot) {
      state.world.corpses.push(createCorpse(state.player.x, state.player.y, allLoot));
      state.player.slots = Array(24).fill(null);
      state.player.armor = { helmet: null, chestplate: null, leggings: null };
    }
    refreshInventoryUI();
    playSfx('hurt');
    dom.gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${state.dayCount}. ${hasLoot ? 'Votre equipement repose sur votre cadavre.' : ''}`;
    if (dom.gameoverActionsCol) dom.gameoverActionsCol.classList.add('death-locked');
    dom.gameoverScreen.classList.remove('hidden');
    saveCurrentSurvival();
    return;
  }

  // Braises
  state.emberTimer -= dt;
  for (const obj of state.world.objects) {
    if (obj.shakeTimer > 0) obj.shakeTimer = Math.max(0, obj.shakeTimer - dt);
    if (obj.emergeTimer > 0) obj.emergeTimer = Math.max(0, obj.emergeTimer - dt);
    if ((obj.type === 'campfire' || ((obj.type === 'furnace' || obj.type === 'smelter') && (obj.burnRemaining || 0) > 0)) && Math.random() < dt * 2.6) {
      state.world.particles.push({
        x: obj.x + (Math.random() - 0.5) * 8,
        y: obj.y - 16,
        vx: (Math.random() - 0.5) * 10 + 6,
        vy: -20 - Math.random() * 14,
        life: 0.9 + Math.random() * 0.5,
        maxLife: 1.4,
        color: obj.type === 'smelter' ? '#525961' : '#8a8580',
        size: 6 + Math.random() * 4,
        smoke: true
      });
    }
    if ((obj.type === 'campfire' || obj.type === 'bone_torch' || (obj.type === 'furnace' && (obj.burnRemaining || 0) > 0)) && state.emberTimer <= 0 && Math.random() < 0.45) {
      const oy = obj.type === 'bone_torch' ? obj.y - 22 : obj.y - 4;
      addParticles(obj.x + (Math.random() - 0.5) * 8, oy, Math.random() < 0.5 ? '#ff9f43' : '#ffd166', 1, true);
      if (state.graphicsUltra && (obj.type === 'campfire' || obj.type === 'furnace') && Math.random() < 0.55) {
        state.world.particles.push({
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
  if (state.emberTimer <= 0) state.emberTimer = 0.16;

  // ==================== PROJECTILES ====================
  for (let i = state.world.projectiles.length - 1; i >= 0; i--) {
    const p = state.world.projectiles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    let hit = false;
    for (const obj of state.world.objects) {
      if (!obj.solid) continue;
      if (Math.hypot(p.x - obj.x, p.y - obj.y) < obj.radius + 4) { addParticles(p.x, p.y, '#c49a6c', 4); hit = true; break; }
    }
    if (!hit && p.owner === 'player') {
      for (let mIdx = state.world.mobs.length - 1; mIdx >= 0; mIdx--) {
        const mob = state.world.mobs[mIdx];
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
        for (let aIdx = state.world.animals.length - 1; aIdx >= 0; aIdx--) {
          const animal = state.world.animals[aIdx];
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
      if (Math.hypot(p.x - state.player.x, p.y - state.player.y) < state.player.radius + 5) {
        const dealt = applyPlayerDamage(p.damage);
        state.player.hurtTimer = 0.22; state.screenShake = Math.max(state.screenShake, 0.45);
        playSfx('hurt'); addParticles(state.player.x, state.player.y, '#e74c3c', 6);
        addFloatingText(state.player.x, state.player.y - 22, `-${dealt}`, '#ff7675');
        hit = true;
      }
    }
    if (hit || p.life <= 0) state.world.projectiles.splice(i, 1);
  }

  // ==================== IA ANIMAUX (TROUPEAUX SOUDES + FUITE REALISTE) ====================
  const herdStats = new Map();
  for (const a of state.world.animals) {
    if (Math.hypot(a.x - state.player.x, a.y - state.player.y) > 1400) continue;
    let h = herdStats.get(a.herdId);
    if (!h) { h = { sumX: 0, sumY: 0, count: 0, leaderAngle: a.wanderAngle, members: [] }; herdStats.set(a.herdId, h); }
    h.sumX += a.x; h.sumY += a.y; h.count++; h.members.push(a);
  }

  const animalWakeDist = Math.max(dom.canvas.width, dom.canvas.height) / Math.max(0.8, state.camera.zoom) * 0.65 + 240;
  for (let aIdx = state.world.animals.length - 1; aIdx >= 0; aIdx--) {
    const a = state.world.animals[aIdx];
    const distToPlayer = Math.hypot(a.x - state.player.x, a.y - state.player.y);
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
    if (a.holeImmunityTimer > 0) a.holeImmunityTimer -= dt;
    if (a.trappedTimer > 0) {
      a.trappedTimer -= dt;
      if (a.trappedTimer <= 0) a.holeImmunityTimer = 2.5;
      continue;
    }
    const aHole = state.world.holes?.[`${Math.floor(a.x / TILE_SIZE)},${Math.floor(a.y / TILE_SIZE)}`];
    if (aHole && aHole.open && !(a.holeImmunityTimer > 0)) {
      const hx = aHole.gx * TILE_SIZE + TILE_SIZE / 2;
      const hy = aHole.gy * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(a.x - hx, a.y - hy) < 16) {
        a.x = hx; a.y = hy; a.trappedTimer = 10.0;
        addParticles(hx, hy, '#6e4a26', 6);
        continue;
      }
    }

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
      const playerOutOfSight = distToPlayer > ANIMAL_VISION_RANGE || hasWallBetween(state.world, a.x, a.y, state.player.x, state.player.y);
      if (playerOutOfSight) {
        a.state = 'wander';
        a.wanderTimer = 1.8 + Math.random() * 2.2;
      } else {
        // Direction de fuite coherente loin du joueur (partagee par le troupeau + contournement propre)
        const baseAwayX = (herd && herd.count > 1) ? (centerX - state.player.x) : (a.x - state.player.x);
        const baseAwayY = (herd && herd.count > 1) ? (centerY - state.player.y) : (a.y - state.player.y);
        const selfAwayAng = Math.atan2(a.y - state.player.y, a.x - state.player.x);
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
        const fleeWp = tickEntityRethink(a, dt, 'flee', state.player.x, state.player.y, true);
        const desiredAng = fleeWp ? Math.atan2(fleeWp.y - a.y, fleeWp.x - a.x) : Math.atan2(vy, vx);
        moveAnimalFlee(a, desiredAng, a.fleeSpeed * getWaterSpeedMultiplier(state.world, a.x, a.y) * dt);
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

      const wanderWp = tickEntityRethink(a, dt, 'flee', a.x - Math.cos(a.wanderAngle) * 120, a.y - Math.sin(a.wanderAngle) * 120, false);
      const moveAng = wanderWp ? Math.atan2(wanderWp.y - a.y, wanderWp.x - a.x) : Math.atan2(vy, vx);
      const speedMul = (herd && herd.count > 1 && distToHerd > maxSpread * 1.4) ? 1.55 : 1.0;
      const step = a.wanderSpeed * speedMul * getWaterSpeedMultiplier(state.world, a.x, a.y) * dt;
      const nx = a.x + Math.cos(moveAng) * step;
      const ny = a.y + Math.sin(moveAng) * step;
      if (!isBlocked(state.world, nx, ny, a.radius, false)) {
        a.x = nx; a.y = ny; a.angle = moveAng;
      } else {
        a.wanderAngle += Math.PI * 0.65;
        a.wanderTimer = 1.1;
      }
    }
  }

  // ==================== SPAWN & IA MONSTRES (PATHFINDING AMELIORE) ====================
  if (isNight) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.world.mobs.length < 14) {
      const spawned = spawnMobAroundPlayer(state.world, state.player);
      if (spawned) {
        addParticles(spawned.x, spawned.y + 6, '#5c3c20', 10, true);
        if (Math.hypot(spawned.x - state.player.x, spawned.y - state.player.y) < 380) playSfx('emerge');
      }
      state.spawnTimer = 3.2;
    }
  } else {
    for (let i = state.world.mobs.length - 1; i >= 0; i--) {
      state.world.mobs[i].hp -= dt * 25;
      if (state.world.mobs[i].hp <= 0) state.world.mobs.splice(i, 1);
    }
  }

  const anyChasing = state.world.mobs.some(m => m.aiState === 'chase' && m.spawnTimer <= 0);
  if (anyChasing) {
    state.pathTimer -= dt;
    if (state.pathTimer <= 0 || !state.zombieFlowField) {
      state.zombieFlowField = computeZombieFlowField(state.world, state.player.x, state.player.y, 24);
      state.pathTimer = 0.30;
    }
  }

  const VISION_RANGE = 265;
  const LOSE_RANGE = 430;

  for (let mIdx = state.world.mobs.length - 1; mIdx >= 0; mIdx--) {
    const mob = state.world.mobs[mIdx];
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
    if (mob.holeImmunityTimer > 0) mob.holeImmunityTimer -= dt;
    if (mob.trappedTimer > 0) {
      mob.trappedTimer -= dt;
      if (mob.trappedTimer <= 0) mob.holeImmunityTimer = 2.5;
      continue;
    }
    const mHole = state.world.holes?.[`${Math.floor(mob.x / TILE_SIZE)},${Math.floor(mob.y / TILE_SIZE)}`];
    if (mHole && mHole.open && !(mob.holeImmunityTimer > 0)) {
      const hx = mHole.gx * TILE_SIZE + TILE_SIZE / 2;
      const hy = mHole.gy * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(mob.x - hx, mob.y - hy) < 16) {
        mob.x = hx; mob.y = hy; mob.trappedTimer = 10.0;
        addParticles(hx, hy, '#6e4a26', 6);
        continue;
      }
    }

    const oldMx = mob.x; const oldMy = mob.y;
    const distToPlayer = Math.hypot(state.player.x - mob.x, state.player.y - mob.y);
    if (distToPlayer > 1150) { state.world.mobs.splice(mIdx, 1); continue; }
    const wallBlocksSight = hasWallBetween(state.world, mob.x, mob.y, state.player.x, state.player.y);

    if (mob.aiState !== 'chase') {
      if (distToPlayer < VISION_RANGE && !wallBlocksSight) { mob.aiState = 'chase'; mob.loseAggroTimer = 0; }
    } else if (!mob.raidCommitted) {
      if (distToPlayer > LOSE_RANGE) {
        mob.loseAggroTimer = (mob.loseAggroTimer || 0) + dt;
        if (mob.loseAggroTimer > 4.5) { mob.aiState = 'wander'; mob.loseAggroTimer = 0; mob.raidTargetId = null; }
      } else { mob.loseAggroTimer = 0; }
    }

    const mobTryingMove = mob.aiState === 'chase' || mob.aiState === 'recruit';
    const mobWp = tickEntityRethink(mob, dt, 'chase', state.player.x, state.player.y, mobTryingMove);
    if (mobWp) {
      const wpAng = Math.atan2(mobWp.y - mob.y, mobWp.x - mob.x);
      moveMobSmart(mob, wpAng, mob.speed * dt);
      mob.angle = wpAng;
      continue;
    }

    if (mob.aiState !== 'chase') {
      mob.wanderTimer = (mob.wanderTimer || 0) - dt;
      if (mob.wanderTimer <= 0) { mob.wanderAngle = Math.random() * Math.PI * 2; mob.wanderTimer = 1.8 + Math.random() * 3.0; }
      const step = (mob.wanderSpeed || 40) * getWaterSpeedMultiplier(state.world, mob.x, mob.y) * dt;
      const nx = mob.x + Math.cos(mob.wanderAngle) * step;
      const ny = mob.y + Math.sin(mob.wanderAngle) * step;
      if (!isBlocked(state.world, nx, ny, mob.radius, false)) { mob.x = nx; mob.y = ny; mob.angle = mob.wanderAngle; }
      else { mob.wanderAngle += Math.PI * 0.6 + (Math.random() - 0.5) * 0.8; mob.wanderTimer = 1.2; }
    } else if (mob.mobType === 'skeleton') {
      const flow = getFlowDirection(state.world, state.zombieFlowField, mob.x, mob.y, state.player.x, state.player.y);
      const angToPlayer = Math.atan2(state.player.y - mob.y, state.player.x - mob.x);

      // Si le squelette est deja engage dans un raid vers un zombie, il TERMINE sa course meme si la porte s'ouvre !
      if (!mob.raidCommitted && !flow.reachable && wallBlocksSight) {
        const ally = findNearestZombieForRaid(state.world, mob.x, mob.y, 560);
        if (ally && ally.aiState !== 'chase') {
          mob.raidTargetId = ally.id;
          mob.raidCommitted = true;
          mob.raidPath = null;
          mob.raidPathTimer = 0;
        }
      }

      if (mob.raidCommitted) {
        const ally = state.world.mobs.find(m => m.id === mob.raidTargetId && m.mobType === 'zombie');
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
            if (state.enclosedAlpha < 0.72) {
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
              mob.raidPath = computePathToPoint(state.world, mob.x, mob.y, ally.x, ally.y, 22);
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
        const targetStruct = findSiegeTarget(state.world, mob.x, mob.y, state.player.x, state.player.y);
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
        mob.angle = Math.atan2(state.player.y - mob.y, state.player.x - mob.x);
        if (mob.attackCooldown <= 0) {
          const dealt = applyPlayerDamage(12);
          state.player.hurtTimer = 0.22; state.screenShake = Math.max(state.screenShake, 0.55);
          mob.attackCooldown = 1.0; playSfx('hurt');
          addFloatingText(state.player.x, state.player.y - 20, `-${dealt}`, '#ff7675');
        }
      } else {
        const flow = getFlowDirection(state.world, state.zombieFlowField, mob.x, mob.y, state.player.x, state.player.y);
        if (flow.reachable) { mob.angle = flow.angle; moveMobSmart(mob, flow.angle, mob.speed * dt); }
        else {
          const targetStruct = findSiegeTarget(state.world, mob.x, mob.y, state.player.x, state.player.y);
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
                  const idx = state.world.objects.indexOf(targetStruct);
                  if (idx !== -1) state.world.objects.splice(idx, 1);
                  addParticles(targetStruct.x, targetStruct.y, pCol, 14);
                  state.zombieFlowField = null;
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
      if (mob.stepDist >= 20 && getTileAt(state.world, mob.x, mob.y) === 1 && !state.world.floors[mKey]) {
        mob.stepDist = 0; addFootprint(mob.x, mob.y + 6, mob.angle, true);
      }
    }
  }

  for (let i = state.world.footprints.length - 1; i >= 0; i--) { state.world.footprints[i].life -= dt; if (state.world.footprints[i].life <= 0) state.world.footprints.splice(i, 1); }
  for (let i = state.world.slashes.length - 1; i >= 0; i--) { state.world.slashes[i].life -= dt; if (state.world.slashes[i].life <= 0) state.world.slashes.splice(i, 1); }
  for (let i = state.world.particles.length - 1; i >= 0; i--) {
    const p = state.world.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0) state.world.particles.splice(i, 1);
  }
  for (let i = state.world.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.world.floatingTexts[i]; ft.y -= 26 * dt; ft.life -= dt;
    if (ft.life <= 0) state.world.floatingTexts.splice(i, 1);
  }

  let camTargetX = state.player.x;
  let camTargetY = state.player.y;
  if (state.lockedTarget && (state.world.mobs.includes(state.lockedTarget) || state.world.animals.includes(state.lockedTarget))) {
    camTargetX = state.player.x + (state.lockedTarget.x - state.player.x) * 0.30;
    camTargetY = state.player.y + (state.lockedTarget.y - state.player.y) * 0.30;
  } else {
    state.lockedTarget = null;
  }
  state.camera.x += (camTargetX - state.camera.x) * Math.min(1, dt * 8.5);
  state.camera.y += (camTargetY - state.camera.y) * Math.min(1, dt * 8.5);

  // Bestiaire v0.11 : les ressources se decouvrent uniquement en les cassant et les creatures en les tuant.

  if (state.showMinimap) {
    state.minimapTimer -= dt;
    if (state.minimapTimer <= 0) {
      renderMinimap(dom.minimapCanvas, state.world, state.player);
      const biomeLabel = getBiomeNameAt(state.world, state.player.x, state.player.y);
      dom.minimapBiome.textContent = biomeLabel;
      if (dom.minimapCoords) {
        const px = Math.floor(state.player.x / TILE_SIZE);
        const py = Math.floor(state.player.y / TILE_SIZE);
        dom.minimapCoords.textContent = `X: ${px}  Y: ${py}`;
      }
      state.minimapTimer = 0.1;
    }
  }
}

// ==================== BRANCHEMENT DES BOUTONS UI ====================
bindInputEvents();

document.querySelectorAll('.craft-tab').forEach(btn => {
  btn.onclick = () => {
    state.craftCategory = btn.dataset.cat;
    if (state.uiMemory && state.uiMemory[state.invStation]) {
      state.uiMemory[state.invStation].category = state.craftCategory;
      saveCurrentSurvival();
    }
    document.querySelectorAll('.craft-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    refreshInventoryUI();
  };
});

document.getElementById('btn-survivals').onclick = () => { renderSurvivalsModal(); dom.survivalsModal.classList.remove('hidden'); };
document.getElementById('btn-achievements').onclick = () => { renderAchievementsInto(dom.achModalList, dom.achModalTitle, dom.achModalBar); dom.achievementsModal.classList.remove('hidden'); };
document.getElementById('bestiary-close').onclick = closeBestiaryModal;
document.querySelectorAll('[data-btab]').forEach(btn => {
  btn.onclick = () => {
    state.bestiaryTab = btn.dataset.btab;
    if (state.uiMemory) { state.uiMemory.bestiaryTab = state.bestiaryTab; saveCurrentSurvival(); }
    renderBestiaryUI();
  };
});
document.getElementById('btn-create-survival').onclick = createAndLaunchNewSurvival;
document.getElementById('btn-export-all').onclick = exportFullBackup;
document.getElementById('btn-import-survival').onclick = () => dom.importFileInput.click();
dom.importFileInput.onchange = e => { handleImportFile(e.target.files?.[0]); dom.importFileInput.value = ''; };

document.getElementById('btn-settings').onclick = () => { updateSettingsUI(); dom.settingsModal.classList.remove('hidden'); };
document.getElementById('btn-changelog').onclick = () => dom.changelogModal.classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

dom.settingSoundBtn.onclick = () => { setSoundEnabled(!isSoundEnabled()); updateSettingsUI(); };
dom.settingMinimapBtn.onclick = () => { state.showMinimap = !state.showMinimap; updateSettingsUI(); };
dom.settingGraphicsBtn.onclick = () => { state.graphicsUltra = !state.graphicsUltra; saveBestiarySettings(); updateSettingsUI(); };
document.getElementById('setting-controls-btn').onclick = openControlsModal;
dom.settingBackupRemindBtn.onclick = () => { state.backupReminderEnabled = !state.backupReminderEnabled; saveBestiarySettings(); updateSettingsUI(); };
dom.settingAutoExportBtn.onclick = () => { state.autoExportOnMenu = !state.autoExportOnMenu; saveBestiarySettings(); updateSettingsUI(); };

document.getElementById('preset-azerty-btn').onclick = () => {
  state.keybinds = getPresetKeybinds('azerty'); state.rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('craft');
};
document.getElementById('preset-qwerty-btn').onclick = () => {
  state.keybinds = getPresetKeybinds('qwerty'); state.rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('craft');
};
document.getElementById('preset-reset-btn').onclick = () => {
  state.keybinds = getPresetKeybinds('azerty'); state.rebindingAction = null;
  saveKeybinds(); renderControlsModal(); updateDynamicKeyLabels(); playSfx('place');
};

document.getElementById('tut-skip-btn').onclick = () => {
  state.tutorialDismissed = true;
  dom.tutorialBox.classList.add('hidden');
  saveCurrentSurvival();
};

document.getElementById('inv-toggle').onclick = toggleSmartInventory;
document.getElementById('inv-close').onclick = closeInventory;
document.getElementById('sort-bag-btn').onclick = sortBackpack;

const toggleInvRightView = () => {
  state.invRightView = state.invRightView === 'craft' ? 'armor' : 'craft';
  if (state.uiMemory && state.uiMemory[state.invStation]) {
    state.uiMemory[state.invStation].view = state.invRightView;
    saveCurrentSurvival();
  }
  playSfx('place');
  refreshInventoryUI();
};
if (dom.invRightPrev) dom.invRightPrev.onclick = toggleInvRightView;
if (dom.invRightNext) dom.invRightNext.onclick = toggleInvRightView;

if (dom.hudArmor) {
  const showArmorTooltip = e => {
    const pct = Math.round(getArmorDefense() * 100);
    const pieces = [];
    if (state.player?.armor?.helmet) pieces.push(`Casque (-${Math.round((ITEMS[state.player.armor.helmet.id]?.defense || 0) * 100)}%)`);
    if (state.player?.armor?.chestplate) pieces.push(`Plastron (-${Math.round((ITEMS[state.player.armor.chestplate.id]?.defense || 0) * 100)}%)`);
    if (state.player?.armor?.leggings) pieces.push(`Jambieres (-${Math.round((ITEMS[state.player.armor.leggings.id]?.defense || 0) * 100)}%)`);
    dom.tooltipEl.innerHTML = `<div class="tt-title">Protection d'Armure</div><div class="tt-stat">Reduction des degats : -${pct}%</div><div class="tt-note">${pieces.length ? pieces.join(' &bull; ') : 'Aucune piece equipee'}</div>`;
    dom.tooltipEl.classList.remove('hidden');
    dom.tooltipEl.style.left = `${e.clientX + 14}px`;
    dom.tooltipEl.style.top = `${e.clientY + 14}px`;
  };
  dom.hudArmor.addEventListener('mouseenter', showArmorTooltip);
  dom.hudArmor.addEventListener('mousemove', showArmorTooltip);
  dom.hudArmor.addEventListener('mouseleave', hideTooltip);
}

if (dom.settingMobileBtn) {
  dom.settingMobileBtn.onclick = () => {
    state.mobileControlsMode = state.mobileControlsMode === 'auto' ? 'on' : state.mobileControlsMode === 'on' ? 'off' : 'auto';
    updateSettingsUI();
  };
}

document.getElementById('furnace-close').onclick = closeFurnaceModal;
document.getElementById('smelter-close').onclick = closeSmelterModal;
document.getElementById('purifier-close').onclick = closePurifierModal;
document.getElementById('chest-sort-btn').onclick = sortChest;
document.getElementById('chest-deposit-btn').onclick = depositDuplicatesToChest;
document.getElementById('chest-close').onclick = closeChestModal;
document.getElementById('corpse-close').onclick = closeCorpseModal;
document.getElementById('map-close').onclick = closeTreasureMapModal;
document.getElementById('worldmap-close').onclick = closeWorldMapModal;
document.getElementById('worldmap-zoom-in').onclick = () => {
  state.worldMapState.zoom = Math.min(14, state.worldMapState.zoom * 1.25);
};
document.getElementById('worldmap-zoom-out').onclick = () => {
  state.worldMapState.zoom = Math.max(2, state.worldMapState.zoom / 1.25);
};
document.getElementById('worldmap-recenter').onclick = () => {
  if (!state.player) return;
  state.worldMapState.centerGx = state.player.x / TILE_SIZE;
  state.worldMapState.centerGy = state.player.y / TILE_SIZE;
};
if (dom.worldmapCanvas) {
  dom.worldmapCanvas.addEventListener('wheel', e => {
    if (!state.worldMapOpen) return;
    e.preventDefault();
    state.worldMapState.zoom = Math.max(2, Math.min(14, state.worldMapState.zoom * (e.deltaY < 0 ? 1.18 : 0.85)));
  }, { passive: false });
  dom.worldmapCanvas.addEventListener('mousedown', e => {
    if (!state.worldMapOpen) return;
    state.worldMapState.dragging = true;
    state.worldMapState.lastX = e.clientX;
    state.worldMapState.lastY = e.clientY;
  });
  window.addEventListener('mousemove', e => {
    if (!state.worldMapOpen || !state.worldMapState.dragging) return;
    const dx = e.clientX - state.worldMapState.lastX;
    const dy = e.clientY - state.worldMapState.lastY;
    state.worldMapState.lastX = e.clientX;
    state.worldMapState.lastY = e.clientY;
    state.worldMapState.centerGx -= dx / state.worldMapState.zoom;
    state.worldMapState.centerGy -= dy / state.worldMapState.zoom;
  });
  window.addEventListener('mouseup', () => { state.worldMapState.dragging = false; });
  dom.worldmapCanvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (!state.worldMapOpen) return;
    const rect = dom.worldmapCanvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const gx = Math.floor(state.worldMapState.centerGx + (sx - dom.worldmapCanvas.width / 2) / state.worldMapState.zoom);
    const gy = Math.floor(state.worldMapState.centerGy + (sy - dom.worldmapCanvas.height / 2) / state.worldMapState.zoom);
    openWaypointDialog(gx, gy);
  });
}

// ==================== SYSTEME DE MARQUEURS PERSONNALISES (CARTE PLEIN ECRAN) ====================
const WP_ICONS = ['star', 'home', 'skull', 'sword', 'chest', 'tree', 'pick', 'flag'];
const WP_COLORS = ['#ffd166', '#ff5e57', '#5ee886', '#56ccf2', '#ff9f43', '#c56cf0', '#ffffff'];
let wpDraft = { gx: 0, gy: 0, icon: 'star', color: '#ffd166' };

function renderWaypointList() {
  if (!dom.wmWpList || !state.world) return;
  const list = state.world.waypoints || [];
  dom.wmWpList.innerHTML = '';
  if (list.length === 0) {
    dom.wmWpList.innerHTML = '<div style="font-size:11px;color:#8fa3b8;text-align:center;padding:12px;">Aucun marqueur.<br>Clic Droit sur la carte ou "+ Marqueur ici".</div>';
    return;
  }
  for (let i = 0; i < list.length; i++) {
    const wp = list[i];
    const row = document.createElement('div');
    row.className = 'wm-wp-item';
    const cv = document.createElement('canvas');
    cv.width = 22; cv.height = 22;
    const c2 = cv.getContext('2d');
    c2.translate(11, 11);
    drawWaypointIcon(c2, wp.icon || 'star', 18, wp.color || '#ffd166');
    row.appendChild(cv);

    const info = document.createElement('div');
    info.className = 'wm-wp-item-info';
    info.innerHTML = `<div class="wm-wp-item-name">${wp.name || 'Marqueur'}</div><div class="wm-wp-item-pos">X: ${wp.gx}  Y: ${wp.gy}</div>`;
    info.onclick = () => {
      state.worldMapState.centerGx = wp.gx;
      state.worldMapState.centerGy = wp.gy;
    };
    row.appendChild(info);

    const del = document.createElement('button');
    del.className = 'wm-wp-del';
    del.textContent = 'X';
    del.onclick = e => {
      e.stopPropagation();
      state.world.waypoints.splice(i, 1);
      playSfx('place');
      renderWaypointList();
      saveCurrentSurvival();
    };
    row.appendChild(del);
    dom.wmWpList.appendChild(row);
  }
}

function openWaypointDialog(gx, gy) {
  wpDraft = { gx, gy, icon: 'star', color: '#ffd166' };
  if (dom.wmWpName) dom.wmWpName.value = '';
  if (dom.wmWpCoordsPreview) dom.wmWpCoordsPreview.textContent = `Position : X ${gx}, Y ${gy}`;

  if (dom.wmWpIcons) {
    dom.wmWpIcons.innerHTML = '';
    for (const ic of WP_ICONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-icon-btn' + (ic === wpDraft.icon ? ' active' : '');
      const cv = document.createElement('canvas');
      cv.width = 22; cv.height = 22;
      const c2 = cv.getContext('2d');
      c2.translate(11, 11);
      drawWaypointIcon(c2, ic, 18, '#ffd166');
      btn.appendChild(cv);
      btn.onclick = () => {
        wpDraft.icon = ic;
        dom.wmWpIcons.querySelectorAll('.wm-icon-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      };
      dom.wmWpIcons.appendChild(btn);
    }
  }

  if (dom.wmWpColors) {
    dom.wmWpColors.innerHTML = '';
    for (const col of WP_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-color-btn' + (col === wpDraft.color ? ' active' : '');
      btn.style.background = col;
      btn.onclick = () => {
        wpDraft.color = col;
        dom.wmWpColors.querySelectorAll('.wm-color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      };
      dom.wmWpColors.appendChild(btn);
    }
  }

  if (dom.wmWpDialog) dom.wmWpDialog.classList.remove('hidden');
  if (dom.wmWpName) dom.wmWpName.focus();
}

document.getElementById('worldmap-add-wp').onclick = () => {
  if (!state.player) return;
  openWaypointDialog(Math.floor(state.player.x / TILE_SIZE), Math.floor(state.player.y / TILE_SIZE));
};
document.getElementById('worldmap-toggle-list').onclick = () => {
  if (!dom.wmWpListPanel) return;
  dom.wmWpListPanel.classList.toggle('hidden');
  if (!dom.wmWpListPanel.classList.contains('hidden')) renderWaypointList();
};
document.getElementById('wm-wp-list-close').onclick = () => dom.wmWpListPanel?.classList.add('hidden');
document.getElementById('wm-wp-cancel').onclick = () => dom.wmWpDialog?.classList.add('hidden');
document.getElementById('wm-wp-save').onclick = () => {
  if (!state.world) return;
  if (!Array.isArray(state.world.waypoints)) state.world.waypoints = [];
  const name = (dom.wmWpName?.value || '').trim() || 'Marqueur';
  state.world.waypoints.push({
    id: 'wp_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    name, gx: wpDraft.gx, gy: wpDraft.gy, icon: wpDraft.icon, color: wpDraft.color
  });
  playSfx('craft');
  dom.wmWpDialog?.classList.add('hidden');
  renderWaypointList();
  saveCurrentSurvival();
};
document.getElementById('corpse-take-all').onclick = takeAllFromCorpse;

document.getElementById('pause-toggle').onclick = togglePause;
document.getElementById('pause-resume').onclick = togglePause;
dom.pauseSoundBtn.onclick = () => { setSoundEnabled(!isSoundEnabled()); updateSettingsUI(); };
dom.pauseGraphicsBtn.onclick = () => { state.graphicsUltra = !state.graphicsUltra; saveBestiarySettings(); updateSettingsUI(); };
document.getElementById('pause-controls').onclick = openControlsModal;
document.getElementById('pause-save').onclick = () => { saveCurrentSurvival(true); togglePause(); };
document.getElementById('pause-export').onclick = exportCurrentSurvivalFromGame;
document.getElementById('pause-menu').onclick = returnToMenu;

document.getElementById('respawn-btn').onclick = respawnInWorld;
document.getElementById('restart-btn').onclick = resetCurrentSurvival;
document.getElementById('menu-return-btn').onclick = returnToMenu;

// ==================== INITIALISATION & BOUCLE ====================
renderChangelog(dom.changelogListEl);
loadGlobalCodexMeta();
loadKeybinds();
readSurvivalsIndex();
initMenuPreviewWorld();
updateSettingsUI();
updateDynamicKeyLabels();
ensureTouchModuleLoaded();

const quotaExportBtn = document.getElementById('storage-quota-export-btn');
if (quotaExportBtn) quotaExportBtn.onclick = exportCurrentSurvivalFromGame;

document.querySelectorAll('.settings-tab-btn').forEach(btn => {
  btn.onclick = () => {
    const tab = btn.dataset.stab;
    document.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.getElementById('settings-tab-general')?.classList.toggle('hidden', tab !== 'general');
    document.getElementById('settings-tab-cepa')?.classList.toggle('hidden', tab !== 'cepa');
  };
});

initClaudeMenuScene();
const rerunTestsBtn = document.getElementById('setting-rerun-tests-btn');
if (rerunTestsBtn) rerunTestsBtn.onclick = () => runCepaDiagnostics();
function updateContinueButton() {
  const sub = document.getElementById('continue-sub');
  const btn = document.getElementById('btn-continue');
  if (!sub || !btn) return;
  const idx = readSurvivalsIndex();
  const userList = (idx?.items || []).filter(m => !m.isBasePlate).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const target = userList[0] || (idx?.items || [])[0] || null;
  if (target) {
    sub.textContent = `${target.name} · Jour ${target.dayCount || 1} · ${target.profileName || 'Survie'}`;
    btn.onclick = () => {
      const full = readSingleSurvivalRecord(target.id);
      if (full) launchSurvivalRecord(full);
      else { renderSurvivalsModal(); dom.survivalsModal.classList.remove('hidden'); }
    };
  } else {
    sub.textContent = 'Créer votre première partie';
    btn.onclick = () => { renderSurvivalsModal(); dom.survivalsModal.classList.remove('hidden'); };
  }
}
updateContinueButton();
hydrateSurvivalsDatabase(() => {
  updateContinueButton();
  broadcastLiveGameTick(true);
});
const newSurvMenuBtn = document.getElementById('btn-new-survival-menu');
if (newSurvMenuBtn) {
  newSurvMenuBtn.onclick = () => {
    renderSurvivalsModal();
    dom.survivalsModal.classList.remove('hidden');
    if (dom.newSurvivalNameInput) dom.newSurvivalNameInput.focus();
  };
}
runCepaDiagnostics();

const copyCepaBtn = document.getElementById('setting-copy-cepa-btn');
if (copyCepaBtn) {
  copyCepaBtn.onclick = async () => {
    const txt = getCepaReportText();
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      copyCepaBtn.textContent = 'Rapport copie !';
      setTimeout(() => { copyCepaBtn.textContent = 'Copier le rapport IA CEPA'; }, 2000);
    } catch {}
  };
}

runCepaDiagnostics();

let lastTime = performance.now();
let fpsFrames = 0;
let fpsLastUpdate = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  fpsFrames++;
  if (now - fpsLastUpdate >= 450) {
    const fps = Math.round((fpsFrames * 1000) / (now - fpsLastUpdate));
    if (dom.fpsCounter) dom.fpsCounter.textContent = `${fps} FPS`;
    fpsFrames = 0;
    fpsLastUpdate = now;
  }
  if (state.deathLockTimer > 0) {
    state.deathLockTimer = Math.max(0, state.deathLockTimer - dt);
    if (state.deathLockTimer <= 0 && dom.gameoverActionsCol) dom.gameoverActionsCol.classList.remove('death-locked');
  }
  pollGamepad(dt);
  update(dt, now);


  // --- v0.13.2 Entree / sortie automatique en approchant d'une mine profonde ---
  if (state.world && state.mode === 'playing' && !state.paused && !state.isDead && Array.isArray(state.world.mineEntrances)) {
    state.mineTpCooldown = Math.max(0, (state.mineTpCooldown || 0) - dt);
    if (state.mineTpCooldown <= 0) {
      if (state.activeMine) {
        const ex = state.activeMine.exitPos.gx * TILE_SIZE + 24;
        const ey = state.activeMine.exitPos.gy * TILE_SIZE + 24;
        if (Math.hypot(state.player.x - ex, state.player.y - ey) < 28) {
          state.player.x = state.activeMine.returnX;
          state.player.y = state.activeMine.returnY + 46;
          state.activeMine = null;
          state.mineTpCooldown = 1.6;
          playSfx('place');
          addFloatingText(state.player.x, state.player.y - 24, 'Sortie de la mine', '#ffd27a', true);
        }
      } else {
        for (const me of state.world.mineEntrances) {
          if (Math.hypot(state.player.x - me.x, state.player.y - me.y) < 34) {
            const mine = generateMineInstance(me.kind || 'deep', Date.now());
            mine.returnX = me.x;
            mine.returnY = me.y;
            state.activeMine = mine;
            state.player.x = mine.spawnX;
            state.player.y = mine.spawnY + 32;
            state.mineTpCooldown = 1.8;
            playSfx('craft');
            addFloatingText(state.player.x, state.player.y - 24, `Entree : Mine (${mine.kind})`, '#7dd3fc', true);
            break;
          }
        }
      }
    }
  }

  // --- v0.13 Croissance des cultures, humidite des parcelles, lances plantees & IA Eyeman/Poulet ---
  if (state.world && state.mode === 'playing' && !state.paused && !state.isDead) {
    if (state.world.tilledPlots) {
      for (const k in state.world.tilledPlots) {
        const plot = state.world.tilledPlots[k];
        if (!plot) continue;
        plot.moisture = Math.max(0, (plot.moisture || 0) - dt * 0.014);
        if (plot.crop === 'wheat' && (plot.growth || 0) < 1) {
          const moistBoost = plot.moisture > 0.25 ? 1.45 : 0.75;
          plot.growth = Math.min(1, (plot.growth || 0) + dt * 0.032 * moistBoost);
        }
      }
    }
    if (!state.world.thrownSpears) state.world.thrownSpears = [];
    for (let i = state.world.thrownSpears.length - 1; i >= 0; i--) {
      const sp = state.world.thrownSpears[i];
      if (sp.stuckTargetId) {
        const target = (state.world.mobs || []).find(m => m.id === sp.stuckTargetId)
          || (state.world.animals || []).find(a => a.id === sp.stuckTargetId);
        if (!target || (target.hp !== undefined && target.hp <= 0)) {
          const dropX = target ? target.x : sp.x;
          const dropY = target ? target.y : sp.y;
          state.world.droppedItems.push({
            item: { id: sp.itemId, count: 1 },
            x: dropX,
            y: dropY,
            life: 18,
            pickupDelay: 0.25,
            bobPhase: Math.random() * Math.PI * 2
          });
          state.world.thrownSpears.splice(i, 1);
          continue;
        }
        sp.x = target.x; sp.y = target.y - 4;
        continue;
      }
      sp.life -= dt;
      if (sp.life <= 0) {
        state.world.droppedItems.push({
          item: { id: sp.itemId, count: 1 },
          x: sp.x,
          y: sp.y,
          life: 18,
          pickupDelay: 0.15,
          bobPhase: Math.random() * Math.PI * 2
        });
        state.world.thrownSpears.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt; sp.y += sp.vy * dt;
      const hitMob = (state.world.mobs || []).find(m => m.hp > 0 && Math.hypot(m.x - sp.x, m.y - sp.y) < (m.radius || 16) + 10);
      if (hitMob) {
        hitMob.hp -= sp.dmg; hitMob.hurtTimer = 0.25;
        if (hitMob.isEyeman && hitMob.dormant) {
          hitMob.dormant = false; hitMob.state = 'chase';
          addFloatingText(hitMob.x, hitMob.y - 28, "L'Eyeman s'eveille !", '#7dd3fc', true);
        }
        sp.stuckTargetId = hitMob.id; addParticles(sp.x, sp.y, '#ef4444', 7);
        continue;
      }
      const hitAnimal = (state.world.animals || []).find(a => a.hp > 0 && Math.hypot(a.x - sp.x, a.y - sp.y) < (a.radius || 14) + 10);
      if (hitAnimal) {
        hitAnimal.hp -= sp.dmg; hitAnimal.hurtTimer = 0.25;
        if (state.player.heldItemId !== 'feather') hitAnimal.state = 'flee';
        sp.stuckTargetId = hitAnimal.id; addParticles(sp.x, sp.y, '#f59e0b', 6);
        continue;
      }
      if (isBlocked(state.world, sp.x, sp.y, 6, false)) {
        state.world.droppedItems.push({
          item: { id: sp.itemId, count: 1 },
          x: sp.x,
          y: sp.y,
          life: 18,
          pickupDelay: 0.2,
          bobPhase: Math.random() * Math.PI * 2
        });
        state.world.thrownSpears.splice(i, 1);
      }
    }
    for (const m of (state.world.mobs || [])) {
      if (!m.isEyeman || m.hp <= 0) continue;
      if (m.dormant) {
        if (Math.hypot(state.player.x - m.x, state.player.y - m.y) < 52) {
          m.dormant = false; m.state = 'chase';
          addFloatingText(m.x, m.y - 28, "L'Eyeman s'eveille !", '#7dd3fc', true);
        }
        continue;
      }
      m.tpCooldown = Math.max(0, (m.tpCooldown || 0) - dt);
      if (Math.hypot(state.player.x - m.x, state.player.y - m.y) > 140 && m.tpCooldown <= 0) {
        const ang = Math.atan2(state.player.y - m.y, state.player.x - m.x) + (Math.random() - 0.5) * 0.6;
        const candX = state.player.x - Math.cos(ang) * 76;
        const candY = state.player.y - Math.sin(ang) * 76;
        if (!isBlocked(state.world, candX, candY, m.radius || 16, true)) {
          addParticles(m.x, m.y, '#38bdf8', 9);
          m.x = candX; m.y = candY; m.tpCooldown = 2.4;
          addParticles(m.x, m.y, '#7dd3fc', 10, true);
        }
      }
    }
    for (let i = (state.world.mobs || []).length - 1; i >= 0; i--) {
      const m = state.world.mobs[i];
      if (m.hp <= 0 && m.isEyeman && !state.eyemenUnleashed) {
        state.eyemenUnleashed = true;
        unlockAchievement('slay_eyeman');
        addItem('eyeman_eye', 1);
        showGameToast("LES EYEMEN ONT ETE DELIVRES DANS L'OVERWORLD", "La menace s'etend a la surface", 'eyeman_eye', true);
      }
    }
  }

  if (now - lastCepaBroadcastAt >= 350) {
    lastCepaBroadcastAt = now;
    broadcastLiveGameTick(false);
  }
  if (state.mode === 'menu') {
    requestAnimationFrame(loop);
    return;
  }
  if (state.worldMapOpen && state.mode === 'playing') {
    renderWorldMap(dom.worldmapCanvas, state.world, state.player, state.worldMapState);
    if (dom.worldmapCoords) {
      const px = Math.floor(state.player.x / TILE_SIZE);
      const py = Math.floor(state.player.y / TILE_SIZE);
      const bName = getBiomeNameAt(state.world, state.player.x, state.player.y);
      dom.worldmapCoords.textContent = `Position : X ${px}, Y ${py} — ${bName}`;
    }
  }
  if (state.activeMap && state.mode === 'playing') {
    renderTreasureMap(dom.treasureMapCanvas, state.world, state.player, state.activeMap);
    if (dom.treasureMapHint) {
      const dM = Math.round(Math.hypot(state.activeMap.tx * TILE_SIZE + 24 - state.player.x, state.activeMap.ty * TILE_SIZE + 24 - state.player.y) / TILE_SIZE);
      dom.treasureMapHint.textContent = state.activeMap.found
        ? 'Tresor deterre ! Ouvrez le coffre avec E.'
        : `Croix rouge a ${dM}m — Marchez librement et creusez sur place (U pour fermer)`;
    }
  }
  const preview = state.mode === 'playing' && !state.paused && !state.isDead && !state.invOpen && !state.activeFurnace && !state.activePurifier && !state.activeChest && !state.activeCorpse && !state.bestiaryOpen && !state.activeMap ? getBuildPreview() : null;
  renderGame(dom.ctx, dom.canvas, {
    world: state.world, player: state.player, camera: state.camera, timeOfDay: state.timeOfDay, now,
    shake: state.screenShake, preview,
    isMenu: state.mode === 'menu',
    activeRoofKeys: state.activeRoofKeys, roofAlpha: state.roofAlpha,
    holdingRoof: state.player.heldItemId === 'wood_roof' || state.player.heldItemId === 'stone_roof',
    interiorKeys: state.interiorKeys, enclosedAlpha: state.enclosedAlpha,
    underRoof: Boolean(state.world.roofs[`${Math.floor(state.player.x / TILE_SIZE)},${Math.floor(state.player.y / TILE_SIZE)}`]),
    graphicsUltra: state.graphicsUltra,
    lockedMob: state.lockedTarget
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
