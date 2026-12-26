# ADR-001: Build-Time Static Prerendering over Next.js SSR or Astro

- **Status:** Accepted
- **Date:** 2026-07-12
- **Deciders:** Lead Engineer

## Context

MyTravelExpert serves 75+ routes across Eastern Himalayan destinations, tour packages, partner hotels, mountain taxi fleet listings, travel guides, policy disclosures, and engineering evidence pages. Every piece of content rendered on those routes is static and known at build time. There is no per-request database read required to paint a page, no logged-in traveller account state, and no real-time inventory feed. The business operates on a quote-based model handled directly by the Bagdogra desk rather than an automated checkout cart.

Search crawlers and AI retrieval agents still need complete HTML, route-specific titles, descriptions, canonical links, Open Graph metadata, and Schema.org `@graph` JSON-LD on the very first HTTP response without executing client-side JavaScript.

## Decision

I chose to prerender every canonical route to static HTML at build time directly from the React 19 + TypeScript + Vite source tree (via `scripts/prerender.ts`), mounting the interactive React app client-side with `createRoot()`, rather than adopting Next.js SSR or rewriting the project in Astro islands.

## Alternatives Considered

- **(a) Next.js App Router (SSR / RSC):** Rejected. It introduces a server runtime tier, framework upgrade churn, and ongoing runtime compute cost for a site that has zero dynamic per-request page content. Our only dynamic requirements are stateless serverless API endpoints (`/api/enquiry`, `/api/ai-chat`, etc.), which already run cleanly as small Vercel Functions.
- **(b) Astro (Islands Architecture):** Rejected. The existing codebase already contained 119 React components (88 under `src/components/` plus page/module components) implementing the interactive trip planner, luggage calculator, Aria concierge modal, and lazy-loaded Three.js route globe. Rewriting those components into Astro templates would spend substantial effort for marginal runtime gain on a site that is already statically served.
- **(c) Client-Only SPA:** Rejected. Serving an empty `<div id="root"></div>` shell is unacceptable for crawlability, link previews, and non-JS AI agents that expect meaningful HTML and structured data in the initial response.

## Consequences

### Accepted Trade-Offs
- Initial main JS payload is 154 KB raw / 39.9 KB gzip (before lazy chunks load on interaction).
- Measured mobile Total Blocking Time (TBT) sits at 0–36 ms in local Chrome Lighthouse runs.
- `scripts/prerender.ts` is a custom build step that must be kept in sync whenever new routes or static fallback sections are added.
- There is no HTML streaming or per-request React Server Component rendering.

### Positive Outcomes
- Every route ships complete, crawlable HTML and route-specific Schema.org JSON-LD immediately.
- Zero runtime SSR compute cost on page views.
- Pure CDN-only edge serving with Brotli compression and immutable 1-year caching on hashed `/assets/*`.
- Deterministic build-time validation of canonical URLs, staggered sitemap `lastmod` dates, and metadata completeness.

## Revisit If

I would revisit this decision if live hotel/vehicle inventory or authenticated traveller accounts become real-time per-request requirements, or if the total route count exceeds approximately 500 pages and build-time prerendering slows deployments meaningfully.
