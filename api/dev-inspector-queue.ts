import type { IncomingMessage, ServerResponse } from 'node:http';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const QUEUE_FILE = resolve(process.cwd(), '.selected-component.json');
const HISTORY_FILE = resolve(process.cwd(), '.selected-component-history.json');

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Never expose local dev visual-inspector endpoint in production/Vercel deployments.
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, private');
    res.end(JSON.stringify({ ok: false, error: 'Not Found' }));
    return;
  }

  const origin = req.headers.origin || '';
  const isLocalOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (isLocalOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, private');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    let oversized = false;
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 32_768) {
        oversized = true;
      }
    });
    req.on('end', () => {
      if (oversized) {
        res.statusCode = 413;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
        return;
      }
      try {
        const data = JSON.parse(body || '{}');
        const enriched = {
          ...data,
          receivedAt: new Date().toISOString()
        };
        writeFileSync(QUEUE_FILE, JSON.stringify(enriched, null, 2), 'utf8');

        // Append to history
        try {
          let history: any[] = [];
          if (existsSync(HISTORY_FILE)) {
            history = JSON.parse(readFileSync(HISTORY_FILE, 'utf8') || '[]');
          }
          history.unshift(enriched);
          if (history.length > 50) history = history.slice(0, 50);
          writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
        } catch {
          // Ignore history write failure
        }

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, saved: enriched }));
      } catch (err: any) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: err?.message }));
      }
    });
    return;
  }

  if (req.method === 'GET') {
    if (existsSync(QUEUE_FILE)) {
      const content = readFileSync(QUEUE_FILE, 'utf8');
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(content);
    } else {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ selected: null }));
    }
    return;
  }

  if (req.method === 'DELETE') {
    try {
      if (existsSync(QUEUE_FILE)) {
        writeFileSync(QUEUE_FILE, JSON.stringify({ selected: null, clearedAt: new Date().toISOString() }, null, 2), 'utf8');
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: true, cleared: true }));
    } catch (err: any) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: err?.message }));
    }
    return;
  }

  res.statusCode = 405;
  res.end('Method Not Allowed');
}
