# Kingston Orthodontics — Next.js

Static-export-friendly Next.js 14 (App Router) port of the original
Laravel CMS at [`kingstonortho.co.uk`](https://www.kingstonortho.co.uk).

- **No database at runtime.** All content is parsed from
  `../kingstonorthoco_ko_db.sql` at build time and emitted to
  `content/*.json` + `content/rendered/*.html`.
- **No Laravel.** The PHP/Blade templates are converted to plain HTML by
  `scripts/render-blade.mjs`, then mounted into React pages via
  `dangerouslySetInnerHTML`. Markup is preserved byte-for-byte.
- **Email via [Resend](https://resend.com).** Form submissions hit
  `/api/contact`, `/api/callback`, `/api/subscriber`.
- **SEO unchanged.** All slugs, meta titles, descriptions, OpenGraph,
  canonical URLs and the original `.htaccess` 301 redirects are kept.

---

## Quick start

```bash
cd nextjs-site
cp .env.example .env.local         # add your RESEND_API_KEY
npm install
npm run dev                        # http://localhost:3000
```

`predev` and `prebuild` automatically run `npm run content`, which:

1. **`npm run import`** → parses `../kingstonorthoco_ko_db.sql` →
   `content/{options,widgets,categories,redirects,menus,pages-index,posts-index,permalinks}.json`
   and `content/{pages,posts}/*.json`.
2. **`npm run render`** → expands every Blade page template (header/footer
   excluded — those are React components) into final HTML in
   `content/rendered/*.html`.
3. **`npm run copy-assets`** → mirrors `../public_html/{design,storage,robots.txt,sitemap.xml}`
   into `public/`.

If you change the SQL dump or any blade template, just re-run
`npm run content` (or simply `npm run dev` / `npm run build`).

---

## Project layout

```
nextjs-site/
├── content/                       # generated — do NOT edit by hand
│   ├── options.json
│   ├── widgets.json
│   ├── pages-index.json
│   ├── posts-index.json
│   ├── permalinks.json            # { id: url } map (replaces getPermalink helper)
│   ├── pages/<slug>.json          # full page payloads (incl. seo + meta)
│   ├── posts/<slug>.json
│   └── rendered/<slug>.html       # Blade-expanded HTML
├── public/
│   ├── design/                    # original CSS/JS/images, mirrored 1:1
│   └── storage/                   # original uploads (logo, favicon, post images)
├── scripts/
│   ├── import-from-sql.mjs        # SQL dump → JSON parser
│   ├── render-blade.mjs           # tiny blade subset renderer
│   └── copy-assets.mjs            # public/ mirror
└── src/
    ├── app/
    │   ├── layout.tsx             # global layout (head, header, footer, modal)
    │   ├── [[...slug]]/page.tsx   # catch-all router (incl. "/")
    │   ├── thank-you/page.tsx
    │   ├── not-found.tsx
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   └── api/{contact,callback,subscriber}/route.ts
    ├── components/
    │   ├── Header.tsx             # ported from elements/header.blade.php
    │   ├── Footer.tsx             # ported from elements/footer.blade.php
    │   ├── BookingModal.tsx       # ported from elements/footer.blade.php #bookingModal
    │   ├── SiteScripts.tsx        # jquery/popper/bootstrap/slimmenu/wow/validate
    │   ├── RenderedHtml.tsx       # mounts pre-rendered HTML + binds inline forms
    │   └── templates/
    │       ├── BlogIndex.tsx      # JSX port of page_templates/blog.blade.php
    │       └── BlogPost.tsx       # JSX port of page_templates/single.blade.php
    └── lib/
        ├── content.ts             # typed JSON loaders + buildMetadata()
        └── permalinks.ts          # getPermalink('id') replacement
```

---

## Environment variables

See `.env.example`.

| Var                      | Purpose                                              |
| ------------------------ | ---------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Canonical origin (used in sitemap, OG, canonical)    |
| `RESEND_API_KEY`         | Resend API key                                       |
| `RESEND_FROM`            | `Sender Name <noreply@kingstonortho.co.uk>`          |
| `CONTACT_TO_EMAILS`      | Comma-separated recipients (overrides `site_emails`) |
| `CONTACT_CC_EMAILS`      | Comma-separated CC list (overrides `site_cc_emails`) |
| `CONTACT_BCC_EMAILS`     | Comma-separated BCC list                             |

If `CONTACT_*_EMAILS` are not set, the values fall back to `site_options`
parsed from the SQL dump (currently `info@kingstonortho.co.uk`,
`matt@dubseo.co.uk`, `rickydubey1986@gmail.com`).

---

## Deploying to Vercel

1. **Domain on Resend.** In the Resend dashboard, verify
   `kingstonortho.co.uk` (DKIM + SPF + DMARC). Set
   `RESEND_FROM=Kingston Orthodontics <noreply@kingstonortho.co.uk>`.
2. **Push this `nextjs-site/` folder** to a Git repo (or import the
   monorepo and set the project root to `nextjs-site/`).
3. **Set env vars** in Vercel → Project → Settings → Environment Variables
   (copy `.env.example`).
4. **Confirm `kingstonorthoco_ko_db.sql` is committed at the repo root**
   (one level above `nextjs-site/`). The build step needs it. *If you
   prefer not to commit the dump,* upload it as a build-time file or
   remove it once `content/` is committed to the repo and skip the
   importer (delete the `prebuild` script).
5. **Deploy.** Vercel runs `npm run build`, which invokes
   `npm run content` automatically.
6. **Point DNS** for `www.kingstonortho.co.uk` at Vercel.

Build output (~91 routes, ~80 SSG pages) finishes in roughly 30 s on
a Vercel Hobby instance.

---

## Smoke-tested at last build

```
○ /                       prerendered (home.html)
● /[[...slug]]            80 paths prerendered (all CMS pages + blog posts)
○ /thank-you              static
○ /sitemap.xml            static
○ /robots.txt             static
ƒ /api/contact            dynamic (Resend)
ƒ /api/callback           dynamic (Resend)
ƒ /api/subscriber         dynamic (Resend)
```

Legacy `.htaccess` redirects (`/referral`, `/hygiene`, `/jaw-surgery`,
`/mouth-guard`, `/mouth-guards`, `/gold-chain-bonding-for-buried`,
`/teeth-whitening`) are emitted as 301s by `next.config.mjs`.

---

## How the Blade renderer works

`scripts/render-blade.mjs` understands a small, targeted subset of Blade
that's actually used in `resources/views/page_templates/`:

| Blade                                    | Becomes                       |
| ---------------------------------------- | ----------------------------- |
| `@extends`, `@section`, `@endsection`    | stripped                      |
| `@push('js'|'css') ... @endpush`         | stripped (JS handled by React) |
| `@php($var = expr)`                      | captured into local `vars`    |
| `@if / @elseif / @else / @endif`         | branch resolved at build time |
| `{{ asset('foo') }}`                     | `/foo`                        |
| `{{ url('/') }}` / `{{ url('foo') }}`    | `''` / `/foo`                 |
| `{{ getPermalink('N') }}`                | URL of post id N              |
| `{{ getOption('key') }}`                 | site option value             |
| `{{ route('thankyou') }}`                | `/thank-you`                  |
| `{{ route('contact.request.store') }}`   | `/api/contact`                |
| `{{ $page->name }}`, `{{ $page->id }}`   | page field                    |
| `{!! $page->description !!}`             | raw HTML                      |
| `{!! $page->meta_value('key') !!}`       | raw meta HTML                 |
| `{!! $freePaymentPlanWidget->content !!}`| widget HTML                   |

The renderer is intentionally **not** a full Blade engine — it does
exactly what's needed for these templates. Templates that iterate
(`blog`, `single`, `category`) are skipped here and ported as JSX in
`src/components/templates/`.

---

## Porting guide for the remaining templates

The following templates render verbatim today via `RenderedHtml`:

- ✅ `home`, `default`, `contact`, `consultation`, `referral`,
  `service`, `fullwidth`, `blank`, `gallery`, `testimonial`, `thankyou`

If you want to convert any of them to "real" React components (e.g. for
better hydration / TS safety), the recipe is:

1. Open `public_html/resources/views/page_templates/<name>.blade.php`.
2. Create `src/components/templates/<Name>.tsx` exporting a React
   component that accepts `{ page: Page }`.
3. In the component:
   - Replace `{{ asset('design/...') }}` with `"/design/..."` literals.
   - Replace `{{ getPermalink('N') }}` with `getPermalink('N')` from
     `@/lib/permalinks`.
   - Replace `{!! $page->description !!}` with
     `<div dangerouslySetInnerHTML={{ __html: page.description ?? '' }} />`.
   - Replace `{!! $page->meta_value('key') !!}` with
     `<div dangerouslySetInnerHTML={{ __html: page.meta['key'] ?? '' }} />`.
   - Replace `@if($page->id == N)` with `{page.id === N && (<>...</>)}`.
4. In `src/app/[[...slug]]/page.tsx`, add a branch that returns your
   component when `page.template_name === '<name>'`.
5. (Optional) Stop generating an HTML file for that template by adding
   it to the skip-list in `scripts/render-blade.mjs`.

For forms inside ported templates, copy the pattern from
`src/components/BookingModal.tsx` (state + `fetch('/api/contact')` +
redirect to `/thank-you`).

---

## Troubleshooting

- **`SQL dump not found`** during build → make sure
  `kingstonorthoco_ko_db.sql` lives at the repo root (sibling of
  `nextjs-site/`).
- **Email service not configured** → `RESEND_API_KEY` is missing in your
  env. Form will still validate, just won't send.
- **Some images 404** → re-run `npm run copy-assets` after editing
  files in `../public_html/storage/` or `../public_html/design/`.
- **Edited a Blade template, change isn't showing** → run
  `npm run render` (or restart `npm run dev`).
