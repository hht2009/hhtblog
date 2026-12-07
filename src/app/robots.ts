import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.HHTBLOG_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
