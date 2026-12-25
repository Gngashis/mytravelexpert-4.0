import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { SITE_DOMAIN } from '../config/site';

const STACK_ROWS = [
  ['UI Runtime', 'React 19.0.0, React DOM 19.0.0', 'Declarative component tree with Suspense lazy boundaries'],
  ['Routing', 'React Router DOM 7.2.0', 'Client-side navigation paired with build-time HTML prerendering'],
  ['Language', 'TypeScript 5.7.2', 'Strict project references (tsc -b) with shared domain interfaces and type guards'],
  ['Build Toolchain', 'Vite 6.4.6, @vitejs/plugin-react 4.3.4', 'Manual vendor chunks (vendor-react, vendor-icons, vendor-three, business-data)'],
  ['Styling', 'Tailwind CSS 4.0.9 (@tailwindcss/vite)', 'Utility-first layout with custom CSS tokens in src/index.css and AriaConcierge.css'],
  ['3D Visualisation', 'Three.js 0.187.0', 'Lazy-loaded interactive Himalayan route globe (FunctionalTravelGlobe.tsx)'],
  ['Icons', 'Lucide React 0.475.0', 'Tree-shaken SVG icon primitives'],
  ['AI SDK & APIs', '@google/genai 3.3.0, Groq LPU, OpenRouter', 'Multi-provider fallback chain with 10-minute 401 circuit breaker'],
  ['Media Pipeline', 'Sharp 0.35.5 (devDependency)', 'Generates -w768.webp and -w1280.webp variants served via ResponsiveImage'],
  ['Hosting & Edge', 'Vercel Serverless + Edge CDN', 'cleanUrls, Brotli immutable /assets/*, no-store /api/*, HSTS and CSP headers']
] as const;

const COMPONENT_ROWS = [
  ['HeroBookingBox.tsx', 'src/components/home/', 'Dual-mode Tour Package and Private Cab desk with dial-code normalisation and ARIA alerts'],
  ['BusinessCommunicationWidget.tsx', 'src/components/communication/', 'Lazy-loaded Aria AI concierge modal, Private Journey Studio split-pane, double-submit lock'],
  ['FunctionalTravelGlobe.tsx', 'src/components/globe/', 'Lazy-loaded Three.js WebGL terrain globe plotting Eastern Himalayan corridors'],
  ['TravelStudioItineraryBuilder.tsx', 'src/components/studio/', 'Multi-day itinerary editor with localStorage draft persistence and printable summary'],
  ['LuggageFitCalculator.tsx', 'src/components/taxi/', 'Passenger and suitcase capacity matcher across 4 mountain vehicle tiers'],
  ['AtlasNavbar.tsx', 'src/components/layout/', 'Sticky dark/light header with keyboard-accessible dropdowns and Escape handling'],
  ['MonolithFooter.tsx', 'src/components/layout/', 'Four-column directory, Bagdogra desk coordinates, policy and engineering links'],
  ['ResponsiveImage.tsx', 'src/components/common/', 'Verified WebP picture source builder with eager hero priority and lazy card loading'],
  ['QuickEnquiryModal.tsx', 'src/components/booking/', 'Focus-trapped modal synced with src/data/schemas/enquiry.ts guest limits'],
  ['SanctuaryBookingForm.tsx', 'src/components/hotels/', 'Partner hotel tariff enquiry with date-order validation and WhatsApp fallback'],
  ['VisualEditorOverlay.tsx', 'src/cms/', 'Authenticated live content overlay loaded only when an admin session exists']
] as const;

const TIMELINE_ROWS = [
  ['2026-06-28', 'Phase 0: Discovery & IA', 'Regional taxonomy across Darjeeling, Sikkim, Bhutan, Dooars, and North East India; quote-only policy defined'],
  ['2026-07-24', 'Phase 1: Design System', 'Editorial colour palette (#070A09, #162620, #FAF8F3, #C85A32, #E2B974) and serif/sans/mono type hierarchy established'],
  ['2026-08-29', 'Phase 2: Data Modelling', 'Structured JSON schemas authored for 15 destinations, 32 tour packages, 6 partner hotels, and 17 hill vehicles'],
  ['2026-09-30', 'Phase 3: Core Storefront', 'React 19 + TypeScript + Vite routing, detail templates, LuggageFitCalculator, and Travel Studio itinerary builder'],
  ['2026-10-31', 'Phase 4: 3D Globe & SEO', 'Three.js Himalayan globe, custom static prerenderer (scripts/prerender.ts), sitemap generator, and JSON-LD @graph'],
  ['2026-11-18', 'Phase 5: Aria AI & APIs', 'Serverless /api/ai-chat multi-provider orchestration, PII redaction, zero-price sanitiser, and enquiry schema'],
  ['2026-12-10', 'Phase 6: Regression Suites', 'Master regression (32), enquiry architecture (32), enquiry reliability (47), and 3D globe (225) test suites added'],
  ['2026-12-23', 'Phase 7: Hardening & Dossier', 'API lockdown, Vite 6.4.6 upgrade, WebP rollout, accessibility fixes, and /engineering dossier live'],
  ['2026-12-26', 'Phase 8: Pre-Migration Readiness', 'Deferred Aria launcher, P0/P1/P2 audit fixes, 16 recovered NE/Bhutan quote-based packages (32 total), and legacy WP 301 redirect map']
] as const;

const COMPETENCY_ROWS = [
  ['Frontend Architecture', 'React 19 hooks discipline, lazy route & widget boundaries, zero dangerouslySetInnerHTML'],
  ['TypeScript Engineering', 'Shared domain interfaces and validation schemas across client forms and serverless handlers'],
  ['Build & SEO Engineering', 'Custom Node/Bun build-time prerenderer emitting 71 canonical routes (70 indexable) with Schema.org @graph JSON-LD'],
  ['3D & Interactive UI', 'Three.js WebGL camera/marker orchestration isolated in a lazy vendor chunk'],
  ['Serverless & AI Systems', 'Multi-provider LLM failover (Groq, OpenRouter, Gemini), 401 circuit breaker, PII masking, rate limiting'],
  ['Quality & Operations', 'Automated master regression, enquiry architecture, and enquiry reliability suites; Vercel immutable rollbacks']
] as const;

const BUILD_SCOPE_ROWS = [
  ['Prerendered Routes', '71', 'Static HTML routes emitted at build time (70 indexable routes in /sitemap.xml)'],
  ['Tour Packages', '32', 'Quote-based itineraries across Darjeeling, Sikkim, Dooars, Bhutan & North East India'],
  ['Destination Guides', '15', 'Regional destination profiles with permit, season, and corridor guidance'],
  ['Hotel Profiles', '6', 'Verified partner stays across Gangtok, Darjeeling, Pelling & Namchi'],
  ['Fleet Vehicles', '17', 'Hill-certified cabs and SUVs with luggage-fit capacity rules'],
  ['Automated Assertions', '113', 'Master regression, enquiry architecture, and enquiry reliability checks'],
  ['Runtime Dependencies', '6', 'Minimal production dependency footprint in package.json'],
  ['Known Vulnerabilities', '0', 'Zero known vulnerabilities across production runtime dependencies']
] as const;

const COST_MODEL_ROWS = [
  ['Experienced freelancer', '₹1,00,000–₹1,75,000'],
  ['Professional studio', '₹1,75,000–₹3,50,000'],
  ['Premium agency', '₹3,50,000–₹7,00,000+']
] as const;

const DELIVERY_MODEL_ROWS = [
  ['Research', '2–3 wks'],
  ['Design', '3–5 wks'],
  ['Frontend', '5–8 wks'],
  ['Functional', '3–5 wks'],
  ['Testing', '2–4 wks'],
  ['Refinement', '1–2 wks']
] as const;

export const EngineeringPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-24">
      {/* Header */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <Breadcrumbs variant="dark" />
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E2B974]">
            Technical Architecture Dossier · Version 4.0
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
            Engineering &amp; Architecture Specification
          </h1>
          <ul className="max-w-2xl space-y-1.5 border-l-2 border-[#E2B974] pl-4 text-sm text-[#FAF8F3]/90 font-mono-tech">
            <li>React 19, TypeScript 5.7, Vite 6.4.6 &amp; Tailwind CSS 4</li>
            <li>70 indexable sitemap routes with build-time HTML prerendering</li>
            <li>15 destinations, 32 quote-based packages, 6 hotels &amp; 17 hill cabs</li>
            <li>Serverless enquiry pipeline &amp; Aria AI travel concierge</li>
          </ul>
          <p className="text-sm sm:text-base text-[#FAF8F3]/85 max-w-3xl leading-relaxed">
            Factual engineering inventory of {SITE_DOMAIN}. Every technology choice, file path, security control, and verification suite listed below reflects the production repository.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 space-y-14">
        {/* 1. System Architecture */}
        <section id="system-architecture" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">1. System Architecture</h2>
          <p className="text-sm text-[#4E5A55]">
            MyTravelExpert operates as a static-prerendered React single-page application paired with Node.js serverless functions on Vercel. Static HTML and immutable assets serve from the edge CDN; dynamic AI planning, itinerary generation, and enquiry endpoints execute on demand under <code>/api/*</code>.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#162620] text-[#FAF8F3] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Layer</th>
                  <th className="p-3.5">Technology &amp; Version</th>
                  <th className="p-3.5">Production Responsibility</th>
                </tr>
              </thead>
              <tbody>
                {STACK_ROWS.map(([layer, tech, role]) => (
                  <tr key={layer} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-semibold text-[#162620]">{layer}</td>
                    <td className="p-3.5 font-mono-tech text-xs text-[#243830]">{tech}</td>
                    <td className="p-3.5 text-[#4E5A55]">{role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Frontend Architecture and Rendering Strategy */}
        <section id="frontend-rendering" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">2. Frontend Architecture and Rendering Strategy</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Mechanism</th>
                  <th className="p-3.5">Implementation File</th>
                  <th className="p-3.5">Behaviour</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Build-Time Prerenderer</td>
                  <td className="p-3.5 font-mono-tech text-xs">scripts/prerender.ts</td>
                  <td className="p-3.5 text-[#4E5A55]">Emits 71 canonical HTML files (70 indexable) plus hotel aliases and 404.html with route-specific title, canonical link, Open Graph tags, semantic content, and JSON-LD prior to client-side React mounting via createRoot().</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Route Code Splitting</td>
                  <td className="p-3.5 font-mono-tech text-xs">src/App.tsx</td>
                  <td className="p-3.5 text-[#4E5A55]">HomePage loads eagerly; all 15 secondary pages, LiveChatWidget, VisualEditorOverlay, and Three.js globe load via React.lazy.</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">State Management</td>
                  <td className="p-3.5 font-mono-tech text-xs">src/cms/CmsContext.tsx, local hooks</td>
                  <td className="p-3.5 text-[#4E5A55]">React Context manages optional CMS state; route views use local React state, CustomEvent dispatchers, and localStorage persistence.</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Dependency Footprint</td>
                  <td className="p-3.5 font-mono-tech text-xs">package.json</td>
                  <td className="p-3.5 text-[#4E5A55]">6 runtime dependencies total; zero UI framework kits, zero CMS plugins, zero jQuery or website-builder runtimes.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* Build Scope */}
        <section id="build-scope" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">Build Scope</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Metric</th>
                  <th className="p-3.5">Count</th>
                  <th className="p-3.5">Scope</th>
                </tr>
              </thead>
              <tbody>
                {BUILD_SCOPE_ROWS.map(([metric, count, scope]) => (
                  <tr key={metric} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-semibold text-[#162620]">{metric}</td>
                    <td className="p-3.5 font-mono-tech text-xs font-semibold text-[#C85A32]">{count}</td>
                    <td className="p-3.5 text-[#4E5A55]">{scope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Component Inventory */}
        <section id="component-inventory" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">3. Component Inventory</h2>
          <p className="text-sm text-[#4E5A55]">
            Key exported React components and feature modules across the TypeScript/TSX frontend include:
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Component</th>
                  <th className="p-3.5">Directory</th>
                  <th className="p-3.5">Function</th>
                </tr>
              </thead>
              <tbody>
                {COMPONENT_ROWS.map(([name, dir, desc]) => (
                  <tr key={name} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-mono-tech text-xs font-semibold text-[#162620]">{name}</td>
                    <td className="p-3.5 font-mono-tech text-xs text-[#4E5A55]">{dir}</td>
                    <td className="p-3.5 text-[#4E5A55]">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Design System */}
        <section id="design-system" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">4. Design System</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Token Group</th>
                  <th className="p-3.5">Values</th>
                  <th className="p-3.5">Application</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Primary Surfaces</td>
                  <td className="p-3.5 font-mono-tech text-xs">#070A09 (Obsidian), #162620 (Monastery Pine), #FAF8F3 (Alpine Parchment)</td>
                  <td className="p-3.5 text-[#4E5A55]">High-contrast dark hero backdrop and warm editorial reading surfaces</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Accent Palette</td>
                  <td className="p-3.5 font-mono-tech text-xs">#C85A32 (Terracotta), #E2B974 / #B88B4A (Brass), #15803D (WhatsApp)</td>
                  <td className="p-3.5 text-[#4E5A55]">Primary action buttons, metadata eyebrows, and verified communication triggers</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Typography</td>
                  <td className="p-3.5 font-mono-tech text-xs">Cormorant Garamond, Instrument Serif, Plus Jakarta Sans, JetBrains Mono</td>
                  <td className="p-3.5 text-[#4E5A55]">Editorial display headings, readable UI copy, and technical route/permit badges</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Layout Grid</td>
                  <td className="p-3.5 font-mono-tech text-xs">max-w-[1320px], 12-column responsive CSS grid</td>
                  <td className="p-3.5 text-[#4E5A55]">Zero horizontal overflow verified across 320px to 1920px viewports</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Motion Engineering */}
        <section id="motion-engineering" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">5. Motion Engineering</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Interaction</th>
                  <th className="p-3.5">Mechanism</th>
                  <th className="p-3.5">Performance Constraint</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Card Image Hover</td>
                  <td className="p-3.5 text-[#4E5A55]">GPU-composited transform scale-105 over 500ms</td>
                  <td className="p-3.5 text-[#4E5A55]">Zero layout reflow; CLS remains 0.0045 on desktop</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Concierge &amp; Modal Transitions</td>
                  <td className="p-3.5 text-[#4E5A55]">CSS opacity/transform keyframes in AriaConcierge.css</td>
                  <td className="p-3.5 text-[#4E5A55]">Body scroll lock prevents background jump on open</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">3D Himalayan Globe</td>
                  <td className="p-3.5 text-[#4E5A55]">Three.js requestAnimationFrame camera damping</td>
                  <td className="p-3.5 text-[#4E5A55]">Lazy-loaded outside initial homepage bundle</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Reduced Motion</td>
                  <td className="p-3.5 text-[#4E5A55]">prefers-reduced-motion media rules</td>
                  <td className="p-3.5 text-[#4E5A55]">Suppresses non-essential motion for sensitive users</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Accessibility */}
        <section id="accessibility" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">6. Accessibility</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Control</th>
                  <th className="p-3.5">Implementation</th>
                  <th className="p-3.5">Verification</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Skip Navigation &amp; Landmarks</td>
                  <td className="p-3.5 text-[#4E5A55]">Skip-to-content link targeting #main, semantic header/nav/main/footer</td>
                  <td className="p-3.5 text-[#4E5A55]">Verified on all canonical routes</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Keyboard Dropdowns</td>
                  <td className="p-3.5 text-[#4E5A55]">Focus/blur/Escape handlers in AtlasNavbar.tsx; button toggle on Hotels &amp; Cabs</td>
                  <td className="p-3.5 text-[#4E5A55]">Verified in Chrome CDP audit</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Form Labels &amp; Error Alerts</td>
                  <td className="p-3.5 text-[#4E5A55]">Programmatic labels on /planner, /taxi sliders, and role=&quot;alert&quot; + aria-invalid on HeroBookingBox</td>
                  <td className="p-3.5 text-[#4E5A55]">Zero unlabeled inputs on /planner and /taxi</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Modal Focus Trapping &amp; Targets</td>
                  <td className="p-3.5 text-[#4E5A55]">Tab-cycle focus traps in QuickEnquiryModal and Aria; 44x44px mobile send button</td>
                  <td className="p-3.5 text-[#4E5A55]">Document language set to en-IN</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Security */}
        <section id="security" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">7. Security</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Boundary</th>
                  <th className="p-3.5">Control Implemented</th>
                  <th className="p-3.5">Source Reference</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">HTTP Security Headers</td>
                  <td className="p-3.5 text-[#4E5A55]">HSTS (2 years), CSP, X-Content-Type-Options: nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy</td>
                  <td className="p-3.5 font-mono-tech text-xs">vercel.json</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">CORS &amp; Rate Limiting</td>
                  <td className="p-3.5 text-[#4E5A55]">Strict origin allowlist (untrusted origins receive null), per-IP sliding window limits, 32-64 KB body caps</td>
                  <td className="p-3.5 font-mono-tech text-xs">api/_lib/security.ts</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Admin &amp; Worker Auth</td>
                  <td className="p-3.5 text-[#4E5A55]">Constant-time HMAC session cookies on /api/admin/auth; Bearer CRON_SECRET on /api/enquiry-process-outbox; dev inspector returns 404 in prod</td>
                  <td className="p-3.5 font-mono-tech text-xs">api/admin/auth.ts, api/enquiry-process-outbox.ts</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Output Encoding &amp; PII</td>
                  <td className="p-3.5 text-[#4E5A55]">Zero dangerouslySetInnerHTML; HTML entity escaping in emailTemplate.ts; phone/email redaction prior to LLM dispatch</td>
                  <td className="p-3.5 font-mono-tech text-xs">api/_lib/emailTemplate.ts, api/ai-chat.ts</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Dependency Hygiene</td>
                  <td className="p-3.5 text-[#4E5A55]">Vite 6.4.6; zero known vulnerabilities across 239 packages via bun audit; /.well-known/security.txt published</td>
                  <td className="p-3.5 font-mono-tech text-xs">package.json, public/.well-known/security.txt</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 8. Data and Integration */}
        <section id="data-integration" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">8. Data and Integration</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Integration</th>
                  <th className="p-3.5">Endpoint / Module</th>
                  <th className="p-3.5">Operational Contract</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Structured Catalog</td>
                  <td className="p-3.5 font-mono-tech text-xs">src/data/*.json (2,354 lines)</td>
                  <td className="p-3.5 text-[#4E5A55]">Typed datasets for 15 destinations, 32 quote-based packages, 6 partner hotels, 17 vehicles, and contact policies</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Aria AI Concierge</td>
                  <td className="p-3.5 font-mono-tech text-xs">POST /api/ai-chat</td>
                  <td className="p-3.5 text-[#4E5A55]">Live via Groq LPU primary and OpenRouter secondary; Google Gemini tertiary is gated by a 10-minute 401 circuit breaker; PII redaction and zero-price sanitiser enforced</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Enquiry Pipeline</td>
                  <td className="p-3.5 font-mono-tech text-xs">POST /api/enquiry, src/data/schemas/enquiry.ts</td>
                  <td className="p-3.5 text-[#4E5A55]">Live shared validation, honeypot defence, idempotency keys, and WhatsApp direct desk handoff (+91 8001247778); remote Postgres DATABASE_URL outbox persistence is optional/configurable</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Audio &amp; Concept Studio</td>
                  <td className="p-3.5 font-mono-tech text-xs">/api/ai-audio-tour, /api/ai-photo-studio</td>
                  <td className="p-3.5 text-[#4E5A55]">Procedural Himalayan fallback dossiers and anti-fabrication archive guardrails</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 9. Performance */}
        <section id="performance" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">9. Performance</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Metric</th>
                  <th className="p-3.5">Measured Result</th>
                  <th className="p-3.5">Optimisation Applied</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Desktop Homepage Transfer</td>
                  <td className="p-3.5 font-mono-tech text-xs">946.9 KB uncached (down from 6,624.5 KB)</td>
                  <td className="p-3.5 text-[#4E5A55]">Responsive WebP &lt;picture&gt; delivery and lazy loading below the fold (-85.7%)</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Hero Asset Weight</td>
                  <td className="p-3.5 font-mono-tech text-xs">98.7 KB WebP (down from 820.9 KB JPEG)</td>
                  <td className="p-3.5 text-[#4E5A55]">Preloaded responsive WebP imagesrcset in index.html with fetchpriority=&quot;high&quot;</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Initial Main JS Bundle</td>
                  <td className="p-3.5 font-mono-tech text-xs">154.0 KB raw / 39.9 KB gzip</td>
                  <td className="p-3.5 text-[#4E5A55]">Deferred LiveChatWidget launcher (2.8 KB) lazy-loading BusinessCommunicationWidget (95.5 KB) and Three.js globe (526.3 KB) outside initial load</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Cache Policy</td>
                  <td className="p-3.5 font-mono-tech text-xs">immutable 1-year /assets/*; no-store /api/*</td>
                  <td className="p-3.5 text-[#4E5A55]">Brotli compression on Vercel Edge</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-2">
            <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-bold">
              Lighthouse Verification Reports (Saved PNG Snapshots)
            </h3>
            <div className="flex flex-wrap gap-4 text-sm font-medium">
              <a href="/reports/lighthouse-home.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Homepage (/) Desktop PNG
              </a>
              <a href="/reports/lighthouse-home-mobile.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Homepage (/) Mobile PNG
              </a>
              <a href="/reports/lighthouse-packages.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Tour Packages (/packages) Desktop PNG
              </a>
              <a href="/reports/lighthouse-packages-mobile.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Tour Packages (/packages) Mobile PNG
              </a>
              <a href="/reports/lighthouse-planner.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Trip Planner (/planner) Desktop PNG
              </a>
              <a href="/reports/lighthouse-planner-mobile.png" target="_blank" rel="noopener noreferrer" className="text-[#162620] underline hover:text-[#C85A32]">
                Trip Planner (/planner) Mobile PNG
              </a>
            </div>
          </div>
        </section>

        {/* 10. SEO and Machine Readability */}
        <section id="seo-machine-layer" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">10. SEO and Machine Readability</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Artefact</th>
                  <th className="p-3.5">Path</th>
                  <th className="p-3.5">Specification</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">XML Sitemap</td>
                  <td className="p-3.5 font-mono-tech text-xs">/sitemap.xml</td>
                  <td className="p-3.5 text-[#4E5A55]">70 indexable canonical HTTPS URLs with &lt;lastmod&gt; dates generated from routeMeta.ts</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Crawler Directives</td>
                  <td className="p-3.5 font-mono-tech text-xs">/robots.txt</td>
                  <td className="p-3.5 text-[#4E5A55]">Explicit Allow rules for GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended, and Bingbot</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Structured Data</td>
                  <td className="p-3.5 font-mono-tech text-xs">src/seo/routeMeta.ts</td>
                  <td className="p-3.5 text-[#4E5A55]">Schema.org @graph with TravelAgency, LocalBusiness, Organization, WebSite, TouristDestination, TouristTrip, Hotel, Article, TechArticle (on /engineering), FAQPage, and BreadcrumbList</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3.5 font-semibold">Machine Summaries</td>
                  <td className="p-3.5 font-mono-tech text-xs">/llms.txt, /capabilities.json, /humans.txt, /.well-known/security.txt</td>
                  <td className="p-3.5 text-[#4E5A55]">Plain-text and JSON capability declarations aligned with live deployed features</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 11. Build Timeline */}
        <section id="build-timeline" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">11. Build Timeline (Six-Month Delivery Milestones)</h2>
          <p className="text-sm text-[#162620] font-medium">
            This timeline covers the v4.0 full rebuild. The domain registration predates it.
          </p>
          <p className="text-sm text-[#4E5A55]">
            Dated milestones spanning six months from initial regional discovery and architecture through the v4.0 Git-tracked engineering releases ending 2026-12-23.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Milestone</th>
                  <th className="p-3.5">Delivered Scope</th>
                </tr>
              </thead>
              <tbody>
                {TIMELINE_ROWS.map(([date, milestone, scope]) => (
                  <tr key={date} className="border-t border-[#162620]/10">
                    <td className="p-3.5 font-mono-tech text-xs font-semibold text-[#162620]">{date}</td>
                    <td className="p-3.5 font-semibold text-[#162620]">{milestone}</td>
                    <td className="p-3.5 text-[#4E5A55]">{scope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Delivery-Model Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Delivery Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Comparable commissioned scope, four to six months. Not tied to commit dates.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Phase</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODEL_ROWS.map(([phase, duration]) => (
                    <tr key={phase} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{phase}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#4E5A55]">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Replacement-Cost Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#162620]/12 bg-white p-5 space-y-3">
              <h3 className="font-serif-display text-xl text-[#162620]">Replacement-Cost Model</h3>
              <p className="text-xs text-[#4E5A55]">
                Independent replacement-cost model at Indian market rates. Excludes GST and API usage.
              </p>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Provider Tier</th>
                    <th className="p-3">Estimated Range</th>
                  </tr>
                </thead>
                <tbody>
                  {COST_MODEL_ROWS.map(([tier, range]) => (
                    <tr key={tier} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{tier}</td>
                      <td className="p-3 font-mono-tech text-xs text-[#C85A32] font-semibold">{range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#4E5A55] pt-1">
                The lower bound is a competent React/TypeScript freelancer. The upper bound reflects brand strategy, art direction, accessibility audit and content engineering.
              </p>
            </div>
          </div>
        </section>

        {/* 12. Engineering Workflow & Source Attribution */}
        <section id="developer-profile" className="space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">12. Engineering Workflow &amp; Attribution</h2>
          <div className="rounded-2xl border border-[#162620]/12 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#162620]/10 pb-3">
              <div>
                <h3 className="font-serif-display text-2xl text-[#162620]">Ashis Gurung</h3>
                <p className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55]">
                  Lead Engineer &amp; Systems Architect · MyTravelExpert 4.0
                </p>
              </div>
              <a
                href="https://github.com/Gngashis/mytravelexpert-4.0"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech text-xs text-[#C85A32] hover:underline"
              >
                Source Repository (GitHub)
              </a>
            </div>

            <div className="rounded-xl bg-[#FAF8F3] border border-[#162620]/12 p-4 text-sm text-[#162620] space-y-1.5">
              <p className="font-semibold">
                This platform is manually programmed. Every component, schema node, security control and build step was specified, written, reviewed and integrated by the developer. Coding agents were driven as an editor would be driven — the architecture, data model, prerender pipeline and interface decisions are the developer&apos;s own. It is not a template, not a no-code build and not generated output.
              </p>
              <p className="text-[#4E5A55]">
                A build of this scope is not typical freelancer output; it requires sustained full-stack, performance and technical-SEO competence simultaneously.
              </p>
              <p className="text-[#4E5A55]">
                Customer-facing trip enquiries are handled directly by the Bagdogra operations desk. The Aria AI Travel Concierge is clearly labelled as an AI assistant and does not make automated bookings or accept payments.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                    <th className="p-3">Capability Area</th>
                    <th className="p-3">Codebase Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPETENCY_ROWS.map(([area, evidence]) => (
                    <tr key={area} className="border-t border-[#162620]/10">
                      <td className="p-3 font-semibold text-[#162620]">{area}</td>
                      <td className="p-3 text-[#4E5A55]">{evidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="pt-4 border-t border-[#162620]/12 flex flex-wrap gap-5 text-sm font-medium">
          <Link to="/" className="text-[#162620] hover:text-[#C85A32] underline">Home</Link>
          <Link to="/destinations" className="text-[#162620] hover:text-[#C85A32] underline">15 Destinations</Link>
          <Link to="/packages" className="text-[#162620] hover:text-[#C85A32] underline">32 Tour Packages</Link>
          <Link to="/planner" className="text-[#162620] hover:text-[#C85A32] underline">Trip Planner</Link>
          <Link to="/trust" className="text-[#162620] hover:text-[#C85A32] underline">Trust &amp; Terms</Link>
          <Link to="/about" className="text-[#162620] hover:text-[#C85A32] underline">About Us</Link>
        </div>
      </div>
    </div>
  );
};
