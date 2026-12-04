#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';

const SRC = path.resolve('media-source/hero.mp4');
const OUT = path.resolve('public/room-build');
const SCRATCH = path.resolve('scratch');

const FPS = 15;
const SRC_FPS = 24;
const DURATION = 21.67;

const DESKTOP = { width: 1280, height: 720 };
const MOBILE  = { width: 720,  height: 900 };
const MOBILE_CROP = { x: 528, width: 864, sourceWidth: 1920 };
const STILL_WIDTH = 1600;

const CHAPTERS = [
  { id: 'k1', label: 'Hotel overview',    time: 0.0 },
  { id: 'k2', label: 'Entrance',          time: 4.5 },
  { id: 'k3', label: 'Lobby',             time: 7.5 },
  { id: 'k4', label: 'Corridor and door', time: 13.5 },
  { id: 'k5', label: 'Premium room',      time: 17.5 },
  { id: 'k6', label: 'Bathroom',          time: 21.0 },
];

async function run() {
  const dirs = ['desktop', 'mobile', 'stills'].map(d => path.join(OUT, d));
  for (const d of dirs) await mkdir(d, { recursive: true });
  await mkdir(SCRATCH, { recursive: true });

  // --- Step 1: Extract raw frames at source resolution using ffmpeg ---
  const rawDir = path.join(SCRATCH, 'hero-raw');
  await mkdir(rawDir, { recursive: true });

  console.log('Extracting raw frames at 15fps...');
  execSync(
    `"${ffmpegPath}" -y -i "${SRC}" -vf "fps=${FPS}" -qmin 1 -q:v 2 "${rawDir}/frame_%04d.jpg"`,
    { stdio: 'pipe' }
  );

  const rawFiles = (await readdir(rawDir)).filter(f => f.endsWith('.jpg')).sort();
  const frameCount = rawFiles.length;
  console.log(`Raw frames extracted: ${frameCount}`);

  // --- Step 2: Process desktop frames ---
  console.log('Processing desktop frames (1280x720 WebP)...');
  for (let i = 0; i < rawFiles.length; i++) {
    const src = path.join(rawDir, rawFiles[i]);
    const num = String(i + 1).padStart(4, '0');
    await sharp(src)
      .resize(DESKTOP.width, DESKTOP.height, { fit: 'cover' })
      .webp({ quality: 35 })
      .toFile(path.join(OUT, 'desktop', `frame_${num}.webp`));
    if ((i + 1) % 50 === 0) process.stdout.write(`  desktop ${i + 1}/${frameCount}\n`);
  }
  console.log(`  desktop done: ${frameCount} frames`);

  // --- Step 3: Process mobile frames (4:5 centre crop) ---
  console.log('Processing mobile frames (720x900 WebP, 4:5 centre crop)...');
  for (let i = 0; i < rawFiles.length; i++) {
    const src = path.join(rawDir, rawFiles[i]);
    const num = String(i + 1).padStart(4, '0');
    await sharp(src)
      .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
      .resize(MOBILE.width, MOBILE.height)
      .webp({ quality: 25 })
      .toFile(path.join(OUT, 'mobile', `frame_${num}.webp`));
    if ((i + 1) % 50 === 0) process.stdout.write(`  mobile ${i + 1}/${frameCount}\n`);
  }
  console.log(`  mobile done: ${frameCount} frames`);

  // --- Step 4: Chapter stills ---
  console.log('Extracting chapter stills...');
  for (const ch of CHAPTERS) {
    const frameIdx = Math.round(ch.time * FPS);
    const rawFile = rawFiles[Math.min(frameIdx, rawFiles.length - 1)];
    const src = path.join(rawDir, rawFile);

    // Desktop still at 1600px wide
    await sharp(src)
      .resize(STILL_WIDTH, Math.round(STILL_WIDTH * 9 / 16), { fit: 'cover' })
      .webp({ quality: 82 })
      .toFile(path.join(OUT, 'stills', `${ch.id}.webp`));

    // Mobile still (4:5 crop)
    await sharp(src)
      .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
      .resize(MOBILE.width, MOBILE.height)
      .webp({ quality: 78 })
      .toFile(path.join(OUT, 'stills', `${ch.id}-mobile.webp`));

    console.log(`  ${ch.id} still from frame ${frameIdx + 1} (t=${ch.time}s)`);
  }

  // --- Step 5: Poster images (K1) ---
  console.log('Creating poster images...');
  const posterSrc = path.join(rawDir, rawFiles[0]);
  await sharp(posterSrc)
    .resize(DESKTOP.width, DESKTOP.height, { fit: 'cover' })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, 'poster-desktop.webp'));
  await sharp(posterSrc)
    .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
    .resize(MOBILE.width, MOBILE.height)
    .webp({ quality: 76 })
    .toFile(path.join(OUT, 'poster-mobile.webp'));

  // --- Step 6: Manifest ---
  const manifest = {
    fps: FPS,
    frameCount,
    desktop: DESKTOP,
    mobile: { ...MOBILE, crop: MOBILE_CROP },
    chapters: CHAPTERS.map(ch => ({
      id: ch.id,
      label: ch.label,
      time: ch.time,
      frame: Math.round(ch.time * FPS) + 1, // 1-indexed
    })),
  };
  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Manifest written.');

  // --- Step 7: Size report ---
  console.log('\n--- SIZE REPORT ---');
  for (const sub of ['desktop', 'mobile', 'stills']) {
    const dir = path.join(OUT, sub);
    const files = await readdir(dir);
    let total = 0;
    for (const f of files) {
      const s = await stat(path.join(dir, f));
      total += s.size;
    }
    console.log(`  ${sub}: ${files.length} files, ${(total / 1024 / 1024).toFixed(2)} MB`);
  }

  // Poster sizes
  const pd = await stat(path.join(OUT, 'poster-desktop.webp'));
  const pm = await stat(path.join(OUT, 'poster-mobile.webp'));
  console.log(`  poster-desktop.webp: ${(pd.size / 1024).toFixed(1)} KB`);
  console.log(`  poster-mobile.webp: ${(pm.size / 1024).toFixed(1)} KB`);

  // Mobile contact sheet for crop verification
  console.log('\nCreating mobile stills contact sheet for crop review...');
  const stillPaths = CHAPTERS.map(ch => path.join(OUT, 'stills', `${ch.id}-mobile.webp`));
  const thumbW = 360, thumbH = 450;
  const cols = 3, rows = 2;
  const sheet = sharp({
    create: { width: cols * thumbW, height: rows * thumbH, channels: 3, background: '#222' }
  });
  const composites = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const buf = await sharp(stillPaths[i]).resize(thumbW, thumbH).toBuffer();
    composites.push({ input: buf, left: (i % cols) * thumbW, top: Math.floor(i / cols) * thumbH });
  }
  await sheet.composite(composites).jpeg({ quality: 85 }).toFile(path.join(SCRATCH, 'mobile-stills-contact.jpg'));
  console.log('Contact sheet saved to scratch/mobile-stills-contact.jpg');
}

run().catch(e => { console.error(e); process.exit(1); });
