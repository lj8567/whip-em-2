// WHIP EM - every pixel lives here as text. Outlines are added automatically.

const INK = '#1a1423';

const HERO = { h: '#a5642d', H: '#7a431c', y: '#ffd23f', s: '#f7b98b', S: '#d98f62', k: INK, m: '#5a3018', r: '#e8343b', R: '#b01f2e', b: '#3f7fe0', B: '#2a57ad', w: '#fff4dc', d: '#39406b', n: '#6b3a1a' };

const heroTop = [
  '.....hhhhh....',
  '....hhhhhhh...',
  '....hhhhhhh...',
  '....rrrryrr...',
  '.hhhhhhhhhhhhh',
  '..HHHHHHHHHHH.',
  '....Ssssss....',
  '....Ssskssk...',
  '....Ssssssss..',
  '....Smmmmmmm..',
];
const heroBack = [
  '.....hhhhh....',
  '....hhhhhhh...',
  '....hhhhhhh...',
  '....rrrrrrr...',
  '.hhhhhhhhhhhhh',
  '..HHHHHHHHHHH.',
  '....mmmmmmm...',
  '....mmmmmmm...',
  '....Smmmmms...',
  '....SSssssS...',
];
const heroBody = ['...rrrrrrrr...', '...Bbrrrbbb...', '..sBbbrbbbbs..', '..sBbbbbbbbs..', '....ddyydd....'];
const legs = [
  ['....dddddd....', '....dd..dd....', '....nnn.nnn...'],
  ['....dddddd....', '...ddd..ddd...', '...nnn...nn...'],
  ['....dddddd....', '.....dddd.....', '.....nnnn.....'],
];

const BOT = { g: '#c3ccd9', G: '#8490a8', D: '#59637d', k: '#232742', e: '#5cf2ff', l: '#ffd23f', o: '#59637d' };

export const SPRITES = {
  hero0: { px: [...heroTop, ...heroBody, ...legs[0]], pal: HERO },
  hero1: { px: [...heroTop, ...heroBody, ...legs[1]], pal: HERO },
  hero2: { px: [...heroTop, ...heroBody, ...legs[2]], pal: HERO },
  back0: { px: [...heroBack, ...heroBody, ...legs[0]], pal: HERO },
  back1: { px: [...heroBack, ...heroBody, ...legs[1]], pal: HERO },
  back2: { px: [...heroBack, ...heroBody, ...legs[2]], pal: HERO },

  picker0: { pal: BOT, px: [
    '......l.....', '......D.....', '..gggggggg..', '..gkkkkkkG..', '..gkekkekG..', '..gkkkkkkG..', '..ggggggGG..',
    '....DDDD....', 'oogggggggGoo', 'o..gglggG..o', 'o..gggggG..o', '...GG..GG...', '..ooo..ooo..'] },
  picker1: { pal: BOT, px: [
    '......l.....', '......D.....', '..gggggggg..', '..gkkkkkkG..', '..gkekkekG..', '..gkkkkkkG..', '..ggggggGG..',
    '....DDDD....', 'oogggggggGoo', 'o..gglggG..o', '...gggggG...', '...GG..ooo..', '..ooo.......'] },
  scooter0: { pal: { ...BOT, g: '#ffb13d', G: '#d97a1e' }, px: [
    '....l.......', '....D.......', '.ggggggg....', '.gkkkkkkk...', '.gkkekkek...', '.ggggggggo..', '..GGGGGG.o..',
    'gggggggggggg', 'GGGGGGGGGGGG', '.DkD....DkD.', '.kDk....kDk.', '.DkD....DkD.'] },
  scooter1: { pal: { ...BOT, g: '#ffb13d', G: '#d97a1e' }, px: [
    '....D.......', '....l.......', '.ggggggg....', '.gkkkkkkk...', '.gkkekkek...', '.ggggggggo..', '..GGGGGG.o..',
    'gggggggggggg', 'GGGGGGGGGGGG', '.kDk....kDk.', '.DkD....DkD.', '.kDk....kDk.'] },
  tin0: { pal: { ...BOT, g: '#7fd6c2', G: '#46a08f', D: '#2f6d66', e: '#fff27a' }, px: [
    '...gggggggg...', '..ggGGGGGGgg..', '..gkkkkkkkkG..', '..gkeekkeekG..', '..gkkkkkkkkG..', '.ggggggggggGG.',
    'gglgggggggGlGG', 'gggggggggggGGG', 'oogggGGGGggGoo', 'oogggGllGggGoo', 'oogggGGGGggGoo', '..gggggggGGG..', '..DDDD..DDDD..', '.ooooo..ooooo.'] },
  tin1: { pal: { ...BOT, g: '#7fd6c2', G: '#46a08f', D: '#2f6d66', e: '#fff27a' }, px: [
    '...gggggggg...', '..ggGGGGGGgg..', '..gkkkkkkkkG..', '..gkeekkeekG..', '..gkkkkkkkkG..', '.ggggggggggGG.',
    'gglgggggggGlGG', 'gggggggggggGGG', 'oogggGGGGggGoo', 'oogggGllGggGoo', '..gggGGGGggG..', '..gggggggGGG..', '..DDDD.ooooo..', '.ooooo........'] },
  zapper0: { pal: { ...BOT, g: '#f0474f', G: '#ab2338', D: '#701a35', e: '#ffe14d' }, px: [
    '.l........l.', '.gg......gg.', '..gggggggg..', '..gkkkkkkG..', '..geekkeeG..', '..gkeekekG..', '..ggggggGG..',
    'l.GwGwGwGG.l', 'gg.ggggGG.gg', 'g..gglgGG..g', '...ggggGG...', '...DD..DD...', '..DDD..DDD..'], extra: { w: '#fff' } },
  zapper1: { pal: { ...BOT, g: '#f0474f', G: '#ab2338', D: '#701a35', e: '#ffe14d' }, px: [
    '.l........l.', '.gg......gg.', '..gggggggg..', '..gkkkkkkG..', '..geekkeeG..', '..gkeekekG..', '..ggggggGG..',
    'l.GwGwGwGG.l', 'gg.ggggGG.gg', 'g..gglgGG..g', '...ggggGG...', '..DDD..DD...', '......DDD...'], extra: { w: '#fff' } },
  spitter0: { pal: { ...BOT, g: '#c265e8', G: '#8339ad', D: '#4f2470', e: '#ff5d73' }, px: [
    '...ggggg....', '..ggggggg...', '..gkkkkkGooo', '..gkeekkGooo', '..gkeekkGooo', '..gggggGG...', '...DDDDD....',
    '..gggggGG...', '.oggglgGGo..', '.ogggggGGo..', '...DD.DD....', '..DDD.DDD...'] },
  spitter1: { pal: { ...BOT, g: '#c265e8', G: '#8339ad', D: '#4f2470', e: '#ff5d73' }, px: [
    '............', '...ggggg....', '..ggggggg...', '..gkkkkkGooo', '..gkeekkGooo', '..gkeekkGooo', '..gggggGG...',
    '..gggggGG...', '.oggglgGGo..', '.ogggggGGo..', '...DD.DD....', '..DDD.DDD...'] },

  fire: { pal: { r: '#f0474f', o: '#ff9a2e', y: '#ffe14d' }, px: ['....r....', '...rr....', '...rrr.r.', '.r.rorrr.', '.rrroorr.', 'rrooooorr', 'rooyyyoor', 'rooyyyoor', '.rooyoor.', '..rrrrr..'] },
  long: { pal: { b: '#c77a3a', B: '#8a4b1f', y: '#ffd23f' }, px: ['...bbbbb.', '..b.....b', '.b..bbb.b', '.b.b..b.b', '.b.b.b..b', '.b..b..b.', '..b...b..', '...bbb...', '..BB.....', '.BB......'] },
  boots: { pal: { n: '#c77a3a', N: '#8a4b1f', y: '#ffd23f', w: '#fff' }, px: ['..nnnn...', '..nnNn...', '..nnNn...', 'w.nnNn...', '.wnnNn...', 'wwnnnnnn.', '..nnnnnnn', '..NNNNNNN', '..NN..y..'] },
  bees: { pal: { y: '#ffd23f', k: '#1a1423', w: '#dff6ff' }, px: ['...ww.ww.', '...wwwww.', '....www..', '.yykyykk.', 'yyykyykyk', 'yyykyykyy', '.yykyyky.'] },
  water: { pal: { b: '#4fa8ff', B: '#2668c4', w: '#dff6ff', g: '#7be04f' }, px: ['...BBB....', '..B...B...', 'b.bbbbbB..', 'bbbwbbbBB.', '.bbwbbbB.B', '..bbbbbB.B', '..bbbbbBB.', '..bbbbbB..', '..BBBBBB..'] },
  heart: { pal: { r: '#f0474f', w: '#ffd0d0', R: '#ab2338' }, px: ['.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'] },
  noheart: { pal: { r: '#4a3f58', w: '#4a3f58', R: '#3a3048' }, px: ['.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'] },
  bee: { pal: { y: '#ffd23f', k: '#1a1423', w: '#dff6ff' }, px: ['..ww.', 'ykyky', 'ykyky'] },
};

const STEM = { g: '#2f9e44', G: '#1f7a35' };
const FLOWERS = [
  { p: '#ff4f6d', P: '#c92a4b', c: '#ffe14d', px: ['..p.p.p..', '..ppppp..', '..ppPpp..', '..pPPPp..', '...ppp...'] },               // tulip
  { p: '#ffffff', P: '#d5dcf0', c: '#ffc928', px: ['...ppp...', '.pppPppp.', '.ppcccpp.', '.pPcccPp.', '.pppPppp.', '...ppp...'] }, // daisy
  { p: '#ffc928', P: '#f08c1a', c: '#7a431c', px: ['..p.p.p..', '.pppPppp.', '..pcccp..', 'ppPcccPpp', '..pcccp..', '.pppPppp.', '..p.p.p..'] }, // sunflower
  { p: '#b57bff', P: '#7d43d6', c: '#ffe14d', px: ['...pp....', '.pp.ppp..', '.ppPcPpp.', '..pcccpp.', '.pppPpp..', '..pp.pp..'] }, // violet
  { p: '#ff8ad1', P: '#d94aa0', c: '#fff2b0', px: ['...ppp...', '..pPPpp..', '.ppPcPpp.', '.pPccPPp.', '..ppPpp..', '...ppp...'] }, // rose
];
const stem = ['....g....', '.gg.g.gg.', '..ggggg..', '....G....'];
FLOWERS.forEach((f, i) => {
  SPRITES['flower' + i] = { px: [...f.px, ...stem], pal: { ...STEM, p: f.p, P: f.P, c: f.c } };
});
export const FLOWER_COLORS = FLOWERS.map(f => f.p);

// ---------------------------------------------------------------- baking

// Returns {w,h,data:RGBA}. DOM free so the icon script can share it.
export function rasterize(name, tint) {
  const s = SPRITES[name], pal = { ...s.pal, ...s.extra };
  const w = Math.max(...s.px.map(r => r.length)) + 2, h = s.px.length + 2;
  const data = new Uint8ClampedArray(w * h * 4);
  const solid = (x, y) => { const c = s.px[y - 1]?.[x - 1]; return c && c !== '.'; };
  const put = (x, y, hex) => {
    const n = parseInt(hex.slice(1), 16), i = (y * w + x) * 4, full = hex.length === 4;
    data[i] = full ? (n >> 8) * 17 : n >> 16;
    data[i + 1] = full ? ((n >> 4) & 15) * 17 : (n >> 8) & 255;
    data[i + 2] = full ? (n & 15) * 17 : n & 255;
    data[i + 3] = 255;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y)) put(x, y, tint || pal[s.px[y - 1][x - 1]] || '#ff00ff');
    else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) put(x, y, tint || INK);
  }
  return { w, h, data };
}

const cache = new Map();
export function sprite(name, tint = '') {
  const key = name + tint;
  let c = cache.get(key);
  if (!c) {
    const r = rasterize(name, tint);
    c = document.createElement('canvas');
    c.width = r.w; c.height = r.h;
    c.getContext('2d').putImageData(new ImageData(r.data, r.w, r.h), 0, 0);
    cache.set(key, c);
  }
  return c;
}

// ---------------------------------------------------------------- 5x7 font

const GLYPHS = {
  '!': '00005F0000', "'": '0000070000', '+': '08083E0808', ',': '0080703000', '-': '0808080808', '.': '0000606000', '/': '2010080402',
  0: '3E4141413E', 1: '00427F4000', 2: '7249494946', 3: '2141494D33', 4: '1814127F10', 5: '2745454539', 6: '3C4A494931', 7: '4121110907', 8: '3649494936', 9: '464949291E',
  ':': '0000140000', '<': '0008142241', '>': '4122140800', '?': '0201590906', '%': '2313086462', '*': '2A1C7F1C2A',
  A: '7C1211127C', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E41415173', H: '7F0808087F', I: '00417F4100',
  J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F021C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946',
  S: '2649494932', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0304780403', Z: '6159494D43',
  '^': '0402010204', '~': '1020402010',
};

export const textWidth = (str, scale = 1) => str.length * 6 * scale - scale;

const glyphCache = new Map();
function glyph(ch, color) {
  const key = ch + color;
  let c = glyphCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 5; c.height = 8;
    const x = c.getContext('2d'), hex = GLYPHS[ch];
    x.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const bits = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      for (let j = 0; j < 8; j++) if (bits & (1 << j)) x.fillRect(i, j, 1, 1);
    }
    glyphCache.set(key, c);
  }
  return c;
}

// align: 0 left, 0.5 centre, 1 right. Shadow keeps text readable over the farm.
export function text(ctx, str, x, y, color = '#fff', { scale = 1, align = 0, shadow = INK } = {}) {
  str = String(str).toUpperCase();
  x = Math.round(x - textWidth(str, scale) * align); y = Math.round(y);
  const pass = (dx, dy, col) => {
    for (let i = 0; i < str.length; i++) {
      if (GLYPHS[str[i]]) ctx.drawImage(glyph(str[i], col), x + i * 6 * scale + dx, y + dy, 5 * scale, 8 * scale);
    }
  };
  if (shadow) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) pass(dx * Math.ceil(scale / 2), dy * Math.ceil(scale / 2), shadow);
  pass(0, 0, color);
}

// ---------------------------------------------------------------- scenery

export function paintFarm(W, H, ox, oy, flowers) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  let s = 77;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), w, h); };

  // Mown stripes, like a well kept lawn
  for (let i = -1; i * 20 < W; i++) R(i % 2 ? '#6cc644' : '#62bb3d', i * 20 + (ox % 20), 0, 20, H);
  for (let i = 0; i < W * H / 170; i++) {
    const a = rnd() * W, b = rnd() * H;
    R('#4ea232', a, b, 1, 2); R('#4ea232', a + 2, b, 1, 2); R('#8bdc5c', a + 1, b - 1, 1, 2);
  }
  for (let i = 0; i < W / 9; i++) {
    const a = rnd() * W, b = 14 + rnd() * (H - 18), col = ['#fff', '#ffe14d', '#ffb3dc'][i % 3];
    R(col, a - 1, b, 3, 1); R(col, a, b - 1, 1, 3); R('#ffc928', a, b, 1, 1);
  }
  // Flower beds
  for (let i = 0; i < flowers.length; i += 4) {
    const cx = ox + flowers[i].hx + 10, cy = oy + flowers[i].hy + 12;
    R('#3f8a2b', cx - 24, cy - 17, 48, 39);
    R('#5a3018', cx - 22, cy - 19, 44, 39); R('#8f552b', cx - 21, cy - 18, 42, 36);
    for (let k = 0; k < 6; k++) { R('#a96a38', cx - 21, cy - 18 + k * 6, 42, 2); R('#74421f', cx - 21, cy - 14 + k * 6, 42, 1); }
    for (let k = 0; k < 14; k++) R('#c08650', cx - 20 + rnd() * 40, cy - 17 + rnd() * 34, 1, 1);
  }
  // Fence along the top
  R('#3f8a2b', 0, 12, W, 2);
  for (const y of [3, 8]) { R('#fff4dc', 0, y, W, 2); R('#c9a877', 0, y + 2, W, 1); }
  for (let i = 6; i < W; i += 18) { R(INK, i - 1, 0, 6, 14); R('#fff4dc', i, 0, 4, 13); R('#c9a877', i + 3, 0, 1, 13); }
  // Hay bales and bushes hug the bottom corners
  const bush = (a, b, r) => {
    for (const [col, k, dy] of [['#1f7a35', r + 1, 1], ['#2f9e44', r, 0], ['#56c25a', r - 4, -2]]) {
      for (let yy = -k; yy <= k; yy++) { const w = Math.round(Math.sqrt(k * k - yy * yy)); R(col, a - w, b + yy * 0.8 + dy, w * 2, 1); }
    }
    R('#ff4f6d', a - 4, b - 2, 2, 2); R('#ff4f6d', a + 3, b + 2, 2, 2);
  };
  bush(4, H - 6, 13); bush(20, H + 2, 10); bush(W - 4, H - 6, 13); bush(W - 20, H + 2, 10);
  return c;
}

export function drawBoss(ctx, x, y, b, time) {
  const flash = b.flash > 0, dizzy = b.state === 'dizzy', wind = b.state === 'windup';
  const R = (col, a, c, w, h) => { ctx.fillStyle = flash ? '#fff' : col; ctx.fillRect(a, c, w, h); };
  const shake = wind ? Math.round(Math.sin(time * 70)) : 0, bob = dizzy ? 0 : Math.round(Math.sin(b.anim * 2));
  ctx.save();
  ctx.translate(Math.round(x) + shake, Math.round(y));
  if (b.dir < 0) ctx.scale(-1, 1);
  const body = wind && Math.floor(time * 14) % 2 ? '#ffe14d' : '#e8343b';
  // tracks
  R(INK, -19, 8, 34, 11); R('#59637d', -18, 9, 32, 9); R('#232742', -16, 11, 28, 5);
  for (let i = 0; i < 6; i++) R('#8490a8', -17 + ((i * 6 + Math.floor(b.anim * 3)) % 32), 9, 2, 2);
  for (const k of [-13, -3, 7]) { R('#c3ccd9', k, 12, 4, 3); }
  ctx.translate(0, bob);
  // chimney and hull
  R(INK, -17, -25, 7, 14); R('#8490a8', -16, -24, 5, 12); R('#ffd23f', -16, -21, 5, 2);
  R(INK, -20, -14, 33, 23); R(body, -19, -13, 31, 21); R('#ab2338', -19, 3, 31, 5); R('#ff8080', -19, -13, 31, 2);
  // face
  R(INK, -7, -22, 20, 17); R('#c3ccd9', -6, -21, 18, 15); R('#232742', -4, -18, 15, 9);
  if (dizzy) { for (const e of [-2, 5]) { R('#ffe14d', e, -16, 1, 1); R('#ffe14d', e + 2, -16, 1, 1); R('#ffe14d', e + 1, -15, 1, 1); R('#ffe14d', e, -14, 1, 1); R('#ffe14d', e + 2, -14, 1, 1); } }
  else { R('#ff5d73', -2, -16, 4, 3); R('#ff5d73', 5, -16, 4, 3); R('#232742', -2, -17, 2, 2); R('#232742', 7, -17, 2, 2); }
  for (let i = 0; i < 4; i++) R('#fff', -2 + i * 3, -11, 2, 2);
  R('#ffd23f', -15, -6, 3, 3); R('#ffd23f', -15, -1, 3, 3);
  // spinning reaper
  R(INK, 12, -7, 11, 25); R('#8490a8', 13, -6, 9, 23);
  const sp = Math.floor(b.anim * 4 + time * (dizzy ? 0 : 10)) % 6;
  for (let i = -1; i < 4; i++) { const yy = i * 6 + sp; if (yy > -7 && yy < 16) { R('#ffd23f', 13, yy, 9, 2); R('#fff', 21, yy, 3, 2); } }
  ctx.restore();
}
