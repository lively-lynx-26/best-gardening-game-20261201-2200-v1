// SUNGROVE — keyboard and mouse. Every clickable thing on screen has one
// rect helper here; render.js draws the same rects, so a button is never
// drawn somewhere its click does not land.

import { CROPS } from './config.js';
import { bedRect, clickBed, deliverOrder, endDay, selectTool, startPlaying, dismissNight } from './world.js';
import { toggleMute, unlockAudio } from './audio.js';

export const PACKET_TOP = 132;
export const PACKET_H = 64;
export const PACKET_GAP = 8;

export function seedPacketRect(i) {
  return { x: 8, y: PACKET_TOP + i * (PACKET_H + PACKET_GAP), w: 188, h: PACKET_H };
}

export function toolButtonRect(kind) {
  return kind === 'can'
    ? { x: 8, y: 564, w: 92, h: 40 }
    : { x: 104, y: 564, w: 92, h: 40 };
}

export function endDayRect() {
  return { x: 872, y: 632, w: 200, h: 56 };
}

export function orderRect(i) {
  return { x: 1092, y: 392 + i * 70, w: 172, h: 62 };
}

export function startButtonRect() {
  return { x: 490, y: 470, w: 300, h: 64 };
}

export function nightButtonRect() {
  return { x: 490, y: 440, w: 300, h: 56 };
}

export function againButtonRect() {
  return { x: 490, y: 556, w: 300, h: 56 };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function createInput() {
  return { mx: -1, my: -1, hoverBed: -1, hoverPacket: -1, hoverOrder: -1, paused: false };
}

export function toLogical(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * 1280,
    y: ((clientY - r.top) / r.height) * 720,
  };
}

export function handleMove(input, x, y) {
  input.mx = x;
  input.my = y;
  input.hoverBed = -1;
  input.hoverPacket = -1;
  input.hoverOrder = -1;
  for (let i = 0; i < 20; i += 1) {
    if (inside(bedRect(i), x, y)) input.hoverBed = i;
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(seedPacketRect(i), x, y)) input.hoverPacket = i;
  }
  for (let i = 0; i < 3; i += 1) {
    if (inside(orderRect(i), x, y)) input.hoverOrder = i;
  }
}

// Returns 'restart' when the player asks to start a fresh garden.
export function handleClick(world, input, x, y) {
  unlockAudio();
  if (world.phase === 'title') {
    if (inside(startButtonRect(), x, y)) startPlaying(world);
    return null;
  }
  if (world.phase === 'night') {
    if (inside(nightButtonRect(), x, y)) dismissNight(world);
    return null;
  }
  if (world.phase === 'festival') {
    if (inside(againButtonRect(), x, y)) return 'restart';
    return null;
  }
  if (world.phase !== 'playing' || input.paused) return null;
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(seedPacketRect(i), x, y)) { selectTool(world, CROPS[i].id); return null; }
  }
  if (inside(toolButtonRect('can'), x, y)) { selectTool(world, 'can'); return null; }
  if (inside(toolButtonRect('shovel'), x, y)) { selectTool(world, 'shovel'); return null; }
  for (let i = 0; i < 3; i += 1) {
    if (inside(orderRect(i), x, y)) { deliverOrder(world, i); return null; }
  }
  if (inside(endDayRect(), x, y)) { endDay(world); return null; }
  for (let i = 0; i < 20; i += 1) {
    if (inside(bedRect(i), x, y)) { clickBed(world, i); return null; }
  }
  return null;
}

// Returns 'restart' when the key asks for a fresh garden.
export function handleKey(world, input, key) {
  unlockAudio();
  if (key === 'm' || key === 'M') return toggleMute() ? 'muted' : 'unmuted';
  if (world.phase === 'title' && (key === 'Enter' || key === ' ')) { startPlaying(world); return null; }
  if (world.phase === 'night' && (key === 'Enter' || key === ' ')) { dismissNight(world); return null; }
  if (world.phase === 'festival' && (key === 'r' || key === 'R' || key === 'Enter')) return 'restart';
  if (world.phase !== 'playing') return null;
  if (key === 'p' || key === 'P') { input.paused = !input.paused; return null; }
  if (input.paused) return null;
  if (key >= '1' && key <= '6') { selectTool(world, CROPS[Number(key) - 1].id); return null; }
  if (key === 'w' || key === 'W') { selectTool(world, 'can'); return null; }
  if (key === 'e' || key === 'E') { selectTool(world, 'shovel'); return null; }
  if (key === ' ' || key === 'Enter') { endDay(world); return null; }
  return null;
}
