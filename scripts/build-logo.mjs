// Rebuilds every logo asset from public/logo.webp. Run: npm run logo
// - public/brand/logo-color.png        full logo, transparent, original colours (light backgrounds)
// - public/brand/logo-light.png  full logo, transparent, light text (dark backgrounds)
// - public/brand/logo-full.png       full logo on white (social share image)
// - public/brand/logo-mark.png       round emblem with a transparent background
// (Favicons are your own files in /public: favicon.ico, favicon-16x16.png, ... This script leaves them alone.)
// Assumes the layout of the current logo: a round emblem on the left, text on the right,
// on a white background. Uses sharp, which ships with Next.js.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "public/logo.webp";
mkdirSync("public/brand", { recursive: true });

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;
const ink = (x, y, limit) => {
  const i = (y * W + x) * C;
  return data[i] < limit || data[i + 1] < limit || data[i + 2] < limit;
};
const bounds = (x0, x1, limit) => {
  let minX = W,
    maxX = 0,
    minY = H,
    maxY = 0;
  for (let y = 0; y < H; y++)
    for (let x = x0; x < x1; x++)
      if (ink(x, y, limit)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  return { minX, maxX, minY, maxY };
};

/* ── Emblem: the left ~47% of the image ───────────────────────────── */
const e = bounds(0, Math.round(W * 0.47), 235);
const cx = (e.minX + e.maxX) / 2;
const cy = (e.minY + e.maxY) / 2;
const radius = Math.min(e.maxX - e.minX, e.maxY - e.minY) / 2;
const r = radius - 4; // just inside the rim, no white halo
const side = Math.round(r * 2);
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><circle cx="${side / 2}" cy="${side / 2}" r="${side / 2}" fill="#fff"/></svg>`,
);
const disc = await sharp(SRC)
  .extract({ left: Math.round(cx - r), top: Math.round(cy - r), width: side, height: side })
  .ensureAlpha()
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

await sharp(disc).resize(512, 512).png({ compressionLevel: 9 }).toFile("public/brand/logo-mark.png");

/* ── Full logo with the white background removed ──────────────────── */
// Text rows on the right (e.g. NEH SEWA / नेह सेवा / ornament / tagline).
const textX = e.maxX + 20;
const bands = [];
{
  let start = -1;
  for (let y = 0; y < H; y++) {
    let n = 0;
    for (let x = textX; x < W; x++) if (ink(x, y, 200)) n++;
    if (n > 2 && start < 0) start = y;
    if (n <= 2 && start >= 0) {
      if (y - start > 3) bands.push([start - 6, y + 5]);
      start = -1;
    }
  }
}
// Light version colours, top to bottom: wordmark, Hindi wordmark, ornament, tagline.
const LIGHT = [
  [244, 178, 107], // ember
  [251, 246, 238], // ivory
  [232, 118, 30], // saffron
  [241, 227, 204], // sand
];
const bandColour = (y) => {
  const i = bands.findIndex(([a, b]) => y >= a && y <= b);
  return i < 0 ? LIGHT[1] : (LIGHT[i] ?? LIGHT[1]);
};

const keyed = Buffer.alloc(W * H * 4);
const light = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * C;
    const o = (y * W + x) * 4;
    const rr = data[i],
      gg = data[i + 1],
      bb = data[i + 2];
    const insideDisc = Math.hypot(x - cx, y - cy) <= radius - 1.5;
    let a, fr, fg, fb;
    if (insideDisc) {
      [a, fr, fg, fb] = [1, rr, gg, bb];
    } else {
      // "Colour to alpha" against white: exact for anti-aliased edges, no white fringe.
      a = Math.max(255 - rr, 255 - gg, 255 - bb) / 255;
      if (a <= 0.02) {
        a = 0;
        fr = fg = fb = 0;
      } else {
        fr = Math.round(255 - (255 - rr) / a);
        fg = Math.round(255 - (255 - gg) / a);
        fb = Math.round(255 - (255 - bb) / a);
      }
    }
    keyed[o] = fr;
    keyed[o + 1] = fg;
    keyed[o + 2] = fb;
    keyed[o + 3] = Math.round(a * 255);

    if (x >= textX && a > 0) {
      // Light text for dark backgrounds: flat colour, solid interiors, soft edges.
      const [lr, lg, lb] = bandColour(y);
      const t = Math.min(1, Math.max(0, (a - 0.08) / 0.47));
      light[o] = lr;
      light[o + 1] = lg;
      light[o + 2] = lb;
      light[o + 3] = Math.round(t * t * (3 - 2 * t) * 255);
    } else {
      light[o] = keyed[o];
      light[o + 1] = keyed[o + 1];
      light[o + 2] = keyed[o + 2];
      light[o + 3] = keyed[o + 3];
    }
  }
}

// Trim the white margins (same crop for both versions).
const all = bounds(0, W, 200);
const m = 14;
const left = Math.max(0, Math.min(e.minX, all.minX) - m);
const top = Math.max(0, Math.min(e.minY, all.minY) - m);
const crop = {
  left,
  top,
  width: Math.min(W, Math.max(e.maxX, all.maxX) + m) - left,
  height: Math.min(H, Math.max(e.maxY, all.maxY) + m) - top,
};
const raw = { raw: { width: W, height: H, channels: 4 } };
await sharp(keyed, raw)
  .extract(crop)
  .resize({ width: 720 })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/logo-color.png");
await sharp(light, raw)
  .extract(crop)
  .resize({ width: 720 })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/logo-light.png");
await sharp(SRC).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile("public/brand/logo-full.png");

const nav = await sharp("public/brand/logo-color.png").metadata();
console.log(
  `✓ logo assets rebuilt (${bands.length} text rows found). Navbar logo is ${nav.width}x${nav.height}.`,
);
console.log(`  If the ratio changes, update FULL_RATIO in src/components/ui/Logo.tsx.`);
