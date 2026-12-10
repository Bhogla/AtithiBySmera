# Content changes — Round 2

## Change A: "Doors & Safety" → "Doors & Windows"

| What | Details |
|------|---------|
| Category title | `Doors & Safety` → `Doors & Windows` |
| One-line | `Secure entrances and the safety equipment every property needs.` → `Secure entrances and the windows that frame every view.` |
| Fire safety group **removed** | slug `fire-safety`, variants Smoke detectors / Fire extinguishers |
| Windows & frames group **added** | slug `windows-frames`, variants Sliding windows / Aluminium frames / UPVC frames |
| Fire-rated variant | Kept — moved to Room doors variants (was already there) |
| Hotspot | `fire-safety` → `windows-frames` (label "Windows & frames") |
| Image `fire-safety.webp` | Moved to `delete/fire-safety.webp` |
| New image `windows-frames.webp` | W01 with white background removed, glass panes alpha ~0.15. Sizes: 1600, 800, 480 |
| Slug `doors-safety` | **Unchanged** (per rule: do not rename routes or slugs) |

### Files changed

| File | Change |
|------|--------|
| `src/data/categories.ts` | Title, oneLine, hotspot, groups (fire-safety → windows-frames) |
| `public/images/categories/09-doors-safety/windows-frames.webp` | New (1600×900, 79 KB) |
| `public/images/categories/09-doors-safety/windows-frames-800.webp` | New (800×450, 34 KB) |
| `public/images/categories/09-doors-safety/windows-frames-480.webp` | New (480×270, 18 KB) |
| `delete/fire-safety.webp` | Moved from `public/images/categories/09-doors-safety/` |

## Change B: Hospitals added as 6th segment

| What | Details |
|------|---------|
| Slug | `hospitals` |
| Title | `Hospitals` |
| Line | `Patient-friendly interiors built to last.` |
| Intro | Anti-microbial surfaces, warm lighting, layouts for staff access |
| Needs (4) | Anti-microbial surfaces · Restful lighting · Durable flooring · Wayfinding signage |
| Suggested categories | Flooring, Lighting & Electricals, Walls, Doors & Windows |
| FAQs (2) | Anti-microbial materials · Patient comfort vs clinical access |
| Image | HOS1 patient room (`/images/segments/hospitals.webp`) |

### Mega menu

| What | Details |
|------|---------|
| Kicker text | `5 segments` → `6 segments` |
| Grid layout | `grid-cols-5` → `grid-cols-3` (3×2) |

### Home page segments grid

| What | Details |
|------|---------|
| Grid layout | `xl:grid-cols-5` removed (stays `lg:grid-cols-3`, wraps 3×2) |

### Files changed

| File | Change |
|------|--------|
| `src/data/segments.ts` | Added Hospitals entry (6th) |
| `src/components/layout/Header.tsx` | Kicker "6 segments", grid-cols-3 for hotels mega |
| `src/components/sections/SegmentsSection.tsx` | Removed xl:grid-cols-5 |

### New images

| File | Size |
|------|------|
| `public/images/segments/hospitals.webp` | 1600×900, 98 KB |
| `public/images/segments/hospitals-960.webp` | 960×540, 43 KB |
| `public/images/segments/hospitals-480.webp` | 480×270, 13 KB |
| `public/images/segments/hospitals-thumb-480.webp` | 480×480, 20 KB |
| `public/images/segments/hospitals-thumb-240.webp` | 240×240, 6 KB |
| `public/images/segments/hospitals-waiting.webp` | 1600×901, 108 KB |
| `public/images/segments/hospitals-waiting-960.webp` | 960×540, 50 KB |
| `public/images/segments/hospitals-waiting-480.webp` | 480×270, 16 KB |
| `public/images/segments/hospitals-waiting-thumb-480.webp` | 480×480, 17 KB |
| `public/images/segments/hospitals-waiting-thumb-240.webp` | 240×240, 6 KB |
| `public/images/segments/hospitals-corridor.webp` | 1600×900, 59 KB |
| `public/images/segments/hospitals-corridor-960.webp` | 960×540, 27 KB |
| `public/images/segments/hospitals-corridor-480.webp` | 480×270, 9 KB |
| `public/images/segments/hospitals-corridor-thumb-480.webp` | 480×480, 16 KB |
| `public/images/segments/hospitals-corridor-thumb-240.webp` | 240×240, 5 KB |

## Automatically updated (no manual changes needed)

These files derive their content from SEGMENTS or CATEGORIES arrays and picked up the changes automatically:

- `src/data/nav.ts` — MEGA_HOTELS, FOOTER_SECTIONS
- `src/app/sitemap.ts` — segment URLs
- `src/app/hotels/[type]/page.tsx` — generateStaticParams
- `src/components/layout/MobileMenu.tsx` — mobile hotels list
- `src/components/contact/SiteVisitForm.tsx` — property type dropdown
- `src/components/layout/EnquiryModal.tsx` — property type dropdown

## Verification

- TypeScript `tsc --noEmit`: pass
- Production build `npm run build`: pass (6 hotel paths generated)
- Browser: Doors & Windows category page, Hospitals segment page, home page, footer, mega menu all verified
- Console: no errors
