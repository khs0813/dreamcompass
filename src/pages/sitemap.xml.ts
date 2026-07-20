import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import categories from '../data/categories.json';
import dreams from '../data/dreams.json';

const lastmod = '2026-07-20';

const staticRoutes = [
  { path: '/', changefreq: 'weekly', priority: '1' },
  { path: '/dream/', changefreq: 'weekly', priority: '0.9' },
  { path: '/about/', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy/', changefreq: 'yearly', priority: '0.2' }
];

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(siteConfig.fallbackUrl);
  const routes = [
    ...staticRoutes,
    ...categories.map((category) => ({
      path: `/category/${category.slug}/`,
      changefreq: 'weekly',
      priority: '0.8'
    })),
    ...dreams.map((dream) => ({
      path: `/dream/${dream.slug}/`,
      changefreq: 'monthly',
      priority: '0.7'
    }))
  ];

  const urls = routes
    .map((route) => `  <url>
    <loc>${escapeXml(new URL(route.path, base).href)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`)
    .join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
