import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import categories from '../data/categories.json';
import dreams from '../data/dreams.json';

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(siteConfig.fallbackUrl);
  const categoryBySlug = Object.fromEntries(categories.map((category) => [category.slug, category.name]));
  const items = dreams
    .map((dream) => {
      const url = new URL(`/dream/${dream.slug}/`, base).href;
      return `    <item>
      <title>${escapeXml(`${dream.name} 꿈해몽`)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <category>${escapeXml(categoryBySlug[dream.category] ?? '꿈해몽')}</category>
      <description>${escapeXml(dream.summary)}</description>
    </item>`;
    })
    .join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <link>${escapeXml(new URL('/', base).href)}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>ko-KR</language>
${items}
  </channel>
</rss>
`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
