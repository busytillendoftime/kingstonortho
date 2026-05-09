import type { MetadataRoute } from 'next';
import { getAllPages, getAllPosts } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kingstonortho.co.uk';
  const items: MetadataRoute.Sitemap = [];
  for (const p of getAllPages()) {
    items.push({ url: `${base}${p.url}`, changeFrequency: 'monthly', priority: p.is_front_page ? 1.0 : 0.8 });
  }
  for (const p of getAllPosts()) {
    items.push({ url: `${base}${p.url}`, changeFrequency: 'monthly', priority: 0.6 });
  }
  return items;
}
