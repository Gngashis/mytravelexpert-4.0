import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import aiPhotoStudioHandler from './api/ai-photo-studio';
import aiChatHandler from './api/ai-chat';
import aiGatewayHandler from './api/ai-gateway';
import aiAudioTourHandler from './api/ai-audio-tour';
import devInspectorHandler from './api/dev-inspector-queue';
import enquiryHandler from './api/enquiry';
import leadWebhookHandler from './api/lead-webhook';
import outboxProcessorHandler from './api/enquiry-process-outbox';

const slugify = (v: string): string =>
  v.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function buildValidRouteSet(): Set<string> {
  const valid = new Set<string>([
    '/',
    '/destinations',
    '/packages',
    '/hotels',
    '/taxi',
    '/planner',
    '/magazine',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/admin'
  ]);

  try {
    const dests = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/destinations.json'), 'utf8'));
    for (const d of dests) {
      valid.add(`/destinations/${slugify(d.slug)}`);
      valid.add(`/destinations/${d.slug.toLowerCase()}`);
    }
    const pkgs = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/packages.json'), 'utf8'));
    for (const p of pkgs) {
      valid.add(`/packages/${slugify(p.slug)}`);
      valid.add(`/packages/${p.slug.toLowerCase()}`);
    }
    const hotels = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/hotels.json'), 'utf8'));
    for (const h of hotels) {
      valid.add(`/hotels/${slugify(h.slug)}`);
      valid.add(`/hotels/${h.slug.toLowerCase()}`);
    }
    // Canonical hotel aliases
    [
      'kingston-gangtok',
      'kava-suites',
      'rufina-pinasa-residency',
      'divine-himalayan-resort',
      'divine-the-celeste',
      'rufina-premiere-hotels-amp-resorts',
      'rufina-premiere-hotels-and-resorts'
    ].forEach((s) => valid.add(`/hotels/${s}`));

    // Magazine article slugs
    [
      'sikkim-travel-guide-2026-land-of-gods',
      'darjeeling-travel-guide-2026-queen-himalayas',
      'old-silk-route-zuluk-nathang-dispatch',
      'dooars-wildlife-corridor-gorumara-jaldapara'
    ].forEach((s) => valid.add(`/magazine/${s}`));
  } catch {
    // fallback if JSON read fails
  }

  return valid;
}

function mteGenuine404Plugin(): Plugin {
  const validRoutes = buildValidRouteSet();

  const apiMiddleware = (req: any, res: any, next: () => void) => {
    const rawUrl = (req.url || '/').split('?')[0].split('#')[0];
    if (rawUrl === '/api/ai-photo-studio') {
      Promise.resolve(aiPhotoStudioHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/ai-gateway') {
      Promise.resolve(aiGatewayHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/ai-chat') {
      Promise.resolve(aiChatHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/ai-audio-tour') {
      Promise.resolve(aiAudioTourHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/dev-inspector-queue') {
      Promise.resolve(devInspectorHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/enquiry') {
      Promise.resolve(enquiryHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/lead-webhook') {
      Promise.resolve(leadWebhookHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl === '/api/enquiry-process-outbox') {
      Promise.resolve(outboxProcessorHandler(req, res)).catch((err) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
      });
      return;
    }
    if (rawUrl.startsWith('/api/')) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: `API route ${rawUrl} not found` }));
      return;
    }
    next();
  };

  const checkMiddleware = (req: any, res: any, next: () => void) => {
    const rawUrl = (req.url || '/').split('?')[0].split('#')[0];
    if (
      req.method === 'GET' &&
      !rawUrl.startsWith('/api/') &&
      !rawUrl.startsWith('/@') &&
      !rawUrl.startsWith('/src/') &&
      !rawUrl.startsWith('/node_modules/') &&
      !rawUrl.startsWith('/assets/') &&
      !rawUrl.startsWith('/images/') &&
      !rawUrl.startsWith('/media/') &&
      !/\.[a-zA-Z0-9]+$/.test(rawUrl)
    ) {
      const decoded = decodeURIComponent(rawUrl).replace(/\/$/, '') || '/';
      const lower = decoded.toLowerCase();
      let isKnown = validRoutes.has(decoded) || validRoutes.has(lower);
      if (!isKnown) {
        const parts = decoded.split('/').filter(Boolean);
        if (parts.length === 2 && ['destinations', 'packages', 'hotels', 'magazine'].includes(parts[0])) {
          const candidate = `/${parts[0]}/${slugify(parts[1])}`;
          if (validRoutes.has(candidate)) isKnown = true;
        }
      }
      if (!isKnown) {
        res.statusCode = 404;
      }
    }
    next();
  };

  return {
    name: 'mte-genuine-404-status',
    configureServer(server) {
      server.middlewares.use(apiMiddleware);
      server.middlewares.use(checkMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiMiddleware);
      server.middlewares.use(checkMiddleware);
    }
  };
}

export default defineConfig({
  plugins: [mteGenuine404Plugin(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('/src/data/')) {
            return 'business-data';
          }
        }
      }
    }
  },
  // Isolated local preview for the NEW primary project only.
  // Never 4300 (legacy unified preview) — strictPort fails safely instead of shifting ports.
  server: {
    port: 4560,
    strictPort: true,
    host: '127.0.0.1',
    fs: {
      allow: [process.cwd()]
    }
  }
});
