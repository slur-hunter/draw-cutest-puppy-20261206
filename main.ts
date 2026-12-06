// Draw the Cutest Puppy — procedural 1024x1024 PNG, stdlib only.
// One golden puppy sitting front-on, huge eyes, floppy ears, tongue out,
// red collar, small red ball. No text, no photo, no copied artwork.
// Deterministic: seeded RNG only; two runs write byte-identical PNGs.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 4);

// Seeded RNG (mulberry32) — deterministic, never Math.random / Date.now.
let s = 20261206 >>> 0;
function rnd(): number {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function rr(a: number, b: number): number { return a + (b - a) * rnd(); }

type RGBA = [number, number, number, number];
function blend(x: number, y: number, c: RGBA): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const a = c[3] / 255;
  if (a <= 0) return;
  if (a >= 1) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; return; }
  buf[i] = Math.round(c[0] * a + buf[i] * (1 - a));
  buf[i + 1] = Math.round(c[1] * a + buf[i + 1] * (1 - a));
  buf[i + 2] = Math.round(c[2] * a + buf[i + 2] * (1 - a));
  buf[i + 3] = 255;
}
function col(r: number, g: number, b: number, a = 255): RGBA { return [r, g, b, a]; }

// Filled ellipse, optionally rotated (angle in radians), with soft edge.
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGBA, angle = 0, soft = 0): void {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const R = Math.max(rx, ry) + soft + 2;
  const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R));
  const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      const d = u * u + v * v;
      if (d <= 1) {
        if (soft > 0 && d > 1 - soft) {
          const t = (1 - d) / soft;
          blend(x, y, [c[0], c[1], c[2], Math.round(c[3] * Math.max(0, Math.min(1, t)))]);
        } else blend(x, y, c);
      }
    }
  }
}
function circle(cx: number, cy: number, r: number, c: RGBA): void { ellipse(cx, cy, r, r, c); }

// Filled polygon (scanline).
function poly(pts: Array<[number, number]>, c: RGBA): void {
  let y0 = H, y1 = 0;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y + 0.5 && b[1] > y + 0.5) || (b[1] <= y + 0.5 && a[1] > y + 0.5)) {
        xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(W - 1, Math.floor(xs[k + 1])); x++) blend(x, y, c);
    }
  }
}
// Thick line (capsule) between two points.
function thickLine(x1: number, y1: number, x2: number, y2: number, w: number, c: RGBA): void {
  const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy;
  const r = w / 2;
  const x0 = Math.floor(Math.min(x1, x2) - r), x1b = Math.ceil(Math.max(x1, x2) + r);
  const y0 = Math.floor(Math.min(y1, y2) - r), y1b = Math.ceil(Math.max(y1, y2) + r);
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1b); y++) {
    for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1b); x++) {
      let t = len2 === 0 ? 0 : ((x + 0.5 - x1) * dx + (y + 0.5 - y1) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const px = x1 + t * dx, py = y1 + t * dy;
      const d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
      if (d <= r) blend(x, y, c);
    }
  }
}
function heart(cx: number, cy: number, size: number, c: RGBA): void {
  circle(cx - size * 0.32, cy - size * 0.18, size * 0.36, c);
  circle(cx + size * 0.32, cy - size * 0.18, size * 0.36, c);
  poly([[cx - size * 0.62, cy - size * 0.05], [cx + size * 0.62, cy - size * 0.05], [cx, cy + size * 0.72]], c);
}
function pawPrint(cx: number, cy: number, sc: number, c: RGBA): void {
  ellipse(cx, cy + 12 * sc, 16 * sc, 12 * sc, c);
  circle(cx - 16 * sc, cy - 4 * sc, 7 * sc, c);
  circle(cx - 5 * sc, cy - 12 * sc, 7 * sc, c);
  circle(cx + 6 * sc, cy - 12 * sc, 7 * sc, c);
  circle(cx + 17 * sc, cy - 4 * sc, 7 * sc, c);
}

// ---------- palette ----------
const GOLD = col(234, 176, 84);
const GOLD_D = col(198, 138, 62);
const GOLD_DD = col(166, 106, 46);
const CREAM = col(255, 246, 224);
const CREAM_D = col(250, 228, 188);
const BROWN = col(58, 36, 21);
const NOSE = col(43, 26, 18);
const PINK = col(255, 143, 163);
const PINK_D = col(244, 110, 138);
const RED = col(228, 87, 46);
const GOLD_TAG = col(255, 197, 61);

// ---------- background: warm cream gradient + soft sun glow ----------
for (let y = 0; y < H; y++) {
  const t = y / (H - 1);
  const r = Math.round(255 + (255 - 255) * t);
  const g = Math.round(246 - (246 - 214) * t);
  const b = Math.round(219 - (219 - 170) * t);
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255;
  }
}
// soft radial glow behind the puppy
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const d = Math.hypot(x - 512, y - 430) / 620;
  if (d < 1) {
    const a = Math.round(38 * (1 - d) * (1 - d));
    const i = (y * W + x) * 4;
    buf[i] = Math.min(255, buf[i] + a); buf[i + 1] = Math.min(255, buf[i + 1] + Math.round(a * 0.7)); buf[i + 2] = Math.min(255, buf[i + 2] + Math.round(a * 0.3));
  }
}
// faint decorative hearts + paw prints (low alpha, corners only)
heart(120, 130, 34, col(255, 170, 190, 70));
heart(905, 105, 28, col(255, 170, 190, 60));
heart(930, 300, 22, col(255, 190, 205, 55));
pawPrint(105, 330, 1.0, col(214, 164, 100, 55));
pawPrint(920, 480, 0.9, col(214, 164, 100, 50));
pawPrint(90, 640, 0.85, col(214, 164, 100, 45));

// ---------- ground rug + shadow ----------
ellipse(512, 895, 400, 105, col(247, 196, 128, 255));
ellipse(512, 895, 400, 105, col(0, 0, 0, 0)); // no-op keep order clear
ellipse(512, 888, 368, 88, col(255, 224, 168, 255));
ellipse(512, 905, 300, 62, col(120, 70, 30, 46));

// ---------- tail (right side, wagging up, tip clear of the body) ----------
ellipse(768, 752, 98, 50, GOLD, -0.7);

// ---------- body (sitting) ----------
ellipse(512, 782, 262, 195, GOLD);
ellipse(512, 812, 172, 148, CREAM); // chest / belly
// back shading
ellipse(660, 800, 110, 130, col(214, 158, 74, 120));
// front legs
ellipse(418, 838, 72, 112, GOLD);
ellipse(606, 838, 72, 112, GOLD);
// front paws (cream, big and low — the tiny paws)
ellipse(418, 922, 82, 52, CREAM);
ellipse(606, 922, 82, 52, CREAM);
// toe lines
for (const px of [418, 606]) {
  thickLine(px - 26, 905, px - 26, 940, 5, col(190, 140, 80, 200));
  thickLine(px + 26, 905, px + 26, 940, 5, col(190, 140, 80, 200));
}

// ---------- ears (behind head, long and floppy) ----------
ellipse(238, 452, 96, 192, GOLD_D, 0.38);
ellipse(786, 452, 96, 192, GOLD_D, -0.38);
ellipse(252, 470, 58, 138, GOLD_DD, 0.38);
ellipse(772, 470, 58, 138, GOLD_DD, -0.38);
// ear fur strokes
for (let k = 0; k < 26; k++) {
  const left = k % 2 === 0;
  const ex = left ? rr(190, 300) : rr(724, 834);
  const ey = rr(330, 580);
  thickLine(ex, ey, ex + rr(-8, 8), ey + rr(14, 30), 4, col(140, 88, 36, 90));
}

// ---------- head (huge, fills the frame) ----------
ellipse(512, 420, 302, 272, GOLD);
// forehead tuft: three small spikes on the top edge of the head
poly([[478, 162], [492, 128], [506, 162]], GOLD_D);
poly([[506, 158], [520, 122], [534, 158]], GOLD);
poly([[534, 162], [548, 130], [560, 164]], GOLD_D);

// ---------- collar (red, under the chin) ----------
ellipse(512, 648, 205, 62, RED);
ellipse(512, 632, 205, 52, col(240, 110, 70, 255));
circle(512, 712, 40, GOLD_TAG);
circle(512, 712, 40, col(0, 0, 0, 0));
heart(512, 714, 26, col(228, 87, 46, 255));

// ---------- muzzle + nose + mouth + tongue ----------
ellipse(512, 528, 182, 118, CREAM);
ellipse(512, 528, 182, 118, col(0, 0, 0, 0));
// nose
ellipse(512, 492, 72, 50, NOSE);
ellipse(492, 478, 22, 12, col(255, 255, 255, 200));
circle(478, 500, 8, col(20, 12, 8, 255));
circle(546, 500, 8, col(20, 12, 8, 255));
// smile
thickLine(512, 540, 512, 566, 6, BROWN);
thickLine(512, 566, 452, 596, 6, BROWN);
thickLine(512, 566, 572, 596, 6, BROWN);
// tongue hanging out, pink, centred under the smile
ellipse(512, 622, 56, 72, PINK);
ellipse(512, 600, 56, 48, PINK);
thickLine(512, 600, 512, 668, 5, PINK_D);
ellipse(512, 668, 48, 22, PINK);
// freckles on muzzle
for (const [fx, fy] of [[420, 540], [446, 562], [604, 540], [578, 562], [398, 566], [626, 566]] as Array<[number, number]>) {
  circle(fx, fy, 5, col(150, 100, 50, 160));
}

// ---------- eyes: HUGE, dark, glossy ----------
function eye(cx: number, cy: number): void {
  // white rim / lid highlight
  circle(cx, cy, 66, col(255, 255, 255, 255));
  circle(cx, cy, 60, col(74, 46, 24, 255)); // iris dark brown
  circle(cx, cy, 44, col(38, 22, 12, 255));
  circle(cx, cy, 30, col(12, 7, 4, 255)); // pupil
  circle(cx - 20, cy - 22, 18, col(255, 255, 255, 255)); // big highlight
  circle(cx + 16, cy + 14, 8, col(255, 255, 255, 220)); // small highlight
  // upper lid line (golden, gives a soft sleepy-cute look)
  thickLine(cx - 58, cy - 42, cx + 58, cy - 42, 7, col(214, 158, 74, 0)); // placeholder no-op alpha 0
  // eyelashes
  thickLine(cx - 52, cy - 46, cx - 70, cy - 66, 5, BROWN);
  thickLine(cx - 20, cy - 58, cx - 28, cy - 80, 5, BROWN);
  thickLine(cx + 52, cy - 46, cx + 70, cy - 66, 5, BROWN);
}
eye(392, 392);
eye(632, 392);
// eyebrows (cream, raised — surprised-cute), small and close to the eyes
ellipse(392, 318, 40, 11, CREAM, -0.12);
ellipse(632, 318, 40, 11, CREAM, 0.12);

// ---------- blush cheeks ----------
ellipse(322, 508, 56, 32, col(255, 158, 158, 150));
ellipse(702, 508, 56, 32, col(255, 158, 158, 150));

// ---------- fur texture: short seeded strokes on head + body edges ----------
for (let k = 0; k < 420; k++) {
  const ang = rr(0, Math.PI * 2);
  const rad = rr(0.86, 1.0);
  const x = 512 + Math.cos(ang) * 302 * rad;
  const y = 420 + Math.sin(ang) * 272 * rad;
  const light = rnd() > 0.5;
  thickLine(x, y, x + rr(-6, 6), y + rr(8, 18), 3, light ? col(247, 205, 130, 70) : col(190, 135, 60, 70));
}
for (let k = 0; k < 180; k++) {
  const ang = rr(0, Math.PI * 2);
  const rad = rr(0.88, 1.0);
  const x = 512 + Math.cos(ang) * 262 * rad;
  const y = 782 + Math.sin(ang) * 195 * rad;
  thickLine(x, y, x + rr(-6, 6), y + rr(8, 16), 3, col(247, 205, 130, 60));
}

// ---------- prop: small red ball, bottom right ----------
ellipse(838, 918, 96, 30, col(120, 70, 30, 40));
circle(838, 856, 68, RED);
circle(812, 828, 18, col(255, 255, 255, 230));
thickLine(788, 896, 888, 896, 5, col(180, 60, 30, 140));

// ---------- PNG encode (signature + IHDR + IDAT deflate + IEND) ----------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0; // filter: none
  Buffer.from(buf.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "entry.png");
fs.writeFileSync(outPath, png);
console.log(`wrote ${outPath} ${png.length} bytes`);
