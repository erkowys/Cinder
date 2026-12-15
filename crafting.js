import { ITEMS, RECIPES } from './data.js';
import { findNearestWorkbench } from './world.js';
import { playSfx } from './audio.js';
import { drawItemSprite, drawArmorPaperdoll } from './sprites.js';
import { dom, state, mouse, closeAllModals, hideTooltip, addFloatingText } from './state.js';
import { saveCurrentSurvival } from './saves.js';
import { countItem, addItem, consumeItem, buildSlotElement, renderSlotContent, ensurePlayerArmor, updateArmorHud, handleArmorSlotClick, dropPlayerToArmorSlot } from './inventory.js';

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
    dom.craftSectionTitle.textContent = 'CRAFT A MAIN NUE (APPROCHEZ UN ETABLI POUR PLUS)';
    dom.craftTabsEl.classList.remove('hidden');
  }
  dom.invOverlay.classList.remove('hidden');
  refreshInventoryUI();
}

export function closeInventory() {
  state.invOpen = false; state.pickedSlotIndex = null; hideTooltip();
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
    tag.textContent = state.invStation === 'combiner' ? 'COMBINER' : 'CRAFT';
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
          const slot = state.player.slots.find(s => s && s.id === 'purifying_canteen' && s.fresh === undefined);
          if (slot) { slot.fresh = carryFresh; slot.salt = carrySalt; slot.purifyProgress = 0; }
          refreshInventoryUI();
        }
        playSfx('craft');
        addFloatingText(state.player.x, state.player.y - 26, `+${r.amount} ${baseName}`, '#f5c378');
        saveCurrentSurvival();
      };
    }
    dom.craftList.appendChild(card);
  }
}

export function toggleSmartInventory() {
  if (state.invOpen) closeInventory();
  else {
    const nearBench = findNearestWorkbench(state.world, state.player.x, state.player.y, 86);
    openInventory(nearBench ? 'workbench' : 'hand');
  }
}
