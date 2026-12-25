import { createGame, step, flowersLeft, multiplier, theBoss, spawnBot, BOTS, CHARGE_TIME, POWER_TIME, WORLD_W, WORLD_H, MAX_HEARTS } from './sim.js';
import { sprite, text, textWidth, paintFarm, drawBoss, CROP_COLORS } from './art.js';
import * as audio from './audio.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const probe = document.getElementById('safe');

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#1a1423';
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const isStandalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------------------------------------------------------------- storage

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('whipem.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('whipem.' + k, JSON.stringify(v)); } catch {} },
};
let scores = store.get('scores', []);
let initials = store.get('initials', 'AAA');
let muted = store.get('muted', false);
let learned = store.get('learned', false);
audio.setMuted(muted);

// ---------------------------------------------------------------- layout
// The stage is always landscape. If the phone reports portrait (rotation lock is
// on, or it has not turned yet) the stage itself is turned, so turning the phone
// by hand always works.

const view = { W: 400, H: 190, ox: 40, oy: 5, css: 2, turned: false, vw: 0, vh: 0, l: 0, r: 0, t: 0, b: 0 };
let farm = null;

function layout() {
  const vw = document.documentElement.clientWidth, vh = Math.max(window.innerHeight, document.documentElement.clientHeight);
  const turned = isTouch && vh > vw;
  const w = turned ? vh : vw, h = turned ? vw : vh;
  const dpr = window.devicePixelRatio || 1;
  const scale = Math.max(1, Math.floor(Math.min((h * dpr) / WORLD_H, (w * dpr) / WORLD_W)));
  const W = Math.min(480, Math.ceil((w * dpr) / scale)), H = Math.min(270, Math.ceil((h * dpr) / scale));
  const css = scale / dpr;
  const cs = getComputedStyle(probe);
  const inset = ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(cs['padding' + s]) || 0);
  const [t, r, b, l] = turned ? [inset[1], inset[2], inset[3], inset[0]] : inset;
  Object.assign(view, {
    W, H, css, turned, vw, vh, w, h, ox: Math.floor((W - WORLD_W) / 2), oy: Math.floor((H - WORLD_H) / 2),
    l: Math.ceil(l / css), r: Math.ceil(r / css), t: Math.ceil(t / css), b: Math.ceil(b / css),
  });
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * css + 'px'; canvas.style.height = H * css + 'px';
  view.left = Math.min(0, (w - W * css) / 2) || (w - W * css) / 2;
  view.top = (h - H * css) / 2;
  canvas.style.left = view.left + 'px'; canvas.style.top = view.top + 'px';
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  stage.style.transform = turned ? `translateX(${vw}px) rotate(90deg)` : 'none';
  ctx.imageSmoothingEnabled = false;
  if (game) { game.ox = view.ox; game.oy = view.oy; }
  farm = paintFarm(W, H, view.ox, view.oy, game ? game.flowers : createGame().flowers);
}

function toGame(e) {
  const x = view.turned ? e.clientY : e.clientX, y = view.turned ? view.vw - e.clientX : e.clientY;
  return { x: (x - view.left) / view.css, y: (y - view.top) / view.css };
}

// ---------------------------------------------------------------- state

let game = null;
let screen = 'title'; // title | play | pause | over | initials
let screenT = 0, clock = 0;
let demo = null;
let buttons = [];
let entry = null, lastRank = -1;
let shake = 0, freeze = 0, flash = 0, flashCol = '#fff';
let parts = [], pops = [], banner = null;
let shownScore = 0;

const newGame = () => createGame({ ox: view.ox, oy: view.oy });

function go(next) {
  screen = next; screenT = 0;
  releaseAll();
}

function startGame() {
  game = newGame();
  parts = []; pops = []; banner = { s: 'WHIP THESE COONS!', t: 2.2, col: '#ffe14d' };
  shake = freeze = flash = 0; shownScore = 0;
  go('play');
  audio.sfx('select'); audio.setTempo(1); audio.music('play');
}

function toTitle() {
  game = null; demo = newGame(); demo.t = 30; demo.nextBoss = 1e9; demo.nextBloom = 1e9;
  parts = []; pops = []; banner = null;
  go('title');
  audio.setTempo(1); audio.music('title');
}

function pause() {
  if (screen !== 'play' || game.over) return;
  go('pause'); audio.sfx('blip'); audio.music(null);
}
function resume() {
  go('play'); audio.sfx('select'); audio.music(theBoss(game) ? 'boss' : 'play');
}
function toggleMute() { muted = !muted; store.set('muted', muted); audio.setMuted(muted); if (!muted) audio.sfx('select'); }

function finish() {
  if (!learned) { learned = true; store.set('learned', true); }
  const rank = scores.filter(s => s.score >= game.score).length;
  if (game.score > 0 && rank < 5) { entry = { rank, chars: initials.split(''), at: 0 }; go('initials'); }
  else { lastRank = -1; go('over'); }
}

function saveEntry() {
  initials = entry.chars.join('');
  scores.splice(entry.rank, 0, { name: initials, score: game.score, t: Math.floor(game.t) });
  scores = scores.slice(0, 5);
  lastRank = entry.rank;
  store.set('scores', scores); store.set('initials', initials);
  audio.sfx('power');
  go('over');
}

// ---------------------------------------------------------------- input

const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
const trigger = { id: null };
let pressQueued = false;
const keys = new Set();

function releaseAll() { stick.id = null; stick.dx = stick.dy = 0; trigger.id = null; pressQueued = false; keys.clear(); }

const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
const STICK_R = 19;

window.addEventListener('pointerdown', e => {
  const p = toGame(e);
  if (screen !== 'play') return;
  if (buttons.some(b => inside(p, b))) return;
  if (e.pointerType === 'mouse') { if (trigger.id === null) { trigger.id = e.pointerId; pressQueued = true; } return; }
  if (p.x < view.W * 0.5) {
    if (stick.id === null) Object.assign(stick, { id: e.pointerId, x: p.x, y: p.y, dx: 0, dy: 0 });
  } else if (trigger.id === null) { trigger.id = e.pointerId; pressQueued = true; }
});
window.addEventListener('pointermove', e => {
  if (e.pointerId !== stick.id) return;
  const p = toGame(e);
  let dx = p.x - stick.x, dy = p.y - stick.y;
  const d = Math.hypot(dx, dy);
  // The base trails the thumb, so reversing direction is always instant.
  if (d > STICK_R) { stick.x += dx * (1 - STICK_R / d); stick.y += dy * (1 - STICK_R / d); dx *= STICK_R / d; dy *= STICK_R / d; }
  stick.dx = dx / STICK_R; stick.dy = dy / STICK_R;
});
function pointerEnd(e, cancelled) {
  audio.unlock();
  if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; return; }
  if (e.pointerId === trigger.id) { trigger.id = null; return; }
  if (cancelled) return;
  const p = toGame(e);
  const b = buttons.find(b => inside(p, b));
  if (b) return b.fn();
  if (screen === 'title' && screenT > 0.25) startGame();
  else if (screen === 'over' && screenT > 0.7) startGame();
}
window.addEventListener('pointerup', e => pointerEnd(e, false));
window.addEventListener('pointercancel', e => pointerEnd(e, true));
for (const t of ['touchend', 'click']) window.addEventListener(t, audio.unlock);
for (const t of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) {
  document.addEventListener(t, e => e.preventDefault(), { passive: false });
}

window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return;
  audio.unlock();
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'm') return toggleMute();
  if (screen === 'play') {
    if (k === 'p' || k === 'Escape') return pause();
    if (k === ' ') pressQueued = true;
    keys.add(k);
  } else if (screen === 'pause') { if (k === 'p' || k === 'Escape' || k === ' ' || k === 'Enter') resume(); }
  else if (screen === 'initials') {
    if (k === 'ArrowUp') spinLetter(entry.at, 1); else if (k === 'ArrowDown') spinLetter(entry.at, -1);
    else if (k === 'ArrowLeft') entry.at = Math.max(0, entry.at - 1);
    else if (k === 'ArrowRight') entry.at = Math.min(2, entry.at + 1);
    else if (/^[a-z]$/.test(k)) { entry.chars[entry.at] = k.toUpperCase(); entry.at = Math.min(2, entry.at + 1); }
    else if (k === 'Enter' && screenT > 0.4) saveEntry();
  } else if ((k === ' ' || k === 'Enter') && screenT > 0.6) startGame();
});
window.addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));

function readInput() {
  let x = stick.dx, y = stick.dy;
  if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('d')) x += 1;
  if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('s')) y += 1;
  const press = pressQueued;
  pressQueued = false;
  return { x, y, press, held: trigger.id !== null || keys.has(' ') };
}

function spinLetter(i, d) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  entry.at = i;
  entry.chars[i] = abc[(abc.indexOf(entry.chars[i]) + d + 26) % 26];
  audio.sfx('blip');
}

function hide() { pause(); releaseAll(); audio.suspend(); }
document.addEventListener('visibilitychange', () => (document.hidden ? hide() : last = 0));
window.addEventListener('pagehide', hide);
window.addEventListener('blur', () => { if (!isTouch) pause(); });

// ---------------------------------------------------------------- effects

function burst(x, y, n, cols, speed = 90, life = 0.5, size = 2) {
  for (let i = 0; i < n && parts.length < 260; i++) {
    const a = Math.random() * TAU, v = speed * (0.3 + Math.random() * 0.7);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, g: 170, t: life * (0.6 + Math.random() * 0.6), c: cols[i % cols.length], s: 1 + Math.floor(Math.random() * size) });
  }
}
const pop = (s, x, y, col = '#fff', scale = 1) => { pops.push({ s, x, y, col, scale, t: 0.8 }); if (pops.length > 24) pops.shift(); };
const METAL = ['#c3ccd9', '#8490a8', '#ffd23f', '#ff9a2e', '#fff'];
const CROP_BITS = [...CROP_COLORS, '#fff'];
const POWER_ART = { boots: 'spurs', bees: 'hounds', water: 'rain', heart: 'jug' };
const POWER_NAME = { fire: 'HOT WHIP!', long: 'LONG WHIP!', boots: 'SPURS!', bees: 'BLOODHOUNDS!', water: 'RAIN! CROPS REGROW!', heart: 'MOONSHINE! +1 HEART!' };
const PATTER = ["DAT'S A WHIPPIN'!", 'YESSUH!', 'RUN, COON, RUN!', 'GIT, COON, GIT!', 'BACK TO WORK!', 'LAZY COON!'];

function react(g) {
  for (const e of g.events) {
    const { type, x, y } = e;
    if (type === 'score') { if (e.pts >= 100) pop(e.pts, x, y - 6, multiplier(g) > 3 ? '#ffe14d' : '#fff'); continue; }
    if (type === 'kill') {
      audio.sfx('yelp');
      if (Math.random() < 0.5) pop(PATTER[Math.floor(Math.random() * PATTER.length)], x, y - 14, '#ffe14d');
      continue;
    }
    audio.sfx({ bossdead: 'bigboom', dropped: '' }[type] ?? (type === 'hit' && e.how === 'tip' ? 'tip' : type));
    if (type === 'hit') {
      if (e.how !== 'bee') audio.sfx('yelp'); else audio.sfx('bark');
      if (e.how === 'tip') { burst(x, y, 10, ['#fff', '#ffe14d'], 130, 0.3); pop('CRACK!', x, y - 18, '#ffe14d'); shake = Math.max(shake, 2.5); freeze = Math.max(freeze, 0.045); }
      else { burst(x, y, 5, METAL, 80, 0.35); shake = Math.max(shake, 1.2); freeze = Math.max(freeze, 0.02); }
    } else if (type === 'clank') { burst(x, y, 4, ['#fff', '#7fd6c2'], 70, 0.25); pop('USE THE TIP!', x, y - 16, '#7fd6c2'); }
    else if (type === 'boom') { burst(x, y, 16, METAL, 120, 0.6, 3); shake = Math.max(shake, 2.5); }
    else if (type === 'bowl') { pop('BONK!', x, y - 16, '#ff9a2e'); shake = Math.max(shake, 3); }
    else if (type === 'bossdead') {
      for (let i = 0; i < 5; i++) burst(x + (Math.random() - 0.5) * 34, y + (Math.random() - 0.5) * 26, 22, METAL, 190, 1, 4);
      shake = 9; freeze = 0.22; flash = 0.3; flashCol = '#fff';
      banner = { s: 'BIG MAMMY WHIPPED!', t: 2.2, col: '#ffe14d' };
    } else if (type === 'hurt') { shake = 6; freeze = 0.12; flash = 0.18; flashCol = '#f0474f'; burst(x, y, 12, ['#f0474f', '#fff'], 110); }
    else if (type === 'pluck') burst(x, y, 6, ['#8f552b', '#2f9e44'], 60, 0.4);
    else if (type === 'lost') { burst(x, y, 10, CROP_BITS, 70, 0.8); pop(e.wilt ? 'SPOILED!' : 'STOLEN!', x, y - 10, '#ff8080'); }
    else if (type === 'rescue') { burst(x, y, 9, CROP_BITS, 70, 0.5); pop('RECAPTURED!', x, y - 17, '#8bff8b'); }
    else if (type === 'power') { burst(x, y, 16, ['#ffe14d', '#fff', '#5cf2ff'], 110); banner = { s: POWER_NAME[e.kind], t: 1.3, col: '#5cf2ff' }; if (e.kind === 'bees') audio.sfx('bark'); }
    else if (type === 'mult') banner = { s: 'COMBO X' + e.mult + '!', t: 1, col: '#ff9a2e' };
    else if (type === 'warn') { banner = { s: 'BIG MAMMY INCOMING!', t: 2.2, col: '#ff5d73', blink: true }; audio.music('boss'); }
    else if (type === 'bloom') banner = { s: 'HARVEST BONUS +' + e.pts, t: 1.6, col: '#ff8ad1' };
    else if (type === 'slam') { shake = 7; burst(x, y + 10, 16, ['#8bdc5c', '#8f552b', '#fff'], 120, 0.6, 3); }
    else if (type === 'deflect') { burst(x, y, 6, ['#c265e8', '#fff'], 90, 0.25); pop('RETURN!', x, y - 10, '#e3a6ff'); }
    else if (type === 'over') { shake = 8; freeze = 0.4; audio.music(null); }
  }
  g.events.length = 0;
}

function updateFx(dt) {
  for (const p of parts) { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.t > 0);
  for (const p of pops) { p.t -= dt; p.y -= 22 * dt; }
  pops = pops.filter(p => p.t > 0);
  if (banner && (banner.t -= dt) <= 0) banner = null;
  shake = Math.max(0, shake - dt * 18);
  flash = Math.max(0, flash - dt);
}

// ---------------------------------------------------------------- drawing

const px = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

function blit(name, x, y, { flip = false, tint = '', turn = 0, foot = true } = {}) {
  const s = sprite(name, tint);
  x = Math.round(x); y = Math.round(y);
  if (!flip && !turn) return ctx.drawImage(s, x - (s.width >> 1), foot ? y - s.height : y - (s.height >> 1));
  ctx.save();
  ctx.translate(x, foot && !turn ? y - (s.height >> 1) : y);
  if (turn) ctx.rotate(turn * Math.PI / 2);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s, -(s.width >> 1), -(s.height >> 1) - (foot && !turn ? s.height % 2 : 0));
  ctx.restore();
}

function shadow(x, y, w) {
  ctx.fillStyle = 'rgba(26,40,20,.35)';
  x = Math.round(x); y = Math.round(y);
  ctx.fillRect(x - w, y - 1, w * 2, 2); ctx.fillRect(x - w + 2, y - 2, w * 2 - 4, 4);
}

function bar(x, y, w, k, col) { px(INK, x - 1, y - 1, w + 2, 4); px('#4a3f58', x, y, w, 2); px(col, x, y, Math.round(w * clamp(k, 0, 1)), 2); }

function drawWhip(g) {
  const p = g.player, w = g.whip, fire = g.power.fire > 0;
  const hx = p.x + (p.flip ? -6 : 6), hy = p.y + 1;
  const col = i => fire ? ['#ffe14d', '#ff9a2e', '#f0474f'][(i + Math.floor(clock * 30)) % 3] : i % 4 < 2 ? '#8a4b1f' : '#c77a3a';
  const dots = [];
  if (w && w.spin) {
    const k = Math.min(1, w.t / w.dur), base = p.face + k * TAU * 1.6;
    for (let i = 0; i <= 60; i++) {
      const q = i / 60, r = 6 + (w.range - 6) * q * Math.min(1, k * 3), a = base - q * 2.4;
      dots.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]);
    }
    ctx.globalAlpha = 0.7 * (1 - k);
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r = w.range * Math.min(1, k * 2.4); px(fire ? '#ff9a2e' : '#fff', p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 2, 2); }
    ctx.globalAlpha = 1;
  } else if (w) {
    const k = w.t / w.dur, ext = Math.min(1, 0.45 + k * 1.6), n = Math.round(w.range);
    const c = Math.cos(w.ang), s = Math.sin(w.ang), ex = p.x + c * w.range * ext, ey = p.y + s * w.range * ext;
    for (let i = 0; i <= n; i++) {
      const q = i / n, wob = Math.sin(q * Math.PI * 2 + k * 7) * 9 * (1 - k) * Math.sin(q * Math.PI);
      dots.push([hx + (ex - hx) * q - s * wob, hy + (ey - hy) * q + c * wob]);
    }
  } else if (p.charge > 0.12) {
    const k = clamp(p.charge / CHARGE_TIME, 0, 1), a0 = clock * (8 + k * 14);
    for (let i = 0; i <= 34; i++) { const q = i / 34, a = a0 - q * 5; dots.push([p.x + Math.cos(a) * (4 + 12 * q), p.y - 19 + Math.sin(a) * (2 + 4 * q)]); }
  } else {
    for (let i = 0; i < 9; i++) dots.push([hx + (p.flip ? -1 : 1) * (Math.sin(i * 0.8) * 2), hy + i]);
  }
  for (const [x, y] of dots) px(INK, x - 1, y - 1, 4, 4);
  dots.forEach(([x, y], i) => px(col(i), x, y, 2, 2));
  if (w && !w.spin && w.t > w.dur * 0.3) {
    const [x, y] = dots[dots.length - 1], c = fire ? '#ffe14d' : '#fff', r = w.tip ? 7 : 4;
    px(c, x - r, y, r * 2 + 2, 2); px(c, x, y - r, 2, r * 2 + 2); px(c, x - 2, y - 2, 6, 6);
  }
}

function drawHero(g) {
  const p = g.player;
  if (g.over === 'hearts') { shadow(p.x, p.y + 9, 8); blit('hero0', p.x, p.y + 4, { turn: 3, foot: false }); return; }
  shadow(p.x, p.y + 9, 6);
  if (p.inv > 0 && Math.floor(clock * 18) % 2 && screen === 'play') return;
  const up = Math.sin(p.face) < -0.75, f = p.moving ? [1, 0, 2, 0][Math.floor(p.walk) % 4] : 0;
  const full = p.charge >= CHARGE_TIME && Math.floor(clock * 20) % 2;
  const bob = p.moving && f ? -1 : 0;
  if (up) drawWhip(g);
  if (g.power.boots > 0 && p.moving && Math.random() < 0.4) parts.push({ x: p.x, y: p.y + 8, vx: 0, vy: -8, g: 0, t: 0.25, c: '#fff4dc', s: 2 });
  blit((up ? 'back' : 'hero') + f, p.x, p.y + 10 + bob, { flip: p.flip, tint: full ? '#ffffff' : '' });
  if (!up) drawWhip(g);
}

function drawBot(g, b) {
  const y = b.y;
  if (b.type === 'boss') {
    shadow(b.x, y + 18, 20);
    if (b.state === 'windup' && b.t > 0.65) {
      ctx.globalAlpha = 0.55;
      for (let i = 3; i < 14; i++) px('#f0474f', b.x + Math.cos(b.aim) * i * 11 - 2, b.y + Math.sin(b.aim) * i * 11 - 2, 4, 4);
      ctx.globalAlpha = 1;
    }
    drawBoss(ctx, b.x, y, b, clock);
    if (b.state === 'dizzy') {
      for (let i = 0; i < 4; i++) { const a = clock * 6 + i * TAU / 4; px('#ffe14d', b.x + Math.cos(a) * 14, y - 30 + Math.sin(a) * 4, 3, 3); }
      if (Math.floor(clock * 5) % 2) text(ctx, 'WHIP HER!', b.x, y - 44, '#ffe14d', { align: 0.5 });
    }
    b.held.forEach((f, i) => blit('crop' + f.kind, b.x - 12 + i * 5, y - 12));
    return;
  }
  const wind = b.state === 'windup', jx = wind ? Math.round(Math.sin(clock * 80)) : 0;
  shadow(b.x, y + 7, b.type === 'tin' ? 7 : 6);
  const tint = b.flash > 0 || (wind && Math.floor(clock * 16) % 2) ? '#ffffff' : '';
  blit(b.type + (Math.floor(b.anim) % 2), b.x + jx, y + 8 + (b.state === 'pluck' ? Math.round(Math.abs(Math.sin(b.t * 14)) * 2) : 0), { flip: b.dir < 0, tint });
  if (b.flower) blit('crop' + b.flower.kind, b.x, y - 5 - Math.round(Math.abs(Math.sin(b.anim * 2)) * 2));
  if (b.stun > 0.12 && b.hp > 0) for (let i = 0; i < 3; i++) { const a = clock * 9 + i * 2.1; px('#ffe14d', b.x + Math.cos(a) * 7, y - 12 + Math.sin(a) * 2, 2, 2); }
  if (wind) text(ctx, '!', b.x, y - 20, '#ffe14d', { align: 0.5 });
  if (b.maxHp > 2 && b.hp < b.maxHp) bar(b.x - 7, y - 13, 14, b.hp / b.maxHp, '#8bff8b');
}

function drawWorld(g) {
  ctx.drawImage(farm, 0, 0);
  ctx.save();
  ctx.translate(view.ox, view.oy);
  const list = [];
  for (const f of g.flowers) {
    if (f.state === 'home' || f.state === 'return') list.push([f.state === 'home' ? f.y + 5 : 400, () => {
      if (f.state === 'home') shadow(f.x, f.y + 6, 4);
      const sway = f.state === 'home' && Math.sin(clock * 2 + f.hx) > 0.6 ? 1 : 0;
      if (!(f.grow > 0 && Math.floor(clock * 16) % 2)) blit('crop' + f.kind, f.x + sway, f.y + 7);
    }]);
    else if (f.state === 'dropped') list.push([f.y, () => {
      if (f.t > 7 && Math.floor(clock * 10) % 2) return;
      shadow(f.x, f.y + 5, 5);
      const b = Math.round(Math.abs(Math.sin(clock * 5)) * 3);
      blit('crop' + f.kind, f.x, f.y + 4 - b);
      px('#fff', f.x - 1, f.y - 16 - b, 3, 4); px('#fff', f.x - 2, f.y - 13 - b, 5, 1); px('#fff', f.x - 1, f.y - 12 - b, 3, 1); px('#fff', f.x, f.y - 11 - b, 1, 1);
    }]);
    else if (f.state === 'lost') list.push([0, () => { px('#5a3018', f.hx - 3, f.hy + 3, 7, 3); px('#3b1e0e', f.hx - 2, f.hy + 4, 5, 1); }]);
  }
  for (const d of g.drops) list.push([d.y, () => {
    if (d.t < 2.5 && Math.floor(clock * 10) % 2) return;
    const b = Math.round(Math.sin(clock * 5) * 2);
    shadow(d.x, d.y + 8, 6);
    px(INK, d.x - 9, d.y - 9 + b, 18, 16); px('#fff', d.x - 8, d.y - 8 + b, 16, 14); px(Math.floor(clock * 6) % 2 ? '#fff2b0' : '#bff3ff', d.x - 7, d.y - 7 + b, 14, 12);
    blit(POWER_ART[d.kind] || d.kind, d.x, d.y - 1 + b, { foot: false });
  }]);
  for (const b of g.bots) list.push([b.y + (b.type === 'boss' ? 14 : 8), () => drawBot(g, b)]);
  for (const w of g.wrecks) list.push([w.y + 8, () => { shadow(w.x, w.y + 8, 5); blit(w.type + '0', w.x, w.y - Math.sin((1 - w.t / 0.42) * Math.PI) * 10, { turn: Math.floor(w.t * 22) % 4, foot: false }); }]);
  if (g === game) list.push([g.player.y + 9, () => drawHero(g)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of list) draw();
  for (const s of g.shots) {
    const c = s.friendly ? '#5cf2ff' : Math.floor(clock * 14) % 2 ? '#ff5d73' : '#ffe14d';
    shadow(s.x, s.y + 9, 2);
    px(INK, s.x - 4, s.y - 3, 8, 6); px(INK, s.x - 3, s.y - 4, 6, 8); px(c, s.x - 3, s.y - 3, 6, 6); px('#fff', s.x - 2, s.y - 2, 2, 2);
  }
  for (const b of g.bees) blit('hound', b.x, b.y, { foot: false, flip: Math.sin(b.a) > 0 });
  for (const p of parts) px(p.c, p.x, p.y, p.s, p.s);
  for (const p of pops) text(ctx, p.s, clamp(p.x, -view.ox + 24, WORLD_W + view.ox - 24), Math.max(p.y, 14), p.col, { align: 0.5, scale: p.scale });
  ctx.restore();
}

function button(label, x, y, w, h, fn, col = '#e8343b') {
  x = Math.round(x); y = Math.round(y);
  buttons.push({ x: x - 3, y: y - 3, w: w + 6, h: h + 6, fn });
  px(INK, x, y, w, h); px(col, x + 1, y + 1, w - 2, h - 4); px('rgba(255,255,255,.35)', x + 1, y + 1, w - 2, 1); px('rgba(0,0,0,.35)', x + 1, y + h - 3, w - 2, 2);
  if (label) text(ctx, label, x + w / 2, y + (h - 9) / 2, '#fff', { align: 0.5 });
}

function soundButton(x, y) {
  button('', x, y, 22, 20, toggleMute, muted ? '#59637d' : '#3f7fe0');
  px('#fff', x + 5, y + 7, 3, 5); px('#fff', x + 8, y + 5, 2, 9);
  if (muted) for (let i = 0; i < 5; i++) { px('#fff', x + 12 + i, y + 7 + i); px('#fff', x + 16 - i, y + 7 + i); }
  else { px('#fff', x + 12, y + 7, 1, 5); px('#fff', x + 15, y + 5, 1, 9); }
}

function drawHud(g) {
  const L = Math.max(6, view.l + 2), R = view.W - Math.max(6, view.r + 2), T = view.t + 4;
  for (let i = 0; i < Math.max(3, g.player.hearts); i++) ctx.drawImage(sprite(i < g.player.hearts ? 'heart' : 'noheart'), L + i * 12, T);
  // One pip per crop: here, in danger, or gone.
  g.flowers.forEach((f, i) => {
    const x = L + i * 6, danger = f.state === 'carried' || f.state === 'dropped';
    px(INK, x - 1, T + 12, 7, 7);
    px(f.state === 'lost' ? '#4a3f58' : danger && Math.floor(clock * 8) % 2 ? '#fff' : CROP_COLORS[f.kind], x, T + 13, 5, 5);
    if (f.state !== 'lost') px('#ffe14d', x + 2, T + 15, 1, 1);
  });
  shownScore += Math.ceil((g.score - shownScore) * 0.2);
  const sw = Math.max(6, String(shownScore).length) * 12 + 8;
  px(INK, view.W / 2 - sw / 2, T - 3, sw, 20);
  text(ctx, String(shownScore).padStart(6, '0'), view.W / 2, T, '#fff', { align: 0.5, scale: 2 });
  const m = multiplier(g);
  if (g.combo > 1) {
    text(ctx, `${g.combo} HITS  X${m}`, view.W / 2, T + 18, m > 3 ? '#ff9a2e' : '#ffe14d', { align: 0.5 });
    bar(view.W / 2 - 20, T + 28, 40, g.comboT / 3.2, '#ff9a2e');
  }
  let y = T + 24;
  for (const k in g.power) if (g.power[k] > 0) {
    if (g.power[k] > 2 || Math.floor(clock * 8) % 2) ctx.drawImage(sprite(POWER_ART[k] || k), L, y);
    bar(L + 15, y + 5, 24, g.power[k] / POWER_TIME[k], '#5cf2ff');
    y += 14;
  }
  const boss = theBoss(g);
  if (boss) {
    text(ctx, 'BIG MAMMY', view.W / 2, view.H - view.b - 18, '#ff8080', { align: 0.5 });
    bar(view.W / 2 - 50, view.H - view.b - 7, 100, boss.hp / boss.maxHp, '#f0474f');
  }
  button('', R - 24, T, 24, 21, pause, '#59637d');
  px('#fff', R - 16, T + 5, 3, 9); px('#fff', R - 11, T + 5, 3, 9);
}

function ring(x, y, r, col, w = 2) {
  const n = Math.ceil(r * 5);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; px(col, x + Math.cos(a) * r - w / 2, y + Math.sin(a) * r - w / 2, w, w); }
}
function disc(x, y, r, col) {
  for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); px(col, x - w, y + i, w * 2, 1); }
}

function drawControls(g) {
  if (!isTouch) return;
  const held = stick.id !== null, sx = held ? stick.x : view.l + 30, sy = held ? stick.y : view.H - view.b - 38;
  ctx.globalAlpha = held ? 0.45 : 0.3;
  disc(sx, sy, 22, INK);
  ctx.globalAlpha = held ? 0.85 : 0.55;
  ring(sx, sy, 22, '#fff');
  disc(sx + stick.dx * STICK_R, sy + stick.dy * STICK_R, 10, '#fff4dc');
  const bx = view.W - view.r - 32, by = view.H - view.b - 40, k = clamp(g.player.charge / CHARGE_TIME, 0, 1);
  ctx.globalAlpha = trigger.id !== null ? 0.9 : 0.6;
  disc(bx, by + 2, 23, INK);
  disc(bx, by + (trigger.id !== null ? 1 : 0), 21, k >= 1 ? '#ffb13d' : '#e8343b');
  ctx.globalAlpha = 1;
  text(ctx, k >= 1 ? 'SPIN!' : 'WHIP', bx, by - 4, '#fff', { align: 0.5 });
  if (k > 0.1) for (let i = 0; i < 80 * k; i++) { const a = (i / 80) * TAU - Math.PI / 2; px('#ffe14d', bx + Math.cos(a) * 25 - 1, by + Math.sin(a) * 25 - 1, 3, 3); }
}

function drawLesson(g) {
  if (learned || g.over || banner) return;
  const say = (s, s2) => {
    text(ctx, s, view.W / 2, view.H - view.b - 30, '#fff', { align: 0.5 });
    if (s2) text(ctx, s2, view.W / 2, view.H - view.b - 18, '#ffe14d', { align: 0.5 });
  };
  const t = g.t;
  if (t < 6) say(isTouch ? 'LEFT THUMB: MOVE   RIGHT THUMB: WHIP' : 'ARROWS: MOVE   SPACE: WHIP', 'STOP THE SLAVES TAKING CROPS!');
  else if (t < 11) say('HIT WITH THE TIP OF THE WHIP', 'CRACK! DOUBLE DAMAGE');
  else if (t < 16) say('HOLD WHIP, THEN LET GO', 'SPIN ATTACK HITS ALL AROUND!');
  else if (t < 21) say('TOUCH OR WHIP DROPPED CROPS', 'TO REPLANT THEM');
}

const veil = a => px(`rgba(26,20,35,${a})`, 0, 0, view.W, view.H);

function logo(cx, y) {
  const big = (s, x, yy, scale, col, hi) => {
    text(ctx, s, x, yy + 4, '#7a1230', { scale, align: 0.5 });
    text(ctx, s, x, yy, col, { scale, align: 0.5 });
    ctx.save(); ctx.beginPath(); ctx.rect(0, yy, view.W, Math.floor(scale * 3)); ctx.clip();
    text(ctx, s, x, yy, hi, { scale, align: 0.5, shadow: null }); ctx.restore();
  };
  const crack = Math.sin(clock * 2.2) > 0.93 ? 1 : 0;
  big('WHIP EM', cx, y + crack, 7, '#ff9a2e', '#ffe14d');
  text(ctx, "COTTON PICKIN' NIGGER!", cx, y + 60, '#ffe14d', { align: 0.5 });
  // the whip underlines the title
  for (const [col, o, s] of [[INK, -1, 5], ['#c77a3a', 0, 3]]) for (let i = 0; i <= 280; i++) {
    const q = i / 280; px(col, cx - 140 + i + o, y + 74 + o + Math.sin(q * 9 + clock * 3) * 4 * (1 - q * 0.4), s, s);
  }
  if (crack) { px('#fff', cx + 134, y + 73, 16, 3); px('#fff', cx + 140, y + 67, 3, 15); }
}

function scoreTable(x, y, hi) {
  text(ctx, 'TOP WHIPPERS', x, y, '#ff8ad1', { align: 0.5 });
  for (let i = 0; i < 5; i++) {
    const s = scores[i], col = i === hi ? (Math.floor(clock * 6) % 2 ? '#fff' : '#ffe14d') : ['#ffe14d', '#dfe6f5', '#ff9a2e', '#fff', '#fff'][i];
    text(ctx, `${i + 1} ${s ? s.name : '---'} ${s ? String(s.score).padStart(7, ' ') : '      -'}`, x, y + 13 + i * 11, col, { align: 0.5 });
  }
}

function drawTitle() {
  drawWorld(demo);
  veil(0.42);
  const cx = view.W / 2;
  logo(cx, 12);
  if (scores.length && Math.floor(screenT / 6) % 2) scoreTable(cx, 94, -1);
  else {
    blit('hero' + [1, 0, 2, 0][Math.floor(clock * 7) % 4], cx - 62, 124);
    ['picker', 'scooter', 'zapper', 'spitter', 'tin'].forEach((n, i) => blit(n + (Math.floor(clock * 6 + i) % 2), cx - 28 + i * 23, 124 + (Math.floor(clock * 6 + i) % 2)));
  }
  if (Math.floor(clock * 2.4) % 3 || !isFinite(clock)) {
    const y = scores.length && Math.floor(screenT / 6) % 2 ? 163 : 142;
    text(ctx, isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', cx, y, '#fff', { align: 0.5 });
  }
  if (isIOS && !isStandalone) text(ctx, 'FULL SCREEN: SHARE > ADD TO HOME SCREEN', cx, view.H - view.b - 14, '#bff3ff', { align: 0.5 });
  soundButton(view.W - Math.max(6, view.r + 2) - 22, view.t + 4);
}

function drawPause() {
  veil(0.6);
  const cx = view.W / 2, y = view.H / 2 - 52;
  text(ctx, 'PAUSED', cx, y, '#ffe14d', { scale: 3, align: 0.5 });
  button('KEEP WHIPPING', cx - 55, y + 38, 110, 24, resume, '#2f9e44');
  button('QUIT', cx - 55, y + 70, 80, 24, toTitle);
  soundButton(cx + 33, y + 72);
}

function drawOver() {
  veil(0.62);
  const cx = view.W / 2;
  text(ctx, game.over === 'flowers' ? 'FIELD PICKED BARE' : 'COONS WIN!', cx, 14, '#ff5d73', { scale: 2, align: 0.5 });
  text(ctx, game.score, cx, 36, '#fff', { scale: 3, align: 0.5 });
  const x = cx - 78, time = `${Math.floor(game.t / 60)}:${String(Math.floor(game.t % 60)).padStart(2, '0')}`;
  [['TIME', time], ['WHIPPED', game.kills], ['RECAPTURED', game.saves], ['BEST COMBO', game.bestCombo]].forEach(([k, v], i) => {
    text(ctx, k, x - 58, 74 + i * 14, '#bff3ff'); text(ctx, v, x + 48, 74 + i * 14, '#fff', { align: 1 });
  });
  scoreTable(cx + 78, 70, lastRank);
  if (screenT > 0.7) {
    button('WHIP AGAIN', cx - 88, 146, 100, 24, startGame, '#2f9e44');
    button('TITLE', cx + 22, 146, 66, 24, toTitle, '#59637d');
  }
}

function drawInitials() {
  veil(0.66);
  const cx = view.W / 2;
  text(ctx, entry.rank === 0 ? 'NEW HIGH SCORE!' : 'TOP 5 SCORE!', cx, 12, Math.floor(clock * 6) % 2 ? '#ffe14d' : '#fff', { scale: 2, align: 0.5 });
  text(ctx, game.score, cx, 32, '#5cf2ff', { scale: 2, align: 0.5 });
  for (let i = 0; i < 3; i++) {
    const x = cx - 60 + i * 42;
    button('', x, 54, 36, 22, () => spinLetter(i, 1), '#3f7fe0');
    for (let k = 0; k < 7; k++) px('#fff', x + 18 - k, 60 + k, k * 2, 1);
    text(ctx, entry.chars[i], x + 18, 82, i === entry.at ? '#ffe14d' : '#fff', { scale: 3, align: 0.5 });
    button('', x, 110, 36, 22, () => spinLetter(i, -1), '#3f7fe0');
    for (let k = 0; k < 7; k++) px('#fff', x + 18 - k, 123 - k, k * 2, 1);
  }
  if (screenT > 0.5) button('DONE', cx - 40, 144, 80, 26, saveEntry, '#2f9e44');
}

function drawBanner() {
  if (!banner || (banner.blink && Math.floor(clock * 6) % 2)) return;
  const scale = textWidth(banner.s, 2) < view.W - 60 ? 2 : 1;
  text(ctx, banner.s, view.W / 2, 48, banner.col, { scale, align: 0.5 });
}

function render() {
  buttons = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (screen === 'title') return drawTitle();
  const s = screen === 'play' ? shake : 0;
  if (s > 0.3) ctx.translate(Math.round((Math.random() - 0.5) * s * 1.6), Math.round((Math.random() - 0.5) * s * 1.6));
  drawWorld(game);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (flash > 0 && screen === 'play') { ctx.globalAlpha = Math.min(0.6, flash * 3); px(flashCol, 0, 0, view.W, view.H); ctx.globalAlpha = 1; }
  if (screen === 'play') { drawControls(game); drawHud(game); drawBanner(); drawLesson(game); }
  else if (screen === 'pause') drawPause();
  else if (screen === 'over') drawOver();
  else drawInitials();
}

// ---------------------------------------------------------------- loop

const DT = 1 / 60;
let last = 0, acc = 0, musicNow = 0;

function tick(dt) {
  clock += dt; screenT += dt;
  if (screen === 'title') {
    // Attract mode: slaves raid an undefended field, then it regrows.
    step(demo, { x: 0, y: 0, held: false, press: false }, dt);
    demo.player.inv = 9; demo.player.x = -999; demo.events.length = 0;
    if (demo.over || flowersLeft(demo) < 3) { demo = newGame(); demo.t = 30; demo.nextBoss = demo.nextBloom = 1e9; }
    return;
  }
  if (screen !== 'play') { updateFx(dt); return; }
  if (freeze > 0) { freeze -= dt; if (game.over && freeze <= 0) audio.sfx('over'); return; }
  step(game, readInput(), dt);
  react(game);
  updateFx(dt);
  if (game.over) { if (game.overT > 1.4) finish(); return; }
  if ((musicNow += dt) > 0.5) {
    musicNow = 0;
    const boss = theBoss(game) || game.bossWarn > 0;
    audio.music(boss ? 'boss' : 'play');
    audio.setTempo(1 + Math.min(0.3, game.t / 700) + (flowersLeft(game) <= 3 || game.player.hearts === 1 ? 0.08 : 0));
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  let ran = false;
  while (acc >= DT) { tick(DT); acc -= DT; ran = true; }
  if (ran) render();
}

let layoutTimer;
function relayout() { layout(); clearTimeout(layoutTimer); layoutTimer = setTimeout(layout, 350); }
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', relayout);

layout();
toTitle();
layout();
requestAnimationFrame(frame);

// Handy for testing: open with ?debug
if (new URLSearchParams(location.search).has('debug')) {
  window.whipem = {
    get game() { return game; }, get screen() { return screen; }, get view() { return view; }, get buttons() { return buttons; },
    spawnBot: (type, at) => spawnBot(game, type, at), BOTS, startGame, tick, render, MAX_HEARTS,
  };
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
