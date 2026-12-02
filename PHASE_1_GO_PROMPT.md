Phase 0.5 reviewed. Good work overall. I looked at the contact sheet and content/_asset-inventory.md. Fix the 6 items below first (short), then go straight into Phase 1 exactly as written in PHASE_1_PROMPT.md (section "PHASE 1: FOUNDATION"). Do not wait for another "go".

FIXES (Phase 0.5b)

1. Cutaways are whole brochure pages. Each file currently includes the maroon side panel, the brochure's own labels, leader lines and page footer. That will clash with our interactive RoomCutaway pins. Re-render pages 6, 8, 10, 12, 14, 16, 18, 20, 22 at higher DPI (about 3x) and crop to the isometric room only, inside the room box so no baked labels or leader lines remain. Export at about 1800 px wide (or the largest the crop allows) to public/images/cutaways/NN-slug.webp. Keep the old full-page versions in scratch/ only. For each cutaway, also write the approximate pin anchor for every product group (x, y in %) into src/data/categories.ts as the initial cutaway.hotspots. Read the position of each brochure label's leader-line endpoint on the rendered page to get these. Mark them TODO(review) so I can nudge them.

2. Concept images are mislabelled. The three files in public/images/concepts/ are lifestyle renders renamed with brochure caption names, and they do not match brochure page 24. On p.24 the large image is "Mountain resort suite" (daytime, window with mountain view), the top-right is "Evening suite lighting" (dusk) and the bottom-right is "Boutique hotel lobby". Re-render page 24 at high DPI and crop the three real images (without captions) into public/images/concepts/mountain-resort-suite.webp, evening-suite-lighting.webp and boutique-hotel-lobby.webp. If a crop is too small to use at 1200 px wide, say so and keep the lifestyle render as a stand-in, but then name the file and data entry by what it actually shows and never use a brochure caption that does not match. Remove public/images/design/moment-*.webp duplicates. The /design page should read from src/data/concepts.ts.

3. Material tiles. Re-crop the six tiles from page 25 to the object only (no baked "Walnut & Oak" caption; the site will set the caption in Cormorant Garamond). Keep 800 px wide WebP, ivory background.

4. Lemon Tree logo is 237x139. Do not show it on the site. Keep the file, set `hidden: true` in clients.ts with a TODO(client) note, and tell me when only 7 logos are rendered.

5. Housekeeping. Add scratch/ to .gitignore. Move every file whose name starts with an underscore (the _page-24 and _page-25 reference WebPs) out of public/ into scratch/, so they do not ship. Do not commit the 30 brochure page PNGs. Re-run the scripts via npm so the fixes live in scripts/*.mjs, not as one-off commands. Update content/_asset-inventory.md.

6. Contact sheet. Regenerate scratch/contact-sheet.webp for cutaways, concepts and materials and open it yourself to confirm the crops before moving on. Do not ask me to review it, but describe in two lines what you saw.

Then run Phase 1 as written in PHASE_1_PROMPT.md. Use the ui-ux-pro-max skill (fallback frontend-design). When Phase 1 is done, give me the report and the list of TODO(client) items, and stop before Phase 2.
