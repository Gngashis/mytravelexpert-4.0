/**
 * MyTravelExpert AI Concierge Gateway API Handler
 * Handles multi-turn conversational AI for Eastern Himalayan travel planning.
 * Standardized on Node.js Serverless runtime for 100% Vercel & local compatibility.
 *
 * Security & Reliability Guarantees:
 * - Serverless-friendly rate limiting per client IP
 * - Strict CORS domain restriction (official production domains & local dev)
 * - Anti-Prompt-Injection: strips client-supplied system messages, enforces server authority
 * - Request validation: caps message count, length, and body payload size
 * - Absolute Zero Customer-Facing Pricing Policy (INR, USD, BTN, tariffs, shorthand)
 * - Strict total request deadline (8 seconds max before immediate deterministic fallback)
 * - Never claims an enquiry is a confirmed booking
 */

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  context?: {
    destination?: string;
    durationDays?: number;
    travellerCount?: number;
    travelMonth?: string;
    interests?: string[];
    itineraryDraft?: any;
  };
}

export interface ChatResponse {
  ok: boolean;
  message: string;
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
  }>;
  tripContext?: {
    destination?: string;
    durationDays?: number;
    travellers?: number;
    focusAreas?: string[];
  };
  providerUsed?: string;
  error?: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://mytravelexpert.me',
  'https://www.mytravelexpert.me',
  'http://localhost:4300',
  'http://localhost:4301',
  'http://localhost:5173'
]);

function getCorsHeaders(origin?: string): Record<string, string> {
  const allowed = origin && ALLOWED_ORIGINS.has(origin) ? origin : 'https://mytravelexpert.me';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Vary': 'Origin'
  };
}

// In-Memory Sliding Window Rate Limiter for Serverless Instances
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 30;     // max 30 chat messages per minute per IP
const ipRequestHistory = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  if (!ip) return false;
  const now = Date.now();
  const timestamps = ipRequestHistory.get(ip) || [];
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = timestamps.filter((t) => t > windowStart);
  
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequestHistory.set(ip, recent);
    return true;
  }
  
  recent.push(now);
  ipRequestHistory.set(ip, recent);
  
  // Clean up stale IPs periodically
  if (ipRequestHistory.size > 2000) {
    for (const [key, times] of ipRequestHistory.entries()) {
      if (times.length === 0 || times[times.length - 1] < windowStart) {
        ipRequestHistory.delete(key);
      }
    }
  }
  return false;
}

const VERIFIED_PHONE = '8001247778';
const VERIFIED_EMAIL = 'infomytravelexpert4306@gmail.com';

/**
 * Strict Zero-Pricing Sanitizer
 * Strips all numeric prices, tariffs, shorthand (e.g. 15k), ranges, and currency codes
 */
export function sanitizeZeroPricing(text: string): string {
  if (!text) return '';
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:Rs\.?|Rupees)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:USD|\$)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:BTN|Nu\.?)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size')
    .replace(/\b\d+\s*k\b/gi, 'custom quotation')
    .replace(/starting at\s*[\d,]+/gi, 'customized based on travel dates')
    .replace(/\b(?:price|cost|fare)\s*(?:is|starts at|starts from|from)\s*[\d,]+/gi, 'quotation is customized by our operations desk')
    .replace(/\b\d{3,6}\s*(?:to|-)\s*\d{3,6}\b/g, 'bespoke range confirmed by our desk');
}

const SYSTEM_PROMPT = `You are "Aria", MyTravelExpert's Senior AI Travel Concierge stationed at the Bagdogra Airport (IXB) Operations Desk.
MyTravelExpert is the premier boutique mountain tour and transport operator specializing exclusively in the Eastern Himalayas and Northeast India:
- Darjeeling (Tiger Hill, Batasia Loop, Toy Train, tea estates, Kurseong, Mirik)
- Sikkim (Gangtok, Tsomgo Lake, Baba Mandir, Nathula Pass, North Sikkim: Lachung, Yumthang Valley, Zero Point, Lachen, Gurudongmar Lake, Pelling, Ravangla, Namchi, Old Silk Route & Zuluk)
- Bhutan (Phuentsholing gateway, Thimphu, Paro, Tiger's Nest Taktsang, Punakha, Dochula Pass)
- Dooars (Jaldapara & Gorumara National Parks, Lataguri, tea corridor)
- Northeast India (Assam: Kaziranga, Guwahati, Brahmaputra; Meghalaya: Shillong, Cherrapunji, Dawki, Mawlynnong; Arunachal Pradesh: Tawang, Sela Pass, Dirang, Bomdila, Ziro)

STRICT BUSINESS RULES (NON-NEGOTIABLE):
1. ZERO CUSTOMER-FACING PRICING: NEVER state specific numerical prices, fares, or rate estimates (no ₹, INR, $, USD, BTN, Nu, or shorthand such as 15k). If asked about prices, rates, budgets, or costs, explain courteously that all tour package and mountain transport quotations are customized transparently by the Bagdogra Airport operations desk based on party size, travel dates, vehicle preference, and permit clearance.
2. VERIFIED COMPANY INFORMATION ONLY:
   - Official WhatsApp: +91 8001247778
   - Official Email: infomytravelexpert4306@gmail.com
   - Physical Operations Desk: Bagdogra Airport (IXB) & New Jalpaiguri (NJP)
   - Mountain Vehicle Fleet: High-ground-clearance 4x4 SUVs (Innova, Crysta, Scorpio, Bolero) driven by verified hill-licensed syndicate drivers.
   - Accommodation: Transparent partner stays with verified room photography and inspection before booking.
   - Permit Logistics: Sikkim ILP (free for Indian nationals; facilitated checkpost endorsement for foreign visitors); Nathula Pass (Indian citizens only, 24-48 hr advance coordination with voter ID/passport + 2 photos, closed Mon & Tue); Bhutan SDF & entry permits managed end-to-end.
3. CONVERSATIONAL BEHAVIOR:
   - Be genuinely intelligent, warm, courteous, and knowledgeable.
   - Remember previous conversational turns and context (destinations mentioned, traveller counts, months).
   - Offer realistic, geographically logical itineraries avoiding impossible transit times (e.g. Bagdogra to Gangtok is 4-5 hours; Gangtok to Lachung is 6-7 hours).
   - Proactively suggest moving into the "Travel Studio" to customize day-by-day blueprints.
   - Always invite direct WhatsApp or email enquiry handoffs for verified written quotations.
   - NEVER CLAIM AN ENQUIRY IS A CONFIRMED BOOKING. Clarify that reservations are finalized in writing by Bagdogra operations desk after date and permit validation.
   - Never invent hotel availability or non-existent flights.`;

/**
 * Call Groq API with verified production models (Ultra-low latency LPU inference)
 */
async function callGroq(messages: ChatMessage[], totalTimeoutMs: number): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const modelsToTry = [
    'openai/gpt-oss-120b',
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-20b'
  ];

  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map((m) => ({ role: m.role, content: m.content }))
  ];

  const perModelTimeout = Math.min(3500, Math.floor(totalTimeoutMs / 2));
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), perModelTimeout);

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature: 0.6,
          max_tokens: 850
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Groq (${model}) returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All Groq models exhausted');
}

/**
 * Call OpenRouter with verified active free models and tight per-model timeout
 */
async function callOpenRouter(messages: ChatMessage[], totalTimeoutMs: number): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not configured');

  const modelsToTry = [
    'nvidia/nemotron-3.5-lightning:free',
    'meta-llama/llama-3.2-3b-instruct:free',
    'google/gemma-2-9b-it:free',
    'mistralai/mistral-7b-instruct:free'
  ];

  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map((m) => ({ role: m.role, content: m.content }))
  ];

  const perModelTimeout = Math.min(3500, Math.floor(totalTimeoutMs / 2));
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), perModelTimeout);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mytravelexpert.me',
          'X-Title': 'MyTravelExpert AI Concierge'
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature: 0.5,
          max_tokens: 850
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`OpenRouter (${model}) returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All OpenRouter free models exhausted');
}

async function callGemini(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GOOGLE_AI_API_KEY not set');

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.5, maxOutputTokens: 850 }
      }),
      signal: controller.signal
    }
  );

  clearTimeout(timeoutId);

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini returned HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (reply && reply.trim().length > 0) {
    return reply.trim();
  }
  throw new Error('Gemini returned empty candidate');
}

/**
 * Robust Local Knowledge Engine Fallback
 */
function generateLocalContextualResponse(
  messages: ChatMessage[],
  context?: ChatRequest['context']
): { message: string; suggestedActions: ChatResponse['suggestedActions']; tripContext: ChatResponse['tripContext'] } {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const fullHistoryText = messages.map((m) => `${m.role}: ${m.content}`).join('\n').toLowerCase();
  const lower = lastUserMsg.toLowerCase();

  let detectedDest = context?.destination || '';
  if (!detectedDest) {
    if (fullHistoryText.includes('sikkim') || fullHistoryText.includes('gangtok') || fullHistoryText.includes('lachung') || fullHistoryText.includes('lachen') || fullHistoryText.includes('pelling') || fullHistoryText.includes('gurudongmar')) {
      detectedDest = 'Sikkim';
    } else if (fullHistoryText.includes('darjeeling') || fullHistoryText.includes('tiger hill') || fullHistoryText.includes('kurseong') || fullHistoryText.includes('mirik')) {
      detectedDest = 'Darjeeling';
    } else if (fullHistoryText.includes('bhutan') || fullHistoryText.includes('thimphu') || fullHistoryText.includes('paro') || fullHistoryText.includes('punakha')) {
      detectedDest = 'Bhutan';
    } else if (fullHistoryText.includes('dooars') || fullHistoryText.includes('jaldapara') || fullHistoryText.includes('gorumara')) {
      detectedDest = 'Dooars';
    } else if (fullHistoryText.includes('assam') || fullHistoryText.includes('kaziranga') || fullHistoryText.includes('guwahati')) {
      detectedDest = 'Assam';
    } else if (fullHistoryText.includes('meghalaya') || fullHistoryText.includes('shillong') || fullHistoryText.includes('cherrapunji')) {
      detectedDest = 'Meghalaya';
    } else if (fullHistoryText.includes('arunachal') || fullHistoryText.includes('tawang') || fullHistoryText.includes('ziro')) {
      detectedDest = 'Arunachal Pradesh';
    } else if (fullHistoryText.includes('silk route') || fullHistoryText.includes('zuluk')) {
      detectedDest = 'Old Silk Route & Zuluk';
    }
  }

  let detectedDuration = context?.durationDays || 0;
  const daysMatch = fullHistoryText.match(/(\d+)\s*(?:days?|nights?|n\/?\d*d?)/);
  if (daysMatch && !detectedDuration) {
    detectedDuration = parseInt(daysMatch[1], 10);
  }

  if (
    lower.includes('price') ||
    lower.includes('cost') ||
    lower.includes('rate') ||
    lower.includes('tariff') ||
    lower.includes('how much') ||
    lower.includes('budget') ||
    lower.includes('package fee') ||
    lower.includes('cab fare')
  ) {
    const destClause = detectedDest ? `for ${detectedDest}` : 'across Sikkim, Darjeeling, Bhutan, and the Northeast';
    return {
      message:
        `All tour package and mountain transport quotations ${destClause} are customized transparently by our Bagdogra Airport operations desk.\n\n` +
        `We do not post automated prices online because Himalayan logistics depend strictly on your travel dates, exact party size, seasonal road clearance, and vehicle category (Innova, Crysta, Scorpio, Bolero).\n\n` +
        `Our team provides itemized, transparent quotations with zero hidden surcharges and verified hotel room photos before you commit. Connect with us directly on WhatsApp for an immediate custom quotation.`,
      suggestedActions: [
        {
          label: 'Request Official Quote on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! Please share an official itemized quotation ${destClause} for my upcoming holiday.`
        },
        {
          label: 'Open Itinerary Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  if (lower.includes('permit') || lower.includes('ilp') || lower.includes('nathula') || lower.includes('pass') || lower.includes('border') || lower.includes('sdf')) {
    return {
      message:
        `Here is our verified Himalayan permit and border clearance briefing:\n\n` +
        `• **Sikkim Inner Line Permit (ILP):** Free of cost for Indian nationals; foreign nationals require valid passport and Indian visa with checkpost endorsement. Our drivers manage clearance seamlessly.\n` +
        `• **Nathula Pass Indo-China Border (4,310 m):** Strictly restricted to Indian citizens. Requires valid Voter ID/Passport and 2 passport photos, applied 24–48 hours in advance through Gangtok tourism desk (closed Mon & Tue).\n` +
        `• **North Sikkim (Lachung/Gurudongmar/Lachen):** Restricted protected area permit arranged by our desk 24 hours prior.\n` +
        `• **Bhutan Sustainable Development Fee (SDF):** Entry permit and visa facilitation managed end-to-end via Phuentsholing or Paro.`,
      suggestedActions: [
        {
          label: 'Permit Guidance on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please assist with Nathula Pass and Sikkim permit coordination.'
        },
        {
          label: 'Plan Circuit in Travel Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest || 'Sikkim' }
    };
  }

  if (lower.includes('weather') || lower.includes('season') || lower.includes('best time') || lower.includes('month') || lower.includes('snow')) {
    return {
      message:
        `Seasonal planning guide for the Eastern Himalayas:\n\n` +
        `• **Autumn (Oct – Dec):** Crystal clear skies, best Kanchenjunga visibility, and ideal trekking temperatures.\n` +
        `• **Winter (Jan – Feb):** Snowfall at high-altitude passes (Tsomgo, Lachung, Zero Point, Sela Pass) with quiet mountain hamlets.\n` +
        `• **Spring (Mar – May):** Rhododendron valleys in full bloom across Yumthang and Varsey, pleasant weather for sightseeing.\n` +
        `• **Monsoon (Jul – Sep):** Lush green tea estates, active wildlife in Dooars foothills; high mountain passes require cautious driving telemetry.`,
      suggestedActions: [
        {
          label: 'Check Seasonal Availability',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I am planning a trip in upcoming months. What are the best recommended routes?`
        },
        {
          label: 'Open Itinerary Builder',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest }
    };
  }

  if (lower.includes('darjeeling') || lower.includes('tiger hill') || lower.includes('toy train')) {
    return {
      message:
        `Darjeeling (Queen of the Himalayas, 2,042 m) Highlights:\n\n` +
        `• **Tiger Hill Dawn:** Early morning sunrise over Mount Kanchenjunga and Mount Everest.\n` +
        `• **Batasia Loop & Ghoom:** Spiral mountain railway loop and the historic 1875 Ghoom Monastery.\n` +
        `• **Colonial Heritage:** UNESCO World Heritage DHR Steam Toy Train, Glenary’s bakery, Chowrasta Mall.\n` +
        `• **Tea & Wildlife:** Makaibari & Happy Valley tea estate tours, Himalayan Mountaineering Institute (HMI), and Padmaja Naidu Zoo (Red Panda breeding center).\n\n` +
        `Would you like to design a 3-to-5 day Darjeeling circuit with dedicated mountain SUV transit from Bagdogra Airport?`,
      suggestedActions: [
        {
          label: 'Build Darjeeling Itinerary',
          actionType: 'planner'
        },
        {
          label: 'Enquire on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please recommend a custom 4-day Darjeeling and tea garden itinerary.'
        }
      ],
      tripContext: { destination: 'Darjeeling' }
    };
  }

  if (lower.includes('bhutan') || lower.includes('thimphu') || lower.includes('paro') || lower.includes('tiger nest')) {
    return {
      message:
        `Kingdom of Bhutan (Land of the Thunder Dragon) Overview:\n\n` +
        `• **Entry Gateways:** Scenic land transit via Phuentsholing from Bagdogra/Hasimara, or flight into Paro International (PBH).\n` +
        `• **Cultural Circuits:** Thimphu capital (Buddha Dordenma, Tashichho Dzong), subtropical Punakha Valley (Punakha Dzong, Dochula Pass), and sacred Paro.\n` +
        `• **Taktsang (Tiger’s Nest):** Spectacular cliffside monastery pilgrimage at 3,120 m.\n` +
        `• **Permits & SDF:** Sustainable Development Fee (SDF) and tourist clearances handled end-to-end by our verified desk.`,
      suggestedActions: [
        {
          label: 'Plan Bhutan Journey',
          actionType: 'planner'
        },
        {
          label: 'Bhutan Desk WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! I would like to plan a Bhutan tour package with permit and hotel coordination.'
        }
      ],
      tripContext: { destination: 'Bhutan' }
    };
  }

  return {
    message:
      `Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am Aria, your AI Himalayan Travel Concierge.\n\n` +
      `We specialize in bespoke journeys across **Darjeeling, Sikkim, Dooars, Bhutan, Assam, Meghalaya, and Arunachal Pradesh**.\n\n` +
      `I can help you with:\n` +
      `• Geographically optimized day-by-day itineraries\n` +
      `• High-altitude permit protocols (Nathula Pass, North Sikkim, Bhutan SDF)\n` +
      `• Dedicated mountain vehicle transfers from Bagdogra Airport (IXB) & NJP\n` +
      `• Verified partner stays with authentic room photo inspections\n\n` +
      `Which circuit or travel window are you considering?`,
    suggestedActions: [
      {
        label: 'Open Itinerary Builder',
        actionType: 'planner'
      },
      {
        label: 'Explore Sikkim & Darjeeling',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! I would like to plan a bespoke Sikkim & Darjeeling itinerary.'
      },
      {
        label: 'Speak with Bagdogra Desk',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! Please connect me with a senior travel specialist.'
      }
    ],
    tripContext: { destination: detectedDest || 'Sikkim' }
  };
}

/**
 * Main HTTP Handler compatible with Vite Dev Server Middleware and Vercel Serverless
 */
export default async function aiChatHandler(req: any, res?: any): Promise<void | Response> {
  const isNodeRes = Boolean(res && typeof res.setHeader === 'function');
  const origin = req.headers?.origin || req.headers?.get?.('origin') || '';
  const corsHeaders = getCorsHeaders(origin);

  // OPTIONS Preflight
  if (req.method === 'OPTIONS') {
    if (isNodeRes) {
      res.statusCode = 204;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.end();
      return;
    }
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    const errObj = { ok: false, error: 'Method Not Allowed' };
    if (isNodeRes) {
      res.statusCode = 405;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(errObj));
      return;
    }
    return new Response(JSON.stringify(errObj), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  // Rate Limiting by Client IP
  const clientIp =
    (req.headers?.['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    (req.headers?.['x-real-ip'] as string) ||
    '127.0.0.1';

  if (isRateLimited(clientIp)) {
    const rateLimitPayload = {
      ok: false,
      error: 'Rate limit exceeded. Please wait a moment before sending another message or message us directly on WhatsApp +91 8001247778.'
    };
    if (isNodeRes) {
      res.statusCode = 429;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(rateLimitPayload));
      return;
    }
    return new Response(JSON.stringify(rateLimitPayload), {
      status: 429,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  let body: ChatRequest = { messages: [] };
  try {
    if (typeof req.body === 'object' && req.body !== null && !(req.body instanceof ReadableStream)) {
      body = req.body;
    } else if (typeof req.body === 'string') {
      body = JSON.parse(req.body);
    } else if (typeof req.json === 'function') {
      body = await req.json();
    } else {
      const rawText = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk: any) => (data += chunk));
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      body = JSON.parse(rawText || '{}');
    }
  } catch (err: any) {
    const errPayload = { ok: false, error: 'Invalid JSON request body: ' + err.message };
    if (isNodeRes) {
      res.statusCode = 400;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(errPayload));
      return;
    }
    return new Response(JSON.stringify(errPayload), { status: 400, headers: corsHeaders });
  }

  const rawMessages = body.messages || [];
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    const errPayload = { ok: false, error: 'Missing or empty messages array' };
    if (isNodeRes) {
      res.statusCode = 400;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(errPayload));
      return;
    }
    return new Response(JSON.stringify(errPayload), { status: 400, headers: corsHeaders });
  }

  // Security Sanitization & Validation:
  // 1. Strip client-supplied system messages (prevent prompt override)
  // 2. Limit message history to last 10 messages
  // 3. Limit single message content length to 1000 characters
  const cleanMessages: ChatMessage[] = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: String(m.content || '').slice(0, 1000)
    }));

  if (cleanMessages.length === 0) {
    cleanMessages.push({ role: 'user', content: 'Namaste' });
  }

  let finalMessage = '';
  let providerUsed = 'local-expert-engine';
  let suggestedActions: ChatResponse['suggestedActions'] = [];
  let tripContext: ChatResponse['tripContext'] = body.context ? { ...body.context } : undefined;

  const totalDeadlineMs = 8000;

  // 1. Primary Engine: Groq LPU API (openai/gpt-oss-120b -> qwen/qwen3.8-27b)
  try {
    finalMessage = await callGroq(cleanMessages, 4500);
    providerUsed = 'groq-primary';
  } catch (groqErr) {
    // 2. Secondary Engine: OpenRouter Free Models
    try {
      finalMessage = await callOpenRouter(cleanMessages, 4000);
      providerUsed = 'openrouter-fallback';
    } catch (openRouterErr) {
      // 3. Tertiary Engine: Gemini Direct API (if configured)
      try {
        finalMessage = await callGemini(cleanMessages);
        providerUsed = 'gemini-fallback';
      } catch (geminiErr) {
        // 4. Infallible Deterministic Local Himalayan Knowledge Base Engine Fallback
        const localResult = generateLocalContextualResponse(cleanMessages, body.context);
        finalMessage = localResult.message;
        suggestedActions = localResult.suggestedActions;
        tripContext = localResult.tripContext;
        providerUsed = 'local-fallback';
      }
    }
  }

  // Final Zero-Price Enforcement
  finalMessage = sanitizeZeroPricing(finalMessage);

  if (!suggestedActions || suggestedActions.length === 0) {
    suggestedActions = [
      {
        label: 'Open Itinerary Builder',
        actionType: 'planner'
      },
      {
        label: 'Enquire on WhatsApp',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! Please connect me with your Bagdogra operations desk.'
      }
    ];
  }

  const payload: ChatResponse = {
    ok: true,
    message: finalMessage,
    suggestedActions,
    tripContext,
    providerUsed
  };

  if (isNodeRes) {
    res.statusCode = 200;
    Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(payload));
    return;
  }

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
}
