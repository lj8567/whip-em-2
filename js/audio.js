// WHIP EM - a tiny four-channel chip: two pulse waves, a triangle and noise.
// All music is original and sequenced live, so tempo can follow the danger.

let ctx = null, master, musicBus, sfxBus, noiseBuf;
const waves = {};
let muted = false;

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = n => {
  const sharp = n[1] === '#';
  const semi = NOTE[n[0]] + (sharp ? 1 : 0) + (Number(n[sharp ? 2 : 1]) - 4) * 12;
  return 440 * 2 ** ((semi - 9) / 12);
};

// "E5:3 -:1" -> one entry per sixteenth note
function seq(str) {
  const out = [];
  for (const tok of str.trim().split(/\s+/)) {
    const [n, len] = tok.split(':');
    out.push(n === '-' ? null : { f: freq(n), len: +len });
    for (let i = 1; i < +len; i++) out.push(null);
  }
  return out;
}

const CHORDS = {
  Am: ['A2', 'A4', 'C5', 'E5'], F: ['F2', 'A4', 'C5', 'F5'], G: ['G2', 'G4', 'B4', 'D5'],
  C: ['C3', 'G4', 'C5', 'E5'], E: ['E2', 'G#4', 'B4', 'E5'], Dm: ['D3', 'A4', 'D5', 'F5'],
};

const A = {
  chords: ['Am', 'Am', 'F', 'G', 'Am', 'C', 'G', 'E'],
  lead: seq(`
    E5:3 D5:1 C5:2 A4:2 C5:2 D5:2 E5:4    A5:3 G5:1 E5:2 D5:2 E5:6 -:2
    F5:3 E5:1 C5:2 A4:2 C5:2 F5:2 A5:4    G5:3 F5:1 D5:2 B4:2 D5:6 -:2
    E5:3 D5:1 C5:2 A4:2 C5:2 D5:2 E5:4    G5:3 E5:1 C5:2 E5:2 G5:4 C6:4
    B5:2 A5:2 G5:2 D5:2 G5:2 F5:2 D5:4    E5:4 G#5:4 B5:4 E5:4`),
};
const B = {
  chords: ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'E'],
  lead: seq(`
    A5:2 A5:1 A5:1 C6:4 A5:4 F5:4         G5:2 G5:1 G5:1 B5:4 G5:4 D5:4
    E5:2 G5:2 C6:4 B5:2 A5:2 G5:4         A5:6 G5:2 E5:6 -:2
    F5:2 A5:2 C6:4 A5:4 F5:4              D5:2 G5:2 B5:4 D6:4 B5:4
    G#5:4 B5:4 E6:4 D6:4                  B5:4 G#5:4 E5:6 -:2`),
};
const BOSS = {
  chords: ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'E', 'E'],
  lead: seq(`
    A4:1 A4:1 C5:2 A4:2 D#5:2 D5:2 C5:2 A4:4     A4:1 A4:1 C5:2 F5:2 E5:2 C5:2 A4:2 F4:4
    D5:1 D5:1 F5:2 D5:2 A5:2 G#5:2 F5:2 D5:4     E5:2 F5:2 E5:2 D5:2 B4:2 G#4:2 E4:4
    A4:1 A4:1 C5:2 E5:2 A5:2 G5:2 D#5:2 E5:4     F5:1 F5:1 A5:2 C6:2 A5:2 F5:2 C5:2 A4:4
    G#4:2 B4:2 D5:2 E5:2 G#5:2 B5:2 D6:4         E6:2 D6:2 B5:2 G#5:2 E5:4 E4:4`),
};
const SONGS = {
  title: { bpm: 112, parts: [A, B], light: true },
  play: { bpm: 148, parts: [A, A, B, A, B, B] },
  boss: { bpm: 172, parts: [BOSS] },
};

let song = null, songName = null, pos = 0, nextT = 0, tempo = 1, timer = null;

function pulse(duty) {
  const n = 32, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    re[i] = (2 / (i * Math.PI)) * Math.sin(2 * Math.PI * i * duty);
    im[i] = (2 / (i * Math.PI)) * (1 - Math.cos(2 * Math.PI * i * duty));
  }
  return ctx.createPeriodicWave(re, im);
}

function init() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  // Lets the game be heard on iPhones with the ring switch set to silent.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.6;
  const squash = ctx.createDynamicsCompressor();
  master.connect(squash).connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.42; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
  waves.p12 = pulse(0.125); waves.p25 = pulse(0.25); waves.p50 = pulse(0.5);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  let v = 1;
  for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() < 0.5 ? -0.7 : 0.7; d[i] = v; }
}

// Must be called from a tap or key press; iOS also needs it after an interruption.
export function unlock() {
  if (!ctx) init();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.01);
}
export function suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }

function tone(bus, wave, f, t, len, vol, slideTo) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (waves[wave]) o.setPeriodicWave(waves[wave]); else o.type = wave;
  o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.setValueAtTime(vol, t + len * 0.55);
  g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(bus);
  o.start(t); o.stop(t + len + 0.01);
}

function noise(bus, t, len, vol, rate = 1, type = 'highpass', cut = 200, cutTo) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true; s.playbackRate.value = rate;
  f.type = type; f.frequency.setValueAtTime(cut, t);
  if (cutTo) f.frequency.exponentialRampToValueAtTime(cutTo, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(bus);
  s.start(t, Math.random() * 0.5); s.stop(t + len + 0.01);
}

function playStep(t, six) {
  const part = song.parts[Math.floor(pos / 128) % song.parts.length];
  const i = pos % 128, s = i % 16, beat = i % 4;
  const ch = CHORDS[part.chords[i >> 4]], bass = freq(ch[0]);
  const n = part.lead[i];
  if (n) {
    tone(musicBus, 'p25', n.f, t, six * n.len * 0.92, 0.2);
    if (!song.light && n.len >= 4) tone(musicBus, 'p12', n.f * 2, t + six * 2, six * 1.5, 0.05);
  }
  // Galloping bass: dum, da-da, dum, da-da
  if (beat !== 1) tone(musicBus, 'triangle', bass * (s === 6 || s === 14 ? 1.5 : 1), t, six * (beat === 0 ? 1.7 : 0.8), 0.42);
  if (beat === 2) for (let k = 1; k < 4; k++) tone(musicBus, 'p12', freq(ch[k]), t + (k - 1) * six * 0.5, six * 0.5, 0.07);
  if (beat !== 1) noise(musicBus, t, 0.03, beat === 0 ? 0.1 : 0.06, 2, 'highpass', 6000);
  if (song.light) return;
  if (s === 0 || s === 8 || s === 10) tone(musicBus, 'triangle', 150, t, 0.1, 0.55, 42);
  if (s === 4 || s === 12 || (i >= 124)) noise(musicBus, t, 0.1, 0.28, 1, 'bandpass', 1800);
}

function pump() {
  if (!song || !ctx || ctx.state !== 'running') return;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.04;
  while (nextT < ctx.currentTime + 0.14) {
    const six = 60 / (song.bpm * tempo) / 4;
    playStep(nextT, six);
    nextT += six;
    pos++;
  }
}

export function music(name) {
  if (name === songName) return;
  songName = name; song = SONGS[name] || null; pos = 0; nextT = 0;
  if (!timer) timer = setInterval(pump, 30);
}
export function setTempo(x) { tempo = x; }

const arp = (notes, gap, len, wave = 'p25', vol = 0.25) => {
  const t = ctx.currentTime;
  notes.split(' ').forEach((n, i) => tone(sfxBus, wave, freq(n), t + i * gap, len, vol));
};

const FX = {
  whip: t => { noise(sfxBus, t, 0.11, 0.34, 1.3, 'bandpass', 700, 4200); noise(sfxBus, t + 0.08, 0.05, 0.5, 2, 'highpass', 2600); tone(sfxBus, 'triangle', 110, t, 0.07, 0.3, 55); },
  yelp: t => { tone(sfxBus, 'p50', 940, t, 0.08, 0.3, 520); tone(sfxBus, 'p50', 560, t + 0.08, 0.16, 0.26, 180); },
  bark: t => { noise(sfxBus, t, 0.05, 0.35, 1.4, 'bandpass', 700, 2200); tone(sfxBus, 'sawtooth', 260, t, 0.07, 0.24, 140); tone(sfxBus, 'sawtooth', 230, t + 0.09, 0.09, 0.22, 120); },
  spin: t => { for (let i = 0; i < 3; i++) noise(sfxBus, t + i * 0.08, 0.11, 0.35, 1.2, 'bandpass', 500 + i * 300, 4000); tone(sfxBus, 'p25', 220, t, 0.28, 0.2, 880); },
  tip: t => { noise(sfxBus, t, 0.07, 0.85, 2, 'highpass', 2200); tone(sfxBus, 'p50', 1300, t, 0.07, 0.25, 240); },
  hit: t => { tone(sfxBus, 'p50', 330, t, 0.07, 0.25, 110); },
  clank: t => { tone(sfxBus, 'p12', 1900, t, 0.05, 0.2); tone(sfxBus, 'p12', 1430, t + 0.04, 0.1, 0.2); },
  boom: t => { noise(sfxBus, t, 0.28, 0.6, 0.5, 'lowpass', 2600, 160); tone(sfxBus, 'triangle', 170, t, 0.18, 0.5, 40); },
  bowl: t => { tone(sfxBus, 'p50', 520, t, 0.06, 0.25, 1040); tone(sfxBus, 'p50', 780, t + 0.06, 0.08, 0.25, 1560); },
  bigboom: t => { for (let i = 0; i < 6; i++) noise(sfxBus, t + i * 0.13, 0.35, 0.65, 0.4 + i * 0.07, 'lowpass', 2600, 100); },
  pluck: t => { tone(sfxBus, 'p25', 700, t, 0.07, 0.2, 350); tone(sfxBus, 'p25', 500, t + 0.08, 0.1, 0.2, 250); },
  lost: () => arp('E4 D#4 D4 C#4', 0.1, 0.13, 'p50', 0.25),
  rescue: () => arp('E5 A5 C6 E6', 0.045, 0.07),
  power: () => arp('A4 C5 E5 A5 C6 E6 A6', 0.05, 0.08),
  mult: () => arp('A5 E6 A6', 0.05, 0.08, 'p12', 0.25),
  bloom: () => arp('C5 E5 G5 C6 G5 C6', 0.07, 0.1, 'p25', 0.2),
  charged: () => arp('A5 A6', 0.05, 0.06, 'p12', 0.2),
  hurt: t => { tone(sfxBus, 'p50', 420, t, 0.28, 0.35, 70); noise(sfxBus, t, 0.15, 0.4, 0.6, 'lowpass', 2000); },
  lunge: t => { tone(sfxBus, 'sawtooth', 150, t, 0.2, 0.15, 500); },
  windup: t => { for (let i = 0; i < 4; i++) tone(sfxBus, 'p50', 160 + i * 50, t + i * 0.16, 0.12, 0.22); },
  slam: t => { noise(sfxBus, t, 0.3, 0.7, 0.3, 'lowpass', 1200, 80); },
  shoot: t => { tone(sfxBus, 'p12', 900, t, 0.16, 0.2, 200); },
  deflect: t => { tone(sfxBus, 'p12', 700, t, 0.12, 0.25, 2400); },
  warn: t => { for (let i = 0; i < 4; i++) { tone(sfxBus, 'p50', 440, t + i * 0.5, 0.24, 0.22); tone(sfxBus, 'p50', 330, t + i * 0.5 + 0.25, 0.24, 0.22); } },
  over: () => arp('A4 G4 F4 E4 D4 C4 B3 A3', 0.15, 0.2, 'p25', 0.3),
  select: () => arp('A4 E5', 0.05, 0.06),
  blip: t => tone(sfxBus, 'p25', 660, t, 0.05, 0.2),
};

const lastAt = {};
export function sfx(name) {
  if (!ctx || ctx.state !== 'running' || !FX[name]) return;
  const t = ctx.currentTime;
  if (t - (lastAt[name] ?? -1) < 0.035) return;
  lastAt[name] = t;
  FX[name](t);
}
