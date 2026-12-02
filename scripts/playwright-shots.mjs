#!/usr/bin/env node
// Real-device Playwright screenshots. Uses the system Chrome (chromium build
// does not ship for macOS 12). Captures 1440x900 and 390x844 (iPhone 14 Pro).

import { chromium, devices } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('scratch/shots');
await mkdir(OUT, { recursive: true });

const routes = [
  '/',
  '/products',
  '/products/flooring',
  '/products/ceilings',
  '/products/walls',
  '/products/lighting-electricals',
  '/products/furniture',
  '/products/bedding-linen',
  '/products/bathroom',
  '/products/appliances-amenities',
  '/products/doors-safety',
];

const browser = await chromium.launch({ channel: 'chrome' });

try {
  // Desktop 1440x900
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const dp = await desk.newPage();
  for (const r of routes) {
    await dp.goto(`http://localhost:3000${r}`, { waitUntil: 'networkidle' });
    await autoScroll(dp);
    const name = (r.replace(/^\//, '').replace(/\//g, '-') || 'index');
    await dp.screenshot({ path: path.join(OUT, `1440-${name}.jpg`), type: 'jpeg', quality: 78, fullPage: true });
    console.log(`1440 ${r}`);
  }
  await desk.close();

  // Mobile — a real device profile.
  const iphone = devices['iPhone 14 Pro'];
  const mob = await browser.newContext({ ...iphone, viewport: { width: 390, height: 844 } });
  const mp = await mob.newPage();
  for (const r of routes) {
    await mp.goto(`http://localhost:3000${r}`, { waitUntil: 'networkidle' });
    await autoScroll(mp);
    const name = (r.replace(/^\//, '').replace(/\//g, '-') || 'index');
    await mp.screenshot({ path: path.join(OUT, `390-${name}.jpg`), type: 'jpeg', quality: 78, fullPage: true });
    console.log(` 390 ${r}`);
  }
  // Extra: mobile menu open + mobile category page scrolled to show sticky bar
  await mp.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await mp.click('button[aria-label="Open menu"]');
  await mp.waitForTimeout(500);
  await mp.screenshot({ path: path.join(OUT, '390-mobile-menu-open.jpg'), type: 'jpeg', quality: 78 });
  console.log(' 390 mobile menu open');
  await mob.close();
} finally {
  await browser.close();
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise(resolve => {
      let y = 0; const step = window.innerHeight * 0.8;
      const i = setInterval(() => {
        window.scrollTo(0, y); y += step;
        if (y > document.body.scrollHeight) { clearInterval(i); window.scrollTo(0, 0); resolve(); }
      }, 60);
    });
  });
  await page.waitForTimeout(800);
}
