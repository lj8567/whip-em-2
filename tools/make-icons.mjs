// Draws the home screen icons from the game's own sprites. node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { rasterize } from '../js/art.js';

const N = 32, art = new Uint8Array(N * N * 3);
const px = (x, y, r, g, b) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) art.set([r, g, b], (y * N + x) * 3); };
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const ray = Math.floor(((Math.atan2(y - 15, x - 15) + Math.PI) / Math.PI) * 8) % 2;
  if (y > 25) px(x, y, ...(x % 16 < 3 ? [122, 70, 32] : x % 8 < 4 ? [108, 198, 68] : [86, 172, 54])); else px(x, y, ...(ray ? [255, 177, 61] : [255, 154, 46]));
}
const arc = []; // the whip, curling overhead
for (let i = 0; i <= 90; i++) { const a = 0.35 - (i / 90) * 3.5; arc.push([15 + Math.cos(a) * (12 - i / 45), 15 + Math.sin(a) * 11]); }
for (const [x, y] of arc) for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [0, 2], [1, -1], [1, 2]]) px(x + dx, y + dy, 26, 20, 35);
for (const [x, y] of arc) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(x + dx, y + dy, 122, 50, 20);
const put = (name, ox, oy) => {
  const s = rasterize(name);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i + 3]) px(ox + x, oy + y, s.data[i], s.data[i + 1], s.data[i + 2]); }
};
put('hero0', 8, 9);
put('crop0', 0, 18);
put('crop2', 20, 18);

const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
for (const size of [180, 192, 512]) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (Math.floor(y * N / size) * N + Math.floor(x * N / size)) * 3;
    raw.set(art.subarray(i, i + 3), y * (size * 3 + 1) + 1 + x * 3);
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2;
  writeFileSync(new URL(`../icons/icon-${size}.png`, import.meta.url), Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
