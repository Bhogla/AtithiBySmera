#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('scratch/shots');
await mkdir(OUT, { recursive: true });

const manifest = JSON.parse(await readFile('public/room-build/manifest.json', 'utf8'));
const chapters = manifest.chapters;

const browser = await chromium.launch({ channel: 'chrome' });

try {
  // --- Desktop 1440x900 ---
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dp = await dCtx.newPage();
  await dp.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await dp.waitForTimeout(2000);

  // wrapper height is 800vh = 800% of 900 = 7200px, scroll range = 7200 - 900 + 76 (header) ~= 6376
  const dWrapper = await dp.evaluate(() => {
    const w = document.querySelector('[class*="relative"]');
    // find the wrapper by its height
    const els = document.querySelectorAll('div');
    for (const el of els) {
      if (el.offsetHeight > 5000 && el.style.height) return { top: el.offsetTop, height: el.offsetHeight };
    }
    return null;
  });

  if (dWrapper) {
    const headerH = 76;
    const viewH = 900;
    const scrollRange = dWrapper.height - viewH;
    const holdShares = [0.08, 0.04, 0.14, 0.08, 0.12, 0.10];
    const totalHold = holdShares.reduce((a, b) => a + b, 0);

    // Build scroll positions for each chapter hold midpoint
    let pos = 0;
    const chapterScrolls = [];
    const transFrames = [];
    for (let i = 0; i < chapters.length - 1; i++) {
      transFrames.push(chapters[i + 1].frame - chapters[i].frame);
    }
    const totalTransFrames = transFrames.reduce((a, b) => a + b, 0);

    for (let i = 0; i < chapters.length; i++) {
      const holdMid = pos + holdShares[i] / 2;
      chapterScrolls.push(holdMid);
      pos += holdShares[i];
      if (i < chapters.length - 1) {
        pos += (1 - totalHold) * (transFrames[i] / totalTransFrames);
      }
    }
    // Normalize
    const scale = 1 / pos;

    for (let i = 0; i < chapters.length; i++) {
      const progress = chapterScrolls[i] * scale;
      const scrollY = dWrapper.top - headerH + progress * scrollRange;
      await dp.evaluate(y => window.scrollTo(0, y), scrollY);
      await dp.waitForTimeout(600);
      await dp.screenshot({
        path: path.join(OUT, `hero-1440-${chapters[i].id}.jpg`),
        type: 'jpeg', quality: 80
      });
      console.log(`1440 ${chapters[i].id} @ scroll=${Math.round(scrollY)}`);
    }
  }
  await dCtx.close();

  // --- Mobile 390x844 ---
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
    isMobile: true,
    hasTouch: true,
  });
  const mp = await mCtx.newPage();
  await mp.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await mp.waitForTimeout(2000);

  const mWrapper = await mp.evaluate(() => {
    const els = document.querySelectorAll('div');
    for (const el of els) {
      if (el.offsetHeight > 4000 && el.style.height) return { top: el.offsetTop, height: el.offsetHeight };
    }
    return null;
  });

  if (mWrapper) {
    const headerH = 68;
    const viewH = 844;
    const scrollRange = mWrapper.height - viewH;
    const holdShares = [0.08, 0.04, 0.14, 0.08, 0.12, 0.10];
    const totalHold = holdShares.reduce((a, b) => a + b, 0);

    let pos = 0;
    const chapterScrolls = [];
    const transFrames = [];
    for (let i = 0; i < chapters.length - 1; i++) {
      transFrames.push(chapters[i + 1].frame - chapters[i].frame);
    }
    const totalTransFrames = transFrames.reduce((a, b) => a + b, 0);

    for (let i = 0; i < chapters.length; i++) {
      const holdMid = pos + holdShares[i] / 2;
      chapterScrolls.push(holdMid);
      pos += holdShares[i];
      if (i < chapters.length - 1) {
        pos += (1 - totalHold) * (transFrames[i] / totalTransFrames);
      }
    }
    const scale = 1 / pos;

    for (let i = 0; i < chapters.length; i++) {
      const progress = chapterScrolls[i] * scale;
      const scrollY = mWrapper.top - headerH + progress * scrollRange;
      await mp.evaluate(y => window.scrollTo(0, y), scrollY);
      await mp.waitForTimeout(600);
      await mp.screenshot({
        path: path.join(OUT, `hero-390-${chapters[i].id}.jpg`),
        type: 'jpeg', quality: 80
      });
      console.log(` 390 ${chapters[i].id} @ scroll=${Math.round(scrollY)}`);
    }
  }
  await mCtx.close();

  // --- Reduced motion test ---
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const rp = await rmCtx.newPage();
  await rp.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await rp.waitForTimeout(1000);
  await rp.screenshot({
    path: path.join(OUT, 'hero-1440-reduced-motion.jpg'),
    type: 'jpeg', quality: 80
  });
  console.log('1440 reduced-motion fallback');

  // Scroll past hero in reduced-motion mode to verify sections reachable
  await rp.evaluate(() => window.scrollTo(0, 2000));
  await rp.waitForTimeout(500);
  await rp.screenshot({
    path: path.join(OUT, 'hero-1440-reduced-motion-scrolled.jpg'),
    type: 'jpeg', quality: 80
  });
  console.log('1440 reduced-motion scrolled to verify sections reachable');
  await rmCtx.close();

} finally {
  await browser.close();
}

console.log('\nDone. Screenshots in scratch/shots/hero-*.jpg');
