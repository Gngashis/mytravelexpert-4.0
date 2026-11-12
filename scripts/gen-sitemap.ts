// Generates public/sitemap.xml from the SAME route table the prerenderer uses.
// No <lastmod> is emitted (we have no verified modification dates).
import { writeFileSync } from 'node:fs';
import { listAllRoutes, BASE_URL } from '../src/seo/routeMeta.ts';

const routes = listAllRoutes().filter((r) => r !== '/under-development');
const dupes = routes.filter((r, i) => routes.indexOf(r) !== i);
if (dupes.length) throw new Error('Duplicate routes: ' + dupes.join(', '));
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.map((r) => `  <url><loc>${BASE_URL}${r === '/' ? '/' : r}</loc></url>`).join('\n') +
  '\n</urlset>\n';
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
const robots = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${BASE_URL}/sitemap.xml\n`;
writeFileSync(new URL('../public/robots.txt', import.meta.url), robots);
console.log(`sitemap.xml and robots.txt written with ${routes.length} URLs for ${BASE_URL}`);
