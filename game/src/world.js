// Garden Keeper world: beds, crops, inventories, coins, the day/season clock and particles.
// Pure game rules with no drawing and no DOM, so the screenshot scenes and the live game
// both step the exact same simulation.

import { CROPS, DAYS_PER_SEASON, GOAL_COINS, SEASONS, TOTAL_DAYS } from './config.js';

export const EVENT_HARVEST = 1;
export const EVENT_DAY = 2;
export const EVENT_OVER = 4;

/** Small deterministic random source so a seed always grows the same garden. */
export function makeRandom(seed) {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** One garden bed plot: empty, or holding one crop with a growth stage and a thirst flag. */
function emptyPlot() {
  return { cropIndex: -1, stage: 0, watered: false, growthDays: 0, sway: 0 };
}

export class GardenWorld {
  constructor(seed = 1) {
    this.random = makeRandom(seed);
    this.reset();
  }

  reset() {
    this.plots = Array.from({ length: 12 }, emptyPlot);
    this.seeds = CROPS.map((crop) => crop.seedStart);
    this.harvest = CROPS.map(() => 0);
    this.selectedSeed = 0;
    this.tool = 'water';
    this.cursor = 5;
    this.coins = 20;
    this.score = 0;
    this.day = 1;
    this.harvestedTotal = 0;
    this.over = false;
    this.won = false;
    this.message = 'Pick a seed, plant it, then water it with the can.';
    this.particles = [];
    this.raining = false;
  }

  get seasonIndex() {
    return Math.min(SEASONS.length - 1, Math.floor((this.day - 1) / DAYS_PER_SEASON));
  }

  get season() {
    return SEASONS[this.seasonIndex];
  }

  get dayInSeason() {
    return ((this.day - 1) % DAYS_PER_SEASON) + 1;
  }

  /** Plant the selected seed in a plot; returns false when the plot or the seed bag refuses. */
  plant(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || plot.cropIndex !== -1 || this.seeds[this.selectedSeed] <= 0 || this.over) return false;
    plot.cropIndex = this.selectedSeed;
    plot.stage = 0;
    plot.watered = false;
    plot.growthDays = 0;
    plot.sway = this.random() * Math.PI * 2;
    this.seeds[this.selectedSeed] -= 1;
    this.message = `${CROPS[plot.cropIndex].name} planted. Water it, then end the day to grow it.`;
    this.burst(plotIndex, '#8a5a33', 5);
    return true;
  }

  /** Water a planted plot with the can in hand; spawns the blue droplet particles. */
  water(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || plot.cropIndex === -1 || plot.watered || this.over) return false;
    plot.watered = true;
    this.message = `${CROPS[plot.cropIndex].name} watered. It will grow overnight.`;
    this.burst(plotIndex, '#3d9be9', 12);
    return true;
  }

  /** Harvest a stage-3 crop into the harvest inventory and pay its sell price in coins. */
  harvestCrop(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || plot.cropIndex === -1 || plot.stage < 3 || this.over) return 0;
    const crop = CROPS[plot.cropIndex];
    this.harvest[plot.cropIndex] += 1;
    this.harvestedTotal += 1;
    this.coins += crop.sellPrice;
    this.score += crop.sellPrice * 2;
    this.burst(plotIndex, crop.fruit, 10);
    this.plots[plotIndex] = emptyPlot();
    this.message = `Harvested ${crop.name}: +${crop.sellPrice} coins. Sold straight from the basket.`;
    if (this.coins >= GOAL_COINS) {
      this.won = true;
      this.over = true;
      this.message = `Goal reached! ${this.coins} coins before the year ended. You win!`;
    }
    return EVENT_HARVEST;
  }

  /** Act on a plot with whichever tool is in hand; the mouse and the keyboard both call this. */
  actOnPlot(plotIndex) {
    if (this.tool === 'plant') return this.plant(plotIndex) ? 0 : 0;
    if (this.tool === 'water') return this.water(plotIndex) ? 0 : 0;
    return this.harvestCrop(plotIndex);
  }

  /** End the day: watered crops grow, rain may water the rest, the calendar advances. */
  endDay() {
    if (this.over) return EVENT_OVER;
    const season = this.season;
    this.raining = this.random() < season.rainChance;
    for (const plot of this.plots) {
      if (plot.cropIndex === -1) continue;
      const wateredToday = plot.watered || this.raining;
      if (wateredToday && plot.stage < 3) {
        plot.growthDays += 1 + Math.max(0, season.growthBonus - (season.name === 'Winter' ? 1 : 0));
        const needed = CROPS[plot.cropIndex].daysToGrow;
        while (plot.growthDays >= needed && plot.stage < 3) {
          plot.growthDays -= needed;
          plot.stage += 1;
        }
      }
      plot.watered = false;
    }
    this.day += 1;
    this.score += 2;
    if (this.raining) this.message = 'Rain overnight! Every planted bed was watered for free.';
    if (this.day > TOTAL_DAYS) {
      this.day = TOTAL_DAYS;
      this.over = true;
      this.won = this.coins >= GOAL_COINS;
      this.message = this.won
        ? `The year ends with ${this.coins} coins. Garden Keeper champion!`
        : `The year ends with ${this.coins} of ${GOAL_COINS} coins. Try a faster crop mix next year.`;
      return EVENT_DAY | EVENT_OVER;
    }
    return EVENT_DAY;
  }

  /** Buy one seed of the selected crop for 6 coins, so a spent seed bag is never a dead end. */
  buySeed() {
    if (this.coins < 6 || this.over) return false;
    this.coins -= 6;
    this.seeds[this.selectedSeed] += 1;
    this.message = `Bought 1 ${CROPS[this.selectedSeed].name} seed for 6 coins.`;
    return true;
  }

  burst(plotIndex, colour, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        plot: plotIndex,
        dx: (this.random() - 0.5) * 70,
        dy: -this.random() * 46,
        life: 0.7 + this.random() * 0.5,
        age: 0,
        colour,
        size: 2 + this.random() * 3,
      });
    }
    if (this.particles.length > 240) this.particles.splice(0, this.particles.length - 240);
  }

  /** Advance particle ages; called by the render loop with real elapsed seconds. */
  tickParticles(dt) {
    for (const p of this.particles) p.age += dt;
    this.particles = this.particles.filter((p) => p.age < p.life);
  }
}
