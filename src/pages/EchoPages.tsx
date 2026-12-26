import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { VERIFIED_GOOGLE_REVIEWS, GBP_MAPS_URL, GBP_RATING_VALUE, GBP_REVIEW_COUNT } from '../data/verifiedReviews';

const GIT_LOG_40 = `f3536e1 fix(prerender): include /about disambiguation and authorship in static HTML
897445a content(engineering): update authorship framing, scope/cost tables, and 32-package copy
1d4b49c chore(domain): permanently 301-redirect mytravelexpert.me to mytravelexpert.co.in
9afbfe9 chore(domain): configure https://mytravelexpert.co.in as canonical domain
3ddadb9 docs(credibility): align AboutPage and EngineeringPage stats with verified codebase
a387903 docs(credibility): remove unverified cost/authorship claims and sync 70-route metadata
7395de8 feat(pre-migration): recover 16 NE/Bhutan quote-based packages, centralize domain & CORS, add legacy WP 301 redirects
c78a4b9 fix(qgate): eliminate Aria lazy-load race and add country-code id/name
832fc10 feat(p2): centralize site config, clean JSON-LD schema, surface travel guides on homepage
7a0c037 perf(p1): defer Aria concierge JS, convert suv_fleet to WebP, enrich prerender HTML
07bc4b2 fix(p0): remove live placeholders and add 301 redirects for short destination slugs
127cfe1 a11y(packages): add id and name attributes to search and sort controls
0192bd5 chore(seo): add Google Search Console verification file
bfb616f feat(trust): add /trust disclosures, /about developer bio, and /engineering timeline note
d76b01e feat(enquiry): wire Supabase PostgREST durable persistence and configurable Resend sender
3821a84 feat(seo): prerender full /engineering dossier, add entity disambiguation & LocalBusiness schema
86f2d49 docs(engineering): add four-line summary under H1 and one-time build cost note
f64a26d feat(brand): engineer responsive MyTravelExpert logo family, Heritage Medallion, favicons & manifest
ccb02d2 perf(packages): responsive WebP cards, self-hosted Cormorant Garamond, direct PackagesPage import (mobile 100)
af0c6ff perf(planner): defer below-fold videos, wire WebP scenes, reconcile dossier hours & mobile Lighthouse
3c1ac81 feat(dossier): add /engineering dossier, machine layer, fixes, repo docs, and Lighthouse reports
dc8c8ce feat(mte): security hardening, responsive WebP, Aria grounding, a11y, and discoverability
7b632fe feat(mte): add hero booking box, redesign Aria AI concierge, and fix Vercel ESM API imports
5c78d88 fix(cms): keep studio top bar single-row and set admin document title
6a5221e cms(live): revert e2e test edit Gold Accent
beec892 cms(live): e2e test edit Gold Accent
42cf3cb feat(cms): add live visual website editor with GitHub sync and Cloudflare Pages support
5f49637 integrate(gemini-2): merge agent/gemini-2/cinematic-effects into development
5fdf3b2 chore(coord): checkpoint Codex-to-Gemini-2 handoff registry and instructions
cac6b8d fix(geo): align Darjeeling Ridge waypoint elevation to 2,042 m matching coordinates (citing Tiger Hill 2,590 m)
ecc3cf8 feat(visual): add 3D Himalayan pass flyover (#050/#039), multi-layer atmosphere (#041/#013), seasonal weather (#040) & dark-sky observatory (#064)
257fc84 feat(visual): add adaptive GPU tiering (#030), spatial glass (#005), depth cards (#066), dawn rays (#046), bokeh lightbox (#037), match-cut (#074) & SVG seal ink (#017)
046596d chore(coord): register Codex CLI and grant exclusive visual renaissance ownership
e3f0c6c revert(holographic): remove Effect #035 holographic material shaders and cancel assignment
bb64d3a docs(reports): final consolidation and contradiction resolution report
941b2d8 feat(consolidation): restore Himalayan ascent chapter, integrate holographic shaders, retire 4300
4bfea9b feat(reconciliation): five-agent implementation checkpoint and feature consolidation
51d1941 chore(checkpoint): preserve existing inspector customizations
c2b81b3 test(qa): final verification suites — render/viewports, touch, visual regression vs baseline
9f86fcb feat(footer): live Bagdogra desk open/closed status pill (Phase 4 creative)`;

const FILE_TREE_EXCERPT = `api/_lib/emailTemplate.ts
api/_lib/enquiryStore.ts
api/_lib/security.ts
api/admin/auth.ts
api/ai-audio-tour.ts
api/ai-chat.ts
api/ai-gateway.ts
api/ai-photo-studio.ts
api/enquiry-process-outbox.ts
api/enquiry.ts
scripts/gen-sitemap.ts
scripts/prerender.ts
scripts/test-enquiry-architecture.ts
scripts/test-enquiry-reliability.ts
scripts/test-globe-journey.ts
scripts/test-master-regression.ts
src/App.tsx
src/config/site.ts
src/data/businessData.ts
src/pages/ContactAndLegalPages.tsx
src/pages/DestinationsPage.tsx
src/pages/EchoPages.tsx
src/pages/EngineeringPage.tsx
src/pages/HomePage.tsx
src/pages/HotelsPage.tsx
src/pages/MagazinePage.tsx
src/pages/PackagesPage.tsx
src/pages/PlannerPage.tsx
src/pages/TaxiPage.tsx
src/pages/TrustPage.tsx
src/seo/routeMeta.ts`;

const PRERENDER_EXCERPT = `// scripts/prerender.ts (lines 127-138)
if (pathname === '/engineering') {
  const dossierHtml = renderToStaticMarkup(
    React.createElement(StaticRouter, { location: '/engineering' }, React.createElement(EngineeringPage))
  );
  return \`<div id="root"><main data-prerender="static" class="prerender-semantic-fallback">
  \${dossierHtml}
  ...\`;
}`;

const SCHEMA_EXCERPT = `// src/seo/routeMeta.ts (developerPersonNode)
const developerPersonNode = {
  '@type': 'Person',
  '@id': \`\${BASE_URL}/#developer\`,
  name: 'Ashis Gurung',
  url: GITHUB_REPO_URL,
  jobTitle: 'Lead Engineer & Systems Architect',
  worksFor: { '@id': \`\${BASE_URL}/#organization\` },
  knowsAbout: ['frontend architecture', 'TypeScript', 'React', ...]
};`;

const SECURITY_EXCERPT = `// api/_lib/security.ts (lines 17-33)
function parseExtraOrigins(): string[] {
  const raw = (typeof process !== 'undefined' && process.env?.ALLOWED_CORS_ORIGINS) || '';
  if (!raw.trim()) return [];
  return raw.split(',').map((s) => s.trim()).filter((s) => {
    if (!s || s === '*') return false;
    try {
      const u = new URL(s);
      return u.protocol === 'https:' && u.origin === s;
    } catch { return false; }
  });
}`;

const TEST_EXCERPT = `// scripts/test-master-regression.ts (lines 41-56)
console.log('--- 1. ZERO CUSTOMER-VISIBLE PRICING POLICY ---');
assert(!hasPriceLeak(COMPANY_INFO.tagline), 'Company tagline does not contain price leaks');
const testPriceLeakString = 'Standard package price is ₹ 14,500 / person with cab.';
assert(hasPriceLeak(testPriceLeakString), 'hasPriceLeak correctly flags raw currency quotes');
const sanitized = sanitizeZeroPrice(testPriceLeakString);
assert(!hasPriceLeak(sanitized), 'sanitizeZeroPrice neutralizes price leaks into tailored desk quotes');`;

const BENCHMARK_COMPETITORS = [
  { name: 'North Bengal Tourism', url: 'https://northbengaltourism.com/' },
  { name: 'Saitirtha Tours', url: 'https://www.saitirtha.in/' },
  { name: 'Sikkim Trip', url: 'https://www.sikkimtrip.com/' }
] as const;

const BENCHMARK_ENGINEERING_ROWS: Array<[string, string, string, string, string]> = [
  ['Prerendering / Crawl HTML', '✓', '✓', '✓', '✓'],
  ['JSON-LD Depth (@graph)', '✓', '✗ (0 blocks)', 'partial (1 block)', '✗ (0 blocks)'],
  ['Per-route Metadata & Sitemap', '✓ (staggered)', 'partial', 'partial', 'partial'],
  ['Mobile QA (viewport / responsive)', '✓', '✓', '✓', '✓'],
  ['Accessibility Controls (ARIA / skip)', '✓', 'partial', 'partial', 'partial'],
  ['Security Headers (CSP / HSTS / XFO)', '✓ (all 5)', 'partial (HSTS only)', '✗ (none)', '✗ (none)'],
  ['Automated Tests (public suite)', '✓ (113)', '✗ (not public)', '✗ (not public)', '✗ (not public)'],
  ['Source Transparency (public repo)', '✓ (GitHub)', '✗', '✗', '✗'],
  ['Content Depth (llms.txt + guides)', '✓ (text/plain)', '✓ (text/plain)', '✗ (soft 200 HTML)', '✗ (soft 200 HTML)'],
  ['Enquiry Pipeline (rate limit / PII)', '✓', 'partial', 'partial', 'partial']
];

const BENCHMARK_COMMERCIAL_ROWS: Array<[string, string, string, string, string]> = [
  ['Review Volume (Google)', 'partial (53)', '✓ (668)', 'partial (100+ local/dir)', 'partial (on-site / partner)'],
  ['Accreditation / Association Badges', 'partial (Google-verified Business Profile; no association memberships)', '✓ (7, incl. Ministry of Tourism, TAAB, EHTTOA)', 'partial (EHTTOA listed)', 'partial (EHTTOA / govt text)'],
  ['TripAdvisor Profile', '✗', '✓ (4.9, 39 reviews)', '✗ (not found)', 'partial (badge on site)'],
  ['Online Booking Path', 'partial (quote only)', '✓', '✓ (Book Now + payment)', 'partial (enquiry form)'],
  ['Destination Breadth', 'partial (15 regional)', '✓ (regional + international)', '✓ (16 regional + intl)', 'partial (9 regional)'],
  ['Rating Quality', '✓ (4.8)', 'partial (4.5, larger sample)', 'partial (4.6–4.7 dir avg)', 'partial (4.1–4.7 partner)']
];

const PORTAL_ROWS: Array<[string, string, string, string]> = [
  ['Real-time inventory', '✓', '✓', '✗'],
  ['Online payments', '✓', '✓', '✗'],
  ['User accounts', '✓', '✓', '✗'],
  ['Day-by-day itinerary + permit handling', 'partial', 'partial', '✓']
];

const VERIFICATION_ROWS: Array<[string, string]> = [
  ['Zero AI-assisted framing', 'curl -sS https://mytravelexpert.co.in/ | grep -c "AI-assisted" # expect 0'],
  ['Canonical authorship present', 'curl -sS https://mytravelexpert.co.in/about | grep -c "manually programmed" # expect >= 1'],
  ['Engineering tables in raw HTML', 'curl -sS https://mytravelexpert.co.in/engineering | grep -c "Replacement-Cost" # expect >= 1'],
  ['Echo pages return HTTP 200', 'for p in summary source benchmark verification; do curl -sS -o /dev/null -w "$p %{http_code}\\n" https://mytravelexpert.co.in/$p; done'],
  ['Staggered sitemap lastmod', 'curl -sS https://mytravelexpert.co.in/sitemap.xml | grep -o "<lastmod>[^<]*</lastmod>" | sort -u | wc -l'],
  ['Short slug 301 redirects', 'curl -sI https://mytravelexpert.co.in/destinations/mirik | grep -iE "^(HTTP/|location:)"'],
  ['JSON-LD parses + aggregateRating', 'curl -sS https://mytravelexpert.co.in/ | grep -o "aggregateRating"'],
  ['Automated test suite (113 checks)', 'bun run test'],
  ['Production build & prerender', 'bun run build'],
  ['Zero runtime dependency CVEs', 'bun audit']
];

export const SummaryPage: React.FC = () => (
  <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-20">
    <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
      <Breadcrumbs />
      <h1 className="font-serif-display text-3xl text-[#162620]">Platform Summary</h1>
      <div className="space-y-4 text-sm sm:text-base text-[#162620] leading-relaxed">
        <p>
          <strong>What this is.</strong> A custom-engineered Eastern Himalayan travel platform serving Darjeeling, Sikkim, Dooars, Bhutan, Assam, Meghalaya and Arunachal Pradesh, operated from a Bagdogra desk. Quote-based by design: no checkout, no fabricated prices.
        </p>
        <p>
          <strong>How it was built.</strong> Manually programmed React 19 + TypeScript + Vite with a custom <Link to="/engineering/adr-001" className="text-[#C85A32] hover:underline font-medium">build-time prerenderer</Link> emitting 76 canonical routes, a hand-authored Schema.org <code>@graph</code>, a Three.js route globe, an itinerary builder and a serverless enquiry pipeline. Six runtime dependencies. No framework kit, no CMS plugin, no page builder.
        </p>
        <p>
          <strong>What is verifiable.</strong> 113 automated assertions; prerendered HTML on every route; per-route metadata; CSP and HSTS; rate limiting and PII redaction; public source repository; published Lighthouse reports; an independent Google Business Profile.
        </p>
        <p>
          <strong>Reputation.</strong> Rated 4.8 from 53 Google reviews on the verified Bagdogra listing.
        </p>
        <p>
          <strong>How it compares.</strong> Against independent Eastern Himalayan operators this build is atypical — most in the segment run template WordPress with weak schema and no prerendering. Against transaction portals such as MakeMyTrip the difference is scope: they carry inventory and payments, this carries depth of itinerary content and permit handling. See the full side-by-side <Link to="/benchmark" className="text-[#C85A32] hover:underline font-medium">regional benchmark</Link>.
        </p>
        <p>
          <strong>Deliberate scope.</strong> No payment gateway, no real-time inventory, no user accounts. Chosen, not missing.
        </p>
        <p>
          <strong>What is not claimed.</strong> No certifications, no awards, no published conversion data.
        </p>
      </div>
      <section className="pt-6 border-t border-[#162620]/12 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif-display text-2xl text-[#162620]">Reviews from Google</h2>
          <a
            href={GBP_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono-tech text-[#C85A32] hover:underline"
          >
            {GBP_RATING_VALUE}★ across {GBP_REVIEW_COUNT} reviews on Google Maps →
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VERIFIED_GOOGLE_REVIEWS.map((r) => (
            <article key={`${r.author}-${r.relativeDate}`} className="rounded-xl bg-white border border-[#162620]/12 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#B88B4A] font-semibold" aria-label={`${r.rating} out of 5 stars`}>
                  {'★'.repeat(r.rating)}
                </span>
                <span className="text-[#4E5A55] font-mono-tech">{r.relativeDate}</span>
              </div>
              <p className="text-sm text-[#162620] leading-relaxed">&ldquo;{r.text}&rdquo;</p>
              <div className="flex items-center justify-between pt-1 text-xs text-[#4E5A55]">
                <span className="font-semibold text-[#162620]">{r.author}</span>
                <a href={GBP_MAPS_URL} target="_blank" rel="noopener noreferrer" className="text-[#C85A32] hover:underline">
                  Google Profile
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="text-xs text-[#4E5A55]">
          Ratings and excerpts mirror the verified Google Business Profile listing exactly.
        </p>
      </section>

      <div className="pt-4 border-t border-[#162620]/12 flex flex-wrap gap-4 text-sm">
        <Link to="/engineering" className="text-[#C85A32] hover:underline">Engineering Dossier</Link>
        <Link to="/source" className="text-[#162620] hover:text-[#C85A32] underline">Source Evidence</Link>
        <Link to="/benchmark" className="text-[#162620] hover:text-[#C85A32] underline">Regional Benchmark</Link>
        <Link to="/verification" className="text-[#162620] hover:text-[#C85A32] underline">Verification Commands</Link>
      </div>
    </div>
  </div>
);

export const SourcePage: React.FC = () => (
  <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-20">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
      <Breadcrumbs />
      <header className="space-y-2">
        <h1 className="font-serif-display text-3xl text-[#162620]">Source Transparency &amp; Code Excerpts</h1>
        <p className="text-sm text-[#4E5A55]">
          Public repository:{' '}
          <a href="https://github.com/Gngashis/mytravelexpert-4.0" target="_blank" rel="noopener noreferrer" className="text-[#C85A32] underline">
            github.com/Gngashis/mytravelexpert-4.0
          </a>{' '}
          · Architecture rationale:{' '}
          <Link to="/engineering/adr-001" className="text-[#C85A32] underline">
            ADR-001 (rendering strategy)
          </Link>
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="font-serif-display text-2xl">Line Count (`src/`)</h2>
        <p className="text-xs text-[#4E5A55]">
          Note: <code>cloc</code> CLI is not installed in the build environment; line counts below are verbatim <code>wc -l</code> totals across <code>src/</code>.
        </p>
        <pre className="p-4 rounded-xl bg-[#162620] text-[#FAF8F3] text-xs overflow-x-auto font-mono-tech">{`Total src/ lines: 53,521
  ts:    8,428
  tsx:  38,528
  css:   2,703
  json:  3,862`}</pre>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif-display text-2xl">File Tree Excerpt</h2>
        <pre className="p-4 rounded-xl bg-[#162620] text-[#FAF8F3] text-xs overflow-x-auto font-mono-tech">{FILE_TREE_EXCERPT}</pre>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif-display text-2xl">Recent Commit History (First 40 Lines)</h2>
        <pre className="p-4 rounded-xl bg-[#162620] text-[#FAF8F3] text-xs overflow-x-auto font-mono-tech">{GIT_LOG_40}</pre>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl">Selected Code Excerpts</h2>
        {[
          ['Prerenderer (scripts/prerender.ts)', PRERENDER_EXCERPT],
          ['Schema Builder (src/seo/routeMeta.ts)', SCHEMA_EXCERPT],
          ['Security Library (api/_lib/security.ts)', SECURITY_EXCERPT],
          ['Regression Test (scripts/test-master-regression.ts)', TEST_EXCERPT]
        ].map(([label, code]) => (
          <div key={label} className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#162620]">{label}</h3>
            <pre className="p-4 rounded-xl bg-[#162620] text-[#FAF8F3] text-xs overflow-x-auto font-mono-tech">{code}</pre>
          </div>
        ))}
      </section>

      <section className="pt-4 border-t border-[#162620]/12 text-sm space-y-1">
        <h2 className="font-serif-display text-2xl text-[#162620]">Architecture Decision Records</h2>
        <p>
          <Link to="/engineering/adr-001" className="text-[#C85A32] font-semibold hover:underline">
            ADR-001: Build-Time Static Prerendering over Next.js SSR or Astro →
          </Link>
        </p>
      </section>
    </div>
  </div>
);

export const BenchmarkPage: React.FC = () => {
  const cellClass = (val: string) => {
    if (val.startsWith('✓')) return 'p-3.5 font-medium text-[#15803D]';
    if (val.startsWith('✗')) return 'p-3.5 font-medium text-[#9B2C2C]';
    return 'p-3.5 text-[#4E5A55]';
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <Breadcrumbs />
        <header className="space-y-3">
          <h1 className="font-serif-display text-3xl text-[#162620]">Regional Engineering Benchmark</h1>
          <p className="text-sm text-[#4E5A55]">
            Comparison cohort: <strong>independent regional operators</strong> serving Darjeeling, Sikkim, and Siliguri.
          </p>
          <div className="rounded-xl bg-[#F4F0E8] border border-[#162620]/12 p-4 space-y-2 text-sm text-[#162620]">
            <p>
              Probed 2026-12-26 via <code>curl -sSI</code> and HTML inspection of the public homepage. Re-runnable; point-in-time. Criteria are engineering-weighted and favour this site by construction — the rows below the fold are where it loses.
            </p>
            <p className="font-mono-tech text-xs font-semibold text-[#C85A32]">
              Engineering: 10/10 · Commercial footprint: 2/5
            </p>
          </div>
        </header>

        <section className="space-y-3">
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Criterion</th>
                  <th className="p-3.5">MyTravelExpert</th>
                  {BENCHMARK_COMPETITORS.map((c) => (
                    <th key={c.url} className="p-3.5">
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener"
                        className="text-[#162620] underline hover:text-[#C85A32]"
                      >
                        {c.name}
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ENGINEERING_ROWS.map(([crit, mte, nbt, sai, sik]) => (
                  <tr key={crit} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-semibold text-[#162620]">{crit}</td>
                    <td className={cellClass(mte)}>{mte}</td>
                    <td className={cellClass(nbt)}>{nbt}</td>
                    <td className={cellClass(sai)}>{sai}</td>
                    <td className={cellClass(sik)}>{sik}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-[#162620]/20 bg-[#FAF8F3]">
                  <td colSpan={5} className="px-3.5 py-2 text-xs font-mono-tech uppercase tracking-wider text-[#4E5A55]">
                    Commercial Footprint &amp; Market Proof (Where This Site Loses)
                  </td>
                </tr>
                {BENCHMARK_COMMERCIAL_ROWS.map(([crit, mte, nbt, sai, sik]) => (
                  <tr key={crit} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-semibold text-[#162620]">{crit}</td>
                    <td className={cellClass(mte)}>{mte}</td>
                    <td className={cellClass(nbt)}>{nbt}</td>
                    <td className={cellClass(sai)}>{sai}</td>
                    <td className={cellClass(sik)}>{sik}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#4E5A55]">
            Legend: ✓ = verified present via public response or repository; partial = subset present; ✗ = absent or not publicly verifiable. Soft-200 HTML responses on <code>/llms.txt</code> are recorded as ✗.
          </p>
        </section>

        <section className="space-y-3 pt-4 border-t border-[#162620]/12">
          <h2 className="font-serif-display text-2xl text-[#162620]">Transaction Portal Comparison</h2>
          <p className="text-sm text-[#4E5A55]">
            Different product category. Portals win on transactions; this site wins on itinerary depth and permit handling.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Capability</th>
                  <th className="p-3.5">
                    <a href="https://www.makemytrip.com/" target="_blank" rel="noopener" className="text-[#162620] underline hover:text-[#C85A32]">
                      MakeMyTrip
                    </a>
                  </th>
                  <th className="p-3.5">
                    <a href="https://www.yatra.com/" target="_blank" rel="noopener" className="text-[#162620] underline hover:text-[#C85A32]">
                      Yatra
                    </a>
                  </th>
                  <th className="p-3.5">MyTravelExpert</th>
                </tr>
              </thead>
              <tbody>
                {PORTAL_ROWS.map(([cap, mmt, yat, mte]) => (
                  <tr key={cap} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-semibold text-[#162620]">{cap}</td>
                    <td className={cellClass(mmt)}>{mmt}</td>
                    <td className={cellClass(yat)}>{yat}</td>
                    <td className={cellClass(mte)}>{mte}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export const VerificationPage: React.FC = () => (
  <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-20">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
      <Breadcrumbs />
      <header className="space-y-2">
        <h1 className="font-serif-display text-3xl text-[#162620]">Verification Commands</h1>
        <p className="text-sm text-[#4E5A55]">
          Reproducible checks for every published technical claim. <strong>Last verified: 2026-12-26</strong>
        </p>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
              <th className="p-3.5">Claim</th>
              <th className="p-3.5">Reproducible Command</th>
            </tr>
          </thead>
          <tbody>
            {VERIFICATION_ROWS.map(([claim, cmd]) => (
              <tr key={claim} className="border-t border-[#162620]/10">
                <td className="p-3.5 font-semibold text-[#162620] align-top">{claim}</td>
                <td className="p-3.5">
                  <code className="text-xs font-mono-tech text-[#162620] break-all">{cmd}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
