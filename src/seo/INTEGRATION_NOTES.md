# Search, SEO and localization handoff

## Unified search

`src/services/searchService.ts` builds a read-only index from the existing destination,
package, partner hotel and magazine data. It exports:

- `searchTravel(query, { category, region, limit })`
- `getSearchSuggestions(query, filters, limit)`
- `getSearchRegions(category)`
- `getSearchIndex()` for UI category counts/empty results
- `normalizeSearchQuery`, `getSearchCategoryLabel`, `SEARCH_EMPTY_STATE`

All links are built from existing slugs and normalized with `canonicalFor`; search output
contains no price, inventory or availability claims. A minimal shared-page hook for Gemini:

```tsx
import { searchTravel, getSearchSuggestions, SEARCH_EMPTY_STATE } from '../services/searchService';
```

Keep the search input/results component in the Gemini-owned page or a separately assigned UI
namespace. The service has no routing/UI side effects and is ready for client-side result links.
Existing `/packages?q=` filtering remains supported and is the structured-data SearchAction
target; do not publish a `/search` route until Gemini wires a real page for it.

## Technical SEO

- `BASE_URL` accepts only a public HTTPS origin from `VITE_SITE_URL`/`SITE_URL`; invalid,
  local, loopback and private IPv4 values fall back to `https://mytravelexpert.me`.
- Canonicals strip query/hash/trailing slash, normalize dynamic slugs, and safely handle
  malformed percent encoding.
- `listIndexableRoutes()` excludes noindex routes; `gen-sitemap.ts` emits unique HTTPS
  canonical URLs only. `listAllRoutes()` remains complete for prerender generation.
- Hotel structured data no longer emits a fabricated/placeholder price range. Article
  `datePublished` is derived from each article's existing publication field; the fabricated
  `dateModified` value was removed.
- Unknown routes remain noindex and produce no canonical or JSON-LD through the existing SEO
  component. Page routing and HTML status handling remain Gemini-owned.

## Localization status

The foundation provides typed keys, an English source dictionary, fallback resolution,
locale-aware number/date formatters and a drop-in `LocalePreference` control.
**Only English is currently available.** Hindi and Nepali are explicitly disabled until
human-reviewed page translations are supplied; they resolve safely to English and do not
emit localized SEO metadata or alternate-language tags.

## Verification

Run `bun run src/seo/verifyDiscovery.mjs` from the repository root after running the sitemap
generator (`bun run scripts/gen-sitemap.ts`). The check validates route/meta/canonical
consistency, generated sitemap membership, noindex exclusion, known literal internal links,
all search result routes, normalized queries and locale fallbacks. It does not replace an
external crawler, production HTTP status check or review of computed/dynamic links.

`scripts/gen-sitemap.ts` and `scripts/prerender.ts` are Copilot-owned in the Phase 6 manifest;
no shared app, package, Vite, router or root configuration file was changed.
