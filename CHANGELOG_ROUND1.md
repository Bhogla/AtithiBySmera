# Content changes — Round 1

## Changed occurrences of "hotel" → hospitality / guest-room wording

| File | Before | After |
|------|--------|-------|
| `src/data/heroJourney.ts:44` | `ATITHI BY SMERA · HOTEL ROOM INTERIORS` | `ATITHI BY SMERA · HOSPITALITY INTERIORS` |
| `src/data/heroJourney.ts:45` | `Every room, ready for the best.` | `Every room, ready for the guest.` |
| `src/data/heroJourney.ts:46` | `everything a hotel room needs` | `everything a guest room needs` |
| `src/data/heroJourney.ts:30` | `from the hotel entrance` | `from the entrance` |
| `src/data/heroJourney.ts:95` | `hotel-grade materials` | `hospitality-grade materials` |
| `src/data/site.ts:13` | `everything a hotel room needs` | `everything a hospitality project needs` |
| `src/data/site.ts:27` | `smerasolar@gmail.com` | `info@atithibysmera.com` |
| `src/data/site.ts:43` | `hotel room interiors project` | `hospitality interiors project` |
| `src/data/site.ts:47` | `for a hotel project` | `for a hospitality project` |
| `src/data/clients.ts:29` | `Hotels that worked with` | `Hospitality brands that worked with` |
| `src/data/clients.ts:33` | `Hotels that have worked with … hotel room interiors` | `Hospitality brands that have worked with … hospitality interiors` |
| `src/data/why.ts:7` | `Hotel-grade materials` | `Hospitality-grade materials` |
| `src/data/process.ts:28` | `hotel-grade suppliers` | `hospitality-grade suppliers` |
| `src/data/categories.ts:110` | `daily hotel use` | `daily guest-room use` |
| `src/data/categories.ts:154` | `Hotel furniture made to your room drawings` | `Guest-room furniture made to your drawings` |
| `src/data/categories.ts:198` | `Complete hotel bathrooms` | `Complete guest-room bathrooms` |
| `src/app/layout.tsx:15` | `Hotel room interiors, floor to ceiling` | `Hospitality interiors, floor to ceiling` |
| `src/app/layout.tsx:19` | `Hotel room interiors brand from Dehradun … hotel room needs` | `Hospitality interiors from Dehradun … guest room needs` |
| `src/app/page.tsx:18` | `Hotel room interiors, floor to ceiling` | `Hospitality interiors, floor to ceiling` |
| `src/app/page.tsx:20` | `everything a hotel room needs` | `everything a guest room needs` |
| `src/app/page.tsx:23` | `Hotel room interiors` | `Hospitality interiors` |
| `src/app/products/page.tsx:11` | `hotel room interiors, supplied` | `hospitality interiors, supplied` |
| `src/app/products/page.tsx:25` | `Everything a hotel room needs` | `Everything a guest room needs` |
| `src/app/products/page.tsx:37` | hardcoded `tel:+918126475070` | `CONTACT.phoneHref` from config |
| `src/app/products/[slug]/page.tsx:28` | `Hotel ${title}` | `Hospitality ${title}` |
| `src/app/products/[slug]/page.tsx:52` | `for hotels` | `for hospitality projects` |
| `src/app/products/[slug]/page.tsx:129` | `Concept of a hotel room` | `Concept of a guest room` |
| `src/app/products/[slug]/page.tsx:145` | `cutaway of a hotel room` | `cutaway of a guest room` |
| `src/app/products/[slug]/page.tsx:167` | `for hotel rooms` | `for guest rooms` |
| `src/app/clients/page.tsx:13` | `Hotels that worked with … hotel room interiors` | `Hospitality brands that worked with … hospitality interiors` |
| `src/app/clients/page.tsx:68` | `hotel room interiors` | `hospitality interiors` |
| `src/app/about/page.tsx:57` | `hotel suite` (alt) | `guest suite` |
| `src/app/about/page.tsx:70` | `partner hotels across India trust` | `partner hospitality projects across India trust` |
| `src/app/about/page.tsx:79` | `hotel-grade room interiors` | `hospitality-grade room interiors` |
| `src/app/about/page.tsx:111` | `hotel room interiors` | `hospitality interiors` |
| `src/app/design/page.tsx:77` | `in busy hotels` | `in busy hospitality spaces` |
| `src/components/sections/HomeHero.tsx:22` | `Hotel room interiors` | `Hospitality interiors` |
| `src/components/sections/HomeHero.tsx:73` | `hotel suite` (alt) | `guest suite` |
| `src/components/sections/TrustStrip.tsx:18` | `Hotels that have worked … hotel room interiors` | `Hospitality brands that have worked … hospitality interiors` |
| `src/components/sections/WhyAtithi.tsx:14` | `Why hotels choose` | `Why hospitality projects choose` |
| `src/components/sections/HomeFaqs.tsx:16` | `What hotel owners ask first` | `What property owners ask first` |
| `src/components/sections/MaterialsStrip.tsx:13` | `in busy hotels` | `in busy hospitality spaces` |
| `src/components/hero/RoomJourneyHero.tsx:330` | `Hotel room interiors` | `Hospitality interiors` |
| `src/components/hero/RoomJourneyHero.tsx:332` | `ready for the best` | `ready for the guest` |
| `src/components/hero/RoomJourneyHero.tsx:334` | `everything a hotel room needs` | `everything a guest room needs` |
| `src/components/hero/RoomJourneyHero.tsx:344` | `hotel at dusk` (alt) | `property at dusk` |
| `src/components/category/ProductsIndex.tsx:74` | `hotel room` (alt) | `guest room` |
| `public/room-build/manifest.json:20` | `Hotel overview` | `Property overview` |
| `scripts/extract-hero-frames.mjs:33` | `Hotel overview` | `Property overview` |
| `src/lib/schema.ts:10` | `telephone: CONTACT.phone` (single) | `telephone: CONTACT.phones.map(…)` (array of both) |

## Occurrences of "hotel" deliberately KEPT

| File | Text | Reason |
|------|------|--------|
| `src/app/hotels/[type]/page.tsx` | `/hotels/` in URLs | Rule (f): do not rename routes or slugs |
| `src/app/sitemap.ts` | `/hotels/` in URLs | Rule (f): URL slug |
| `src/data/nav.ts` | `mega: 'hotels'`, `MEGA_HOTELS`, `href: /hotels/` | Internal code identifiers and URL slugs |
| `src/data/segments.ts:16–19` | `slug: 'business-hotels'`, `title: 'Business hotels'`, intro text | Rule (b): "Business hotels" is one item in a list of customer types |
| `src/data/concepts.ts:19–20` | `slug: 'boutique-hotel-lobby'`, `title: 'Boutique hotel lobby'` | Rule (c): name of a specific concept visualisation that depicts a hotel lobby |
| `src/data/clients.ts:17` | `name: 'ITC Hotels'` | Rule (c): real brand name |
| `src/data/clients.ts:21` | `name: 'Leisure Hotels'` | Rule (c): real brand name |
| `src/components/layout/Header.tsx` | `'hotels'` type literals, `MEGA_HOTELS` | Internal code identifiers only, never rendered as text |
| `src/components/layout/MobileMenu.tsx` | `'hotels'` state, `MEGA_HOTELS` | Internal code identifiers only |
| `src/components/sections/SegmentsSection.tsx:17` | `href={/hotels/${s.slug}}` | URL slug |

## Other changes

| Change | Details |
|--------|---------|
| Hero k1 kicker | `HOTEL ROOM INTERIORS` → `HOSPITALITY INTERIORS` |
| Hero k1 heading | `Every room, ready for the best.` → `Every room, ready for the guest.` |
| TrustStrip sister concerns | Added ` (sister concerns)` after "SMERA and Aasna Urza", nowrap, 70% opacity |
| Contact: new phone | `+91 97192 95383` added as primary; existing `+91 81264 75070` kept as secondary |
| Contact: email | `smerasolar@gmail.com` → `info@atithibysmera.com` everywhere |
| Contact: both numbers shown | ContactBand, contact page, footer now list both numbers |
| Contact: JSON-LD | `telephone` now an array of both numbers, email updated |
| Floating CTA buttons | Unchanged — still point to existing number (no redesign) |
| Header call button | Unchanged — no redesign |

## Slugs containing "hotel" (NOT changed, per rule f)

- `/hotels/[type]` — the entire segment route
- `/hotels/business-hotels`
- Concept slug `boutique-hotel-lobby`

## Images containing the word "hotel"

- No image files found containing the word "hotel" in their filename or visible text. All concept images use descriptive names like `mountain-resort-suite.webp`.
