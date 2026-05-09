// scripts/render-blade.mjs
//
// Converts every blade page template (page_templates/*.blade.php) into final
// HTML for each matching page, substituting Blade expressions:
//
//   {{ asset('foo') }}                       → /foo
//   {{ url('/') }}                           → ''
//   {{ getPermalink('N') }}                  → URL of post with id N
//   {{ $page->name }}                        → page name
//   {{ $page->id }}                          → page id (number)
//   {{ $page->description !== NULL ? ... }}  → page description, or "COMING SOON!"
//   {!! $page->description !!}               → page description (raw HTML)
//   {{ $page->meta_value('key') }}           → meta value
//   {!! $page->meta_value('key') !!}         → meta value (raw)
//   {{ $banner_title }} (after @php($banner_title = ...))   → resolved
//   {!! $freePaymentPlanWidget->content !!}  → widget HTML
//   {{ getOption('key') }}                   → site option
//   {{ route('thankyou') }}                  → /thank-you
//   {{ route('contact.request.store') }}     → /api/contact
//
// Strips Blade-only directives: @extends, @section, @endsection, @push, @endpush, @stack
// Handles @if / @elseif / @else / @endif using current $page->id literal comparisons only.
// Strips remaining @php(...) lines after capturing simple var assignments.
//
// Output: content/rendered/{home|slug}.html
//
// This is intentionally a small, targeted transformer — not a full Blade engine.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TPL_DIR = path.resolve(ROOT, '..', 'public_html', 'resources', 'views', 'page_templates');
const OUT = path.resolve(ROOT, 'content', 'rendered');
const CONTENT = path.resolve(ROOT, 'content');

if (!fs.existsSync(TPL_DIR)) {
  console.error(`[render-blade] page_templates not found: ${TPL_DIR}`);
  process.exit(1);
}

// ─── Load JSON content ────────────────────────────────────────────────────
const pagesIndex = JSON.parse(fs.readFileSync(path.join(CONTENT, 'pages-index.json'), 'utf8'));
const postsIndex = JSON.parse(fs.readFileSync(path.join(CONTENT, 'posts-index.json'), 'utf8'));
const options = JSON.parse(fs.readFileSync(path.join(CONTENT, 'options.json'), 'utf8'));
const widgets = JSON.parse(fs.readFileSync(path.join(CONTENT, 'widgets.json'), 'utf8'));

// id → URL for getPermalink. Includes pages and posts. id 0 / unknown → '#'
const idToUrl = new Map();
for (const p of pagesIndex) idToUrl.set(p.id, p.url);
for (const p of postsIndex) idToUrl.set(p.id, p.url);

const widgetByName = new Map(Object.values(widgets).map((w) => [w.name, w]));
const freePaymentPlanWidget = widgetByName.get('free-payment-plan') || { content: '' };

// ─── Load every template ──────────────────────────────────────────────────
const templateFiles = fs.readdirSync(TPL_DIR).filter((f) => f.endsWith('.blade.php'));
const templates = {};
for (const f of templateFiles) {
  templates[f.replace(/\.blade\.php$/, '')] = fs.readFileSync(path.join(TPL_DIR, f), 'utf8');
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function htmlEscape(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolvePermalink(id) {
  const n = Number(id);
  if (!n || !idToUrl.has(n)) return '#';
  return idToUrl.get(n);
}

function strBetween(str, open, close, fromIdx) {
  // Returns the *content* between balanced parens starting at fromIdx (where str[fromIdx] === open).
  let depth = 0;
  let i = fromIdx;
  while (i < str.length) {
    if (str[i] === open) depth++;
    else if (str[i] === close) {
      depth--;
      if (depth === 0) return { content: str.slice(fromIdx + 1, i), end: i };
    }
    i++;
  }
  return null;
}

// Resolve a tiny set of PHP expressions used inside {{ }} / {!! !!}
function resolveExpr(expr, ctx) {
  expr = expr.trim();

  // Strip surrounding parens
  while (expr.startsWith('(') && expr.endsWith(')')) {
    const inner = expr.slice(1, -1);
    let d = 0, ok = true;
    for (const c of inner) { if (c === '(') d++; else if (c === ')') { d--; if (d < 0) { ok = false; break; } } }
    if (ok && d === 0) expr = inner.trim(); else break;
  }

  // String literal
  let m = expr.match(/^'([^']*)'$/) || expr.match(/^"([^"]*)"$/);
  if (m) return m[1];

  // Number
  if (/^-?\d+(\.\d+)?$/.test(expr)) return expr;

  // ?: ternary  — find top-level '?'
  const tern = findTernary(expr);
  if (tern) {
    const cond = resolveExpr(tern.cond, ctx);
    return cond ? resolveExpr(tern.t, ctx) : resolveExpr(tern.f, ctx);
  }

  // Short-circuit ?:  (Elvis) — `a ?: b`
  const elv = expr.indexOf('?:');
  if (elv > 0) {
    const a = resolveExpr(expr.slice(0, elv), ctx);
    if (a) return a;
    return resolveExpr(expr.slice(elv + 2), ctx);
  }

  // !== NULL  / != NULL
  m = expr.match(/^(.+?)\s*!==?\s*NULL$/);
  if (m) return resolveExpr(m[1], ctx) ? 'true' : '';

  m = expr.match(/^(.+?)\s*===?\s*NULL$/);
  if (m) return resolveExpr(m[1], ctx) ? '' : 'true';

  // Equality on $page->id
  m = expr.match(/^\$page->id\s*==\s*(\d+)$/);
  if (m) return Number(ctx.page.id) === Number(m[1]) ? 'true' : '';

  // Function calls
  m = expr.match(/^getPermalink\(\s*['"]?(\d+)['"]?\s*\)$/);
  if (m) return resolvePermalink(m[1]);

  m = expr.match(/^getOption\(\s*'([^']+)'\s*\)$/);
  if (m) return options[m[1]] ?? '';

  m = expr.match(/^route\(\s*'([^']+)'(?:\s*,\s*\[([^\]]*)\])?\s*\)$/);
  if (m) {
    const name = m[1];
    if (name === 'thankyou') return '/thank-you';
    if (name === 'contact.request.store') return '/api/contact';
    if (name === 'callback.store') return '/api/callback';
    if (name === 'subscriber.store') return '/api/subscriber';
    if (name === 'inner.sub') {
      const args = (m[2] || '').split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, ''));
      return '/' + args.join('/');
    }
    return '#';
  }

  m = expr.match(/^url\(\s*'([^']*)'\s*\)$/);
  if (m) return m[1];

  m = expr.match(/^asset\(\s*'([^']+)'\s*\)$/);
  if (m) return '/' + m[1].replace(/^\//, '');

  m = expr.match(/^csrf_token\(\)$/);
  if (m) return '';

  // $page->meta_value('key')
  m = expr.match(/^\$page->meta_value\(\s*'([^']+)'\s*\)$/);
  if (m) return ctx.page.meta?.[m[1]] ?? '';

  // $page->{name|description|id|image|slug}
  m = expr.match(/^\$page->(\w+)$/);
  if (m) return ctx.page[m[1]] ?? '';

  // $freePaymentPlanWidget->content
  if (expr === '$freePaymentPlanWidget->content') return freePaymentPlanWidget.content || '';

  // Captured local var
  m = expr.match(/^\$(\w+)$/);
  if (m && ctx.vars && ctx.vars[m[1]] !== undefined) return ctx.vars[m[1]];

  // Unknown — return empty string and warn
  // Comment out warnings for less noise during dev:
  // console.warn(`[render-blade] unresolved expression: ${expr}`);
  return '';
}

function findTernary(expr) {
  let depth = 0, qIdx = -1, inStr = false, sCh = '';
  for (let i = 0; i < expr.length; i++) {
    const c = expr[i];
    if (inStr) { if (c === sCh && expr[i - 1] !== '\\') inStr = false; continue; }
    if (c === "'" || c === '"') { inStr = true; sCh = c; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === '?' && depth === 0 && expr[i + 1] !== ':') { qIdx = i; break; }
  }
  if (qIdx < 0) return null;
  // Find matching ':' at same depth
  let depth2 = 0, cIdx = -1;
  for (let i = qIdx + 1; i < expr.length; i++) {
    const c = expr[i];
    if (c === '(' || c === '[') depth2++;
    else if (c === ')' || c === ']') depth2--;
    else if (c === '?') depth2++;
    else if (c === ':' && depth2 === 0) { cIdx = i; break; }
    else if (c === ':' && depth2 > 0) depth2--;
  }
  if (cIdx < 0) return null;
  return {
    cond: expr.slice(0, qIdx).trim(),
    t: expr.slice(qIdx + 1, cIdx).trim(),
    f: expr.slice(cIdx + 1).trim(),
  };
}

// ─── Main transform pipeline ──────────────────────────────────────────────

function render(template, page) {
  let src = template;
  const ctx = { page, vars: {} };

  // Strip @extends / @section('content') wrapper
  src = src.replace(/@extends\([^)]*\)\s*/g, '');
  src = src.replace(/@section\(['"]content['"]\)\s*/g, '');
  src = src.replace(/@endsection\s*/g, '');

  // Drop @push('js')..@endpush and @push('css')..@endpush blocks (scripts/styles
  // for forms are handled by the React layout / form components instead)
  src = src.replace(/@push\(['"](js|css)['"]\)[\s\S]*?@endpush/g, '');
  src = src.replace(/@stack\(['"](js|css)['"]\)/g, '');

  // Capture @php($var = expr) lines (balanced parens) then strip them
  src = stripPhpDirectives(src, ctx);
  src = src.replace(/\{\{--[\s\S]*?--\}\}/g, '');
  src = src.replace(/<\?php[\s\S]*?\?>/g, ''); // leftover raw php (e.g. ?ver=rand())

  // Handle @if / @elseif / @else / @endif (single-level only — sufficient for
  // these templates; nested ifs just render the outer choice)
  src = expandIfBlocks(src, ctx);

  // {!! expr !!}  — raw output
  src = src.replace(/\{!!\s*([\s\S]+?)\s*!!\}/g, (_m, expr) => String(resolveExpr(expr, ctx) ?? ''));

  // {{ expr }}  — escaped output, except we already produce HTML-safe values
  // for permalinks/etc; only escape literal user data ($page->name etc).
  src = src.replace(/\{\{\s*([\s\S]+?)\s*\}\}/g, (_m, expr) => {
    const val = resolveExpr(expr, ctx);
    // If the expression includes ->description or meta_value with !! semantics,
    // we wouldn't reach here (those use {!! !!}). Plain {{ }} → HTML-escape.
    return htmlEscape(String(val ?? ''));
  });

  return src.trim() + '\n';
}

function expandIfBlocks(src, ctx) {
  // Iteratively replace innermost @if blocks first.
  for (;;) {
    const open = src.search(/@if\s*\(/);
    if (open < 0) break;
    // Find matching @endif from this @if (handling nested @ifs)
    let i = open;
    let depth = 0;
    let endifPos = -1;
    while (i < src.length) {
      if (/^@if\s*\(/.test(src.slice(i))) { depth++; i += 3; continue; }
      if (/^@endif/.test(src.slice(i))) { depth--; if (depth === 0) { endifPos = i; break; } i += 6; continue; }
      i++;
    }
    if (endifPos < 0) break;

    const block = src.slice(open, endifPos + '@endif'.length);
    const before = src.slice(0, open);
    const after = src.slice(endifPos + '@endif'.length);

    // Split on @elseif / @else at depth 0 within this block
    const branches = splitBranches(block);
    let chosen = '';
    for (const br of branches) {
      if (br.kind === 'else') { chosen = br.body; break; }
      if (resolveExpr(br.cond, ctx)) { chosen = br.body; break; }
    }
    src = before + chosen + after;
  }
  return src;
}

function splitBranches(block) {
  // block starts with `@if(...)` and ends with `@endif`
  // Find first `(` after @if
  const branches = [];
  let i = 0;
  // Helper to find a directive at top level
  function nextDirective(from) {
    let d = 0, j = from;
    while (j < block.length) {
      if (block.slice(j).match(/^@if\s*\(/)) { d++; j += 3; continue; }
      if (block.slice(j).match(/^@endif/)) { if (d === 0) return { idx: j, kind: 'endif' }; d--; j += 6; continue; }
      if (d === 0) {
        if (block.slice(j).match(/^@elseif\s*\(/)) return { idx: j, kind: 'elseif' };
        if (block.slice(j).match(/^@else\b/)) return { idx: j, kind: 'else' };
      }
      j++;
    }
    return { idx: block.length, kind: 'endif' };
  }

  // Parse first @if(cond)
  const ifMatch = block.match(/^@if\s*\(/);
  let bodyStart = ifMatch[0].length;
  const cond = strBetween(block, '(', ')', ifMatch[0].length - 1);
  if (!cond) return [];
  bodyStart = cond.end + 1;

  let curCond = cond.content;
  let curStart = bodyStart;
  let curKind = 'if';
  while (true) {
    const nxt = nextDirective(curStart);
    branches.push({ kind: curKind, cond: curCond, body: block.slice(curStart, nxt.idx) });
    if (nxt.kind === 'endif') break;
    if (nxt.kind === 'elseif') {
      const m = block.slice(nxt.idx).match(/^@elseif\s*\(/);
      const c = strBetween(block, '(', ')', nxt.idx + m[0].length - 1);
      curCond = c.content;
      curStart = c.end + 1;
      curKind = 'elseif';
    } else if (nxt.kind === 'else') {
      const m = block.slice(nxt.idx).match(/^@else\b/);
      curCond = '';
      curStart = nxt.idx + m[0].length;
      curKind = 'else';
    }
  }
  return branches;
}

// Strip / capture @php(...) directives with balanced parens.
function stripPhpDirectives(src, ctx) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const idx = src.indexOf('@php', i);
    if (idx < 0) { out += src.slice(i); break; }
    out += src.slice(i, idx);
    let j = idx + 4;
    while (j < src.length && /\s/.test(src[j])) j++;
    if (src[j] !== '(') { out += '@php'; i = idx + 4; continue; }
    const bal = strBetween(src, '(', ')', j);
    if (!bal) { out += src.slice(idx); break; }
    const inner = bal.content.trim();
    const m = inner.match(/^\$(\w+)\s*=\s*([\s\S]+)$/);
    if (m) ctx.vars[m[1]] = resolveExpr(m[2], ctx);
    i = bal.end + 1;
  }
  return out;
}

// ─── Run ──────────────────────────────────────────────────────────────────

if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let renderedCount = 0;
const skipped = [];

for (const idxEntry of pagesIndex) {
  const data = JSON.parse(
    fs.readFileSync(path.join(CONTENT, 'pages', idxEntry.is_front_page ? 'home.json' : `${idxEntry.slug}.json`), 'utf8')
  );
  const tplName = data.template_name;
  const tpl = templates[tplName] || templates['default'];
  if (!tpl) { skipped.push(`${data.slug || 'home'} (no template ${tplName})`); continue; }

  // Skip templates that need iteration (blog/single/category) — handled in JSX
  if (['blog', 'single', 'category'].includes(tplName)) {
    skipped.push(`${data.slug || 'home'} (${tplName} → JSX)`);
    continue;
  }

  try {
    let html = render(tpl, data);
    // Strip absolute live-site URLs → root-relative (so images/videos load locally)
    html = html.replace(/https?:\/\/(?:www\.)?kingstonortho\.co\.uk/gi, '');
    const outName = data.is_front_page ? 'home.html' : `${data.slug}.html`;
    fs.writeFileSync(path.join(OUT, outName), html);
    renderedCount++;
  } catch (e) {
    console.warn(`[render-blade] failed ${data.slug || 'home'}: ${e.message}`);
    skipped.push(`${data.slug || 'home'} (error: ${e.message})`);
  }
}

console.log(`[render-blade] rendered ${renderedCount} pages → ${OUT}`);
if (skipped.length) console.log(`[render-blade] skipped:\n  - ${skipped.join('\n  - ')}`);
