import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
import { join, dirname } from 'path';
import { copyFileSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = join(__dirname, '..', 'public', 'images', 'materials');
const BG_R = 248, BG_G = 243, BG_B = 233;
const TOLERANCE = 18;

const files = [
  'walnut-oak.webp', 'marble-stone.webp', 'brushed-gold.webp',
  'linen-velvet.webp', 'wool-weave.webp', 'warm-light.webp',
];

function isBg(r, g, b) {
  return Math.abs(r - BG_R) <= TOLERANCE &&
         Math.abs(g - BG_G) <= TOLERANCE &&
         Math.abs(b - BG_B) <= TOLERANCE;
}

for (const file of files) {
  const src = join(BASE, file);
  const backup = join(BASE, file.replace('.webp', '.original.webp'));
  const tmp = src + '.tmp';

  // Read fully into memory before any writes
  const { data: rawData, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const data = Buffer.from(rawData);

  const alpha = new Uint8Array(width * height);
  alpha.fill(255);
  const visited = new Uint8Array(width * height);
  const queue = [];

  for (let x = 0; x < width; x++) {
    for (const y of [0, height - 1]) {
      const idx = y * width + x;
      const pi = idx * 4;
      if (isBg(data[pi], data[pi+1], data[pi+2]) && !visited[idx]) {
        visited[idx] = 1;
        queue.push(idx);
      }
    }
  }
  for (let y = 0; y < height; y++) {
    for (const x of [0, width - 1]) {
      const idx = y * width + x;
      const pi = idx * 4;
      if (isBg(data[pi], data[pi+1], data[pi+2]) && !visited[idx]) {
        visited[idx] = 1;
        queue.push(idx);
      }
    }
  }

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    alpha[idx] = 0;
    const x = idx % width;
    const y = (idx - x) / width;
    for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const ni = ny * width + nx;
      if (visited[ni]) continue;
      visited[ni] = 1;
      const pi = ni * 4;
      if (isBg(data[pi], data[pi+1], data[pi+2])) queue.push(ni);
    }
  }

  // Feather edges (2px)
  const alphaOut = new Uint8Array(alpha);
  for (let pass = 0; pass < 2; pass++) {
    const src_a = pass === 0 ? alpha : alphaOut;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        if (src_a[idx] === 255) {
          let tn = 0;
          for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]) {
            if (src_a[(y+dy) * width + (x+dx)] === 0) tn++;
          }
          if (tn > 0) alphaOut[idx] = Math.round(255 * (1 - tn / 8));
        }
      }
    }
  }

  // Apply alpha
  for (let i = 0; i < width * height; i++) {
    data[i * 4 + 3] = alphaOut[i];
  }

  let transparent = 0;
  for (let i = 0; i < width * height; i++) {
    if (alphaOut[i] < 128) transparent++;
  }
  console.log(`${file}: ${(transparent / (width * height) * 100).toFixed(1)}% transparent`);

  // Write to tmp first, then move
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 85, alphaQuality: 100 })
    .toFile(tmp);

  const m = await sharp(tmp).metadata();
  console.log(`${file}: ${m.width}x${m.height} hasAlpha=${m.hasAlpha} channels=${m.channels}`);

  // Now safe to overwrite
  copyFileSync(tmp, src);
  unlinkSync(tmp);
}

console.log('Done.');
