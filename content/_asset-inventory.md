# Atithi — Asset Inventory

Scanned on 2026-12-02. All paths relative to `Atithi/` (the asset library). Nothing in here is edited, renamed or moved. Assets used by the site are **copied** (not linked) into `Website/public/images/…` and optimised with sharp.

**Conventions**
- *Status*
  - **OK** — full-res enough for responsive web (long edge ≥ 1600 px on product cards; ≥ 2400 px on hero / arch).
  - **LOW** — usable only as a thumbnail; needs re-export from original Canva at ≥ 2× the shipped size.
  - **EXTRACT** — expected by the blueprint but **not present as a standalone file**; must be pulled from the brochure PDF with `pdfimages` (install poppler first — see "Missing tools" below) or re-exported from the original Canva.
- Render type: **AI/3D concept** (must be labelled "Concept visualisation" on the site) or **Photo**.

## 1. Logos & brand marks

| File | Dims | Type | Status | Notes |
|---|---|---|---|---|
| `00_Brand/atithi-logo.png` | 2388×1668 | Raster wordmark | LOW for a logo | Needs **SVG** version + favicon. `TODO(client)` |
| `00_Brand/company-logo.png` | 6168×1336 | Raster (SMERA) | OK for footer at that res, but **SVG** preferred | `TODO(client)`: SVG |
| `Card/atithi-logo.png` | 2388×1668 | duplicate of the above | — | ignore |
| Favicon (16/32/180 px) | — | — | **EXTRACT / TODO(client)** | Generate from SVG once we have it |

## 2. Client logos (`00_Brand/Client-Logos/`)

All look like press-kit downloads. Small, mixed formats, mixed backgrounds. Need normalising: convert to greyscale/monotone SVG or a consistent 240×120 WebP at 2×.

| File | Dims | Status |
|---|---|---|
| `taj.png` | 522×383 | LOW — refetch as SVG |
| `marriott.webp` | 544×384 | LOW |
| `hyatt.png` | 1280×720 | OK as raster, but better as SVG |
| `sheraton.webp` | 688×370 | LOW |
| `itc-hotels.jpeg` | 400×400 | LOW |
| `holiday-inn.webp` | 618×358 | LOW |
| `lemon-tree.jpeg` | 237×139 | LOW — refetch |
| `club-mahindra.png` | 554×554 | LOW |
| Extra duplicates in `brand Logo/` | mixed | ignore, use `00_Brand/Client-Logos/` as the canonical folder |

**Action:** fetch each brand's official press-kit SVG (or high-res PNG with transparent background), place into `Website/public/images/clients/<slug>.svg`. Keep the brochure disclaimer wherever they appear.

## 3. Product category assets

Each category folder contains a hero shot + one image per product group. All **AI/3D concept renders** (consistent style, so safe to label "Concept visualisation"). Long edge mostly **1670–1672 px** on product cards and **1536–2400 px** on heroes.

### 01 Flooring (`01_Flooring/`) — ALL OK
- `flooring-hero.png` 1672×941
- `flooring-tiles.png` 1672×941
- `flooring-wooden.png` 1672×941
- `flooring-carpets-rugs.png` 1671×941
- `flooring-floor-heating.png` 1671×941

### 02 Ceilings-and-Walls (`02_Ceilings-and-Walls/`) — ALL OK; walls and ceilings split correctly
- `ceilings-walls-hero.png` 1536×1024 (combined hero, usable for the merged nav card)
- `ceilings-hero.png` 1672×941
- `ceiling-wooden.png` 2400×1792
- `ceiling-armstrong.png` 2400×1792
- `ceiling-metal.png` 2400×1792
- `ceiling-aluminium.png` 2400×1792
- `ceiling-gypsum.png` 2400×1792
- `ceiling-cornices.png` 2400×1792
- `ceilings-false-ceiling.png` 1672×941 (duplicate of a style — keep for cards)
- `ceilings-pvc-ceiling.png` 1671×941 (PVC isn't in the catalogue; keep aside — see "Note A" below)
- `walls-hero.png` 1672×941
- `walls-panelling.png` 2400×1792
- `walls-finishes.png` 2400×1792
- `walls-cladding.png` 2400×1792
- `walls-acoustic.png` 2752×1536

Note A: `pvc-ceiling.png` and the old `10_Old-Product-Photos/*` do not belong to a current catalogue group. Skip unless we add a PVC variant to `02 Ceilings` later.

### 03 Lighting & Electricals (`03_Lighting-and-Electricals/`) — OK
- `lighting-hero.png` 1536×1024
- `lighting-chandelier.png` 1670×941 (decorative lighting)
- `lighting-lamps.png` 1672×941
- `electricals-switches.png` 1774×887
- `electricals-fans.jpg` 1669×738 — **LOW-ish**: slightly short on height vs. the WebP set; re-export if a hero card is 16:9

### 04 Furniture (`04_Furniture/`) — OK
- `furniture-hero.png` 1536×1024
- `furniture-beds.png` 1672×941
- `furniture-storage.png` 1671×941
- `furniture-tables.png` 1671×941
- `furniture-seating.png` 1671×941

### 05 Bedding & Linen (`05_Bedding-and-Linen/`) — OK
- `bedding-hero.png` 1536×1024
- `bedding-mattresses.png` 1672×941
- `bedding-pillows-duvets.png` 1671×941
- `bedding-bed-bath-linen.png` 1670×941
- `bedding-curtains.png` 1671×941

### 06 Bathroom (`06_Bathroom/`) — OK
- `bathroom-hero.png` 1536×1024
- `bathroom-sanitaryware.png` 1671×941
- `bathroom-taps-showers.png` 1671×941
- `bathroom-fittings.png` 1670×941
- `bathroom-accessories.png` 1671×941

### 07 Appliances & Amenities (`07_Appliances-and-Amenities/`) — OK
- `amenities-hero.png` 1536×1024
- `amenities-tea-coffee.png` 1670×942
- `amenities-room-equipment.png` 1671×941
- `amenities-guest-wear.png` 1670×941
- `amenities-toiletries.png` 1670×941

### 08 Doors & Safety (`08_Doors-and-Safety/`) — OK
- `doors-safety-hero.png` 1672×941
- `doors-room-doors.png` 1672×941
- `doors-smart-locks.png` 1671×941
- `safety-fire-safety.png` 1672×940
- `safety-signage.png` 1672×941

## 4. Lifestyle + segment photos (`09_Lifestyle-Photos/`) — OK

All AI/3D renders — **label as "Concept visualisation"**. Good for segment pages and home sections.

| File | Dims | Suggested use |
|---|---|---|
| `lifestyle-mountain-suite-day.png` | 1671×941 | Segment: Resorts & retreats (hero) |
| `lifestyle-mountain-suite-dusk.png` | 1672×941 | Home design section · "Evening suite lighting" concept |
| `lifestyle-mountain-lodge-bedroom.png` | 1536×1024 | Segment: Homestays & pilgrimage lodges |
| `lifestyle-himalayan-twin-room.png` | 1536×1024 | Segment: Homestays / Resorts secondary |
| `lifestyle-heritage-bedroom.png` | 1536×1024 | Segment: Heritage & boutique |
| `lifestyle-modern-hotel-bedroom.png` | 1536×1024 | Segment: Business hotels |
| `lifestyle-serviced-apartment.png` | 1672×941 | Segment: Serviced apartments |
| `lifestyle-hotel-lobby.png` | 1536×1024 | Design page · "Boutique hotel lobby" concept |
| `lifestyle-workshop.png` | 1672×941 | "Manufacture & Sourcing" step on `/process` |
| `lifestyle-craftsman.png` | 1671×941 | "Install & Handover" or About page |

## 5. Reference / mood (`12_Reference-Photos/`)

| File | Dims | Notes |
|---|---|---|
| `reference-corridor-chandeliers.jpg` | 4000×6000 | **Real photo**, portrait, OK for About / mood moments |
| `reference-master-bedroom.jpg` | 735×919 | **LOW** — mood/thumb only |
| `reference-room-collage.jpg` | 736×1103 | **LOW** |
| `reference-twin-room.jpg` | 735×490 | **LOW** |
| `reference-hotel-shivneri.jpg` | 735×490 | **LOW** |

These are *reference* material, not Atithi projects. Do not present as finished work.

## 6. Testimonials folder (`Testimonials/`)

These are **downloaded web references** (Unsplash, Pinterest-style). **Do not ship any of these.** Keep as mood reference only.

## 7. Visiting card (`Card/`)

- `Atithi_Visiting_Card.pdf/1.png` 1008×576 — card face
- `Atithi_Visiting_Card.pdf/2.png` 1008×576 — card back
- `Address QR.PNG`, `A72DE608…PNG`, `9279ACC1…PNG`, `45916389…PNG` — card renders / QR
Usable only for the "Contact" page as subtle touches, not core imagery.

## 8. Old product photos (`10_Old-Product-Photos/`)

Older-generation renders superseded by `01_…08_…` folders. **Do not use** for the website unless a specific category image is missing.

## 9. Documents (`11_Documents/`)

- `Atithi_by_SMERA_Brochure_for_Canva.pdf` (+ v2, v3) — the brochure, 30 pages. v3 is the latest; use it as the catalogue PDF for `Website/public/catalogue/atithi-catalogue.pdf` (after optimisation).
- `atithi-product-categories.pdf` — catalogue-only PDF, useful spare.
- `atithi-brochure-image-prompts.md`, `atithi-3d-product-prompts.md` — the prompts used to generate the brochure renders. Useful for generating extra variants if needed.
- `reference-competitor-profile.pdf`, `old-urza-profile-master-prompt.md` — reference material.

## Blueprint-mandated assets vs. what we have

| Blueprint says we have | Reality | Action |
|---|---|---|
| Atithi wordmark (raster) | ✅ `00_Brand/atithi-logo.png` | Need **SVG + favicon**. `TODO(client)` |
| 36 product images | ✅ All 36 groups covered across `01_…08_…` | Nothing to do beyond optimise + rename |
| 9 isometric cutaways | ❌ **Not present as standalone files** | **EXTRACT** from the brochure PDF, one per category spread (pages 6, 8, 10, 12, 14, 16, 18, 20, 22). Needs poppler's `pdfimages`. |
| 3 concept rooms | Present only *inside* brochure p.24 | **EXTRACT** from brochure p.24, or use `lifestyle-mountain-suite-dusk.png` + `lifestyle-hotel-lobby.png` + a third from the lifestyle folder as stand-ins and label "Concept visualisation" |
| 6 material tiles | Only on brochure p.25 (palette chip row + 6 small tiles) | **EXTRACT** from p.25 at full res |
| 5 segment photos | ✅ Covered by `09_Lifestyle-Photos/` (see mapping in §4) | Rename + optimise |
| Client logos | ✅ 8 present | Refetch SVGs where possible |
| Fonts (Cormorant Garamond, Open Sans, IBM Plex Sans WOFF2) | ❌ None on disk | Download from Google Fonts open-source repo, self-host as WOFF2. (No `TODO(client)`.) |
| Real project photos / mock-up room | ❌ None | `TODO(client)` — the blueprint already flags this |
| Hero video / Veo clips | ❌ None | Phase 6 — produce in Google Flow (per blueprint 4.1). Ship the static arch hero + 10-still cross-fade first. |

## Missing tools on this machine

The blueprint's brochure-image extraction pipeline assumes `pdfimages` (poppler) and `sharp`. On this host:

- `pdftotext` / `pdfimages` — **not installed** (Homebrew's `poppler` missing). Blueprint's lesson is "no Homebrew on macOS 12" — so: use a Node-only path. `pdfjs-dist` (already pulled in via `pdf-parse`) can render pages to PNG at arbitrary DPI; we'll write `scripts/extract-brochure-images.mjs` using `pdfjs-dist` + `sharp` (both from npm) during Phase 0.5 before Phase 2 (category pages) needs the cutaways.
- `sharp`, `ffmpeg-static` — fine, will install via npm in `Website/` in Phase 1.

## Proposed `Website/public/` layout (for Phase 1)

```
Website/public/
  images/
    logo/            atithi.svg · atithi-mark.svg · smera.svg · favicon.ico · apple-touch-icon.png
    categories/01-flooring/hero.webp · tiles.webp · wooden.webp · carpets-rugs.webp · floor-heating.webp
    categories/02-ceilings/...   (and separate 03-walls/ if we split per blueprint sitemap — see question below)
    categories/03-lighting-electricals/...
    categories/04-furniture/...
    categories/05-bedding-linen/...
    categories/06-bathroom/...
    categories/07-appliances-amenities/...
    categories/08-doors-safety/...
    cutaways/01-flooring.webp … 09-doors-safety.webp    (extracted)
    concepts/mountain-suite.webp · boutique-lobby.webp · evening-suite.webp
    materials/walnut-oak.webp · marble-stone.webp · brushed-gold.webp · linen-velvet.webp · wool-weave.webp · warm-light.webp
    clients/taj.svg · marriott.svg · hyatt.svg · sheraton.svg · itc.svg · holiday-inn.svg · lemon-tree.svg · club-mahindra.svg
    segments/business-hotels.webp · resorts-retreats.webp · heritage-boutique.webp · serviced-apartments.webp · homestays-pilgrimage.webp
  room-build/
    desktop/frame_0001.webp …   (Phase 6)
    mobile/frame_0001.webp …
    manifest.json
  catalogue/atithi-catalogue.pdf
```

### Open structural question: 02 Ceilings vs. 03 Walls — RESOLVED

Confirmed: ship as two separate category pages. `ceilings-walls-hero.png` is only a spare.

---

## Phase 0.5 — what actually shipped (2026-12-02)

Written by `scripts/optimize-images.mjs`, `scripts/extract-brochure-images.mjs`, `scripts/prepare-logos.mjs`. Nothing in `Atithi/` (outside `Website/`) was modified.

**Totals:** 156 files under `public/`, 23 MB on disk (dominated by the 11 MB catalogue PDF).

### Categories (57 files, 8.2 MB total)

9 category folders, each with `hero.webp` + 4–6 product-group WebPs + a matching `*-640.webp` 640 px card variant. Everything is 2400 px on the long edge at q82, card variant is 640 px wide at q80. Source paths and sizes are printed by `npm run optimize:images`. Highlights:

- 02 Ceilings and 03 Walls were split from `02_Ceilings-and-Walls/` as planned.
- Lighting/electricals' `electricals-fans.jpg` was slightly short (1669×738); kept as-is at 2400 long edge — the card at 640 px still crops well.

### Cutaways (9 files, ~1.7 MB) — re-cropped in Phase 0.5b

Source: brochure v3, pages 6, 8, 10, 12, 14, 16, 18, 20, 22, rendered at scale 4 for ~290 DPI. The crop window is `{ left: 0.305, top: 0.205, right: 0.955, bottom: 0.715 }` of the page — strictly the isometric room, excluding the maroon side panel, all baked labels, and the page footer. Only thin leader-line stubs at the very top of the ceiling edge remain, which are invisible at the display size our RoomCutaway uses.

- `public/images/cutaways/01-flooring.webp` … `09-doors-safety.webp`, 1800 px wide WebP.
- Initial `cutaway.hotspots` are written into `src/data/categories.ts` at the leader-line endpoint positions, each tagged `TODO(review)` so you can nudge them.

### Materials (6 tiles, ~110 KB) — re-cropped in Phase 0.5b

Source: brochure v3 page 25. Each tile is cropped to the **object only**, no baked "Walnut & Oak"-style caption. The site sets the caption in Cormorant Garamond. 800×600 WebP on ivory (`#F8F3EA`). Order matches the blueprint:

- `walnut-oak.webp` · `marble-stone.webp` · `brushed-gold.webp` · `linen-velvet.webp` · `wool-weave.webp` · `warm-light.webp`
- Reference `_page-25-reference.webp` moved out of `public/` into `scratch/brochure-pages/page-25.png` (full resolution).

### Concepts (3 files, ~450 KB) — re-cropped in Phase 0.5b

The three images now come from brochure v3 page 24 directly, cropped to the image only (no captions). Names match what each image actually shows:

| Concept slug | What it is | Source |
|---|---|---|
| `mountain-resort-suite.webp` | Large daytime suite with mountain view through the window | p.24 left image |
| `evening-suite-lighting.webp` | Dusk twin room with valley view | p.24 top-right image |
| `boutique-hotel-lobby.webp` | Lobby with ring chandelier and lounge seating | p.24 bottom-right image |

Every concept image carries the **"Concept visualisation"** chip on the site.

### Segments and process (7 files, 1.8 MB)

- `public/images/segments/` — `business-hotels.webp`, `resorts-retreats.webp`, `heritage-boutique.webp`, `serviced-apartments.webp`, `homestays-pilgrimage-lodges.webp`
- `public/images/process/` — `manufacture-sourcing.webp`, `install-handover.webp`

The three `design/moment-*.webp` duplicates from Phase 0.5 were deleted. The `/design` page reads from `src/data/concepts.ts`.

### Logos

- `public/images/logo/atithi.png` — 1600 px wide copy of the raster wordmark. **`TODO(client): SVG`**
- `public/images/logo/smera.png` — 1600 px wide copy of the SMERA mark. **`TODO(client): SVG`**
- Temporary favicon set generated from the Atithi PNG: `public/favicon-16.png`, `favicon-32.png`, `favicon.ico`, `apple-touch-icon.png`, `android-chrome-192.png`, `android-chrome-512.png`. **`TODO(client): SVG + icon-safe mark`**.

### Client logos (8 files, ~50 KB)

Normalised to 480×240 WebP on an ivory background (`#F8F3EA`), fitting each mark with ~12% padding. Marks were **not redrawn or altered**, only resized and centred.

| Slug | Source dims | Flag |
|---|---|---|
| taj | 522×383 | OK |
| marriott | 544×384 | OK |
| hyatt | 1280×720 | OK |
| sheraton | 688×370 | OK |
| itc-hotels | 400×400 | OK (borderline) |
| holiday-inn | 618×358 | OK |
| **lemon-tree** | **237×139** | **HIDDEN** (`hidden: true` in clients.ts). Only 7 of the 8 logos render on the site. |
| club-mahindra | 554×554 | OK |

### Fonts (5 files, 108 KB)

Self-hosted WOFF2 from the `@fontsource/*` npm packages (open-source, repackaged Google Fonts):

- `public/fonts/cormorant-garamond-600.woff2`
- `public/fonts/cormorant-garamond-700.woff2`
- `public/fonts/open-sans-400.woff2`
- `public/fonts/open-sans-600.woff2`
- `public/fonts/ibm-plex-sans-600.woff2`

Phase 1 wires these via `next/font/local` to `--font-display`, `--font-sans`, `--font-label`.

### Catalogue

- `public/catalogue/atithi-catalogue.pdf` — brochure v3 (12.2 MB), copied as-is. Under the 15 MB cap; no compression step needed. (If we ever need to shrink it further, qpdf or ghostscript would be the tool, both absent on this host — flag for later.)

### Still TODO(client) and still blocking later phases

- **Atithi + SMERA logos as SVG**, and a square icon-safe mark for favicon and app icons.
- **Real project photos** and **mock-up room photos** (replaces every "Concept visualisation" chip with a photographed result as they arrive).
- **Lemon Tree logo** at usable resolution (or we drop it).
- **Written OK from each hotel brand** to show their logo on a public Atithi page.
- **Domain, dedicated email, full address, map pin, WhatsApp number, service area, min room count, typical timelines, response-time promise** — see `_open-questions.md`.

