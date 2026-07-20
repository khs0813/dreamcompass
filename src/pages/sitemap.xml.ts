import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import categories from '../data/categories.json';
import dreams from '../data/dreams.json';

const staticPaths = ['/', '/dream/', '/about/', '/privacy/'];

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(siteConfig.fallbackUrl);
  const paths = [
    ...staticPaths,
    ...categories.map((category) => `/category/${category.slug}/`),
    ...dreams.map((dream) => `/dream/${dream.slug}/`)
  ];

  const urls = paths
    .map((path) => `  <url><loc>${escapeXml(new URL(path, base).href)}</loc></url>`)
    .join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
