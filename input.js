import { ITEMS } from './data.js';
import { playSfx } from './audio.js';
import {
  CONTINUOUS_BUILD_TYPES, dom, state, keys, mouse, callbacks, closeAllModals
} from './state.js';
import { showGameToast } from './toasts.js';
import {
  KEYBIND_ACTIONS, saveKeybinds, formatKeyCode, isActionCode, renderControlsModal, closeControlsModal
} from './keybinds.js';
import { createAndLaunchNewSurvival, saveCurrentSurvival } from './saves.js';
import { refreshInventoryUI, closeInventory, toggleSmartInventory } from './crafting.js';
import { dropHeldItem, dropInventorySlot } from './inventory.js';
import { updateDynamicKeyLabels } from './tutorial.js';
import {
  getBuildPreview, dismantleUnderMouse, useSelectedItem, handleInteractKey,
  quickEat, quickDrink, toggleLockOn, toggleTreasureMap
} from './combat.js';

export function isMenuOrModalVisible() {
  if (state.mode !== 'playing' || state.paused || state.isDead) return true;
  if (state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.worldMapOpen) return true;
  if (!dom.controlsModal.classList.contains('hidden')) return true;
  return false;
}

export function triggerVirtualClick(shiftKey = false) {
  if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
  const el = document.elementFromPoint(state.gpCursorX, state.gpCursorY);
  if (dom.gamepadCursorEl && state.inputMode === 'gamepad' && isMenuOrModalVisible()) {
    dom.gamepadCursorEl.classList.remove('hidden');
  }
  if (!el) return;
  const target = el.closest('button, .slot, .recipe-card, .codex-list-item, .adv-node, .craft-tab, input') || el;
  const ev = new MouseEvent('click', {
    bubbles: true, cancelable: true, clientX: state.gpCursorX, clientY: state.gpCursorY, shiftKey
  });
  target.dispatchEvent(ev);
}

export function closeTopOverlayFromGamepad() {
  if (!dom.controlsModal.classList.contains('hidden')) { closeControlsModal(); return; }
  if (state.mode !== 'playing') {
    dom.survivalsModal.classList.add('hidden');
    dom.achievementsModal.classList.add('hidden');
    dom.settingsModal.classList.add('hidden');
    dom.changelogModal.classList.add('hidden');
    return;
  }
  if (state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.activeMap || state.worldMapOpen) {
    closeAllModals(); refreshInventoryUI(); return;
  }
  if (state.paused) { callbacks.togglePause(); }
}

export function pollGamepad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) { gp = pads[i]; break; }
  }

  if (!gp) {
    state.gpMoveX = 0; state.gpMoveY = 0; state.gpAttackDown = false; state.gpLtBuildHeld = false;
    if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    return;
  }

  const dead = (v, dz = 0.2) => (Math.abs(v) < dz ? 0 : (v - Math.sign(v) * dz) / (1 - dz));
  const lx = dead(gp.axes[0] || 0, 0.2);
  const ly = dead(gp.axes[1] || 0, 0.2);
  const rx = dead(gp.axes[2] || 0, 0.22);
  const ry = dead(gp.axes[3] || 0, 0.22);

  const btnDown = (idx) => Boolean(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.35));
  const btnEdge = (idx) => btnDown(idx) && !state.gpPrevButtons[idx];

  let anyInput = Math.abs(lx) > 0 || Math.abs(ly) > 0 || Math.abs(rx) > 0 || Math.abs(ry) > 0;
  if (!anyInput) {
    for (let i = 0; i < gp.buttons.length; i++) {
      if (btnDown(i)) { anyInput = true; break; }
    }
  }
  if (anyInput && state.inputMode !== 'gamepad') {
    state.inputMode = 'gamepad';
    state.gpCursorX = mouse.x || window.innerWidth / 2;
    state.gpCursorY = mouse.y || window.innerHeight / 2;
  }

  const inUi = isMenuOrModalVisible();

  // Start / Options (9) : Pause en jeu
  if (btnEdge(9) && state.mode === 'playing' && !state.isDead) {
    callbacks.togglePause();
  }

  if (inUi) {
    state.gpMoveX = 0; state.gpMoveY = 0; state.gpAttackDown = false; state.gpLtBuildHeld = false;
    // Stick Gauche ou Droit deplace le curseur virtuel dans tous les menus/modales
    const cx = Math.abs(rx) > Math.abs(lx) ? rx : lx;
    const cy = Math.abs(ry) > Math.abs(ly) ? ry : ly;
    if (Math.abs(cx) > 0 || Math.abs(cy) > 0) {
      const speed = 640;
      state.gpCursorX = Math.max(8, Math.min(window.innerWidth - 8, state.gpCursorX + cx * speed * dt));
      state.gpCursorY = Math.max(8, Math.min(window.innerHeight - 8, state.gpCursorY + cy * speed * dt));
      mouse.x = state.gpCursorX; mouse.y = state.gpCursorY;
    }

    // D-Pad Haut/Bas fait defiler le conteneur scrollable sous le curseur
    if (btnDown(12) || btnDown(13)) {
      const scrollDir = btnDown(12) ? -1 : 1;
      const hovered = document.elementFromPoint(state.gpCursorX, state.gpCursorY);
      const scroller = hovered?.closest('.modal-body, .bestiary-list-col, .bestiary-detail-col, #craft-list, .bestiary-scroll-pane');
      if (scroller) scroller.scrollTop += scrollDir * 420 * dt;
    }

    if (dom.gamepadCursorEl) {
      const showCur = state.inputMode === 'gamepad';
      dom.gamepadCursorEl.classList.toggle('hidden', !showCur);
      if (showCur) {
        dom.gamepadCursorEl.style.left = `${state.gpCursorX}px`;
        dom.gamepadCursorEl.style.top = `${state.gpCursorY}px`;
      }
    }

    // A (0) : Cliquer | Y (3) : Shift+Cliquer (transfert rapide) | B (1) : Fermer/Retour | X (2) : Fermer Sac si ouvert
    if (btnEdge(0) && !(state.isDead && state.deathLockTimer > 0)) triggerVirtualClick(false);
    if (btnEdge(3)) triggerVirtualClick(true);
    if (btnEdge(1)) closeTopOverlayFromGamepad();
    if (btnEdge(2) && state.mode === 'playing' && state.invOpen) { closeInventory(); }
    if (btnEdge(15) && state.mode === 'playing' && state.invOpen) {
      if (state.pickedSlotIndex !== null) {
        if (dropInventorySlot(state.pickedSlotIndex)) saveCurrentSurvival();
      } else {
        const hov = document.elementFromPoint(state.gpCursorX, state.gpCursorY)?.closest('.slot[data-slot-index]');
        if (hov) {
          const sIdx = Number(hov.dataset.slotIndex);
          if (!Number.isNaN(sIdx) && dropInventorySlot(sIdx)) saveCurrentSurvival();
        }
      }
    }
  } else {
    if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    state.gpMoveX = lx;
    state.gpMoveY = ly;

    // Stick Droit vise autour du joueur (et met a jour mouse.x/y pour la preview, le marteau et le tir a l'arc)
    if (Math.abs(rx) > 0 || Math.abs(ry) > 0) {
      state.gpAimAngle = Math.atan2(ry, rx);
      const aimDist = 96 * state.camera.zoom;
      const pScreenX = (state.player.x - state.camera.x) * state.camera.zoom + dom.canvas.width / 2;
      const pScreenY = (state.player.y - state.camera.y) * state.camera.zoom + dom.canvas.height / 2;
      mouse.x = pScreenX + Math.cos(state.gpAimAngle) * aimDist;
      mouse.y = pScreenY + Math.sin(state.gpAimAngle) * aimDist;
    } else if (state.inputMode === 'gamepad' && (Math.abs(lx) > 0 || Math.abs(ly) > 0)) {
      // Si on marche sans toucher le stick droit, le viseur suit doucement devant soi
      state.gpAimAngle = Math.atan2(ly, lx);
      const aimDist = 86 * state.camera.zoom;
      const pScreenX = (state.player.x - state.camera.x) * state.camera.zoom + dom.canvas.width / 2;
      const pScreenY = (state.player.y - state.camera.y) * state.camera.zoom + dom.canvas.height / 2;
      mouse.x = pScreenX + Math.cos(state.gpAimAngle) * aimDist;
      mouse.y = pScreenY + Math.sin(state.gpAimAngle) * aimDist;
    }

    // RT / R2 (7) : Taper / Recolter / Tirer (maintenir)
    state.gpAttackDown = btnDown(7);

    // LT / L2 (6) : Poser / Utiliser / Lit (+ construction continue en maintenant sur mur/sol/toit)
    const ltNow = btnDown(6);
    const heldNow = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
    const isDragBuildable = Boolean(heldNow && heldNow.type === 'placeable' && CONTINUOUS_BUILD_TYPES.has(heldNow.placeType));

    if (btnEdge(6)) {
      state.lastDragBuildKey = '';
      if (isDragBuildable) {
        const pv = getBuildPreview();
        if (pv && pv.valid) state.lastDragBuildKey = pv.key;
      }
      useSelectedItem(true);
    }
    if (ltNow && isDragBuildable) {
      state.gpLtBuildHeld = true;
    } else {
      state.gpLtBuildHeld = false;
      if (!ltNow && !mouse.rightDown) state.lastDragBuildKey = '';
    }

    // R3 (11, Clic Stick Droit) : Activer / Desactiver le Lock-On
    if (btnEdge(11)) toggleLockOn();

    // LB / L1 (4) & RB / R1 (5) : Changer de slot barre rapide
    if (btnEdge(4)) { state.player.selectedSlot = (state.player.selectedSlot + 5) % 6; refreshInventoryUI(); }
    if (btnEdge(5)) { state.player.selectedSlot = (state.player.selectedSlot + 1) % 6; refreshInventoryUI(); }

    // A (0) : Interagir | X (2) : Sac/Etabli | Y (3) : Tourner | B (1) : Demonter
    if (btnEdge(0)) handleInteractKey();
    if (btnEdge(2)) toggleSmartInventory();
    if (btnEdge(3)) {
      const held = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
      if (held && held.type === 'placeable') { state.buildRotation = (state.buildRotation + 1) % 4; playSfx('place'); }
    }
    if (btnEdge(1)) dismantleUnderMouse();

    // Fleche Haut (12) : Manger | Bas (13) : Boire | Gauche (14) : Carte | Droite (15) : Jeter
    if (btnEdge(12)) quickEat();
    if (btnEdge(13)) quickDrink();
    if (btnEdge(14)) toggleTreasureMap();
    if (btnEdge(15)) { if (dropHeldItem()) saveCurrentSurvival(); }
  }

  state.gpPrevButtons = gp.buttons.map(b => Boolean(b && (b.pressed || b.value > 0.35)));
}

export function bindInputEvents() {
  window.addEventListener('keydown', e => {
    if (state.rebindingAction) {
      e.preventDefault();
      if (e.code === 'Escape') {
        state.rebindingAction = null;
        renderControlsModal();
        return;
      }
      const newCode = e.code;
      const newLabel = formatKeyCode(e.code, e.key);
      const oldBind = { ...state.keybinds[state.rebindingAction] };
      for (const act of KEYBIND_ACTIONS) {
        if (act.id !== state.rebindingAction && state.keybinds[act.id].code === newCode) {
          state.keybinds[act.id] = oldBind;
        }
      }
      state.keybinds[state.rebindingAction] = { code: newCode, label: newLabel };
      state.rebindingAction = null;
      saveKeybinds();
      renderControlsModal();
      updateDynamicKeyLabels();
      playSfx('place');
      return;
    }

    if (document.activeElement === dom.newSurvivalNameInput) {
      if (e.code === 'Enter') createAndLaunchNewSurvival();
      return;
    }
    if (document.activeElement === dom.wmWpName) {
      if (e.code === 'Escape' && dom.wmWpDialog) dom.wmWpDialog.classList.add('hidden');
      return;
    }

    state.inputMode = 'keyboard';
    state.touchMoveX = 0; state.touchMoveY = 0; state.touchAttackDown = false;
    if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    keys[e.code] = true;

    if (state.mode !== 'playing') {
      if (e.code === 'Escape') {
        closeControlsModal();
        dom.survivalsModal.classList.add('hidden');
        dom.achievementsModal.classList.add('hidden');
        dom.settingsModal.classList.add('hidden');
        dom.changelogModal.classList.add('hidden');
      }
      return;
    }

    if (e.code === 'Escape') { callbacks.togglePause(); return; }
    if (state.paused || state.isDead) return;

    const isInvFallbackI = e.code === 'KeyI' && state.keybinds.inventory.code === 'Tab' && !KEYBIND_ACTIONS.some(a => state.keybinds[a.id].code === 'KeyI');
    if (isActionCode('inventory', e.code) || isInvFallbackI) { e.preventDefault(); toggleSmartInventory(); return; }
    if (isActionCode('interact', e.code)) { handleInteractKey(); return; }
    if (isActionCode('use', e.code)) { useSelectedItem(false); return; }
    if (isActionCode('dismantle', e.code)) { dismantleUnderMouse(); return; }
    if (isActionCode('quickEat', e.code)) { quickEat(); return; }
    if (isActionCode('quickDrink', e.code)) { quickDrink(); return; }
    if (isActionCode('openMap', e.code)) { toggleTreasureMap(); return; }
    if (isActionCode('dropItem', e.code)) { if (dropHeldItem()) saveCurrentSurvival(); return; }
    const isLockKey = isActionCode('lockOn', e.code) || (state.keybinds.lockOn.code === 'ControlLeft' && e.code === 'ControlRight');
    if (isLockKey) {
      if (!e.repeat) toggleLockOn();
      return;
    }
    if (isActionCode('rotate', e.code) && !state.invOpen && !state.activeFurnace && !state.activePurifier && !state.activeChest && !state.activeCorpse && !state.bestiaryOpen) {
      const held = state.player.heldItemId ? ITEMS[state.player.heldItemId] : null;
      if (held && held.type === 'placeable') {
        state.buildRotation = (state.buildRotation + 1) % 4;
        playSfx('place');
      }
      return;
    }

    if (!state.invOpen && !state.activeFurnace && !state.activePurifier && !state.activeChest && !state.activeCorpse && !state.bestiaryOpen && e.code.startsWith('Digit')) {
      const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
      if (idx >= 0 && idx < 6) { state.player.selectedSlot = idx; refreshInventoryUI(); }
    }
  });

  window.addEventListener('keyup', e => { keys[e.code] = false; });

  let lastTouchEventAt = 0;

  window.addEventListener('touchstart', () => {
    lastTouchEventAt = performance.now();
    if (state.inputMode !== 'touch') {
      state.inputMode = 'touch';
      if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    }
  }, { passive: true });

  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (performance.now() - lastTouchEventAt < 700) return;
    if (state.inputMode !== 'keyboard') {
      state.inputMode = 'keyboard';
      state.touchMoveX = 0; state.touchMoveY = 0; state.touchAttackDown = false;
      if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    }
  });

  dom.canvas.addEventListener('mousedown', e => {
    if (state.mode !== 'playing' || state.paused || state.isDead || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
    if (e.button === 0) mouse.down = true;
    if (e.button === 2) {
      mouse.rightDown = true;
      const pv = getBuildPreview();
      state.lastDragBuildKey = (pv && pv.valid) ? pv.key : '';
      useSelectedItem(true);
    }
  });

  window.addEventListener('mouseup', e => {
    if (e.button === 0) mouse.down = false;
    if (e.button === 2) { mouse.rightDown = false; state.lastDragBuildKey = ''; }
  });

  window.addEventListener('blur', () => { mouse.down = false; mouse.rightDown = false; state.lastDragBuildKey = ''; });

  dom.canvas.addEventListener('wheel', e => {
    if (state.mode !== 'playing' || state.paused || state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen) return;
    state.player.selectedSlot = (state.player.selectedSlot + (e.deltaY > 0 ? 1 : -1) + 6) % 6;
    refreshInventoryUI();
  });

  dom.canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('gamepadconnected', e => {
    state.inputMode = 'gamepad';
    showGameToast('Manette connectee', (e.gamepad?.id || 'Controleur').slice(0, 36), 'stone_sword', false);
  });

  window.addEventListener('gamepaddisconnected', () => {
    state.inputMode = 'keyboard'; state.gpMoveX = 0; state.gpMoveY = 0; state.gpAttackDown = false; state.gpLtBuildHeld = false;
    if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    showGameToast('Manette deconnectee', 'Retour au clavier / souris', 'workbench', false);
  });

  // ==================== CONTROLES TACTILES MOBILES ====================
  let joyTouchId = null;
  let aimTouchId = null;
  const maxJoyR = 44;

  const updateJoystickFromTouch = (touch) => {
    if (!dom.mobileJoyBase || !dom.mobileJoyKnob) return;
    const rect = dom.mobileJoyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyR) { dx = (dx / dist) * maxJoyR; dy = (dy / dist) * maxJoyR; }
    dom.mobileJoyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    state.touchMoveX = dist > 6 ? dx / maxJoyR : 0;
    state.touchMoveY = dist > 6 ? dy / maxJoyR : 0;

    if (aimTouchId === null && state.player && state.camera && (state.touchMoveX !== 0 || state.touchMoveY !== 0)) {
      const ang = Math.atan2(state.touchMoveY, state.touchMoveX);
      const aimDist = 86 * state.camera.zoom;
      const pSx = (state.player.x - state.camera.x) * state.camera.zoom + dom.canvas.width / 2;
      const pSy = (state.player.y - state.camera.y) * state.camera.zoom + dom.canvas.height / 2;
      mouse.x = pSx + Math.cos(ang) * aimDist;
      mouse.y = pSy + Math.sin(ang) * aimDist;
    }
  };

  if (dom.mobileJoyBase) {
    dom.mobileJoyBase.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      if (!t) return;
      joyTouchId = t.identifier;
      updateJoystickFromTouch(t);
    }, { passive: false });

    dom.mobileJoyBase.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) { updateJoystickFromTouch(t); break; }
      }
    }, { passive: false });

    const resetJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          joyTouchId = null;
          state.touchMoveX = 0; state.touchMoveY = 0;
          if (dom.mobileJoyKnob) dom.mobileJoyKnob.style.transform = 'translate(0px, 0px)';
          break;
        }
      }
    };
    dom.mobileJoyBase.addEventListener('touchend', resetJoy);
    dom.mobileJoyBase.addEventListener('touchcancel', resetJoy);
  }

  dom.canvas.addEventListener('touchstart', e => {
    if (state.mode !== 'playing' || state.paused || state.isDead) return;
    const t = e.changedTouches[0];
    if (!t) return;
    aimTouchId = t.identifier;
    mouse.x = t.clientX; mouse.y = t.clientY;
  }, { passive: true });

  dom.canvas.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === aimTouchId) { mouse.x = t.clientX; mouse.y = t.clientY; break; }
    }
  }, { passive: true });

  const endAim = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === aimTouchId) { aimTouchId = null; break; }
    }
  };
  dom.canvas.addEventListener('touchend', endAim);
  dom.canvas.addEventListener('touchcancel', endAim);

  const bindTap = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); fn(); }, { passive: false });
    el.addEventListener('mousedown', e => { e.preventDefault(); fn(); });
  };

  const atkBtn = document.getElementById('mob-btn-attack');
  if (atkBtn) {
    const startAtk = e => { e.preventDefault(); state.touchAttackDown = true; };
    const stopAtk = () => { state.touchAttackDown = false; };
    atkBtn.addEventListener('touchstart', startAtk, { passive: false });
    atkBtn.addEventListener('touchend', stopAtk);
    atkBtn.addEventListener('touchcancel', stopAtk);
    atkBtn.addEventListener('mousedown', startAtk);
    window.addEventListener('mouseup', stopAtk);
  }

  bindTap('mob-btn-use', () => useSelectedItem(true));
  bindTap('mob-btn-interact', () => handleInteractKey());
  bindTap('mob-btn-rotate', () => {
    const held = state.player?.heldItemId ? ITEMS[state.player.heldItemId] : null;
    if (held && held.type === 'placeable') { state.buildRotation = (state.buildRotation + 1) % 4; playSfx('place'); }
  });
  bindTap('mob-btn-lock', () => toggleLockOn());
  bindTap('mob-btn-map', () => toggleTreasureMap());
  bindTap('mob-btn-eat', () => quickEat());
  bindTap('mob-btn-drink', () => quickDrink());
  bindTap('mob-btn-drop', () => { if (dropHeldItem()) saveCurrentSurvival(); });

  if (dom.invDropBtn) {
    dom.invDropBtn.onclick = () => {
      if (state.pickedSlotIndex !== null && dropInventorySlot(state.pickedSlotIndex)) {
        saveCurrentSurvival();
      }
    };
  }

  if (dom.invOverlay) {
    dom.invOverlay.addEventListener('dragover', e => {
      if (!state.dragPayload || state.dragPayload.zone !== 'player') return;
      if (!e.target.closest('#inventory-window')) {
        e.preventDefault();
        dom.invOverlay.classList.add('drop-outside-active');
      } else {
        dom.invOverlay.classList.remove('drop-outside-active');
      }
    });
    dom.invOverlay.addEventListener('dragleave', e => {
      if (e.target === dom.invOverlay) dom.invOverlay.classList.remove('drop-outside-active');
    });
    dom.invOverlay.addEventListener('drop', e => {
      dom.invOverlay.classList.remove('drop-outside-active');
      if (!state.dragPayload || state.dragPayload.zone !== 'player') return;
      if (!e.target.closest('#inventory-window')) {
        e.preventDefault();
        const idx = state.dragPayload.index;
        state.dragPayload = null;
        if (dropInventorySlot(idx)) saveCurrentSurvival();
      }
    });
  }
}
