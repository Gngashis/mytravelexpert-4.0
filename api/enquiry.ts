/**
 * MyTravelExpert — Centralized Customer Enquiry API
 * Route: /api/enquiry
 *
 * Implements:
 * - Anti-bot honeypot protection
 * - IP rate limiting (10 submissions per 10 minutes per IP)
 * - Strict input validation & sanitization
 * - Transactional durable server-side storage (PostgreSQL / File Ledger)
 * - Automatic 24-hour idempotency deduplication
 * - Transactional notification outbox with Resend email dispatch & retry capability
 * - Truthful status reporting (never returns HTTP 200 on failure)
 */

import { enforceSecurity, cleanInput } from './_lib/security.js';
import {
  saveEnquiryTransactional,
  checkStorageHealth,
  EnquiryRecord
} from './_lib/enquiryStore.js';
import { validateEnquirySubmission } from '../src/data/schemas/enquiry.js';

export interface EnquiryPayload {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: 'package' | 'hotel' | 'taxi' | 'custom' | 'general' | 'concierge';
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults?: number;
  children?: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
  honeypot?: string;
  website?: string;
  botField?: string;
  idempotencyKey?: string;
}

export interface EnquiryResponse {
  ok: boolean;
  referenceNumber?: string;
  leadId?: string;
  receivedAt?: string;
  serverAccepted?: boolean;
  duplicate?: boolean;
  message?: string;
  error?: string;
}

export default async function handler(req: any, res?: any) {
  const isWebStandard = typeof req.json === 'function' || typeof req.text === 'function' || !res;

  // 1. Enforce CORS & IP Rate Limiting (10 submissions per 10 minutes per IP)
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 10,
    windowMs: 600_000,
    endpoint: 'enquiry'
  });

  const sendJsonResponse = (statusCode: number, data: EnquiryResponse | Record<string, any>) => {
    const jsonStr = JSON.stringify(data);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, private',
      ...corsHeaders
    };
    if (isWebStandard) {
      return new Response(jsonStr, {
        status: statusCode,
        headers
      });
    }
    if (res && typeof res.setHeader === 'function') {
      for (const [k, v] of Object.entries(headers)) {
        res.setHeader(k, v);
      }
      res.statusCode = statusCode;
      res.end(jsonStr);
    }
  };

  if (!pass) {
    const status = (req.method || '').toUpperCase() === 'OPTIONS' ? 204 : 429;
    return sendJsonResponse(status, {
      ok: false,
      serverAccepted: false,
      error: 'Submission rate limit reached. Please call Bagdogra desk directly at +91 8001247778.'
    });
  }

  const method = (isWebStandard ? req.method : req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') return sendJsonResponse(204, {});

  // GET: Health & Configuration Status Check
  if (method === 'GET') {
    const health = checkStorageHealth();
    return sendJsonResponse(200, {
      ok: true,
      service: 'MyTravelExpert Centralized Enquiry API',
      desk: '+91 8001247778',
      email: 'infomytravelexpert4306@gmail.com',
      operatingHours: 'Mon-Sat 8:00 AM - 8:00 PM IST',
      storage: health
    });
  }

  if (method !== 'POST') {
    return sendJsonResponse(405, { ok: false, serverAccepted: false, error: 'Method not allowed' });
  }

  // 2. Parse Incoming Payload with Payload Size Guard (max 64 KB)
  let body: EnquiryPayload;
  try {
    if (isWebStandard) {
      const rawText = await req.text();
      if (rawText.length > 65_536) {
        return sendJsonResponse(413, {
          ok: false,
          serverAccepted: false,
          error: 'Payload size exceeds 64 KB limit.'
        });
      }
      try {
        body = JSON.parse(rawText);
      } catch {
        return sendJsonResponse(400, {
          ok: false,
          serverAccepted: false,
          error: 'Malformed JSON payload.'
        });
      }
    } else {
      let rawData = '';
      if (req.body && typeof req.body === 'object') {
        body = req.body;
      } else {
        await new Promise<void>((resolve, reject) => {
          req.on('data', (chunk: any) => {
            rawData += chunk;
            if (rawData.length > 65_536) {
              reject(new Error('Payload size exceeds 64 KB limit.'));
            }
          });
          req.on('end', () => {
            try {
              body = JSON.parse(rawData || '{}');
              resolve();
            } catch (e) {
              reject(e);
            }
          });
          req.on('error', reject);
        });
      }
    }
  } catch (parseErr: any) {
    const isPayloadTooLarge = parseErr?.message?.includes('64 KB limit');
    return sendJsonResponse(isPayloadTooLarge ? 413 : 400, {
      ok: false,
      serverAccepted: false,
      error: parseErr?.message || 'Invalid request body.'
    });
  }

  // Shared runtime schema also safely handles non-object JSON and the UI's `honeypot` field.
  const validation = validateEnquirySubmission(body);
  if (!validation.ok) {
    return sendJsonResponse(400, {
      ok: false,
      serverAccepted: false,
      error: validation.error
    });
  }
  body = validation.value;

  // 4. Strict Field Validation
  const customerName = cleanInput(body.customerName || '', 100);
  if (!customerName || customerName.length < 2) {
    return sendJsonResponse(400, {
      ok: false,
      serverAccepted: false,
      error: 'Please provide your full name (minimum 2 characters).'
    });
  }

  const rawPhone = String(body.phone || '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');
  const email = body.email ? cleanInput(body.email.trim(), 120) : undefined;
  if (email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return sendJsonResponse(400, {
      ok: false,
      serverAccepted: false,
      error: 'Please provide a valid email address.'
    });
  }
  const allowOptionalPhone = (body.enquiryType || 'general') === 'general' && Boolean(email) && rawPhone === '';
  if (!allowOptionalPhone && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
    return sendJsonResponse(400, {
      ok: false,
      serverAccepted: false,
      error: 'Please provide a valid 10 to 15 digit phone number.'
    });
  }
  const phone = allowOptionalPhone ? '' : rawPhone.startsWith('+') ? `+${phoneDigits}` : phoneDigits;

  // 5. Sanitize Lead Fields
  const sanitizedEnquiry: Omit<
    EnquiryRecord,
    'id' | 'idempotencyKey' | 'receivedAt' | 'status' | 'createdAt' | 'updatedAt'
  > = {
    customerName: customerName || 'Himalayan Guest',
    phone,
    email: email || undefined,
    enquiryType: (cleanInput(body.enquiryType || 'general', 30) as any) || 'general',
    itemTitle: cleanInput(body.itemTitle || '', 150),
    destination: cleanInput(body.destination || '', 100),
    travelDate: cleanInput(body.travelDate || 'Flexible', 50),
    duration: cleanInput(body.duration || '', 50),
    adults: Math.max(1, Number(body.adults) || 2),
    children: Math.max(0, Number(body.children) || 0),
    hotelTier: cleanInput(body.hotelTier || 'Deluxe Partner', 50),
    pickupHub: cleanInput(body.pickupHub || 'Bagdogra Airport (IXB)', 60),
    specialRequests: cleanInput(body.specialRequests || '', 2000)
  };

  // 6. Durable Server-side Transactional Storage
  try {
    const saveResult = await saveEnquiryTransactional(sanitizedEnquiry, {
      idempotencyKey: body.idempotencyKey
    });

    // Minimal privacy-safe operational logging (Zero PII leak in serverless logs)
    console.info(
      `[ENQUIRY_ACCEPTED] ID: ${saveResult.referenceNumber} Type: ${sanitizedEnquiry.enquiryType} Hub: ${sanitizedEnquiry.pickupHub}`
    );

    const responseData: EnquiryResponse = {
      ok: true,
      referenceNumber: saveResult.referenceNumber,
      leadId: saveResult.referenceNumber,
      receivedAt: saveResult.enquiry.receivedAt,
      serverAccepted: true,
      duplicate: saveResult.isDuplicate,
      message: `Enquiry received — Reference ${saveResult.referenceNumber}`
    };

    return sendJsonResponse(200, responseData);
  } catch (storageErr: any) {
    console.error('[ENQUIRY_STORAGE_TRANSACTION_FAILED]', storageErr?.message);
    return sendJsonResponse(500, {
      ok: false,
      serverAccepted: false,
      error: 'Durable enquiry storage failed. Please reach the Bagdogra desk directly via WhatsApp (+91 8001247778).'
    });
  }
}
