import type { APIRoute } from 'astro';
import { siteConfig } from '../config';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(siteConfig.fallbackUrl);
  return new Response(`User-agent: *
Allow: /
Disallow: /bookmarks/
Sitemap: ${new URL('sitemap.xml', base).href}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
