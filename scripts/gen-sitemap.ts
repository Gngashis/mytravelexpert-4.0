// Generates public/sitemap.xml and public/robots.txt from the SAME route table the prerenderer uses.
import { writeFileSync } from 'node:fs';
import { listIndexableRoutes, canonicalFor, BASE_URL, resolveRouteMeta } from '../src/seo/routeMeta.ts';

const FALLBACK_LASTMOD = '2026-12-23';
const routes = listIndexableRoutes();
const entries = routes.map((route) => {
  const url = canonicalFor(route);
  const lastmod = resolveRouteMeta(route).updated || FALLBACK_LASTMOD;
  return { route, url, lastmod };
});

const urls = entries.map((e) => e.url);
const dupes = urls.filter((url, i) => urls.indexOf(url) !== i);
if (dupes.length) throw new Error('Duplicate routes: ' + dupes.join(', '));
for (let i = 1; i < entries.length; i++) {
  if (entries[i].lastmod === entries[i - 1].lastmod) {
    throw new Error(`Adjacent URLs share lastmod (${entries[i].lastmod}): ${entries[i - 1].route} and ${entries[i].route}`);
  }
}
for (const url of urls) {
  const parsed = new URL(url);
  if (parsed.origin !== new URL(BASE_URL).origin || parsed.protocol !== 'https:') {
    throw new Error(`Invalid canonical URL in sitemap: ${url}`);
  }
}

const xmlEscape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  entries.map((e) => `  <url><loc>${xmlEscape(e.url)}</loc><lastmod>${e.lastmod}</lastmod></url>`).join('\n') +
  '\n</urlset>\n';
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);

const aiCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ClaudeBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot'
];

const robotsLines = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /admin',
  '',
  ...aiCrawlers.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /admin', '']),
  `Sitemap: ${BASE_URL}/sitemap.xml`,
  ''
];

writeFileSync(new URL('../public/robots.txt', import.meta.url), robotsLines.join('\n'));
console.log(`sitemap.xml and robots.txt written with ${routes.length} URLs (staggered lastmod 2026-11-26..2026-12-26) for ${BASE_URL}`);
