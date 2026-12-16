import { ITEMS, RECIPES } from './data.js';
import { findNearestWorkbench } from './world.js';
import { playSfx } from './audio.js';
import { drawItemSprite, drawArmorPaperdoll } from './sprites.js';
import { dom, state, mouse, closeAllModals, hideTooltip, addFloatingText } from './state.js';
import { saveCurrentSurvival } from './saves.js';
import { countItem, addItem, consumeItem, buildSlotElement, renderSlotContent, ensurePlayerArmor, updateArmorHud, handleArmorSlotClick, dropPlayerToArmorSlot, isRecipeUnlocked, getRecipeKey } from './inventory.js';

export function openInventory(station = 'hand') {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.invOpen = true; state.invStation = station; mouse.down = false;
  const mem = state.uiMemory?.[station] || { view: 'craft', category: 'all' };
  state.invRightView = mem.view || 'craft';
  state.craftCategory = station === 'combiner' ? 'all' : (mem.category || 'all');

  document.querySelectorAll('.craft-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.cat === state.craftCategory));

  if (station === 'combiner') {
    dom.invTitle.textContent = 'COMBINEUR & INVENTAIRE';
    dom.craftSectionTitle.textContent = 'FUSION D OUTILS & OBJETS';
    dom.craftTabsEl.classList.add('hidden');
  } else if (station === 'workbench') {
    dom.invTitle.textContent = 'ETABLI & INVENTAIRE';
    dom.craftSectionTitle.textContent = 'ATELIER DE L ETABLI';
    dom.craftTabsEl.classList.remove('hidden');
  } else {
    dom.invTitle.textContent = 'INVENTAIRE & CRAFT RAPIDE';
    dom.craftSectionTitle.textContent = 'CRAFT A MAIN NUE';
    dom.craftTabsEl.classList.remove('hidden');
  }
  dom.invOverlay.classList.remove('hidden');
  refreshInventoryUI();
}

export function closeInventory() {
  state.invOpen = false; state.pickedSlotIndex = null; hideTooltip(); hideCraftHoverPopup();
  dom.invOverlay.classList.add('hidden');
  refreshInventoryUI();
}

export function refreshInventoryUI() {
  dom.hotbarEl.innerHTML = '';
  for (let i = 0; i < 6; i++) dom.hotbarEl.appendChild(buildSlotElement(i, true));
  updateArmorHud();
  if (!state.invOpen) return;

  dom.bagGrid.innerHTML = '';
  for (let i = 6; i < 24; i++) dom.bagGrid.appendChild(buildSlotElement(i, false));

  dom.invHotbarGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) dom.invHotbarGrid.appendChild(buildSlotElement(i, false));

  const showArmor = state.invRightView === 'armor';
  if (dom.invCraftPane) dom.invCraftPane.classList.toggle('hidden', showArmor);
  if (dom.invArmorPane) dom.invArmorPane.classList.toggle('hidden', !showArmor);
  if (dom.invRightModeLabel) {
    dom.invRightModeLabel.textContent = showArmor
      ? 'EQUIPEMENT & ARMURE'
      : (state.invStation === 'combiner' ? 'COMBINEUR' : state.invStation === 'workbench' ? 'ETABLI' : 'CRAFT RAPIDE');
  }

  if (dom.invDropBtn) dom.invDropBtn.classList.toggle('hidden', state.pickedSlotIndex === null || !state.player.slots[state.pickedSlotIndex]);
  ensurePlayerArmor();
  for (const [aKey, el] of [
    ['helmet', dom.armorSlotHelmet],
    ['chestplate', dom.armorSlotChestplate],
    ['leggings', dom.armorSlotLeggings],
    ['offhand', dom.armorSlotOffhand]
  ]) {
    if (!el) continue;
    const piece = state.player.armor[aKey];
    renderSlotContent(el, piece, 34);
    el.onclick = () => handleArmorSlotClick(aKey);
    el.draggable = Boolean(piece);
    el.ondragstart = e => {
      if (!state.player.armor[aKey]) { e.preventDefault(); return; }
      state.dragPayload = { zone: 'armor', armorKey: aKey };
      el.classList.add('dragging');
      hideTooltip();
      try { e.dataTransfer.setData('text/plain', `armor:${aKey}`); e.dataTransfer.effectAllowed = 'move'; } catch {}
    };
    el.ondragend = () => {
      el.classList.remove('dragging');
      state.dragPayload = null;
    };
    el.ondragover = e => {
      if (!state.dragPayload || state.dragPayload.zone !== 'player') return;
      e.preventDefault();
      el.classList.add('drag-over');
    };
    el.ondragleave = () => el.classList.remove('drag-over');
    el.ondrop = e => {
      e.preventDefault();
      el.classList.remove('drag-over');
      const payload = state.dragPayload;
      state.dragPayload = null;
      if (payload && payload.zone === 'player') {
        dropPlayerToArmorSlot(payload.index, aKey);
        saveCurrentSurvival();
      }
    };
  }
  if (dom.armorPaperdoll) drawArmorPaperdoll(dom.armorPaperdoll, state.player.armor);

  dom.craftList.innerHTML = '';
  const BIG_CANTEEN_IDS = ['big_canteen_0', 'big_canteen_salt_1', 'big_canteen_salt_2', 'big_canteen_1', 'big_canteen_2'];
  const haveCanteenGlobal = countItem('canteen_empty') + countItem('canteen_salt') + countItem('canteen_full');
  const haveBigCanteenGlobal = BIG_CANTEEN_IDS.reduce((acc, id) => acc + countItem(id), 0);
  const isRecipeCraftable = r => (
    (!r.anyCanteen || haveCanteenGlobal >= 1) &&
    (!r.anyBigCanteen || haveBigCanteenGlobal >= 1) &&
    Object.entries(r.cost).every(([k, v]) => countItem(k) >= v)
  );

  const visibleRecipes = RECIPES.filter(r => {
    if (!isRecipeUnlocked(r)) return false;
    if (state.invStation === 'combiner') return r.station === 'combiner';
    if (state.invStation === 'workbench') {
      if (r.station !== 'workbench' && r.station !== 'hand') return false;
    } else {
      if (r.station !== 'hand') return false;
    }
    if (state.craftCategory !== 'all' && r.category !== state.craftCategory) return false;
    return true;
  });

  visibleRecipes.sort((a, b) => {
    const ca = isRecipeCraftable(a) ? 1 : 0;
    const cb = isRecipeCraftable(b) ? 1 : 0;
    if (ca !== cb) return cb - ca;
    if (state.invStation === 'workbench' && a.station !== b.station) return a.station === 'workbench' ? -1 : 1;
    return 0;
  });

  if (visibleRecipes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'craft-empty-state';
    empty.textContent = state.invStation === 'hand'
      ? 'Recoltez du Bois pour debloquer vos premiers plans de fabrication.'
      : 'Aucun plan debloque dans cette categorie. Explorez et recoltez de nouveaux materiaux.';
    dom.craftList.appendChild(empty);
    return;
  }

  let selectedR = visibleRecipes.find(r => getRecipeKey(r) === state.selectedRecipeKey) || visibleRecipes[0];
  state.selectedRecipeKey = getRecipeKey(selectedR);

  const executeCraft = (r) => {
    if (!isRecipeCraftable(r)) { playSfx('denied'); return; }
    let outId = r.output;
    let carryFresh = 0;
    let carrySalt = 0;
    if (r.anyCanteen) {
      const cSlot = state.player.slots.find(s => s && (s.id === 'canteen_full' || s.id === 'canteen_salt' || s.id === 'canteen_empty'));
      if (cSlot) {
        if (cSlot.id === 'canteen_full') outId = 'big_canteen_1';
        else if (cSlot.id === 'canteen_salt') outId = 'big_canteen_salt_1';
        consumeItem(cSlot.id, 1);
      }
    }
    if (r.anyBigCanteen) {
      const bSlot = state.player.slots.find(s => s && BIG_CANTEEN_IDS.includes(s.id));
      if (bSlot) {
        if (bSlot.id === 'big_canteen_1') carryFresh = 1;
        else if (bSlot.id === 'big_canteen_2') carryFresh = 2;
        else if (bSlot.id === 'big_canteen_salt_1') carrySalt = 1;
        else if (bSlot.id === 'big_canteen_salt_2') carrySalt = 2;
        consumeItem(bSlot.id, 1);
      }
    }
    for (const [k, v] of Object.entries(r.cost)) consumeItem(k, v);
    addItem(outId, r.amount);
    if (outId === 'purifying_canteen' && (carryFresh > 0 || carrySalt > 0)) {
      const pc = state.player.slots.find(s => s && s.id === 'purifying_canteen');
      if (pc) { pc.fresh = carryFresh; pc.salt = carrySalt; pc.purifyProgress = 0; }
    }
    playSfx('craft');
    addFloatingText(state.player.x, state.player.y - 26, `+${r.amount} ${ITEMS[outId].name}`, '#72e69b');
    refreshInventoryUI();
    saveCurrentSurvival();
  };

  const grid = document.createElement('div');
  grid.className = 'craft-engram-grid';

  for (const r of visibleRecipes) {
    const canCraft = isRecipeCraftable(r);
    const rKey = getRecipeKey(r);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'craft-engram-tile ' + (canCraft ? 'craftable' : 'locked') + (rKey === state.selectedRecipeKey ? ' selected' : '');
    tile.title = r.displayTitle || ITEMS[r.output].name;

    const iconCv = document.createElement('canvas');
    iconCv.width = 40; iconCv.height = 40;
    drawItemSprite(iconCv.getContext('2d'), r.output, 40);
    tile.appendChild(iconCv);

    if (r.amount > 1) {
      const qty = document.createElement('span');
      qty.className = 'engram-qty';
      qty.textContent = `x${r.amount}`;
      tile.appendChild(qty);
    }

    tile.addEventListener('mouseenter', e => showCraftHoverPopup(e, r, haveCanteenGlobal, haveBigCanteenGlobal));
    tile.addEventListener('mousemove', e => positionCraftHoverPopup(e));
    tile.addEventListener('mouseleave', () => hideCraftHoverPopup());

    tile.onclick = () => {
      hideCraftHoverPopup();
      if (state.selectedRecipeKey === rKey && canCraft) {
        executeCraft(r);
      } else {
        state.selectedRecipeKey = rKey;
        refreshInventoryUI();
      }
    };
    tile.ondblclick = () => { hideCraftHoverPopup(); executeCraft(r); };
    grid.appendChild(tile);
  }
  dom.craftList.appendChild(grid);

  const detail = document.createElement('div');
  detail.className = 'craft-engram-detail';

  const outItem = ITEMS[selectedR.output];
  const canCraftSel = isRecipeCraftable(selectedR);
  const head = document.createElement('div');
  head.className = 'engram-detail-head';

  const bigCv = document.createElement('canvas');
  bigCv.width = 48; bigCv.height = 48; bigCv.className = 'recipe-icon';
  drawItemSprite(bigCv.getContext('2d'), selectedR.output, 48);
  head.appendChild(bigCv);

  const infoCol = document.createElement('div');
  infoCol.className = 'engram-detail-info';
  const titleText = selectedR.amount > 1 ? `${selectedR.displayTitle || outItem.name} x${selectedR.amount}` : (selectedR.displayTitle || outItem.name);
  infoCol.innerHTML = `<div class="engram-detail-title">${titleText}</div><div class="engram-detail-desc">${selectedR.desc}</div>`;
  head.appendChild(infoCol);
  detail.appendChild(head);

  const costsWrap = document.createElement('div');
  costsWrap.className = 'recipe-costs engram-detail-costs';
  if (selectedR.anyCanteen) {
    const pill = document.createElement('span');
    pill.className = 'cost-pill ' + (haveCanteenGlobal >= 1 ? 'ok' : 'miss');
    const mini = document.createElement('canvas'); mini.width = 18; mini.height = 18;
    drawItemSprite(mini.getContext('2d'), 'canteen_empty', 18);
    pill.appendChild(mini);
    const txt = document.createElement('span'); txt.textContent = `${haveCanteenGlobal}/1`;
    pill.appendChild(txt); costsWrap.appendChild(pill);
  }
  if (selectedR.anyBigCanteen) {
    const pill = document.createElement('span');
    pill.className = 'cost-pill ' + (haveBigCanteenGlobal >= 1 ? 'ok' : 'miss');
    const mini = document.createElement('canvas'); mini.width = 18; mini.height = 18;
    drawItemSprite(mini.getContext('2d'), 'big_canteen_0', 18);
    pill.appendChild(mini);
    const txt = document.createElement('span'); txt.textContent = `${haveBigCanteenGlobal}/1`;
    pill.appendChild(txt); costsWrap.appendChild(pill);
  }
  for (const [matId, needed] of Object.entries(selectedR.cost)) {
    const have = countItem(matId);
    const pill = document.createElement('span');
    pill.className = 'cost-pill ' + (have >= needed ? 'ok' : 'miss');
    const mini = document.createElement('canvas'); mini.width = 18; mini.height = 18;
    drawItemSprite(mini.getContext('2d'), matId, 18);
    pill.appendChild(mini);
    const txt = document.createElement('span'); txt.textContent = `${ITEMS[matId]?.name || matId} ${have}/${needed}`;
    pill.appendChild(txt); costsWrap.appendChild(pill);
  }
  detail.appendChild(costsWrap);

  const craftBtn = document.createElement('button');
  craftBtn.type = 'button';
  craftBtn.className = 'engram-craft-btn ' + (canCraftSel ? 'ready' : 'disabled');
  craftBtn.textContent = state.invStation === 'combiner' ? 'COMBINER' : 'FABRIQUER';
  craftBtn.onclick = () => executeCraft(selectedR);
  detail.appendChild(craftBtn);

  dom.craftList.appendChild(detail);
}

export function toggleSmartInventory() {
  if (state.invOpen) closeInventory();
  else {
    const nearBench = findNearestWorkbench(state.world, state.player.x, state.player.y, 86);
    openInventory(nearBench ? 'workbench' : 'hand');
  }
}

// ==================== MINI POP-UP AU SURVOL DANS L'ETABLI / CRAFT ====================
let craftHoverPopupEl = null;

function ensureCraftHoverPopup() {
  if (craftHoverPopupEl) return craftHoverPopupEl;
  craftHoverPopupEl = document.createElement('div');
  craftHoverPopupEl.id = 'craft-hover-popup';
  craftHoverPopupEl.className = 'craft-hover-popup hidden';
  document.body.appendChild(craftHoverPopupEl);
  return craftHoverPopupEl;
}

function positionCraftHoverPopup(e) {
  if (!craftHoverPopupEl || craftHoverPopupEl.classList.contains('hidden')) return;
  const pad = 14;
  const rect = craftHoverPopupEl.getBoundingClientRect();
  let left = e.clientX + 16;
  let top = e.clientY + 16;
  if (left + rect.width > window.innerWidth - pad) left = Math.max(pad, e.clientX - rect.width - 14);
  if (top + rect.height > window.innerHeight - pad) top = Math.max(pad, e.clientY - rect.height - 14);
  craftHoverPopupEl.style.left = `${left}px`;
  craftHoverPopupEl.style.top = `${top}px`;
}

function showCraftHoverPopup(e, r, haveCanteenGlobal, haveBigCanteenGlobal) {
  const popup = ensureCraftHoverPopup();
  const outItem = ITEMS[r.output];
  if (!outItem) return;

  popup.innerHTML = '';
  const topRow = document.createElement('div');
  topRow.className = 'chp-head';

  const cv = document.createElement('canvas');
  cv.width = 30; cv.height = 30;
  drawItemSprite(cv.getContext('2d'), r.output, 30);
  topRow.appendChild(cv);

  const titleWrap = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'chp-title';
  title.textContent = r.amount > 1 ? `${r.displayTitle || outItem.name} x${r.amount}` : (r.displayTitle || outItem.name);
  titleWrap.appendChild(title);

  const desc = document.createElement('div');
  desc.className = 'chp-desc';
  desc.textContent = r.desc || outItem.info || '';
  titleWrap.appendChild(desc);
  topRow.appendChild(titleWrap);
  popup.appendChild(topRow);

  const ingWrap = document.createElement('div');
  ingWrap.className = 'chp-ings';

  if (r.anyCanteen) {
    const ok = haveCanteenGlobal >= 1;
    const chip = document.createElement('span');
    chip.className = 'chp-ing ' + (ok ? 'ok' : 'missing');
    chip.textContent = `Gourde (${Math.min(1, haveCanteenGlobal)}/1)`;
    ingWrap.appendChild(chip);
  }
  if (r.anyBigCanteen) {
    const ok = haveBigCanteenGlobal >= 1;
    const chip = document.createElement('span');
    chip.className = 'chp-ing ' + (ok ? 'ok' : 'missing');
    chip.textContent = `Grande Gourde (${Math.min(1, haveBigCanteenGlobal)}/1)`;
    ingWrap.appendChild(chip);
  }
  for (const [k, need] of Object.entries(r.cost)) {
    const have = countItem(k);
    const ok = have >= need;
    const chip = document.createElement('span');
    chip.className = 'chp-ing ' + (ok ? 'ok' : 'missing');
    chip.textContent = `${ITEMS[k]?.name || k} (${have}/${need})`;
    ingWrap.appendChild(chip);
  }
  popup.appendChild(ingWrap);

  popup.classList.remove('hidden');
  positionCraftHoverPopup(e);
}

export function hideCraftHoverPopup() {
  if (craftHoverPopupEl) craftHoverPopupEl.classList.add('hidden');
}
