import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/data/categories';
import { SEGMENTS } from '@/data/segments';

export const dynamic = 'force-static';

const SITE = 'https://example.com'; // TODO(client): replace with the production domain.

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = ['', '/products', '/process', '/design', '/clients', '/about', '/quote', '/contact', '/catalogue', '/privacy', '/terms'];
  return [
    ...base.map(p => ({ url: SITE + p, lastModified: now })),
    ...CATEGORIES.map(c => ({ url: `${SITE}/products/${c.slug}`, lastModified: now })),
    ...SEGMENTS.map(s => ({ url: `${SITE}/hotels/${s.slug}`, lastModified: now })),
  ];
}
