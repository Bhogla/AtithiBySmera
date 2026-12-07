import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
import { join, dirname } from 'path';
import { copyFileSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = join(__dirname, '..', 'public', 'images', 'concepts');

const images = [
  { file: 'mountain-resort-suite.webp', topBand: 51, rightBand: 9 },
  { file: 'evening-suite-lighting.webp', topBand: 61, rightBand: 16 },
  { file: 'boutique-hotel-lobby.webp', topBand: 43, rightBand: 18 },
];

for (const img of images) {
  const src = join(BASE, img.file);
  const backup = join(BASE, img.file.replace('.webp', '.original.webp'));
  const tmp = src + '.tmp';

  copyFileSync(src, backup);
  console.log(`Backed up ${img.file}`);

  const meta = await sharp(src).metadata();
  const { width, height } = meta;

  const cropTop = img.topBand + 2;
  const cropRight = img.rightBand + 2;
  const newW = width - cropRight;
  const newH = height - cropTop;

  console.log(`${img.file}: ${width}x${height} -> crop top=${cropTop} right=${cropRight} -> ${newW}x${newH}`);

  await sharp(src)
    .extract({ left: 0, top: cropTop, width: newW, height: newH })
    .resize(1200, null, { withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(tmp);

  copyFileSync(tmp, src);
  unlinkSync(tmp);
  const finalMeta = await sharp(src).metadata();
  console.log(`${img.file}: final ${finalMeta.width}x${finalMeta.height}\n`);
}

console.log('Done cropping concepts.');
