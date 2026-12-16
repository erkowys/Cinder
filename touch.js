import { ITEMS } from './data.js';
import { playSfx } from './audio.js';
import { dom, state, mouse, screenToWorld } from './state.js';
import { saveCurrentSurvival } from './saves.js';
import { dropHeldItem } from './inventory.js';
import { useSelectedItem, handleInteractKey, quickEat, quickDrink, toggleLockOn } from './combat.js';
import { toggleTreasureMap } from './treasure.js';

let touchInitialized = false;

export function initTouchControls() {
  if (touchInitialized) return;
  touchInitialized = true;

  let lastTouchEventAt = 0;
  window.addEventListener('touchstart', () => {
    lastTouchEventAt = performance.now();
    if (state.inputMode !== 'touch') {
      state.inputMode = 'touch';
      if (dom.gamepadCursorEl) dom.gamepadCursorEl.classList.add('hidden');
    }
  }, { passive: true });

  window.addEventListener('mousemove', e => {
    if (performance.now() - lastTouchEventAt < 700) return;
    if (state.inputMode === 'touch') {
      state.inputMode = 'keyboard';
      state.touchMoveX = 0;
      state.touchMoveY = 0;
      state.touchAttackDown = false;
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  let joyTouchId = null;
  let aimTouchId = null;

  const updateJoystickFromTouch = (touch) => {
    if (!dom.mobileJoyBase || !dom.mobileJoyKnob) return;
    const rect = dom.mobileJoyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const maxJoyR = 38;
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyR) {
      dx = (dx / dist) * maxJoyR;
      dy = (dy / dist) * maxJoyR;
    }
    dom.mobileJoyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    state.touchMoveX = dist > 6 ? dx / maxJoyR : 0;
    state.touchMoveY = dist > 6 ? dy / maxJoyR : 0;

    if (aimTouchId === null && state.player && state.camera && (state.touchMoveX !== 0 || state.touchMoveY !== 0)) {
      const ang = Math.atan2(state.touchMoveY, state.touchMoveX);
      mouse.x = dom.canvas.width / 2 + Math.cos(ang) * 90;
      mouse.y = dom.canvas.height / 2 + Math.sin(ang) * 90;
    }
  };

  if (dom.mobileJoyBase) {
    dom.mobileJoyBase.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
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
          state.touchMoveX = 0;
          state.touchMoveY = 0;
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
    aimTouchId = t.identifier;
    mouse.x = t.clientX;
    mouse.y = t.clientY;
    if (state.lockedTarget) {
      const wPos = screenToWorld(t.clientX, t.clientY);
      if (Math.hypot(wPos.x - state.lockedTarget.x, wPos.y - state.lockedTarget.y) > 46) {
        state.lockedTarget = null;
      }
    }
  }, { passive: true });

  dom.canvas.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === aimTouchId) {
        mouse.x = t.clientX;
        mouse.y = t.clientY;
        break;
      }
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
  };

  const atkBtn = document.getElementById('mob-btn-attack');
  if (atkBtn) {
    const startAtk = e => { e.preventDefault(); state.touchAttackDown = true; };
    const stopAtk = () => { state.touchAttackDown = false; };
    atkBtn.addEventListener('touchstart', startAtk, { passive: false });
    atkBtn.addEventListener('touchend', stopAtk);
    atkBtn.addEventListener('touchcancel', stopAtk);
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
}
