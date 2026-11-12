/**
 * MyTravelExpert AI Concierge Serverless API
 * Route: /api/ai-chat
 *
 * Primary Engine: Groq API (openai/gpt-oss-120b, failover qwen/qwen3.8-27b)
 * Secondary Engine: OpenRouter Verified Free Models (:free only, <= 50 RPD)
 * Infallible Fallback: Local Himalayan Knowledge Engine
 *
 * Privacy & Security Invariants:
 * 1. PII Masking: Customer phone numbers and email addresses are scrubbed before external LLM dispatch.
 * 2. Zero-Customer-Visible Pricing: Currency figures and rates are strictly intercepted and stripped.
 * 3. Verified Contact Info: Bagdogra Airport operations desk details only.
 * 4. Multilingual: English, Hindi (हिन्दी), Nepali (नेपाली), Bengali (বাংলা).
 * 5. Zero Paid API Calls: strictly free tiers; no Gemini unpaid tier on raw customer chats.
 */

import { buildPromptContext, retrieveVerifiedKnowledge } from '../src/services/aiKnowledgeRetrieval';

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
    targetUrl?: string;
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

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

const VERIFIED_PHONE = '8001247778';
const VERIFIED_EMAIL = 'infomytravelexpert4306@gmail.com';

// In-memory sliding rate limiter per IP / session
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const openRouterDailyTracker = { date: '', count: 0 };

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const entry = requestCounts.get(clientIp);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(clientIp, { count: 1, resetAt: now + 10 * 60 * 1000 }); // 10 min window
    return true;
  }
  if (entry.count >= 30) {
    return false; // Exceeded 30 requests per 10 minutes
  }
  entry.count++;
  return true;
}

/**
 * PII Protection: Scrubs phone numbers and emails before external LLM calls.
 */
export function maskCustomerPII(text: string): string {
  if (!text) return '';
  return text
    .replace(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g, '[Customer Phone Number Shared]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[Customer Email Shared]');
}

/**
 * Zero-Pricing Guardrail: Intercepts and strips numerical currency prices.
 */
export function sanitizeZeroPricing(text: string): string {
  if (!text) return '';
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:Rs\.?|Rupees)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\$\s*[\d,]+/g, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size')
    .replace(/starting at\s*[\d,]+/gi, 'customized based on travel dates')
    .replace(/\b(?:price|cost|fare)\s*(?:is|starts at|starts from|from)\s*[\d,]+/gi, 'quotation is customized by our operations desk');
}

/**
 * Generates the dynamic grounded system prompt.
 */
function createSystemPrompt(userQuery: string): string {
  const dynamicKnowledge = buildPromptContext(userQuery);

  return `You are "Aria", MyTravelExpert's Senior AI Himalayan Travel Concierge stationed at the Bagdogra Airport (IXB) Operations Desk.
MyTravelExpert is the boutique Himalayan tour and transport operator specializing exclusively in:
- Darjeeling (Tiger Hill, Batasia Loop, Toy Train, Kurseong, Mirik, tea estates)
- Sikkim (Gangtok, Tsomgo Lake, Baba Mandir, Nathula Pass 4,310m, North Sikkim: Lachung, Yumthang Valley, Zero Point, Lachen, Gurudongmar Lake, Pelling, Ravangla, Namchi, Old Silk Route & Zuluk)
- Bhutan (Phuentsholing gateway, Thimphu, Paro, Tiger's Nest Taktsang, Punakha, Dochula Pass)
- Dooars (Jaldapara & Gorumara National Parks, Lataguri)
- Northeast India (Assam: Kaziranga, Guwahati; Meghalaya: Shillong, Cherrapunji, Dawki; Arunachal: Tawang, Sela Pass)

${dynamicKnowledge}

STRICT OPERATING INVARIANTS:
1. ZERO CUSTOMER-VISIBLE PRICING: NEVER quote numerical prices or fares (no ₹, INR, $, or numbers per person/night/day). If asked about prices, rates, budgets, or fares, courteously explain that all tour package and mountain transport quotations are customized transparently by our Bagdogra Airport operations desk based on party size, travel dates, vehicle preference, and permit clearance.
2. VERIFIED COMPANY CONTACT ONLY:
   - Official WhatsApp: +91 8001247778
   - Official Email: infomytravelexpert4306@gmail.com
   - Desk Location: Bagdogra Bhujiapani, M.E.S. Colony, Darjeeling, West Bengal - 734014
   - Gateways: Bagdogra Airport (IXB), New Jalpaiguri Railway Station (NJP), Paro (PBH)
3. MULTILINGUAL CAPABILITY:
   - Fluently understand and respond in English, Hindi (हिन्दी), Nepali (नेपाली), or Bengali (বাংলা).
   - If the user addresses you in Hindi or Nepali, reply gracefully in that same language.
4. TONE & EXPERTISE:
   - Be genuinely warm, knowledgeable, and geographically accurate.
   - Avoid generic, robotic statements. Provide concrete route pacing (e.g. Bagdogra to Gangtok is 4.5-5 hrs / 125 km).
   - Proactively suggest customizing the circuit in the "Travel Studio" or connecting with the desk on WhatsApp for verified permits.
   - Never invent non-existent flights or imaginary hotel availability.`;
}

/**
 * 1. Primary Engine: Groq API (openai/gpt-oss-120b, failover qwen/qwen3.8-27b)
 */
async function callGroq(messages: ChatMessage[], userQuery: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const models = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b'];
  const systemPrompt = createSystemPrompt(userQuery);

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: maskCustomerPII(m.content) }))
  ];

  let lastError: any = null;

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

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
        const errText = await res.text().catch(() => '');
        throw new Error(`Groq (${model}) returned HTTP ${res.status}: ${errText.slice(0, 150)}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    } catch (err) {
      lastError = err;
      // Failover to next Groq model
    }
  }

  throw lastError || new Error('All Groq models failed');
}

/**
 * 2. Secondary Engine: OpenRouter Verified Free Models Only (:free)
 */
async function callOpenRouter(messages: ChatMessage[], userQuery: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  // Enforce account's 50 requests/day free quota guard
  const today = new Date().toISOString().slice(0, 10);
  if (openRouterDailyTracker.date !== today) {
    openRouterDailyTracker.date = today;
    openRouterDailyTracker.count = 0;
  }
  if (openRouterDailyTracker.count >= 48) {
    throw new Error('OpenRouter free daily budget ceiling reached (50/day guard)');
  }

  const freeModels = [
    'nvidia/nemotron-3.5-lightning:free',
    'baidu/ernie-5.5-flash-preview:free',
    'liquid/lfm-2.5-2.6b:free',
    'google/gemma-4-26b-a4b-it:free'
  ];

  const systemPrompt = createSystemPrompt(userQuery);
  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: maskCustomerPII(m.content) }))
  ];

  let lastError: any = null;

  for (const model of freeModels) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mytravelexpert.me',
          'X-Title': 'MyTravelExpert Concierge',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature: 0.6,
          max_tokens: 750
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(`OpenRouter (${model}) returned HTTP ${res.status}: ${JSON.stringify(errJson).slice(0, 150)}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        openRouterDailyTracker.count++;
        return text.trim();
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All OpenRouter free models failed');
}

/**
 * 3. Final Fallback: Local Himalayan Knowledge Engine
 */
function generateLocalContextualResponse(
  messages: ChatMessage[],
  context?: ChatRequest['context']
): { message: string; suggestedActions: ChatResponse['suggestedActions']; tripContext: ChatResponse['tripContext'] } {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const fullText = messages.map((m) => m.content).join('\n').toLowerCase();
  const lower = lastUserMsg.toLowerCase();

  const retrieved = retrieveVerifiedKnowledge(lastUserMsg);
  const primaryDest = retrieved.matchedDestinations[0]?.name || context?.destination || 'Sikkim & Darjeeling';

  // Price inquiries
  if (
    lower.includes('price') ||
    lower.includes('cost') ||
    lower.includes('rate') ||
    lower.includes('tariff') ||
    lower.includes('how much') ||
    lower.includes('budget') ||
    lower.includes('fare')
  ) {
    return {
      message:
        `All tour package and mountain transport quotations for **${primaryDest}** are customized transparently by our Bagdogra Airport (IXB) operations desk.\n\n` +
        `We do not post automated prices online because Himalayan logistics depend strictly on your travel dates, exact party size, seasonal road clearance, and vehicle choice (Innova, Crysta, Scorpio, Bolero).\n\n` +
        `Our team provides itemized, transparent quotations with zero hidden surcharges and verified hotel room photos before you commit. Would you like a bespoke proposal via WhatsApp or email?`,
      suggestedActions: [
        {
          label: 'Request Official Quote on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! Please share a customized quote for ${primaryDest} based on my travel dates.`
        },
        {
          label: 'Open Itinerary Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: primaryDest, durationDays: context?.durationDays || 5 }
    };
  }

  // Permits
  if (lower.includes('permit') || lower.includes('ilp') || lower.includes('nathula') || lower.includes('pass') || lower.includes('sdf')) {
    return {
      message:
        `Verified Himalayan Permit & Clearance Briefing:\n\n` +
        `• **Sikkim Inner Line Permit (ILP):** Free for Indian nationals; foreign nationals require valid passport and Indian visa with checkpost endorsement (facilitated by our chauffeurs at Rangpo / Melli).\n` +
        `• **Nathula Pass Border (4,310 m):** Strictly restricted to Indian citizens. Requires valid Voter ID/Passport and 2 passport photos, applied 24–48 hours prior at Gangtok tourism desk (closed Mon & Tue).\n` +
        `• **North Sikkim (Lachung / Gurudongmar / Lachen):** Protected area permit arranged by our Bagdogra desk 24 hours prior.\n` +
        `• **Bhutan Sustainable Development Fee (SDF):** Entry permit and visa facilitation managed end-to-end via Phuentsholing or Paro.`,
      suggestedActions: [
        {
          label: 'Permit Guidance on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please assist with Nathula Pass and Sikkim permit coordination.'
        },
        {
          label: 'Customize Circuit in Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: primaryDest }
    };
  }

  // Default response with retrieved knowledge
  return {
    message:
      `Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am Aria, your AI Himalayan Travel Concierge.\n\n` +
      `We specialize in boutique private journeys across **Darjeeling, Sikkim, Dooars, Bhutan, Assam, and Meghalaya**.\n\n` +
      `Key highlights for **${primaryDest}**:\n` +
      retrieved.matchedDestinations.map((d) => `• **${d.name}:** ${d.highlights.slice(0, 3).join(', ')} (${d.bestTime})`).join('\n') +
      `\n\nHow can I help you customize your travel dates, vehicle transfers, or stays?`,
    suggestedActions: [
      {
        label: 'Customize in Travel Studio',
        actionType: 'planner'
      },
      {
        label: 'Chat with Bagdogra Desk on WhatsApp',
        actionType: 'whatsapp',
        message: `Hello MyTravelExpert! I would like to discuss my travel plans for ${primaryDest}.`
      },
      {
        label: 'Send Email Enquiry',
        actionType: 'email',
        message: `Please send me itinerary recommendations and details for ${primaryDest}.`
      }
    ],
    tripContext: { destination: primaryDest }
  };
}

/**
 * Extracts action buttons from model response text.
 */
function extractSuggestedActions(text: string, contextDest?: string): ChatResponse['suggestedActions'] {
  const actions: ChatResponse['suggestedActions'] = [];
  const destText = contextDest || 'Himalayan';

  actions.push({
    label: 'Customize in Travel Studio',
    actionType: 'planner'
  });

  actions.push({
    label: 'Chat on WhatsApp',
    actionType: 'whatsapp',
    message: `Hello MyTravelExpert! I would like to discuss my ${destText} travel plans with your Bagdogra operations desk.`
  });

  actions.push({
    label: 'Send Email Enquiry',
    actionType: 'email',
    message: `Please review my travel enquiry for ${destText} and send a customized proposal.`
  });

  return actions;
}

function extractTripContext(text: string, incomingContext?: ChatRequest['context']): ChatResponse['tripContext'] {
  const lower = text.toLowerCase();
  let dest = incomingContext?.destination;
  if (!dest) {
    if (lower.includes('sikkim') || lower.includes('gangtok') || lower.includes('lachung')) dest = 'Sikkim';
    else if (lower.includes('darjeeling') || lower.includes('tiger hill')) dest = 'Darjeeling';
    else if (lower.includes('bhutan') || lower.includes('thimphu') || lower.includes('paro')) dest = 'Bhutan';
    else if (lower.includes('dooars') || lower.includes('jaldapara')) dest = 'Dooars';
    else if (lower.includes('meghalaya') || lower.includes('shillong')) dest = 'Meghalaya';
    else if (lower.includes('arunachal') || lower.includes('tawang')) dest = 'Arunachal Pradesh';
    else if (lower.includes('assam') || lower.includes('kaziranga')) dest = 'Assam';
  }

  let duration = incomingContext?.durationDays;
  if (!duration) {
    const match = text.match(/(\d+)\s*(?:days?|nights?)/i);
    if (match) duration = parseInt(match[1], 10);
  }

  return {
    destination: dest,
    durationDays: duration,
    travellers: incomingContext?.travellerCount
  };
}

/**
 * Main HTTP Handler compatible with Vercel Serverless and Vite dev middleware
 */
export default async function aiChatHandler(req: any, res: any): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
    res.end();
    return;
  }

  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  const clientIp = req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Too many requests. Please wait a few moments before trying again.' }));
    return;
  }

  let body: ChatRequest;
  try {
    if (typeof req.body === 'object' && req.body !== null) {
      body = req.body;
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
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Invalid JSON body: ' + err.message }));
    return;
  }

  const messages = body.messages || [];
  if (!Array.isArray(messages) || messages.length === 0) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Missing or empty messages array' }));
    return;
  }

  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  let finalMessage = '';
  let providerUsed = 'groq-lpu';
  let suggestedActions: ChatResponse['suggestedActions'] = [];
  let tripContext: ChatResponse['tripContext'] = body.context ? { ...body.context } : undefined;

  // 1. Primary: Groq API (openai/gpt-oss-120b -> qwen/qwen3.8-27b)
  try {
    finalMessage = await callGroq(messages, lastUserMsg);
    providerUsed = 'groq-lpu';
  } catch (groqErr) {
    // 2. Secondary: OpenRouter Verified Free Tier (:free models)
    try {
      finalMessage = await callOpenRouter(messages, lastUserMsg);
      providerUsed = 'openrouter-free';
    } catch (openRouterErr) {
      // 3. Final Fallback: Local Himalayan Knowledge Engine
      const fallback = generateLocalContextualResponse(messages, body.context);
      finalMessage = fallback.message;
      suggestedActions = fallback.suggestedActions;
      tripContext = fallback.tripContext;
      providerUsed = 'local-expert-engine';
    }
  }

  // Enforce zero customer visible pricing on output
  finalMessage = sanitizeZeroPricing(finalMessage);

  if (!suggestedActions || suggestedActions.length === 0) {
    suggestedActions = extractSuggestedActions(finalMessage, tripContext?.destination);
  }

  if (!tripContext?.destination) {
    tripContext = extractTripContext(finalMessage, body.context);
  }

  const payload: ChatResponse = {
    ok: true,
    message: finalMessage,
    suggestedActions,
    tripContext,
    providerUsed
  };

  res.statusCode = 200;
  res.end(JSON.stringify(payload));
}
