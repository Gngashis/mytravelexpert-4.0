import {
  DESTINATIONS,
  HOTELS,
  MAGAZINE_ARTICLES,
  PACKAGES
} from '../data/businessData';
import type { DestinationItem, HotelProperty, MagazineArticle, TourPackage } from '../data/businessData';
import { canonicalFor } from '../seo/routeMeta';

export type SearchCategory = 'destination' | 'package' | 'hotel' | 'article';

export interface SearchRecord {
  id: string;
  category: SearchCategory;
  title: string;
  description: string;
  href: string;
  region: string;
  keywords: string[];
  image?: string;
}

export interface SearchFilters {
  category?: SearchCategory | 'all';
  region?: string;
  limit?: number;
}

export interface SearchMatch {
  record: SearchRecord;
  score: number;
}

const normalize = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');

const destinationRecord = (item: DestinationItem): SearchRecord => ({
  id: `destination:${item.slug}`,
  category: 'destination',
  title: item.name,
  description: item.overview,
  href: `/destinations/${item.slug}`,
  region: [item.state_region, item.country].filter(Boolean).join(', '),
  keywords: [item.city, item.state_region, item.country, ...item.attractions],
  image: item.image
});

const packageRecord = (item: TourPackage): SearchRecord => ({
  id: `package:${item.slug}`,
  category: 'package',
  title: item.name,
  description: item.overview,
  href: `/packages/${item.slug}`,
  region: item.destination,
  keywords: [item.destination, item.duration, ...item.highlights],
  image: item.image
});

const hotelRecord = (item: HotelProperty): SearchRecord => ({
  id: `hotel:${item.slug}`,
  category: 'hotel',
  title: item.name,
  description: item.description,
  href: `/hotels/${item.slug}`,
  region: [item.city, item.state, item.country].filter(Boolean).join(', '),
  keywords: [
    item.also_known_as ?? '',
    item.city,
    item.state,
    item.country,
    ...item.amenities,
    ...(item.room_types ?? [])
  ],
  image: item.exterior_image
});

const articleRecord = (item: MagazineArticle): SearchRecord => ({
  id: `article:${item.slug}`,
  category: 'article',
  title: item.title,
  description: item.subtitle,
  href: `/magazine/${item.slug}`,
  region: item.category,
  keywords: [
    item.category,
    item.author,
    item.altitude_fact,
    item.gateway_fact,
    item.best_time,
    ...item.sections.flatMap((section) => [section.heading, section.body])
  ],
  image: item.image
});

const SEARCH_INDEX: readonly SearchRecord[] = [
  ...DESTINATIONS.map(destinationRecord),
  ...PACKAGES.map(packageRecord),
  ...HOTELS.map(hotelRecord),
  ...MAGAZINE_ARTICLES.map(articleRecord)
].map((record) => ({ ...record, href: canonicalFor(record.href) }));

const CATEGORY_LABELS: Record<SearchCategory, string> = {
  destination: 'Destinations',
  package: 'Packages & itineraries',
  hotel: 'Partner stays',
  article: 'Travel journal'
};

export function normalizeSearchQuery(query: string): string {
  return normalize(query);
}

/** Returns the immutable source-data-backed search catalogue; no synthetic inventory is added. */
export function getSearchIndex(): readonly SearchRecord[] {
  return SEARCH_INDEX;
}

export function getSearchRegions(category: SearchCategory | 'all' = 'all'): string[] {
  return [...new Set(
    SEARCH_INDEX
      .filter((record) => category === 'all' || record.category === category)
      .flatMap((record) => record.region.split(',').map((part) => part.trim()))
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));
}

function scoreRecord(record: SearchRecord, query: string, tokens: string[]): number {
  const title = normalize(record.title);
  const description = normalize(record.description);
  const region = normalize(record.region);
  const keywords = normalize(record.keywords.join(' '));
  const fullText = `${title} ${region} ${keywords} ${description}`;
  if (!tokens.every((token) => fullText.includes(token))) return 0;

  let score = 10;
  if (title === query) score += 140;
  else if (title.startsWith(query)) score += 100;
  else if (title.includes(query)) score += 75;
  if (region.includes(query)) score += 55;
  if (tokens.every((token) => title.includes(token))) score += 45;
  else if (tokens.every((token) => region.includes(token))) score += 35;
  else if (tokens.every((token) => keywords.includes(token))) score += 22;
  if (description.includes(query)) score += 8;
  return score;
}

export function searchTravel(query: string, filters: SearchFilters = {}): SearchMatch[] {
  const normalizedQuery = normalizeSearchQuery(query);
  if (!normalizedQuery) return [];

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const matches = SEARCH_INDEX
    .filter((record) => {
      if (filters.category && filters.category !== 'all' && record.category !== filters.category) return false;
      if (filters.region && normalize(filters.region) !== normalize(record.region) &&
          !normalize(record.region).includes(normalize(filters.region))) return false;
      return true;
    })
    .map((record) => ({ record, score: scoreRecord(record, normalizedQuery, tokens) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.record.title.localeCompare(b.record.title));

  return matches.slice(0, Math.max(1, Math.min(filters.limit ?? 20, 100)));
}

/** Search-as-you-type suggestions are real data titles/regions, not generated destinations. */
export function getSearchSuggestions(query: string, filters: SearchFilters = {}, limit = 6): string[] {
  const normalizedQuery = normalizeSearchQuery(query);
  if (normalizedQuery.length < 2) return [];

  const suggestions = new Set<string>();
  for (const { record } of searchTravel(query, { ...filters, limit: 100 })) {
    suggestions.add(record.title);
    if (suggestions.size >= Math.max(1, Math.min(limit, 12))) break;
  }

  if (!suggestions.size) {
    for (const region of getSearchRegions(filters.category ?? 'all')) {
      const normalizedRegion = normalize(region);
      if (normalizedRegion.includes(normalizedQuery) || normalizedQuery.includes(normalizedRegion)) {
        suggestions.add(region);
        if (suggestions.size >= Math.max(1, Math.min(limit, 12))) break;
      }
    }
  }
  return [...suggestions];
}

export function getSearchCategoryLabel(category: SearchCategory): string {
  return CATEGORY_LABELS[category];
}

export const SEARCH_EMPTY_STATE = {
  title: 'No matching travel content',
  description: 'Try a destination, town, travel style, hotel name, or a shorter search.',
  suggestion: 'Popular searches are drawn from our published destinations and itineraries.'
} as const;
