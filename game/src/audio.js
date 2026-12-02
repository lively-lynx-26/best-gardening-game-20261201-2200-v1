// SUNGROVE — WebAudio-synthesised sounds. No audio files are shipped;
// every sound is built from oscillators and filtered noise at play time.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function splash() {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const dur = 0.35;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const gain = ac.createGain();
  gain.gain.value = 0.14;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

// One soft plip when a seed goes into the soil.
export function sfxPlant() {
  tone(420, 0.09, 'sine', 0.1, 0, 300);
  tone(640, 0.07, 'triangle', 0.06, 0.05, 520);
}

// Falling droplets when the can tips.
export function sfxWater() {
  splash();
  tone(900, 0.08, 'sine', 0.05, 0.05, 500);
  tone(1100, 0.07, 'sine', 0.04, 0.14, 600);
}

// A bright two-note chime when a crop is harvested.
export function sfxHarvest() {
  tone(660, 0.1, 'triangle', 0.1);
  tone(990, 0.16, 'triangle', 0.1, 0.08);
}

// Coin clink when an order is delivered or produce sells.
export function sfxCoins() {
  tone(1320, 0.07, 'square', 0.05);
  tone(1760, 0.12, 'square', 0.05, 0.07);
}

// A weed being pulled: a short low tug.
export function sfxWeed() {
  tone(220, 0.12, 'sawtooth', 0.05, 0, 120);
}

// The day's end: a short evening jingle, then morning.
export function sfxDayEnd() {
  [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.08, i * 0.09));
}

// Festival fanfare at the end of Day 28.
export function sfxFestival() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, i * 0.11));
}

export function unlockAudio() {
  ensureCtx();
}
