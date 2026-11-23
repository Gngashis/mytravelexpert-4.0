// Generates public/sitemap.xml from the SAME route table the prerenderer uses.
// No <lastmod> is emitted (we have no verified modification dates).
import { writeFileSync } from 'node:fs';
import { listIndexableRoutes, canonicalFor, BASE_URL } from '../src/seo/routeMeta.ts';

const routes = listIndexableRoutes();
const urls = routes.map(canonicalFor);
const dupes = urls.filter((url, i) => urls.indexOf(url) !== i);
if (dupes.length) throw new Error('Duplicate routes: ' + dupes.join(', '));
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
  urls.map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`).join('\n') +
  '\n</urlset>\n';
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
const robots = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${BASE_URL}/sitemap.xml\n`;
writeFileSync(new URL('../public/robots.txt', import.meta.url), robots);
console.log(`sitemap.xml and robots.txt written with ${routes.length} URLs for ${BASE_URL}`);
