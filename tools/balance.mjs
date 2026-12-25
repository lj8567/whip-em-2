// Plays the real game rules with a simple bot, to check run length and fairness.
// node tools/balance.mjs [runs]
import { createGame, step, BOTS, flowersLeft, whipRange } from '../js/sim.js';

const RUNS = Number(process.argv[2] || 60);

function play(skill, seed) {
  let s = seed * 7919 + 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = createGame({ rand });
  const input = { x: 0, y: 0, held: false, press: false };
  let think = 0, tap = 0;
  const seen = {};
  while (!g.over && g.t < 900) {
    think -= 1 / 60; tap -= 1 / 60;
    input.press = false;
    const p = g.player;
    if (think <= 0) {
      think = skill.react;
      let best = null, cost = 1e9;
      for (const b of g.bots) {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        const c = d - (b.flower ? 70 : 0) - (b.state === 'pluck' ? 40 : 0) - (BOTS[b.type].hurts && d < 60 ? 50 : 0);
        if (c < cost) { cost = c; best = b; }
      }
      const loose = g.flowers.find(f => f.state === 'dropped') || g.drops[0];
      let tx = 160, ty = 95;
      if (loose && Math.hypot(loose.x - p.x, loose.y - p.y) < 90) { tx = loose.x; ty = loose.y; }
      else if (best) {
        const d = Math.hypot(best.x - p.x, best.y - p.y), want = whipRange(g) * 0.85;
        const k = d > want ? 1 : -1;
        tx = p.x + (best.x - p.x) * k; ty = p.y + (best.y - p.y) * k;
        if (d < want + 6) { tx = p.x + (best.x - p.x) * 0.2; ty = p.y + (best.y - p.y) * 0.2; }
        if (BOTS[best.type].hurts && d < 34) { tx = p.x * 2 - best.x; ty = p.y * 2 - best.y; }
      }
      const d = Math.hypot(tx - p.x, ty - p.y);
      input.x = d > 3 ? (tx - p.x) / d : 0; input.y = d > 3 ? (ty - p.y) / d : 0;
      const near = g.bots.some(b => Math.hypot(b.x - p.x, b.y - p.y) - b.r < whipRange(g));
      if (near && tap <= 0) { input.press = true; tap = skill.tap; }
    }
    step(g, input, 1 / 60);
    for (const e of g.events) seen[e.type] = (seen[e.type] || 0) + 1;
    g.events.length = 0;
    if (![p.x, p.y, g.score].every(Number.isFinite)) throw new Error('NaN in sim');
  }
  return { t: g.t, score: g.score, why: g.over, bosses: seen.bossdead || 0, left: flowersLeft(g), seen };
}

for (const [name, skill] of Object.entries({
  idle: { react: 1e9, tap: 1 }, beginner: { react: 0.38, tap: 0.6 }, decent: { react: 0.2, tap: 0.38 }, sharp: { react: 0.08, tap: 0.27 },
})) {
  const rs = Array.from({ length: RUNS }, (_, i) => play(skill, i + 1)).sort((a, b) => a.t - b.t);
  const mid = rs[RUNS >> 1];
  const deaths = rs.reduce((o, r) => ((o[r.why] = (o[r.why] || 0) + 1), o), {});
  console.log(name.padEnd(9), `time ${rs[RUNS * 0.1 | 0].t.toFixed(0)}/${mid.t.toFixed(0)}/${rs[RUNS * 0.9 | 0].t.toFixed(0)}s`,
    `score ${mid.score}`, `bosses ${(rs.reduce((a, r) => a + r.bosses, 0) / RUNS).toFixed(1)}`, deaths);
  if (name === 'sharp') console.log(mid.seen);
}
