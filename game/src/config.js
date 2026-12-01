// Garden Keeper configuration: field size, crop catalogue, seasons and the season goal.
// Every number the rest of the game balances against lives here, in one place.

export const FIELD = { width: 1280, height: 720 };
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const DAYS_PER_SEASON = 7;

/** The four seasons in order; `growthBonus` speeds or slows a watered crop's daily growth. */
export const SEASONS = [
  { name: 'Spring', sky: '#aee3f5', grass: '#79c25f', growthBonus: 1, rainChance: 0.25 },
  { name: 'Summer', sky: '#8fd4f7', grass: '#63b84e', growthBonus: 1, rainChance: 0.1 },
  { name: 'Autumn', sky: '#f7cf9a', grass: '#a9a24f', growthBonus: 0, rainChance: 0.15 },
  { name: 'Winter', sky: '#d7e6f2', grass: '#b9cdb4', growthBonus: -1, rainChance: 0 },
];

/** Growth stages every crop passes through; stage 3 is ready to harvest. */
export const STAGE_NAMES = ['Sprout', 'Young', 'Mature', 'Ready to harvest'];

/**
 * Crop catalogue. daysToGrow counts watered days to reach the next stage, sellPrice is the
 * coins one harvested crop earns, and colours drive the procedural drawing in render.js.
 */
export const CROPS = [
  { id: 'tomato', name: 'Tomato', key: '1', seedStart: 6, daysToGrow: 1, sellPrice: 18, leaf: '#3e9e4f', fruit: '#e5484d', stem: '#2f7a3d' },
  { id: 'pumpkin', name: 'Pumpkin', key: '2', seedStart: 4, daysToGrow: 2, sellPrice: 34, leaf: '#57a639', fruit: '#f08c1e', stem: '#3c7a2a' },
  { id: 'berry', name: 'Berry', key: '3', seedStart: 5, daysToGrow: 1, sellPrice: 24, leaf: '#4c9a5f', fruit: '#7b4fd0', stem: '#356b45' },
  { id: 'sunflower', name: 'Sunflower', key: '4', seedStart: 4, daysToGrow: 2, sellPrice: 30, leaf: '#5da244', fruit: '#ffd23e', stem: '#477c33' },
];

export const GOAL_COINS = 300;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;
export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOLS = [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST];
