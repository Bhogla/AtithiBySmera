#!/usr/bin/env node
// Phase 0.5b. Render brochure v3 at high DPI (scale 4) and write:
//   - 9 isometric cutaways (pp. 6, 8, 10, 12, 14, 16, 18, 20, 22), cropped to the
//     room box only: no maroon side panel, no baked labels, no leader lines, no page footer.
//   - 3 concept rooms (p. 24), each cropped to the image only (no caption).
//   - 6 material tiles (p. 25), object only, no baked caption.
// Reference / full-page PNGs stay under /scratch/ so nothing in public/ ships that we don't want.

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { pdf } from 'pdf-to-img';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE = path.resolve(__dirname, '..');
const LIBRARY = path.resolve(WEBSITE, '..');
const BROCHURE = path.join(LIBRARY, '11_Documents', 'Atithi_by_SMERA_Brochure_for_Canva_v3.pdf');
const OUT_IMG = path.join(WEBSITE, 'public', 'images');
const SCRATCH_PAGES = path.join(WEBSITE, 'scratch', 'brochure-pages');

// Uniform crop for every category cover page (ratios of page width/height).
// Measured on a 900x639 thumb of page 6 and verified against the other eight pages, which
// all share the same brochure template. The box sits just right of the maroon panel and
// just inside the baked label strip.
// Tighter window after Phase 1b review: pushed left in to drop the maroon-panel
// sliver, top down to hide every top-label leader-line stub, bottom down to
// include the room floor without catching the brochure's bottom labels.
const CATEGORY_CROP = { left: 0.325, top: 0.230, right: 0.955, bottom: 0.770 };

const CATEGORY_PAGES = [
  [6,  '01-flooring'],
  [8,  '02-ceilings'],
  [10, '03-walls'],
  [12, '04-lighting-electricals'],
  [14, '05-furniture'],
  [16, '06-bedding-linen'],
  [18, '07-bathroom'],
  [20, '08-appliances-amenities'],
  [22, '09-doors-safety'],
];

const CONCEPTS_PAGE = 24;
const MATERIALS_PAGE = 25;

// p.24 concept crops (ratios of page width/height). Image regions only, excluding captions.
// Mountain resort suite is the large left image; evening suite lighting is top-right; boutique
// hotel lobby is bottom-right.
const CONCEPT_CROPS = [
  { slug: 'mountain-resort-suite',  box: { left: 0.058, top: 0.145, right: 0.624, bottom: 0.780 } },
  { slug: 'evening-suite-lighting', box: { left: 0.644, top: 0.145, right: 0.956, bottom: 0.448 } },
  { slug: 'boutique-hotel-lobby',   box: { left: 0.644, top: 0.482, right: 0.956, bottom: 0.780 } },
];

// p.25 material tile crops. Grid is 3 cols x 2 rows. Each tile box is image + gold-rule + caption,
// so we take only the top portion of each tile to exclude the baked caption.
const MATERIAL_SLUGS = [
  ['walnut-oak',   'Walnut & Oak'],
  ['marble-stone', 'Marble & Stone'],
  ['brushed-gold', 'Brushed Gold'],
  ['linen-velvet', 'Linen & Velvet'],
  ['wool-weave',   'Wool & Weave'],
  ['warm-light',   'Warm Light'],
];
const MATERIAL_GRID = {
  // Fractions of page dimensions
  leftInset: 0.041,     // page: 37/900
  rightInset: 0.041,
  rowTop: [0.234, 0.509],   // y origin of each row (image top), from thumb
  imageHeightRatio: 0.195,  // image portion of each tile only (120/639)
  colGap: 0.012,            // column gutter
};

async function ensureDir(p) { await fs.mkdir(p, { recursive: true }); }
function kb(n) { return (n / 1024).toFixed(0) + ' KB'; }

async function renderPages(scale = 4) {
  await ensureDir(SCRATCH_PAGES);
  // Remove any previous renders so stale files never leak.
  for (const f of await fs.readdir(SCRATCH_PAGES).catch(() => [])) {
    await fs.unlink(path.join(SCRATCH_PAGES, f));
  }
  const doc = await pdf(BROCHURE, { scale });
  const pageFiles = new Map();
  let i = 0;
  for await (const buf of doc) {
    i += 1;
    // Only keep the pages we actually crop. The other 20 we discard immediately.
    const needed = [...CATEGORY_PAGES.map(p => p[0]), CONCEPTS_PAGE, MATERIALS_PAGE];
    if (!needed.includes(i)) continue;
    const p = path.join(SCRATCH_PAGES, `page-${String(i).padStart(2, '0')}.png`);
    await fs.writeFile(p, buf);
    pageFiles.set(i, p);
  }
  console.log(`Rendered ${pageFiles.size} brochure pages at scale ${scale} to scratch/brochure-pages/`);
  return pageFiles;
}

async function cropBox(srcPng, box) {
  const meta = await sharp(srcPng).metadata();
  const w = meta.width ?? 0, h = meta.height ?? 0;
  const left = Math.round(w * box.left);
  const top  = Math.round(h * box.top);
  const right = Math.round(w * box.right);
  const bottom = Math.round(h * box.bottom);
  return { left, top, width: right - left, height: bottom - top, pageW: w, pageH: h };
}

async function saveCutaways(pageFiles) {
  const outDir = path.join(OUT_IMG, 'cutaways');
  await ensureDir(outDir);
  const rows = [];
  for (const [pg, slug] of CATEGORY_PAGES) {
    const src = pageFiles.get(pg);
    const box = await cropBox(src, CATEGORY_CROP);
    const out = path.join(outDir, `${slug}.webp`);
    await sharp(src)
      .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
      .resize({ width: 1800, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(out);
    const s = await fs.stat(out);
    rows.push({ pg, slug, out, bytes: s.size });
  }
  return rows;
}

async function saveConcepts(pageFiles) {
  const outDir = path.join(OUT_IMG, 'concepts');
  await ensureDir(outDir);
  // Wipe previous stand-ins so nothing stale sits in public/.
  for (const f of await fs.readdir(outDir).catch(() => [])) {
    if (f.endsWith('.webp')) await fs.unlink(path.join(outDir, f));
  }
  const src = pageFiles.get(CONCEPTS_PAGE);
  const rows = [];
  for (const c of CONCEPT_CROPS) {
    const box = await cropBox(src, c.box);
    const out = path.join(outDir, `${c.slug}.webp`);
    await sharp(src)
      .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(out);
    const s = await fs.stat(out);
    rows.push({ slug: c.slug, out, width: box.width, bytes: s.size });
  }
  return rows;
}

async function saveMaterials(pageFiles) {
  const outDir = path.join(OUT_IMG, 'materials');
  await ensureDir(outDir);
  for (const f of await fs.readdir(outDir).catch(() => [])) {
    if (f.endsWith('.webp')) await fs.unlink(path.join(outDir, f));
  }
  const src = pageFiles.get(MATERIALS_PAGE);
  const meta = await sharp(src).metadata();
  const pw = meta.width ?? 0, ph = meta.height ?? 0;
  const gridLeft  = Math.round(pw * MATERIAL_GRID.leftInset);
  const gridRight = pw - Math.round(pw * MATERIAL_GRID.rightInset);
  const gridWidth = gridRight - gridLeft;
  const colGap = Math.round(pw * MATERIAL_GRID.colGap);
  const colW = Math.floor((gridWidth - colGap * 2) / 3);
  const imgH = Math.round(ph * MATERIAL_GRID.imageHeightRatio);

  const rows = [];
  for (let i = 0; i < MATERIAL_SLUGS.length; i += 1) {
    const [slug, title] = MATERIAL_SLUGS[i];
    const row = Math.floor(i / 3), col = i % 3;
    const left = gridLeft + col * (colW + colGap);
    const top  = Math.round(ph * MATERIAL_GRID.rowTop[row]);
    const out  = path.join(outDir, `${slug}.webp`);
    await sharp(src)
      .extract({ left, top, width: colW, height: imgH })
      // Pad to square-ish on the brand ivory for consistent tile shape
      .resize({ width: 800, height: 600, fit: 'contain', background: '#F8F3EA' })
      .webp({ quality: 85 })
      .toFile(out);
    const s = await fs.stat(out);
    rows.push({ slug, title, out, bytes: s.size });
  }
  return rows;
}

async function buildContactSheet({ cutaways, concepts, materials }) {
  const sheetDir = path.join(WEBSITE, 'scratch');
  await ensureDir(sheetDir);
  // Three groups, 3 rows: cutaways 1..3, 4..6, 7..9; one row concepts (3); one row materials 1..3; one row 4..6
  const groups = [
    { title: 'Cutaways 01 – 03', items: cutaways.slice(0, 3).map(r => ({ file: r.out, label: r.slug })) },
    { title: 'Cutaways 04 – 06', items: cutaways.slice(3, 6).map(r => ({ file: r.out, label: r.slug })) },
    { title: 'Cutaways 07 – 09', items: cutaways.slice(6, 9).map(r => ({ file: r.out, label: r.slug })) },
    { title: 'Concepts (p.24)',  items: concepts.map(r => ({ file: r.out, label: r.slug })) },
    { title: 'Materials 1–3',    items: materials.slice(0, 3).map(r => ({ file: r.out, label: r.slug })) },
    { title: 'Materials 4–6',    items: materials.slice(3, 6).map(r => ({ file: r.out, label: r.slug })) },
  ];

  const perRow = 3;
  const tileW = 620, tileH = 360, labelH = 30, groupHeaderH = 30;
  const rowH = groupHeaderH + tileH + labelH;
  const sheetW = perRow * tileW;
  const sheetH = groups.length * rowH;

  const composites = [];
  for (let g = 0; g < groups.length; g += 1) {
    const grp = groups[g];
    const y0 = g * rowH;
    // group header strip
    const headerSvg = `<svg width="${sheetW}" height="${groupHeaderH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#5D1918"/>
      <text x="16" y="${groupHeaderH - 9}" font-family="sans-serif" font-size="14" fill="#CF964A" font-weight="600">${escapeXml(grp.title)}</text>
    </svg>`;
    composites.push({ input: Buffer.from(headerSvg), left: 0, top: y0 });
    for (let i = 0; i < grp.items.length && i < perRow; i += 1) {
      const it = grp.items[i];
      const left = i * tileW;
      const top  = y0 + groupHeaderH;
      const thumb = await sharp(it.file).resize({ width: tileW, height: tileH, fit: 'contain', background: '#F8F3EA' }).toBuffer();
      composites.push({ input: thumb, left, top });
      const lbl = `<svg width="${tileW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#3E100F"/>
        <text x="12" y="${labelH - 10}" font-family="sans-serif" font-size="13" fill="#F8F3EA">${escapeXml(it.label)}</text>
      </svg>`;
      composites.push({ input: Buffer.from(lbl), left, top: top + tileH });
    }
  }

  const sheetPath = path.join(sheetDir, 'contact-sheet.webp');
  await sharp({ create: { width: sheetW, height: sheetH, channels: 3, background: '#F8F3EA' } })
    .composite(composites)
    .webp({ quality: 85 })
    .toFile(sheetPath);
  const s = await fs.stat(sheetPath);
  return { path: sheetPath, bytes: s.size };
}

function escapeXml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;' }[c])); }

async function main() {
  const pageFiles = await renderPages(4);

  console.log('\nCutaways (room-box only):');
  const cutaways = await saveCutaways(pageFiles);
  for (const r of cutaways) {
    console.log(`  p.${String(r.pg).padStart(2)}  ${path.relative(WEBSITE, r.out).padEnd(52)} ${kb(r.bytes)}`);
  }

  console.log('\nConcepts (p.24, image only):');
  const concepts = await saveConcepts(pageFiles);
  for (const r of concepts) {
    console.log(`  ${r.slug.padEnd(24)} ${path.relative(WEBSITE, r.out).padEnd(44)} ${kb(r.bytes)}`);
  }

  console.log('\nMaterial tiles (p.25, object only):');
  const materials = await saveMaterials(pageFiles);
  for (const r of materials) {
    console.log(`  ${r.slug.padEnd(16)} ${path.relative(WEBSITE, r.out).padEnd(44)} ${kb(r.bytes)}`);
  }

  console.log('\nContact sheet:');
  const sheet = await buildContactSheet({ cutaways, concepts, materials });
  console.log(`  ${path.relative(WEBSITE, sheet.path)}  ${kb(sheet.bytes)}`);
}

main().catch(err => { console.error(err); process.exit(1); });
