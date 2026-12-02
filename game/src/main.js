// SUNGROVE — boot and the fixed-step loop. ?shot=cover|late|end|title
// renders one staged scene for the screenshots; ?demo=1 runs a scripted
// autopilot through live play so the game can be play-tested headless;
// with no query the game opens on the title screen for a human player.

import { FIELD, STEP } from './config.js';
import { createWorld, statsSummary, clickBed, endDay, selectTool } from './world.js';
import { render } from './render.js';
import { createInput, handleClick, handleKey, handleMove, toLogical } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 20261202);
const demo = params.get('demo') === '1';

let world = shotName ? applyShot(shotName, seed) : createWorld(seed);
if (!world) world = createWorld(seed);
const input = createInput();
let t = 0;
let last = performance.now();
let acc = 0;

function announce() {
  if (!statusEl) return;
  const s = statsSummary(world);
  statusEl.textContent = `Sungrove, day ${s.day} of 28, ${s.coins} coins, `
    + `${s.growing} crops growing, ${s.ripe} ripe, ${s.basket} in the basket.`;
}

function restart() {
  world = createWorld(Date.now() % 2147483647);
  world.phase = 'playing';
  input.paused = false;
  announce();
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toLogical(canvas, ev.clientX, ev.clientY);
  handleMove(input, p.x, p.y);
});
canvas.addEventListener('click', (ev) => {
  const p = toLogical(canvas, ev.clientX, ev.clientY);
  if (handleClick(world, input, p.x, p.y) === 'restart') restart();
  announce();
});
window.addEventListener('keydown', (ev) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(ev.key)) ev.preventDefault();
  const out = handleKey(world, input, ev.key);
  if (out === 'restart') restart();
  announce();
});

// Demo autopilot: plant, water, end the day, repeat — the live-play check.
if (demo) {
  world.phase = 'playing';
  let step = 0;
  const tick = () => {
    if (world.phase === 'festival') return;
    if (world.phase === 'night') {
      world.phase = 'playing';
      return;
    }
    const crops = ['pea', 'carrot', 'tomato', 'sunflower', 'pumpkin', 'frostberry'];
    const i = step % 20;
    if (step < 20) {
      selectTool(world, crops[step % crops.length]);
      clickBed(world, i);
    } else if (step < 40) {
      selectTool(world, 'can');
      clickBed(world, i - 20);
    } else {
      endDay(world);
      step = -1;
    }
    step += 1;
    announce();
  };
  setInterval(tick, 120);
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    t += STEP;
    if (world.waterAnim > 0 && !world.shotFreeze) world.waterAnim -= STEP;
  }
  render(ctx, world, input, t);
  if (!window.__ready) {
    window.__ready = true;
    window.__garden = statsSummary(world);
  }
  window.__garden = statsSummary(world);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
