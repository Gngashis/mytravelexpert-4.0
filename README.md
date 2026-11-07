# MyTravelExpert 4.0

> Premium Eastern Himalayan Travel Platform & Logistics Desk covering Darjeeling, Sikkim, Dooars, and Bhutan.

## Overview

MyTravelExpert 4.0 is an accessible, high-performance web application designed for travelers exploring the Eastern Himalayas. It combines curated regional itineraries, telemetry-driven field guides, mountain hotel lookbooks, prepaid car rental tariffs, and direct WhatsApp-connected itinerary booking via our Bagdogra Airport (IXB) operations desk.

## Stack Architecture

- **Framework:** React 19 (`react`, `react-dom`, `react-router-dom` v7)
- **Tooling:** Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite`)
- **Language:** TypeScript 5.7
- **Icons:** Lucide React
- **Visuals:** COBE interactive canvas globe, responsive motion lookbooks, and CSS-driven alpine telemetry
- **Prerendering & SEO:** Static Site Generation (SSG) prerenderer emitting 49 canonical route HTML files, Open Graph metadata, Schema.org `@graph` JSON-LD, and `sitemap.xml`

## Core Directory Structure

```
├── public/                 # Static assets, favicon, robots.txt, sitemap.xml, images, media
├── scripts/
│   ├── gen-sitemap.ts      # Automated XML sitemap generator
│   ├── prerender.ts        # Build-time static HTML prerenderer
│   ├── serve.mjs           # Zero-dependency local production preview server
│   └── verify-live-seo.mjs # Headless Playwright automated verification test suite
├── src/
│   ├── components/         # Layout (AtlasNavbar, MonolithFooter), booking, and UI modules
│   ├── data/               # Curated destinations, tour packages, hotels, and business facts
│   ├── pages/              # Route pages (Home, Destinations, Packages, Hotels, Taxi, Planner, Magazine, Contact, Legal)
│   ├── seo/                # Route metadata registry, canonical normalizer, and Schema.org builder
│   ├── App.tsx             # Root router with code-splitting
│   ├── main.tsx            # Client entry point
│   └── index.css           # Design tokens, typography, and theme styling
├── vercel.json             # Vercel deployment configuration with cleanUrls & asset caching
└── package.json            # Scripts and dependencies
```

## Available Scripts

- `bun run dev` / `npm run dev`: Starts the local development server at `http://127.0.0.1:4300`.
- `bun run build` / `npm run build`: Executes TypeScript verification (`tsc -b`), sitemap generation, Vite production bundling, and prerendering of all 49 routes into `dist/`.
- `bun run serve` / `node scripts/serve.mjs`: Serves the static `dist/` directory on `http://127.0.0.1:4310/` with exact production HTTP semantics (200 for files/directories, 404 for missing paths).

## Deployment & Hosting

Configured for zero-configuration static deployment on Vercel:
- **Build Command:** `bun run build` (or `npm run build`)
- **Output Directory:** `dist`
- **Routing:** Static prerendered HTML with clean URLs (`cleanUrls: true`) and client-side hydration fallback.

## Verified Business Information

- **Brand:** MyTravelExpert
- **Operations Hub:** Bagdogra International Airport (IXB) / Siliguri Hub, West Bengal
- **WhatsApp Support Desk:** +91 8001247778
- **Email:** infomytravelexpert4306@gmail.com
- **Operating Hours:** Monday – Saturday, 8:00 AM – 8:00 PM IST
