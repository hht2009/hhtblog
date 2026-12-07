import type { MetadataRoute } from 'next';
import { getPostMetaList } from '@/lib/posts';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.HHTBLOG_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/tags`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/archive`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    ...getPostMetaList().map((post) => ({
      url: `${base}/post/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
