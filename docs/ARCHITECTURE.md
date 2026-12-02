# Architecture

## What this project is

A 19-page static brochure site. Its only dynamic parts are small UI behaviours
in the browser and three third-party hand-offs (the "integrations" below). There
is no backend, database, API of its own, or environment-specific build.

## Layers

```
HTML pages  ──load──▶  assets/dist/site.js (built from assets/js/main.js and its imports)
                          │  starts, in order, each:
                          ▼
                    features/*.js   ← UI: find elements, attach events, update the DOM
                          │ call
                          ▼
                    services/*.js   ← business logic: pure functions, no DOM, unit tested
                          │ read
                          ▼
                    config.js       ← editable values (hours, numbers, timings)

core/dom.js, core/env.js  shared helpers      core/errors.js  error reporting
```

Rules: features may import services, config and core. Services import only
config. Nothing imports a feature except `main.js`.

## Error handling

`core/errors.js` is the single place errors are reported. `main.js` starts each
feature through `runFeature`, so an exception in one feature (for example a
missing element on one page) is logged as `[sam] <feature>: ...` and the rest of
the page keeps working. `installGlobalErrorHandlers` also logs uncaught errors
and unhandled promise rejections. To send errors to a monitoring service later,
call `addErrorSink(fn)` and allow its host in the CSP `connect-src`.

## State

State is local to each feature (current slide, current journey year, menu open,
etc.) and lives in that feature's closure or in a CSS class on the element. No
state is shared between features, so a store would add indirection with nothing to
coordinate. Only `sessionStorage` is used (a "splash already shown" flag), always
inside `try/catch`.

## Configuration and environments

There are no environments: the same files are served everywhere, and nothing is
secret. Everything a non-developer might edit is in `assets/js/config.js`.
Hosting settings (headers, redirects) are in `netlify.toml`.

## Integrations (the site's "API surface")

| Integration | Where | Notes |
| --- | --- | --- |
| Netlify Forms + reCAPTCHA | `contact.html` form (`data-netlify`, `form-name=contact`, honeypot `bot-field`, action `thanks.html`) | Field names must not change without checking Netlify's form settings and notifications. |
| WhatsApp click-to-chat | `services/whatsapp.js`, `features/whatsapp-form.js`, number in `config.js` | Opens `https://wa.me/<number>?text=...`. |
| Google Maps | embed iframe and directions links in `contact.html` | Allowed in CSP `frame-src` / `img-src`. |
| Google Fonts, Unsplash images | `<head>` and inline `--img` styles | Allowed in CSP. |

No server API was invented. If one is added (for example Netlify Functions),
put handlers under `netlify/functions/`, one file per resource, and call them
from a `services/api.js` client that returns data or throws, with errors going
through `core/errors.js`. Add the path to CSP `connect-src`.

## Decisions

**ADR 1 – Keep pages at the repository root.** Moving pages into a folder would
change public URLs and break links, bookmarks and search results. Only CSS and
JS moved (into `assets/`), because nothing outside the site links to them.

**ADR 2 – Modular source, one bundled file served.** Source is split into ES modules
(one file per feature). Serving them directly meant ~23 requests, and because content is
revealed by JavaScript, the page stayed blank until all of them arrived (measured: about
1.1 s from click to visible content under 120 ms latency, versus about 0.66 s with a bundle).
`scripts/build-js.mjs` (no dependencies) joins them into `assets/dist/site.js`, a classic
deferred script, which also lets pages open from `file://`. Cost: run `npm run build` after
editing `assets/js/`; Netlify does this on deploy, and `npm run verify` fails if the committed
bundle is stale. Top-level names must be unique across modules (the build reports clashes).
The inline script that sets `class="js"` is untouched because the CSP allows it by hash.

**ADR 3 – No build step or framework.** The site is small and rarely changes;
adding a framework or bundler would be a rewrite and a new deployment workflow.

**ADR 4 – Header, nav and footer are still copied into every page (open item).**
This is the largest remaining duplication. Removing it needs a small build step
(for example Eleventy or a 30-line Node script that injects partials) and a
change to how Netlify publishes. Until then, `npm run check` fails if the nav or
footer differ between pages, so edits must be made on all 19.

**ADR 5 – Light theme remains a separate stylesheet.** `theme-light.css`
overrides `style.css` for `data-theme="5"`, the only theme in use. Merging them
would touch hundreds of rules for no behaviour change.

## SEO and conversion decisions

**ADR 6 – Real `<img>` only for content photos.** Service-card and in-page photos are
`<img loading="lazy" alt="...">` so Google can index them. Hero slides, page banners and
project tiles stay CSS backgrounds: they are decorative, carry text on top, and rely on
background effects. Overlay tints are kept with `::after`.

**ADR 7 – Canonical URLs use the `.html` form** (home is `/`) to match the site's internal
links. If Netlify "Pretty URLs" is switched on, keep canonicals and the sitemap consistent with it.

**ADR 8 – Tracking is opt-in and event-based.** `services/analytics.js` does nothing until an ID
is set in `config.js`. Links are tracked by `href` (`tel:`, `wa.me`, `mailto:`) with one delegated
listener, so new call/WhatsApp links are tracked without extra code.

**Open recommendation:** the contact form uses Netlify reCAPTCHA (a checkbox). It protects against
spam but adds friction; the honeypot field is already in place. Consider removing reCAPTCHA if
spam stays low.

**ADR 9 – No fixed bottom bar on phones.** Netlify shows a floating "Powered by Netlify" badge in the
bottom-right corner of free `netlify.app` sites, which covered a bottom Call/WhatsApp bar. Anything fixed
to the bottom edge can collide with it, so call/WhatsApp live in the menu (top) and in page sections.

**Responsive breakpoints.** At 960px and below the header switches to the hamburger menu (phones and
tablets in portrait). Above that the full desktop navigation shows. `npm run check` does not test layout;
the manual device matrix used was iPhone SE/14/Pro Max (portrait and landscape), iPad and iPad Pro
(portrait and landscape), and 1366/1440/1920 desktops, with no horizontal scrolling on any page.

## Known content gaps (not changed, need real content)

- Placeholder text on the home page: "[Add your years of experience, states served and largest project.]".
- Contact email (vinyakainfrasolar@gmail.com) appears on the contact page and in every footer; check the spelling before launch.
- Footer social links (Facebook, Instagram, LinkedIn, X) point to `#`.
- Journey milestone text on the About page ("Add your first milestone").
- Projects page still shows placeholder projects ("Project name"). Add real projects or hide the page from the sitemap until then.
- Image alt texts are generic (service name or "Engineers ... at a project site"). Replace with a real description once real photos are used.
- No testimonials, certifications or client logos yet; add real ones, do not invent them.
- Stats on the home page (10+ years, 100+ projects, ...) look like defaults.
