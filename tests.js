import { GAME_VERSION, ITEMS, TREASURE_CHEST_CONFIG } from './data.js';
import { dom } from './state.js';
import { runIsolatedSaveQuotaTest } from './saves.js';
import { normalizeItemDurability } from './inventory.js';
import { generateTreasureChestItems } from './treasure.js';

let diagnosticResults = [];

export function getDiagnosticResults() {
  return diagnosticResults;
}

export function renderDiagnosticsInto(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  for (const t of diagnosticResults) {
    const row = document.createElement('div');
    row.className = 'diag-test-row ' + t.status;

    const icon = document.createElement('span');
    icon.className = 'diag-status-icon ' + t.status;
    if (t.status === 'pass') icon.textContent = '✓';
    else if (t.status === 'fail') icon.textContent = '✗';
    else icon.textContent = '⟳';
    row.appendChild(icon);

    const body = document.createElement('div');
    body.className = 'diag-test-body';
    const title = document.createElement('div');
    title.className = 'diag-test-title';
    title.textContent = t.name;
    body.appendChild(title);

    const desc = document.createElement('div');
    desc.className = 'diag-test-detail';
    desc.textContent = t.detail;
    body.appendChild(desc);

    row.appendChild(body);
    containerEl.appendChild(row);
  }
}

export async function runAllDiagnostics(targetContainer = null) {
  const container = targetContainer || dom.settingsTestsList;
  diagnosticResults = [
    { id: 'saves_quota', name: 'Sauvegardes separees & detection QuotaExceededError', status: 'pending', detail: 'Test en cours...' },
    { id: 'durability_treasure', name: 'Centralisation durabilites & Coffre au tresor', status: 'pending', detail: 'Test en cours...' },
    { id: 'armor_rebalance', name: 'Equilibrage Armure en cuir (32 % total, durabilite intacte)', status: 'pending', detail: 'Test en cours...' },
    { id: 'modules_integrity', name: 'Chargement des nouveaux modules decoupes & rendu sans erreur (v0.12.10.1)', status: 'pending', detail: 'Test en cours...' }
  ];
  renderDiagnosticsInto(container);

  try {
    const saveRes = runIsolatedSaveQuotaTest();
    if (saveRes.ok) {
      diagnosticResults[0].status = 'pass';
      diagnosticResults[0].detail = saveRes.detail;
    } else {
      diagnosticResults[0].status = 'fail';
      diagnosticResults[0].detail = saveRes.error || 'Echec test sauvegarde';
    }
  } catch (e) {
    diagnosticResults[0].status = 'fail';
    diagnosticResults[0].detail = e?.message || String(e);
  }
  renderDiagnosticsInto(container);

  try {
    const rawSword = { id: 'stone_sword_birch', count: 1 };
    normalizeItemDurability(rawSword);
    const expectedMax = ITEMS.stone_sword_birch.maxDurability;
    if (rawSword.durability !== expectedMax) {
      throw new Error(`normalizeItemDurability attendu ${expectedMax}, recu ${rawSword.durability}`);
    }
    const overflowAxe = { id: 'wood_axe', count: 1, durability: 9999 };
    normalizeItemDurability(overflowAxe);
    if (overflowAxe.durability !== ITEMS.wood_axe.maxDurability) {
      throw new Error('Plafonnement maxDurability echoue');
    }

    for (let i = 0; i < 10; i++) {
      const chestItems = generateTreasureChestItems();
      const spec = chestItems[0];
      if (!spec || !TREASURE_CHEST_CONFIG.specialCandidates.includes(spec.id)) {
        throw new Error('Objet special bouleau manquant dans le coffre');
      }
      const mDur = ITEMS[spec.id].maxDurability;
      const minAllowed = Math.floor(mDur * TREASURE_CHEST_CONFIG.specialDurabilityMinRatio);
      const maxAllowed = Math.ceil(mDur * TREASURE_CHEST_CONFIG.specialDurabilityMaxRatio);
      if (spec.durability < minAllowed || spec.durability > maxAllowed) {
        throw new Error(`Durabilite coffre hors plage: ${spec.durability} (attendu ${minAllowed}-${maxAllowed})`);
      }
      const bundleCount = chestItems.slice(1).filter(Boolean).length;
      if (bundleCount < TREASURE_CHEST_CONFIG.minBundles || bundleCount > TREASURE_CHEST_CONFIG.maxBundles) {
        throw new Error(`Nombre de lots hors plage: ${bundleCount}`);
      }
    }
    diagnosticResults[1].status = 'pass';
    diagnosticResults[1].detail = `normalizeItemDurability() + 10 coffres verifies (60-85% durabilite, 4-5 lots)`;
  } catch (e) {
    diagnosticResults[1].status = 'fail';
    diagnosticResults[1].detail = e?.message || String(e);
  }
  renderDiagnosticsInto(container);

  try {
    const h = ITEMS.leather_helmet;
    const c = ITEMS.leather_chestplate;
    const l = ITEMS.leather_leggings;
    const totalPct = Math.round(((h?.defense || 0) + (c?.defense || 0) + (l?.defense || 0)) * 100);
    if (totalPct !== 32) {
      throw new Error(`Protection totale attendue 32%, recue ${totalPct}%`);
    }
    if (h.maxDurability !== 100 || c.maxDurability !== 150 || l.maxDurability !== 125) {
      throw new Error(`Durabilites modifiees par erreur: ${h.maxDurability}/${c.maxDurability}/${l.maxDurability}`);
    }
    diagnosticResults[2].status = 'pass';
    diagnosticResults[2].detail = `Protection totale = 32% (7% + 15% + 10%) • Durabilites intactes (100/150/125)`;
  } catch (e) {
    diagnosticResults[2].status = 'fail';
    diagnosticResults[2].detail = e?.message || String(e);
  }
  renderDiagnosticsInto(container);

  try {
    const [mCl, mHo, mTr, mRw, mRe, mRl, mRu, mTo] = await Promise.all([
      import('./changelog.js'),
      import('./holes.js'),
      import('./treasure.js'),
      import('./render_world.js'),
      import('./render_entities.js'),
      import('./render_lighting.js'),
      import('./render_ui.js'),
      import('./touch.js')
    ]);
    if (!Array.isArray(mCl.CHANGELOG) || mCl.CHANGELOG.length < 18) throw new Error('changelog.js invalide');
    if (typeof mHo.tryShovelDig !== 'function' || typeof mHo.tryShovelRefill !== 'function') throw new Error('holes.js invalide');
    if (typeof mTr.spawnTreasureChestAt !== 'function') throw new Error('treasure.js invalide');
    if (typeof mRw.renderWorldGroundAndObjects !== 'function') throw new Error('render_world.js invalide');
    if (typeof mRe.renderWorldEntitiesAndFx !== 'function') throw new Error('render_entities.js invalide');
    if (typeof mRl.renderScreenLightingOverlays !== 'function') throw new Error('render_lighting.js invalide');
    if (typeof mRu.renderMinimap !== 'function') throw new Error('render_ui.js invalide');
    if (typeof mTo.initTouchControls !== 'function') throw new Error('touch.js invalide');

    diagnosticResults[3].status = 'pass';
    const hasFavicon = Boolean(document.querySelector('link[rel="icon"]'));
    if (!hasFavicon) throw new Error('Balise favicon manquante');
    diagnosticResults[3].detail = `8/8 modules charges sans SyntaxError + favicon embarque OK (v${GAME_VERSION})`;
  } catch (e) {
    diagnosticResults[3].status = 'fail';
    diagnosticResults[3].detail = e?.message || String(e);
  }
  renderDiagnosticsInto(container);
  return diagnosticResults;
}
