Phase 1 reviewed on localhost:3000. The foundation is solid (tokens, fonts, concept chip, arch image, styleguide, routes, no console errors). Fix the items below first (Phase 1b), then build Phase 2 (Catalogue). Use the ui-ux-pro-max skill (fallback frontend-design). Work only in Atithi/Website. Do not run npm run build while npm run dev is running.

PHASE 1b: FIXES

1. Mobile menu is broken. At 390 px, tapping the hamburger shows only a header-height strip ("MENU" with a close button). The nav links are not visible, the logo area has a grey block over it, and the page behind stays fully visible. Make it a full-height panel under the header: ivory background, large Cormorant links (Products with an expandable list of all 9 categories, How we work, Who we serve, Design, About), a primary "Get a quotation" button and the phone number at the bottom. Trap focus, close on Escape and on link tap, lock body scroll, keep data-lenis-prevent and overscroll-contain on the panel. No grey overlay over the logo.

2. Mega menu and mobile list show only 8 categories (Doors & Safety is missing from the link list). Render all 9, in blueprint order, on desktop and mobile. Add a test that counts 9 links.

3. Cutaway crops are not clean. On /products/flooring the image still shows a stray vertical leader line at the top, a small maroon square in the top-left corner, and the bottom is clipped. Re-crop all 9 cutaways tighter so only the isometric room is in frame, with no leader line, no maroon fragment and no label remnants. Check every one of the nine by viewing it. Fix in scripts/extract-brochure-images.mjs.

4. Desktop was not verified. Check every page at 1440 px wide as well as 390 px (resize the real viewport and take screenshots). Report any layout issue you find (header with mega menu open, footer columns, hero spacing).

5. The home page is a Phase 1 placeholder, which is fine. Do not build Phase 3 yet.

PHASE 2: CATALOGUE

Build from data in src/data/categories.ts. No hard-coded copy in components.

A. /products index
- Page header (Kicker "THE CATALOGUE", H1 "One partner, nine categories.", one calm intro line).
- Filter chips by room zone: All, Floor, Ceiling and walls, Room, Bath. Add a `zone` field to each category in the data (01 Floor, 02 and 03 Ceiling and walls, 04 to 06 Room, 07 Bath, 08 and 09 Room). Filtering is client-side, keyboard accessible, and keeps the URL in sync (?zone=bath).
- Grid of 9 category cards: big gold number, Cormorant title, one line, the 4 product group names, hero image (640 px variant) with the Concept visualisation chip, whole card links to the category. Maroon number panel in the split style from the brochure.
- Closing band: "Not sure where to start?" with Get a quotation and Call buttons.

B. /products/[slug] template (all 9 pages, from data)
1. Hero: maroon split panel on the left (big gold number, title, one line, list of product groups), arch image of the category hero on the right with the Concept chip. Breadcrumb above.
2. **RoomCutaway** component (src/components/category/RoomCutaway.tsx): the cutaway image with pins positioned in % from `cutaway.hotspots`. Each pin is a real button with an aria-label. Click or Enter opens a small card (product group name, 2 to 3 variants, "See in the range" scrolls to that group using list.scrollTo or an anchor, never scrollIntoView on a sticky layout). Only one card open at a time, Escape closes, click outside closes. Below 640 px, replace pins with a tappable list of the groups. Pins start from the TODO(review) values; add a dev-only toggle (?debug=pins) that shows pin coordinates and lets me click the image to copy x and y percentages so I can nudge them.
3. Product range: for each group, a card with the product image, serif name, variant line separated by dots. Gold used for rules and numbers only.
4. "Supplied and installed by Atithi" strip: the 3 partner promises (dedicated team, mock-up room first, room-wise quotation).
5. Add to quote: a button that saves the category to localStorage key `atithi.quote.categories` (try/catch, a tiny useQuoteSelection hook, no crash if storage is blocked) and changes to "Added. Review your quotation" linking to /quote. On phones, show a sticky bottom bar on category pages with "Get a quotation" and a Call icon. Do not hide the floating WhatsApp button behind it.
6. FAQ (accordion, accessible) from `faqs[]`. Use honest placeholder answers only where facts are known; otherwise write the question and mark the answer `TODO(client)` in data and render nothing for unanswered ones (do not show TODO text on the page).
7. Previous and next category links.

C. SEO per category page: unique title and meta description from data, canonical, OpenGraph image (category hero), BreadcrumbList JSON-LD, Service JSON-LD (name, provider Atithi by SMERA, areaServed left as TODO(client) and omitted if empty), FAQPage JSON-LD only for answered FAQs. Add all 9 slugs to sitemap.ts.

D. Copy rules: no em dashes, no filler words from the banned list, no prices, every AI render carries the Concept visualisation chip, alt text describes the product ("Wooden flooring planks in a hotel room", not "image").

E. Checks before you report back (stop the dev server before building)
- npm run build passes with 9 static category pages and /products.
- Visit all 9 category pages and /products at 1440 px and 390 px. Take a screenshot of each category page at both widths and open at least three of them yourself. Confirm: cutaway crops are clean, pins sit on the right objects, the card opens and closes by mouse and keyboard, the sticky bar does not cover content, the mobile menu works.
- Console has no errors or hydration warnings.
- Lighthouse or equivalent: report performance, accessibility and SEO for /products/flooring on mobile.
- Commit with a clear message.

Then summarise what was built, what you could not finish, and the pin positions that most need my review. Stop before Phase 3.
