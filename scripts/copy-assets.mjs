// scripts/copy-assets.mjs
// Mirrors the original public_html static assets into Next.js /public so URLs
// like /design/images/foo.png and /storage/products/bar.jpg keep working
// byte-identically.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.resolve(ROOT, '..', 'public_html');
const DST = path.resolve(ROOT, 'public');

const COPY = [
  'design',
  'storage',
  'robots.txt',
  'sitemap.xml',
];

function copyRecursive(src, dst) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dst, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

let copied = 0;
for (const rel of COPY) {
  const src = path.join(SRC, rel);
  const dst = path.join(DST, rel);
  if (!fs.existsSync(src)) {
    console.warn(`[copy-assets] skip (missing): ${src}`);
    continue;
  }
  if (fs.existsSync(dst)) fs.rmSync(dst, { recursive: true, force: true });
  copyRecursive(src, dst);
  copied++;
  console.log(`[copy-assets] ${rel}`);
}
console.log(`[copy-assets] done (${copied} entries → ${DST})`);
