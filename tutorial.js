import { ITEMS } from './data.js';
import { playSfx } from './audio.js';
import { dom, state } from './state.js';
import { showGameToast } from './toasts.js';
import { kbLabel } from './keybinds.js';
import { saveCurrentSurvival } from './saves.js';
import { countItem } from './inventory.js';

export function updateDynamicKeyLabels() {
  if (dom.invToggleBtn) dom.invToggleBtn.textContent = `Sac (${kbLabel('inventory')})`;
  state.lastTutorialKey = '';
  updateTutorialUI(true);
}

export function getTutorialDefinitions() {
  const woodCount = state.player ? countItem('wood') : 0;
  return [
    {
      title: `Recolter 4 Bois (${Math.min(4, woodCount)}/4)`,
      hint: 'Maintiens Clic Gauche sur un arbre proche',
      done: () => countItem('wood') >= 4 || countItem('workbench') >= 1 || state.world.objects.some(o => o.type === 'workbench')
    },
    {
      title: 'Fabriquer et poser un Etabli',
      hint: `Ouvre le sac (${kbLabel('inventory')}), craft l Etabli puis pose-le (Clic Droit / ${kbLabel('use')})`,
      done: () => state.world.objects.some(o => o.type === 'workbench')
    },
    {
      title: 'Fabriquer un outil ou une arme',
      hint: `Ouvre le sac (${kbLabel('inventory')}) pres de l Etabli : Hache, Pioche ou Epee`,
      done: () => state.player.slots.some(s => s && ITEMS[s.id]?.type === 'tool')
    },
    {
      title: 'Survivre a la premiere nuit',
      hint: 'Tiens jusqu au Jour 2 (pense aux baies et a une Gourde pour l eau)',
      done: () => state.dayCount >= 2
    }
  ];
}

export function updateTutorialUI(force = false) {
  if (!dom.tutorialBox) return;
  const defs = getTutorialDefinitions();
  if (state.mode !== 'playing' || state.isCurrentBasePlate || state.tutorialDismissed || state.tutorialStep >= defs.length || !state.world || !state.player) {
    dom.tutorialBox.classList.add('hidden');
    if (dom.invToggleBtn) dom.invToggleBtn.classList.remove('tut-glow');
    return;
  }

  let advanced = false;
  while (state.tutorialStep < defs.length && defs[state.tutorialStep].done()) {
    state.tutorialStep++;
    advanced = true;
  }

  if (advanced) {
    playSfx('craft');
    if (state.tutorialStep >= defs.length) {
      showGameToast('Tutoriel termine !', 'Bonne survie dans CINDER', 'campfire', true);
      dom.tutorialBox.classList.add('hidden');
      if (dom.invToggleBtn) dom.invToggleBtn.classList.remove('tut-glow');
      saveCurrentSurvival();
      return;
    } else {
      dom.tutorialBox.classList.add('pulse-done');
      setTimeout(() => dom.tutorialBox.classList.remove('pulse-done'), 700);
    }
  }

  const cur = defs[state.tutorialStep];
  const renderKey = `${state.tutorialStep}|${cur.title}|${cur.hint}`;
  if (!force && renderKey === state.lastTutorialKey && !dom.tutorialBox.classList.contains('hidden')) return;
  state.lastTutorialKey = renderKey;

  dom.tutStepLabel.textContent = `OBJECTIF ${state.tutorialStep + 1}/${defs.length}`;
  dom.tutTitleEl.textContent = cur.title;
  dom.tutHintEl.textContent = cur.hint;

  dom.tutDotsEl.innerHTML = '';
  for (let i = 0; i < defs.length; i++) {
    const dot = document.createElement('div');
    dot.className = 'tut-dot' + (i < state.tutorialStep ? ' done' : i === state.tutorialStep ? ' current' : '');
    dom.tutDotsEl.appendChild(dot);
  }
  dom.tutorialBox.classList.remove('hidden');
  if (dom.invToggleBtn) dom.invToggleBtn.classList.toggle('tut-glow', !state.invOpen && (state.tutorialStep === 1 || state.tutorialStep === 2));
}
