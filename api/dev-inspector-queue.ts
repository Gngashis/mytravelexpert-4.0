import type { IncomingMessage, ServerResponse } from 'node:http';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const QUEUE_FILE = resolve(process.cwd(), '.selected-component.json');
const HISTORY_FILE = resolve(process.cwd(), '.selected-component-history.json');

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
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
