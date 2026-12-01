// Garden Keeper renderer: every plant, tool and panel is drawn procedurally on canvas.
// Crops are drawn per growth stage (sprout, young, mature, ready) with per-species fruit,
// so a screenshot reads the garden's progress at a glance with no image files at all.

import { CROPS, DAYS_PER_SEASON, FIELD, GOAL_COINS, PLOT_COLS, SEASONS, STAGE_NAMES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const GARDEN = { x: 24, y: 118, plotW: 168, plotH: 158, gap: 14 };
export const PANEL = { x: 756, y: 96, w: 500 };

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gap),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.34, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at its growth stage: the heart of the game's screenshots. */
function drawCrop(ctx, plot, cx, groundY, t) {
  const crop = CROPS[plot.cropIndex];
  const sway = Math.sin(t * 1.4 + plot.sway) * (plot.stage >= 2 ? 3 : 1);
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = plot.stage >= 2 ? 6 : 3;
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  const topY = groundY - [16, 44, 74, 88][plot.stage];
  ctx.quadraticCurveTo(cx + sway, (groundY + topY) / 2, cx + sway * 1.6, topY);
  ctx.stroke();
  if (plot.stage === 0) {
    leaf(ctx, cx - 6, groundY - 12, 16, -0.7, crop.leaf);
    leaf(ctx, cx + 6, groundY - 12, 16, 0.7, crop.leaf);
    return;
  }
  leaf(ctx, cx - 12, groundY - 26, 24, -0.9, crop.leaf);
  leaf(ctx, cx + 12, groundY - 30, 24, 0.9, crop.leaf);
  if (plot.stage === 1) {
    leaf(ctx, cx + sway, topY + 6, 20, 0.2, crop.leaf);
    return;
  }
  leaf(ctx, cx - 16, groundY - 48, 30, -1.1, crop.leaf);
  leaf(ctx, cx + 16, groundY - 52, 30, 1.1, crop.leaf);
  leaf(ctx, cx + sway * 1.6, topY + 10, 24, 0, crop.leaf);
  if (plot.stage < 3) return;
  // Ready stage: ripe fruit or a full sunflower head, ringed so readiness reads instantly.
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx + sway * 1.6, topY + 16, 30, 0, Math.PI * 2);
  ctx.stroke();
  if (crop.id === 'sunflower') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx + sway * 1.6 + Math.cos(a) * 18, topY + 16 + Math.sin(a) * 18, 7, 11, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a16';
    ctx.beginPath();
    ctx.arc(cx + sway * 1.6, topY + 16, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + sway, groundY - 16, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a0d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx + sway, groundY - 16, 14, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const spots = [[-16, 34], [14, 44], [0, 58], [-8, 70]];
    for (const [dx, dy] of spots) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + dx + sway, topY + dy, crop.id === 'berry' ? 7 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx + dx - 3 + sway, topY + dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The watering can, drawn big in the Tool in Hand panel and small over the cursor plot. */
export function drawWateringCan(ctx, x, y, scale, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (pouring) ctx.rotate(0.35);
  ctx.fillStyle = '#2f8fdd';
  roundRect(ctx, -26, -14, 52, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#1f6dab';
  roundRect(ctx, -26, -14, 52, 12, 8);
  ctx.fill();
  ctx.strokeStyle = '#1f6dab';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(24, -4);
  ctx.lineTo(48, 8);
  ctx.stroke();
  ctx.fillStyle = '#57b6f2';
  ctx.beginPath();
  ctx.arc(50, 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f6dab';
  ctx.beginPath();
  ctx.arc(-4, -20, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#dff2ff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('H2O', 0, 12);
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = 'rgba(61,155,233,0.85)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(x + (52 + i * 5) * scale, y + (22 + i * 9) * scale, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlot(ctx, world, index, t) {
  const r = plotRect(index);
  const plot = world.plots[index];
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = plot.watered ? '#6d4423' : '#8a5a33';
  ctx.fill();
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let line = 1; line <= 3; line += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + line * 38);
    ctx.lineTo(r.x + r.w - 10, r.y + line * 38);
    ctx.stroke();
  }
  if (index === world.cursor) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.stroke();
  }
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  if (plot.cropIndex === -1) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Empty bed', r.x + 10, r.y + 22);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Click / Enter: plant', r.x + 10, r.y + 42);
    return;
  }
  const crop = CROPS[plot.cropIndex];
  drawCrop(ctx, plot, r.x + r.w / 2, r.y + r.h - 14, t);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(crop.name, r.x + 10, r.y + 22);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = plot.stage === 3 ? '#ffd23e' : '#eaf7e2';
  ctx.fillText(STAGE_NAMES[plot.stage], r.x + 10, r.y + 41);
  ctx.fillStyle = plot.watered ? '#9fd8ff' : '#ffb3a0';
  ctx.fillText(plot.watered ? 'Watered' : 'Thirsty', r.x + r.w - 58, r.y + 22);
  if (world.tool === 'water' && index === world.cursor) {
    drawWateringCan(ctx, r.x + r.w - 42, r.y + 52, 0.62, plot.watered === false);
  }
}

function panelBox(ctx, x, y, w, h, title) {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(255,251,238,0.96)';
  ctx.fill();
  ctx.strokeStyle = '#7a5a2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3418';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 14, y + 24);
}

function drawPanel(ctx, world) {
  const { x, w } = PANEL;
  // Tool in hand: the watering can is the star of this panel whenever it is held.
  panelBox(ctx, x, 96, w, 118, 'TOOL IN HAND');
  if (world.tool === 'water') {
    drawWateringCan(ctx, x + 58, 168, 1.15, true);
    ctx.fillStyle = '#1f4d6e';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Watering Can', x + 118, 152);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#4a3418';
    ctx.fillText('In hand now. Click a thirsty crop to water it.', x + 118, 176);
    ctx.fillText('Keys: Q changes tool, W selects the can.', x + 118, 196);
  } else {
    ctx.fillStyle = world.tool === 'plant' ? '#57a639' : '#b07a2a';
    ctx.beginPath();
    ctx.arc(x + 52, 158, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbea';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.tool === 'plant' ? 'SEED' : 'BASKET', x + 52, 163);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f4d6e';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(world.tool === 'plant' ? 'Seed Bag' : 'Harvest Basket', x + 118, 152);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#4a3418';
    ctx.fillText(world.tool === 'plant' ? 'In hand now. Click an empty bed to plant.' : 'In hand now. Click a ready crop to harvest.', x + 118, 176);
    ctx.fillText('Press W to take the Watering Can instead.', x + 118, 196);
  }
  // Seed and harvest inventories, side by side in one wide box.
  panelBox(ctx, x, 226, w, 148, 'SEED INVENTORY');
  ctx.fillStyle = '#4a3418';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('HARVEST INVENTORY', x + 250, 250);
  CROPS.forEach((crop, i) => {
    const y = 272 + i * 27;
    ctx.fillStyle = i === world.selectedSeed ? '#ffe9a8' : 'transparent';
    if (i === world.selectedSeed) roundRect(ctx, x + 8, y - 16, 232, 24, 6), ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 24, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33240f';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`${crop.key}. ${crop.name} seeds x${world.seeds[i]}`, x + 40, y);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 274, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33240f';
    ctx.fillText(`${crop.name} harvested x${world.harvest[i]}`, x + 290, y);
  });
  // Season calendar: four seasons, seven days each, today highlighted.
  panelBox(ctx, x, 386, w, 168, `SEASON CALENDAR - ${world.season.name}, Day ${world.dayInSeason} of 7`);
  SEASONS.forEach((season, s) => {
    const y = 424 + s * 31;
    ctx.fillStyle = s === world.seasonIndex ? '#4a3418' : '#8a7452';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(season.name, x + 14, y + 4);
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const dayNumber = s * DAYS_PER_SEASON + d;
      const cx = x + 96 + d * 36;
      ctx.beginPath();
      ctx.arc(cx, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = dayNumber < world.day ? '#79c25f' : dayNumber === world.day ? '#ffd23e' : '#e8dcc2';
      ctx.fill();
      ctx.strokeStyle = '#7a5a2e';
      ctx.lineWidth = dayNumber === world.day ? 3 : 1;
      ctx.stroke();
      ctx.fillStyle = '#33240f';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx, y + 4);
      ctx.textAlign = 'left';
    }
  });
  // Goal and shop line.
  panelBox(ctx, x, 566, w, 82, 'SEASON GOAL');
  ctx.fillStyle = '#33240f';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Earn ${GOAL_COINS} coins before Winter ends. Coins: ${world.coins}  Score: ${world.score}`, x + 14, 604);
  roundRect(ctx, x + 14, 612, w - 28, 14, 7);
  ctx.fillStyle = '#e8dcc2';
  ctx.fill();
  roundRect(ctx, x + 14, 612, Math.min(w - 28, ((w - 28) * world.coins) / GOAL_COINS), 14, 7);
  ctx.fillStyle = '#f0a51e';
  ctx.fill();
  ctx.fillStyle = '#33240f';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('B buys a seed (6 coins) - N ends the day', x + 14, 642);
}

/** Draw the whole garden scene for a screen (title, play or over share the same garden). */
export function drawGarden(ctx, world, screen, t) {
  const season = world.season;
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, season.grass);
  grad.addColorStop(1, '#4e8a3c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(70, 52, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 92, FIELD.width, 6);
  ctx.fillStyle = '#2c4a1e';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GARDEN KEEPER: Four Seasons', 24, 48);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#24401a';
  ctx.fillText(world.message, 24, 76);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Coins ${world.coins}   Day ${world.day}/28   ${season.name}`, FIELD.width - 24, 48);
  ctx.textAlign = 'left';
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, t);
  for (const p of world.particles) {
    const r = plotRect(p.plot);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2 + p.dx, r.y + r.h - 30 + p.dy + p.age * 30, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawPanel(ctx, world);
  ctx.fillStyle = 'rgba(30,50,20,0.88)';
  roundRect(ctx, 24, 664, 706, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Mouse: click a bed to use the tool in hand.  Keys: 1-4 seed, Q tool, W can, Arrows move, Enter use, N next day, B buy seed', 38, 689);
  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(20,40,16,0.55)';
    roundRect(ctx, 120, 250, 500, 130, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Grow. Water. Harvest.', 148, 300);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Plant all four crops, keep them watered, and reach', 148, 332);
    ctx.fillText('300 coins before the last winter day ends.', 148, 356);
  }
  if (screen === SCREEN_OVER) {
    ctx.fillStyle = 'rgba(20,40,16,0.62)';
    roundRect(ctx, 120, 250, 500, 130, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(world.won ? 'A GOLDEN HARVEST YEAR!' : 'THE YEAR HAS ENDED', 148, 300);
    ctx.fillStyle = '#ffffff';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(`Final coins ${world.coins} - crops harvested ${world.harvestedTotal} - score ${world.score}`, 148, 332);
    ctx.fillText('Press R to start a fresh year.', 148, 356);
  }
}
