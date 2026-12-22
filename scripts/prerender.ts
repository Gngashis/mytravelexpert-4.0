// Build-time prerender: emits a route-specific <head> (title, description, canonical, OG, Twitter,
// robots, JSON-LD) and semantic crawlable fallback content inside #root into dist/<route>/index.html
// for every real route, plus dist/404.html.
// The React app mounts client-side via createRoot().render(), replacing #root seamlessly while
// ensuring raw HTML is rich and crawlable for non-JS search and AI crawlers.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import {
  listAllRoutes,
  resolveRouteMeta,
  canonicalFor,
  buildJsonLd,
  NOT_FOUND,
  DEFAULT_OG_IMAGE
} from '../src/seo/routeMeta.ts';
import { EngineeringPage } from '../src/pages/EngineeringPage.tsx';
import { HOTELS, DESTINATIONS, PACKAGES, MAGAZINE_ARTICLES, COMPANY_INFO } from '../src/data/businessData.ts';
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

function buildStaticBodyFallback(pathname: string, meta: RouteMeta): string {
  const heading = meta.title.split(' | ')[0];
  const crumbs = meta.breadcrumbs?.length
    ? `<nav aria-label="Breadcrumb"><ol>${meta.breadcrumbs
        .map((b) => `<li><a href="${b.path}">${esc(b.name)}</a></li>`)
        .join('')}</ol></nav>`
    : '';

  const coreLinks = `<nav aria-label="Primary Navigation"><ul>
    <li><a href="/">Home</a></li>
    <li><a href="/destinations">Eastern Himalayan Destinations</a></li>
    <li><a href="/packages">Himalayan Tour Packages</a></li>
    <li><a href="/hotels">Hotels &amp; Mountain Stays</a></li>
    <li><a href="/taxi">Mountain Taxi &amp; Airport Transfers</a></li>
    <li><a href="/planner">Himalayan Trip Planner &amp; Itinerary Builder</a></li>
    <li><a href="/magazine">Eastern Himalayan Travel Journal</a></li>
    <li><a href="/contact">Contact Bagdogra Travel Desk</a></li>
    <li><a href="/about">About MyTravelExpert</a></li>
    <li><a href="/terms">Terms &amp; Conditions</a></li>
    <li><a href="/privacy">Privacy Policy</a></li>
  </ul></nav>`;

  let extraLinks = '';
  if (pathname === '/' || pathname === '/destinations') {
    extraLinks += `<section><h2>Eastern Himalayan Destinations</h2><ul>${DESTINATIONS.map(
      (d) => `<li><a href="/destinations/${d.slug}">${esc(d.name)} (${esc(d.state_region)})</a></li>`
    ).join('')}</ul></section>`;
  }
  if (pathname === '/' || pathname === '/packages') {
    extraLinks += `<section><h2>Published Himalayan Tour Packages</h2><ul>${PACKAGES.map(
      (p) => `<li><a href="/packages/${p.slug}">${esc(p.name)} (${esc(p.duration)})</a></li>`
    ).join('')}</ul></section>`;
  }
  if (pathname === '/' || pathname === '/hotels') {
    extraLinks += `<section><h2>Partner Hotels in Sikkim &amp; Darjeeling</h2><ul>${HOTELS.map(
      (h) => `<li><a href="/hotels/${h.slug}">${esc(h.name)} (${esc(h.city)}, ${esc(h.state)})</a></li>`
    ).join('')}</ul></section>`;
  }
  if (pathname === '/' || pathname === '/magazine') {
    extraLinks += `<section><h2>Eastern Himalayan Travel Journal</h2><ul>${MAGAZINE_ARTICLES.map(
      (m) => `<li><a href="/magazine/${m.slug}">${esc(m.title)}</a></li>`
    ).join('')}</ul></section>`;
  }
  if (pathname === '/engineering') {
    const dossierHtml = renderToStaticMarkup(
      React.createElement(StaticRouter, { location: '/engineering' }, React.createElement(EngineeringPage))
    );
    return `<div id="root"><main data-prerender="static" class="prerender-semantic-fallback">
    ${dossierHtml}
    <section>
      <h2>Bagdogra (IXB) &amp; NJP Operations Desk</h2>
      <p>${esc(COMPANY_INFO.brand_name)} — Eastern Himalayan travel operator and booking desk at ${esc(COMPANY_INFO.office_address)}. WhatsApp/Phone: ${esc(COMPANY_INFO.phone_display)} | Email: ${esc(COMPANY_INFO.email)} | Hours: ${esc(COMPANY_INFO.operating_hours.mon_sat)}.</p>
    </section>
    ${coreLinks}
  </main></div>`;
  }
  if (pathname === '/about' || pathname === '/contact') {
    extraLinks += `<section>
      <h2>Official Business Identity &amp; Disambiguation</h2>
      <p>MyTravelExpert (canonical domain: https://mytravelexpert.me/) is an Eastern Himalayan travel agency and Bagdogra (IXB) / NJP booking desk in Darjeeling, West Bengal, India. Address: ${esc(COMPANY_INFO.office_address)}. Official social profiles: Facebook (${esc(COMPANY_INFO.social?.facebook || '')}) and Instagram (${esc(COMPANY_INFO.social?.instagram || '')}).</p>
    </section>`;
  }
  if (pathname === '/taxi') {
    extraLinks += `<section><h2>Mountain Fleet &amp; Luggage-Fit Calculator</h2><p>17 hill vehicles across 4 mountain tiers (Hatchback, Sedan, SUV, Luxury SUV/Tempo) with interactive passenger and suitcase capacity calculator for Bagdogra (IXB), NJP, Darjeeling, Sikkim, and Bhutan transfers.</p></section>`;
  }
  if (pathname === '/planner') {
    extraLinks += `<section><h2>Interactive Himalayan Trip Planner &amp; Aria AI Concierge</h2><p>Custom multi-day itinerary builder with localStorage draft persistence, printable summary, and Aria AI travel concierge backed by /api/ai-chat.</p></section>`;
  }

  return `<div id="root"><main data-prerender="static" class="prerender-semantic-fallback">
    ${crumbs}
    <h1>${esc(heading)}</h1>
    <p>${esc(meta.description)}</p>
    ${extraLinks}
    <section>
      <h2>Bagdogra (IXB) &amp; NJP Operations Desk</h2>
      <p>${esc(COMPANY_INFO.brand_name)} — Eastern Himalayan travel operator and booking desk covering Darjeeling, Sikkim, Dooars, Bhutan, and Zuluk Old Silk Route. WhatsApp/Phone: ${esc(COMPANY_INFO.phone_display)} | Email: ${esc(COMPANY_INFO.email)} | Hours: ${esc(COMPANY_INFO.operating_hours.mon_sat)}.</p>
    </section>
    ${coreLinks}
  </main></div>`;
}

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
  const baseHtml =
    pathname === '/'
      ? stripped
      : stripped.replace(/<link\s+rel="preload"[^>]*kanchenjunga_sunrise[^>]*>\s*/i, '');
  return baseHtml
    .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${tags}`)
    .replace('<div id="root"></div>', buildStaticBodyFallback(pathname, meta));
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

// Prerender known route aliases
const ROUTE_ALIASES: Record<string, string> = {
  '/home-preview': '/',
  '/travel-studio': '/planner',
  '/destinations/zuluk-silk-route-advanture-amp-himalayan-views': '/destinations/zuluk-silk-route-adventure-himalayan-views',
  '/packages/darjeeling-sikkim-via-peeling': '/packages/darjeeling-sikkim-via-pelling',
  '/hotels/divine-peeling-veg-viewpoint': '/hotels/divine-pelling-veg-viewpoint'
};

for (const [alias, target] of Object.entries(ROUTE_ALIASES)) {
  const html = render(target, resolveRouteMeta(target));
  mkdirSync(join(dist, alias), { recursive: true });
  writeFileSync(join(dist, alias, 'index.html'), html);
}

// Prerender /admin (noindex) and any custom CMS pages
const adminMeta: RouteMeta = {
  title: 'Administrator Studio | MyTravelExpert',
  description: 'Protected live website editor for MyTravelExpert.',
  noindex: true
};
mkdirSync(join(dist, '/admin'), { recursive: true });
writeFileSync(join(dist, '/admin', 'index.html'), render('/admin', adminMeta));

try {
  const cmsRaw = JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/cms-config.json', import.meta.url)), 'utf8'));
  if (Array.isArray(cmsRaw?.customPages)) {
    for (const cp of cmsRaw.customPages) {
      if (cp?.slug) {
        const p = `/${String(cp.slug).replace(/^\/+|\/+$/g, '')}`;
        mkdirSync(join(dist, p), { recursive: true });
        writeFileSync(
          join(dist, p, 'index.html'),
          render(p, { title: `${cp.title || 'Page'} | MyTravelExpert`, description: cp.description || '' })
        );
      }
    }
  }
} catch {
  // ignore
}

writeFileSync(join(dist, '404.html'), render('/404', NOT_FOUND));
console.log(`prerendered ${routes.length} canonical routes + hotel aliases + 404.html`);
