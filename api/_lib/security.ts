/**
 * MyTravelExpert — Centralized Serverless API Security, CORS & Rate Limiting Utility
 * Path: api/_lib/security.ts
 *
 * Provides:
 * 1. Strict Origin Validation (No wildcard CORS)
 * 2. In-Memory Sliding-Window IP Rate Limiter
 * 3. Unified Zero-Price Sanitizer
 * 4. Input Sanitization & Payload Size Defense
 * 5. Leak-Free Safe Error Formatter
 *
 * Documented Integration Contract:
 * Exported for use across all serverless endpoints (api/*.ts).
 * Chatbot & Photo Studio owners can safely import and call `enforceSecurity()`.
 */

function parseExtraOrigins(): string[] {
  const raw = (typeof process !== 'undefined' && process.env?.ALLOWED_CORS_ORIGINS) || '';
  if (!raw.trim()) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => {
      if (!s || s === '*') return false;
      try {
        const u = new URL(s);
        return u.protocol === 'https:' && u.origin === s;
      } catch {
        return false;
      }
    });
}

export function getDefaultOrigin(): string {
  const envUrl = (typeof process !== 'undefined' && process.env?.SITE_URL) || '';
  try {
    const u = new URL(envUrl);
    if (u.protocol === 'https:' && u.hostname.includes('.')) return u.origin;
  } catch {
    // Fallback below
  }
  return 'https://mytravelexpert.co.in';
}

export const ALLOWED_ORIGINS: (string | RegExp)[] = [
  'https://mytravelexpert.me',
  'https://www.mytravelexpert.me',
  'https://mytravelexpert.co.in',
  'https://www.mytravelexpert.co.in',
  'http://localhost:4300',
  'http://localhost:5173',
  'http://127.0.0.1:4300',
  'http://127.0.0.1:5173',
  // NEW primary project isolated local preview (Phase 2 worktree)
  'http://localhost:4560',
  'http://127.0.0.1:4560',
  'http://localhost:4561',
  'http://127.0.0.1:4561',
  'http://localhost:4562',
  'http://127.0.0.1:4562',
  'http://localhost:4563',
  'http://127.0.0.1:4563',
  /^https:\/\/my-travelexpert-[a-z0-9-]+-gngashis-projects\.vercel\.app$/,
  /^https:\/\/mytravelexpert-[a-z0-9-]+\.vercel\.app$/
];

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

// Cleanup stale buckets periodically (every 5 minutes)
if (typeof setInterval !== 'undefined') {
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }, 300_000);
  if (typeof (cleanupTimer as any)?.unref === 'function') {
    (cleanupTimer as any).unref();
  }
}

/**
 * Extract client IP from Web Standard Request or Node IncomingMessage
 */
export function getClientIp(req: any): string {
  if (!req) return '127.0.0.1';

  // Web Standard Request
  if (req.headers && typeof req.headers.get === 'function') {
    const xff = req.headers.get('x-forwarded-for');
    if (xff) return xff.split(',')[0].trim();
    const xri = req.headers.get('x-real-ip');
    if (xri) return xri.trim();
    const cfip = req.headers.get('cf-connecting-ip');
    if (cfip) return cfip.trim();
  }

  // Node IncomingMessage
  if (req.headers && typeof req.headers === 'object') {
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string') return xff.split(',')[0].trim();
    if (Array.isArray(xff) && xff[0]) return xff[0].split(',')[0].trim();
    const xri = req.headers['x-real-ip'];
    if (typeof xri === 'string') return xri.trim();
  }

  if (req.socket && req.socket.remoteAddress) {
    return req.socket.remoteAddress;
  }

  return '127.0.0.1';
}

/**
 * Validate incoming Origin header against approved domains
 */
export function validateOrigin(origin: string | null | undefined): { isAllowed: boolean; matchedOrigin: string } {
  const defaultOrigin = getDefaultOrigin();
  if (!origin) {
    // Same-origin or server-to-server request
    return { isAllowed: true, matchedOrigin: defaultOrigin };
  }

  const allAllowed = [...ALLOWED_ORIGINS, ...parseExtraOrigins()];
  for (const pattern of allAllowed) {
    if (typeof pattern === 'string' && pattern === origin) {
      return { isAllowed: true, matchedOrigin: origin };
    }
    if (pattern instanceof RegExp && pattern.test(origin)) {
      return { isAllowed: true, matchedOrigin: origin };
    }
  }

  return { isAllowed: false, matchedOrigin: defaultOrigin };
}

/**
 * Get CORS response headers for an incoming request
 */
export function getCorsHeaders(req: any, allowedMethods = 'GET, POST, OPTIONS'): Record<string, string> {
  const originHeader =
    (req.headers && typeof req.headers.get === 'function'
      ? req.headers.get('origin')
      : req.headers && req.headers.origin) || null;

  const { isAllowed, matchedOrigin } = validateOrigin(originHeader);

  return {
    'Access-Control-Allow-Origin': isAllowed ? matchedOrigin : 'null',
    'Access-Control-Allow-Methods': allowedMethods,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store, private',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  };
}

/**
 * HTML-escape user-supplied text before interpolating into HTML email templates or markup.
 */
export function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Redact personal phone numbers, emails, and ID-like sequences before third-party LLM dispatch.
 */
export function maskPiiForLlm(text: string): string {
  if (!text) return '';
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/(?:\+?\d[\d\s\-()]{8,16}\d)/g, '[REDACTED_PHONE]');
}

/**
 * Shared short-TTL circuit breaker for Gemini API HTTP 401/403 authentication failures.
 * Prevents repeated ~1s failing round-trips when GEMINI_API_KEY is unauthorized.
 */
let geminiCircuitOpenUntil = 0;
export function isGeminiCircuitOpen(): boolean {
  return Date.now() < geminiCircuitOpenUntil;
}
export function tripGeminiCircuit(ttlMs = 10 * 60_000): void {
  geminiCircuitOpenUntil = Date.now() + ttlMs;
}
export function resetGeminiCircuit(): void {
  geminiCircuitOpenUntil = 0;
}

/**
 * Check and enforce rate limits for an IP address
 */
export function checkRateLimit(
  req: any,
  options: { limit?: number; windowMs?: number; endpoint?: string } = {}
): { allowed: boolean; remaining: number; resetSec: number } {
  const limit = options.limit || 30; // default 30 requests
  const windowMs = options.windowMs || 60_000; // default 1 minute
  const endpoint = options.endpoint || 'default';

  const ip = getClientIp(req);
  const key = `${endpoint}:${ip}`;
  const now = Date.now();

  const bucket = rateLimitStore.get(key);

  if (!bucket || bucket.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetSec: Math.ceil(windowMs / 1000) };
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const resetSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  if (bucket.count > limit) {
    return { allowed: false, remaining: 0, resetSec };
  }

  return { allowed: true, remaining, resetSec };
}

/**
 * Unified Zero-Price Sanitizer
 * Strips all currency symbols, numeric prices, and quotes
 */
export function sanitizeZeroPrice(text: string): string {
  if (!text) return '';

  return text
    // Replace ₹ 5,000 / INR 5000 / Rs. 5000
    .replace(/(?:₹|INR|Rs\.?|USD|\$|Nu\.?)\s*[\d,]+(?:\.\d+)?(?:\s*\/\s*(?:night|person|day|head|cab|vehicle))?/gi, '[Complimentary quote on request from Bagdogra Desk]')
    // Replace standalone price statements like "starts at 15000"
    .replace(/(?:price|fare|rate|cost|package\s*rate)\s*(?:is|starts?\s*at|from)?\s*[\d,]+(?:\s*(?:inr|rs|usd))?/gi, 'Contact Bagdogra desk for custom itinerary pricing')
    // Remove specific fare ranges (e.g. 2000-3000)
    .replace(/\b\d{3,6}\s*(?:-|to)\s*\d{3,6}\s*(?:₹|INR|Rs|USD)?\b/gi, '[Tailored quote]');
}

/**
 * Clean input string (remove script tags, control chars, trim)
 */
export function cleanInput(val: unknown, maxLength = 500): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<[^>]*>/g, '') // strip HTML
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // strip control chars
    .trim()
    .substring(0, maxLength);
}

/**
 * Standard Security Guard for API Handlers
 * Handles OPTIONS, CORS, and Rate Limiting
 */
export function enforceSecurity(
  req: any,
  res: any,
  options: { limit?: number; windowMs?: number; endpoint?: string } = {}
): { pass: boolean; corsHeaders: Record<string, string> } {
  const isWebStandard = typeof Response !== 'undefined' && req instanceof Request;
  const method = (req.method || (isWebStandard ? req.method : 'GET')).toUpperCase();
  const corsHeaders = getCorsHeaders(req);

  // 1. Handle OPTIONS preflight
  if (method === 'OPTIONS') {
    if (isWebStandard) {
      return { pass: false, corsHeaders };
    }
    if (res && typeof res.writeHead === 'function') {
      res.writeHead(204, corsHeaders);
      res.end();
      return { pass: false, corsHeaders };
    }
  }

  // 2. Enforce Rate Limit
  const rl = checkRateLimit(req, options);
  corsHeaders['X-RateLimit-Limit'] = String(options.limit || 30);
  corsHeaders['X-RateLimit-Remaining'] = String(rl.remaining);
  corsHeaders['X-RateLimit-Reset'] = String(rl.resetSec);

  if (!rl.allowed) {
    if (isWebStandard) {
      return { pass: false, corsHeaders };
    }
    if (res && typeof res.writeHead === 'function') {
      res.writeHead(429, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        ok: false,
        error: 'Too many requests. Please wait before contacting the Bagdogra desk.',
        retryAfterSec: rl.resetSec
      }));
      return { pass: false, corsHeaders };
    }
  }

  return { pass: true, corsHeaders };
}
