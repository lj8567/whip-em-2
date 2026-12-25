// WHIP EM - every pixel lives here as text. Outlines are added automatically.

const INK = '#1a1423';

// The planter: straw hat, white suit, white handlebar mustache.
const HERO = { h: '#e8c568', H: '#b58a38', y: '#ffd23f', s: '#f7b98b', S: '#d98f62', k: INK, m: '#efe7d8', r: '#e8343b', R: '#b01f2e', w: '#fff4dc', W: '#d9c3a0', b: '#3f7fe0', B: '#2a57ad', d: '#39406b', n: '#4a2a14' };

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
const heroBody = ['...wwwwwwww...', '...wwrrrrww...', '..swwwrrwwws..', '..swwwWWwwws..', '....wwwwww....'];
const legs = [
  ['....dddddd....', '....dd..dd....', '....nnn.nnn...'],
  ['....dddddd....', '...ddd..ddd...', '...nnn...nn...'],
  ['....dddddd....', '.....dddd.....', '.....nnnn.....'],
];

// Tar-black skin, huge whites, big red lips, denim overalls.
const SLAVE = { s: '#35284a', S: '#594676', w: '#ffffff', k: INK, r: '#f0474f', R: '#b01f2e', o: '#3f7fe0', O: '#2a57ad', g: '#c77a3a', G: '#8a4b1f', h: '#cfc7b8', l: '#ffd23f' };

export const SPRITES = {
  hero0: { px: [...heroTop, ...heroBody, ...legs[0]], pal: HERO },
  hero1: { px: [...heroTop, ...heroBody, ...legs[1]], pal: HERO },
  hero2: { px: [...heroTop, ...heroBody, ...legs[2]], pal: HERO },
  back0: { px: [...heroBack, ...heroBody, ...legs[0]], pal: HERO },
  back1: { px: [...heroBack, ...heroBody, ...legs[1]], pal: HERO },
  back2: { px: [...heroBack, ...heroBody, ...legs[2]], pal: HERO },

  // Cotton-sack pickaninny: the common field thief.
  picker0: { pal: SLAVE, px: [
    '...ssssss...', '..ssssssss..', '..sswwssww..', '..sswksswk..', '..ssssssss..', '..srrrrrrs..', '..srwwwwrs..',
    '....SSSS....', 'ssooooooooss', 's...ooOo...s', '....oooo....', '...oo..oo...', '..sss..sss..'] },
  picker1: { pal: SLAVE, px: [
    '...ssssss...', '..ssssssss..', '..sswwssww..', '..sswksswk..', '..ssssssss..', '..srrrrrrs..', '..srwwwwrs..',
    '....SSSS....', 'ssooooooooss', 's...ooOo...s', '....oooo....', '...oo...oo..', '..sss...sss.'] },
  // Boy riding a razorback hog: the fast thief.
  scooter0: { pal: { ...SLAVE, p: '#e79a9a', P: '#b86e6e', B: '#5a3a1c' }, px: [
    '....ssss....', '...ssssss...', '..sswwssww..', '..sswksswk..', '..srrrrrrs..', '..srwwwwrs..',
    '.BBBBBBBBp..', 'spppppppppps', 'pppppppppppP', '.pp.pp.pp.pp', '.pp.pp.pp.pp', '.kk.kk.kk.kk'] },
  scooter1: { pal: { ...SLAVE, p: '#e79a9a', P: '#b86e6e', B: '#5a3a1c' }, px: [
    '....ssss....', '...ssssss...', '..sswwssww..', '..sswksswk..', '..srrrrrrs..', '..srwwwwrs..',
    '.BBBBBBBBp..', 'spppppppppps', 'pppppppppppP', 'pp..pp.pp.pp', 'pp..pp.pp.pp', 'kk..kk.kk.kk'] },
  // Uncle Tom hiding in a galvanized wash tub: armored thief.
  tin0: { pal: { ...SLAVE, g: '#c3ccd9', G: '#8490a8', D: '#59637d' }, px: [
    '...ssssssss...', '..ssssssssss..', '..sswwsswwss..', '..sswksswkss..', '..ssssssssss..', '..srrrrrrrrs..', '..srwwwwwwrs..',
    '...hhsSSshh...', '.gggggggggggg.', 'ogGGGGllGGGGgo', 'oogggGGGGggGoo', '..gggggggGGG..', '..oooo..oooo..', '.sssss..sssss.'] },
  tin1: { pal: { ...SLAVE, g: '#c3ccd9', G: '#8490a8', D: '#59637d' }, px: [
    '...ssssssss...', '..ssssssssss..', '..sswwsswwss..', '..sswksswkss..', '..ssssssssss..', '..srrrrrrrrs..', '..srwwwwwwrs..',
    '...hhsSSshh...', '.gggggggggggg.', 'ogGGGGllGGGGgo', 'oogggGGGGggGoo', '..gggggggGGG..', '..oooo.oooo...', '.sssss..ssss..'] },
  // Charging buck: lunges at the planter.
  zapper0: { pal: SLAVE, px: [
    '...rrrrr...', '..rrrrrrr..', '..sssssss..', '..swwssww..', '..swksswk..', '..sssssss..', '..srrrrrs..', '..srwwwwr..',
    '.sssooosss.', '.ss.oOo.ss.', '...ooooo...', '...oo.oo...', '..sss.sss..'] },
  zapper1: { pal: SLAVE, px: [
    '...rrrrr...', '..rrrrrrr..', '..sssssss..', '..swwssww..', '..swksswk..', '..sssssss..', '..srrrrrs..', '..srwwwwr..',
    '.sssooosss.', 'ss..oOo..ss', '...ooooo...', '..oo...oo..', '.sss...sss.'] },
  // Watermelon-seed spitter.
  spitter0: { pal: SLAVE, px: [
    '...ssssss...', '..ssssssss..', '..sswwssww..', '..sswksswk..', '..ssssssss..', '..srrrrrrrrs', '..srwwwwwwrs',
    '....SSSS....', 'ssooooooooss', 's..oOrrOo..s', '...oo..oo...', '..sss..sss..'] },
  spitter1: { pal: SLAVE, px: [
    '............', '...ssssss...', '..ssssssss..', '..sswwssww..', '..sswksswk..', '..ssssssss..', '..srrrrrrrrs',
    '..srwwwwwwrs', '....SSSS....', 'ssooooooooss', 's..oOrrOo..s', '...oo..oo...'] },

  fire: { pal: { r: '#f0474f', o: '#ff9a2e', y: '#ffe14d' }, px: ['....r....', '...rr....', '...rrr.r.', '.r.rorrr.', '.rrroorr.', 'rrooooorr', 'rooyyyoor', 'rooyyyoor', '.rooyoor.', '..rrrrr..'] },
  long: { pal: { b: '#8a4b1f', B: '#5a3018', y: '#ffd23f' }, px: ['...bbbbb.', '..b.....b', '.b..bbb.b', '.b.b..b.b', '.b.b.b..b', '.b..b..b.', '..b...b..', '...bbb...', '..BB.....', '.BB......'] },
  spurs: { pal: { n: '#8a4b1f', N: '#c77a3a', y: '#ffd23f', Y: '#e09a1e', k: INK }, px: ['..nnnnn..', '.nn...nn.', '.nn...nn.', '..nnnnn..', '....y....', '..yyyyy..', '.yyYyYyy.', '..yyyyy..', '....y....'] },
  hounds: { pal: { n: '#7a431c', y: '#c77a3a', w: '#fff', k: INK, r: '#f0474f' }, px: ['nn.....nn', 'nnn...nnn', '.nnnnnnn.', '.nww.nww.', '.nwk.nkw.', '.nyyyyyn.', '..nykyn..', '...nrn...'] },
  rain: { pal: { w: '#f0f4ff', g: '#b8c4dc', b: '#4fa8ff' }, px: ['...www...', '..wwwww..', '.wwwwwww.', '.wwwwwww.', '..ggggg..', '..b.b.b..', '.b.b.b...', '..b.b.b..', '.b.b.b...'] },
  jug: { pal: { c: '#5a3018', w: '#f4efe0', W: '#c9c2ae', x: '#8a5a2e' }, px: ['..cccc...', '.cwwwwc..', '.wwwwww..', 'wwwwwwww.', 'wwxxxwww.', 'wwxxxwww.', 'wwxxxwww.', '.wwwwww..', '..wwww...'] },
  heart: { pal: { r: '#f0474f', w: '#ffd0d0', R: '#ab2338' }, px: ['.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'] },
  noheart: { pal: { r: '#4a3f58', w: '#4a3f58', R: '#3a3048' }, px: ['.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'] },
  hound: { pal: { n: '#7a431c', w: '#fff', k: INK, r: '#f0474f' }, px: ['.nn.nn.', 'nnnnnnn', 'nnwnnnr', '.n.n.n.', '.k.k.k.'] },
};

// Cotton, tobacco, corn, watermelon, sweet potato. The stem is shared by all five.
const STEM = { g: '#2f9e44', G: '#1f7a35' };
const CROPS = [
  { p: '#fffaf0', P: '#d0c8b4', c: '#8a5a2e', px: ['..p.ppp..', '.ppppppp.', 'ppPpppPpp', '.ppPcPpp.', '..pPcPp..'] }, // cotton
  { p: '#8fce4a', P: '#5fa32e', c: '#c9e86a', px: ['..p.ppp..', '.ppPppPp.', 'ppcPppcPp', '.pPppPpP.', '..ppPpp..'] }, // tobacco
  { p: '#ffd23f', P: '#e09a1e', c: '#fff2b0', px: ['...ppp...', '..gpcpg..', '.gpccppg.', '.gpppppg.', '..gpppg..', '...ggg...'] }, // corn
  { p: '#2f9e44', P: '#7ed957', c: '#1f7a35', px: ['...ppp...', '.ppPppPp.', 'ppPpppPpp', 'pPpppppPp', '.ppPppPp.', '..ppPpp..'] }, // watermelon
  { p: '#b5543a', P: '#7a2f22', c: '#e08a5a', px: ['..g.g.g..', '...ggg...', '.pppppp..', 'pppPpppp.', '.pppppp..'] }, // sweet potato
];
const stem = ['....g....', '.gg.g.gg.', '..ggggg..', '....G....'];
CROPS.forEach((f, i) => {
  SPRITES['crop' + i] = { px: [...f.px, ...stem], pal: { ...STEM, p: f.p, P: f.P, c: f.c } };
});
export const CROP_COLORS = CROPS.map(f => f.p);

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

export function paintFarm(W, H, ox, oy, crops) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  let s = 77;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), w, h); };

  // Rows of the cotton field: green rows parted by tilled furrows.
  for (let i = -1; i * 20 < W; i++) R(i % 2 ? '#6cc644' : '#62bb3d', i * 20 + (ox % 20), 0, 20, H);
  for (let i = -1; i * 20 < W; i++) {
    const fx = i * 20 + (ox % 20) + 9;
    R('#7a4620', fx, 0, 3, H); R('#a9723f', fx + 1, 0, 1, H);
    for (let y = 2; y < H; y += 7) R('#5a3018', fx, y + (i & 1) * 3, 3, 1);
  }
  // Cotton tufts and grass in the rows.
  for (let i = 0; i < W * H / 170; i++) {
    const a = rnd() * W, b = rnd() * H;
    R('#4ea232', a, b, 1, 2); R('#4ea232', a + 2, b, 1, 2); R('#8bdc5c', a + 1, b - 1, 1, 2);
  }
  for (let i = 0; i < W / 12; i++) {
    const a = rnd() * W, b = 14 + rnd() * (H - 18);
    R('#8a5a2e', a - 1, b, 1, 3); R('#8a5a2e', a + 1, b, 1, 3);
    R('#fffaf0', a - 2, b - 2, 2, 2); R('#fffaf0', a + 1, b - 2, 2, 2); R('#fffaf0', a, b - 3, 2, 3); R('#d0c8b4', a, b - 1, 2, 2);
  }
  // Crop beds
  for (let i = 0; i < crops.length; i += 4) {
    const cx = ox + crops[i].hx + 10, cy = oy + crops[i].hy + 12;
    R('#3f8a2b', cx - 24, cy - 17, 48, 39);
    R('#5a3018', cx - 22, cy - 19, 44, 39); R('#8f552b', cx - 21, cy - 18, 42, 36);
    for (let k = 0; k < 6; k++) { R('#a96a38', cx - 21, cy - 18 + k * 6, 42, 2); R('#74421f', cx - 21, cy - 14 + k * 6, 42, 1); }
    for (let k = 0; k < 14; k++) R('#c08650', cx - 20 + rnd() * 40, cy - 17 + rnd() * 34, 1, 1);
  }
  // Picket fence along the top
  R('#3f8a2b', 0, 12, W, 2);
  for (const y of [3, 8]) { R('#fff4dc', 0, y, W, 2); R('#c9a877', 0, y + 2, W, 1); }
  for (let i = 6; i < W; i += 18) { R(INK, i - 1, 0, 6, 14); R('#fff4dc', i, 0, 4, 13); R('#c9a877', i + 3, 0, 1, 13); }
  // Cotton bushes hug the bottom corners
  const bush = (a, b, r) => {
    for (const [col, k, dy] of [['#1f7a35', r + 1, 1], ['#2f9e44', r, 0], ['#56c25a', r - 4, -2]]) {
      for (let yy = -k; yy <= k; yy++) { const w = Math.round(Math.sqrt(k * k - yy * yy)); R(col, a - w, b + yy * 0.8 + dy, w * 2, 1); }
    }
    for (const [dx, dy] of [[-5, -3], [3, 1], [-1, 4], [5, -4]]) { R('#fffaf0', a + dx, b + dy, 3, 3); R('#d0c8b4', a + dx, b + dy + 2, 3, 1); }
  };
  bush(4, H - 6, 13); bush(20, H + 2, 10); bush(W - 4, H - 6, 13); bush(W - 20, H + 2, 10);
  return c;
}

// Big Mammy: giant, bandana-wearing caricature with a cotton basket instead of the reaper.
export function drawBoss(ctx, x, y, b, time) {
  const flash = b.flash > 0, dizzy = b.state === 'dizzy', wind = b.state === 'windup';
  const R = (col, a, c, w, h) => { ctx.fillStyle = flash ? '#fff' : col; ctx.fillRect(a, c, w, h); };
  const shake = wind ? Math.round(Math.sin(time * 70)) : 0, bob = dizzy ? 0 : Math.round(Math.sin(b.anim * 2));
  const blink = wind && Math.floor(time * 14) % 2;
  ctx.save();
  ctx.translate(Math.round(x) + shake, Math.round(y));
  if (b.dir < 0) ctx.scale(-1, 1);

  // boots under the hem
  R(INK, -13, 13, 11, 6); R('#6b3a1a', -12, 14, 9, 4);
  R(INK, 2, 13, 11, 6); R('#6b3a1a', 3, 14, 9, 4);
  ctx.translate(0, bob);

  // bell skirt
  const dress = blink ? '#ffe14d' : '#e8343b', dshade = blink ? '#d9a21e' : '#ab2338';
  for (let yy = -9; yy <= 14; yy++) {
    const k = (yy + 9) / 23, hw = 10 + Math.floor(k * 11);
    R(INK, -hw - 1, yy, hw * 2 + 2, 1);
    R(dress, -hw, yy, hw * 2, 1);
    if (yy >= 11) R(dshade, -hw, yy, hw * 2, 1);
  }
  // apron, polka dots and a bow
  for (let yy = -8; yy <= 12; yy++) {
    const k = (yy + 8) / 20, hw = 4 + Math.floor(k * 4);
    R(INK, -hw - 1, yy, hw * 2 + 2, 1);
    R('#fff4dc', -hw, yy, hw * 2, 1);
    if (yy > 2) R('#d9c3a0', -hw, yy, 2, 1);
  }
  for (const [dx, dy] of [[-13, -4], [11, -1], [-16, 5], [14, 7], [-9, 9], [10, 10]]) R('#fff4dc', dx, dy, 2, 2);
  R(dshade, -12, -10, 24, 2);
  // bodice
  R(INK, -10, -16, 20, 8); R(dress, -9, -15, 18, 6); R('#fff4dc', -3, -15, 6, 6); R(dshade, -9, -10, 18, 1);
  // left arm, fist on hip
  R(INK, -15, -15, 6, 4); R(dress, -14, -14, 5, 2); R(INK, -16, -12, 5, 6); R('#35284a', -15, -11, 3, 4);
  R(INK, -12, -8, 5, 3); R('#35284a', -11, -7, 4, 2);
  // right arm holding the basket
  R(INK, 9, -14, 8, 4); R(dress, 10, -13, 6, 2); R(INK, 14, -11, 4, 5); R('#35284a', 15, -10, 2, 3);

  // head: big round tar-black caricature face
  for (let yy = -32; yy <= -16; yy++) {
    const dy = yy + 24, hw = Math.round(Math.sqrt(Math.max(0, 8.6 * 8.6 - dy * dy)));
    R(INK, -hw - 1, yy, hw * 2 + 2, 1);
    R('#35284a', -hw, yy, hw * 2, 1);
    if (dy > 1) R('#594676', -hw, yy, 3, 1);
  }
  // yellow polka-dot headwrap
  for (const [hx, hy, w, h] of [[-8, -34, 16, 3], [-9, -31, 18, 4], [-8, -27, 16, 2]]) { R(INK, hx - 1, hy - 1, w + 2, h + 2); R('#ffd23f', hx, hy, w, h); }
  for (const [dx, dy] of [[-6, -33], [0, -34], [6, -32], [-5, -29], [3, -29], [-1, -27]]) R('#e8343b', dx, dy, 2, 2);
  R(INK, -2, -37, 5, 4); R('#ffd23f', -1, -36, 3, 3); R('#e8343b', 0, -36, 1, 2);
  // eyes
  if (dizzy) {
    for (const ex of [-6, 2]) { R('#fff', ex, -25, 4, 4); R(INK, ex + 1, -24, 1, 1); R(INK, ex + 2, -23, 1, 1); R(INK, ex + 1, -22, 1, 1); R(INK, ex + 2, -23, 1, 1); }
  } else {
    for (const ex of [-6, 2]) { R(INK, ex - 1, -26, 6, 6); R('#fff', ex, -25, 4, 4); R(INK, ex + 2, -24, 2, 2); }
  }
  R(INK, -7, -28, 5, 2); R(INK, 2, -28, 5, 2);
  // big red-lipped grin
  R(INK, -8, -21, 16, 6); R('#f0474f', -7, -20, 14, 4); R('#fff', -5, -20, 10, 2);
  for (const gx of [-2, 1]) R('#f0474f', gx, -20, 1, 2);
  // hoop earrings
  R(INK, -11, -22, 4, 5); R('#ffd23f', -10, -21, 2, 3); R(INK, 8, -22, 4, 5); R('#ffd23f', 9, -21, 2, 3);

  // spinning cotton basket (the scoop)
  R(INK, 12, -8, 14, 24); R('#c77a3a', 13, -7, 12, 22);
  R(INK, 14, -12, 10, 5); R('#c77a3a', 15, -11, 8, 3);
  const sp = Math.floor(b.anim * 4 + time * (dizzy ? 0 : 10)) % 5;
  for (let i = -1; i < 5; i++) { const yy = i * 5 + sp; if (yy > -7 && yy < 15) { R('#8a4b1f', 13, yy, 12, 2); R('#e8c568', 13, yy, 3, 1); } }
  const puff = dizzy ? 0 : Math.round(Math.sin(b.anim * 3 + time * 8));
  R('#fffaf0', 15, -13 + puff, 3, 3); R('#fffaf0', 19, -14 - puff, 3, 3); R('#d0c8b4', 17, -11, 5, 2);
  ctx.restore();
}
