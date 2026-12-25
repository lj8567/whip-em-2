// WHIP EM - game rules. No DOM in here, so it can also run headless (tools/balance.mjs).

export const WORLD_W = 320;
export const WORLD_H = 180;

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export const WHIP_RANGE = 48;
export const TIP_FROM = 0.64; // the last third of the whip is the sweet spot
export const SPIN_RADIUS = 54;
export const CHARGE_TIME = 0.6;
export const MAX_HEARTS = 4;
export const MAX_MULT = 8;

export const BOTS = {
  picker:  { hp: 1, r: 7, speed: 30, carry: 25, pluck: 1.0, score: 100, thief: true },
  scooter: { hp: 1, r: 6, speed: 58, carry: 43, pluck: 0.6, score: 150, thief: true },
  tin:     { hp: 3, r: 8, speed: 23, carry: 21, pluck: 1.1, score: 300, thief: true, armor: true },
  zapper:  { hp: 2, r: 7, speed: 35, score: 200, hurts: true },
  spitter: { hp: 2, r: 7, speed: 26, score: 250, hurts: true },
  boss:    { hp: 22, r: 17, speed: 20, score: 2500, hurts: true },
};

export const POWER_TIME = { fire: 9, long: 11, boots: 11, bees: 11 };

function makeFlowers() {
  const out = [];
  const beds = [[78, 66], [242, 66], [160, 124]];
  beds.forEach(([cx, cy], b) => {
    [[-10, -8], [10, -8], [-10, 10], [10, 10]].forEach(([dx, dy], i) => {
      const x = cx + dx, y = cy + dy;
      out.push({ hx: x, hy: y, x, y, kind: (b * 2 + i) % 5, state: 'home', t: 0, by: null });
    });
  });
  return out;
}

export function createGame({ ox = 40, oy = 6, rand = Math.random } = {}) {
  return {
    ox, oy, rand,
    t: 0, score: 0, over: null, overT: 0,
    combo: 0, comboT: 0, bestCombo: 0, kills: 0, saves: 0,
    player: {
      x: 160, y: 92, vx: 0, vy: 0, face: 0, flip: false, moving: false, walk: 0,
      hearts: 3, inv: 0, cool: 0, charge: 0, held: false, kx: 0, ky: 0,
    },
    whip: null,
    bots: [], shots: [], wrecks: [], drops: [], bees: [],
    flowers: makeFlowers(),
    power: { fire: 0, long: 0, boots: 0, bees: 0 },
    spawnT: 1.2, nextBoss: 60, bossN: 0, bossWarn: 0, pity: 0, nextBloom: 30,
    events: [],
  };
}

export const flowersLeft = g => g.flowers.reduce((n, f) => n + (f.state !== 'lost'), 0);
export const multiplier = g => Math.min(MAX_MULT, 1 + Math.floor(g.combo / 4));
export const whipRange = g => WHIP_RANGE * (g.power.long > 0 ? 1.45 : 1);
export const theBoss = g => g.bots.find(b => b.type === 'boss');

const emit = (g, type, data) => g.events.push({ type, ...data });

function addScore(g, base, x, y) {
  const pts = base * multiplier(g);
  g.score += pts;
  emit(g, 'score', { pts, x, y });
}

function bumpCombo(g) {
  const before = multiplier(g);
  g.combo++;
  g.comboT = 3.2;
  g.bestCombo = Math.max(g.bestCombo, g.combo);
  if (multiplier(g) > before) emit(g, 'mult', { mult: multiplier(g) });
}

// ---------------------------------------------------------------- spawning

function edgePoint(g) {
  const r = g.rand(), l = -g.ox - 10, rt = WORLD_W + g.ox + 10;
  if (r < 0.38) return { x: l, y: 30 + g.rand() * 130 };
  if (r < 0.76) return { x: rt, y: 30 + g.rand() * 130 };
  if (r < 0.88) return { x: 20 + g.rand() * 280, y: -g.oy - 12 };
  return { x: 20 + g.rand() * 280, y: WORLD_H + g.oy + 14 };
}

export function spawnBot(g, type, at) {
  const def = BOTS[type], p = at || edgePoint(g);
  const pace = 1 + Math.min(0.55, g.t / 420);
  const bot = {
    type, x: p.x, y: p.y, hp: def.hp, maxHp: def.hp, r: def.r, pace,
    state: type === 'boss' ? 'enter' : 'seek', t: 0, target: null, flower: null, held: [],
    kx: 0, ky: 0, stun: 0, flash: 0, anim: g.rand() * 10, dir: p.x < 160 ? 1 : -1,
    aim: 0, shootT: 1.2 + g.rand(), seed: g.rand() * TAU,
  };
  if (type === 'boss') {
    bot.hp = bot.maxHp = def.hp + 9 * g.bossN;
    bot.nextCharge = 4;
    bot.pace = 1 + 0.1 * g.bossN;
  }
  g.bots.push(bot);
  return bot;
}

function pickType(g) {
  const t = g.t;
  const w = [
    ['picker', 10],
    ['zapper', t > 14 ? Math.min(6, 2 + t / 30) : 0],
    ['scooter', t > 28 ? Math.min(6, 2 + t / 40) : 0],
    ['spitter', t > 45 ? Math.min(5, 1.5 + t / 50) : 0],
    ['tin', t > 75 ? Math.min(5, 1 + t / 60) : 0],
  ];
  const hunters = g.bots.filter(b => BOTS[b.type].hurts).length;
  if (hunters >= 2 + Math.floor(t / 45)) { w[1][1] = 0; w[3][1] = 0; }
  let r = g.rand() * w.reduce((a, b) => a + b[1], 0);
  for (const [type, weight] of w) if ((r -= weight) < 0) return type;
  return 'picker';
}

function director(g, dt) {
  const boss = theBoss(g);
  if (g.bossWarn > 0) {
    g.bossWarn -= dt;
    if (g.bossWarn <= 0) {
      const left = g.rand() < 0.5;
      spawnBot(g, 'boss', { x: left ? -g.ox - 26 : WORLD_W + g.ox + 26, y: 92 });
      g.bossN++;
    }
  } else if (g.t >= g.nextBoss && !boss) {
    g.bossWarn = 2.2;
    g.nextBoss = g.t + 60;
    emit(g, 'warn');
  }
  if (boss) g.nextBoss = Math.max(g.nextBoss, g.t + 40);

  if (g.t >= g.nextBloom) {
    g.nextBloom += 30;
    const pts = flowersLeft(g) * 50;
    g.score += pts;
    emit(g, 'bloom', { pts });
  }

  g.spawnT -= dt * (boss || g.bossWarn > 0 ? 0.5 : 1);
  if (g.spawnT <= 0) {
    // Waves breathe: a 20 second swell on top of a steady climb.
    const swell = 1 + 0.25 * Math.sin((g.t / 20) * TAU);
    g.spawnT = Math.max(0.42, 2.3 * Math.exp(-g.t / 120)) * swell;
    if (g.bots.length < 7 + g.t / 12) {
      spawnBot(g, pickType(g));
      if (g.t > 40 && g.rand() < 0.18) spawnBot(g, 'picker');
    }
  }
}

// ---------------------------------------------------------------- damage

function dropFlower(g, bot) {
  const f = bot.flower;
  if (!f) return;
  bot.flower = null;
  Object.assign(f, {
    state: 'dropped', t: 0, by: null,
    x: clamp(bot.x, -g.ox + 16, WORLD_W + g.ox - 16), y: clamp(bot.y, 18, WORLD_H - 8),
  });
  emit(g, 'dropped', { x: f.x, y: f.y });
}

function release(bot) {
  if (bot.target && bot.target.by === bot) bot.target.by = null;
  bot.target = null;
}

function dropLoot(g, x, y, force) {
  const lost = 12 - flowersLeft(g);
  g.pity++;
  if (!force && g.rand() > 0.07 && g.pity < 13) return;
  g.pity = 0;
  const w = [['fire', 3], ['long', 3], ['boots', 2], ['bees', 3],
    ['water', lost ? 2 + lost * 0.4 : 0], ['heart', g.player.hearts < 3 ? 2.5 : 0]];
  let r = g.rand() * w.reduce((a, b) => a + b[1], 0), kind = 'fire';
  for (const [k, weight] of w) if ((r -= weight) < 0) { kind = k; break; }
  addDrop(g, force || kind, x, y);
}

function addDrop(g, kind, x, y) {
  g.drops.push({
    kind, t: 9,
    x: clamp(x, -g.ox + 18, WORLD_W + g.ox - 18), y: clamp(y, 20, WORLD_H - 12),
  });
}

function hurtBot(g, bot, dmg, ang, how) {
  if (bot.dead) return false;
  const boss = bot.type === 'boss';
  if (BOTS[bot.type].armor && how === 'whip') {
    bot.flash = 0.08;
    bot.kx = Math.cos(ang) * 70; bot.ky = Math.sin(ang) * 70;
    emit(g, 'clank', { x: bot.x, y: bot.y });
    return false;
  }
  if (boss && bot.state === 'dizzy') dmg *= 2;
  bot.hp -= dmg;
  bot.flash = 0.12;
  const push = boss ? 12 : how === 'spin' ? 190 : how === 'tip' ? 160 : 110;
  bot.kx = Math.cos(ang) * push; bot.ky = Math.sin(ang) * push;
  if (!boss) {
    bot.stun = Math.max(bot.stun, 0.3);
    if (bot.state === 'windup' || bot.state === 'lunge') { bot.state = 'seek'; bot.t = 0; }
    if (bot.state === 'pluck') bot.state = 'seek';
  }
  dropFlower(g, bot);
  emit(g, 'hit', { x: bot.x, y: bot.y, how, boss });
  if (bot.hp <= 0) killBot(g, bot, ang, how);
  return true;
}

function killBot(g, bot, ang, how) {
  bot.dead = true;
  release(bot);
  g.kills++;
  bumpCombo(g);
  addScore(g, BOTS[bot.type].score + (how === 'tip' ? 50 : 0), bot.x, bot.y - 8);
  if (bot.type === 'boss') {
    bot.held.forEach((f, i) => {
      const a = (i / bot.held.length) * TAU;
      Object.assign(f, {
        state: 'dropped', t: -3, by: null,
        x: clamp(bot.x + Math.cos(a) * 22, 10, 310), y: clamp(bot.y + Math.sin(a) * 16, 20, 168),
      });
    });
    addDrop(g, g.player.hearts < MAX_HEARTS ? 'heart' : 'fire', bot.x - 12, bot.y);
    addDrop(g, 'water', bot.x + 12, bot.y);
    emit(g, 'bossdead', { x: bot.x, y: bot.y });
    return;
  }
  // Whipped slaves go flying and bowl over whatever they land on.
  const v = how === 'spin' || how === 'tip' ? 260 : 190;
  if (how !== 'bee') {
    g.wrecks.push({ type: bot.type, x: bot.x, y: bot.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0.42, hit: new Set([bot]) });
  } else emit(g, 'boom', { x: bot.x, y: bot.y });
  emit(g, 'kill', { x: bot.x, y: bot.y, how });
  dropLoot(g, bot.x, bot.y);
}

function hurtPlayer(g, from) {
  const p = g.player;
  if (p.inv > 0 || g.over) return;
  p.hearts--;
  p.inv = 1.7;
  p.charge = 0;
  const a = Math.atan2(p.y - from.y, p.x - from.x);
  p.kx = Math.cos(a) * 170; p.ky = Math.sin(a) * 170;
  g.combo = 0; g.comboT = 0;
  emit(g, 'hurt', { x: p.x, y: p.y });
  if (p.hearts <= 0) endGame(g, 'hearts');
}

function endGame(g, why) {
  if (g.over) return;
  g.over = why;
  emit(g, 'over', { why });
}

// ---------------------------------------------------------------- whip

function aimAngle(g, range) {
  const p = g.player;
  let best = null, bestCost = Infinity;
  const consider = (o, r, bias) => {
    const d = dist(p, o) - r;
    if (d > range + 6) return;
    const a = Math.atan2(o.y - p.y, o.x - p.x), off = Math.abs(angDiff(a, p.face));
    if (off > 0.95 && d > 20) return;
    const cost = off * 30 + d * 0.5 + bias;
    if (cost < bestCost) { bestCost = cost; best = a; }
  };
  for (const b of g.bots) consider(b, b.r, b.flower ? -12 : 0);
  for (const s of g.shots) if (!s.friendly) consider(s, 2, 4);
  return best ?? p.face;
}

function startWhip(g, spin) {
  const p = g.player, range = spin ? SPIN_RADIUS * (g.power.long > 0 ? 1.3 : 1) : whipRange(g);
  const ang = spin ? p.face : aimAngle(g, range);
  g.whip = { spin, ang, range, t: 0, dur: spin ? 0.34 : 0.17, hit: new Set(), tip: false };
  p.cool = spin ? 0.42 : 0.25;
  if (!spin && Math.abs(Math.cos(ang)) > 0.2) p.flip = Math.cos(ang) < 0;
  emit(g, spin ? 'spin' : 'whip', { x: p.x, y: p.y });
}

// Where along the whip is this thing? null if out of reach.
function whipReach(g, w, o, r) {
  const p = g.player, dx = o.x - p.x, dy = o.y - p.y;
  if (w.spin) return Math.hypot(dx, dy) - r <= w.range ? 1 : null;
  const along = dx * Math.cos(w.ang) + dy * Math.sin(w.ang);
  const side = Math.abs(-dx * Math.sin(w.ang) + dy * Math.cos(w.ang));
  if (along < -4 || along - r > w.range || side > r + 7) return null;
  return along / w.range;
}

function updateWhip(g, dt) {
  const w = g.whip;
  if (!w) return;
  w.t += dt;
  const p = g.player, fire = g.power.fire > 0 ? 2 : 1;
  for (const b of g.bots) {
    if (b.dead || w.hit.has(b)) continue;
    const at = whipReach(g, w, b, b.r);
    if (at === null) continue;
    w.hit.add(b);
    const ang = w.spin ? Math.atan2(b.y - p.y, b.x - p.x) : w.ang;
    if (w.spin) hurtBot(g, b, 3 * fire, ang, 'spin');
    else if (at >= TIP_FROM) { w.tip = true; hurtBot(g, b, 2 * fire, ang, 'tip'); }
    else hurtBot(g, b, fire, ang, fire > 1 ? 'fire' : 'whip');
  }
  for (const s of g.shots) {
    if (s.friendly || whipReach(g, w, s, 5) === null) continue;
    const a = w.spin ? Math.atan2(s.y - p.y, s.x - p.x) : w.ang;
    Object.assign(s, { friendly: true, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, t: 2 });
    emit(g, 'deflect', { x: s.x, y: s.y });
  }
  for (const f of g.flowers) if (f.state === 'dropped' && whipReach(g, w, f, 6) !== null) rescue(g, f);
  for (const d of g.drops) if (!d.got && whipReach(g, w, d, 6) !== null) takeDrop(g, d);
  if (w.t >= w.dur) g.whip = null;
}

function rescue(g, f) {
  if (f.by) release(f.by);
  Object.assign(f, { state: 'return', t: 0, sx: f.x, sy: f.y, by: null });
  g.saves++;
  if (g.combo) g.comboT = Math.max(g.comboT, 2.2);
  addScore(g, 100, f.x, f.y);
  emit(g, 'rescue', { x: f.x, y: f.y });
}

function takeDrop(g, d) {
  d.got = true;
  const p = g.player;
  if (d.kind === 'heart') p.hearts = Math.min(MAX_HEARTS, p.hearts + 1);
  else if (d.kind === 'water') {
    g.flowers.filter(f => f.state === 'lost').slice(0, 2).forEach(f =>
      Object.assign(f, { state: 'home', x: f.hx, y: f.hy, t: 0, by: null, grow: 0.6 }));
  } else g.power[d.kind] = POWER_TIME[d.kind];
  if (d.kind === 'bees') {
    g.bees = [0, 1, 2].map(i => ({ x: p.x, y: p.y, a: i * 2.1, sting: 0.2 * i }));
  }
  emit(g, 'power', { kind: d.kind, x: d.x, y: d.y });
}

// ---------------------------------------------------------------- updates

function updatePlayer(g, input, dt) {
  const p = g.player;
  const mag = Math.min(1, Math.hypot(input.x, input.y));
  let speed = 82 * (g.power.boots > 0 ? 1.4 : 1);
  if (p.charge > 0.12) speed *= 0.6;
  p.moving = mag > 0.15;
  const ease = Math.min(1, dt * 16);
  if (p.moving) {
    p.face = Math.atan2(input.y, input.x);
    if (Math.abs(input.x) > 0.25 * mag && !g.whip) p.flip = input.x < 0;
    const s = speed * Math.min(1, mag * 1.25);
    p.vx += (Math.cos(p.face) * s - p.vx) * ease;
    p.vy += (Math.sin(p.face) * s - p.vy) * ease;
    p.walk += dt * s * 0.11;
  } else { p.vx -= p.vx * ease; p.vy -= p.vy * ease; }
  p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt;
  const decay = Math.exp(-dt * 9);
  p.kx *= decay; p.ky *= decay;
  p.x = clamp(p.x, -g.ox + 10, WORLD_W + g.ox - 10);
  p.y = clamp(p.y, 16, WORLD_H + g.oy - 10);
  p.inv = Math.max(0, p.inv - dt);
  p.cool = Math.max(0, p.cool - dt);

  // Press cracks instantly; keep holding to wind up a spin.
  if (input.press) p.buffer = 0.16;
  p.buffer = Math.max(0, (p.buffer || 0) - dt);
  if (p.buffer > 0 && p.cool <= 0) { startWhip(g, false); p.buffer = 0; }
  if (input.held && p.cool <= 0) {
    const was = p.charge;
    p.charge += dt;
    if (was < CHARGE_TIME && p.charge >= CHARGE_TIME) emit(g, 'charged');
  } else if (!input.held) {
    if (p.charge >= CHARGE_TIME) startWhip(g, true);
    p.charge = 0;
  }
}

function moveTo(b, x, y, speed, dt) {
  const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, speed * dt);
  b.x += (dx / d) * s; b.y += (dy / d) * s;
  if (Math.abs(dx) > 2) b.dir = Math.sign(dx);
  b.anim += dt * speed * 0.12;
  return d;
}

function findFlower(g, b) {
  let best = null, bd = Infinity;
  for (const f of g.flowers) {
    if ((f.state !== 'home' && f.state !== 'dropped') || (f.by && f.by !== b && !f.by.dead)) continue;
    const d = dist(b, f) + (b.type === 'boss' ? 0 : ((f.hx * 7 + b.seed * 40) % 50));
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}

function updateThief(g, b, def, dt) {
  if (b.flower) {
    const l = b.x + g.ox, r = WORLD_W + g.ox - b.x, u = b.y + g.oy + 20, d = WORLD_H + g.oy + 20 - b.y;
    const m = Math.min(l, r, u, d);
    const tx = m === l ? -g.ox - 30 : m === r ? WORLD_W + g.ox + 30 : b.x;
    const ty = m === u ? -g.oy - 30 : m === d ? WORLD_H + g.oy + 30 : b.y;
    moveTo(b, tx, ty, def.carry * b.pace, dt);
    b.flower.x = b.x; b.flower.y = b.y - 10;
    if (b.x < -g.ox - 9 || b.x > WORLD_W + g.ox + 9 || b.y < -g.oy - 9 || b.y > WORLD_H + g.oy + 12) {
      b.flower.state = 'lost'; b.flower.by = null; b.flower = null;
      b.dead = true;
      emit(g, 'lost', { x: clamp(b.x, -g.ox + 12, WORLD_W + g.ox - 12), y: clamp(b.y, 24, WORLD_H - 8) });
      if (!flowersLeft(g)) endGame(g, 'flowers');
    }
    return;
  }
  const f = b.target;
  if (!f || (f.state !== 'home' && f.state !== 'dropped') || f.by !== b) {
    release(b);
    b.state = 'seek';
    b.target = findFlower(g, b);
    if (b.target) b.target.by = b;
    else moveTo(b, 160 + Math.cos(g.t + b.seed) * 110, 95 + Math.sin(g.t + b.seed) * 55, def.speed, dt);
    return;
  }
  if (b.state === 'pluck') {
    b.t += dt;
    if (b.t >= def.pluck / b.pace) {
      b.flower = f; b.target = null; b.state = 'carry';
      f.state = 'carried'; f.by = b;
      emit(g, 'pluck', { x: b.x, y: b.y });
    }
    return;
  }
  const wob = b.type === 'scooter' ? Math.sin(g.t * 6 + b.seed) * 26 : 0;
  const far = dist(b, f) > 34;
  if (moveTo(b, f.x + (far ? wob : 0), f.y + (far ? wob : 0), def.speed * b.pace, dt) < 5 && !far) {
    b.state = 'pluck'; b.t = 0;
  }
}

function updateZapper(g, b, def, dt) {
  const p = g.player;
  b.t += dt;
  if (b.state === 'windup') {
    if (b.t > 0.5) { b.state = 'lunge'; b.t = 0; emit(g, 'lunge', { x: b.x, y: b.y }); }
  } else if (b.state === 'lunge') {
    b.x += Math.cos(b.aim) * 175 * dt; b.y += Math.sin(b.aim) * 175 * dt;
    if (b.t > 0.32) { b.state = 'rest'; b.t = 0; }
  } else if (b.state === 'rest') {
    if (b.t > 0.8) { b.state = 'seek'; b.t = 0; }
  } else {
    const d = moveTo(b, p.x + Math.cos(b.seed + g.t) * 14, p.y + Math.sin(b.seed + g.t) * 14, def.speed * b.pace, dt);
    if (d < 46 && b.t > 0.4) { b.state = 'windup'; b.t = 0; b.aim = Math.atan2(p.y - b.y, p.x - b.x); }
  }
}

function updateSpitter(g, b, def, dt) {
  const p = g.player, d = dist(b, p);
  b.dir = p.x < b.x ? -1 : 1;
  if (b.state === 'windup') {
    b.t += dt;
    if (b.t > 0.55) {
      const a = Math.atan2(p.y - b.y, p.x - b.x);
      g.shots.push({ x: b.x, y: b.y - 2, vx: Math.cos(a) * 82, vy: Math.sin(a) * 82, t: 5, friendly: false });
      b.state = 'seek'; b.shootT = 2.4 / b.pace;
      emit(g, 'shoot', { x: b.x, y: b.y });
    }
    return;
  }
  const inside = b.x > 0 && b.x < WORLD_W && b.y > 18 && b.y < WORLD_H - 8;
  if (d > 100 || !inside) moveTo(b, clamp(p.x, 10, 310), p.y, def.speed * b.pace, dt);
  else if (d < 66) moveTo(b, clamp(b.x * 2 - p.x, 8, 312), clamp(b.y * 2 - p.y, 24, 168), def.speed * 0.8, dt);
  b.shootT -= dt;
  if (b.shootT <= 0 && inside) { b.state = 'windup'; b.t = 0; }
}

function updateBoss(g, b, def, dt) {
  const p = g.player;
  b.t += dt;
  if (b.state === 'enter') {
    moveTo(b, 160, 92, 46, dt);
    if (b.x > 24 && b.x < 296) { b.state = 'mow'; b.t = 0; }
  } else if (b.state === 'windup') {
    b.dir = p.x < b.x ? -1 : 1;
    if (b.t < 0.65) b.aim = Math.atan2(p.y - b.y, p.x - b.x);
    if (b.t > 0.95) { b.state = 'charge'; b.t = 0; emit(g, 'lunge', { x: b.x, y: b.y }); }
  } else if (b.state === 'charge') {
    b.x += Math.cos(b.aim) * 165 * dt; b.y += Math.sin(b.aim) * 165 * dt;
    b.anim += dt * 30;
    const cx = clamp(b.x, 14, 306), cy = clamp(b.y, 32, 160);
    const wall = cx !== b.x || cy !== b.y;
    b.x = cx; b.y = cy;
    if (wall || b.t > 0.95) { b.state = 'dizzy'; b.t = 0; emit(g, 'slam', { x: b.x, y: b.y }); }
  } else if (b.state === 'dizzy') {
    if (b.t > 1.7) { b.state = 'mow'; b.t = 0; b.suck = 0; }
  } else {
    const f = findFlower(g, b);
    if (f && moveTo(b, f.x, f.y - 4, def.speed * b.pace, dt) < 12) {
      b.suck = (b.suck || 0) + dt;
      if (b.suck > 1.1) {
        b.suck = 0;
        if (f.by) release(f.by);
        f.state = 'carried'; f.by = b; b.held.push(f);
        emit(g, 'pluck', { x: b.x, y: b.y });
      }
    } else if (!f) moveTo(b, p.x, p.y, def.speed * 1.5, dt);
    if (b.t > b.nextCharge) { b.state = 'windup'; b.t = 0; b.nextCharge = 3.4; emit(g, 'windup'); }
  }
  for (const f of b.held) { f.x = b.x; f.y = b.y; }
  // Everything carried off and nobody left standing: the field is bare.
  if (b.held.length && b.held.length === flowersLeft(g)) endGame(g, 'flowers');
}

function updateBots(g, dt) {
  const p = g.player;
  for (const b of g.bots.slice()) {
    if (b.dead) continue;
    const def = BOTS[b.type];
    b.flash = Math.max(0, b.flash - dt);
    b.x += b.kx * dt; b.y += b.ky * dt;
    const decay = Math.exp(-dt * 8);
    b.kx *= decay; b.ky *= decay;
    if (b.stun > 0) { b.stun -= dt; continue; }
    if (def.thief) updateThief(g, b, def, dt);
    else if (b.type === 'zapper') updateZapper(g, b, def, dt);
    else if (b.type === 'spitter') updateSpitter(g, b, def, dt);
    else updateBoss(g, b, def, dt);
    const safe = b.state === 'dizzy' || b.state === 'rest';
    if (!b.dead && def.hurts && !safe && dist(b, p) < b.r + 4) hurtPlayer(g, b);
  }
  // Gentle separation so bodies never stack into one blob.
  for (let i = 0; i < g.bots.length; i++) for (let j = i + 1; j < g.bots.length; j++) {
    const a = g.bots[i], b = g.bots[j];
    if (a.type === 'boss' || b.type === 'boss' || a.state === 'pluck' || b.state === 'pluck') continue;
    const d = dist(a, b), min = a.r + b.r - 2;
    if (d > 0.01 && d < min) {
      const k = ((min - d) / d) * 0.12, dx = (b.x - a.x) * k, dy = (b.y - a.y) * k;
      a.x -= dx; a.y -= dy; b.x += dx; b.y += dy;
    }
  }
}

function updateLoose(g, dt) {
  const p = g.player;
  for (const s of g.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
    if (s.friendly) {
      const b = g.bots.find(b => !b.dead && dist(b, s) < b.r + 4);
      if (b) { hurtBot(g, b, 3, Math.atan2(s.vy, s.vx), 'deflect'); s.t = 0; }
    } else if (dist(s, p) < 7) { hurtPlayer(g, s); s.t = 0; }
  }
  for (const w of g.wrecks) {
    w.t -= dt; w.x += w.vx * dt; w.y += w.vy * dt;
    for (const b of g.bots) {
      if (b.dead || w.hit.has(b) || dist(b, w) > b.r + 8) continue;
      w.hit.add(b);
      hurtBot(g, b, 1, Math.atan2(w.vy, w.vx), 'wreck');
      if (b.type !== 'boss') emit(g, 'bowl', { x: b.x, y: b.y });
      else w.t = 0;
    }
    if (w.t <= 0) emit(g, 'boom', { x: w.x, y: w.y });
  }
  for (const f of g.flowers) {
    f.t += dt;
    if (f.grow > 0) f.grow -= dt;
    if (f.state === 'dropped') {
      if (dist(f, p) < 13) rescue(g, f);
      else if (f.t > 10) {
        f.state = 'lost'; if (f.by) release(f.by);
        emit(g, 'lost', { x: f.x, y: f.y, wilt: true });
        if (!flowersLeft(g)) endGame(g, 'flowers');
      }
    } else if (f.state === 'return') {
      const k = Math.min(1, f.t / 0.45);
      f.x = f.sx + (f.hx - f.sx) * k;
      f.y = f.sy + (f.hy - f.sy) * k - Math.sin(k * Math.PI) * 26;
      if (k >= 1) Object.assign(f, { state: 'home', x: f.hx, y: f.hy, t: 0 });
    }
  }
  for (const d of g.drops) {
    d.t -= dt;
    if (!d.got && dist(d, p) < 14) takeDrop(g, d);
  }
  for (const k in g.power) g.power[k] = Math.max(0, g.power[k] - dt);
  if (g.power.bees <= 0) g.bees = [];
  for (const bee of g.bees) {
    bee.a += dt * 5; bee.sting -= dt;
    let prey = null, bd = 110;
    for (const b of g.bots) {
      const d = dist(b, p);
      if (!b.dead && d < bd && !BOTS[b.type].armor) { bd = d; prey = b; }
    }
    const tx = prey && bee.sting <= 0 ? prey.x : p.x + Math.cos(bee.a) * 18;
    const ty = prey && bee.sting <= 0 ? prey.y : p.y + Math.sin(bee.a) * 14 - 4;
    const d = Math.hypot(tx - bee.x, ty - bee.y) || 1, s = Math.min(d, 150 * dt);
    bee.x += ((tx - bee.x) / d) * s; bee.y += ((ty - bee.y) / d) * s;
    if (prey && bee.sting <= 0 && dist(bee, prey) < prey.r + 2) {
      bee.sting = 1.1;
      hurtBot(g, prey, 1, Math.atan2(prey.y - p.y, prey.x - p.x), 'bee');
    }
  }
  g.bots = g.bots.filter(b => !b.dead);
  g.shots = g.shots.filter(s => s.t > 0);
  g.wrecks = g.wrecks.filter(w => w.t > 0);
  g.drops = g.drops.filter(d => d.t > 0 && !d.got);
}

// input: { x, y, held, press }
export function step(g, input, dt) {
  if (g.over) { g.overT += dt; return; }
  g.t += dt;
  if (g.comboT > 0 && (g.comboT -= dt) <= 0) g.combo = 0;
  updatePlayer(g, input, dt);
  updateWhip(g, dt);
  updateBots(g, dt);
  updateLoose(g, dt);
  director(g, dt);
}
