// Automation: refreshes <lastmod> in sitemap.xml with each page's file modification date on every build.
import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(root, 'sitemap.xml');
let xml = readFileSync(file, 'utf8');
xml = xml.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
  const loc = (block.match(/<loc>[^<]*?\/([^/<]*)<\/loc>/) || [])[1];
  const page = resolve(root, loc || 'index.html');
  const path = existsSync(page) && loc ? page : resolve(root, 'index.html');
  const day = statSync(path).mtime.toISOString().slice(0, 10);
  return /<lastmod>/.test(block) ? block.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${day}</lastmod>`) : block;
});
writeFileSync(file, xml);
