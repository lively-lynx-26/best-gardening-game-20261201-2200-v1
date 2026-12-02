// SUNGROVE — staged scenes for the screenshots. Each scene builds one
// fixed garden state (no randomness at scene time), so the screenshots are
// real renders of the game's own code and identical on every run.
// Cover: Day 12, summer, every growth stage on screen, the can in hand.
// Late: Day 20, autumn, ripe pumpkins and a full basket.
// End: Day 28, the Harvest Festival results.
// Title: the title screen over a young garden.

import { createWorld } from './world.js';

function setBed(world, i, crop, progress, moisture, weed = false) {
  world.beds[i] = { crop, progress, moisture, weed };
}

function setBasket(world, counts) {
  for (const [id, n] of Object.entries(counts)) world.basket[id] = n;
}

function applyCover(world) {
  world.day = 12; // Summer: tomatoes and sunflowers are the star crops.
  world.coins = 486;
  world.tool = 'can';
  world.phase = 'playing';
  // Row 1: ripe pea, sprouting carrot, growing tomato, fresh sunflower, growing pumpkin.
  setBed(world, 0, 'pea', 2, 1);
  setBed(world, 1, 'carrot', 1, 2);
  setBed(world, 2, 'tomato', 2, 2);
  setBed(world, 3, 'sunflower', 0, 1);
  setBed(world, 4, 'pumpkin', 3, 0);
  // Row 2: ripe tomato, sprouting pumpkin, growing frostberry, growing pea, ripe carrot.
  setBed(world, 5, 'tomato', 4, 1);
  setBed(world, 6, 'pumpkin', 1, 2);
  setBed(world, 7, 'frostberry', 3, 1, true); // one weed to pull
  setBed(world, 8, 'pea', 1, 2);
  setBed(world, 9, 'carrot', 4, 0);
  // Row 3: ripe sunflower, ripe frostberry, sprouting tomato, fresh pea, ripe pumpkin.
  setBed(world, 10, 'sunflower', 4, 2);
  setBed(world, 11, 'frostberry', 6, 1);
  setBed(world, 12, 'tomato', 1, 2);
  setBed(world, 13, 'pea', 0, 0);
  setBed(world, 14, 'pumpkin', 7, 2);
  // Row 4: growing carrot, growing sunflower, sprouting frostberry, fresh tomato, ripe pea.
  setBed(world, 15, 'carrot', 2, 1);
  setBed(world, 16, 'sunflower', 2, 2);
  setBed(world, 17, 'frostberry', 1, 0);
  setBed(world, 18, 'tomato', 0, 1);
  setBed(world, 19, 'pea', 2, 2);
  setBasket(world, { pea: 5, carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1, frostberry: 0 });
  world.seeds = { pea: 3, carrot: 2, tomato: 2, sunflower: 1, pumpkin: 0, frostberry: 1 };
  // One market order is ready to deliver from the basket.
  world.orders = [
    { crop: 'tomato', count: 2, reward: 55, done: false },
    { crop: 'pumpkin', count: 3, reward: 121, done: false },
    { crop: 'carrot', count: 4, reward: 63, done: false },
  ];
  world.lastWateredBed = 2;
  world.waterAnim = 0.6;
  world.shotFreeze = true;
  world.toast = 'Watered the Tomato. Moisture 2/2.';
}

function applyLate(world) {
  world.day = 20; // Autumn: pumpkins are the star crop, worth double.
  world.coins = 1040;
  world.tool = 'pea';
  world.phase = 'playing';
  // A pumpkin patch in full: ripe pumpkins, one still growing, frostberries coming up.
  setBed(world, 0, 'pumpkin', 6, 2);
  setBed(world, 1, 'pumpkin', 6, 1);
  setBed(world, 2, 'pumpkin', 4, 2);
  setBed(world, 3, 'pumpkin', 6, 2);
  setBed(world, 4, 'pumpkin', 2, 1);
  setBed(world, 5, 'frostberry', 2, 2);
  setBed(world, 6, 'frostberry', 4, 1);
  setBed(world, 7, 'frostberry', 1, 2);
  setBed(world, 8, 'carrot', 3, 0);
  setBed(world, 9, 'tomato', 4, 1);
  setBed(world, 10, 'pumpkin', 6, 0);
  setBed(world, 11, 'sunflower', 4, 2);
  setBed(world, 12, 'carrot', 1, 1);
  setBed(world, 13, 'pea', 2, 2);
  setBed(world, 14, 'pumpkin', 5, 1);
  setBed(world, 15, 'frostberry', 5, 2);
  setBed(world, 16, 'tomato', 2, 0);
  setBed(world, 17, 'carrot', 4, 2);
  setBed(world, 18, 'pea', 0, 1);
  setBed(world, 19, 'pumpkin', 6, 2);
  setBasket(world, { pea: 6, carrot: 7, tomato: 5, sunflower: 4, pumpkin: 8, frostberry: 3 });
  world.seeds = { pea: 2, carrot: 1, tomato: 1, sunflower: 0, pumpkin: 2, frostberry: 3 };
  world.orders = [
    { crop: 'pumpkin', count: 3, reward: 121, done: false },
    { crop: 'frostberry', count: 2, reward: 71, done: false },
    { crop: 'carrot', count: 4, reward: 63, done: false },
  ];
  world.toast = 'Harvested Pumpkin — sold for 64 coins (star crop!).';
}

function applyEnd(world) {
  world.day = 28;
  world.coins = 1230;
  world.phase = 'festival';
  world.festival = { coins: 1230, goal: 1200, harvested: 41, orders: 5, weeds: 6, grade: 'S', met: true };
  world.best = 1230;
  world.stats = { planted: 58, watered: 74, harvested: 41, weedsPulled: 6, ordersDone: 5, earned: 1180 };
  setBasket(world, { pea: 2, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 3, frostberry: 2 });
}

function applyTitle(world) {
  world.phase = 'title';
  setBed(world, 0, 'pea', 1, 2);
  setBed(world, 1, 'carrot', 2, 1);
  setBed(world, 2, 'tomato', 2, 2);
  setBed(world, 5, 'sunflower', 3, 1);
  setBed(world, 6, 'pumpkin', 2, 2);
  setBed(world, 10, 'frostberry', 1, 1);
  setBed(world, 15, 'pea', 2, 2);
  setBed(world, 19, 'carrot', 1, 1);
}

// Returns a world staged for the named screenshot, or null for live play.
export function applyShot(name, seed = 20261202) {
  const world = createWorld(seed);
  if (name === 'cover') applyCover(world);
  else if (name === 'late') applyLate(world);
  else if (name === 'end') applyEnd(world);
  else if (name === 'title') applyTitle(world);
  else return null;
  return world;
}
