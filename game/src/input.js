// Garden Keeper input: mouse clicks on beds and panels, plus the full keyboard scheme.
// Both routes end in the same world actions, so the game plays identically either way.

import { CROPS, PLOT_COLS, TOOL_HARVEST, TOOL_PLANT, TOOL_WATER, TOOLS } from './config.js';
import { plotRect } from './render.js';

/** Map a canvas click to a plot index, or -1 when the click missed every bed. */
export function plotAtPoint(x, y, plotCount) {
  for (let i = 0; i < plotCount; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function attachInput(canvas, world, onChange) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    const plot = plotAtPoint(x, y, world.plots.length);
    if (plot >= 0) {
      world.cursor = plot;
      // A click is smart about the bed: empty beds plant, thirsty crops take the can,
      // ripe crops are harvested; the tool in hand decides every other case.
      const p = world.plots[plot];
      if (p.cropIndex === -1) world.tool = TOOL_PLANT;
      else if (p.stage >= 3) world.tool = TOOL_HARVEST;
      else if (!p.watered) world.tool = TOOL_WATER;
      world.actOnPlot(plot);
      onChange();
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const seedIndex = CROPS.findIndex((crop) => crop.key === key);
    if (seedIndex >= 0) {
      world.selectedSeed = seedIndex;
      world.tool = TOOL_PLANT;
    } else if (key === 'q') {
      const next = (TOOLS.indexOf(world.tool) + 1) % TOOLS.length;
      world.tool = TOOLS[next];
    } else if (key === 'w') {
      world.tool = TOOL_WATER;
    } else if (key === 'h') {
      world.tool = TOOL_HARVEST;
    } else if (key === 'arrowleft') world.cursor = Math.max(0, world.cursor - 1);
    else if (key === 'arrowright') world.cursor = Math.min(world.plots.length - 1, world.cursor + 1);
    else if (key === 'arrowup') world.cursor = Math.max(0, world.cursor - PLOT_COLS);
    else if (key === 'arrowdown') world.cursor = Math.min(world.plots.length - 1, world.cursor + PLOT_COLS);
    else if (key === 'enter' || key === ' ') {
      world.actOnPlot(world.cursor);
      event.preventDefault();
    } else if (key === 'n') world.endDay();
    else if (key === 'b') world.buySeed();
    else if (key === 'r' && world.over) world.reset();
    else return;
    onChange();
  });
}
