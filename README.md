# MyTravelExpert 4.0

Custom-engineered Eastern Himalayan and North East India travel platform operating from Bagdogra (IXB) and New Jalpaiguri (NJP), covering Darjeeling, Sikkim, Dooars, Zuluk (Old Silk Route), Bhutan, Assam, Meghalaya, and Arunachal Pradesh.

Live URL: https://mytravelexpert.me/  
Engineering Dossier: https://mytravelexpert.me/engineering

## Stack Table

| Layer | Technology | Version | Role |
|---|---|---|---|
| UI Library | React / React DOM | `19.0.0` | Declarative component hierarchy and lazy Suspense boundaries |
| Router | React Router DOM | `7.2.0` | Client navigation synchronized with static prerendered HTML |
| Language | TypeScript | `5.7.2` | Strict `tsc -b` project checks across 243 exported types/interfaces |
| Bundler | Vite | `6.4.6` | Manual vendor chunk splitting and production asset hashing |
| Styling | Tailwind CSS | `4.0.9` | Design tokens and responsive utility styling via `@tailwindcss/vite` |
| 3D Visualisation | Three.js | `0.187.0` | Lazy-loaded interactive Himalayan travel globe |
| Icons | Lucide React | `0.475.0` | Tree-shaken SVG icon components |
| AI SDK & Providers | `@google/genai` + Groq + OpenRouter | `3.3.0` | Multi-provider LLM concierge with 401 circuit breaker and PII redaction |
| Image Processing | Sharp (dev) | `0.35.5` | Responsive `-w768.webp` and `-w1280.webp` variant generation |
| Hosting | Vercel | Edge + Node.js | Static CDN, Brotli immutable assets, and `/api/*` serverless endpoints |

## Architecture Diagram

```text
Browser / Crawler
   |
   +--> Vercel Edge CDN (Brotli, HSTS, CSP, immutable /assets/*)
   |       |-- 54 Prerendered HTML routes (dist/ from scripts/prerender.ts)
   |       |-- Responsive WebP imagery (public/images/himalayas/*-w*.webp)
   |       |-- Machine Layer (/sitemap.xml, /robots.txt, /llms.txt, /capabilities.json, /humans.txt, /.well-known/security.txt)
   |
   +--> Vercel Node.js Serverless Functions (/api/*, Cache-Control: no-store)
           |-- /api/ai-chat                (Groq -> OpenRouter -> Gemini + PII masking + zero-price guard)
           |-- /api/ai-gateway             (Structured itinerary generation)
           |-- /api/ai-audio-tour          (Procedural + TTS audio storyteller)
           |-- /api/ai-photo-studio        (Archive-grounded concept visual generator)
           |-- /api/enquiry                (Shared schema validation, honeypot, rate limit 10/10m)
           |-- /api/enquiry-process-outbox (POST-only CRON_SECRET Bearer authenticated worker)
           |-- /api/admin/auth             (Constant-time HMAC session cookie auth)
```

## Setup

```bash
bun install
bun run dev        # Local dev server on http://127.0.0.1:4560
bun run test       # Run all 3 automated regression suites (111 assertions)
bun run build      # TypeScript check, sitemap/robots generation, Vite build, 54-route prerender
bun run preview    # Local preview of dist/
```

## Folder Map

```text
├── api/                    # Vercel Node.js serverless endpoints and shared security/email/storage libs
├── public/                 # Static assets, responsive WebP sets, reports/, .well-known/, llms.txt, humans.txt
├── scripts/                # Build-time prerenderer, sitemap/robots generator, media pipeline, 7 test suites
├── src/
│   ├── cms/                # Optional authenticated visual editor context and overlay
│   ├── components/         # Layout, HeroBookingBox, Aria concierge, 3D globe, planner, fleet calculator
│   ├── data/               # Typed JSON catalogs (destinations, packages, hotels, taxis, contact, schemas)
│   ├── pages/              # Route pages including Home, Destinations, Packages, Hotels, Taxi, Planner, Engineering
│   ├── seo/                # Route metadata registry, canonical normalizer, Schema.org @graph builder
│   └── styles/             # Global tokens and AriaConcierge.css
├── index.html              # Root document (lang="en-IN", responsive WebP hero preload)
├── vercel.json             # Edge redirects, rewrites, security headers, and cache rules
└── BUILD-LOG.md            # Dated six-month engineering milestone log
```

## Testing

- `bun run test` executes `test-master-regression.ts` (32 assertions), `test-enquiry-architecture.ts` (32 assertions), and `test-enquiry-reliability.ts` (47 assertions) for 111 passing assertions.
- `bun scripts/test-globe-journey.ts` verifies 225 assertions for the interactive Three.js 3D Himalayan globe.
- `bun audit` verifies zero known vulnerabilities across 239 packages.

## Accessibility Notes

- Root HTML language set to `en-IN` with skip-to-content link targeting `#main`.
- Desktop header dropdowns support keyboard focus, blur, and Escape dismissal; `Hotels & Cabs` operates as a semantic `<button>` menu trigger.
- Modals (`QuickEnquiryModal` and Aria) implement Tab focus trapping and body scroll locking.
- Form controls on `/planner`, `/taxi` range sliders, and `HeroBookingBox` expose programmatic labels, `aria-invalid`, and `role="alert"` error regions.

## Deployment

Deployed on Vercel (`my-travelexpert-production`) with build command `bun run build` and output directory `dist`. Every production deployment preserves rollback references and verifies live routes, security headers, and bundle integrity against `https://mytravelexpert.me/`.

## Built with AI assistance, authored by hand

This repository contains hand-authored TypeScript, React, CSS, and Node.js application code—not a website builder export, not a no-code template, and not vibe-coded boilerplate. Any historical scaffold or `.aistudio/` prototyping references reflect early workspace experimentation; the production architecture, data schemas, prerender pipeline, security controls, and component hierarchy are authored and maintained directly by Ashis Gurung, with AI coding assistants used selectively for boilerplate scaffolding, refactoring passes, and regression test generation under direct developer review.

## Topics

`react` `typescript` `vite` `tailwindcss` `threejs` `vercel` `seo` `prerendering` `travel-platform` `accessibility` `himalayas`

## License

MIT License — see [LICENSE](./LICENSE).
