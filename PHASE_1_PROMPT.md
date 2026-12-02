# Atithi: Phase 0.5 + Phase 1 prompt (paste into Claude Code)

Claude Code is open on `Atithi/`. Project root is `Atithi/Website/`. Assets live in the other folders of `Atithi/` (read-only).

---------------------------------------------------------------------

Approved: your Step 1 outputs (`content/_site-facts.md`, `content/_asset-inventory.md`, `content/_open-questions.md`). Decisions:
- **Ceilings and Walls ship as two separate categories** (02 Ceilings, 03 Walls), so 9 category pages in total. `ceilings-walls-hero.png` is only a spare.
- Keep your section C defaults, with one change: **no em dashes anywhere in site copy**. Write the Clients header as "Hotels that worked with our group companies, SMERA and Aasna Urza" (comma, not dash). Keep the two brochure disclaimer sentences verbatim underneath.
- Missing client answers stay as `TODO(client)` in the data files. Never guess. Use the phone +91 81264 75070 for Call and WhatsApp for now, and `smerasolar@gmail.com` as a placeholder email.
- Do not ship anything from `Testimonials/`, `10_Old-Product-Photos/`, `Card/` or the low-res `12_Reference-Photos/`.

Use the **ui-ux-pro-max** skill before building any UI (fall back to **frontend-design** if it is missing). Follow the blueprint PDF for design tokens, motifs and copy rules. Work only inside `Atithi/Website/`. Never edit the originals in `Atithi/`.

## PHASE 0.5: Asset prep (do first, then show me a summary before Phase 1)

1. Initialise the project in `Atithi/Website/`: `package.json`, `npm i sharp ffmpeg-static pdfjs-dist` (Node only, no Homebrew, no poppler). Add `.gitignore` (node_modules, .next, out, .DS_Store) and `git init`.
2. `scripts/optimize-images.mjs`: copy from `../01_Flooring` ... `../08_Doors-and-Safety` and `../09_Lifestyle-Photos` into `public/images/...` using the layout in your inventory, as WebP, long edge capped at 2400 px (quality about 82), plus a 640 px width variant for cards. Rename to the clean slugs in your proposed layout. Split ceilings and walls into `02-ceilings` and `03-walls` so categories are numbered 01 to 09 in the blueprint order. Print a table of source file, output file and size.
3. `scripts/extract-brochure-images.mjs`: using `pdfjs-dist` + `sharp`, render the brochure (`../11_Documents/Atithi_by_SMERA_Brochure_for_Canva_v3.pdf`, or whichever is the latest version) pages to PNG at high DPI and crop out:
   - the 9 isometric cutaways (check pages in your inventory; confirm by looking at the rendered pages, since page numbers may shift now that Walls is separate),
   - the 6 material tiles (p.25),
   - the 3 concept rooms (p.24), or use the lifestyle stand-ins and tell me which you chose.
   Save to `public/images/cutaways`, `materials`, `concepts`. Show me one contact sheet image of the results so I can check the crops.
4. Fonts: download Cormorant Garamond 600/700, Open Sans 400/600 and IBM Plex Sans 600 as WOFF2 into `public/fonts/` (from the Google Fonts open-source repos or npm `@fontsource` packages).
5. Logos: copy `00_Brand/atithi-logo.png` and `company-logo.png` into `public/images/logo/`, generate a temporary favicon set, and mark `TODO(client): SVG`. Normalise the 8 client logos from `00_Brand/Client-Logos/` to a consistent 240x120 monotone-friendly WebP (2x), without redrawing or altering the marks. Flag the low-res ones.
6. Copy the latest brochure PDF to `public/catalogue/atithi-catalogue.pdf` (compressed if it is over 15 MB).
7. Update `content/_asset-inventory.md` with what changed. Stop and show me the summary and the contact sheet.

## PHASE 1: Foundation (after I say "go")

Create and show a checklist, then build:

**Project and tokens**
- Next.js 15 App Router + React 19 + TypeScript 5 + Tailwind v4, `output: 'export'`, `images.unoptimized: true`.
- `src/app/globals.css` with the `@theme` tokens from blueprint Part 3 (maroon, gold, walnut, ivory, sand, line, ink). Gold is never used for body text.
- `next/font/local` for the three fonts, wired to `--font-display`, `--font-sans`, `--font-label`.

**UI primitives** (`src/components/ui`): Button (primary maroon with ivory text, secondary, ghost), Card, Badge, **ConceptChip** (gold-outlined pill reading "Concept visualisation", used on every AI/3D render), **ArchImage** (CSS mask arch frame), Kicker (IBM Plex Sans uppercase label), SectionHeader, Container, and a reveal/stagger motion wrapper (Framer Motion LazyMotion + `m`, respecting `prefers-reduced-motion`). Add Lenis smooth scroll provider.

**Styleguide**: `/styleguide` page showing colours, type scale, every primitive and a sample arch image with the concept chip.

**Data files** (`src/data`), filled from `content/_site-facts.md` with no invented facts, `TODO(client)` for unknowns: `site.ts` (BRAND, CONTACT, SOCIALS, WA_MESSAGES), `categories.ts` (9 categories with groups, variants, image paths, empty `cutaway.hotspots`, FAQs as placeholders marked TODO), `process.ts`, `segments.ts`, `why.ts`, `partner.ts`, `clients.ts` (with the two verbatim disclaimer sentences), `concepts.ts`, `materials.ts`, `faqs.ts`, `quote.ts`.

**Layout**
- Header: logo, Products mega menu (9 categories with 400x400 hero thumbnails), How we work, Who we serve, Design, About, primary "Get a quotation" button, phone visible on desktop. Mobile menu with focus trap and `data-lenis-prevent` on the panel.
- Footer (walnut background): sitemap links, contact, SMERA group note, privacy and terms links.
- Floating Call + WhatsApp buttons (WhatsApp links use `src/lib/whatsapp.ts` with pre-filled messages from `WA_MESSAGES`).
- Simple **enquiry modal** (name, phone, property type, message) that posts to `NEXT_PUBLIC_LEAD_ENDPOINT` (Google Apps Script) with a thank-you state. Create `scripts/lead-capture.gs` and a `.env.example`. If the endpoint is unset, log to console and show the thank-you state in dev.
- `src/lib`: `cn`, `lead`, `utm`, `whatsapp`, `schema` (stubs for Organization and LocalBusiness JSON-LD).
- Placeholder routes so the nav never 404s: `/`, `/products`, `/products/[slug]` (generateStaticParams from data), `/process`, `/hotels/[type]`, `/design`, `/clients`, `/about`, `/quote`, `/contact`, `/privacy`, `/terms`, 404, `sitemap.ts`, `robots.ts`. Each placeholder uses the real header, footer and a SectionHeader only. Real pages come in later phases.

**Rules**
- Copy follows the blueprint rules: no em dashes, no filler words from the banned list, no prices, "Atithi Devo Bhava" used sparingly.
- Do not run `npm run build` while `npm run dev` is running.
- Never hard-code content in components; read from `src/data`.

**Checks before you report back**
- `npm run build` passes (with dev server stopped), no TypeScript errors, no console errors.
- Check `/`, `/styleguide`, `/products/flooring` at **1440 px and 390 px** (take screenshots): header and mega menu, mobile menu, floating buttons, modal opens, scrolls and closes, keyboard focus is visible, gold text never used for body copy.
- Commit with a clear message.

Then summarise what was built, anything you could not do, and the list of `TODO(client)` items now blocking later phases. Stop and wait for me before Phase 2.

---------------------------------------------------------------------
