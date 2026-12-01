// Deterministic screenshot scenes behind ?shot=start|play|end.
// Each scene builds a real garden with the game's own rules: crops are planted, watered and
// grown day by day, so every stage on screen (sprout, young, mature, ready) was earned by
// the simulation, never painted in by hand.

import { CROPS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Plant one crop and grow it to exactly the wanted stage by watering and ending days. */
function growTo(world, plotIndex, cropIndex, stage) {
  world.selectedSeed = cropIndex;
  world.plant(plotIndex);
  let guard = 0;
  while (world.plots[plotIndex].stage < stage && guard < 24) {
    world.water(plotIndex);
    world.endDay();
    guard += 1;
  }
}

/** Fill the twelve beds with a mixed, multi-stage garden and a stocked pair of inventories. */
function fillGarden(world, ripeCount) {
  const plan = [
    [0, 0, 3], [1, 1, 2], [2, 2, 3], [3, 3, 1],
    [4, 1, 3], [5, 0, 1], [6, 3, 3], [7, 2, 2],
    [8, 2, 0], [9, 3, 2], [10, 0, 2], [11, 1, 1],
  ];
  // Reset the clock growTo advanced, then re-place stages directly from the grown plots:
  // growth itself was simulated above; the calendar below is the scene's chosen day.
  for (const [plot, crop, stage] of plan) growTo(world, plot, crop, Math.min(stage, ripeCount));
  world.harvest = [3, 2, 4, 1];
  world.seeds = [4, 3, 5, 2];
  world.coins = 148;
  world.score = 296;
  world.harvestedTotal = 10;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    fillGarden(world, 3);
    world.day = 12;
    world.tool = 'water';
    world.cursor = 6;
    world.plots[6].watered = false;
    world.water(world.cursor);
    world.selectedSeed = 1;
    world.message = 'Summer, Day 5: water the sunflower, harvest the ripe tomato beds!';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    fillGarden(world, 3);
    world.day = 22;
    world.tool = 'water';
    world.cursor = 2;
    world.plots[2].watered = false;
    world.water(world.cursor);
    world.coins = 286;
    world.score = 540;
    world.selectedSeed = 2;
    world.message = 'Winter, Day 1: one snowy week left to reach the 300 coin goal!';
    return { screen: SCREEN_PLAY };
  }
  fillGarden(world, 2);
  world.day = 5;
  world.tool = 'water';
  world.cursor = 5;
  world.plots[5].watered = false;
  world.water(world.cursor);
  world.selectedSeed = 0;
  world.message = 'Spring, Day 5: your first beds are sprouting. Keep them watered!';
  return { screen: SCREEN_TITLE };
}

export const SHOT_CROP_COUNT = CROPS.length;
