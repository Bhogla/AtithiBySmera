#!/usr/bin/env node
// Open specific interactive states (mega menu, mobile menu, modal) and capture them.
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('scratch/debug-shots');
await mkdir(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

async function shot(name, w = 1440, h = 900, mobile = false) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
}

try {
  // 1. Desktop mega menu open — Products
  await shot('', 1440, 900);
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  // React onMouseEnter needs real pointer events; find by text and hover.
  const products = await page.$$('header nav button');
  for (const h of products) {
    const text = await (await h.getProperty('textContent')).jsonValue();
    if (/^products/i.test(String(text).trim())) { await h.hover(); break; }
  }
  await new Promise(r => setTimeout(r, 700));
  await page.screenshot({ path: path.join(OUT, '1440-mega-products.jpg'), type: 'jpeg', quality: 80, fullPage: false });
  // Also count visible items inside the panel
  const megaVisible = await page.evaluate(() => {
    const menu = document.querySelector('[role="menu"]');
    if (!menu) return { found: false };
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    return { found: true, count: items.length, titles: items.map(a => a.querySelector('div > div')?.textContent?.trim() || '') };
  });
  console.log('1440 mega products ok -', JSON.stringify(megaVisible));

  // 2. Mobile menu open
  await shot('', 390, 844, true);
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.click('button[aria-label="Open menu"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, '390-mobile-menu-closed.jpg'), type: 'jpeg', quality: 80, fullPage: false });
  // Count the list items in the Products expandable (should be 9)
  const counted = await page.evaluate(() => {
    const list = document.querySelector('[data-testid="mobile-products-list"]');
    const links = list ? list.querySelectorAll('a[href^="/products/"]').length : 0;
    return { opened: !!document.querySelector('[role="dialog"][aria-label="Main menu"]'), products: links };
  });
  console.log('390 mobile menu ok -', JSON.stringify(counted));
  // Full-page scroll of the menu panel
  await page.screenshot({ path: path.join(OUT, '390-mobile-menu.jpg'), type: 'jpeg', quality: 80, fullPage: true });

  // 3. Count links in mega menu HTML + mobile menu HTML
  const megaCount = await page.evaluate(() => document.querySelectorAll('a[href^="/products/"]').length);
  console.log('Links with href^="/products/" on current page:', megaCount);
} finally {
  await browser.close();
}
