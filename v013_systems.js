// ==================== ORCHESTRATEUR MODULAIRE v0.13 (EYE OF THE RIFT) ====================
import { state } from './state.js';
import { tickTilledPlots } from './v013_farming.js';
import { tickMinePortals } from './v013_mines.js';
import { tickThrownSpears } from './v013_spears.js';
import { tickEyemen } from './v013_eyeman.js';

export function updateV013Systems(dt) {
  if (!state.world || state.mode !== 'playing' || state.paused || state.isDead) return;
  tickTilledPlots(state.world, dt);
  tickMinePortals(dt);
  tickThrownSpears(dt);
  tickEyemen(dt);
}
