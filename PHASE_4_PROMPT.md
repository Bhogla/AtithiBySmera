Phase 3 reviewed from your Playwright screenshots in scratch/shots (the dev server was not running when I tried localhost:3000, so I could not click through live). What looks good: the home page runs in the right order with all 13 sections, the cutaways on category pages are now clean with pins on the objects, the mobile menu is a full panel with all 9 categories, and /products/walls reads well. Fix the Phase 3b items first, then build Phase 4 (Supporting pages). Use the ui-ux-pro-max skill (fallback frontend-design). Work only in Atithi/Website. Do not run npm run build while npm run dev is running.

PHASE 3b: FIXES

1. **"3 Issues" badge.** The Next.js dev overlay shows a red "3 Issues" badge in scratch/shots/390-mobile-menu-open.jpg. Open it, find all 3 (hydration, key warnings, image warnings, console errors, anything), fix them and tell me what they were. Then confirm the badge is gone on /, /products, /products/flooring and with the mobile menu open at 390 px.
2. **Footer contrast.** In the footer (walnut background) the bottom row, phone, email, "Privacy" and "Terms" links, look dim, and some appear dark red on brown. Check every footer text and link colour against WCAG AA (4.5:1 for small text) and fix with ivory or sand tones. Gold only for headings and rules.
3. **Home page length.** The home page is about 11,000 px tall at 1440 px. Do a trim pass: tighten vertical padding between sections (about 20 percent less), and keep the page rhythm of ivory, sand and maroon bands. Do not remove sections.
4. **Dev server.** Start the dev server again at the end and leave it running on port 3000 when you finish, so I can check it live. Tell me the URL.

PHASE 4: SUPPORTING PAGES

Replace the placeholders. All copy from src/data/*, written to the tone and copy rules (no em dashes, no banned filler, no prices, no invented projects, rooms, years or reviews, every AI render carries the Concept visualisation chip). Each page gets its own title, description, canonical, OpenGraph and BreadcrumbList JSON-LD. Add every route to sitemap.ts. End every page with the shared quote CTA band.

1. **/process** (How we work). Hero with the title "From drawing to handover." and one calm intro. Six steps in full detail as alternating image and text rows (use process.ts: title, line, detail), step numbers in gold. Step 3, Mock-up room, gets its own highlighted maroon panel explaining what a mock-up room is and why it comes first (one finished sample room for approval before full production). Use `process/manufacture-sourcing.webp` and `process/install-handover.webp` for steps 4 and 6, with the chip. Add a "What we need from you" checklist built only from facts in the brochure (room count, brand standards, budget, opening date, drawings if available). Add a "Typical timeline" block that shows only if timelines exist in data; otherwise render nothing (keep TODO(client)).

2. **/hotels/[type]** (5 pages from segments.ts). Each page: hero with the segment image and chip, a short intro from the segment line, "What these properties need" (3 to 4 points from `needs`), "Suggested categories" (cards linking to the matching category pages, taken from `suggested`), a mini process strip, FAQ (only answered questions), and the quote CTA that pre-fills the property type in the enquiry modal and in the WhatsApp message. generateStaticParams for all 5. Homestays & pilgrimage lodges should mention Uttarakhand hill routes, nothing more specific than the brochure says.

3. **/design.** Title "Rooms we are ready to build." Three concept rooms as large arch-framed images with the chip and the brochure line "Concept visualisations created by Atithi to show our design direction." Below, "Materials we design with": the six material tiles with captions and one line each (from materials.ts). Add the colour palette row (Maroon, Antique Gold, Walnut, Warm Ivory, Soft Sand) with names only, no hex codes shown. No claim that any room is built.

4. **/clients.** Header "Hotels that worked with our group companies, SMERA and Aasna Urza" (comma, no dash). Logo grid (7 visible, Lemon Tree hidden). The two brochure disclaimer sentences verbatim underneath. A short "How Atithi relates to SMERA and Aasna Urza" block using only the sentence in the brochure ("Atithi brings the same team and standards to hotel room interiors.") plus `TODO(client)` for anything more. Do not imply Atithi completed projects for these hotels.

5. **/about.** Atithi Devo Bhava story (what the name means, in two short paragraphs), Vision, Mission, the five Values as a numbered row, "Part of SMERA" block with the group note. If a chandelier or arch motif is used, keep it subtle: a gold arch frame drawing around the story image, respecting reduced motion. No founder quote or bio (not in the files). Leave the by-line out.

6. **/contact.** Address block (city, phone, email from site.ts; show full address and map only if present, otherwise show city only), click-to-call, WhatsApp, email, and a **site visit request** form (name, phone, property name, city, property type, preferred month, message) posting through lib/lead.ts to NEXT_PUBLIC_LEAD_ENDPOINT with a thank-you state. If a map pin is missing, do not embed a map; leave a single TODO(client) comment in code.

7. **Legal and system pages.** /privacy and /terms written plainly for a B2B enquiry site (what the enquiry form collects, how it is used, how to ask for removal, contact email). Mark both with a visible "Draft, to be reviewed before launch" note in a code comment, not on the page. Improve the 404 page with links to Products, How we work and Get a quotation.

8. **Catalogue download.** Add /catalogue (a normal indexable page) with a cover preview (page 1 of the brochure rendered to WebP), a short description, and a Download button for /catalogue/atithi-catalogue.pdf. The name + phone capture is optional: show a small form "Tell us who is downloading (optional)" that submits to the lead endpoint with source=catalogue, and always allows the download whether or not the form is filled. Link it from the footer and the home hero.

9. **Header and footer.** Add Design and About to the footer if missing, and make sure nav active states highlight the current section.

CHECKS before you report back (stop the dev server before building)
- npm run build passes with all static pages generated.
- Playwright screenshots at 1440x900 and 390x844 of /process, all 5 /hotels pages, /design, /clients, /about, /contact, /catalogue, /privacy, /terms and the 404, saved to scratch/shots/. Open at least 8 of them yourself and confirm no overflow, no tiny tap targets, chip on every AI render, readable contrast.
- Submit the contact form and the catalogue form with the endpoint unset and confirm the thank-you state and no console errors.
- No Next.js issues badge, no console errors or hydration warnings on any page.
- Commit with a clear message.

Then summarise, list what is still blocked by TODO(client), start the dev server on port 3000 and leave it running, and stop before Phase 5 (Quote Planner).
