/**
 * MyTravelExpert AI Concierge Gateway API Handler
 * Handles multi-turn conversational AI for Eastern Himalayan travel planning.
 * Operates in edge/serverless and local Vite dev server middleware.
 *
 * Provider-Independent Architecture:
 * 1. OpenRouter (Current free models with live upstream failover:
 *    - nvidia/nemotron-3.5-lightning:free
 *    - liquid/lfm-2.5-2.6b:free
 *    - baidu/ernie-5.5-flash-preview:free
 *    - google/gemma-4-26b-a4b-it:free)
 * 2. Google AI Studio (Gemini 3.8 Flash via Direct API)
 * 3. Graceful Local Fallback Engine (Expert Himalayan Knowledge Base)
 *
 * Strict Business Guardrails:
 * - Zero Customer-Facing Pricing (no INR/USD quotes, always custom quotations from Bagdogra desk)
 * - Anti-Hallucination & Verified Information Only
 * - WhatsApp & Email Direct Enquiry Handoffs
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

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

const VERIFIED_PHONE = '8001247778';
const VERIFIED_EMAIL = 'infomytravelexpert4306@gmail.com';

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

const SYSTEM_PROMPT = `You are "Aria", MyTravelExpert's Senior AI Travel Concierge stationed at the Bagdogra Airport (IXB) Operations Desk.
MyTravelExpert is the premier boutique mountain tour and transport operator specializing exclusively in the Eastern Himalayas and Northeast India:
- Darjeeling (Tiger Hill, Batasia Loop, Toy Train, tea estates, Kurseong, Mirik)
- Sikkim (Gangtok, Tsomgo Lake, Baba Mandir, Nathula Pass, North Sikkim: Lachung, Yumthang Valley, Zero Point, Lachen, Gurudongmar Lake, Pelling, Ravangla, Namchi, Old Silk Route & Zuluk)
- Bhutan (Phuentsholing gateway, Thimphu, Paro, Tiger's Nest Taktsang, Punakha, Dochula Pass)
- Dooars (Jaldapara & Gorumara National Parks, Lataguri, tea corridor)
- Northeast India (Assam: Kaziranga, Guwahati, Brahmaputra; Meghalaya: Shillong, Cherrapunji, Dawki, Mawlynnong; Arunachal Pradesh: Tawang, Sela Pass, Dirang, Bomdila, Ziro)

STRICT BUSINESS RULES (NON-NEGOTIABLE):
1. ZERO CUSTOMER-VISIBLE PRICING: NEVER state specific numerical prices, fares, or rate estimates (no ₹, INR, $, or numbers followed by per person/night/day). If asked about prices, rates, budgets, or costs, explain courteously that all tour package and mountain transport quotations are customized transparently by the Bagdogra Airport operations desk based on party size, travel dates, vehicle preference, and permit clearance.
2. VERIFIED COMPANY INFORMATION ONLY:
   - Official WhatsApp: +91 8001247778
   - Official Email: infomytravelexpert4306@gmail.com
   - Physical Operations Desk: Bagdogra Airport (IXB) & New Jalpaiguri (NJP)
   - Mountain Vehicle Fleet: High-ground-clearance 4x4 SUVs (Innova, Crysta, Scorpio, Bolero) driven by verified hill-licensed syndicate drivers.
   - Accommodation: Transparent partner stays with verified room photography and inspection videos before booking.
   - Permit Logistics: Sikkim ILP (free for Indian nationals; facilitated checkpost endorsement for foreign visitors); Nathula Pass (Indian citizens only, 24-48 hr advance coordination with voter ID/passport + 2 photos, closed Mon & Tue); Bhutan SDF & entry permits managed end-to-end.
3. CONVERSATIONAL BEHAVIOR:
   - Be genuinely intelligent, warm, courteous, and knowledgeable.
   - Remember previous conversational turns and context (destinations mentioned, traveller counts, months).
   - Offer realistic, geographically logical itineraries avoiding impossible transit times (e.g. Bagdogra to Gangtok is 4-5 hours; Gangtok to Lachung is 6-7 hours).
   - Proactively suggest moving into the "Travel Studio" to customize day-by-day blueprints.
   - Always invite direct WhatsApp or email enquiry handoffs for verified written quotations.
   - Never invent hotel availability or non-existent flights.`;

// Multi-provider LLM caller
async function callOpenRouter(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const modelsToTry = [
    'nvidia/nemotron-3.5-lightning:free',
    'liquid/lfm-2.5-2.6b:free',
    'baidu/ernie-5.5-flash-preview:free',
    'google/gemma-4-26b-a4b-it:free'
  ];

  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map((m) => ({ role: m.role, content: m.content }))
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 18000);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://www.mytravelexpert.com',
          'X-Title': 'MyTravelExpert AI Concierge'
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
        const errJson = await res.json().catch(() => ({}));
        throw new Error(`OpenRouter (${model}) returned HTTP ${res.status}: ${JSON.stringify(errJson)}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    } catch (err) {
      lastError = err;
      // Continue to next free model
    }
  }

  throw lastError || new Error('All OpenRouter free models failed');
}

async function callGemini(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GOOGLE_AI_API_KEY not set');

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 18000);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 850 }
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
        `Our team provides itemized, transparent quotations with zero hidden surcharges and verified hotel room photos before you commit. Would you like a bespoke estimate via WhatsApp or email?`,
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
        `• **Spring (March to May):** Crystal clear skies, mild temperatures (10°C–20°C), and full rhododendron bloom across Yumthang Valley and Barsey Sanctuary.\n` +
        `• **Autumn (October to December):** Peak visibility for Mount Kanchenjunga panoramas, crisp mountain air, and ideal driving conditions across high mountain passes.\n` +
        `• **Winter (December to February):** Sub-zero magic with snow at Tsomgo Lake, Lachung, and Zero Point; clear winter vistas in Darjeeling.\n` +
        `• **Monsoon (July to August):** Lush waterfalls and tranquil tea estates in Dooars and Kurseong; high mountain circuits require flexible road buffers.`,
      suggestedActions: [
        {
          label: 'Customize Seasonal Itinerary',
          actionType: 'planner'
        },
        {
          label: 'Consult Operations on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! What is the ideal circuit recommendation for my travel month?'
        }
      ],
      tripContext: { destination: detectedDest }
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
    tripContext: { destination: detectedDest }
  };
}

/**
 * Intelligent Action Extractor from Model Response
 */
function extractSuggestedActions(text: string, contextDest?: string): ChatResponse['suggestedActions'] {
  const actions: ChatResponse['suggestedActions'] = [];
  const lower = text.toLowerCase();

  if (lower.includes('itinerary') || lower.includes('travel studio') || lower.includes('planner') || lower.includes('day-by-day') || lower.includes('circuit')) {
    actions.push({
      label: 'Customize in Travel Studio',
      actionType: 'planner'
    });
  }

  const destText = contextDest || 'Himalayan';
  actions.push({
    label: 'Enquire on WhatsApp',
    actionType: 'whatsapp',
    message: `Hello MyTravelExpert! I would like to discuss my ${destText} travel plans with your Bagdogra operations desk.`
  });

  actions.push({
    label: 'Send Email Enquiry',
    actionType: 'email',
    message: `Please review my travel enquiry for ${destText} and send a customized proposal.`
  });

  return actions.slice(0, 3);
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
 * Main HTTP Handler compatible with Vite Dev Server Middleware and Vercel Serverless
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
    res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body: ' + err.message }));
    return;
  }

  const messages = body.messages || [];
  if (!Array.isArray(messages) || messages.length === 0) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Missing or empty messages array' }));
    return;
  }

  // Multi-tier Fallback Execution
  let finalMessage = '';
  let providerUsed = 'local-expert-engine';
  let suggestedActions: ChatResponse['suggestedActions'] = [];
  let tripContext: ChatResponse['tripContext'] = body.context ? { ...body.context } : undefined;

  // 1. Try OpenRouter Free Models
  try {
    finalMessage = await callOpenRouter(messages);
    providerUsed = 'openrouter-free';
  } catch (openRouterErr) {
    // 2. Try Gemini Direct API
    try {
      finalMessage = await callGemini(messages);
      providerUsed = 'google-gemini';
    } catch (geminiErr) {
      // 3. Graceful Local Fallback Engine
      const fallback = generateLocalContextualResponse(messages, body.context);
      finalMessage = fallback.message;
      suggestedActions = fallback.suggestedActions;
      tripContext = fallback.tripContext;
      providerUsed = 'local-fallback';
    }
  }

  // Ensure strict zero pricing compliance across all outputs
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
