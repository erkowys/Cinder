import { KEYBINDS_DB_KEY, dom, state } from './state.js';

export const KEYBIND_ACTIONS = [
  { id: 'up', label: 'Avancer (Haut)' },
  { id: 'down', label: 'Reculer (Bas)' },
  { id: 'left', label: 'Aller a gauche' },
  { id: 'right', label: 'Aller a droite' },
  { id: 'interact', label: 'Interagir (Porte / Coffre / Four / Eau)' },
  { id: 'inventory', label: 'Inventaire / Etabli' },
  { id: 'use', label: 'Poser / Utiliser (alternatif Clic Droit)' },
  { id: 'dismantle', label: 'Demonter une construction' },
  { id: 'rotate', label: 'Tourner une construction' },
  { id: 'quickEat', label: 'Manger rapide (depuis le sac)' },
  { id: 'quickDrink', label: 'Boire rapide (eau douce prioritaire)' },
  { id: 'lockOn', label: 'Lock-On creature la plus proche (toggle)' },
  { id: 'openMap', label: 'Ouvrir la Carte du Monde (U)' },
  { id: 'dropItem', label: 'Jeter l objet en main (A)' }
];

export function getPresetKeybinds(layout = 'azerty') {
  const isQwerty = layout === 'qwerty';
  return {
    up: { code: 'KeyW', label: isQwerty ? 'W' : 'Z' },
    down: { code: 'KeyS', label: 'S' },
    left: { code: 'KeyA', label: isQwerty ? 'A' : 'Q' },
    right: { code: 'KeyD', label: 'D' },
    interact: { code: 'KeyE', label: 'E' },
    inventory: { code: 'Tab', label: 'Tab' },
    use: { code: 'KeyC', label: 'C' },
    dismantle: { code: 'KeyX', label: 'X' },
    rotate: { code: 'KeyR', label: 'R' },
    quickEat: { code: 'KeyF', label: 'F' },
    quickDrink: { code: 'KeyG', label: 'G' },
    lockOn: { code: 'ControlLeft', label: 'Ctrl' },
    openMap: { code: 'KeyU', label: 'U' },
    dropItem: { code: 'KeyQ', label: isQwerty ? 'Q' : 'A' }
  };
}

state.keybinds = getPresetKeybinds('azerty');

export function loadKeybinds() {
  try {
    const rawKeys = localStorage.getItem(KEYBINDS_DB_KEY);
    if (rawKeys) {
      const parsed = JSON.parse(rawKeys);
      const def = getPresetKeybinds('azerty');
      for (const act of KEYBIND_ACTIONS) {
        if (parsed[act.id] && parsed[act.id].code) {
          def[act.id] = { code: parsed[act.id].code, label: parsed[act.id].label || formatKeyCode(parsed[act.id].code) };
        }
      }
      state.keybinds = def;
    }
  } catch {}
}

export function saveKeybinds() {
  try { localStorage.setItem(KEYBINDS_DB_KEY, JSON.stringify(state.keybinds)); } catch {}
}

export function formatKeyCode(code, keyStr = '') {
  if (code === 'Space') return 'Espace';
  if (code === 'Tab') return 'Tab';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'Enter') return 'Entree';
  if (code === 'Backspace') return 'Retour';
  if (code === 'ArrowUp') return 'Haut';
  if (code === 'ArrowDown') return 'Bas';
  if (code === 'ArrowLeft') return 'Gauche';
  if (code === 'ArrowRight') return 'Droite';
  if (keyStr && keyStr.length === 1 && keyStr !== ' ') return keyStr.toUpperCase();
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

export function kbLabel(actionId) {
  return state.keybinds[actionId]?.label || '?';
}

export function isActionCode(actionId, code) {
  return state.keybinds[actionId]?.code === code;
}

export function isArrowBoundElsewhere(arrowCode) {
  return KEYBIND_ACTIONS.some(a => state.keybinds[a.id].code === arrowCode);
}

export function renderControlsModal() {
  dom.controlsListEl.innerHTML = '';
  for (const act of KEYBIND_ACTIONS) {
    const row = document.createElement('div');
    row.className = 'keybind-row';

    const lbl = document.createElement('strong');
    lbl.textContent = act.label;
    row.appendChild(lbl);

    const btn = document.createElement('button');
    const isListening = state.rebindingAction === act.id;
    btn.className = 'keybind-btn' + (isListening ? ' listening' : '');
    btn.textContent = isListening ? 'Appuyez...' : kbLabel(act.id);
    btn.onclick = () => {
      state.rebindingAction = isListening ? null : act.id;
      renderControlsModal();
    };
    row.appendChild(btn);
    dom.controlsListEl.appendChild(row);
  }
}

export function openControlsModal() {
  state.rebindingAction = null;
  renderControlsModal();
  dom.controlsModal.classList.remove('hidden');
}

export function closeControlsModal() {
  state.rebindingAction = null;
  dom.controlsModal.classList.add('hidden');
}
