#!/usr/bin/env node
// Copy and optimise product + lifestyle images from ../ (asset library) into public/images/
// WebP, long-edge 2400 px (q82) hero variant, and width 640 px (q80) card variant.
// Splits 02_Ceilings-and-Walls into 02-ceilings and 03-walls; renumbers everything after
// into 04..09 so categories match the blueprint sitemap.
//
// Usage: npm run optimize:images

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE = path.resolve(__dirname, '..');
const LIBRARY = path.resolve(WEBSITE, '..'); // the Atithi/ folder
const OUT = path.join(WEBSITE, 'public', 'images');

/**
 * Jobs: each entry maps one source file to a slug under /public/images/categories/<catSlug>/<slug>
 * or /public/images/segments/<slug>. We define the full map explicitly so the output is
 * predictable and reviewable, instead of inferring from filenames.
 */
const categoryJobs = [
  // 01 Flooring
  ['01_Flooring/flooring-hero.png',        'categories/01-flooring/hero'],
  ['01_Flooring/flooring-tiles.png',       'categories/01-flooring/tiles'],
  ['01_Flooring/flooring-wooden.png',      'categories/01-flooring/wooden'],
  ['01_Flooring/flooring-carpets-rugs.png','categories/01-flooring/carpets-rugs'],
  ['01_Flooring/flooring-floor-heating.png','categories/01-flooring/floor-heating'],

  // 02 Ceilings (split from 02_Ceilings-and-Walls/)
  ['02_Ceilings-and-Walls/ceilings-hero.png',          'categories/02-ceilings/hero'],
  ['02_Ceilings-and-Walls/ceiling-wooden.png',         'categories/02-ceilings/wooden'],
  ['02_Ceilings-and-Walls/ceiling-armstrong.png',      'categories/02-ceilings/armstrong'],
  ['02_Ceilings-and-Walls/ceiling-metal.png',          'categories/02-ceilings/metal'],
  ['02_Ceilings-and-Walls/ceiling-aluminium.png',      'categories/02-ceilings/aluminium'],
  ['02_Ceilings-and-Walls/ceiling-gypsum.png',         'categories/02-ceilings/gypsum'],
  ['02_Ceilings-and-Walls/ceiling-cornices.png',       'categories/02-ceilings/cornices-mouldings'],

  // 03 Walls (split from same folder)
  ['02_Ceilings-and-Walls/walls-hero.png',             'categories/03-walls/hero'],
  ['02_Ceilings-and-Walls/walls-panelling.png',        'categories/03-walls/panelling'],
  ['02_Ceilings-and-Walls/walls-finishes.png',         'categories/03-walls/finishes'],
  ['02_Ceilings-and-Walls/walls-cladding.png',         'categories/03-walls/stone-marble-cladding'],
  ['02_Ceilings-and-Walls/walls-acoustic.png',         'categories/03-walls/acoustic-panels'],

  // 04 Lighting & Electricals (was 03 in asset library)
  ['03_Lighting-and-Electricals/lighting-hero.png',          'categories/04-lighting-electricals/hero'],
  ['03_Lighting-and-Electricals/lighting-chandelier.png',    'categories/04-lighting-electricals/decorative-lighting'],
  ['03_Lighting-and-Electricals/lighting-lamps.png',         'categories/04-lighting-electricals/lamps'],
  ['03_Lighting-and-Electricals/electricals-fans.jpg',       'categories/04-lighting-electricals/fans'],
  ['03_Lighting-and-Electricals/electricals-switches.png',   'categories/04-lighting-electricals/switches-controls'],

  // 05 Furniture (was 04)
  ['04_Furniture/furniture-hero.png',     'categories/05-furniture/hero'],
  ['04_Furniture/furniture-beds.png',     'categories/05-furniture/beds'],
  ['04_Furniture/furniture-storage.png',  'categories/05-furniture/storage'],
  ['04_Furniture/furniture-tables.png',   'categories/05-furniture/tables'],
  ['04_Furniture/furniture-seating.png',  'categories/05-furniture/seating'],

  // 06 Bedding & Linen (was 05)
  ['05_Bedding-and-Linen/bedding-hero.png',            'categories/06-bedding-linen/hero'],
  ['05_Bedding-and-Linen/bedding-mattresses.png',      'categories/06-bedding-linen/mattresses'],
  ['05_Bedding-and-Linen/bedding-pillows-duvets.png',  'categories/06-bedding-linen/bedding'],
  ['05_Bedding-and-Linen/bedding-bed-bath-linen.png',  'categories/06-bedding-linen/bed-bath-linen'],
  ['05_Bedding-and-Linen/bedding-curtains.png',        'categories/06-bedding-linen/curtains'],

  // 07 Bathroom (was 06)
  ['06_Bathroom/bathroom-hero.png',          'categories/07-bathroom/hero'],
  ['06_Bathroom/bathroom-sanitaryware.png',  'categories/07-bathroom/sanitaryware'],
  ['06_Bathroom/bathroom-taps-showers.png',  'categories/07-bathroom/taps-showers'],
  ['06_Bathroom/bathroom-fittings.png',      'categories/07-bathroom/fittings'],
  ['06_Bathroom/bathroom-accessories.png',   'categories/07-bathroom/accessories'],

  // 08 Appliances & Amenities (was 07)
  ['07_Appliances-and-Amenities/amenities-hero.png',          'categories/08-appliances-amenities/hero'],
  ['07_Appliances-and-Amenities/amenities-tea-coffee.png',    'categories/08-appliances-amenities/tea-coffee'],
  ['07_Appliances-and-Amenities/amenities-room-equipment.png','categories/08-appliances-amenities/room-equipment'],
  ['07_Appliances-and-Amenities/amenities-guest-wear.png',    'categories/08-appliances-amenities/guest-wear'],
  ['07_Appliances-and-Amenities/amenities-toiletries.png',    'categories/08-appliances-amenities/toiletries'],

  // 09 Doors & Safety (was 08)
  ['08_Doors-and-Safety/doors-safety-hero.png', 'categories/09-doors-safety/hero'],
  ['08_Doors-and-Safety/doors-room-doors.png',  'categories/09-doors-safety/room-doors'],
  ['08_Doors-and-Safety/doors-smart-locks.png', 'categories/09-doors-safety/smart-locks'],
  ['08_Doors-and-Safety/safety-fire-safety.png','categories/09-doors-safety/fire-safety'],
  ['08_Doors-and-Safety/safety-signage.png',    'categories/09-doors-safety/signage'],
];

// Segment / lifestyle / supporting
const segmentJobs = [
  ['09_Lifestyle-Photos/lifestyle-modern-hotel-bedroom.png',    'segments/business-hotels'],
  ['09_Lifestyle-Photos/lifestyle-mountain-suite-day.png',      'segments/resorts-retreats'],
  ['09_Lifestyle-Photos/lifestyle-heritage-bedroom.png',        'segments/heritage-boutique'],
  ['09_Lifestyle-Photos/lifestyle-serviced-apartment.png',      'segments/serviced-apartments'],
  ['09_Lifestyle-Photos/lifestyle-mountain-lodge-bedroom.png',  'segments/homestays-pilgrimage-lodges'],

  // Supporting shots used on /process and /about
  // (The /design page reads from src/data/concepts.ts — no separate design/ stills needed.)
  ['09_Lifestyle-Photos/lifestyle-workshop.png',   'process/manufacture-sourcing'],
  ['09_Lifestyle-Photos/lifestyle-craftsman.png',  'process/install-handover'],
];

const HERO_LONG_EDGE = 2400;
const CARD_WIDTH = 640;
const HERO_QUALITY = 82;
const CARD_QUALITY = 80;

async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

async function processOne(srcRel, outRel) {
  const src = path.join(LIBRARY, srcRel);
  if (!(await exists(src))) {
    return { src: srcRel, out: outRel, status: 'MISSING', bytes: 0, dims: '' };
  }
  const outFull = path.join(OUT, outRel + '.webp');
  const outCard = path.join(OUT, outRel + '-640.webp');
  await fs.mkdir(path.dirname(outFull), { recursive: true });

  const img = sharp(src);
  const meta = await img.metadata();
  const longEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
  const targetLong = Math.min(longEdge, HERO_LONG_EDGE);
  // sharp resize: fit inside the box, preserving aspect
  await sharp(src)
    .resize({ width: meta.width >= meta.height ? targetLong : undefined,
              height: meta.width >= meta.height ? undefined : targetLong,
              withoutEnlargement: true })
    .webp({ quality: HERO_QUALITY })
    .toFile(outFull);
  await sharp(src)
    .resize({ width: CARD_WIDTH, withoutEnlargement: true })
    .webp({ quality: CARD_QUALITY })
    .toFile(outCard);
  const [sFull, sCard] = await Promise.all([fs.stat(outFull), fs.stat(outCard)]);
  return {
    src: srcRel,
    out: outRel + '.webp',
    status: 'OK',
    dims: `${meta.width}x${meta.height}`,
    bytes: sFull.size + sCard.size,
    hero: sFull.size,
    card: sCard.size,
  };
}

function kb(n) { return (n / 1024).toFixed(0) + ' KB'; }

async function main() {
  const jobs = [...categoryJobs, ...segmentJobs];
  const rows = [];
  for (const [src, out] of jobs) {
    process.stdout.write('… ' + out + '\r');
    const r = await processOne(src, out);
    rows.push(r);
  }
  console.log('\n\nSource                                                          → Output                                                      Dims        Hero      Card');
  console.log(''.padEnd(170, '─'));
  for (const r of rows) {
    if (r.status === 'OK') {
      console.log(
        r.src.padEnd(62) + ' → ' +
        r.out.padEnd(58) + ' ' +
        r.dims.padEnd(11) + ' ' +
        kb(r.hero).padStart(8) + ' ' +
        kb(r.card).padStart(8)
      );
    } else {
      console.log(r.src.padEnd(62) + ' → MISSING SOURCE  (' + r.out + ')');
    }
  }
  const okTotal = rows.filter(r => r.status === 'OK').reduce((a, b) => a + b.bytes, 0);
  const missing = rows.filter(r => r.status !== 'OK');
  console.log('\n' + rows.filter(r => r.status === 'OK').length + ' files ok, ' + missing.length + ' missing, total ' + kb(okTotal) + '.');
  if (missing.length) {
    console.log('\nMissing sources:');
    for (const m of missing) console.log('  ' + m.src);
    process.exitCode = 1;
  }
}

main().catch(err => { console.error(err); process.exit(1); });
