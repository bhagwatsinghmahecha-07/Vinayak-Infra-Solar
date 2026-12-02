# Vinayak Infra Solar website

Static marketing site (plain HTML, CSS and JavaScript), hosted on Netlify.
There is no server code. A small build step (`npm run build`) minifies the CSS and JS.

## Run and check

```bash
npm run dev      # serve at http://localhost:8080 (any static server works)
npm install      # once: installs esbuild (the minifier)
npm run build    # after editing assets/css or assets/js (Netlify also runs it on deploy)
npm run verify   # static checks + unit tests (needs Node 18+)
```

The pages load one generated file, `assets/dist/site.js`, so opening `index.html`
straight from disk also works.

**After editing anything in `assets/js/`, run `npm run build`** to regenerate the bundle
(Netlify also runs it on every deploy). `npm run verify` fails if the bundle is stale.

## Layout

```
*.html                 One file per page. Kept at the root so public URLs never change.
assets/css/style.css   Main stylesheet (dark/brass base styles).
assets/css/theme-light.css  Light theme, applied by <html data-theme="5">.
assets/js/main.js      Entry point: starts each feature once, isolated from the others.
assets/dist/site.js    GENERATED minified script that pages load. Do not edit by hand.
assets/dist/site.css   GENERATED minified CSS (style.css + theme-light.css). Do not edit by hand.
assets/fonts/          Self-hosted Manrope and Fraunces (latin).
scripts/build-js.mjs   Bundler/minifier: assets/js/** -> site.js, assets/css/** -> site.css, and writes ?v=hash into the pages.
assets/js/config.js    All editable settings: office hours, address, WhatsApp number, timings.
assets/js/core/        dom helpers, env (reduced motion / pointer), centralized error handling.
assets/js/features/    One file per UI behaviour (slider, header, reveal, journey, ...).
assets/js/services/    Pure logic with no DOM (office hours, WhatsApp message). Unit tested.
scripts/check.mjs      Static checks: missing files, shared header/footer drift, JS imports.
tests/                 Unit tests (node:test).
docs/ARCHITECTURE.md   How it fits together, and why.
assets/img/            Favicon, Apple touch icon, default social-share image.
sitemap.xml, robots.txt  Search engine files (domain is hard-coded; see below).
scripts/set-domain.mjs Switch every absolute URL to a new domain.
netlify.toml           Hosting config: security headers, redirects.
```

## Common edits

| I want to change...                      | Edit                                         |
| ---------------------------------------- | -------------------------------------------- |
| Opening hours, WhatsApp number, address copied by the button | `assets/js/config.js` |
| Journey timeline milestones              | `data-j` attribute on `#journey` in `about.html` |
| Page text, phone, email, social links    | the page's `.html` file (see "Known content gaps" in docs) |
| Colours                                  | CSS variables at the top of `style.css` and `theme-light.css` |
| Add a behaviour                          | new file in `assets/js/features/`, register it in `main.js`, run `npm run build` |

## Adding a page

Copy a page of the same kind, change the `<title>`, description and content, and
link it from the nav and footer on **every** page. `npm run check` fails if the
nav or footer differ between pages.

## SEO and conversion

- Every indexable page has a unique title and description, canonical URL, Open Graph /
  Twitter tags, and JSON-LD (LocalBusiness on Home and Contact, Service on the 9 service
  pages, BreadcrumbList on inner pages). `thanks.html` and `404.html` are `noindex`.
- **Call and WhatsApp buttons** sit at the top of the phone/tablet menu and a call link is in the
  desktop header. Service pages, Projects and About end with a CTA band. (A fixed bottom bar was
  tried and removed: Netlify's "Powered by Netlify" badge covers the bottom-right corner on phones.)
- **Before launch on your own domain:** run `node scripts/set-domain.mjs https://www.yourdomain.com`,
  then submit `/sitemap.xml` in Google Search Console.
- **Analytics:** set `analytics.gtmId` (or `ga4Id`) in `assets/js/config.js`. Events sent:
  `call_click`, `whatsapp_click`, `email_click`, `form_submit`, `generate_lead` (thank-you page).
  Mention analytics in `privacy.html` when you turn it on.
- `npm run check` enforces: one `<h1>` per page, unique titles/descriptions, alt text on every
  `<img>`, canonical URLs listed in the sitemap, and phone/WhatsApp numbers matching `config.js`.

## Speed notes

- Pages no longer fade out/in or show a splash screen; links are prefetched on hover/touch and the browser cross-fades between pages (`@view-transition` in style.css).
- Hero and banner photos are real `<img>` tags with `srcset`; card photos use `data-bg` and load only when scrolled near (`lazy-backgrounds.js`).
- Netlify deploys with `--inline-css` (see netlify.toml), so the CSS is inlined into each deployed page. Your source pages keep the normal `<link>`.
- Removed: the first-visit splash screen (`preloader.js`). Restore it from your old copy if you want it back; it adds about 2 seconds before visitors see the page.

## Photo gallery (Projects page)

Put photos in `assets/gallery/`, add one entry per photo to `assets/gallery/projects.json`
(`file`, `title`, `location`, `mwp`, `category`, `size` = big/wide/tall/blank, `alt`, optional `hotspots`), then run `npm run build`.
JPG/PNG photos get 480/960/1600 px WebP copies and a blur placeholder automatically. The eight `sample-*.svg` files are illustrated
placeholders (`"sample": true` shows a Sample badge): delete them and their entries when real photos arrive.

## Team photos (leadership.html)

Cards show a grey no-photo avatar. For a real photo, replace the `<div class="tp avatar">...</div>` with
`<img class="tp" src="assets/team/name.jpg" width="800" height="560" alt="Name, Designation" loading="lazy">` and change the name and designation text.

Sample photo credits (Unsplash, free licence): solar-field-farmland.jpg (Raphael Cruz), solar-plant-desert.jpg (Darmau), transformer-yard.jpg (American Public Power Association). Remove them with their `projects.json` entries when real client photos arrive.
