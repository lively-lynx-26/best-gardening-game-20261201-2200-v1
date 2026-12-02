// SUNGROVE — tuning, crops, seasons and layout in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// A garden year is 28 days: 7 days per season. The game ends at the
// Harvest Festival after Day 28, with a coin goal to chase.
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 1200;
export const START_COINS = 50;

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const SEASONS = [
  { name: 'Spring', icon: '🌱', color: '#7fb069', star: 'pea', blurb: 'Peas love the spring rain.' },
  { name: 'Summer', icon: '☀️', color: '#f2a541', star: 'tomato', blurb: 'Tomatoes ripen fast in summer sun.' },
  { name: 'Autumn', icon: '🍂', color: '#c96f2e', star: 'pumpkin', blurb: 'Pumpkins swell in the autumn chill.' },
  { name: 'Winter', icon: '❄️', color: '#7fa8c9', star: 'frostberry', blurb: 'Frostberries shine in the snow.' },
];

// days: days of watering needed to ripen. cost: coins per seed. sell: coins
// per harvested crop. star: this crop is the season's star crop (2x sell).
// seasons: where it grows at full speed; elsewhere it needs one extra day.
export const CROPS = [
  { id: 'pea', name: 'Pea Sprout', days: 2, cost: 3, sell: 8, seasons: [0, 1], leaf: '#5da24a', fruit: '#7ed957', kind: 'pea' },
  { id: 'carrot', name: 'Carrot', days: 3, cost: 4, sell: 12, seasons: [0, 2], leaf: '#4e9a51', fruit: '#f08c1e', kind: 'carrot' },
  { id: 'tomato', name: 'Tomato', days: 4, cost: 6, sell: 20, seasons: [1], leaf: '#3f8f3a', fruit: '#e23b2e', kind: 'tomato' },
  { id: 'sunflower', name: 'Sunflower', days: 4, cost: 5, sell: 18, seasons: [1], leaf: '#4e9a51', fruit: '#f7c948', kind: 'sunflower' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, cost: 8, sell: 32, seasons: [2], leaf: '#3e7d32', fruit: '#ef7d1a', kind: 'pumpkin' },
  { id: 'frostberry', name: 'Frostberry', days: 5, cost: 7, sell: 28, seasons: [3], leaf: '#5b8a72', fruit: '#6a8dff', kind: 'frostberry' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Moisture 0..2 per bed. A watered bed grows one stage-step a day; a dry
// bed stalls; rain waters every bed by 1. Out-of-season crops need one
// extra watered day before they ripen.
export const MOISTURE_MAX = 2;
export const WEED_CHANCE_PER_DAY = 0.14;
export const RAIN_CHANCE = 0.3;

// Market orders: deliver the named crops from the basket for bonus coins.
export const ORDER_SLOTS = 3;

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 0, y: 56, w: 1280, h: 40 },
  seeds: { x: 8, y: 104, w: 188, h: 500 },
  garden: { x: 204, y: 104, cols: 5, rows: 4, bedW: 164, bedH: 118, gapX: 10, gapY: 10 },
  basket: { x: 1084, y: 104, w: 188, h: 250 },
  orders: { x: 1084, y: 362, w: 188, h: 242 },
  ground: { x: 204, y: 612, w: 872, h: 100 },
};

export const PALETTE = {
  sky: '#bfe3c0',
  grass: '#8fc97e',
  grassDark: '#79b96a',
  soil: '#6b4a2f',
  soilDark: '#54381f',
  soilWet: '#4a3220',
  bedEdge: '#8a6b45',
  panel: '#fff8e7',
  panelEdge: '#d9c9a3',
  ink: '#2e2a1e',
  muted: '#6f6a55',
  gold: '#f2a541',
  water: '#4aa8dd',
  cream: '#fdf6e3',
  red: '#d64541',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best festival result is kept between visits (this browser only). */
export const BEST_KEY = 'sungrove.best';
