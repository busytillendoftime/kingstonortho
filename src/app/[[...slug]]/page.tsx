import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import {
  getAllPages, getAllPosts, getHomePage, getPageBySlug, getPostBySlug,
  buildMetadata, type Page, type Post,
} from '@/lib/content';
import RenderedHtml from '@/components/RenderedHtml';
import BlogIndex from '@/components/templates/BlogIndex';
import BlogPost from '@/components/templates/BlogPost';

const RENDERED_DIR = path.resolve(process.cwd(), 'content', 'rendered');

function loadRendered(slugOrHome: string): string | null {
  const f = path.join(RENDERED_DIR, `${slugOrHome}.html`);
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
}

type Params = { slug?: string[] };

export function generateStaticParams(): { slug: string[] }[] {
  const out: { slug: string[] }[] = [];
  // Home is rendered by src/app/page.tsx; everything else here.
  for (const p of getAllPages()) {
    if (p.is_front_page) continue;
    if (!p.slug) continue;
    out.push({ slug: [p.slug] });
  }
  for (const p of getAllPosts()) {
    if (!p.slug) continue;
    const segs = p.url.replace(/^\//, '').split('/');
    out.push({ slug: segs });
  }
  return out;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const segs = params.slug || [];
  const page = resolve(segs);
  return buildMetadata(page);
}

function resolve(segs: string[]): Page | Post | null {
  if (segs.length === 0) return getHomePage();
  if (segs.length === 1) {
    return getPageBySlug(segs[0]) ?? getPostBySlug(segs[0]);
  }
  // Two-segment: category/slug → blog post
  return getPostBySlug(segs[segs.length - 1]);
}

export default function CatchAllPage({ params }: { params: Params }) {
  const segs = params.slug || [];
  const page = resolve(segs);
  if (!page) notFound();

  // Blog index template → JSX
  if (page.template_name === 'blog') {
    return <BlogIndex page={page as Page} />;
  }
  // Single blog post → JSX
  if (page.post_type === 'Post' || page.template_name === 'single') {
    return <BlogPost post={page as Post} />;
  }

  // Everything else: render the pre-baked HTML chunk byte-for-byte.
  const key = page.is_front_page ? 'home' : page.slug!;
  const html = loadRendered(key);
  if (!html) {
    // Fallback: just render the post description (handles brand-new pages
    // that didn't go through the renderer for some reason).
    return <RenderedHtml html={page.description || '<p>COMING SOON!</p>'} />;
  }
  return <RenderedHtml html={html} />;
}
