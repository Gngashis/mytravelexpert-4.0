/**
 * MyTravelExpert — Notification Outbox Batch Processor
 * Route: /api/enquiry-process-outbox
 *
 * Processes pending or retriable failed email notifications from the
 * transactional outbox with exponential backoff and maximum retry limits.
 */

import { enforceSecurity } from './_lib/security.js';
import { processPendingOutboxJobs } from './_lib/enquiryStore.js';

export default async function handler(req: any, res?: any) {
  const isWebStandard = typeof req.json === 'function' || typeof req.text === 'function';

  const { pass, corsHeaders } = enforceSecurity(req, res, {
    maxRequests: 20,
    windowMs: 60_000,
    endpoint: 'outbox-processor'
  });

  const sendJsonResponse = (statusCode: number, data: any) => {
    const jsonStr = JSON.stringify(data);
    if (isWebStandard) {
      return new Response(jsonStr, {
        status: statusCode,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders }
      });
    }
    if (res && typeof res.setHeader === 'function') {
      for (const [k, v] of Object.entries(corsHeaders)) {
        res.setHeader(k, v);
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.statusCode = statusCode;
      res.end(jsonStr);
    }
  };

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
