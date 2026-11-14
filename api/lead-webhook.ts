/**
 * MyTravelExpert — Serverless Lead Ingestion & Enquiry Webhook
 * Route: /api/lead-webhook
 *
 * Receives tour enquiries, taxi bookings, and hotel requests.
 * Features:
 * - Anti-bot honeypot check
 * - IP rate limiting (10 submissions per 10 minutes per IP)
 * - Strict input validation & sanitization
 * - Structured lead payload formatting with unique IXB reference ID
 * - Extensible for Telegram/Email/CRM dispatch
 */

import { enforceSecurity, cleanInput } from './_lib/security';

export interface LeadSubmissionPayload {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: 'package' | 'hotel' | 'taxi' | 'custom' | 'general';
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults?: number;
  children?: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
  honeyPot?: string; // Bot trap
}

export interface LeadSubmissionResponse {
  ok: boolean;
  leadId?: string;
  receivedAt?: string;
  message?: string;
  error?: string;
}

export default async function handler(req: any, res: any) {
  const isWebStandard = typeof Response !== 'undefined' && req instanceof Request;

  // 1. Enforce CORS and Rate Limiting
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 10,
    windowMs: 600_000, // 10 minutes
    endpoint: 'lead-webhook'
  });

  if (!pass) {
    if (isWebStandard) {
      const status = (req.method || '').toUpperCase() === 'OPTIONS' ? 204 : 429;
      return new Response(status === 204 ? null : JSON.stringify({ ok: false, error: 'Submission rate limit reached. Please call Bagdogra desk directly at +91 8001247778.' }), {
        status,
        headers: corsHeaders
      });
    }
    return;
  }

  const method = (isWebStandard ? req.method : req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    const statusInfo = {
      ok: true,
      service: 'MyTravelExpert Lead Webhook & Enquiry Dispatch',
      desk: '+91 8001247778',
      operatingHours: 'Mon-Sat 8:00 AM - 8:00 PM IST, Sun 9:00 AM - 5:00 PM IST',
      status: 'Active'
    };
    if (isWebStandard) {
      return new Response(JSON.stringify(statusInfo), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 200;
    res.end(JSON.stringify(statusInfo));
    return;
  }

  if (method !== 'POST') {
    const errObj = { ok: false, error: 'Method not allowed' };
    if (isWebStandard) return new Response(JSON.stringify(errObj), { status: 405, headers: corsHeaders });
    res.statusCode = 405;
    res.end(JSON.stringify(errObj));
    return;
  }

  try {
    let body: LeadSubmissionPayload;
    if (isWebStandard) {
      body = (await req.json()) as LeadSubmissionPayload;
    } else {
      let raw = req.body;
      if (typeof raw === 'string') {
        body = JSON.parse(raw);
      } else if (!raw) {
        const rawStr = await new Promise<string>((resolve, reject) => {
          let acc = '';
          req.on('data', (c: Buffer) => {
            acc += c.toString('utf-8');
            if (acc.length > 32768) reject(new Error('Payload too large'));
          });
          req.on('end', () => resolve(acc));
          req.on('error', reject);
        });
        body = rawStr ? JSON.parse(rawStr) : {};
      } else {
        body = raw;
      }
    }

    // 2. Bot Trap Check (HoneyPot field must be empty)
    if (body.honeyPot && body.honeyPot.trim().length > 0) {
      // Silently discard bot submission
      const botResponse: LeadSubmissionResponse = {
        ok: true,
        leadId: 'MTE-BOT-FILTERED',
        receivedAt: new Date().toISOString()
      };
      if (isWebStandard) return new Response(JSON.stringify(botResponse), { status: 200, headers: corsHeaders });
      res.statusCode = 200;
      res.end(JSON.stringify(botResponse));
      return;
    }

    // 3. Validate Required Fields
    const customerName = cleanInput(body.customerName || '', 100);
    const phone = cleanInput(body.phone || '', 25);
    const phoneDigits = phone.replace(/\D/g, '');

    if (!phoneDigits || phoneDigits.length < 10 || phoneDigits.length > 15) {
      const err = { ok: false, error: 'Please provide a valid 10 to 15 digit telephone or WhatsApp number.' };
      if (isWebStandard) return new Response(JSON.stringify(err), { status: 400, headers: corsHeaders });
      res.statusCode = 400;
      res.end(JSON.stringify(err));
      return;
    }

    const email = cleanInput(body.email || '', 100);
    if (email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      const err = { ok: false, error: 'Please provide a valid email address.' };
      if (isWebStandard) return new Response(JSON.stringify(err), { status: 400, headers: corsHeaders });
      res.statusCode = 400;
      res.end(JSON.stringify(err));
      return;
    }

    // 4. Generate Unique Lead Reference ID
    const datePrefix = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const leadId = `MTE-${datePrefix}-${randomSuffix}`;
    const receivedAt = new Date().toISOString();

    const sanitizedLead = {
      leadId,
      receivedAt,
      customerName: customerName || 'Himalayan Guest',
      phone,
      email: email || undefined,
      enquiryType: cleanInput(body.enquiryType || 'general', 30),
      itemTitle: cleanInput(body.itemTitle || '', 150),
      destination: cleanInput(body.destination || '', 100),
      travelDate: cleanInput(body.travelDate || 'Flexible', 50),
      duration: cleanInput(body.duration || '', 50),
      adults: Number(body.adults) || 2,
      children: Number(body.children) || 0,
      hotelTier: cleanInput(body.hotelTier || 'Deluxe Partner', 50),
      pickupHub: cleanInput(body.pickupHub || 'Bagdogra Airport (IXB)', 60),
      specialRequests: cleanInput(body.specialRequests || '', 1000)
    };

    // Log securely without leaking customer full credentials in cloud logs
    console.info(`[LEAD_ACCEPTED] ID: ${leadId} Type: ${sanitizedLead.enquiryType} Hub: ${sanitizedLead.pickupHub}`);

    // Optional: Webhook forwarding to external notification service (if configured in env)
    const forwardWebhookUrl = process.env.LEAD_FORWARD_WEBHOOK_URL;
    if (forwardWebhookUrl && typeof fetch !== 'undefined') {
      fetch(forwardWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizedLead)
      }).catch((forwardErr) => {
        console.warn('[LEAD_FORWARD_FAILED]', forwardErr?.message);
      });
    }

    const responseData: LeadSubmissionResponse = {
      ok: true,
      leadId,
      receivedAt,
      message: 'Enquiry registered successfully with Bagdogra Ground Desk.'
    };

    if (isWebStandard) {
      return new Response(JSON.stringify(responseData), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 200;
    res.end(JSON.stringify(responseData));
  } catch (err: any) {
    console.error('[LEAD_SUBMISSION_ERROR]', err?.message);
    const errObj: LeadSubmissionResponse = {
      ok: false,
      error: 'An unexpected error occurred while registering your enquiry. Please reach the Bagdogra desk via WhatsApp.'
    };
    if (isWebStandard) {
      return new Response(JSON.stringify(errObj), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    res.statusCode = 500;
    res.end(JSON.stringify(errObj));
  }
}
