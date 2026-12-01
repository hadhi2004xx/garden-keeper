// Garden Keeper entry point: boot the world, wire input, run the render loop, and stage
// the deterministic screenshot scenes when the page is opened with ?shot=...

import { FIELD } from './config.js';
import { GardenWorld } from './world.js';
import { drawGarden, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const world = new GardenWorld(seed);

let screen = SCREEN_PLAY;
const shotName = params.get('shot');
if (shotName) {
  screen = stageShot(shotName, world).screen;
} else {
  // A fresh live game starts as a working garden, not an empty field: three teaching beds.
  world.selectedSeed = 0;
  world.plant(0);
  world.water(0);
  world.selectedSeed = 2;
  world.plant(1);
  world.tool = 'water';
  world.cursor = 0;
}

function announce() {
  if (status) status.textContent = world.message;
}

attachInput(canvas, world, announce);
announce();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  world.tickParticles(dt);
  if (world.over) screen = SCREEN_OVER;
  else if (screen === SCREEN_OVER) screen = SCREEN_PLAY;
  drawGarden(ctx, world, shotName ? screen : screen === SCREEN_TITLE ? SCREEN_PLAY : screen, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
