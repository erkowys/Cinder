import {
  ITEMS, CODEX_ENTITIES, CODEX_BASE_INFO, CODEX_BONUS_INFO, ACHIEVEMENT_BRANCHES, ACHIEVEMENTS
} from './data.js';
import { playSfx } from './audio.js';
import { drawItemSprite } from './sprites.js';
import {
  ACHIEVEMENTS_DB_KEY, BESTIARY_SETTINGS_KEY, dom, state, mouse, closeAllModals, hideTooltip, callbacks
} from './state.js';
import { showGameToast } from './toasts.js';

export function loadGlobalCodexMeta() {
  try {
    const rawAch = localStorage.getItem(ACHIEVEMENTS_DB_KEY);
    if (rawAch) state.unlockedAchievements = new Set(JSON.parse(rawAch));
  } catch {}
  try {
    const rawSet = localStorage.getItem(BESTIARY_SETTINGS_KEY);
    if (rawSet) {
      const parsed = JSON.parse(rawSet);
      if (typeof parsed.notifs === 'boolean') state.bestiaryNotifsEnabled = parsed.notifs;
      if (typeof parsed.sortedAch === 'boolean') state.achievementsSortedMode = parsed.sortedAch;
      if (typeof parsed.graphicsUltra === 'boolean') state.graphicsUltra = parsed.graphicsUltra;
      if (typeof parsed.backupReminder === 'boolean') state.backupReminderEnabled = parsed.backupReminder;
      if (typeof parsed.autoExport === 'boolean') state.autoExportOnMenu = parsed.autoExport;
      if (typeof parsed.lastExportAt === 'number') state.lastExportAt = parsed.lastExportAt;
    }
  } catch {}
}

export function saveGlobalAchievements() {
  try { localStorage.setItem(ACHIEVEMENTS_DB_KEY, JSON.stringify([...state.unlockedAchievements])); } catch {}
}

export function saveBestiarySettings() {
  try {
    localStorage.setItem(BESTIARY_SETTINGS_KEY, JSON.stringify({
      notifs: state.bestiaryNotifsEnabled,
      sortedAch: state.achievementsSortedMode,
      graphicsUltra: state.graphicsUltra,
      backupReminder: state.backupReminderEnabled,
      autoExport: state.autoExportOnMenu,
      lastExportAt: state.lastExportAt
    }));
  } catch {}
}

export function hasBestiaryStation() {
  if (!state.world || !state.player) return false;
  if (state.world.objects.some(o => o.type === 'bestiary')) return true;
  if (state.player.slots && state.player.slots.some(s => s && s.id === 'bestiary')) return true;
  return false;
}

const CANTEEN_GROUP_MAP = {
  canteen_empty: 'canteen_empty',
  canteen_salt: 'canteen_empty',
  canteen_full: 'canteen_empty',
  big_canteen_0: 'big_canteen_0',
  big_canteen_salt_1: 'big_canteen_0',
  big_canteen_salt_2: 'big_canteen_0',
  big_canteen_1: 'big_canteen_0',
  big_canteen_2: 'big_canteen_0',
  bucket_empty: 'bucket_empty',
  bucket_water: 'bucket_empty',
  milk_bucket: 'bucket_empty'
};

const HIDDEN_FUSED_VARIANTS = new Set([
  'canteen_salt', 'canteen_full',
  'big_canteen_salt_1', 'big_canteen_salt_2', 'big_canteen_1', 'big_canteen_2',
  'bucket_water', 'milk_bucket'
]);

const FUSED_CODEX_META = {
  canteen_empty: {
    name: 'Gourde en Cuir',
    stats: '1 dose • +45 Soif (salee) / +55 Soif (douce)',
    sprites: ['canteen_empty', 'canteen_salt', 'canteen_full'],
    labels: ['Vide', 'Eau salee', 'Eau douce']
  },
  big_canteen_0: {
    name: 'Grande Gourde en Cuir',
    stats: '2 doses • +45 Soif (salee) / +55 Soif (douce)',
    sprites: ['big_canteen_0', 'big_canteen_salt_2', 'big_canteen_2'],
    labels: ['Vide (0/2)', 'Salee (2/2)', 'Douce (2/2)']
  },
  purifying_canteen: {
    name: 'Gourde Purificatrice',
    stats: '2 doses auto-filtrees • +55 Soif (douce)',
    sprites: [
      { id: 'purifying_canteen', fresh: 2, salt: 0 },
      { id: 'purifying_canteen', fresh: 1, salt: 1 },
      { id: 'purifying_canteen', fresh: 0, salt: 0 }
    ],
    labels: ['2 Doses Pures', '1 Pure / 1 Salee', 'Vide (0/2)']
  },
  bucket_empty: {
    name: 'Seau en Fer',
    stats: 'Transport d eau & traite des vaches',
    sprites: ['bucket_empty', 'bucket_water', 'milk_bucket'],
    labels: ['Vide', 'Eau', 'Lait']
  },
  watering_can: {
    name: 'Arrosoir en Fer',
    stats: '8 arrosages • Hydrate les parcelles',
    sprites: [
      { id: 'watering_can', waterCharges: 0 },
      { id: 'watering_can', waterCharges: 8 }
    ],
    labels: ['Vide', 'Rempli']
  }
};

export function discoverCodexEntry(entryId) {
  if (state.mode !== 'playing' || !entryId) return;
  const canonicalId = CANTEEN_GROUP_MAP[entryId] || entryId;
  if (state.discoveredSet.has(canonicalId)) return;
  state.discoveredSet.add(canonicalId);

  if (hasBestiaryStation() && state.bestiaryNotifsEnabled) {
    const entity = CODEX_ENTITIES.find(e => e.id === canonicalId);
    const fused = FUSED_CODEX_META[canonicalId];
    const item = ITEMS[canonicalId];
    const label = entity ? entity.name : (fused ? fused.name : (item ? item.name : canonicalId));
    const sprite = entity ? entity.sprite : canonicalId;
    showGameToast('Nouvel element dans le Bestiaire', label, sprite, false);
  }
}

export function unlockAchievement(achId) {
  if (state.mode !== 'playing' || state.unlockedAchievements.has(achId)) return;
  const ach = ACHIEVEMENTS.find(a => a.id === achId);
  if (!ach) return;
  state.unlockedAchievements.add(achId);
  saveGlobalAchievements();
  playSfx('craft');
  showGameToast('Succes debloque !', ach.name, ach.icon, true);
}

export function checkShelterAchievement() {
  if (state.unlockedAchievements.has('first_shelter') || !state.world) return;
  const hasWall = state.world.objects.some(o => o.type === 'wood_wall' || o.type === 'stone_wall');
  const hasDoor = state.world.objects.some(o => o.type === 'wood_door' || o.type === 'stone_door');
  const hasRoof = Object.keys(state.world.roofs || {}).length > 0;
  if (hasWall && hasDoor && hasRoof) unlockAchievement('first_shelter');
}

export function renderAdvancementTree(containerEl) {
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
    const bothUnlocked = state.unlockedAchievements.has(ach.id) && state.unlockedAchievements.has(p.id);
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
    const unlocked = state.unlockedAchievements.has(ach.id);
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
    const unlocked = state.unlockedAchievements.has(ach.id);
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

export function renderAchievementsInto(containerEl, titleEl = null, barEl = null) {
  const count = state.unlockedAchievements.size;
  const total = ACHIEVEMENTS.length;
  if (titleEl) titleEl.textContent = `SUCCES — CINDER (${count}/${total})`;
  if (barEl) barEl.style.width = `${Math.round((count / total) * 100)}%`;

  if (state.achievementsSortedMode) {
    renderAdvancementTree(containerEl);
    return;
  }

  containerEl.classList.remove('tree-host');
  containerEl.innerHTML = '';
  for (const ach of ACHIEVEMENTS) {
    const unlocked = state.unlockedAchievements.has(ach.id);
    const pct = unlocked ? 100 : 0;
    const card = document.createElement('div');
    card.className = 'ach-card claude-ach-row ' + (unlocked ? 'unlocked' : 'locked');

    const iconWrap = document.createElement('div');
    iconWrap.className = 'ach-icon-wrap claude-ach-icon';
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    drawItemSprite(cv.getContext('2d'), ach.icon, 32);
    iconWrap.appendChild(cv);
    card.appendChild(iconWrap);

    const info = document.createElement('div');
    info.className = 'ach-info claude-ach-body';
    const badgeHtml = unlocked ? '<em class="claude-ach-tag">DEBLOQUE</em>' : '<em class="claude-ach-tag locked-tag">VERROUILLE</em>';
    info.innerHTML = `<div class="claude-ach-head"><strong>${ach.name}</strong>${badgeHtml}</div><span>${ach.desc}</span><div class="claude-ach-bar"><i style="width:${pct}%"></i></div>`;
    card.appendChild(info);

    containerEl.appendChild(card);
  }
}

export function openBestiaryModal() {
  if (state.paused || state.isDead) return;
  closeAllModals();
  state.bestiaryOpen = true;
  if (state.uiMemory?.bestiaryTab) state.bestiaryTab = state.uiMemory.bestiaryTab;
  mouse.down = false;
  playSfx('chest');
  dom.bestiaryOverlay.classList.remove('hidden');
  renderBestiaryUI();
}

export function closeBestiaryModal() {
  state.bestiaryOpen = false;
  hideTooltip();
  dom.bestiaryOverlay.classList.add('hidden');
}

export function getBestiaryEntriesForTab(tab) {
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
          ? `+${item.hunger} Faim${item.heal ? ` • +${item.heal} Vie` : ''}${item.thirst ? ` • +${item.thirst} Soif` : ''}`
          : `Ressource naturelle`;
        entries.push({
          id: item.id, name: item.name, sprite: item.id,
          category: item.type === 'food' ? 'Nourriture' : 'Ressource',
          stats: st,
          baseInfo: CODEX_BASE_INFO[item.id] || item.info || 'Element recoltable en survie.',
          bonusInfo: CODEX_BONUS_INFO[item.id] || ''
        });
      }
    }
  } else {
    for (const item of Object.values(ITEMS)) {
      if (item.type !== 'resource' && item.type !== 'food') {
        if (HIDDEN_FUSED_VARIANTS.has(item.id)) continue;
        const fused = FUSED_CODEX_META[item.id];
        let st = 'Objet / Construction';
        let cat = 'Equipement';
        if (fused) { st = fused.stats; cat = 'Hydratation'; }
        else if (item.type === 'tool') { st = `Puissance ${item.power}${item.maxDurability ? ` • Durabilite ${item.maxDurability}` : ''}`; cat = 'Outil / Arme'; }
        else if (item.type === 'armor') { st = `Protection -${Math.round((item.defense || 0) * 100)}% • Durabilite ${item.maxDurability}`; cat = 'Armure'; }
        else if (item.hp) { st = `${item.hp} PV`; cat = 'Construction'; }
        else if (item.thirst) { st = `+${item.thirst} Soif`; cat = 'Hydratation'; }
        else if (item.type === 'placeable') { st = 'Equipement de camp'; cat = 'Station'; }
        entries.push({
          id: item.id,
          name: fused ? fused.name : item.name,
          sprite: item.id,
          variantSprites: fused ? fused.sprites : null,
          variantLabels: fused ? fused.labels : null,
          category: cat,
          stats: st,
          baseInfo: CODEX_BASE_INFO[item.id] || item.info || 'Objet fabricable pour votre survie.',
          bonusInfo: CODEX_BONUS_INFO[item.id] || ''
        });
      }
    }
  }
  return entries;
}

export function renderBestiaryUI() {
  if (!state.bestiaryOpen) return;
  document.querySelectorAll('[data-btab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.btab === state.bestiaryTab);
  });

  const isEntryDiscovered = id => {
    if (state.discoveredSet.has(id)) return true;
    for (const [k, canon] of Object.entries(CANTEEN_GROUP_MAP)) {
      if (canon === id && state.discoveredSet.has(k)) return true;
    }
    return false;
  };
  const visibleItemsCount = Object.keys(ITEMS).filter(id => !HIDDEN_FUSED_VARIANTS.has(id)).length;
  const totalDiscoverables = CODEX_ENTITIES.length + visibleItemsCount;
  const discoveredVisibleCount = [
    ...CODEX_ENTITIES.map(e => e.id),
    ...Object.keys(ITEMS).filter(id => !HIDDEN_FUSED_VARIANTS.has(id))
  ].filter(isEntryDiscovered).length;
  dom.bestiaryTitle.textContent = `BESTIAIRE & CODEX (${discoveredVisibleCount}/${totalDiscoverables})`;
  dom.bestiaryContent.innerHTML = '';

  if (state.bestiaryTab === 'achievements') {
    const progWrap = document.createElement('div');
    progWrap.className = 'ach-progress-wrap';
    progWrap.innerHTML = `
      <div class="section-label" style="margin-bottom:6px;">PROGRESSION DES SUCCES (${state.unlockedAchievements.size}/${ACHIEVEMENTS.length})</div>
      <div class="ach-progress-bg"><div id="bestiary-ach-bar" class="ach-progress-fill"></div></div>
    `;
    dom.bestiaryContent.appendChild(progWrap);

    const list = document.createElement('div');
    list.className = state.achievementsSortedMode ? 'ach-list tree-host' : 'ach-list bestiary-scroll-pane';
    dom.bestiaryContent.appendChild(list);
    renderAchievementsInto(list, null, progWrap.querySelector('#bestiary-ach-bar'));
    return;
  }

  if (state.bestiaryTab === 'settings') {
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
        <button id="bestiary-notif-toggle" class="hud-btn">${state.bestiaryNotifsEnabled ? 'ACTIVE (ON)' : 'COUPE (OFF)'}</button>
      </div>
      <div class="setting-row">
        <div>
          <strong>Mode trie des Succes (Style Minecraft)</strong>
          <span>ON : grand arbre navigable a la souris par branches &bull; OFF : liste classique non triee</span>
        </div>
        <button id="ach-sort-toggle" class="hud-btn">${state.achievementsSortedMode ? 'MODE TRIE : ON' : 'MODE TRIE : OFF'}</button>
      </div>
    `;
    pane.appendChild(list);
    dom.bestiaryContent.appendChild(pane);

    list.querySelector('#bestiary-notif-toggle').onclick = () => {
      state.bestiaryNotifsEnabled = !state.bestiaryNotifsEnabled;
      saveBestiarySettings();
      renderBestiaryUI();
    };
    list.querySelector('#ach-sort-toggle').onclick = () => {
      state.achievementsSortedMode = !state.achievementsSortedMode;
      saveBestiarySettings();
      renderBestiaryUI();
    };
    return;
  }

  // Affichage 2 panneaux style Grounded (Liste a gauche + Fiche detaillee a droite)
  const entries = getBestiaryEntriesForTab(state.bestiaryTab);
  if (!entries.some(e => e.id === state.selectedBestiaryId)) {
    const firstFound = entries.find(e => isEntryDiscovered(e.id));
    state.selectedBestiaryId = (firstFound || entries[0])?.id || null;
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
    const found = isEntryDiscovered(ent.id);

    const hero = document.createElement('div');
    hero.className = 'codex-detail-hero';

    if (found && Array.isArray(ent.variantSprites) && ent.variantSprites.length > 0) {
      const multiRow = document.createElement('div');
      multiRow.className = 'codex-multi-pedestal-row';
      ent.variantSprites.forEach((spDef, sIdx) => {
        const card = document.createElement('div');
        card.className = 'codex-variant-pedestal';
        const cv = document.createElement('canvas');
        cv.width = 66; cv.height = 66;
        const spId = typeof spDef === 'string' ? spDef : spDef.id;
        const spData = typeof spDef === 'object' ? spDef : null;
        drawItemSprite(cv.getContext('2d'), spId, 66, spData);
        card.appendChild(cv);
        if (ent.variantLabels && ent.variantLabels[sIdx]) {
          const lbl = document.createElement('span');
          lbl.textContent = ent.variantLabels[sIdx];
          card.appendChild(lbl);
        }
        multiRow.appendChild(card);
      });
      hero.appendChild(multiRow);
    } else {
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
    }

    // Statistiques (PV, durabilite...) affichees proprement juste en dessous du sprite
    if (found && ent.stats) {
      const spriteStats = document.createElement('div');
      spriteStats.className = 'codex-sprite-stats';
      spriteStats.textContent = ent.stats;
      hero.appendChild(spriteStats);
    }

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
        <h4>Observations de terrain</h4>
        <div class="codex-detail-text">${ent.baseInfo}</div>
      `;
    } else {
      baseSec.innerHTML = `
        <h4>Observations de terrain</h4>
        <div class="codex-detail-text">Aucune donnee enregistree. Explorez l archipel et interagissez avec votre environnement pour completer cette entree.</div>
      `;
    }
    rightCol.appendChild(baseSec);

    const bonusSec = document.createElement('div');
    bonusSec.className = 'codex-detail-section bonus';
    if (found) {
      bonusSec.innerHTML = `
        <h4>Notes d expedition</h4>
        <div class="codex-detail-text">${ent.bonusInfo}</div>
      `;
    } else {
      bonusSec.innerHTML = `
        <h4>Notes d expedition</h4>
        <div class="codex-detail-text">Les notes detaillees seront archivees ici apres decouverte.</div>
      `;
    }
    rightCol.appendChild(bonusSec);
  }

  for (const ent of entries) {
    const found = isEntryDiscovered(ent.id);
    const row = document.createElement('div');
    row.className = 'codex-list-item ' + (found ? 'discovered' : 'locked') + (ent.id === state.selectedBestiaryId ? ' active' : '');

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
      state.selectedBestiaryId = ent.id;
      leftCol.querySelectorAll('.codex-list-item').forEach(el => el.classList.remove('active'));
      row.classList.add('active');
      renderDetail(ent);
    };

    leftCol.appendChild(row);
  }

  const initialEnt = entries.find(e => e.id === state.selectedBestiaryId) || entries[0];
  renderDetail(initialEnt);

  split.appendChild(leftCol);
  split.appendChild(rightCol);
  dom.bestiaryContent.appendChild(split);
}
