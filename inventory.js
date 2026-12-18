import { ITEMS, RECIPES, AUTO_PURIFY_TIME } from './data.js';
import { playSfx } from './audio.js';
import { drawItemSprite } from './sprites.js';
import { dom, state, callbacks, showTooltip, hideTooltip, addFloatingText } from './state.js';
import { discoverCodexEntry, unlockAchievement } from './codex.js';
import { showGameToast } from './toasts.js';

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
      const entry = { id, count: add };
      normalizeItemDurability(entry);
      arr[i] = entry; remaining -= add;
    }
  }
  return amount - remaining;
}

const BIG_CANTEEN_IDS_UNLOCK = ['big_canteen_0', 'big_canteen_salt_1', 'big_canteen_salt_2', 'big_canteen_1', 'big_canteen_2'];
const CANTEEN_IDS_UNLOCK = ['canteen_empty', 'canteen_salt', 'canteen_full'];
const SILENT_STARTER_RECIPES = new Set([
  'hand:workbench',
  'hand:wood_axe',
  'hand:wood_pick',
  'hand:wood_sword',
  'hand:wood_shovel',
  'workbench:stone_axe',
  'workbench:stone_pick'
]);

export function getRecipeKey(r) {
  return `${r.station}:${r.output}`;
}

export function isRecipeUnlocked(r) {
  if (state.isCurrentBasePlate) return true;
  const rKey = getRecipeKey(r);
  if (SILENT_STARTER_RECIPES.has(rKey)) {
    if (state.mode === 'playing') state.unlockedRecipes.add(rKey);
    return true;
  }
  if (r.output === 'flour' && !state.seenMaterials.has('wheat')) return false;
  if (state.unlockedRecipes.has(rKey)) return true;
  if (state.mode !== 'playing') return false;
  const hasCanteen = !r.anyCanteen || CANTEEN_IDS_UNLOCK.some(id => state.seenMaterials.has(id));
  const hasBigCanteen = !r.anyBigCanteen || BIG_CANTEEN_IDS_UNLOCK.some(id => state.seenMaterials.has(id));
  const hasAllMats = Object.keys(r.cost).every(k => state.seenMaterials.has(k));
  if (hasCanteen && hasBigCanteen && hasAllMats) {
    state.unlockedRecipes.add(rKey);
    return true;
  }
  return false;
}

export function checkRecipeUnlocksForItem(id) {
  if (!id || state.mode !== 'playing') return;
  state.seenMaterials.add(id);
  if (state.isCurrentBasePlate) return;
  let shownCount = 0;
  for (const r of RECIPES) {
    const rKey = getRecipeKey(r);
    if (state.unlockedRecipes.has(rKey)) continue;
    const hasCanteen = !r.anyCanteen || CANTEEN_IDS_UNLOCK.some(cid => state.seenMaterials.has(cid));
    const hasBigCanteen = !r.anyBigCanteen || BIG_CANTEEN_IDS_UNLOCK.some(cid => state.seenMaterials.has(cid));
    const hasAllMats = Object.keys(r.cost).every(k => state.seenMaterials.has(k));
    if (hasCanteen && hasBigCanteen && hasAllMats) {
      state.unlockedRecipes.add(rKey);
      if (!SILENT_STARTER_RECIPES.has(rKey) && shownCount < 3) {
        const outName = r.displayTitle || ITEMS[r.output]?.name || r.output;
        showGameToast('CRAFT DEBLOQUE', outName, r.output, 'craft');
        shownCount++;
      }
    }
  }
}

export function addItem(id, amount) {
  const added = addItemToArray(state.player.slots, id, amount);
  if (added > 0) {
    if (id === 'wheat_seed') {
      state.unlockedRecipes.add('workbench:stone_hoe');
      state.unlockedRecipes.add('workbench:flint_hoe');
    }
    if (id === 'wood') {
      state.unlockedRecipes.add('hand:wood_spear');
      state.unlockedRecipes.add('workbench:stone_spear');
      state.unlockedRecipes.add('workbench:flint_spear');
    }
    // Debloquer la recette de l'item lui-meme si on le trouve dans un coffre (ex: dague en silex)
    for (const r of RECIPES) {
      if (r.output === id) {
        const rk = getRecipeKey(r);
        if (!state.unlockedRecipes.has(rk)) {
          state.unlockedRecipes.add(rk);
          const outName = r.displayTitle || ITEMS[r.output]?.name || r.output;
          if (!SILENT_STARTER_RECIPES.has(rk)) {
            showGameToast('CRAFT DEBLOQUE', outName, r.output, 'craft');
          }
        }
      }
    }
    discoverCodexEntry(id);
    checkRecipeUnlocksForItem(id);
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

  if (item.maxDurability) {
    normalizeItemDurability(data);
    const ratio = Math.max(0, Math.min(1, data.durability / item.maxDurability));
    const dWrap = document.createElement('div');
    dWrap.className = 'slot-dur-bar';
    const dFill = document.createElement('div');
    dFill.className = 'slot-dur-fill';
    dFill.style.width = `${ratio * 100}%`;
    dFill.style.background = ratio > 0.5 ? '#5ee886' : ratio > 0.25 ? '#ffd166' : '#ff5e57';
    dWrap.appendChild(dFill);
    slotEl.appendChild(dWrap);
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
    const itemDef = ITEMS[src.id];
    if (itemDef && itemDef.type === 'armor' && itemDef.armorSlot && state.player.armor) {
      const prev = state.player.armor[itemDef.armorSlot];
      state.player.armor[itemDef.armorSlot] = src;
      state.player.slots[index] = prev || null;
      state.pickedSlotIndex = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
    const holdingSpear = state.player.heldItemId && ITEMS[state.player.heldItemId]?.weaponKind === 'spear';
    if (!holdingSpear && (src.id === 'torch' || src.id === 'bone_torch') && state.player.armor && !state.player.armor.offhand) {
      state.player.armor.offhand = { id: src.id, count: 1 };
      src.count -= 1;
      if (src.count <= 0) state.player.slots[index] = null;
      state.pickedSlotIndex = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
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
        if (!state.player.slots[i]) { state.player.slots[i] = { ...src }; src.count = 0; break; }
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

  renderSlotContent(slot, state.player.slots[index], isHudHotbar ? 48 : 36);

  if (index < 6) {
    const keyLabel = document.createElement('span');
    keyLabel.className = 'slot-key'; keyLabel.textContent = index + 1;
    slot.appendChild(keyLabel);
  }
  slot.onclick = e => {
    if (isHudHotbar) { state.player.selectedSlot = index; callbacks.refreshInventoryUI(); }
    else { handleSlotClick(index, e.shiftKey); }
  };

  if (!isHudHotbar) {
    const slotData = state.player.slots[index];
    slot.draggable = Boolean(slotData);
    slot.ondragstart = e => {
      if (!state.player.slots[index]) { e.preventDefault(); return; }
      state.dragPayload = { zone: 'player', index };
      state.pickedSlotIndex = null;
      slot.classList.add('dragging');
      hideTooltip();
      try { e.dataTransfer.setData('text/plain', `player:${index}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
    };
    slot.ondragend = () => {
      slot.classList.remove('dragging');
      state.dragPayload = null;
    };
    slot.ondragover = e => {
      if (!state.dragPayload) return;
      e.preventDefault();
      slot.classList.add('drag-over');
    };
    slot.ondragleave = () => slot.classList.remove('drag-over');
    slot.ondrop = e => {
      e.preventDefault();
      slot.classList.remove('drag-over');
      const payload = state.dragPayload;
      state.dragPayload = null;
      if (!payload) return;
      if (payload.zone === 'player') movePlayerSlot(payload.index, index);
      else if (payload.zone === 'armor') dropArmorToPlayerSlot(payload.armorKey, index);
    };
  }
  return slot;
}

export function normalizeItemDurability(slotObj) {
  if (!slotObj || !ITEMS[slotObj.id]) return slotObj;
  const maxD = ITEMS[slotObj.id].maxDurability;
  if (!maxD) {
    if (slotObj.durability !== undefined) delete slotObj.durability;
    return slotObj;
  }
  if (typeof slotObj.durability !== 'number' || Number.isNaN(slotObj.durability)) {
    slotObj.durability = maxD;
  } else {
    slotObj.durability = Math.max(0, Math.min(maxD, Math.round(slotObj.durability)));
  }
  return slotObj;
}

export function ensureDurabilityOnSlots(arr) {
  if (!Array.isArray(arr)) return;
  for (const s of arr) normalizeItemDurability(s);
}

export function ensurePlayerArmor() {
  if (!state.player) return;
  if (!state.player.armor || typeof state.player.armor !== 'object') {
    state.player.armor = { helmet: null, chestplate: null, leggings: null, offhand: null };
  }
  if (state.player.armor.offhand === undefined) state.player.armor.offhand = null;
  for (const k of ['helmet', 'chestplate', 'leggings']) {
    normalizeItemDurability(state.player.armor[k]);
  }
}

export function getArmorDefense() {
  ensurePlayerArmor();
  let total = 0;
  for (const k of ['helmet', 'chestplate', 'leggings']) {
    const piece = state.player.armor[k];
    if (piece && ITEMS[piece.id]?.defense) total += ITEMS[piece.id].defense;
  }
  return Math.min(0.60, total);
}

export function updateArmorHud() {
  const defPct = Math.round(getArmorDefense() * 100);
  if (dom.hudArmor) {
    dom.hudArmor.classList.toggle('hidden', defPct <= 0);
    dom.hudArmor.title = `Protection d'armure : -${defPct}% degats`;
  }
  if (dom.invArmorSummary) {
    dom.invArmorSummary.textContent = `(Protection : -${defPct}% degats)`;
  }
}

export function damageHeldTool(amount = 1) {
  const slot = state.player.slots[state.player.selectedSlot];
  if (!slot || !ITEMS[slot.id]?.maxDurability) return;
  normalizeItemDurability(slot);
  slot.durability -= amount;
  if (slot.durability <= 0) {
    const brokenName = ITEMS[slot.id].name;
    state.player.slots[state.player.selectedSlot] = null;
    playSfx('breakTool');
    addFloatingText(state.player.x, state.player.y - 28, `${brokenName} casse !`, '#ff5e57');
  }
  callbacks.refreshInventoryUI();
}

export function applyPlayerDamage(rawDmg) {
  ensurePlayerArmor();
  const def = getArmorDefense();
  const finalDmg = Math.max(1, Math.round(rawDmg * (1 - def)));
  state.player.hp = Math.max(0, state.player.hp - finalDmg);

  let brokeAny = false;
  for (const k of ['helmet', 'chestplate', 'leggings']) {
    const piece = state.player.armor[k];
    if (!piece || !ITEMS[piece.id]?.maxDurability) continue;
    normalizeItemDurability(piece);
    piece.durability -= 1;
    if (piece.durability <= 0) {
      addFloatingText(state.player.x, state.player.y - 34, `${ITEMS[piece.id].name} casse !`, '#ff5e57');
      state.player.armor[k] = null;
      brokeAny = true;
    }
  }
  if (brokeAny) {
    playSfx('breakTool');
    callbacks.refreshInventoryUI();
  }
  return finalDmg;
}

export function handleArmorSlotClick(armorKey) {
  ensurePlayerArmor();
  const current = state.player.armor[armorKey];

  if (state.pickedSlotIndex !== null) {
    const picked = state.player.slots[state.pickedSlotIndex];
    const item = picked ? ITEMS[picked.id] : null;
    const holdingSpearEquip = state.player.heldItemId && ITEMS[state.player.heldItemId]?.weaponKind === 'spear';
    if (armorKey === 'offhand' && !holdingSpearEquip && picked && (picked.id === 'torch' || picked.id === 'bone_torch')) {
      if (picked.count > 1) {
        picked.count -= 1;
        if (current) addItem(current.id, current.count || 1);
        state.player.armor.offhand = { id: picked.id, count: 1 };
      } else {
        state.player.armor.offhand = picked;
        state.player.slots[state.pickedSlotIndex] = current || null;
      }
      state.pickedSlotIndex = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
    if (item && item.type === 'armor' && item.armorSlot === armorKey) {
      state.player.armor[armorKey] = picked;
      state.player.slots[state.pickedSlotIndex] = current || null;
      state.pickedSlotIndex = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
    playSfx('denied');
    return;
  }

  if (current) {
    const emptyIdx = state.player.slots.findIndex(s => !s);
    if (emptyIdx !== -1) {
      state.player.slots[emptyIdx] = current;
      state.player.armor[armorKey] = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
    } else {
      playSfx('denied');
    }
  }
}

export function movePlayerSlot(fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
  const from = state.player.slots[fromIndex];
  if (!from) return;
  const to = state.player.slots[toIndex];
  if (to && from.id === to.id) {
    const maxStack = ITEMS[from.id]?.maxStack || 64;
    if (maxStack > 1 && to.count < maxStack) {
      const move = Math.min(from.count, maxStack - to.count);
      to.count += move;
      from.count -= move;
      if (from.count <= 0) state.player.slots[fromIndex] = null;
      state.pickedSlotIndex = null;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
  }
  state.player.slots[toIndex] = from;
  state.player.slots[fromIndex] = to || null;
  state.pickedSlotIndex = null;
  playSfx('place');
  callbacks.refreshInventoryUI();
}

export function dropPlayerToArmorSlot(fromIndex, armorKey) {
  ensurePlayerArmor();
  const src = state.player.slots[fromIndex];
  if (!src) return;
  const item = ITEMS[src.id];
  if (armorKey === 'offhand') {
    if (src.id !== 'torch' && src.id !== 'bone_torch') { playSfx('denied'); return; }
    const prev = state.player.armor.offhand;
    if (src.count > 1) {
      src.count -= 1;
      if (prev) addItem(prev.id, prev.count || 1);
      state.player.armor.offhand = { id: src.id, count: 1 };
    } else {
      state.player.armor.offhand = src;
      state.player.slots[fromIndex] = prev || null;
    }
    state.pickedSlotIndex = null;
    playSfx('place');
    callbacks.refreshInventoryUI();
    return;
  }
  if (!item || item.type !== 'armor' || item.armorSlot !== armorKey) {
    playSfx('denied');
    return;
  }
  const prev = state.player.armor[armorKey];
  state.player.armor[armorKey] = src;
  state.player.slots[fromIndex] = prev || null;
  state.pickedSlotIndex = null;
  playSfx('place');
  callbacks.refreshInventoryUI();
}

export function dropArmorToPlayerSlot(armorKey, toIndex) {
  ensurePlayerArmor();
  const equipped = state.player.armor[armorKey];
  if (!equipped) return;
  const dst = state.player.slots[toIndex];
  if (dst) {
    if (armorKey === 'offhand' && dst.id === equipped.id) {
      const maxStack = ITEMS[dst.id]?.maxStack || 64;
      if (dst.count < maxStack) {
        dst.count += 1;
        state.player.armor.offhand = null;
        playSfx('place');
        callbacks.refreshInventoryUI();
        return;
      }
    }
    const dstItem = ITEMS[dst.id];
    if (dstItem && dstItem.type === 'armor' && dstItem.armorSlot === armorKey) {
      state.player.armor[armorKey] = dst;
      state.player.slots[toIndex] = equipped;
      playSfx('place');
      callbacks.refreshInventoryUI();
      return;
    }
    playSfx('denied');
    return;
  }
  state.player.slots[toIndex] = equipped;
  state.player.armor[armorKey] = null;
  playSfx('place');
  callbacks.refreshInventoryUI();
}

// ==================== SYSTEME DE DROP D'ITEMS (FLOTTANTS + DESPAWN 10s) ====================
export function spawnDroppedItemAt(slotData, originX, originY, fixedAngle = null, minDist = 14, maxDist = 30) {
  if (!slotData || !ITEMS[slotData.id] || !state.world) return null;
  if (!Array.isArray(state.world.droppedItems)) state.world.droppedItems = [];
  const ang = fixedAngle !== null ? fixedAngle : (Math.random() * Math.PI * 2);
  const dist = minDist + Math.random() * Math.max(0, maxDist - minDist);
  const dropEntry = {
    id: 'drop_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
    x: originX + Math.cos(ang) * dist,
    y: originY + Math.sin(ang) * dist,
    item: { ...slotData },
    life: 10.0,
    maxLife: 10.0,
    pickupDelay: 0.75,
    bobPhase: Math.random() * Math.PI * 2
  };
  state.world.droppedItems.push(dropEntry);
  return dropEntry;
}

export function spawnDroppedItem(slotData) {
  if (!slotData || !ITEMS[slotData.id] || !state.world || !state.player) return null;
  const ang = (state.player.angle || 0) + (Math.random() - 0.5) * 0.28;
  const entry = spawnDroppedItemAt(slotData, state.player.x, state.player.y, ang, 64, 82);
  if (entry) entry.pickupDelay = 1.25;
  return entry;
}

export function dropInventorySlot(slotIndex) {
  if (!state.player || slotIndex < 0 || slotIndex >= state.player.slots.length) return false;
  const slotData = state.player.slots[slotIndex];
  if (!slotData) return false;
  state.player.slots[slotIndex] = null;
  if (state.pickedSlotIndex === slotIndex) state.pickedSlotIndex = null;
  spawnDroppedItem(slotData);
  playSfx('place');
  const qtyTxt = slotData.count > 1 ? ` x${slotData.count}` : '';
  addFloatingText(state.player.x, state.player.y - 26, `Jete : ${ITEMS[slotData.id]?.name || slotData.id}${qtyTxt}`, '#e6d2b5', true);
  callbacks.refreshInventoryUI();
  return true;
}

export function dropHeldItem() {
  if (state.mode !== 'playing' || state.paused || state.isDead) return false;
  if (state.invOpen || state.activeFurnace || state.activeSmelter || state.activePurifier || state.activeChest || state.activeCorpse || state.bestiaryOpen || state.worldMapOpen) return false;
  return dropInventorySlot(state.player.selectedSlot);
}

export function addExistingSlotObject(slotObj) {
  if (!slotObj || !ITEMS[slotObj.id]) return false;
  const maxStack = ITEMS[slotObj.id].maxStack || 64;
  if (maxStack > 1 && slotObj.durability === undefined && slotObj.fresh === undefined && slotObj.tx === undefined) {
    const added = addItem(slotObj.id, slotObj.count);
    slotObj.count -= added;
    return slotObj.count <= 0;
  }
  const emptyIdx = state.player.slots.findIndex(s => !s);
  if (emptyIdx === -1) return false;
  state.player.slots[emptyIdx] = { ...slotObj };
  discoverCodexEntry(slotObj.id);
  checkRecipeUnlocksForItem(slotObj.id);
  callbacks.refreshInventoryUI();
  return true;
}
