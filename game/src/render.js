// SUNGROVE — every pixel the player sees. Canvas 2D, all art drawn in
// code: no image files, no network. The beds are the hero; the panels stay
// tidy and the HUD stays legible when the screenshot is shrunk to a
// contact-sheet cell.

import {
  FIELD, CROPS, CROP_BY_ID, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS,
  SEASONS, PALETTE, FONT, LAYOUT, MOISTURE_MAX,
} from './config.js';
import { seasonOf, stageOf, isRipe, sellPrice, daysNeeded, bedRect } from './world.js';
import { seedPacketRect, toolButtonRect, endDayRect, orderRect } from './input.js';
import { isMuted } from './audio.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// One plant, drawn for its crop kind at its growth stage, inside a box.
// Stage 0: seed mound. 1: sprout. 2: growing plant. 3: ripe, fruit showing.
export function drawCrop(ctx, crop, stage, x, y, w, h) {
  const cx = x + w / 2;
  const base = y + h - 8;
  if (stage === 0) {
    ellipse(ctx, cx, base - 4, w * 0.22, 7, '#54381f');
    circle(ctx, cx - 8, base - 8, 3, '#d9c9a3');
    circle(ctx, cx + 7, base - 7, 3, '#d9c9a3');
    circle(ctx, cx, base - 10, 3, '#e8dcc0');
    return;
  }
  const leaf = crop.leaf;
  const fruit = crop.fruit;
  if (stage === 1) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx - 6, base - 18, cx - 14, base - 24);
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + 6, base - 18, cx + 14, base - 24);
    ctx.stroke();
    ellipse(ctx, cx - 14, base - 26, 9, 5, leaf);
    ellipse(ctx, cx + 14, base - 26, 9, 5, leaf);
    return;
  }
  if (crop.kind === 'sunflower') {
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - h * 0.62);
    ctx.stroke();
    ellipse(ctx, cx - 16, base - 26, 13, 6, leaf);
    ellipse(ctx, cx + 16, base - 40, 13, 6, leaf);
    if (stage === 3) {
      circle(ctx, cx, base - h * 0.72, 20, fruit);
      circle(ctx, cx, base - h * 0.72, 11, '#8a5a1d');
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ellipse(ctx, cx + Math.cos(a) * 22, base - h * 0.72 + Math.sin(a) * 22, 7, 4, fruit);
      }
    } else {
      circle(ctx, cx, base - h * 0.72, 12, '#6b8e4e');
    }
    return;
  }
  if (crop.kind === 'pumpkin') {
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx - 20, base - 20, cx - 34, base - 14);
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + 20, base - 22, cx + 34, base - 16);
    ctx.stroke();
    ellipse(ctx, cx - 30, base - 26, 18, 10, leaf);
    ellipse(ctx, cx + 30, base - 28, 18, 10, leaf);
    ellipse(ctx, cx, base - 18, 16, 9, leaf);
    if (stage === 3) {
      ellipse(ctx, cx, base - 16, 26, 20, fruit);
      ctx.strokeStyle = '#c85f10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, base - 34);
      ctx.quadraticCurveTo(cx - 10, base - 14, cx - 8, base + 2);
      ctx.moveTo(cx + 8, base - 34);
      ctx.quadraticCurveTo(cx + 10, base - 14, cx + 8, base + 2);
      ctx.stroke();
      ctx.strokeStyle = '#3f7d2e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, base - 34);
      ctx.quadraticCurveTo(cx + 4, base - 44, cx + 12, base - 46);
      ctx.stroke();
    }
    return;
  }
  // Bushy crops: pea, carrot, tomato, frostberry.
  ctx.strokeStyle = '#3f7d2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - h * 0.42);
  ctx.stroke();
  const spread = stage === 3 ? 30 : 22;
  ellipse(ctx, cx - spread * 0.7, base - h * 0.3, spread * 0.62, 12, leaf);
  ellipse(ctx, cx + spread * 0.7, base - h * 0.34, spread * 0.62, 12, leaf);
  ellipse(ctx, cx, base - h * 0.5, spread * 0.7, 13, leaf);
  if (stage === 3) {
    if (crop.kind === 'carrot') {
      ellipse(ctx, cx - 12, base - 6, 8, 6, fruit);
      ellipse(ctx, cx + 10, base - 5, 8, 6, fruit);
      ellipse(ctx, cx, base - 4, 9, 6, fruit);
    } else if (crop.kind === 'pea') {
      ellipse(ctx, cx - 14, base - h * 0.28, 9, 13, fruit);
      ellipse(ctx, cx + 12, base - h * 0.36, 9, 13, fruit);
      ellipse(ctx, cx, base - h * 0.2, 9, 13, '#a5e08a');
    } else if (crop.kind === 'frostberry') {
      circle(ctx, cx - 14, base - h * 0.3, 6, fruit);
      circle(ctx, cx + 14, base - h * 0.38, 6, fruit);
      circle(ctx, cx, base - h * 0.24, 6, '#9db8ff');
      circle(ctx, cx - 6, base - h * 0.46, 5, '#ffffff');
      circle(ctx, cx + 8, base - h * 0.18, 4, '#ffffff');
    } else {
      circle(ctx, cx - 15, base - h * 0.3, 9, fruit);
      circle(ctx, cx + 14, base - h * 0.38, 9, fruit);
      circle(ctx, cx, base - h * 0.22, 9, '#f2614f');
    }
  }
}

// Draw one plant clipped inside its box, so leaves never spill over the
// neighbouring text: packets, basket rows and order cards all reuse this.
function cropIcon(ctx, crop, stage, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  drawCrop(ctx, crop, stage, x, y, w, h);
  ctx.restore();
}

function drawSun(ctx, x, y, r) {
  circle(ctx, x, y, r, '#f7c948');
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
    ctx.stroke();
  }
}

function drawRain(ctx, x, y) {
  ellipse(ctx, x, y, 11, 7, '#ffffff');
  ellipse(ctx, x - 7, y + 2, 7, 5, '#ffffff');
  ellipse(ctx, x + 7, y + 2, 7, 5, '#ffffff');
  ctx.strokeStyle = '#4aa8dd';
  ctx.lineWidth = 2;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 10);
    ctx.lineTo(x + dx - 2, y + 16);
    ctx.stroke();
  }
}

// The gardener: straw hat, green overalls, and the watering can in hand.
// When watering, droplets arc from the spout toward the watered bed.
function drawGardener(ctx, world, t) {
  const x = 268;
  const y = 700;
  // Water droplets, frozen mid-arc while waterAnim runs.
  if (world.waterAnim > 0 && world.lastWateredBed >= 0) {
    const bed = bedRect(world.lastWateredBed);
    const tx = bed.x + bed.w / 2;
    const ty = bed.y + bed.h / 2;
    const sx = x + 52;
    const sy = y - 52;
    for (let i = 1; i <= 6; i += 1) {
      const f = i / 7;
      const px = sx + (tx - sx) * f;
      const py = sy + (ty - sy) * f - Math.sin(f * Math.PI) * 60;
      circle(ctx, px, py, 4, '#4aa8dd');
      circle(ctx, px + 5, py + 6, 3, '#7cc4ec');
    }
  }
  // Body: overalls + shirt.
  rr(ctx, x - 20, y - 58, 40, 58, 10);
  ctx.fillStyle = '#4e7a3a';
  ctx.fill();
  rr(ctx, x - 20, y - 58, 40, 20, 10);
  ctx.fillStyle = '#e2574c';
  ctx.fill();
  // Head + straw hat.
  circle(ctx, x, y - 70, 15, '#f2c9a0');
  ellipse(ctx, x, y - 78, 26, 7, '#e8c96a');
  rr(ctx, x - 11, y - 92, 22, 12, 5);
  ctx.fillStyle = '#e8c96a';
  ctx.fill();
  ctx.fillStyle = '#2e2a1e';
  circle(ctx, x - 5, y - 70, 2, '#2e2a1e');
  circle(ctx, x + 5, y - 70, 2, '#2e2a1e');
  // Arm + watering can.
  ctx.strokeStyle = '#e2574c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 48);
  ctx.lineTo(x + 40, y - 40);
  ctx.stroke();
  rr(ctx, x + 34, y - 56, 26, 22, 6);
  ctx.fillStyle = '#4aa8dd';
  ctx.fill();
  ctx.strokeStyle = '#2f7fb0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 60, y - 50);
  ctx.lineTo(x + 74, y - 58);
  ctx.stroke();
  circle(ctx, x + 76, y - 59, 5, '#2f7fb0');
  // Legs.
  ctx.strokeStyle = '#3c5a2c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 9, y);
  ctx.lineTo(x - 9, y - 2);
  ctx.moveTo(x + 9, y);
  ctx.lineTo(x + 9, y - 2);
  ctx.stroke();
  text(ctx, 'MIRA THE GARDENER', x + 92, y - 26, 13, PALETTE.ink, 800);
  text(ctx, world.tool === 'can' ? 'can in hand, ready to water' : 'pick a seed, plant it, water it', x + 92, y - 6, 12, PALETTE.muted, 600);
}

function drawTopBar(ctx, world) {
  const season = SEASONS[seasonOf(world.day)];
  rr(ctx, 0, 0, 1280, 56, 0);
  ctx.fillStyle = '#fff8e7';
  ctx.fill();
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 55, 1280, 1);
  text(ctx, 'SUNGROVE', 16, 38, 30, '#3c5a2c', 900);
  text(ctx, 'four-season garden', 206, 38, 13, PALETTE.muted, 600);
  // Coins + goal, huge in the centre.
  const goalW = 260;
  const gx = 510;
  text(ctx, `${world.coins} coins`, gx, 34, 28, '#8a5a1d', 900);
  text(ctx, `goal ${GOAL_COINS}`, gx + 8, 50, 12, PALETTE.muted, 700);
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, gx + 190, 18, 120, 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, gx + 190, 18, 120 * Math.min(1, world.coins / GOAL_COINS), 12, 6);
  ctx.fill();
  // Day + season, big on the right.
  text(ctx, `Day ${Math.min(world.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 1064, 30, 24, PALETTE.ink, 900, 'right');
  text(ctx, `${season.name}  ·  star: ${CROP_BY_ID[season.star].name} 2x`, 1064, 50, 13, season.color === '#7fa8c9' ? '#4a6a8a' : '#6b4a1e', 700, 'right');
  drawSun(ctx, 1090, 24, 9);
  text(ctx, isMuted() ? 'M: sound off' : 'M: sound on', 1180, 50, 11, PALETTE.muted, 600, 'right');
}

function drawCalendar(ctx, world) {
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(0, 56, 1280, 40);
  const cellW = 1280 / TOTAL_DAYS;
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const s = SEASONS[seasonOf(d)];
    const x = (d - 1) * cellW;
    ctx.fillStyle = s.color;
    ctx.globalAlpha = d === world.day ? 1 : 0.45;
    ctx.fillRect(x + 1, 58, cellW - 2, 36);
    ctx.globalAlpha = 1;
    if (d === world.day) {
      ctx.strokeStyle = '#2e2a1e';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, 58, cellW - 2, 36);
    }
    text(ctx, String(d), x + cellW / 2, 74, 12, '#ffffff', 800, 'center');
    if (d >= world.day && d <= world.day + 2 && world.forecast[d - 1] === 'rain') {
      drawRain(ctx, x + cellW / 2, 78);
    } else if (d >= world.day && d <= world.day + 2) {
      drawSun(ctx, x + cellW / 2, 84, 4);
    }
  }
}

function drawSeedPanel(ctx, world, input) {
  const p = LAYOUT.seeds;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'SEED PACKETS', p.x + 12, p.y + 24, 15, PALETTE.ink, 900);
  text(ctx, 'click to plant · 1-6', p.x + 12, p.y + 42, 11, PALETTE.muted, 600);
  CROPS.forEach((crop, i) => {
    const r = seedPacketRect(i);
    const selected = world.tool === crop.id;
    const hover = input.hoverPacket === i;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = selected ? '#ffe9b0' : hover ? '#fff3d0' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = selected ? '#c98f1b' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    cropIcon(ctx, crop, 3, r.x + 4, r.y + 6, 40, 52);
    text(ctx, crop.name, r.x + 50, r.y + 22, 15, PALETTE.ink, 800);
    const star = SEASONS[seasonOf(world.day)].star === crop.id;
    text(ctx, `${crop.days}d  ·  ${crop.cost}c  ·  sells ${sellPrice(crop, world.day)}c${star ? ' ★' : ''}`, r.x + 50, r.y + 40, 12, PALETTE.muted, 600);
    text(ctx, `x${world.seeds[crop.id]}`, r.x + r.w - 14, r.y + 26, 20, world.seeds[crop.id] > 0 ? '#3c5a2c' : '#d64541', 900, 'right');
    text(ctx, `${i + 1}`, r.x + r.w - 14, r.y + 48, 11, PALETTE.muted, 700, 'right');
  });
  // Tools: watering can + shovel.
  for (const [kind, label, key] of [['can', 'WATER CAN', 'W'], ['shovel', 'SHOVEL', 'E']]) {
    const r = toolButtonRect(kind);
    const selected = world.tool === kind;
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fillStyle = selected ? '#cfe8f7' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = selected ? '#2f7fb0' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `${label} ${key}`, r.x + r.w / 2, r.y + 25, 12, PALETTE.ink, 800, 'center');
  }
  text(ctx, 'Empty packet: click to buy 1 seed', 8, 622, 11, PALETTE.muted, 600);
}

function drawBeds(ctx, world, input, t) {
  for (let i = 0; i < 20; i += 1) {
    const bed = world.beds[i];
    const r = bedRect(i);
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = bed.moisture > 0 ? PALETTE.soilWet : PALETTE.soil;
    ctx.fill();
    ctx.strokeStyle = PALETTE.bedEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Soil rows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + 26 + row * 30);
      ctx.lineTo(r.x + r.w - 12, r.y + 26 + row * 30);
      ctx.stroke();
    }
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop];
      const stage = stageOf(bed, world.day);
      cropIcon(ctx, crop, stage, r.x + 6, r.y + 6, r.w - 12, r.h - 30);
      // Dark label strip at the bottom, so the name never sits on leaves.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(r.x + 3, r.y + r.h - 22, r.w - 6, 19);
      if (stage === 3) {
        text(ctx, 'RIPE!', r.x + r.w - 10, r.y + 22, 13, '#ffe9b0', 900, 'right');
        if (Math.floor(t * 2) % 2 === 0) {
          circle(ctx, r.x + 18, r.y + 18, 3, '#fff2a8');
          circle(ctx, r.x + r.w - 30, r.y + 34, 3, '#fff2a8');
        }
      }
      // Moisture drops, top-left so they never collide with the label.
      for (let m = 0; m < MOISTURE_MAX; m += 1) {
        const dx = r.x + 18 + m * 18;
        const dy = r.y + 16;
        circle(ctx, dx, dy, 5, m < bed.moisture ? '#4aa8dd' : 'rgba(255,255,255,0.25)');
      }
      const need = daysNeeded(crop, world.day);
      text(ctx, `${crop.name} · ${Math.min(bed.progress, need)}/${need}`, r.x + 12, r.y + r.h - 8, 11, '#ffffff', 700);
      if (bed.weed) {
        text(ctx, 'WEED!', r.x + r.w / 2, r.y + 26, 14, '#e8ff9a', 900, 'center');
        ctx.strokeStyle = '#7ed957';
        ctx.lineWidth = 3;
        for (const dx of [-24, 0, 24]) {
          ctx.beginPath();
          ctx.moveTo(r.x + r.w / 2 + dx, r.y + 44);
          ctx.quadraticCurveTo(r.x + r.w / 2 + dx - 6, r.y + 28, r.x + r.w / 2 + dx - 10, r.y + 20);
          ctx.stroke();
        }
      }
    } else {
      text(ctx, 'EMPTY BED', r.x + r.w / 2, r.y + r.h / 2 + 5, 13, 'rgba(255,255,255,0.45)', 800, 'center');
    }
    if (input.hoverBed === i) {
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 13);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
}

function drawBasket(ctx, world) {
  const p = LAYOUT.basket;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', p.x + 12, p.y + 24, 15, PALETTE.ink, 900);
  const total = Object.values(world.basket).reduce((a, b) => a + b, 0);
  text(ctx, `${total} crops · sells on harvest`, p.x + 12, p.y + 42, 11, PALETTE.muted, 600);
  CROPS.forEach((crop, i) => {
    const y = p.y + 52 + i * 32;
    cropIcon(ctx, crop, 3, p.x + 6, y - 2, 32, 30);
    text(ctx, crop.name, p.x + 44, y + 14, 13, PALETTE.ink, 700);
    text(ctx, `x${world.basket[crop.id]}`, p.x + p.w - 12, y + 14, 15, '#3c5a2c', 900, 'right');
  });
}

function drawOrders(ctx, world, input) {
  const p = LAYOUT.orders;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'MARKET ORDERS', p.x + 12, p.y + 24, 15, PALETTE.ink, 900);
  text(ctx, 'click to deliver', p.x + 12, p.y + 42, 11, PALETTE.muted, 600);
  world.orders.forEach((order, i) => {
    const r = orderRect(i);
    const crop = CROP_BY_ID[order.crop];
    const have = world.basket[order.crop] >= order.count;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = have ? '#e3f2d8' : input.hoverOrder === i ? '#fff3d0' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = have ? '#5da24a' : PALETTE.panelEdge;
    ctx.lineWidth = have ? 2.5 : 1.5;
    ctx.stroke();
    cropIcon(ctx, crop, 3, r.x + 4, r.y + 4, 34, 44);
    text(ctx, `${order.count}x ${crop.name}`, r.x + 44, r.y + 22, 14, PALETTE.ink, 800);
    text(ctx, `+${order.reward} coins${have ? ' — READY!' : ''}`, r.x + 44, r.y + 42, 12, have ? '#3c5a2c' : PALETTE.muted, 700);
  });
}

function drawGroundStrip(ctx, world) {
  const g = LAYOUT.ground;
  ctx.fillStyle = PALETTE.grassDark;
  ctx.fillRect(g.x, g.y, g.w, g.h);
  drawGardener(ctx, world, 0);
  // Toast: what just happened, or what to do next.
  text(ctx, world.toast, 560, 668, 15, '#ffffff', 700);
  text(ctx, 'Click a bed · Space = End Day', 560, 690, 12, 'rgba(255,255,255,0.8)', 600);
  // End Day button.
  const r = endDayRect();
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = '#f2a541';
  ctx.fill();
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'END DAY  →', r.x + r.w / 2, r.y + 25, 20, '#3c2a08', 900, 'center');
  text(ctx, 'Space', r.x + r.w / 2, r.y + 44, 11, '#6b4a1e', 700, 'center');
}

function drawTooltip(ctx, world, input) {
  if (input.hoverBed < 0 || world.phase !== 'playing') return;
  const bed = world.beds[input.hoverBed];
  if (!bed.crop) return;
  const crop = CROP_BY_ID[bed.crop];
  const stage = stageOf(bed, world.day);
  const need = daysNeeded(crop, world.day);
  const names = ['Seed in the soil', 'Sprout', 'Growing', 'RIPE — click to harvest!'];
  const lines = [
    `${crop.name} — ${names[stage]}`,
    `Growth ${Math.min(bed.progress, need)}/${need} watered days · moisture ${bed.moisture}/${MOISTURE_MAX}`,
    `Sells ${sellPrice(crop, world.day)} coins${SEASONS[seasonOf(world.day)].star === crop.id ? ' (star crop 2x)' : ''}${bed.weed ? ' · WEED! click to pull' : ''}`,
  ];
  const w = 340;
  const x = Math.min(input.mx + 16, 1280 - w - 8);
  const y = Math.min(input.my + 16, 720 - 84);
  rr(ctx, x, y, w, 78, 10);
  ctx.fillStyle = 'rgba(46,42,30,0.94)';
  ctx.fill();
  lines.forEach((line, i) => text(ctx, line, x + 12, y + 24 + i * 22, i === 0 ? 14 : 12, '#ffffff', i === 0 ? 800 : 600));
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  rr(ctx, 290, 110, 700, 440, 20);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'SUNGROVE', 640, 190, 72, '#3c5a2c', 900, 'center');
  text(ctx, 'a four-season garden game', 640, 226, 22, PALETTE.muted, 600, 'center');
  text(ctx, '28 days · 6 crops · 4 seasons · 1 harvest festival', 640, 258, 16, PALETTE.ink, 700, 'center');
  const how = [
    '1  Pick a seed packet, click an empty bed to plant it.',
    '2  Water with the can — a watered bed grows overnight.',
    '3  Harvest when RIPE, fill market orders, chase 1200 coins.',
    '4  Rain waters every bed free. Weeds stop growth — pull them!',
    '5  Each season has a star crop worth double. Plant for the season.',
  ];
  how.forEach((line, i) => text(ctx, line, 640, 310 + i * 30, 16, PALETTE.ink, 600, 'center'));
  const r = { x: 490, y: 470, w: 300, h: 64 };
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fillStyle = '#5da24a';
  ctx.fill();
  text(ctx, 'START GARDENING', 640, 512, 24, '#ffffff', 900, 'center');
  text(ctx, 'Enter or click · keyboard 1-6, W can, E shovel, Space end day', 640, 566, 12, PALETTE.muted, 600, 'center');
}

function drawNight(ctx, world) {
  const n = world.night;
  if (!n) return;
  ctx.fillStyle = 'rgba(20,30,60,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  rr(ctx, 390, 140, 500, 360, 20);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `Night after Day ${n.day}`, 640, 196, 34, PALETTE.ink, 900, 'center');
  text(ctx, n.weather === 'rain' ? 'Rain fell — every bed got a free watering.' : 'A clear night under the stars.', 640, 230, 16, PALETTE.muted, 600, 'center');
  const lines = [
    `${n.grew} beds grew a step`,
    `${n.stalled} beds stalled (dry soil or weeds)`,
    n.newWeeds > 0 ? `${n.newWeeds} new weed(s) sprouted — pull them!` : 'No new weeds tonight',
    n.seasonChanged ? `A new season begins: ${n.season}!` : `Tomorrow: ${n.tomorrow === 'rain' ? 'rain — free watering!' : 'sunny'}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 282 + i * 32, 17, PALETTE.ink, 600, 'center'));
  const r = { x: 490, y: 440, w: 300, h: 56 };
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = '#5da24a';
  ctx.fill();
  text(ctx, `START DAY ${Math.min(world.day, TOTAL_DAYS)}`, 640, 476, 20, '#ffffff', 900, 'center');
}

function drawFestival(ctx, world) {
  const f = world.festival;
  if (!f) return;
  ctx.fillStyle = 'rgba(60,30,10,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  rr(ctx, 340, 90, 600, 520, 20);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'HARVEST FESTIVAL', 640, 160, 44, '#8a5a1d', 900, 'center');
  text(ctx, f.met ? 'You did it — the goal is met!' : 'The season ends — the garden rests.', 640, 196, 17, PALETTE.muted, 600, 'center');
  text(ctx, `GRADE ${f.grade}`, 640, 268, 56, f.grade === 'S' ? '#c98f1b' : PALETTE.ink, 900, 'center');
  const lines = [
    `Final coins: ${f.coins}  (goal ${f.goal})`,
    `Crops harvested: ${f.harvested}`,
    `Market orders delivered: ${f.orders}`,
    `Weeds pulled: ${f.weeds}`,
    world.best ? `Best garden so far: ${world.best} coins` : '',
  ].filter(Boolean);
  lines.forEach((line, i) => text(ctx, line, 640, 322 + i * 34, 19, PALETTE.ink, 700, 'center'));
  const r = { x: 490, y: 556, w: 300, h: 56 };
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = '#5da24a';
  ctx.fill();
  text(ctx, 'PLANT AGAIN  (R)', 640, 592, 20, '#ffffff', 900, 'center');
}

export function render(ctx, world, input, t) {
  // Sky + grass.
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#cfeecf');
  grad.addColorStop(0.14, '#b7e2ae');
  grad.addColorStop(0.15, PALETTE.grass);
  grad.addColorStop(1, '#6fb35e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawSeedPanel(ctx, world, input);
  drawBeds(ctx, world, input, t);
  drawBasket(ctx, world);
  drawOrders(ctx, world, input);
  drawGroundStrip(ctx, world);
  drawTooltip(ctx, world, input);
  if (world.phase === 'title') drawTitle(ctx, world);
  if (world.phase === 'night') drawNight(ctx, world);
  if (world.phase === 'festival') drawFestival(ctx, world);
  if (input.paused && world.phase === 'playing') {
    ctx.fillStyle = 'rgba(20,40,20,0.5)';
    ctx.fillRect(0, 0, 1280, 720);
    text(ctx, 'PAUSED — press P to keep gardening', 640, 360, 32, '#ffffff', 900, 'center');
  }
}
