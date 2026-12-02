#!/usr/bin/env node
// Copy brand marks into public/images/logo/, generate a temporary favicon set,
// and normalise the 8 client logos from ../00_Brand/Client-Logos/ to a consistent
// 240x120 (2x = 480x240) WebP on a warm ivory background. We do NOT redraw or
// alter the marks themselves; we only resize and centre them in the box.

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE = path.resolve(__dirname, '..');
const LIBRARY = path.resolve(WEBSITE, '..');
const PUB = path.join(WEBSITE, 'public');

const IVORY = '#F8F3EA';

async function ensureDir(p) { await fs.mkdir(p, { recursive: true }); }
function kb(n) { return (n / 1024).toFixed(0) + ' KB'; }

async function copyBrandMarks() {
  const outDir = path.join(PUB, 'images', 'logo');
  await ensureDir(outDir);
  // Atithi wordmark + SMERA mark — kept as PNG at delivered res (TODO(client): SVG)
  await sharp(path.join(LIBRARY, '00_Brand', 'atithi-logo.png'))
    .resize({ width: 1600, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, 'atithi.png'));
  await sharp(path.join(LIBRARY, '00_Brand', 'company-logo.png'))
    .resize({ width: 1600, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, 'smera.png'));

  // Temporary favicon set, generated from atithi-logo.png (TODO(client): SVG + icon)
  const src = sharp(path.join(LIBRARY, '00_Brand', 'atithi-logo.png'));
  const base = await src.resize({ width: 512, height: 512, fit: 'contain', background: IVORY }).png().toBuffer();
  await sharp(base).resize(16, 16).png().toFile(path.join(PUB, 'favicon-16.png'));
  await sharp(base).resize(32, 32).png().toFile(path.join(PUB, 'favicon-32.png'));
  await sharp(base).resize(180, 180).png().toFile(path.join(PUB, 'apple-touch-icon.png'));
  await sharp(base).resize(192, 192).png().toFile(path.join(PUB, 'android-chrome-192.png'));
  await sharp(base).resize(512, 512).png().toFile(path.join(PUB, 'android-chrome-512.png'));
  // Write an .ico fallback as a 32x32 PNG (browsers accept PNGs as .ico in practice;
  // a real multi-size .ico needs an extra lib, flagged TODO(client))
  await sharp(base).resize(32, 32).png().toFile(path.join(PUB, 'favicon.ico'));

  console.log('Brand marks:');
  console.log('  public/images/logo/atithi.png          (TODO(client): SVG)');
  console.log('  public/images/logo/smera.png           (TODO(client): SVG)');
  console.log('  public/favicon-16.png · favicon-32.png · apple-touch-icon.png · android-chrome-{192,512}.png · favicon.ico  (temporary, TODO(client): SVG + real icon)');
}

const CLIENT_LOGOS = [
  // [sourceFile, slug, canonical name, low-res flag if long edge < 400]
  ['taj.png',           'taj',           'Taj'],
  ['marriott.webp',     'marriott',      'Marriott'],
  ['hyatt.png',          'hyatt',        'Hyatt'],
  ['sheraton.webp',     'sheraton',      'Sheraton'],
  ['itc-hotels.jpeg',   'itc-hotels',    'ITC Hotels'],
  ['holiday-inn.webp',  'holiday-inn',   'Holiday Inn'],
  ['lemon-tree.jpeg',   'lemon-tree',    'Lemon Tree'],
  ['club-mahindra.png', 'club-mahindra', 'Club Mahindra'],
];

async function normaliseClientLogos() {
  const inDir = path.join(LIBRARY, '00_Brand', 'Client-Logos');
  const outDir = path.join(PUB, 'images', 'clients');
  await ensureDir(outDir);

  const results = [];
  for (const [file, slug, name] of CLIENT_LOGOS) {
    const src = path.join(inDir, file);
    const out = path.join(outDir, `${slug}.webp`);
    const meta = await sharp(src).metadata();
    const longEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
    const lowRes = longEdge < 400;
    // Box: 240x120 @ 2x = 480x240. Fit the mark with ~12% padding.
    await sharp(src)
      .resize({ width: 400, height: 170, fit: 'contain', background: IVORY })
      .extend({
        top: 35, bottom: 35, left: 40, right: 40,
        background: IVORY,
      })
      .resize({ width: 480, height: 240, fit: 'contain', background: IVORY })
      .webp({ quality: 90 })
      .toFile(out);
    const s = await fs.stat(out);
    results.push({ slug, name, lowRes, src: `00_Brand/Client-Logos/${file}`, out: `public/images/clients/${slug}.webp`, srcDims: `${meta.width}x${meta.height}`, bytes: s.size });
  }

  console.log('\nClient logos normalised to 480x240 WebP on ivory:');
  for (const r of results) {
    const flag = r.lowRes ? '  LOW-RES — refetch SVG' : '';
    console.log(`  ${r.slug.padEnd(16)} ${r.srcDims.padEnd(10)}  ${kb(r.bytes).padStart(6)}   ${r.out}${flag}`);
  }
  return results;
}

async function main() {
  await copyBrandMarks();
  await normaliseClientLogos();
  console.log('\nDone.');
}

main().catch(err => { console.error(err); process.exit(1); });
