# Open Questions — Part 7 of the Blueprint

Answered where I could from the files; the rest need you or the client.

## A. Answered from the files

| # | Question | Answer (and source) |
|---|---|---|
| A1 | What are the 9 categories, exactly? | **01 Flooring · 02 Ceilings · 03 Walls · 04 Lighting & Electricals · 05 Furniture · 06 Bedding & Linen · 07 Bathroom · 08 Appliances & Amenities · 09 Doors & Safety** (brochure p.2 contents + blueprint p.4). Note: brochure's folder structure merges 02+03 into `02_Ceilings-and-Walls/`, but the catalogue itself keeps them as separate chapters — we ship them as two pages, per the blueprint sitemap. |
| A2 | What are the 5 property segments? | Business hotels · Resorts & retreats · Heritage & boutique · Serviced apartments · Homestays & pilgrimage lodges (brochure p.26 + blueprint p.5). |
| A3 | What are the 6 process steps? | Site visit & brief → Room layout & materials → Mock-up room → Manufacture & sourcing → Room-wise delivery → Install & handover (brochure p.5). |
| A4 | What are the 6 "Why Atithi" reasons? | One point of contact · Built to your drawings · Hotel-grade materials · Planned around your opening · Clear quotations · Installation & support (brochure p.29). |
| A5 | What are the 3 partner promises? | Dedicated project team · Mock-up room first · Room-wise quotation (brochure p.28). |
| A6 | What's the exact client disclaimer? | Verbatim brochure p.27: *"Hotels that have worked with our group companies, SMERA and Aasna Urza. Atithi brings the same team and standards to hotel room interiors."* and *"Logos are trademarks of their respective owners and are shown as clients of SMERA and Aasna Urza."* We re-use these two sentences without rewriting. |
| A7 | Are the brochure interiors real projects? | No. Brochure p.24 self-labels them "Concept visualisations created by Atithi to show our design direction." All renders on the site inherit the **"Concept visualisation"** chip. |
| A8 | What's the brand palette? | Maroon `#5D1918` · Antique Gold `#CF964A` · Walnut `#5B3A24` · Warm Ivory `#F8F3EA` · Soft Sand `#EFE5D6` (brochure p.25 colour chips; blueprint Part 3 adds the full scale). |
| A9 | What fonts? | Cormorant Garamond 600/700 (display) · Open Sans 400/600 (body) · IBM Plex Sans 600 uppercase wide-tracked (labels). Self-hosted WOFF2. |
| A10 | Phone, city, email on file? | +91 81264 75070 · Dehradun, Uttarakhand · `smerasolar@gmail.com` (brochure back cover). |
| A11 | Parent / group companies? | Parent is **SMERA** (Dehradun). Sister company is **Aasna Urza**. Client logos belong to those two companies' past work. |
| A12 | Who's the named person for the site copy? | **Siddharth** (from the brief). |

## B. Questions I still need you (or the client) to answer

Grouped for a single email/WhatsApp to the client.

### B1. Identity & contact (blockers for launch)

1. **Domain name** for the site? (brochure uses `smerasolar@gmail.com`)
2. **Dedicated Atithi email** (e.g. `hello@atithibysmera.com`) — or stay on `smerasolar@gmail.com`?
3. **Full postal address** + a Google Maps pin for `/contact`?
4. **WhatsApp number** — same as +91 81264 75070, or a different handset?
5. **Business hours** for the "Call" and "WhatsApp" affordances (e.g. Mon–Sat, 10:00–19:00 IST)?
6. **Who receives leads** and over which channel (phone / WhatsApp / email), and what's the response-time promise we can publish ("within 24 hours", say)?

### B2. Proof & assets

7. **Any completed hotel projects we can name or photograph?** Any photos we can host, even 3–5 rooms?
8. **Is the mock-up room available to photograph?** (would be the strongest "real" asset on the site)
9. **Logo files**: original SVG of the Atithi wordmark + SMERA mark? A favicon-safe mark would be ideal.
10. **Client logos**: do we have written OK from each hotel brand (Taj, Marriott, Hyatt, Sheraton, ITC, Holiday Inn, Lemon Tree, Club Mahindra, others) to display them on a public Atithi page? If any is restricted, which ones do we drop?

### B3. Scope & commerce

11. **Starting prices per room — show them, or quotation-only?** (Blueprint says no prices; confirming.)
12. **Service area** on the site: Uttarakhand only, North India, or all-India?
13. **Minimum room count** for a project (e.g. "20 rooms and above")?
14. **Typical timelines** we can quote on `/process` — e.g. *"20 rooms, standard build, approx. X weeks"*? Useful on home FAQ.
15. **Catalogue download — gate it with name + phone, or public?**
16. **Payment / commercial terms** we can publish in FAQ (advance %, milestones)?

### B4. Content calls

17. Is **"Atithi by SMERA"** the full name used on first mention, with "Atithi" used thereafter? (That's what I'd default to.)
18. Is "Siddharth" also the **by-line / signature** on a founder-style paragraph on `/about`, or do we leave the About page unsigned?
19. For the **"Atithi Devo Bhava"** band on the home page — one short line explaining the phrase, or a two-sentence story? Any specific wording the client prefers?
20. **Clients page copy** — do we want to add one sentence about *what Atithi does for these brands* going forward, or keep it strictly to the brochure's disclaimer?

### B5. Launch mechanics

21. **GitHub organisation / account** the repo should live under?
22. **Vercel account / team** for the preview deploy?
23. For the Google Sheet lead capture: a Gmail / Google Workspace account that will own the Sheet + Apps Script?

---

## C. Things I'll decide myself unless you say otherwise

- Merge of `02_Ceilings-and-Walls/` folder in the asset library into **two separate category pages** (02 Ceilings, 03 Walls) to match the sitemap.
- Default visual label on every AI/3D render: small gold-outlined pill reading **"Concept visualisation"**.
- Clients page copy header: *"Hotels that worked with our group companies — SMERA and Aasna Urza."* — a rewording of the brochure disclaimer that reads better as a page title. (The brochure's two full sentences stay underneath, unchanged.)
- Mega-menu thumbnails: use each category's `*-hero.*` file at 400×400 cropped.
- Favicon until we have an SVG: generate from `00_Brand/atithi-logo.png` as a temporary PNG set.
