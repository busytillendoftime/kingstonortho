// scripts/import-from-sql.mjs
//
// Reads ../kingstonorthoco_ko_db.sql (mysqldump output) and emits
// JSON content files into ./content/ that the Next.js app consumes.
//
// No database connection required — this is a stand-alone parser of
// the dump's INSERT INTO ... VALUES (...),(...); statements.
//
// Run:  npm run import

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SQL_FILE = path.resolve(ROOT, '..', 'kingstonorthoco_ko_db.sql');
const OUT = path.resolve(ROOT, 'content');

if (!fs.existsSync(SQL_FILE)) {
  console.error(`[import] SQL dump not found: ${SQL_FILE}`);
  console.error(`[import] expected at project root (sibling of public_html/ and nextjs-site/)`);
  process.exit(1);
}

console.log(`[import] reading ${SQL_FILE}`);
const sql = fs.readFileSync(SQL_FILE, 'utf8');

// ───────────────────────────────────────────────────────────────────────────
// Tokeniser for INSERT INTO `table` (...) VALUES (...),(...),...;
// Handles SQL string literals with backslash-escapes (mysqldump style).
// ───────────────────────────────────────────────────────────────────────────

function parseRowList(payload) {
  const rows = [];
  let i = 0;
  const N = payload.length;
  while (i < N) {
    while (i < N && /[\s,]/.test(payload[i])) i++;
    if (i >= N) break;
    if (payload[i] !== '(') throw new Error(`expected ( at ${i}`);
    i++;
    const row = [];
    let cur = '';
    let inStr = false;
    let strCh = '';
    while (i < N) {
      const ch = payload[i];
      if (inStr) {
        if (ch === '\\' && i + 1 < N) {
          const n = payload[i + 1];
          // Common mysqldump escapes
          const map = { n: '\n', r: '\r', t: '\t', '0': '\0', "'": "'", '"': '"', '\\': '\\', Z: '\x1a' };
          cur += map[n] !== undefined ? map[n] : n;
          i += 2;
          continue;
        }
        if (ch === strCh) {
          // SQL doubled-quote escape ('' or "")
          if (i + 1 < N && payload[i + 1] === strCh) {
            cur += strCh;
            i += 2;
            continue;
          }
          inStr = false;
          i++;
          continue;
        }
        cur += ch;
        i++;
        continue;
      }
      // outside a string: skip insignificant whitespace between tokens
      if (cur === '' && /\s/.test(ch)) { i++; continue; }
      if (ch === "'" || ch === '"') { inStr = true; strCh = ch; i++; continue; }
      if (ch === ',') { row.push(coerce(cur)); cur = ''; i++; continue; }
      if (ch === ')') { row.push(coerce(cur)); cur = ''; i++; rows.push(row); break; }
      cur += ch;
      i++;
    }
  }
  return rows;
}

function coerce(raw) {
  const t = raw.trim();
  if (t === '' ) return null;
  if (t === 'NULL') return null;
  // Numbers (only if entire trimmed value is numeric)
  if (/^-?\d+$/.test(t)) return parseInt(t, 10);
  if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t);
  // Strings were already collected without quotes during tokenisation; but
  // string values arrive here still containing their quoted form when they
  // were a quoted literal. We strip surrounding quotes if present.
  return raw;
}

function extractInserts(tableName) {
  const re = new RegExp(
    `INSERT INTO \\\`${tableName}\\\` \\(([^)]+)\\) VALUES\\s*([\\s\\S]*?);\\s*\\n`,
    'g'
  );
  const out = [];
  let m;
  while ((m = re.exec(sql)) !== null) {
    const cols = m[1].split(',').map((c) => c.trim().replace(/^`|`$/g, ''));
    // Re-parse the VALUES payload using the proper tokeniser
    const rows = parseRowList(m[2]);
    for (const r of rows) {
      const obj = {};
      cols.forEach((c, idx) => { obj[c] = r[idx] ?? null; });
      out.push(obj);
    }
  }
  return out;
}

// ───────────────────────────────────────────────────────────────────────────
// Pull the data we care about
// ───────────────────────────────────────────────────────────────────────────

const posts = extractInserts('posts');
const seoMetas = extractInserts('seo_metas');
const meta = extractInserts('meta_data');
const categories = extractInserts('categories');
const categoryPost = extractInserts('category_post');
const widgets = extractInserts('widgets');
const siteOptions = extractInserts('site_options');
const redirects = extractInserts('redirects');
const menus = extractInserts('menus');
const menuItems = extractInserts('menu_items');

// ───────────────────────────────────────────────────────────────────────────
// Normalize HTML: rewrite absolute live-site URLs → relative paths so the
// site works on any domain (localhost, preview, prod).
//
//   https://www.kingstonortho.co.uk/design/foo.jpg  → /design/foo.jpg
//   https://kingstonortho.co.uk/storage/bar.png     → /storage/bar.png
//   //www.kingstonortho.co.uk/design/x.png          → /design/x.png
//   http(s)://www.kingstonortho.co.uk               → ''  (root-relative)
// ───────────────────────────────────────────────────────────────────────────
const LIVE_HOSTS = [
  'https://www.kingstonortho.co.uk',
  'http://www.kingstonortho.co.uk',
  'https://kingstonortho.co.uk',
  'http://kingstonortho.co.uk',
  '//www.kingstonortho.co.uk',
  '//kingstonortho.co.uk',
];

function normalizeHtml(html) {
  if (typeof html !== 'string' || !html) return html;
  let out = html;
  for (const host of LIVE_HOSTS) {
    // Escape for regex
    const esc = host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(esc, 'g'), '');
  }
  return out;
}

// Apply normalization in-place across all HTML-bearing fields
for (const p of posts) {
  if (p.description) p.description = normalizeHtml(p.description);
}
for (const m of meta) {
  if (m.meta_value) m.meta_value = normalizeHtml(m.meta_value);
}
for (const w of widgets) {
  if (w.content) w.content = normalizeHtml(w.content);
}
for (const c of categories) {
  if (c.description) c.description = normalizeHtml(c.description);
}
for (const s of seoMetas) {
  for (const k of Object.keys(s)) {
    if (typeof s[k] === 'string') s[k] = normalizeHtml(s[k]);
  }
}
for (const o of siteOptions) {
  if (typeof o.value === 'string') o.value = normalizeHtml(o.value);
}

console.log(
  `[import] parsed: posts=${posts.length} seoMetas=${seoMetas.length} meta=${meta.length} ` +
  `categories=${categories.length} widgets=${widgets.length} options=${siteOptions.length} ` +
  `redirects=${redirects.length} menus=${menus.length} menuItems=${menuItems.length}`
);

// ───────────────────────────────────────────────────────────────────────────
// Build look-ups
// ───────────────────────────────────────────────────────────────────────────

const seoByPostId = new Map();
for (const s of seoMetas) {
  if (s.deleted_at) continue;
  if (s.model_type !== 'App\\Models\\Post') continue;
  seoByPostId.set(Number(s.model_id), s);
}

const seoByCategoryId = new Map();
for (const s of seoMetas) {
  if (s.deleted_at) continue;
  if (s.model_type !== 'App\\Models\\Category') continue;
  seoByCategoryId.set(Number(s.model_id), s);
}

const metaByPostId = new Map(); // id -> { meta_key: meta_value }
for (const m of meta) {
  if (m.deleted_at) continue;
  if (m.model_type !== 'App\\Models\\Post') continue;
  const id = Number(m.model_id);
  if (!metaByPostId.has(id)) metaByPostId.set(id, {});
  metaByPostId.get(id)[m.meta_key] = m.meta_value;
}

const catById = new Map();
for (const c of categories) {
  if (c.deleted_at) continue;
  catById.set(Number(c.id), c);
}

const categoriesForPostId = new Map();
for (const cp of categoryPost) {
  const pid = Number(cp.post_id);
  if (!categoriesForPostId.has(pid)) categoriesForPostId.set(pid, []);
  const c = catById.get(Number(cp.category_id));
  if (c) categoriesForPostId.get(pid).push({ id: c.id, name: c.name, slug: c.slug });
}

const optionsObj = {};
for (const o of siteOptions) {
  if (o.deleted_at) continue;
  optionsObj[o.meta_key] = o.meta_value;
}

const widgetsByRef = {};
for (const w of widgets) {
  if (w.deleted_at) continue;
  widgetsByRef[w.ref_number] = {
    name: w.name,
    description: w.description,
    content: w.content,
  };
}

// Helper: derive the public URL of a post
function postUrl(post) {
  if (Number(post.is_front_page) === 1) return '/';
  if (post.post_type === 'Page') return `/${post.slug}`;
  // Post (blog article) → /{first-category-slug}/{slug}
  const cats = categoriesForPostId.get(Number(post.id)) || [];
  const cat = cats[0];
  if (cat && cat.slug) return `/${cat.slug}/${post.slug}`;
  return `/${post.slug}`;
}

// Helper: build SEO object
function buildSeo(post) {
  const s = seoByPostId.get(Number(post.id)) || {};
  return {
    title: s.title || post.name || null,
    description: s.description || null,
    keywords: s.keywords || null,
    robots: s.robots || null,
    og_locale: s.og_locale || null,
    og_type: s.og_type || null,
    og_image: s.og_image || null,
    og_title: s.og_title || s.title || null,
    og_url: s.og_url || null,
    og_description: s.og_description || s.description || null,
    og_site_name: s.og_site_name || null,
    canonical: s.canonical || null,
    author: s.author || null,
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Emit
// ───────────────────────────────────────────────────────────────────────────

if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// 1) options.json
fs.writeFileSync(path.join(OUT, 'options.json'), JSON.stringify(optionsObj, null, 2));

// 2) widgets.json
fs.writeFileSync(path.join(OUT, 'widgets.json'), JSON.stringify(widgetsByRef, null, 2));

// 3) categories.json (with post lists)
const catsOut = [...catById.values()].map((c) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description || null,
  seo: seoByCategoryId.get(Number(c.id)) || null,
}));
fs.writeFileSync(path.join(OUT, 'categories.json'), JSON.stringify(catsOut, null, 2));

// 4) redirects.json
const redirectsOut = redirects
  .filter((r) => !r.deleted_at && r.from_url && r.to_url)
  .map((r) => ({ from: r.from_url, to: r.to_url }));
fs.writeFileSync(path.join(OUT, 'redirects.json'), JSON.stringify(redirectsOut, null, 2));

// 5) menus.json — keyed by menu slug, each is a tree
const menuTrees = {};
for (const m of menus) {
  if (m.deleted_at) continue;
  if (Number(m.status) !== 1) continue;
  const items = menuItems
    .filter((mi) => !mi.deleted_at && Number(mi.menu_id) === Number(m.id) && Number(mi.status) === 1)
    .sort((a, b) => Number(a.menu_order) - Number(b.menu_order))
    .map((mi) => {
      let url = mi.custom_url || '#';
      if (mi.model_type === 'App\\Models\\Post') {
        const p = posts.find((pp) => Number(pp.id) === Number(mi.model_id));
        if (p) url = postUrl(p);
      } else if (mi.model_type === 'App\\Models\\Category') {
        const c = catById.get(Number(mi.model_id));
        if (c) url = `/${c.slug}`;
      }
      return {
        id: Number(mi.id),
        parent: Number(mi.parent),
        label: mi.label,
        url,
        css_class: mi.css_class || null,
        structure_type: mi.structure_type || 'Normal',
      };
    });
  // Build tree
  const byId = new Map(items.map((it) => [it.id, { ...it, children: [] }]));
  const roots = [];
  for (const it of byId.values()) {
    if (it.parent && byId.has(it.parent)) byId.get(it.parent).children.push(it);
    else roots.push(it);
  }
  menuTrees[m.slug] = roots;
}
fs.writeFileSync(path.join(OUT, 'menus.json'), JSON.stringify(menuTrees, null, 2));

// 6) pages — every published Page → content/pages/{slug-or-home}.json
const TEMPLATES = {
  0: 'post', 1: 'home', 2: 'default', 3: 'service', 4: 'contact', 5: 'blog',
  6: 'blank', 7: 'fullwidth', 8: 'referral', 9: 'consultation', 10: 'testimonial', 11: 'gallery',
};

fs.mkdirSync(path.join(OUT, 'pages'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'posts'), { recursive: true });

const pagesIndex = [];
const postsIndex = [];

for (const p of posts) {
  if (p.deleted_at) continue;
  if (Number(p.status) !== 1) continue;

  const url = postUrl(p);
  const isHome = Number(p.is_front_page) === 1;
  const tpl = TEMPLATES[Number(p.template)] || 'default';
  const cats = categoriesForPostId.get(Number(p.id)) || [];

  const data = {
    id: Number(p.id),
    name: p.name,
    slug: p.slug,
    url,
    is_front_page: isHome,
    post_type: p.post_type,
    template: Number(p.template),
    template_name: tpl,
    description: p.description || null,
    image: p.image || null,
    published_date: p.published_date || null,
    categories: cats,
    meta: metaByPostId.get(Number(p.id)) || {},
    seo: buildSeo(p),
  };

  if (p.post_type === 'Page') {
    const fname = isHome ? 'home.json' : `${p.slug}.json`;
    fs.writeFileSync(path.join(OUT, 'pages', fname), JSON.stringify(data, null, 2));
    pagesIndex.push({ id: data.id, name: data.name, slug: data.slug, url, is_front_page: isHome, template: data.template, template_name: tpl });
  } else {
    fs.writeFileSync(path.join(OUT, 'posts', `${p.slug}.json`), JSON.stringify(data, null, 2));
    postsIndex.push({
      id: data.id, name: data.name, slug: data.slug, url,
      image: data.image, excerpt: data.meta.excerpt || null,
      published_date: data.published_date,
      category: cats[0] || null,
    });
  }
}

fs.writeFileSync(path.join(OUT, 'pages-index.json'), JSON.stringify(pagesIndex, null, 2));
fs.writeFileSync(path.join(OUT, 'posts-index.json'), JSON.stringify(postsIndex, null, 2));

// 7) permalinks.json — flat { id: url } map for client-side <Link> components
const permalinks = {};
for (const p of pagesIndex) permalinks[p.id] = p.url;
for (const p of postsIndex) permalinks[p.id] = p.url;
fs.writeFileSync(path.join(OUT, 'permalinks.json'), JSON.stringify(permalinks, null, 2));

console.log(`[import] wrote ${pagesIndex.length} pages, ${postsIndex.length} posts`);
console.log(`[import] output: ${OUT}`);
