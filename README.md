# Irsha Global — irsha.me

The official website for **Irsha Global**, an independent venture studio building thoughtful digital products across language learning, hospitality technology, and everyday design.

A warm, editorial, paper-toned one-pager: Instrument Serif headlines, DM Sans body copy, DM Mono details, and a single electric-blue accent.

## Portfolio

| Venture | Space | Status | Site |
|---------|-------|--------|------|
| Talkingo | Language · AI learning | Live | [talkingo.ai](https://talkingo.ai) |
| Mangodish | Hospitality · Restaurant technology | In development | [mangodish.com](https://mangodish.com) |
| Lunitaa | Apparel · Everyday essentials | Live | [lunitaa.com](https://lunitaa.com) |

## Tech

- **Single self-contained page** — vanilla HTML, CSS, and JS inline in `index.html`. No build step, no dependencies.
- Google Fonts: Instrument Serif, DM Sans, DM Mono
- Section index: ventures, services, **digital & AI transformation**, studio, philosophy, about, contact
- Vertical venture story on every screen size — no scroll hijacking, each venture reachable by normal scroll (plus quick-jump chips)
- Scroll-reveal animation, active-section nav highlighting, reading-progress bar, WhatsApp quick contact
- First-visit logo ignition: dot burst + blue ring sweep, ~1.2s, CSS-only, skipped for reduced motion and repeat visits
- Offices block (Sheridan WY registered office, Cairo, India via US line, Managua) with WhatsApp-only numbers
- Legal identity surfaced as "Irsha Global LLC" in the copyright, footer and Organization schema
- Custom SVG artwork and icons, adaptive blend-mode cursor that stays visible on both light and dark sections
- Fully responsive, keyboard-navigable, and respects `prefers-reduced-motion`
- Schema.org `Organization` JSON-LD, Open Graph / Twitter Card metadata, sitemap, `robots.txt`, and a branded `404.html`

## Structure

```
index.html          The entire site (markup + styles + scripts)
404.html            Branded not-found page
robots.txt          Crawl rules + sitemap reference
sitemap.xml         Single-URL sitemap
CNAME               Custom domain: irsha.me
.nojekyll           Disable Jekyll processing on GitHub Pages
assets/             favicon.svg, og-image.png (1200x630), apple-touch-icon.png
```

## Local preview

```powershell
python -m http.server 8080
# then open http://localhost:8080
```

## Deploy

Served by **GitHub Pages** with the custom domain [irsha.me](https://irsha.me), deployed from the **`master`** branch root.

Because Pages watches `master`, `main` and `master` must be kept in sync:

```powershell
git push origin main
git push origin main:master
```

`CNAME` and `.nojekyll` must stay in the repo root for the custom domain and static hosting to keep working.

## Studio layer (design system)
- `assets/studio.css` — shared identity layer loaded after each page's inline styles: header, section heads, hero board, proof strip, services map, workflow vignette, process rail, FAQ, work ledger, duration chart.
- `assets/studio.js` — drives the "workflow" vignette on the homepage (illustrative; respects reduced motion).

## Launch notes
- Fonts are self-hosted (`assets/fonts`, `assets/fonts.css`); there are no third-party requests except the contact form (Web3Forms).
- `assets/fx.js` = hero line field, spotlight, count-up, reveals (all skipped for `prefers-reduced-motion`).
- SEO: per-page title/description/canonical/hreflang, Open Graph + Twitter cards with per-page images (`assets/og-*.png`), JSON-LD (Organization, WebSite, FAQPage, Service, CollectionPage/ItemList, ProfilePage/Person, BreadcrumbList), `sitemap.xml` (with images), `robots.txt`, `llms.txt`, `manifest.webmanifest`.
- After deploy: submit `https://irsha.me/sitemap.xml` in Google Search Console and Bing Webmaster Tools, then test one URL with the Rich Results Test.

## Growth layer (services, funnel, tracking)
- `services/` — hub + six service landing pages (generated from `svc_data`-style content; edit the HTML directly now). Each has its own title, description, canonical, OG image, Service + FAQPage + BreadcrumbList JSON-LD.
- `assets/lead.js` — "start here" board, readiness scorecard, `?service=` form prefill, UTM/referrer capture into the contact form (hidden fields `landing_page`, `referrer`, `campaign`, `service_interest`), mobile sticky CTA, and click tracking.
- Tracking: every CTA carries `data-track="…"`. `lead.js` forwards events to Plausible, GA4 (`gtag`) or `dataLayer` if you add one of them. Nothing is sent until you add an analytics snippet.
- The "Open for new projects" pill appears on the homepage and service pages. Change or remove it if your availability changes.
- Fiverr gig: https://www.fiverr.com/shabihul_qadri/add-branded-logo-to-your-business-email (Basic $60 = SPF/DKIM/DMARC; Standard adds logo + BIMI; Premium adds multi-domain + VMC support). Re-check prices there before launch.

## Lead database (Neon) — how the forms are connected
- Forms post to your private lead API (see the separate `irsha-api` folder / SETUP.md). The API address goes in `assets/config.js` (`base`). While `base` is empty, forms use Web3Forms exactly as before.
- If the API is unreachable, forms automatically fall back to Web3Forms so no lead is lost.
- Anonymous click events (starter board, scorecard, Fiverr/WhatsApp/audit buttons) are sent to the same API (no personal data).
- `privacy.html` describes what is stored. Have it reviewed against your own legal needs before launch.
