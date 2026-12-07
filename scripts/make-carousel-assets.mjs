#!/usr/bin/env node
// Generates blurred side-slide copies for the category carousel.
// Source hero.webp files are NOT modified (hotspot x/y percentages elsewhere are
// keyed to their current dimensions) -- this only adds a new hero-blur.webp per
// category, 640px wide, blurred, small.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public/images/categories');

async function run() {
  const dirs = (await readdir(ROOT, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  let total = 0;
  for (const dir of dirs) {
    const src = path.join(ROOT, dir, 'hero.webp');
    const out = path.join(ROOT, dir, 'hero-blur.webp');
    try {
      await stat(src);
    } catch {
      console.log(`  skip ${dir}: no hero.webp`);
      continue;
    }

    await sharp(src)
      .resize(640, null, { withoutEnlargement: true })
      .blur(6)
      .webp({ quality: 55, effort: 5 })
      .toFile(out);

    const s = await stat(out);
    total += s.size;
    console.log(`  ${dir}: ${(s.size / 1024).toFixed(1)} KB`);

    // Right-sized sharp copy for the carousel's centre/side slides: the shared
    // hero.webp is ~1762px wide (hotspot-pin coordinates on category pages are
    // keyed to it, so it can't shrink) and decoding that at full resolution on
    // every slide change was the main repaint-jank source -- decode cost scales
    // with source pixel count, not display size. 900px covers the ~560-600px
    // CSS slot at up to ~1.5x DPR without upscaling.
    const carouselOut = path.join(ROOT, dir, 'hero-carousel.webp');
    await sharp(src)
      .resize(900, null, { withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(carouselOut);
    const cs = await stat(carouselOut);
    console.log(`    hero-carousel.webp: ${(cs.size / 1024).toFixed(1)} KB`);
  }
  console.log(`\nTotal blurred-copy weight: ${(total / 1024).toFixed(1)} KB`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
