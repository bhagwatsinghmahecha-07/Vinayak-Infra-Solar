// Switch every absolute URL from the current domain to a new one.
// Usage: node scripts/set-domain.mjs https://www.yourdomain.com
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const next = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(next)) {
  console.error('Usage: node scripts/set-domain.mjs https://www.yourdomain.com');
  process.exit(1);
}
const OLD = 'https://vinayakinfrasolar.netlify.app';
const files = [...readdirSync(root).filter((f) => /\.(html|xml|txt)$/.test(f)), '.well-known/security.txt'];
let changed = 0;
for (const f of files) {
  const p = join(root, f);
  const text = readFileSync(p, 'utf8');
  if (!text.includes(OLD)) continue;
  writeFileSync(p, text.replaceAll(OLD, next));
  changed++;
}
console.log(`Updated ${changed} files to ${next}. Remember to change OLD in this script to the new domain for next time.`);
