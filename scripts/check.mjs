// Static site checks (no dependencies). Run: node scripts/check.mjs
// Verifies that nothing references a missing file, every page loads the shared
// assets, the shared header/footer stay identical across pages, and every JS
// import resolves.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (msg) => errors.push(msg);
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));

const normalise = (s) => s.replace(/\s+/g, ' ').trim();
const between = (html, a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); return i < 0 || j < 0 ? '' : html.slice(i, j); };

const NOINDEX = new Set(['404.html', 'thanks.html']);
const { config } = await import(new URL('../assets/js/config.js', import.meta.url));
const sitemap = existsSync(join(root, 'sitemap.xml')) ? readFileSync(join(root, 'sitemap.xml'), 'utf8') : '';
if (!sitemap) fail('sitemap.xml is missing');
if (!existsSync(join(root, 'robots.txt'))) fail('robots.txt is missing');
const jsModules = [];
(function collect(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) collect(p);
    else if (p.endsWith('.js')) jsModules.push(p.replace(root + '/', ''));
  }
})(join(root, 'assets/js'));
const titles = new Map(), descriptions = new Map();
let nav0, footer0;
for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');

  // Local references must exist.
  for (const [, url] of html.matchAll(/(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g)) {
    if (/^(https?:|tel:|mailto:|data:)/.test(url) || url.startsWith('/')) continue;
    if (!existsSync(join(root, url))) fail(`${page}: missing file "${url}"`);
  }
  for (const needed of ['assets/dist/site.css', 'assets/dist/site.js'])
    if (!html.includes(needed)) fail(`${page}: does not load ${needed}`);

  // --- SEO ---
  const decode = (t) => t && t.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1]);
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1]);
  const indexable = !NOINDEX.has(page);
  if (!title) fail(`${page}: missing <title>`);
  else {
    if (title.length > 70) fail(`${page}: title is ${title.length} chars (max 70)`);
    if (titles.has(title)) fail(`${page}: title duplicates ${titles.get(title)}`);
    titles.set(title, page);
  }
  if (!desc) fail(`${page}: missing meta description`);
  else {
    if (indexable && (desc.length < 50 || desc.length > 165)) fail(`${page}: description is ${desc.length} chars (want 50-165)`);
    if (descriptions.has(desc)) fail(`${page}: description duplicates ${descriptions.get(desc)}`);
    descriptions.set(desc, page);
  }
  const h1s = (html.match(/<h1[ >]/g) || []).length;
  if (h1s !== 1) fail(`${page}: has ${h1s} <h1> (want exactly 1)`);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(tag) && !/class="bgimg"[^>]*\balt=""/.test(tag)) fail(`${page}: <img> without alt text: ${tag.slice(0, 80)}`);
  if (!/rel="icon"/.test(html)) fail(`${page}: missing favicon link`);
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (indexable) {
    const expected = page === 'index.html' ? '/' : `/${page}`;
    if (!canonical || !canonical.endsWith(expected)) fail(`${page}: canonical should end with ${expected} (found ${canonical})`);
    if (!/property="og:title"/.test(html) || !/name="twitter:card"/.test(html)) fail(`${page}: missing Open Graph / Twitter tags`);
    if (canonical && !sitemap.includes(`<loc>${canonical}</loc>`)) fail(`${page}: canonical URL is not in sitemap.xml`);
  } else {
    if (!/name="robots" content="noindex"/.test(html)) fail(`${page}: should be noindex`);
    if (sitemap.includes(`/${page}<`)) fail(`${page}: noindex page must not be in sitemap.xml`);
  }
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(json); } catch { fail(`${page}: invalid JSON-LD`); }
  }

  // --- Conversion: phone/WhatsApp numbers must match config.js ---
  const waNumber = config.integrations.whatsapp.number;
  for (const [, n] of html.matchAll(/wa\.me\/(\d+)/g)) if (n !== waNumber) fail(`${page}: WhatsApp number ${n} differs from config.js`);
  for (const [, n] of html.matchAll(/href="tel:\+?(\d+)"/g)) if (n !== waNumber) fail(`${page}: phone ${n} differs from config.js`);
  if (html.includes('cta-bar')) fail(`${page}: bottom call bar was removed (Netlify's badge covers it); do not re-add`);
  if (!html.includes('class="navcta"')) fail(`${page}: menu is missing the Call / WhatsApp buttons`);

  // Pages load the single generated bundle (see scripts/build-js.mjs), not the source modules.
  if (!/<script defer src="assets\/dist\/site\.js\?v=[0-9a-f]+"><\/script>/.test(html)) fail(`${page}: does not load assets/dist/site.js`);
  if (html.includes('type="module"')) fail(`${page}: still loads a module script`);

  // Shared chrome must not drift between pages (it is copy-pasted, see docs/ARCHITECTURE.md).
  const nav = normalise(between(html, '<nav id="nav"', '</nav>'));
  const footer = normalise(between(html, '<footer>', '</footer>'));
  nav0 ??= nav; footer0 ??= footer;
  if (nav !== nav0) fail(`${page}: <nav> differs from the other pages`);
  if (footer !== footer0) fail(`${page}: <footer> differs from the other pages`);
}

// Every relative JS import must resolve.
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.js')) continue;
    for (const [, spec] of readFileSync(p, 'utf8').matchAll(/from\s+'(\.[^']+)'/g))
      if (!existsSync(resolve(dirname(p), spec))) fail(`${p.replace(root + '/', '')}: unresolved import "${spec}"`);
  }
})(join(root, 'assets/js'));

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${pages.length} pages. SEO tags, sitemap, headings, alt text, contact numbers, shared header/footer and imports all consistent.`);
