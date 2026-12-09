#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';

const SRC = path.resolve('media-source/hero.mp4');
const OUT = path.resolve('public/room-build');
const SCRATCH = path.resolve('scratch');

const ffprobe = 'ffprobe'; // system ffprobe; ffmpeg-static ships no ffprobe binary

// Resolution dropped 1600x900 -> 1280x720 (and mobile 720x900 -> 540x675): a CDP trace
// of the scroll jank showed "Decode Image" alone eating ~9s of CPU/GPU time during a
// ~5s scroll test -- decode cost scales with pixel count, not file size/quality, so
// this is the fix that actually reduces per-frame decode time (not a download-size
// optimization). Quality kept at the requested ~55/~40 rather than chased down further
// to hit the ~25KB/~10MB byte targets exactly, since lower quality doesn't help decode
// time and risks banding -- see the extraction report for the measured tradeoff.
const FPS = 20;
const DESKTOP = { width: 1280, height: 720 };
const MOBILE = { width: 540, height: 675 };
const MOBILE_CROP = { x: 528, width: 864, sourceWidth: 1920 };
const STILL_QUALITY = 82;
const DESKTOP_QUALITY = 55;
const MOBILE_QUALITY = 40;
const WEBP_EFFORT = 5;

// Chapter times picked by reviewing a 0.5s-interval contact sheet (scratch/contact-sheet.jpg)
// against the brief's estimates -- see the extraction report for the full comparison.
const CHAPTERS = [
  { id: 'k1', label: 'Property overview', time: 0.0 },
  { id: 'k2', label: 'Entrance', time: 4.5 },
  { id: 'k3', label: 'Lobby', time: 6.5 },
  { id: 'k4', label: 'Corridor and door', time: 12.5 },
  { id: 'k5', label: 'Premium room', time: 16.5 },
  { id: 'k6', label: 'Bathroom', time: 20.0 },
];

function probeSource() {
  const out = execSync(
    `"${ffprobe}" -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration -show_entries format=duration -of json "${SRC}"`,
  ).toString();
  const json = JSON.parse(out);
  const stream = json.streams[0];
  const [num, den] = stream.r_frame_rate.split('/').map(Number);
  const duration = Number(json.format.duration ?? stream.duration);
  return {
    width: Number(stream.width),
    height: Number(stream.height),
    fps: num / den,
    duration,
  };
}

async function run() {
  const info = probeSource();
  console.log('--- SOURCE ---');
  console.log(`  ${info.width}x${info.height} @ ${info.fps.toFixed(2)}fps, duration ${info.duration.toFixed(2)}s`);

  // Wipe previous frame output first -- a changed frame count (fps/duration change) would
  // otherwise leave stale higher-numbered frames from a prior run sitting next to the new set.
  const dirs = ['desktop', 'mobile', 'stills'].map((d) => path.join(OUT, d));
  for (const d of dirs) {
    await rm(d, { recursive: true, force: true });
    await mkdir(d, { recursive: true });
  }
  await mkdir(SCRATCH, { recursive: true });

  // --- Step 1: Extract raw frames at full source resolution, directly from the source file ---
  const rawDir = path.join(SCRATCH, 'hero-raw');
  await mkdir(rawDir, { recursive: true });

  console.log(`\nExtracting raw frames at ${FPS}fps (native ${info.width}x${info.height})...`);
  execSync(
    `"${ffmpegPath}" -y -i "${SRC}" -vf "fps=${FPS}" -qmin 1 -q:v 2 "${rawDir}/frame_%04d.jpg"`,
    { stdio: 'pipe' },
  );

  const rawFiles = (await readdir(rawDir)).filter((f) => f.endsWith('.jpg')).sort();
  const frameCount = rawFiles.length;
  console.log(`Raw frames extracted: ${frameCount} (expected ~${Math.round(info.duration * FPS)})`);

  // --- Step 2: Desktop frames (native 1920x1080, no resize needed) ---
  console.log(`\nProcessing desktop frames (${DESKTOP.width}x${DESKTOP.height} WebP, q${DESKTOP_QUALITY})...`);
  for (let i = 0; i < rawFiles.length; i++) {
    const src = path.join(rawDir, rawFiles[i]);
    const num = String(i + 1).padStart(4, '0');
    await sharp(src)
      .resize(DESKTOP.width, DESKTOP.height, { fit: 'cover', kernel: 'lanczos3' })
      .webp({ quality: DESKTOP_QUALITY, effort: WEBP_EFFORT })
      .toFile(path.join(OUT, 'desktop', `frame_${num}.webp`));
    if ((i + 1) % 100 === 0) process.stdout.write(`  desktop ${i + 1}/${frameCount}\n`);
  }
  console.log(`  desktop done: ${frameCount} frames`);

  // --- Step 3: Mobile frames (4:5 centre crop, resized down to budget) ---
  console.log(`\nProcessing mobile frames (${MOBILE.width}x${MOBILE.height} WebP, 4:5 centre crop, q${MOBILE_QUALITY})...`);
  for (let i = 0; i < rawFiles.length; i++) {
    const src = path.join(rawDir, rawFiles[i]);
    const num = String(i + 1).padStart(4, '0');
    await sharp(src)
      .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
      .resize(MOBILE.width, MOBILE.height, { kernel: 'lanczos3' })
      .webp({ quality: MOBILE_QUALITY, effort: WEBP_EFFORT })
      .toFile(path.join(OUT, 'mobile', `frame_${num}.webp`));
    if ((i + 1) % 100 === 0) process.stdout.write(`  mobile ${i + 1}/${frameCount}\n`);
  }
  console.log(`  mobile done: ${frameCount} frames`);

  // --- Step 4: Chapter stills ---
  console.log('\nExtracting chapter stills...');
  const chapterManifest = [];
  for (const ch of CHAPTERS) {
    const frameIdx = Math.round(ch.time * FPS);
    const clampedIdx = Math.min(frameIdx, rawFiles.length - 1);
    const rawFile = rawFiles[clampedIdx];
    const src = path.join(rawDir, rawFile);

    await sharp(src)
      .resize(DESKTOP.width, DESKTOP.height, { fit: 'cover', kernel: 'lanczos3' })
      .webp({ quality: STILL_QUALITY, effort: WEBP_EFFORT })
      .toFile(path.join(OUT, 'stills', `${ch.id}.webp`));

    await sharp(src)
      .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
      .resize(MOBILE.width, MOBILE.height, { kernel: 'lanczos3' })
      .webp({ quality: STILL_QUALITY, effort: WEBP_EFFORT })
      .toFile(path.join(OUT, 'stills', `${ch.id}-mobile.webp`));

    const frame1Indexed = clampedIdx + 1;
    chapterManifest.push({ id: ch.id, label: ch.label, time: ch.time, frame: frame1Indexed });
    console.log(`  ${ch.id} still from frame ${frame1Indexed} (t=${ch.time}s)`);
  }

  // --- Step 5: Poster images, pixel-identical in framing to frame 1 ---
  console.log('\nCreating poster images (matching frame 1 framing exactly)...');
  const posterSrc = path.join(rawDir, rawFiles[0]);
  await sharp(posterSrc)
    .resize(DESKTOP.width, DESKTOP.height, { fit: 'cover', kernel: 'lanczos3' })
    .webp({ quality: 80, effort: WEBP_EFFORT })
    .toFile(path.join(OUT, 'poster-desktop.webp'));
  await sharp(posterSrc)
    .extract({ left: MOBILE_CROP.x, top: 0, width: MOBILE_CROP.width, height: 1080 })
    .resize(MOBILE.width, MOBILE.height, { kernel: 'lanczos3' })
    .webp({ quality: 80, effort: WEBP_EFFORT })
    .toFile(path.join(OUT, 'poster-mobile.webp'));

  // --- Step 6: Manifest (single source of truth for fps/frameCount/chapters) ---
  const manifest = {
    fps: FPS,
    frameCount,
    desktop: DESKTOP,
    mobile: { ...MOBILE, crop: MOBILE_CROP },
    chapters: chapterManifest,
  };
  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('\nManifest written.');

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

  const pd = await stat(path.join(OUT, 'poster-desktop.webp'));
  const pm = await stat(path.join(OUT, 'poster-mobile.webp'));
  console.log(`  poster-desktop.webp: ${(pd.size / 1024).toFixed(1)} KB`);
  console.log(`  poster-mobile.webp: ${(pm.size / 1024).toFixed(1)} KB`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
