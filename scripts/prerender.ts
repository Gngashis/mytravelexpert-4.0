// Build-time prerender: emits a route-specific <head> (title, description, canonical, OG, Twitter,
// robots, JSON-LD) into dist/<route>/index.html for every real route, plus dist/404.html.
// The React app still hydrates client-side; this makes the RAW HTML correct for crawlers/scrapers.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listAllRoutes, resolveRouteMeta, canonicalFor, buildJsonLd, NOT_FOUND, DEFAULT_OG_IMAGE } from '../src/seo/routeMeta.ts';
import { HOTELS } from '../src/data/businessData.ts';
import type { RouteMeta } from '../src/seo/routeMeta.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s: string) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function strip(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(description|robots|twitter:[^"]+)"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<script(?:\s+[^>]*)?type="application\/ld\+json"(?:\s+[^>]*)?>[\s\S]*?<\/script>\s*/gi, '');
}
const stripped = strip(template);

function render(pathname: string, meta: RouteMeta): string {
  const image = meta.image || DEFAULT_OG_IMAGE;
  const imageAlt = meta.imageAlt || meta.title;
  const ogType = meta.ogType || 'website';
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex,nofollow' : 'index,follow'}" />`,
    ...(meta.noindex
      ? []
      : [
          `<link rel="canonical" href="${canonicalFor(pathname)}" />`,
          `<meta property="og:url" content="${canonicalFor(pathname)}" />`
        ]),
    `<meta property="og:site_name" content="MyTravelExpert" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${meta.imageWidth || 1376}" />`,
    `<meta property="og:image:height" content="${meta.imageHeight || 768}" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
    ...(meta.noindex
      ? []
      : [`<script id="schema-org-jsonld" type="application/ld+json">${JSON.stringify(buildJsonLd(meta, pathname))}</script>`])
  ].join('\n    ');
  return stripped.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${tags}`);
}

const routes = listAllRoutes();
for (const r of routes) {
  const html = render(r, resolveRouteMeta(r));
  if (r === '/') writeFileSync(join(dist, 'index.html'), html);
  else {
    mkdirSync(join(dist, r), { recursive: true });
    writeFileSync(join(dist, r, 'index.html'), html);
  }
}

// Also prerender canonical and raw hotel slug alias directories so direct visits never 404
for (const h of HOTELS) {
  const aliases = new Set([`/hotels/${h.canonical_slug}`, `/hotels/${h.raw_slug}`]);
  for (const alias of aliases) {
    if (!routes.includes(alias)) {
      const html = render(`/hotels/${h.slug}`, resolveRouteMeta(`/hotels/${h.slug}`));
      mkdirSync(join(dist, alias), { recursive: true });
      writeFileSync(join(dist, alias, 'index.html'), html);
    }
  }
}

writeFileSync(join(dist, '404.html'), render('/404', NOT_FOUND));
console.log(`prerendered ${routes.length} canonical routes + hotel aliases + 404.html`);
