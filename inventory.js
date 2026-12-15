import { ITEMS, AUTO_PURIFY_TIME } from './data.js';
import { playSfx } from './audio.js';
import { drawItemSprite } from './sprites.js';
import { state, callbacks, showTooltip, hideTooltip } from './state.js';
import { discoverCodexEntry, unlockAchievement } from './codex.js';

export function countItem(id) {
  let total = 0;
  for (const s of state.player.slots) if (s && s.id === id) total += s.count;
  return total;
}

export function addItemToArray(arr, id, amount) {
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

export function addItem(id, amount) {
  const added = addItemToArray(state.player.slots, id, amount);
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
  callbacks.refreshInventoryUI();
  return added;
}

export function consumeItem(id, amount, preferredSlot = -1) {
  let remaining = amount;
  if (preferredSlot >= 0) {
    const s = state.player.slots[preferredSlot];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take; remaining -= take;
      if (s.count <= 0) state.player.slots[preferredSlot] = null;
    }
  }
  for (let i = 0; i < state.player.slots.length && remaining > 0; i++) {
    const s = state.player.slots[i];
    if (s && s.id === id) {
      const take = Math.min(remaining, s.count);
      s.count -= take; remaining -= take;
      if (s.count <= 0) state.player.slots[i] = null;
    }
  }
  callbacks.refreshInventoryUI();
}

export function renderSlotContent(slotEl, data, iconSize = 36) {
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
  if (data.id === 'bow' && state.player && state.player.slots) {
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

export function sortBackpack() {
  const bagItems = [];
  for (let i = 6; i < 24; i++) {
    const s = state.player.slots[i];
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
  for (let i = 6; i < 24; i++) state.player.slots[i] = bagItems[i - 6] || null;
  state.pickedSlotIndex = null;
  playSfx('place');
  callbacks.refreshInventoryUI();
}

export function handleSlotClick(index, isShift) {
  if (isShift) {
    const src = state.player.slots[index];
    if (!src) return;
    const isHotbar = index < 6;
    const start = isHotbar ? 6 : 0; const end = isHotbar ? 24 : 6;
    const maxStack = ITEMS[src.id].maxStack || 64;
    if (maxStack > 1) {
      for (let i = start; i < end && src.count > 0; i++) {
        const dst = state.player.slots[i];
        if (dst && dst.id === src.id && dst.count < maxStack) {
          const move = Math.min(src.count, maxStack - dst.count);
          dst.count += move; src.count -= move;
        }
      }
    }
    if (src.count > 0) {
      for (let i = start; i < end; i++) {
        if (!state.player.slots[i]) { state.player.slots[i] = { id: src.id, count: src.count }; src.count = 0; break; }
      }
    }
    if (src.count <= 0) state.player.slots[index] = null;
    state.pickedSlotIndex = null; callbacks.refreshInventoryUI(); return;
  }

  if (state.pickedSlotIndex === null) {
    if (state.player.slots[index]) { state.pickedSlotIndex = index; callbacks.refreshInventoryUI(); }
    return;
  }
  if (state.pickedSlotIndex === index) { state.pickedSlotIndex = null; callbacks.refreshInventoryUI(); return; }

  const from = state.player.slots[state.pickedSlotIndex];
  const to = state.player.slots[index];
  if (from && to && from.id === to.id) {
    const maxStack = ITEMS[from.id].maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move; from.count -= move;
      if (from.count <= 0) state.player.slots[state.pickedSlotIndex] = null;
      state.pickedSlotIndex = null; callbacks.refreshInventoryUI(); return;
    }
  }
  state.player.slots[index] = from; state.player.slots[state.pickedSlotIndex] = to;
  state.pickedSlotIndex = null; callbacks.refreshInventoryUI();
}

export function buildSlotElement(index, isHudHotbar = false) {
  const slot = document.createElement('div');
  slot.className = 'slot';
  slot.dataset.slotIndex = String(index);
  if (isHudHotbar && index === state.player.selectedSlot) slot.classList.add('active');
  if (!isHudHotbar && index === state.pickedSlotIndex) slot.classList.add('picked');

  renderSlotContent(slot, state.player.slots[index], isHudHotbar ? 32 : 36);

  if (index < 6) {
    const keyLabel = document.createElement('span');
    keyLabel.className = 'slot-key'; keyLabel.textContent = index + 1;
    slot.appendChild(keyLabel);
  }
  slot.onclick = e => {
    if (isHudHotbar) { state.player.selectedSlot = index; callbacks.refreshInventoryUI(); }
    else { handleSlotClick(index, e.shiftKey); }
  };
  return slot;
}
