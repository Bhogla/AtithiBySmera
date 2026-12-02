#!/usr/bin/env node
// Capture the Phase 1 verification screenshots at 1440 and 390.
// Drives the user's installed Google Chrome via puppeteer-core.

import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('scratch/phase1-screenshots');
await mkdir(OUT, { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const targets = [
  { route: '/',                   file: 'home' },
  { route: '/styleguide',         file: 'styleguide' },
  { route: '/products/flooring',  file: 'category-flooring' },
];

const viewports = [
  { tag: '1440', width: 1440, height: 900, deviceScaleFactor: 1 },
  { tag: '390',  width: 390,  height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

try {
  for (const v of viewports) {
    const page = await browser.newPage();
    await page.setViewport(v);
    for (const t of targets) {
      const url = `http://localhost:3000${t.route}`;
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      // Trigger lazy-loaded images and whileInView reveals by scrolling the page end-to-end.
      await page.evaluate(async () => {
        await new Promise(resolve => {
          let y = 0; const step = window.innerHeight * 0.8;
          const i = setInterval(() => {
            window.scrollTo(0, y); y += step;
            if (y > document.body.scrollHeight) { clearInterval(i); window.scrollTo(0, 0); resolve(); }
          }, 60);
        });
      });
      await new Promise(r => setTimeout(r, 900));
      const file = path.join(OUT, `${v.tag}-${t.file}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 80, fullPage: true });
      console.log(`${v.tag.padStart(4)}  ${t.route.padEnd(24)}  ${path.relative(process.cwd(), file)}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
