#!/usr/bin/env node
import { chromium, devices } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('scratch/shots');
await mkdir(OUT, { recursive: true });

const routes = [
  '/process',
  '/hotels/business-hotels',
  '/hotels/resorts-retreats',
  '/hotels/heritage-boutique',
  '/hotels/serviced-apartments',
  '/hotels/homestays-pilgrimage-lodges',
  '/design',
  '/clients',
  '/about',
  '/contact',
  '/catalogue',
  '/privacy',
  '/terms',
  '/this-404-route',
];

const browser = await chromium.launch({ channel: 'chrome' });
try {
  // Desktop
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dp = await desk.newPage();
  for (const r of routes) {
    await dp.goto(`http://localhost:3000${r}`, { waitUntil: 'networkidle' });
    await autoScroll(dp);
    const name = r.replace(/^\//, '').replace(/\//g, '-') || 'index';
    await dp.screenshot({ path: path.join(OUT, `1440-${name}.jpg`), type: 'jpeg', quality: 78, fullPage: true });
    console.log(`1440 ${r}`);
  }
  await desk.close();

  // Mobile
  const iphone = devices['iPhone 14 Pro'];
  const mob = await browser.newContext({ ...iphone, viewport: { width: 390, height: 844 } });
  const mp = await mob.newPage();
  for (const r of routes) {
    await mp.goto(`http://localhost:3000${r}`, { waitUntil: 'networkidle' });
    await autoScroll(mp);
    const name = r.replace(/^\//, '').replace(/\//g, '-') || 'index';
    await mp.screenshot({ path: path.join(OUT, `390-${name}.jpg`), type: 'jpeg', quality: 78, fullPage: true });
    console.log(` 390 ${r}`);
  }

  // Contact form submission
  await mp.goto('http://localhost:3000/contact', { waitUntil: 'networkidle' });
  const errs = [];
  mp.on('console', m => { if (['error','warning'].includes(m.type())) errs.push(`${m.type()}: ${m.text()}`.slice(0, 160)); });
  await mp.fill('input[name=name]', 'Siddharth Test');
  await mp.fill('input[name=phone]', '9876543210');
  await mp.fill('input[name=email]', 'test@example.com');
  await mp.fill('input[name=propertyName]', 'Hotel Test');
  await mp.fill('input[name=city]', 'Dehradun');
  await mp.selectOption('select[name=propertyType]', { index: 1 });
  await mp.selectOption('select[name=preferredMonth]', { index: 1 });
  await mp.click('button[type=submit]');
  await mp.waitForTimeout(800);
  const thankyou = await mp.locator('text=We have your site visit request').isVisible().catch(()=>false);
  console.log('contact thank-you visible:', thankyou, 'errors:', errs);
  await mp.screenshot({ path: path.join(OUT, '390-contact-thankyou.jpg'), type: 'jpeg', quality: 78 });

  // Catalogue form submission
  await mp.goto('http://localhost:3000/catalogue', { waitUntil: 'networkidle' });
  const errs2 = [];
  mp.on('console', m => { if (['error','warning'].includes(m.type())) errs2.push(`${m.type()}: ${m.text()}`.slice(0, 160)); });
  await mp.fill('input[name=name]', 'Siddharth Test');
  await mp.fill('input[name=phone]', '9876543210');
  await mp.click('button[type=submit]');
  await mp.waitForTimeout(600);
  const t2 = await mp.locator('text=Thank you').isVisible().catch(()=>false);
  console.log('catalogue thank-you visible:', t2, 'errors:', errs2);
  await mp.screenshot({ path: path.join(OUT, '390-catalogue-thankyou.jpg'), type: 'jpeg', quality: 78 });
  await mob.close();
} finally {
  await browser.close();
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise(resolve => {
      let y = 0; const step = window.innerHeight * 0.8;
      const i = setInterval(() => { window.scrollTo(0, y); y += step;
        if (y > document.body.scrollHeight) { clearInterval(i); window.scrollTo(0, 0); resolve(); } }, 60);
    });
  });
  await page.waitForTimeout(700);
}
