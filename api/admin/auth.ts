/**
 * MyTravelExpert — Vercel Administrator Session Endpoint
 * Route: /api/admin/auth
 *
 * Replaces legacy Cloudflare-only functions/api/admin/auth so /admin never
 * triggers HTTP 404 on Vercel production while enforcing strict constant-time
 * authentication and HttpOnly/SameSite=Strict signed session cookies.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { enforceSecurity } from '../_lib/security.js';

const COOKIE_NAME = 'mte_admin_session';
const SESSION_TTL_SEC = 8 * 60 * 60;

function getAdminSecret(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function signToken(exp: number, secret: string): string {
  const payload = `admin:${exp}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}:${sig}`;
}

function verifyToken(token: string | undefined, secret: string): boolean {
  if (!token || !secret) return false;
  const parts = token.split(':');
  if (parts.length !== 3 || parts[0] !== 'admin') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || Date.now() > exp * 1000) return false;
  const expected = signToken(exp, secret);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function parseCookies(cookieHeader: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

export default async function handler(req: any, res: any) {
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 20,
    windowMs: 60_000,
    endpoint: 'admin-auth'
  });

  const send = (status: number, body: Record<string, unknown>, extraHeaders: Record<string, string> = {}) => {
    if (res && typeof res.setHeader === 'function') {
      for (const [k, v] of Object.entries({ ...corsHeaders, ...extraHeaders })) {
        res.setHeader(k, v);
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, private');
      res.statusCode = status;
      res.end(JSON.stringify(body));
      return;
    }
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store, private', ...corsHeaders, ...extraHeaders }
    });
  };

  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'OPTIONS') return send(204, {});
  if (!pass) return send(429, { ok: false, authenticated: false, error: 'Too many authentication attempts.' });

  const secret = getAdminSecret();
  const cookieHeader = String(req.headers?.cookie || req.headers?.get?.('cookie') || '');
  const cookies = parseCookies(cookieHeader);

  if (method === 'GET') {
    const authenticated = Boolean(secret) && verifyToken(cookies[COOKIE_NAME], secret);
    return send(200, {
      ok: true,
      authenticated,
      configured: Boolean(secret)
    });
  }

  if (method === 'DELETE') {
    return send(
      200,
      { ok: true, authenticated: false },
      { 'Set-Cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=0` }
    );
  }

  if (method !== 'POST') {
    return send(405, { ok: false, error: 'Method Not Allowed' });
  }

  if (!secret) {
    return send(503, {
      ok: false,
      authenticated: false,
      error: 'Administrator studio is currently disabled on this deployment (ADMIN_PASSWORD not configured).'
    });
  }

  let password = '';
  try {
    if (req.body && typeof req.body === 'object') {
      password = String(req.body.password || '');
    } else if (typeof req.json === 'function') {
      const j = await req.json();
      password = String(j?.password || '');
    } else {
      const raw = await new Promise<string>((resolve, reject) => {
        let acc = '';
        req.on('data', (c: any) => {
          acc += c;
          if (acc.length > 4096) reject(new Error('Payload too large'));
        });
        req.on('end', () => resolve(acc));
        req.on('error', reject);
      });
      password = String(JSON.parse(raw || '{}')?.password || '');
    }
  } catch {
    return send(400, { ok: false, authenticated: false, error: 'Invalid JSON body.' });
  }

  const a = Buffer.from(password);
  const b = Buffer.from(secret);
  const matched = a.length === b.length && timingSafeEqual(a, b);
  if (!matched) {
    return send(401, { ok: false, authenticated: false, error: 'Invalid administrator password.' });
  }

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const token = signToken(exp, secret);
  return send(
    200,
    { ok: true, authenticated: true },
    {
      'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=${SESSION_TTL_SEC}`
    }
  );
}
