import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BASE_URL,
  NOT_FOUND,
  canonicalFor,
  listAllRoutes,
  listIndexableRoutes,
  resolveRouteMeta
} from './routeMeta.ts';
import {
  getSearchIndex,
  getSearchRegions,
  getSearchSuggestions,
  normalizeSearchQuery,
  searchTravel,
  SEARCH_EMPTY_STATE
} from '../services/searchService.ts';
import { en } from '../i18n/messages/en.ts';
import { getSavedLocale, resolveLocale, translate } from '../i18n/index.ts';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const knownAliases = new Set([
  '/home-preview',
  '/travel-studio',
  '/destinations/zuluk-silk-route-advanture-amp-himalayan-views',
  '/packages/darjeeling-sikkim-via-peeling',
  '/hotels/divine-peeling-veg-viewpoint'
]);
const assetPrefixes = ['/images/', '/media/', '/favicon', '/og-image', '/robots.txt', '/sitemap.xml'];
let checks = 0;

function check(condition, message) {
  checks += 1;
  assert.ok(condition, message);
}

function walkTsx(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return walkTsx(path);
    return /\.(tsx|ts)$/.test(entry.name) ? [path] : [];
  });
}

function normalizeInternalPath(value) {
  const path = value.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  return path;
}

function isKnownRoute(path) {
  if (knownAliases.has(path)) return true;
  return listAllRoutes().some((route) => normalizeInternalPath(route) === path);
}

const allRoutes = listAllRoutes();
const indexableRoutes = listIndexableRoutes();
const canonicalUrls = indexableRoutes.map(canonicalFor);

check(new Set(allRoutes).size === allRoutes.length, 'Route registry contains duplicate paths');
check(new Set(canonicalUrls).size === canonicalUrls.length, 'Indexable routes contain duplicate canonical URLs');
check(new URL(BASE_URL).protocol === 'https:' && !new URL(BASE_URL).search && !new URL(BASE_URL).hash,
  'Canonical base must be a clean public HTTPS origin');
check(
  canonicalFor('/packages/darjeeling-4n-5d/?utm_source=qa#top') === canonicalFor('/packages/darjeeling-4n-5d'),
  'Canonical removes query, fragment and trailing slash variants'
);
check(
  canonicalFor('/destinations/%E0%A4%A').startsWith(`${BASE_URL}/destinations/`),
  'Canonical generation handles malformed percent escapes without throwing'
);
check(canonicalUrls.every((url) => {
  const parsed = new URL(url);
  return parsed.protocol === 'https:' && parsed.origin === new URL(BASE_URL).origin;
}), 'All indexable canonical URLs are public HTTPS URLs on the configured origin');
check(!indexableRoutes.includes('/under-development'), 'Under-development page must not be indexable');
check(NOT_FOUND.noindex === true, 'Not-found metadata must remain noindex');

for (const route of indexableRoutes) {
  const meta = resolveRouteMeta(route);
  check(Boolean(meta.title.trim()), `Missing title for ${route}`);
  check(Boolean(meta.description.trim()), `Missing description for ${route}`);
  check(meta.title.length <= 80, `Title exceeds the reviewed 80-character ceiling for ${route}`);
  check(meta.description.length >= 120 && meta.description.length <= 170,
    `Description length is outside the reviewed 120–170 character range for ${route}`);
  check(Boolean(meta.imageAlt?.trim()), `Missing social image alt text for ${route}`);
  check(meta.imageWidth > 0 && meta.imageHeight > 0, `Missing social image dimensions for ${route}`);
  check(!meta.noindex, `Indexable route marked noindex: ${route}`);
  check(canonicalFor(route).startsWith(`${BASE_URL}/`), `Invalid canonical for ${route}`);
}

const sitemapPath = join(projectRoot, 'public/sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
  match[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
);
check(sitemapUrls.length === indexableRoutes.length, 'Sitemap count matches indexable route count');
check(new Set(sitemapUrls).size === sitemapUrls.length, 'Sitemap contains no duplicate canonical URLs');
check(sitemapUrls.every((url) => canonicalUrls.includes(url)), 'Sitemap contains only known indexable canonical URLs');
for (const route of allRoutes.filter((path) => resolveRouteMeta(path).noindex)) {
  check(!sitemapUrls.includes(canonicalFor(route)), `Sitemap must exclude noindex route ${route}`);
}

const routeFiles = walkTsx(join(projectRoot, 'src'));
const staticLinkPattern = /\b(?:href|to)\s*=\s*(?:"(\/[^"]*)"|'(\/[^']*)'|\{\s*['"](\/[^'"]*)['"]\s*\})/g;
const brokenLiteralLinks = [];
for (const file of routeFiles) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(staticLinkPattern)) {
    const href = match[1] ?? match[2] ?? match[3];
    if (!href || assetPrefixes.some((prefix) => href.startsWith(prefix))) continue;
    const path = normalizeInternalPath(href);
    if (path.startsWith('/#') || path === '#') continue;
    if (!isKnownRoute(path)) brokenLiteralLinks.push({ file: relative(projectRoot, file), href });
  }
}
check(brokenLiteralLinks.length === 0,
  `Broken static internal href/to paths: ${JSON.stringify(brokenLiteralLinks.slice(0, 20))}`);

const catalogue = getSearchIndex();
check(catalogue.length > 0, 'Search index is populated from business/editorial data');
check(catalogue.every((record) => {
  const url = new URL(record.href);
  const path = normalizeInternalPath(url.pathname);
  return url.origin === new URL(BASE_URL).origin && isKnownRoute(path);
}), 'Every search item links to a route in the canonical route registry');
check(searchTravel('').length === 0, 'Empty search query returns a clear empty state rather than all inventory');
check(Boolean(SEARCH_EMPTY_STATE.title && SEARCH_EMPTY_STATE.description), 'Search empty-state messaging exists');
check(['destination', 'package', 'hotel', 'article'].every((category) =>
  catalogue.some((record) => record.category === category)), 'All four real-data search categories are represented');
check(getSearchRegions('all').includes('Sikkim'), 'Region filter options include data-backed Sikkim results');
check(searchTravel('gangtok', { category: 'destination' }).every((item) =>
  item.record.category === 'destination'), 'Category filter excludes other result types');
check(searchTravel('gangtok', { region: 'Sikkim' }).length > 0,
  'Region filter returns matching records');
check(getSearchSuggestions('darjeeling').length > 0,
  'Autocomplete suggestions include matching published content');
check(searchTravel('no-such-place-xyz').length === 0,
  'Unmatched query returns no fabricated result');
check(normalizeSearchQuery('  KAÑCHENJUNGA  ') === normalizeSearchQuery('kanchenjunga'),
  'Search normalization handles diacritics, case and whitespace');
for (const record of catalogue) {
  const firstToken = normalizeSearchQuery(record.title).split(' ')[0];
  const match = searchTravel(firstToken, { category: record.category, limit: 100 })
    .some((result) => result.record.id === record.id);
  check(match, `Search cannot retrieve actual content item ${record.id}`);
}

const englishKeys = Object.keys(en);
check(englishKeys.length > 0, 'English dictionary has translation keys');
for (const locale of ['hi', 'ne']) {
  const resolution = resolveLocale(locale);
  check(!resolution.available && resolution.resolved === 'en',
    `${locale} must explicitly fall back until content is translated`);
  for (const key of englishKeys) {
    check(Boolean(translate(key, locale)), `Fallback returned empty translation for ${locale}:${key}`);
  }
}
check(getSavedLocale().resolved === 'en' || typeof window !== 'undefined',
  'Server-side locale initialization safely defaults to English');

console.log(
  `Discovery integrity: ${checks} assertions passed; ${allRoutes.length} known routes, ` +
  `${indexableRoutes.length} indexable routes, ${catalogue.length} search records, ` +
  `${routeFiles.length} TypeScript source files scanned for literal internal links.`
);
