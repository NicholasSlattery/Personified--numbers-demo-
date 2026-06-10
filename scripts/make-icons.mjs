// Generates all app icons: a glowing seven-segment "7" on deep-space navy.
// Pure Node (zlib PNG encoder), no dependencies. Run: node scripts/make-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');

// ---------------------------------------------------------------------------
// PNG encoding
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePNG(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    rgba.copy(raw, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------
const lerp = (a, b, t) => a + (b - a) * t;
const mixRGB = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Distance from point to a line segment (capsule body).
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = clamp01(((px - ax) * dx + (py - ay) * dy) / len2);
  const cx = ax + dx * t, cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

// Seven-segment "7": top bar, top-right and bottom-right verticals (with a
// slight italic lean for momentum). Coordinates relative to a unit box.
function sevenSegments(cx, cy, digitH) {
  const w = digitH * 0.58;
  const lean = digitH * 0.07;
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const y0 = cy - digitH / 2, y1 = cy + digitH / 2;
  const ym = cy;
  return [
    { ax: x0 + lean, ay: y0, bx: x1 + lean, by: y0 }, // A: top
    { ax: x1 + lean, ay: y0, bx: x1 + lean * 0.2, by: ym }, // B: upper right
    { ax: x1 + lean * 0.2, ay: ym, bx: x1 - lean * 0.6, by: y1 }, // C: lower right
  ];
}

const NAVY_TOP = [13, 19, 43];
const NAVY_BOTTOM = [4, 6, 15];
const CYAN = [62, 230, 255];
const INDIGO = [108, 123, 255];
const CORE = [236, 251, 255];

/**
 * Render the mark into an RGBA buffer.
 * opts: { background: bool, glyphScale, monochrome: bool }
 */
function renderMark(size, { background = true, glyphScale = 0.56, monochrome = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const digitH = size * glyphScale;
  const segs = sevenSegments(size * 0.5, size * 0.52, digitH);
  const thick = digitH * 0.13;
  const r = thick / 2;
  const glowR = digitH * 0.42;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let cr = 0, cg = 0, cb = 0, ca = 0;

      if (background) {
        // Vertical navy gradient.
        const t = y / size;
        [cr, cg, cb] = mixRGB(NAVY_TOP, NAVY_BOTTOM, t);
        // Ambient radial glows: indigo upper-left, cyan lower-right.
        const g1 = Math.exp(-(((x - size * 0.32) ** 2 + (y - size * 0.26) ** 2) / (size * 0.42) ** 2));
        const g2 = Math.exp(-(((x - size * 0.74) ** 2 + (y - size * 0.8) ** 2) / (size * 0.46) ** 2));
        cr += INDIGO[0] * g1 * 0.16 + CYAN[0] * g2 * 0.08;
        cg += INDIGO[1] * g1 * 0.16 + CYAN[1] * g2 * 0.08;
        cb += INDIGO[2] * g1 * 0.16 + CYAN[2] * g2 * 0.08;
        // Vignette.
        const v = Math.hypot(x - size / 2, y - size / 2) / (size * 0.72);
        const dark = 1 - 0.32 * clamp01(v - 0.45) * 2;
        cr *= dark; cg *= dark; cb *= dark;
        ca = 255;
      }

      // Distance to nearest segment.
      let d = Infinity;
      for (const s of segs) d = Math.min(d, segDist(x + 0.5, y + 0.5, s.ax, s.ay, s.bx, s.by));

      // Outer glow (skipped for monochrome masks).
      if (!monochrome && d > r && d < r + glowR) {
        const g = Math.exp(-(((d - r) / (glowR * 0.36)) ** 1.4)) * 0.55;
        const tone = mixRGB(CYAN, INDIGO, clamp01((y - size * 0.3) / (size * 0.45)));
        cr = cr + (tone[0] - cr) * g;
        cg = cg + (tone[1] - cg) * g;
        cb = cb + (tone[2] - cb) * g;
        ca = Math.max(ca, Math.round(g * 255));
      }

      // Glyph body with anti-aliased edge.
      if (d < r + 1.5) {
        const edge = clamp01(r + 0.75 - d) * clamp01((r + 1.5 - d) / 1.5);
        const a = clamp01(edge);
        let tone;
        if (monochrome) {
          tone = [255, 255, 255];
        } else {
          // Cyan -> indigo along y, hot core in the middle of the stroke.
          tone = mixRGB(CYAN, INDIGO, clamp01((y - size * 0.32) / (size * 0.42)));
          const core = clamp01(1 - d / (r * 0.66));
          tone = mixRGB(tone, CORE, core * 0.85);
        }
        cr = cr + (tone[0] - cr) * a;
        cg = cg + (tone[1] - cg) * a;
        cb = cb + (tone[2] - cb) * a;
        ca = Math.max(ca, Math.round(a * 255));
      }

      const i = (y * size + x) * 4;
      rgba[i] = Math.round(clamp01(cr / 255) * 255);
      rgba[i + 1] = Math.round(clamp01(cg / 255) * 255);
      rgba[i + 2] = Math.round(clamp01(cb / 255) * 255);
      rgba[i + 3] = background ? 255 : ca;
    }
  }
  return rgba;
}

function renderBackground(size) {
  return renderMark(size, { background: true, glyphScale: 0 });
}

function write(name, size, opts) {
  const rgba = opts === 'bg' ? renderBackground(size) : renderMark(size, opts);
  fs.writeFileSync(path.join(OUT, name), encodePNG(size, size, rgba));
  console.log(`wrote ${name} (${size}x${size})`);
}

write('icon.png', 1024, { background: true, glyphScale: 0.56 });
write('splash-icon.png', 512, { background: false, glyphScale: 0.6 });
write('favicon.png', 64, { background: true, glyphScale: 0.6 });
write('android-icon-background.png', 512, 'bg');
write('android-icon-foreground.png', 512, { background: false, glyphScale: 0.38 });
write('android-icon-monochrome.png', 432, { background: false, glyphScale: 0.38, monochrome: true });
