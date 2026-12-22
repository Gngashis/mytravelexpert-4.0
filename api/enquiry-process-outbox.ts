/**
 * MyTravelExpert — Notification Outbox Batch Processor
 * Route: /api/enquiry-process-outbox
 *
 * Processes pending or retriable failed email notifications from the
 * transactional outbox with exponential backoff and maximum retry limits.
 */

import { timingSafeEqual } from 'node:crypto';
import { enforceSecurity } from './_lib/security.js';
import { processPendingOutboxJobs } from './_lib/enquiryStore.js';

function verifyBearerSecret(req: any): { authorized: boolean; configured: boolean } {
  const secret = (process.env.CRON_SECRET || process.env.OUTBOX_WORKER_SECRET || '').trim();
  if (!secret) {
    return { authorized: false, configured: false };
  }
  const authHeader =
    (req.headers && typeof req.headers.get === 'function'
      ? req.headers.get('authorization')
      : req.headers?.authorization || req.headers?.Authorization) || '';
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(String(authHeader));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return { authorized: false, configured: true };
  return { authorized: timingSafeEqual(a, b), configured: true };
}

export default async function handler(req: any, res?: any) {
  const isWebStandard = typeof req.json === 'function' || typeof req.text === 'function' || !res;
  const method = String(req.method || 'GET').toUpperCase();

  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 20,
    windowMs: 60_000,
    endpoint: 'outbox-processor'
  });

  const sendJsonResponse = (statusCode: number, data: any) => {
    const jsonStr = JSON.stringify(data);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, private',
      ...corsHeaders
    };
    if (isWebStandard) {
      return new Response(jsonStr, { status: statusCode, headers });
    }
    if (res && typeof res.setHeader === 'function') {
      for (const [k, v] of Object.entries(headers)) {
        res.setHeader(k, v);
      }
      res.statusCode = statusCode;
      res.end(jsonStr);
    }
  };

  if (method === 'OPTIONS') {
    return sendJsonResponse(204, {});
  }

  if (method !== 'POST') {
    return sendJsonResponse(405, { ok: false, error: 'Method Not Allowed. Use POST with Bearer authentication.' });
  }

  const auth = verifyBearerSecret(req);
  if (!auth.configured) {
    return sendJsonResponse(503, { ok: false, error: 'Outbox worker authentication secret (CRON_SECRET) is not configured.' });
  }
  if (!auth.authorized) {
    return sendJsonResponse(401, { ok: false, error: 'Unauthorized outbox worker invocation.' });
  }

  if (!pass) {
    return sendJsonResponse(429, { ok: false, error: 'Too many outbox worker invocations.' });
  }

  try {
    const result = await processPendingOutboxJobs({ limit: 15 });
    return sendJsonResponse(200, {
      ok: true,
      service: 'MyTravelExpert Outbox Processor',
      stats: result,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('[OUTBOX_PROCESSOR_ERROR]', err?.message);
    return sendJsonResponse(500, {
      ok: false,
      error: err?.message || 'Outbox batch processing failed'
    });
  }
}
