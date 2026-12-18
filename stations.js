import {
  ITEMS, COOK_TIME_PER_ITEM, FURNACE_FUEL_VALUES, FURNACE_COOK_MAP,
  SMELT_TIME_PER_ITEM, SMELTER_FUEL_VALUES, SMELTER_MAP,
  PURIFY_TIME_PER_ITEM, AUTO_PURIFY_TIME, PURIFIER_FUEL_VALUES, PURIFIER_MAP
} from './data.js';
import { playSfx } from './audio.js';
import { dom, state, mouse, closeAllModals, hideTooltip, addFloatingText, addParticles } from './state.js';
import { discoverCodexEntry, unlockAchievement } from './codex.js';
import { saveCurrentSurvival } from './saves.js';
import { addItem, addItemToArray, consumeItem, renderSlotContent } from './inventory.js';
import { refreshInventoryUI } from './crafting.js';

export function showFurnaceFeedback(msg) {
  if (!dom.furnaceFeedbackEl) return;
  dom.furnaceFeedbackEl.textContent = msg;
  dom.furnaceFeedbackEl.classList.remove('hidden');
  state.furnaceFeedbackTimer = 2.6;
}

export function openFurnaceModal(furnace) {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.activeFurnace = furnace;
  mouse.down = false;
  if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
  dom.furnaceOverlay.classList.remove('hidden');
  renderFurnaceUI();
}

export function closeFurnaceModal() {
  state.activeFurnace = null; hideTooltip();
  dom.furnaceOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function updateFurnaceProgressBars() {
  if (!state.activeFurnace) return;
  const f = state.activeFurnace;
  const flamePct = f.burnMax > 0 ? Math.min(100, (f.burnRemaining / f.burnMax) * 100) : 0;
  const cookPct = Math.min(100, (f.cookProgress / COOK_TIME_PER_ITEM) * 100);
  dom.furnaceFlameFillEl.style.width = `${flamePct}%`;
  dom.furnaceCookFillEl.style.width = `${cookPct}%`;
  if (f.burnRemaining > 0) {
    dom.furnaceStatusTxtEl.textContent = `Allume (${Math.ceil(f.burnRemaining)}s)`;
    dom.furnaceStatusTxtEl.style.color = '';
  } else if (f.input && !f.fuel) {
    dom.furnaceStatusTxtEl.textContent = 'Combustible requis';
    dom.furnaceStatusTxtEl.style.color = '#ffb142';
  } else {
    dom.furnaceStatusTxtEl.textContent = 'Eteint';
    dom.furnaceStatusTxtEl.style.color = '';
  }
}

export function renderFurnaceUI() {
  if (!state.activeFurnace) return;
  const f = state.activeFurnace;

  renderSlotContent(dom.furnaceInputSlotEl, f.input, 38);
  renderSlotContent(dom.furnaceFuelSlotEl, f.fuel, 38);
  renderSlotContent(dom.furnaceOutputSlotEl, f.output, 38);
  updateFurnaceProgressBars();

  dom.furnaceInputSlotEl.onclick = () => {
    if (!f.input) return;
    const added = addItem(f.input.id, f.input.count);
    if (added > 0) {
      f.input.count -= added;
      if (f.input.count <= 0) { f.input = null; f.cookProgress = 0; }
      playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };
  dom.furnaceFuelSlotEl.onclick = () => {
    if (!f.fuel) return;
    const added = addItem(f.fuel.id, f.fuel.count);
    if (added > 0) {
      f.fuel.count -= added;
      if (f.fuel.count <= 0) f.fuel = null;
      playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };
  dom.furnaceOutputSlotEl.onclick = () => {
    if (!f.output) return;
    const added = addItem(f.output.id, f.output.count);
    if (added > 0) {
      f.output.count -= added;
      if (f.output.count <= 0) f.output = null;
      playSfx('craft'); renderFurnaceUI(); saveCurrentSurvival();
    }
  };

  const wireFurnaceDropTarget = (el, targetType) => {
    el.ondragover = e => {
      if (!state.dragPayload || state.dragPayload.zone !== 'furnacePlayer') return;
      e.preventDefault();
      el.classList.add('drag-over');
    };
    el.ondragleave = () => el.classList.remove('drag-over');
    el.ondrop = e => {
      e.preventDefault();
      el.classList.remove('drag-over');
      const p = state.dragPayload;
      state.dragPayload = null;
      if (!p || p.zone !== 'furnacePlayer') return;
      const data = state.player.slots[p.index];
      if (!data) return;
      if (targetType === 'input') {
        if (!FURNACE_COOK_MAP[data.id]) { playSfx('denied'); showFurnaceFeedback('Seules les viandes crues vont dans cette case.'); return; }
        if (!f.input) {
          f.input = { id: data.id, count: data.count };
          consumeItem(data.id, data.count, p.index);
          playSfx('place'); if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
          renderFurnaceUI(); saveCurrentSurvival();
        } else if (f.input.id === data.id) {
          const maxStack = ITEMS[data.id].maxStack || 32;
          const take = Math.min(data.count, maxStack - f.input.count);
          if (take > 0) {
            f.input.count += take; consumeItem(data.id, take, p.index);
            playSfx('place'); renderFurnaceUI(); saveCurrentSurvival();
          } else { playSfx('denied'); showFurnaceFeedback("Case 'A cuire' pleine."); }
        } else { playSfx('denied'); showFurnaceFeedback(`Case 'A cuire' occupee par ${ITEMS[f.input.id]?.name || 'une autre viande'}.`); }
      } else {
        if (!FURNACE_FUEL_VALUES[data.id]) { playSfx('denied'); showFurnaceFeedback('Inserez du Bois, Charbon ou un outil en bois comme combustible.'); return; }
        if (!f.fuel) {
          f.fuel = { id: data.id, count: data.count };
          consumeItem(data.id, data.count, p.index);
          playSfx('fire'); if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
          renderFurnaceUI(); saveCurrentSurvival();
        } else if (f.fuel.id === data.id) {
          const maxStack = ITEMS[data.id].maxStack || 64;
          const take = Math.min(data.count, maxStack - f.fuel.count);
          if (take > 0) {
            f.fuel.count += take; consumeItem(data.id, take, p.index);
            playSfx('fire'); renderFurnaceUI(); saveCurrentSurvival();
          } else { playSfx('denied'); showFurnaceFeedback('Case Combustible pleine.'); }
        } else { playSfx('denied'); showFurnaceFeedback('Case Combustible occupee par un autre combustible.'); }
      }
    };
  };
  wireFurnaceDropTarget(dom.furnaceInputSlotEl, 'input');
  wireFurnaceDropTarget(dom.furnaceFuelSlotEl, 'fuel');

  dom.furnacePlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = state.player.slots[i];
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
            playSfx('place');
            if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
            renderFurnaceUI(); saveCurrentSurvival();
          } else if (f.input.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 32;
            const take = Math.min(amount, maxStack - f.input.count);
            if (take > 0) {
              f.input.count += take;
              consumeItem(data.id, take, i);
              playSfx('place');
              if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
              renderFurnaceUI(); saveCurrentSurvival();
            } else {
              playSfx('denied');
              showFurnaceFeedback("Case 'A cuire' pleine.");
            }
          } else {
            playSfx('denied');
            const curName = ITEMS[f.input.id]?.name || 'une autre viande';
            showFurnaceFeedback(`Case 'A cuire' occupee par ${curName} : retirez-la d'abord.`);
          }
        } else if (isFuel) {
          const amount = e.shiftKey ? data.count : 1;
          if (!f.fuel) {
            f.fuel = { id: data.id, count: amount };
            consumeItem(data.id, amount, i);
            playSfx('fire');
            if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
            renderFurnaceUI(); saveCurrentSurvival();
          } else if (f.fuel.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 64;
            const take = Math.min(amount, maxStack - f.fuel.count);
            if (take > 0) {
              f.fuel.count += take;
              consumeItem(data.id, take, i);
              playSfx('fire');
              if (dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
              renderFurnaceUI(); saveCurrentSurvival();
            } else {
              playSfx('denied');
              showFurnaceFeedback('Case Combustible pleine.');
            }
          } else {
            playSfx('denied');
            const curFuel = ITEMS[f.fuel.id]?.name || 'un autre combustible';
            showFurnaceFeedback(`Case Combustible occupee par ${curFuel} : retirez-le d'abord.`);
          }
        } else {
          playSfx('denied');
          showFurnaceFeedback('Seules les viandes crues et combustibles (Bois / Charbon) vont dans le Four.');
        }
      };
    }
    if (data) {
      slot.draggable = true;
      slot.ondragstart = e => {
        state.dragPayload = { zone: 'furnacePlayer', index: i };
        slot.classList.add('dragging'); hideTooltip();
        try { e.dataTransfer.setData('text/plain', `fp:${i}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
      };
      slot.ondragend = () => { slot.classList.remove('dragging'); state.dragPayload = null; };
    }
    dom.furnacePlayerGridEl.appendChild(slot);
  }
}

export function tickAllFurnaces(dt) {
  let uiDirty = false;
  for (const obj of state.world.objects) {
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
      if (state.activeFurnace === obj) uiDirty = true;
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

        if (Math.hypot(obj.x - state.player.x, obj.y - state.player.y) < 350) playSfx('cook');
        addParticles(obj.x, obj.y - 6, '#ffd166', 6, true);
        if (state.activeFurnace === obj) uiDirty = true;
      }
    } else if (!canCookInput || !outputHasSpace) {
      obj.cookProgress = 0;
    }
  }

  if (state.furnaceFeedbackTimer > 0) {
    state.furnaceFeedbackTimer -= dt;
    if (state.furnaceFeedbackTimer <= 0 && dom.furnaceFeedbackEl) dom.furnaceFeedbackEl.classList.add('hidden');
  }
  if (state.activeFurnace) {
    if (uiDirty) renderFurnaceUI();
    else {
      state.furnaceUiTimer -= dt;
      if (state.furnaceUiTimer <= 0) { updateFurnaceProgressBars(); state.furnaceUiTimer = 0.08; }
    }
  }
}

export function showPurifierFeedback(msg) {
  if (!dom.purifierFeedbackEl) return;
  dom.purifierFeedbackEl.textContent = msg;
  dom.purifierFeedbackEl.classList.remove('hidden');
  state.purifierFeedbackTimer = 2.6;
}

export function openPurifierModal(purifier) {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.activePurifier = purifier;
  mouse.down = false;
  if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
  dom.purifierOverlay.classList.remove('hidden');
  renderPurifierUI();
}

export function closePurifierModal() {
  state.activePurifier = null; hideTooltip();
  dom.purifierOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function updatePurifierProgressBars() {
  if (!state.activePurifier) return;
  const p = state.activePurifier;
  const flamePct = p.burnMax > 0 ? Math.min(100, (p.burnRemaining / p.burnMax) * 100) : 0;
  const progPct = Math.min(100, ((p.purifyProgress || 0) / PURIFY_TIME_PER_ITEM) * 100);
  dom.purifierFlameFillEl.style.width = `${flamePct}%`;
  dom.purifierProgFillEl.style.width = `${progPct}%`;
  if (p.burnRemaining > 0) {
    dom.purifierStatusTxtEl.textContent = `Actif (${Math.ceil(p.burnRemaining)}s)`;
    dom.purifierStatusTxtEl.style.color = '';
  } else if (p.input && !p.fuel) {
    dom.purifierStatusTxtEl.textContent = 'Combustible requis';
    dom.purifierStatusTxtEl.style.color = '#ffb142';
  } else {
    dom.purifierStatusTxtEl.textContent = 'Eteint';
    dom.purifierStatusTxtEl.style.color = '';
  }
}

export function renderPurifierUI() {
  if (!state.activePurifier) return;
  const p = state.activePurifier;

  renderSlotContent(dom.purifierInputSlotEl, p.input, 38);
  renderSlotContent(dom.purifierFuelSlotEl, p.fuel, 38);
  renderSlotContent(dom.purifierOutputSlotEl, p.output, 38);
  updatePurifierProgressBars();

  dom.purifierInputSlotEl.onclick = () => {
    if (!p.input) return;
    const added = addItem(p.input.id, p.input.count);
    if (added > 0) {
      p.input.count -= added;
      if (p.input.count <= 0) { p.input = null; p.purifyProgress = 0; }
      playSfx('place'); renderPurifierUI(); saveCurrentSurvival();
    }
  };
  dom.purifierFuelSlotEl.onclick = () => {
    if (!p.fuel) return;
    const added = addItem(p.fuel.id, p.fuel.count);
    if (added > 0) {
      p.fuel.count -= added;
      if (p.fuel.count <= 0) p.fuel = null;
      playSfx('place'); renderPurifierUI(); saveCurrentSurvival();
    }
  };
  dom.purifierOutputSlotEl.onclick = () => {
    if (!p.output) return;
    const added = addItem(p.output.id, p.output.count);
    if (added > 0) {
      p.output.count -= added;
      if (p.output.count <= 0) p.output = null;
      playSfx('craft'); renderPurifierUI(); saveCurrentSurvival();
    }
  };

  const wirePurifierDropTarget = (el, targetType) => {
    el.ondragover = e => {
      if (!state.dragPayload || state.dragPayload.zone !== 'purifierPlayer') return;
      e.preventDefault();
      el.classList.add('drag-over');
    };
    el.ondragleave = () => el.classList.remove('drag-over');
    el.ondrop = e => {
      e.preventDefault();
      el.classList.remove('drag-over');
      const pl = state.dragPayload;
      state.dragPayload = null;
      if (!pl || pl.zone !== 'purifierPlayer') return;
      const data = state.player.slots[pl.index];
      if (!data) return;
      if (targetType === 'input') {
        if (!PURIFIER_MAP[data.id]) { playSfx('denied'); showPurifierFeedback('Inserez une gourde d eau salee ici.'); return; }
        if (!p.input) {
          p.input = { id: data.id, count: 1 };
          consumeItem(data.id, 1, pl.index);
          playSfx('place'); if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
          renderPurifierUI(); saveCurrentSurvival();
        } else { playSfx('denied'); showPurifierFeedback('Une gourde salee est deja dans le Purificateur.'); }
      } else {
        if (!PURIFIER_FUEL_VALUES[data.id]) { playSfx('denied'); showPurifierFeedback('Inserez du Bois ou du Charbon comme combustible.'); return; }
        if (!p.fuel) {
          p.fuel = { id: data.id, count: data.count };
          consumeItem(data.id, data.count, pl.index);
          playSfx('fire'); if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
          renderPurifierUI(); saveCurrentSurvival();
        } else if (p.fuel.id === data.id) {
          const maxStack = ITEMS[data.id].maxStack || 64;
          const take = Math.min(data.count, maxStack - p.fuel.count);
          if (take > 0) {
            p.fuel.count += take; consumeItem(data.id, take, pl.index);
            playSfx('fire'); renderPurifierUI(); saveCurrentSurvival();
          } else { playSfx('denied'); showPurifierFeedback('Case Combustible pleine.'); }
        } else { playSfx('denied'); showPurifierFeedback('Case Combustible occupee par un autre combustible.'); }
      }
    };
  };
  wirePurifierDropTarget(dom.purifierInputSlotEl, 'input');
  wirePurifierDropTarget(dom.purifierFuelSlotEl, 'fuel');

  dom.purifierPlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = state.player.slots[i];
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
            playSfx('place');
            if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
            renderPurifierUI(); saveCurrentSurvival();
          } else {
            playSfx('denied');
            showPurifierFeedback("Une gourde salee est deja dans le Purificateur.");
          }
        } else if (isFuel) {
          const amount = e.shiftKey ? data.count : 1;
          if (!p.fuel) {
            p.fuel = { id: data.id, count: amount };
            consumeItem(data.id, amount, i);
            playSfx('fire');
            if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
            renderPurifierUI(); saveCurrentSurvival();
          } else if (p.fuel.id === data.id) {
            const maxStack = ITEMS[data.id].maxStack || 64;
            const take = Math.min(amount, maxStack - p.fuel.count);
            if (take > 0) {
              p.fuel.count += take;
              consumeItem(data.id, take, i);
              playSfx('fire');
              if (dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
              renderPurifierUI(); saveCurrentSurvival();
            } else {
              playSfx('denied');
              showPurifierFeedback('Case Combustible pleine.');
            }
          } else {
            playSfx('denied');
            showPurifierFeedback('Case Combustible occupee par un autre combustible.');
          }
        } else {
          playSfx('denied');
          showPurifierFeedback('Inserez une gourde d eau salee ou du Bois / Charbon.');
        }
      };
    }
    if (data) {
      slot.draggable = true;
      slot.ondragstart = e => {
        state.dragPayload = { zone: 'purifierPlayer', index: i };
        slot.classList.add('dragging'); hideTooltip();
        try { e.dataTransfer.setData('text/plain', `pp:${i}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
      };
      slot.ondragend = () => { slot.classList.remove('dragging'); state.dragPayload = null; };
    }
    dom.purifierPlayerGridEl.appendChild(slot);
  }
}

export function tickAllPurifiers(dt) {
  let uiDirty = false;
  for (const obj of state.world.objects) {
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
      if (state.activePurifier === obj) uiDirty = true;
    }

    if (obj.burnRemaining > 0 && canPurify && outputHasSpace) {
      obj.purifyProgress = (obj.purifyProgress || 0) + dt;
      if (obj.purifyProgress >= PURIFY_TIME_PER_ITEM) {
        obj.purifyProgress = 0;
        obj.input.count -= 1;
        if (obj.input.count <= 0) obj.input = null;
        obj.output = { id: targetOutId, count: 1 };
        discoverCodexEntry(targetOutId);
        if (Math.hypot(obj.x - state.player.x, obj.y - state.player.y) < 350) playSfx('fill');
        addParticles(obj.x, obj.y - 6, '#5ee3ff', 8, true);
        if (state.activePurifier === obj) uiDirty = true;
      }
    } else if (!canPurify || !outputHasSpace) {
      obj.purifyProgress = 0;
    }
  }

  if (state.purifierFeedbackTimer > 0) {
    state.purifierFeedbackTimer -= dt;
    if (state.purifierFeedbackTimer <= 0 && dom.purifierFeedbackEl) dom.purifierFeedbackEl.classList.add('hidden');
  }
  if (state.activePurifier) {
    if (uiDirty) renderPurifierUI();
    else {
      state.purifierUiTimer -= dt;
      if (state.purifierUiTimer <= 0) { updatePurifierProgressBars(); state.purifierUiTimer = 0.08; }
    }
  }
}

export function tickPurifyingCanteens(dt) {
  let completedDose = false;
  let anyActive = false;

  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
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
        addFloatingText(state.player.x, state.player.y - 26, '1 dose purifiee !', '#5ee3ff', true);
      }
    } else {
      s.purifyProgress = 0;
    }
  }

  if (completedDose) {
    refreshInventoryUI();
    saveCurrentSurvival();
  } else if (anyActive) {
    state.canteenUiTimer -= dt;
    if (state.canteenUiTimer <= 0) {
      state.canteenUiTimer = 0.15;
      document.querySelectorAll('.slot[data-slot-index]').forEach(el => {
        const idx = Number(el.dataset.slotIndex);
        const s = state.player.slots[idx];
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

export function sortChest() {
  if (!state.activeChest) return;
  const items = [];
  for (let i = 0; i < state.activeChest.items.length; i++) {
    const s = state.activeChest.items[i];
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
  for (let i = 0; i < state.activeChest.items.length; i++) state.activeChest.items[i] = items[i] || null;
  state.chestPicked = null;
  playSfx('place');
  renderChestUI();
  saveCurrentSurvival();
}

export function depositDuplicatesToChest() {
  if (!state.activeChest) return;
  const chestIds = new Set();
  for (const s of state.activeChest.items) if (s) chestIds.add(s.id);
  if (chestIds.size === 0) {
    playSfx('denied');
    addFloatingText(state.player.x, state.player.y - 24, 'Aucun doublon dans ce coffre', '#cbb9a8', true);
    return;
  }

  let movedTotal = 0;
  // Depose uniquement depuis le sac (slots 6..23) pour ne pas vider la barre rapide
  for (let i = 6; i < 24; i++) {
    const src = state.player.slots[i];
    if (!src || !chestIds.has(src.id)) continue;
    const maxStack = ITEMS[src.id]?.maxStack || 64;
    let rem = src.count;

    // 1. Completer les piles existantes dans le coffre
    for (const dst of state.activeChest.items) {
      if (rem <= 0) break;
      if (dst && dst.id === src.id && dst.count < maxStack) {
        const take = Math.min(rem, maxStack - dst.count);
        dst.count += take;
        rem -= take;
        movedTotal += take;
      }
    }
    // 2. Utiliser un slot libre du coffre si meme type deja present
    for (let c = 0; c < state.activeChest.items.length && rem > 0; c++) {
      if (!state.activeChest.items[c]) {
        const take = Math.min(rem, maxStack);
        state.activeChest.items[c] = { ...src, count: take };
        rem -= take;
        movedTotal += take;
      }
    }

    if (rem <= 0) state.player.slots[i] = null;
    else src.count = rem;
  }

  if (movedTotal > 0) {
    playSfx('chest');
    addFloatingText(state.player.x, state.player.y - 24, `${movedTotal} objet(s) range(s)`, '#72e69b');
    renderChestUI();
    refreshInventoryUI();
    saveCurrentSurvival();
  } else {
    playSfx('denied');
    addFloatingText(state.player.x, state.player.y - 24, 'Rien a ranger (ou coffre plein)', '#cbb9a8', true);
  }
}

export function openChestModal(chest) {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.activeChest = chest;
  if (!Array.isArray(state.activeChest.items)) state.activeChest.items = Array(18).fill(null);
  state.chestPicked = null;
  mouse.down = false;
  playSfx('chest');
  dom.chestOverlay.classList.remove('hidden');
  renderChestUI();
}

export function closeChestModal() {
  state.activeChest = null; state.chestPicked = null; hideTooltip();
  dom.chestOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function handleChestSlotClick(zone, index, isShift) {
  if (!state.activeChest) return;
  const srcArr = zone === 'chest' ? state.activeChest.items : state.player.slots;
  const dstArr = zone === 'chest' ? state.player.slots : state.activeChest.items;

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
    state.chestPicked = null;
    renderChestUI();
    refreshInventoryUI();
    saveCurrentSurvival();
    return;
  }

  if (!state.chestPicked) {
    if (srcArr[index]) { state.chestPicked = { zone, index }; renderChestUI(); }
    return;
  }
  if (state.chestPicked.zone === zone && state.chestPicked.index === index) {
    state.chestPicked = null; renderChestUI(); return;
  }

  const fromArr = state.chestPicked.zone === 'chest' ? state.activeChest.items : state.player.slots;
  const from = fromArr[state.chestPicked.index];
  const to = srcArr[index];

  if (from && to && from.id === to.id) {
    const maxStack = ITEMS[from.id].maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move; from.count -= move;
      if (from.count <= 0) fromArr[state.chestPicked.index] = null;
      state.chestPicked = null; playSfx('place'); renderChestUI(); refreshInventoryUI(); saveCurrentSurvival();
      return;
    }
  }

  srcArr[index] = from;
  fromArr[state.chestPicked.index] = to;
  state.chestPicked = null;
  playSfx('place');
  renderChestUI();
  refreshInventoryUI();
  saveCurrentSurvival();
}

function moveChestDrop(srcZone, srcIdx, dstZone, dstIdx) {
  if (!state.activeChest) return;
  if (srcZone === dstZone && srcIdx === dstIdx) return;
  const srcArr = srcZone === 'chest' ? state.activeChest.items : state.player.slots;
  const dstArr = dstZone === 'chest' ? state.activeChest.items : state.player.slots;
  const from = srcArr[srcIdx];
  if (!from) return;
  const to = dstArr[dstIdx];
  if (to && from.id === to.id) {
    const maxStack = ITEMS[from.id]?.maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move; from.count -= move;
      if (from.count <= 0) srcArr[srcIdx] = null;
      state.chestPicked = null;
      playSfx('place'); renderChestUI(); refreshInventoryUI(); saveCurrentSurvival();
      return;
    }
  }
  dstArr[dstIdx] = from;
  srcArr[srcIdx] = to || null;
  state.chestPicked = null;
  playSfx('place'); renderChestUI(); refreshInventoryUI(); saveCurrentSurvival();
}

function wireChestDrag(slot, zone, index, hasItem) {
  slot.draggable = Boolean(hasItem);
  slot.ondragstart = e => {
    if (!hasItem) { e.preventDefault(); return; }
    state.dragPayload = { zone, index };
    state.chestPicked = null;
    slot.classList.add('dragging');
    hideTooltip();
    try { e.dataTransfer.setData('text/plain', `${zone}:${index}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
  };
  slot.ondragend = () => {
    slot.classList.remove('dragging');
    state.dragPayload = null;
  };
  slot.ondragover = e => {
    if (!state.dragPayload || (state.dragPayload.zone !== 'chest' && state.dragPayload.zone !== 'player')) return;
    e.preventDefault();
    slot.classList.add('drag-over');
  };
  slot.ondragleave = () => slot.classList.remove('drag-over');
  slot.ondrop = e => {
    e.preventDefault();
    slot.classList.remove('drag-over');
    const p = state.dragPayload;
    state.dragPayload = null;
    if (p && (p.zone === 'chest' || p.zone === 'player')) moveChestDrop(p.zone, p.index, zone, index);
  };
}

function checkTreasureChestEmptied() {
  const chest = state.activeChest;
  if (!chest || !chest.isTreasure || chest.mapTorn) return;
  if (chest.items.some(Boolean)) return;
  chest.mapTorn = true;
  // Supprimer la carte au tresor correspondante et jouer l'animation de dechirure !
  let removed = false;
  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
    if (s && s.id === 'treasure_map' && (!chest.treasureId || s.treasureId === chest.treasureId || s.found)) {
      state.player.slots[i] = null;
      removed = true;
      break;
    }
  }
  if (removed) {
    if (state.activeMap) {
      state.activeMap = null;
      if (dom.mapOverlay) dom.mapOverlay.classList.add('hidden');
    }
    playSfx('tear');
    if (dom.mapTearFx) {
      dom.mapTearFx.classList.remove('hidden', 'active');
      void dom.mapTearFx.offsetWidth;
      dom.mapTearFx.classList.add('active');
      setTimeout(() => {
        dom.mapTearFx.classList.add('hidden');
        dom.mapTearFx.classList.remove('active');
      }, 1250);
    }
    refreshInventoryUI();
    saveCurrentSurvival();
  }
}

export function renderChestUI() {
  checkTreasureChestEmptied();
  if (!state.activeChest) return;
  dom.chestGridEl.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (state.chestPicked && state.chestPicked.zone === 'chest' && state.chestPicked.index === i) slot.classList.add('picked');
    renderSlotContent(slot, state.activeChest.items[i], 36);
    slot.onclick = e => handleChestSlotClick('chest', i, e.shiftKey);
    slot.onmousedown = e => {
      if (e.button === 1) { e.preventDefault(); handleChestSlotClick('chest', i, true); }
    };
    slot.onauxclick = e => { if (e.button === 1) e.preventDefault(); };
    slot.ondblclick = () => handleChestSlotClick('chest', i, true);
    wireChestDrag(slot, 'chest', i, Boolean(state.activeChest.items[i]));
    dom.chestGridEl.appendChild(slot);
  }

  dom.chestPlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (state.chestPicked && state.chestPicked.zone === 'player' && state.chestPicked.index === i) slot.classList.add('picked');
    renderSlotContent(slot, state.player.slots[i], 36);
    if (i < 6) {
      const keyLabel = document.createElement('span');
      keyLabel.className = 'slot-key'; keyLabel.textContent = i + 1;
      slot.appendChild(keyLabel);
    }
    slot.onclick = e => handleChestSlotClick('player', i, e.shiftKey);
    slot.onmousedown = e => {
      if (e.button === 1) { e.preventDefault(); handleChestSlotClick('player', i, true); }
    };
    slot.onauxclick = e => { if (e.button === 1) e.preventDefault(); };
    slot.ondblclick = () => handleChestSlotClick('player', i, true);
    wireChestDrag(slot, 'player', i, Boolean(state.player.slots[i]));
    dom.chestPlayerGridEl.appendChild(slot);
  }
}

export function openCorpseModal(corpse) {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.activeCorpse = corpse; mouse.down = false;
  dom.corpseOverlay.classList.remove('hidden');
  renderCorpseUI();
}

export function closeCorpseModal() {
  state.activeCorpse = null; hideTooltip();
  dom.corpseOverlay.classList.add('hidden');
}

export function renderCorpseUI() {
  if (!state.activeCorpse) return;
  dom.corpseGrid.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = state.activeCorpse.items[i];
    if (data && ITEMS[data.id]) {
      renderSlotContent(slot, data, 34);
      slot.onclick = () => {
        const added = addItem(data.id, data.count);
        if (added > 0) {
          data.count -= added;
          if (data.count <= 0) state.activeCorpse.items.splice(i, 1);
          playSfx('place'); checkCorpseEmpty();
        } else {
          playSfx('denied');
          addFloatingText(state.player.x, state.player.y - 24, 'Inventaire plein', '#ff7675');
        }
      };
    }
    dom.corpseGrid.appendChild(slot);
  }
}

export function takeAllFromCorpse() {
  if (!state.activeCorpse) return;
  let tookAny = false;
  for (let i = state.activeCorpse.items.length - 1; i >= 0; i--) {
    const data = state.activeCorpse.items[i];
    const added = addItem(data.id, data.count);
    if (added > 0) {
      tookAny = true; data.count -= added;
      if (data.count <= 0) state.activeCorpse.items.splice(i, 1);
    }
  }
  if (tookAny) { playSfx('craft'); addFloatingText(state.player.x, state.player.y - 26, 'Equipement recupere', '#72e69b'); }
  else { playSfx('denied'); }
  checkCorpseEmpty();
}

export function checkCorpseEmpty() {
  if (!state.activeCorpse) return;
  if (state.activeCorpse.items.length === 0) {
    const idx = state.world.corpses.indexOf(state.activeCorpse);
    if (idx !== -1) state.world.corpses.splice(idx, 1);
    closeCorpseModal(); saveCurrentSurvival();
  } else { renderCorpseUI(); }
}

// ==================== FOURNEAU DE FUSION (MATERIAUX : SABLE -> VERRE, HORS NOURRITURE) ====================
export function showSmelterFeedback(msg) {
  if (!dom.smelterFeedbackEl) return;
  dom.smelterFeedbackEl.textContent = msg;
  dom.smelterFeedbackEl.classList.remove('hidden');
  state.smelterFeedbackTimer = 2.6;
}

export function openSmelterModal(smelter) {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.activeSmelter = smelter;
  mouse.down = false;
  if (dom.smelterFeedbackEl) dom.smelterFeedbackEl.classList.add('hidden');
  if (dom.smelterOverlay) dom.smelterOverlay.classList.remove('hidden');
  renderSmelterUI();
}

export function closeSmelterModal() {
  state.activeSmelter = null;
  hideTooltip();
  if (dom.smelterOverlay) dom.smelterOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function updateSmelterProgressBars() {
  const f = state.activeSmelter;
  if (!f || !dom.smelterFlameFillEl) return;
  const flamePct = f.burnMax > 0 ? Math.min(100, (f.burnRemaining / f.burnMax) * 100) : 0;
  const cookPct = Math.min(100, ((f.smeltProgress || 0) / SMELT_TIME_PER_ITEM) * 100);
  dom.smelterFlameFillEl.style.height = `${flamePct}%`;
  dom.smelterCookFillEl.style.width = `${cookPct}%`;
  if (f.burnRemaining > 0) {
    dom.smelterStatusTxtEl.textContent = `Allume (${Math.ceil(f.burnRemaining)}s)`;
    dom.smelterStatusTxtEl.style.color = '';
  } else if (f.input && !f.fuel) {
    dom.smelterStatusTxtEl.textContent = 'Combustible requis';
    dom.smelterStatusTxtEl.style.color = '#ffb142';
  } else {
    dom.smelterStatusTxtEl.textContent = 'Eteint';
    dom.smelterStatusTxtEl.style.color = '';
  }
}

export function renderSmelterUI() {
  if (!state.activeSmelter) return;
  const f = state.activeSmelter;

  renderSlotContent(dom.smelterInputSlotEl, f.input, 38);
  renderSlotContent(dom.smelterFuelSlotEl, f.fuel, 38);
  renderSlotContent(dom.smelterOutputSlotEl, f.output, 38);
  updateSmelterProgressBars();

  dom.smelterInputSlotEl.onclick = () => {
    if (!f.input) return;
    const added = addItem(f.input.id, f.input.count);
    if (added > 0) {
      f.input.count -= added;
      if (f.input.count <= 0) { f.input = null; f.smeltProgress = 0; }
      playSfx('place'); renderSmelterUI(); saveCurrentSurvival();
    }
  };
  dom.smelterFuelSlotEl.onclick = () => {
    if (!f.fuel) return;
    const added = addItem(f.fuel.id, f.fuel.count);
    if (added > 0) {
      f.fuel.count -= added;
      if (f.fuel.count <= 0) f.fuel = null;
      playSfx('place'); renderSmelterUI(); saveCurrentSurvival();
    }
  };
  dom.smelterOutputSlotEl.onclick = () => {
    if (!f.output) return;
    const added = addItem(f.output.id, f.output.count);
    if (added > 0) {
      f.output.count -= added;
      if (f.output.count <= 0) f.output = null;
      playSfx('craft'); renderSmelterUI(); saveCurrentSurvival();
    }
  };

  const insertSmeltItem = (data, slotIdx, amount, targetType) => {
    if (targetType === 'input') {
      if (!SMELTER_MAP[data.id]) {
        playSfx('denied');
        showSmelterFeedback('Le Fourneau fond uniquement des materiaux (Sable, etc.), pas de nourriture.');
        return;
      }
      if (!f.input) {
        f.input = { id: data.id, count: amount };
        consumeItem(data.id, amount, slotIdx);
        playSfx('place'); if (dom.smelterFeedbackEl) dom.smelterFeedbackEl.classList.add('hidden');
        renderSmelterUI(); saveCurrentSurvival();
      } else if (f.input.id === data.id) {
        const maxStack = ITEMS[data.id].maxStack || 64;
        const take = Math.min(amount, maxStack - f.input.count);
        if (take > 0) {
          f.input.count += take; consumeItem(data.id, take, slotIdx);
          playSfx('place'); renderSmelterUI(); saveCurrentSurvival();
        } else { playSfx('denied'); showSmelterFeedback("Case 'A fondre' pleine."); }
      } else {
        playSfx('denied');
        showSmelterFeedback(`Case occupee par ${ITEMS[f.input.id]?.name || 'un autre materiau'}.`);
      }
    } else {
      if (!SMELTER_FUEL_VALUES[data.id]) {
        playSfx('denied'); showSmelterFeedback('Inserez du Bois ou du Charbon comme combustible.'); return;
      }
      if (!f.fuel) {
        f.fuel = { id: data.id, count: amount };
        consumeItem(data.id, amount, slotIdx);
        playSfx('fire'); if (dom.smelterFeedbackEl) dom.smelterFeedbackEl.classList.add('hidden');
        renderSmelterUI(); saveCurrentSurvival();
      } else if (f.fuel.id === data.id) {
        const maxStack = ITEMS[data.id].maxStack || 64;
        const take = Math.min(amount, maxStack - f.fuel.count);
        if (take > 0) {
          f.fuel.count += take; consumeItem(data.id, take, slotIdx);
          playSfx('fire'); renderSmelterUI(); saveCurrentSurvival();
        } else { playSfx('denied'); showSmelterFeedback('Case Combustible pleine.'); }
      } else {
        playSfx('denied'); showSmelterFeedback('Case Combustible occupee par un autre combustible.');
      }
    }
  };

  const wireDrop = (el, tType) => {
    el.ondragover = e => {
      if (!state.dragPayload || state.dragPayload.zone !== 'smelterPlayer') return;
      e.preventDefault(); el.classList.add('drag-over');
    };
    el.ondragleave = () => el.classList.remove('drag-over');
    el.ondrop = e => {
      e.preventDefault(); el.classList.remove('drag-over');
      const p = state.dragPayload; state.dragPayload = null;
      if (!p || p.zone !== 'smelterPlayer') return;
      const d = state.player.slots[p.index];
      if (d) insertSmeltItem(d, p.index, d.count, tType);
    };
  };
  wireDrop(dom.smelterInputSlotEl, 'input');
  wireDrop(dom.smelterFuelSlotEl, 'fuel');

  dom.smelterPlayerGridEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const data = state.player.slots[i];
    if (data) {
      renderSlotContent(slot, data, 34);
      const isSmeltable = Boolean(SMELTER_MAP[data.id]);
      const isFuel = Boolean(SMELTER_FUEL_VALUES[data.id]);
      if (!isSmeltable && !isFuel) slot.style.opacity = '0.42';
      slot.draggable = true;
      slot.ondragstart = e => {
        state.dragPayload = { zone: 'smelterPlayer', index: i };
        slot.classList.add('dragging'); hideTooltip();
        try { e.dataTransfer.setData('text/plain', `sp:${i}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
      };
      slot.ondragend = () => { slot.classList.remove('dragging'); state.dragPayload = null; };
      slot.onclick = e => {
        const amt = e.shiftKey ? data.count : 1;
        if (isSmeltable) insertSmeltItem(data, i, amt, 'input');
        else if (isFuel) insertSmeltItem(data, i, amt, 'fuel');
        else { playSfx('denied'); showSmelterFeedback('Le Fourneau ne cuit pas la nourriture : inserez du Sable et du Bois/Charbon.'); }
      };
    }
    dom.smelterPlayerGridEl.appendChild(slot);
  }
}

export function tickAllSmelters(dt) {
  let uiDirty = false;
  for (const obj of state.world.objects) {
    if (obj.type !== 'smelter') continue;
    const outputId = obj.input ? SMELTER_MAP[obj.input.id] : null;
    const outMax = outputId ? (ITEMS[outputId].maxStack || 64) : 64;
    const canAcceptOut = outputId && (!obj.output || (obj.output.id === outputId && obj.output.count < outMax));

    if (obj.burnRemaining > 0) {
      obj.burnRemaining = Math.max(0, obj.burnRemaining - dt);
      if (Math.random() < dt * 4) addParticles(obj.x + (Math.random() - 0.5) * 10, obj.y - 16, '#ffb142', 1, true);
    }

    if (obj.burnRemaining <= 0 && canAcceptOut && obj.fuel && SMELTER_FUEL_VALUES[obj.fuel.id]) {
      const fVal = SMELTER_FUEL_VALUES[obj.fuel.id];
      obj.burnRemaining = fVal;
      obj.burnMax = fVal;
      obj.fuel.count -= 1;
      if (obj.fuel.count <= 0) obj.fuel = null;
      if (state.activeSmelter === obj) uiDirty = true;
    }

    if (obj.burnRemaining > 0 && canAcceptOut) {
      obj.smeltProgress = (obj.smeltProgress || 0) + dt;
      if (obj.smeltProgress >= SMELT_TIME_PER_ITEM) {
        obj.smeltProgress = 0;
        obj.input.count -= 1;
        if (obj.input.count <= 0) obj.input = null;
        if (!obj.output) obj.output = { id: outputId, count: 1 };
        else obj.output.count += 1;
        discoverCodexEntry(outputId);
        if (state.activeSmelter === obj) uiDirty = true;
      }
    } else if (!canAcceptOut) {
      obj.smeltProgress = 0;
    }
  }

  if (state.smelterFeedbackTimer > 0) {
    state.smelterFeedbackTimer -= dt;
    if (state.smelterFeedbackTimer <= 0 && dom.smelterFeedbackEl) dom.smelterFeedbackEl.classList.add('hidden');
  }
  if (state.activeSmelter) {
    if (uiDirty) renderSmelterUI();
    else {
      state.smelterUiTimer -= dt;
      if (state.smelterUiTimer <= 0) { updateSmelterProgressBars(); state.smelterUiTimer = 0.08; }
    }
  }
}

// ==================== MODAL TRANSFERT D'EAU (SEAU v0.13.5) ====================
export function openBucketTransferModal() {
  if (!dom.bucketTransferOverlay || !dom.bucketTransferList) return;
  closeAllModals();
  state.bucketTransferOpen = true;
  dom.bucketTransferOverlay.classList.remove('hidden');
  renderBucketTransferUI();
}

export function closeBucketTransferModal() {
  state.bucketTransferOpen = false;
  if (dom.bucketTransferOverlay) dom.bucketTransferOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function renderBucketTransferUI() {
  if (!dom.bucketTransferList) return;
  dom.bucketTransferList.innerHTML = '';
  const targets = [];
  for (let i = 0; i < state.player.slots.length; i++) {
    const s = state.player.slots[i];
    if (!s) continue;
    if (s.id === 'watering_can' || s.id === 'canteen_empty' || s.id === 'purifying_canteen' || s.id === 'big_canteen_0' || s.id === 'big_canteen_1' || s.id === 'big_canteen_2') {
      targets.push({ slotIdx: i, slot: s });
    }
  }
  if (targets.length === 0) {
    dom.bucketTransferList.innerHTML = '<div style="color:#94a3b8;font-size:0.86rem;">Aucun recipient compatible trouve.</div>';
    return;
  }
  for (const t of targets) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.28);';
    const left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:10px;';
    const iconBox = document.createElement('div');
    iconBox.style.cssText = 'width:34px;height:34px;position:relative;';
    renderSlotContent(iconBox, t.slot);
    const meta = document.createElement('div');
    const nm = ITEMS[t.slot.id]?.name || t.slot.id;
    let statusTxt = '';
    if (t.slot.id === 'watering_can') statusTxt = `Charges : ${t.slot.waterCharges || 0}/${ITEMS.watering_can.maxWaterCharges || 8}`;
    else if (t.slot.id === 'purifying_canteen') statusTxt = `Eau douce : ${t.slot.fresh || 0}/2`;
    else if (t.slot.id === 'big_canteen_0') statusTxt = 'Vide (0/2)';
    else if (t.slot.id === 'big_canteen_1') statusTxt = 'Mi-pleine (1/2)';
    else if (t.slot.id === 'big_canteen_2') statusTxt = 'Pleine (2/2)';
    else statusTxt = 'Vide';
    meta.innerHTML = `<div style="font-weight:700;font-size:0.9rem;color:#f8fafc;">${nm}</div><div style="font-size:0.78rem;color:#94a3b8;">${statusTxt}</div>`;
    left.appendChild(iconBox);
    left.appendChild(meta);

    const btn = document.createElement('button');
    btn.className = 'btn-primary';
    btn.style.cssText = 'padding:6px 12px;font-size:0.82rem;';
    btn.textContent = 'Transferer';
    btn.onclick = () => {
      const s = state.player.slots[t.slotIdx];
      if (!s) return;
      if (s.id === 'watering_can') {
        s.waterCharges = ITEMS.watering_can.maxWaterCharges || 8;
      } else if (s.id === 'canteen_empty') {
        s.id = 'canteen_full';
      } else if (s.id === 'purifying_canteen') {
        s.fresh = 2; s.salt = 0;
      } else if (s.id === 'big_canteen_0' || s.id === 'big_canteen_1') {
        s.id = 'big_canteen_2';
      }
      consumeItem('bucket_water', 1, state.player.selectedSlot);
      addItem('bucket_empty', 1);
      playSfx('drink');
      addFloatingText(state.player.x, state.player.y - 24, `Eau transferee -> ${nm}`, '#7dd3fc', true);
      closeBucketTransferModal();
      saveCurrentSurvival();
    };
    row.appendChild(left);
    row.appendChild(btn);
    dom.bucketTransferList.appendChild(row);
  }
}

// ==================== MODAL LIVRE INSCRIPTIBLE (v0.13.5) ====================
export function openBookModal(slotIdx) {
  const slot = state.player.slots[slotIdx];
  if (!slot || slot.id !== 'book_item' || !dom.bookOverlay) return;
  closeAllModals();
  state.bookModalItemSlot = slotIdx;
  state.bookPageIdx = 0;
  if (!Array.isArray(slot.writtenPages) || slot.writtenPages.length === 0) slot.writtenPages = [''];
  dom.bookOverlay.classList.remove('hidden');
  renderBookModalUI();
}

export function closeBookModal() {
  state.bookModalItemSlot = null;
  if (dom.bookOverlay) dom.bookOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function renderBookModalUI() {
  const slot = state.bookModalItemSlot !== null ? state.player.slots[state.bookModalItemSlot] : null;
  if (!slot) return;
  const pages = Array.isArray(slot.writtenPages) && slot.writtenPages.length > 0 ? slot.writtenPages : [''];
  slot.writtenPages = pages;
  const idx = Math.max(0, Math.min(pages.length - 1, state.bookPageIdx || 0));
  state.bookPageIdx = idx;
  if (dom.bookModalHeader) dom.bookModalHeader.textContent = slot.signed ? `LIVRE SIGNE — ${slot.writtenTitle || 'Sans titre'}` : 'CARNET / LIVRE';
  if (dom.bookTitleInput) {
    dom.bookTitleInput.value = slot.writtenTitle || '';
    dom.bookTitleInput.disabled = Boolean(slot.signed);
  }
  if (dom.bookPageInput) {
    dom.bookPageInput.value = pages[idx] || '';
    dom.bookPageInput.disabled = Boolean(slot.signed);
  }
  if (dom.bookPageLabel) dom.bookPageLabel.textContent = `Page ${idx + 1} / ${pages.length}`;
  if (dom.bookSaveBtn) dom.bookSaveBtn.classList.toggle('hidden', Boolean(slot.signed));
  if (dom.bookSignBtn) dom.bookSignBtn.classList.toggle('hidden', Boolean(slot.signed));
}

if (dom.bucketTransferClose) dom.bucketTransferClose.onclick = () => closeBucketTransferModal();
if (dom.bookClose) dom.bookClose.onclick = () => closeBookModal();
if (dom.bookPrevBtn) dom.bookPrevBtn.onclick = () => {
  const slot = state.bookModalItemSlot !== null ? state.player.slots[state.bookModalItemSlot] : null;
  if (!slot) return;
  if (!slot.signed && dom.bookPageInput) slot.writtenPages[state.bookPageIdx] = dom.bookPageInput.value;
  state.bookPageIdx = Math.max(0, (state.bookPageIdx || 0) - 1);
  renderBookModalUI();
};
if (dom.bookNextBtn) dom.bookNextBtn.onclick = () => {
  const slot = state.bookModalItemSlot !== null ? state.player.slots[state.bookModalItemSlot] : null;
  if (!slot) return;
  if (!slot.signed && dom.bookPageInput) slot.writtenPages[state.bookPageIdx] = dom.bookPageInput.value;
  if (state.bookPageIdx + 1 >= slot.writtenPages.length && !slot.signed && slot.writtenPages.length < 12) {
    slot.writtenPages.push('');
  }
  state.bookPageIdx = Math.min(slot.writtenPages.length - 1, (state.bookPageIdx || 0) + 1);
  renderBookModalUI();
};
if (dom.bookSaveBtn) dom.bookSaveBtn.onclick = () => {
  const slot = state.bookModalItemSlot !== null ? state.player.slots[state.bookModalItemSlot] : null;
  if (!slot || slot.signed) return;
  slot.writtenTitle = (dom.bookTitleInput?.value || '').trim();
  slot.writtenPages[state.bookPageIdx] = dom.bookPageInput?.value || '';
  playSfx('craft');
  addFloatingText(state.player.x, state.player.y - 24, 'Livre enregistre', '#e6d5bc', true);
  saveCurrentSurvival();
  closeBookModal();
};
if (dom.bookSignBtn) dom.bookSignBtn.onclick = () => {
  const slot = state.bookModalItemSlot !== null ? state.player.slots[state.bookModalItemSlot] : null;
  if (!slot || slot.signed) return;
  slot.writtenTitle = (dom.bookTitleInput?.value || '').trim() || 'Journal de Cinder';
  slot.writtenPages[state.bookPageIdx] = dom.bookPageInput?.value || '';
  slot.signed = true;
  playSfx('craft');
  addFloatingText(state.player.x, state.player.y - 24, `Livre signe : ${slot.writtenTitle}`, '#ffd27a', true);
  saveCurrentSurvival();
  renderBookModalUI();
};
