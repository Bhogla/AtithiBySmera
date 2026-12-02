Phase 2 reviewed on localhost:3000 at 1440 px. The catalogue is in good shape: /products with zone chips and 9 cards, category pages with the maroon split hero, arch image, product range, no console errors. Fix the items in Phase 2b first, then build Phase 3 (Home page). Use the ui-ux-pro-max skill (fallback frontend-design). Work only in Atithi/Website. Do not run npm run build while npm run dev is running.

PHASE 2b: FIXES

1. Cutaway image is still dirty (third time, so change the approach). On /products/flooring the image still shows: a stray maroon rectangle in the top-left, a dark red leader line coming from the top, baked-in leader lines and small white pin dots from the brochure at the bottom, beige side bands on the left and right, and our gold pins sitting next to the brochure's baked dots (duplicate, misaligned pins). Cropping the brochure page cannot remove baked lines that cross the room.
   New approach: use the clean isometric hero render of each category (the `hero.webp` in public/images/categories/NN-slug/, the same images used on the /products cards, which have no labels or lines) as the cutaway base image. Point `cutaway.image` in categories.ts to those files and stop using public/images/cutaways/*. Remove public/images/cutaways/ and the cutaway extraction step from the scripts (keep the page-24 and page-25 steps).
   Where a category hero is not an isometric room (check all 9 by viewing them), say which ones and use the closest clean room render from that category folder.
   Re-place every pin on the new image: put pins on the visible object for each product group (e.g. tiles on the marble floor, wooden flooring on the planks, carpets on the rug, floor heating on the heating mat). Store x and y in % in categories.ts. The ?debug=pins mode must still let me click the image to copy x and y. After placing, view all 9 pages and confirm each pin is on the right object. Tell me which pins you are least sure about.

2. Equal card heights on /products. Cards in the same grid row currently have different heights (Ceilings is taller because it lists 6 groups). Use equal-height rows, and clamp the product-group line to 2 lines on the card (full list stays on the category page).

3. Category hero panel has dead space. On /products/flooring the maroon panel is much taller than its content (large empty maroon area under the buttons) because it stretches to the arch image height. Align content to the vertical centre, or reduce the arch height on desktop so the panel hugs its content. Keep the arch.

4. Real mobile check. The previous responsive checks may not have used a true 390 px viewport. Use Playwright (npm i -D playwright, install chromium) with a 390x844 device viewport and a 1440x900 viewport, and save screenshots to scratch/shots/. Verify: mobile menu opens as a full-height panel with all nav links and all 9 categories, closes on link tap and Escape, no grey block over the logo; the pin list fallback appears under 640 px; the sticky quote bar does not cover the floating buttons or the footer. Fix anything you find and tell me what you found.

PHASE 3: HOME PAGE

Replace the placeholder at src/app/page.tsx. All copy comes from src/data/*. Build each section as its own component in src/components/sections/. Use Reveal and stagger on scroll. Alternate backgrounds: ivory, sand, maroon bands. Gold only for rules, numbers, icons and large display text.

1. **Hero (static arch version).** Left: Kicker "ATITHI BY SMERA · HOTEL ROOM INTERIORS", H1 "From bare walls to the first guest.", the existing intro line, two buttons (Get a quotation, Download catalogue linking to /catalogue/atithi-catalogue.pdf). Right: tall ArchImage of the mountain resort suite concept with the Concept visualisation chip and a thin gold arch outline that draws itself on load (SVG stroke animation, respects reduced motion). Build it so Phase 6 can swap the right side for the scroll video without touching the rest.
2. **Trust strip.** Client logos in a quiet row (7 visible, Lemon Tree stays hidden), greyscale at rest, full colour on hover, plus the two verbatim brochure disclaimer sentences in small text beneath. No claim that these hotels are Atithi's clients, as in the brochure.
3. **One partner, nine categories.** Interactive RoomCutaway reused from the category pages, with a category switcher (nine small numbered tabs) so the visitor can flip between the nine room images; pins link to the category page. Pins remain buttons. Mobile uses the list fallback.
4. **Category grid.** 9 cards (reuse the /products card component), heading "From floor to ceiling." and link to /products.
5. **From drawing to handover.** The 6 process steps on a horizontal gold line with numbers; on mobile a vertical line. Highlight step 3 (Mock-up room) with a maroon card and one line saying why. Link to /process.
6. **Who we serve.** 5 property types as cards with segment images (640 px variants) and the one-line description, each linking to /hotels/[slug].
7. **Why Atithi.** 6 reasons in a 3x2 grid with lucide icons and gold numbers.
8. **Design concepts.** Gallery of the 3 concept renders, each with the Concept visualisation chip, and the brochure line "Concept visualisations created by Atithi to show our design direction." Link to /design.
9. **Materials we design with.** The 6 material tiles with Cormorant captions set in HTML (the images have no baked caption).
10. **Atithi Devo Bhava band.** Maroon band. Short story: Atithi means guest; the phrase means the guest is god; it is how we plan every room. Two short sentences, no slogan repetition elsewhere.
11. **Partner with us.** The 3 promises plus an inline quote CTA (opens the enquiry modal) and a "Book a site visit" WhatsApp link.
12. **FAQ.** Accordion from faqs.ts. Show only questions that have a real answer from the facts file. If fewer than 5 are answerable, show those and keep the rest as TODO(client) in data, hidden on the page. Add FAQPage JSON-LD.
13. **Contact band.** Call, WhatsApp, email (placeholder from site.ts), Dehradun. Show address and map only if present in data.

Also:
- Home metadata: title, description, OpenGraph image (the arch hero), Organization JSON-LD with parentOrganization SMERA and LocalBusiness (omit fields that are TODO).
- Header logo is small on desktop. Increase it by about 25 percent and keep it crisp.
- Copy rules: no em dashes, no banned filler words, no prices, no invented projects or numbers, every AI render carries the chip.
- Performance: hero image preloaded (priority), all other images lazy, no layout shift. Report Lighthouse mobile scores for /.

Checks before you report back (stop dev server before building)
- npm run build passes.
- Playwright screenshots of / at 1440x900 and 390x844 with each section visible, saved to scratch/shots/. Open at least 6 of them yourself. Confirm no overflow, no tiny tap targets, no text on busy images without a scrim, focus rings visible.
- No console errors or hydration warnings.
- Commit with a clear message.

Then summarise, list anything blocked by TODO(client), and stop before Phase 4.
