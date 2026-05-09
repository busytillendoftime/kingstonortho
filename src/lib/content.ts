import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = path.resolve(process.cwd(), 'content');

function readJson<T>(rel: string, fallback: T): T {
  const p = path.join(CONTENT_DIR, rel);
  if (!fs.existsSync(p)) return fallback;
  return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
}

// ─── Types ────────────────────────────────────────────────────────────────

export type Seo = {
  title: string | null;
  description: string | null;
  keywords: string | null;
  robots: string | null;
  og_locale: string | null;
  og_type: string | null;
  og_image: string | null;
  og_title: string | null;
  og_url: string | null;
  og_description: string | null;
  og_site_name: string | null;
  canonical: string | null;
  author: string | null;
};

export type Category = { id: number; name: string; slug: string };

export type Page = {
  id: number;
  name: string;
  slug: string | null;
  url: string;
  is_front_page: boolean;
  post_type: 'Page' | 'Post';
  template: number;
  template_name: string;
  description: string | null;
  image: string | null;
  published_date: string | null;
  categories: Category[];
  meta: Record<string, string | null>;
  seo: Seo;
};

export type Post = Page & { post_type: 'Post' };

export type PageIndex = {
  id: number;
  name: string;
  slug: string | null;
  url: string;
  is_front_page: boolean;
  template: number;
  template_name: string;
};

export type PostIndex = {
  id: number;
  name: string;
  slug: string;
  url: string;
  image: string | null;
  excerpt: string | null;
  published_date: string | null;
  category: Category | null;
};

export type Widget = { name: string; description: string | null; content: string };

// ─── Cached loaders ───────────────────────────────────────────────────────

let _options: Record<string, string | null> | null = null;
export function getOptions(): Record<string, string | null> {
  if (!_options) _options = readJson('options.json', {} as Record<string, string | null>);
  return _options;
}
export function getOption(key: string): string | null {
  return getOptions()[key] ?? null;
}

let _widgets: Record<string, Widget> | null = null;
export function getWidgets(): Record<string, Widget> {
  if (!_widgets) _widgets = readJson('widgets.json', {} as Record<string, Widget>);
  return _widgets;
}
export function getWidget(refOrName: string): Widget | null {
  const all = getWidgets();
  if (all[refOrName]) return all[refOrName];
  for (const w of Object.values(all)) if (w.name === refOrName) return w;
  return null;
}

let _pagesIndex: PageIndex[] | null = null;
export function getAllPages(): PageIndex[] {
  if (!_pagesIndex) _pagesIndex = readJson('pages-index.json', [] as PageIndex[]);
  return _pagesIndex;
}

let _postsIndex: PostIndex[] | null = null;
export function getAllPosts(): PostIndex[] {
  if (!_postsIndex) _postsIndex = readJson('posts-index.json', [] as PostIndex[]);
  return _postsIndex;
}

let _categories: { id: number; name: string; slug: string; description: string | null; seo: Seo | null }[] | null = null;
export function getAllCategories() {
  if (!_categories) _categories = readJson('categories.json', []);
  return _categories!;
}

let _redirects: { from: string; to: string }[] | null = null;
export function getRedirects() {
  if (!_redirects) _redirects = readJson('redirects.json', []);
  return _redirects!;
}

// ─── Page / Post fetchers ─────────────────────────────────────────────────

export function getHomePage(): Page | null {
  const p = path.join(CONTENT_DIR, 'pages', 'home.json');
  return fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')) as Page) : null;
}

export function getPageBySlug(slug: string): Page | null {
  const p = path.join(CONTENT_DIR, 'pages', `${slug}.json`);
  return fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')) as Page) : null;
}

export function getPostBySlug(slug: string): Post | null {
  const p = path.join(CONTENT_DIR, 'posts', `${slug}.json`);
  return fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')) as Post) : null;
}

/** Resolve any URL path (without leading slash) to a Page or Post. */
export function resolveBySlug(slug: string): Page | Post | null {
  return getPageBySlug(slug) ?? getPostBySlug(slug);
}

// ─── SEO helpers ──────────────────────────────────────────────────────────

import type { Metadata } from 'next';

function normalizeOgType(t: string | null | undefined): 'website' | 'article' {
  const v = (t || 'website').toLowerCase();
  if (v.startsWith('article')) return 'article';
  return 'website';
}

export function buildMetadata(page: Page | Post | null, fallbackTitle?: string): Metadata {
  const siteName = getOption('site_title') || 'Kingston Orthodontics';
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kingstonortho.co.uk';
  const seo = page?.seo;
  const title = seo?.title || page?.name || fallbackTitle || siteName;
  const description = seo?.description || undefined;
  const canonical = seo?.canonical || (page ? `${baseUrl}${page.url}` : baseUrl);
  return {
    title,
    description,
    keywords: seo?.keywords || undefined,
    robots: seo?.robots || undefined,
    authors: seo?.author ? [{ name: seo.author }] : undefined,
    alternates: { canonical },
    openGraph: {
      type: normalizeOgType(seo?.og_type),
      locale: seo?.og_locale || 'en_GB',
      siteName: seo?.og_site_name || siteName,
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      url: seo?.og_url || canonical,
      images: seo?.og_image ? [{ url: seo.og_image }] : undefined,
    },
  };
}
