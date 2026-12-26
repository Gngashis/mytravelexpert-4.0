import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';

export const Adr001Page: React.FC = () => (
  <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-20">
    <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
      <Breadcrumbs />
      <header className="space-y-3 border-b border-[#162620]/12 pb-6">
        <p className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32]">
          Architecture Decision Record
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
          ADR-001: Build-Time Static Prerendering over Next.js SSR or Astro
        </h1>
        <p className="font-mono-tech text-xs text-[#4E5A55]">
          Status: Accepted · Date: 2026-07-12 · Deciders: Lead Engineer
        </p>
      </header>

      <section className="space-y-2 text-sm sm:text-base leading-relaxed">
        <h2 className="font-serif-display text-2xl text-[#162620]">Context</h2>
        <p>
          MyTravelExpert serves 75+ routes across Eastern Himalayan destinations, tour packages, partner hotels, mountain taxi fleet listings, travel guides, policy disclosures, and engineering evidence pages. Every piece of content rendered on those routes is static and known at build time. There is no per-request database read required to paint a page, no logged-in traveller account state, and no real-time inventory feed. The business operates on a quote-based model handled directly by the Bagdogra desk rather than an automated checkout cart.
        </p>
        <p>
          Search crawlers and AI retrieval agents still need complete HTML, route-specific titles, descriptions, canonical links, Open Graph metadata, and Schema.org <code>@graph</code> JSON-LD on the very first HTTP response without executing client-side JavaScript.
        </p>
      </section>

      <section className="space-y-2 text-sm sm:text-base leading-relaxed">
        <h2 className="font-serif-display text-2xl text-[#162620]">Decision</h2>
        <p>
          I chose to prerender every canonical route to static HTML at build time directly from the React 19 + TypeScript + Vite source tree (via <code>scripts/prerender.ts</code>), mounting the interactive React app client-side with <code>createRoot()</code>, rather than adopting Next.js SSR or rewriting the project in Astro islands.
        </p>
      </section>

      <section className="space-y-2 text-sm sm:text-base leading-relaxed">
        <h2 className="font-serif-display text-2xl text-[#162620]">Alternatives Considered</h2>
        <ul className="list-disc pl-5 space-y-2 text-[#162620]/90">
          <li>
            <strong>(a) Next.js App Router (SSR / RSC):</strong> Rejected. It introduces a server runtime tier, framework upgrade churn, and ongoing runtime compute cost for a site that has zero dynamic per-request page content. Our only dynamic requirements are stateless serverless API endpoints (<code>/api/enquiry</code>, <code>/api/ai-chat</code>, etc.), which already run cleanly as small Vercel Functions.
          </li>
          <li>
            <strong>(b) Astro (Islands Architecture):</strong> Rejected. The existing codebase already contained 119 React components (88 under <code>src/components/</code> plus page/module components) implementing the interactive trip planner, luggage calculator, Aria concierge modal, and lazy-loaded Three.js route globe. Rewriting those components into Astro templates would spend substantial effort for marginal runtime gain on a site that is already statically served.
          </li>
          <li>
            <strong>(c) Client-Only SPA:</strong> Rejected. Serving an empty <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code> shell is unacceptable for crawlability, link previews, and non-JS AI agents that expect meaningful HTML and structured data in the initial response.
          </li>
        </ul>
      </section>

      <section className="space-y-3 text-sm sm:text-base leading-relaxed">
        <h2 className="font-serif-display text-2xl text-[#162620]">Consequences</h2>
        <div className="space-y-1.5">
          <h3 className="font-semibold text-[#162620]">Accepted Trade-Offs</h3>
          <ul className="list-disc pl-5 space-y-1 text-[#4E5A55]">
            <li>Initial main JS payload is 154 KB raw / 39.9 KB gzip (before lazy chunks load on interaction).</li>
            <li>Measured mobile Total Blocking Time (TBT) sits at 0–36 ms in local Chrome Lighthouse runs.</li>
            <li><code>scripts/prerender.ts</code> is a custom build step that must be kept in sync whenever new routes or static fallback sections are added.</li>
            <li>There is no HTML streaming or per-request React Server Component rendering.</li>
          </ul>
        </div>
        <div className="space-y-1.5">
          <h3 className="font-semibold text-[#162620]">Positive Outcomes</h3>
          <ul className="list-disc pl-5 space-y-1 text-[#4E5A55]">
            <li>Every route ships complete, crawlable HTML and route-specific Schema.org JSON-LD immediately.</li>
            <li>Zero runtime SSR compute cost on page views.</li>
            <li>Pure CDN-only edge serving with Brotli compression and immutable 1-year caching on hashed <code>/assets/*</code>.</li>
            <li>Deterministic build-time validation of canonical URLs, staggered sitemap <code>lastmod</code> dates, and metadata completeness.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-2 text-sm sm:text-base leading-relaxed rounded-2xl bg-[#F4F0E8] border border-[#162620]/12 p-5">
        <h2 className="font-serif-display text-2xl text-[#162620]">Revisit If</h2>
        <p>
          I would revisit this decision if live hotel/vehicle inventory or authenticated traveller accounts become real-time per-request requirements, or if the total route count exceeds approximately 500 pages and build-time prerendering slows deployments meaningfully.
        </p>
      </section>

      <footer className="pt-4 border-t border-[#162620]/12 flex flex-wrap gap-4 text-sm">
        <Link to="/engineering" className="text-[#C85A32] hover:underline">Back to Engineering Dossier</Link>
        <Link to="/source" className="text-[#162620] hover:text-[#C85A32] underline">Source Evidence</Link>
        <a
          href="https://github.com/Gngashis/mytravelexpert-4.0/blob/main/src/pages/adr/ADR-001-rendering-strategy.md"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#162620] hover:text-[#C85A32] underline"
        >
          Markdown Source (GitHub)
        </a>
      </footer>
    </article>
  </div>
);
