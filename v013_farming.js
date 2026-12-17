// ==================== MODULE AGRICULTURE v0.13 ====================
export function tickTilledPlots(world, dt) {
  if (!world || !world.tilledPlots) return;
  for (const k in world.tilledPlots) {
    const plot = world.tilledPlots[k];
    if (!plot) continue;
    plot.moisture = Math.max(0, (plot.moisture || 0) - dt * 0.014);
    if (plot.crop === 'wheat' && (plot.growth || 0) < 1) {
      const moistBoost = plot.moisture > 0.25 ? 1.45 : 0.75;
      plot.growth = Math.min(1, (plot.growth || 0) + dt * 0.032 * moistBoost);
    }
  }
}
