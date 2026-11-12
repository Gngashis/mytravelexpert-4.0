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
 * 6. Completely self-contained: Zero external local import dependencies for robust serverless runtime execution.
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

// ---------------------------------------------------------------------------
// Verified In-Memory Knowledge Store (Eastern Himalayas Specialist)
// ---------------------------------------------------------------------------
const VERIFIED_DESTINATIONS = [
  {
    name: 'Darjeeling (Queen of the Hills)',
    region: 'West Bengal Hills',
    bestTime: 'October to May (Spring blooms & clear winter Kanchenjunga views)',
    highlights: ['Tiger Hill sunrise', 'Batasia Loop spiral rail', 'Ghoom Monastery', 'Happy Valley Tea Estate', 'HMI & Himalayan Zoo']
  },
  {
    name: 'Gangtok & East Sikkim',
    region: 'Sikkim',
    bestTime: 'March to June & September to December',
    highlights: ['Tsomgo Lake (Changu)', 'Nathula Pass (4,310 m)', 'Baba Harbhajan Singh Mandir', 'MG Marg Promenade', 'Rumtek Monastery']
  },
  {
    name: 'North Sikkim (Lachung, Lachen & Gurudongmar)',
    region: 'Sikkim High Altitudes',
    bestTime: 'April to June (Rhododendrons) & October to December (Clear skies)',
    highlights: ['Yumthang Valley of Flowers', 'Zero Point (Yumesamdong 4,724 m)', 'Gurudongmar Sacred Lake (5,430 m)', 'Chopta Valley']
  },
  {
    name: 'West Sikkim (Pelling & Yuksom)',
    region: 'Sikkim',
    bestTime: 'October to May',
    highlights: ['Skywalk Chenrezig', 'Pemayangtse Monastery', 'Rabdentse Ruins', 'Khecheopalri Wish-Fulfilling Lake', 'Kanchenjunga Falls']
  },
  {
    name: 'Zuluk & Old Silk Route',
    region: 'East Sikkim',
    bestTime: 'August to November & April to May',
    highlights: ['32 Hairpin Bends', 'Thambi Viewpoint', 'Lungthung Sunrise', 'Kupup Elephant Lake', 'Old Baba Mandir']
  },
  {
    name: 'Kingdom of Bhutan (Thimphu, Paro & Punakha)',
    region: 'Bhutan',
    bestTime: 'March to May & September to November',
    highlights: ['Paro Taktsang (Tiger’s Nest)', 'Punakha Suspension Bridge & Dzong', 'Dochula Pass 108 Chortens', 'Buddha Dordenma Thimphu']
  },
  {
    name: 'Dooars Wildlife & Tea Sanctuaries',
    region: 'Sub-Himalayan Plains',
    bestTime: 'October to April (Jungle safaris open)',
    highlights: ['Jaldapara One-Horned Rhino Safari', 'Gorumara National Park', 'Buxa Tiger Reserve & Fort', 'Murti Riverbed']
  },
  {
    name: 'Northeast Circuit (Assam & Meghalaya)',
    region: 'Northeast India',
    bestTime: 'October to May',
    highlights: ['Kaziranga National Park Rhino Safari', 'Shillong Scotland of the East', 'Cherrapunji Nohkalikai Falls', 'Dawki Crystal Umngot River']
  }
];

const VERIFIED_PACKAGES = [
  {
    title: 'Glimpse of Gangtok (2N/3D)',
    duration: '2N/3D',
    circuit: 'Bagdogra/NJP → Gangtok → Tsomgo Lake & Baba Mandir → Bagdogra/NJP',
    keyStops: ['MG Marg', 'Tsomgo Lake', 'Baba Mandir', 'Enchey Monastery']
  },
  {
    title: 'Darjeeling Delight (2N/3D)',
    duration: '2N/3D',
    circuit: 'Bagdogra/NJP → Darjeeling → Tiger Hill Sunrise & 7 Points → Bagdogra/NJP',
    keyStops: ['Tiger Hill', 'Batasia Loop', 'Ghoom Monastery', 'Japanese Peace Pagoda']
  },
  {
    title: 'Jewels of Sikkim & Darjeeling (4N/5D)',
    duration: '4N/5D',
    circuit: 'Bagdogra → Gangtok (2N) → Peshok Tea Route → Darjeeling (2N) → Bagdogra',
    keyStops: ['Tsomgo Lake', 'Nathula Pass sector', 'Tiger Hill', 'Batasia Loop', 'Chowrasta Mall']
  },
  {
    title: 'Exotic North Sikkim Expedition (5N/6D)',
    duration: '5N/6D',
    circuit: 'Bagdogra → Gangtok (1N) → Lachen (1N) → Gurudongmar Lake → Lachung (1N) → Yumthang & Zero Point → Gangtok (2N)',
    keyStops: ['Gurudongmar Lake 5,430m', 'Yumthang Valley', 'Zero Point', 'Seven Sisters Waterfall']
  },
  {
    title: 'Kingdom of Bhutan Cultural Discovery (6N/7D)',
    duration: '6N/7D',
    circuit: 'Bagdogra / Hasimara → Phuentsholing → Thimphu (2N) → Punakha (1N) → Paro (2N) → Phuentsholing',
    keyStops: ['Tiger’s Nest Taktsang', 'Punakha Dzong', 'Dochula Pass', 'Buddha Dordenma']
  },
  {
    title: 'Old Silk Route & Zuluk Circuit (4N/5D)',
    duration: '4N/5D',
    circuit: 'Bagdogra → Sillery Gaon (1N) → Zuluk (1N) → Gnathang Valley → Gangtok (2N) → Bagdogra',
    keyStops: ['32 Hairpin Bends', 'Thambi Viewpoint', 'Kupup Elephant Lake', 'Tukla Valley']
  }
];

const VERIFIED_HOTELS = [
  {
    name: 'The Elgin Nor-Khill / Mount Pandim Heritage',
    location: 'Gangtok & Pelling, Sikkim',
    category: 'Heritage Luxury Partner Stay',
    features: ['Kanchenjunga views', 'Heated rooms & oak timber floors', 'Authentic Sikkimese & Tibetan cuisine']
  },
  {
    name: 'Mayfair Himalayan Spa Resort',
    location: 'Gangtok & Kalimpong',
    category: '5-Star Mountain Resort',
    features: ['Casino Mahjong & spa treatments', 'Lush landscaped valley gardens', 'Temperature-controlled indoor dining']
  },
  {
    name: 'Windamere Hotel & Elgin Darjeeling',
    location: 'Darjeeling Colonial Promenade',
    category: 'Historic British Heritage Residence',
    features: ['Original fireplace coal fires', 'Afternoon tea on the Daisy Terrace', 'Direct views of Mount Kanchenjunga']
  },
  {
    name: 'Yarlam Resort & Apple Orchard',
    location: 'Lachung, North Sikkim',
    category: 'High-Altitude Luxury Sanctuary',
    features: ['Individual room central heating', 'Enclosed glass viewing lounge', 'Fresh mountain spring water amenities']
  }
];

const VERIFIED_FLEET = [
  { vehicleName: 'Toyota Innova Crysta', category: 'High-Clearance Executive Mountain SUV', capacity: '6-7 passengers + luggage' },
  { vehicleName: 'Mahindra Scorpio / Xylo', category: 'Robust 4x4 Hill Terrain Vehicle', capacity: '6 passengers + luggage' },
  { vehicleName: 'Mahindra Bolero', category: 'High-Altitude Pass & Rough Route Workhorse', capacity: '6 passengers (Ideal for North Sikkim/Zuluk)' },
  { vehicleName: 'Force Urbania / Tempo Traveller', category: 'Deluxe Small Group Cruiser', capacity: '12-16 passengers + rear boot' }
];

export function retrieveVerifiedKnowledge(userQuery: string) {
  const queryLower = (userQuery || '').toLowerCase();

  const matchedDestinations = VERIFIED_DESTINATIONS.filter((d) => {
    const name = d.name.toLowerCase();
    const region = d.region.toLowerCase();
    return (
      queryLower.includes(name) ||
      queryLower.includes(region) ||
      d.highlights.some((h) => queryLower.includes(h.toLowerCase()))
    );
  }).slice(0, 3);

  if (matchedDestinations.length === 0) {
    matchedDestinations.push(VERIFIED_DESTINATIONS[0], VERIFIED_DESTINATIONS[1]);
  }

  const matchedPackages = VERIFIED_PACKAGES.filter((p) => {
    const title = p.title.toLowerCase();
    return (
      queryLower.includes(title) ||
      matchedDestinations.some((d) => title.includes(d.name.toLowerCase().split(' ')[0]))
    );
  }).slice(0, 3);

  if (matchedPackages.length === 0) {
    matchedPackages.push(VERIFIED_PACKAGES[2], VERIFIED_PACKAGES[3]);
  }

  const permitProtocols = [
    'Sikkim Inner Line Permit (ILP): Free for Indian nationals; foreign nationals require valid passport & Indian visa with checkpost endorsement (facilitated by our chauffeurs at Rangpo / Melli).',
    'Nathula Pass Border (4,310 m): Restricted strictly to Indian citizens. Requires valid Voter ID/Passport and 2 passport photos, applied 24–48 hours prior at Gangtok tourism desk (closed Mon & Tue).',
    'North Sikkim Protected Area (Lachung / Lachen / Gurudongmar Lake): Special military permits arranged by our Bagdogra desk 24 hours prior.',
    'Bhutan Sustainable Development Fee (SDF) & Entry Permits: Handled end-to-end for entry via Phuentsholing or Paro.'
  ];

  const gatewayLogistics = [
    'Bagdogra Airport (IXB) to Gangtok: Approx. 4.5 to 5 hours (125 km) via Sevoke & Teesta Valley corridor.',
    'Bagdogra Airport (IXB) to Darjeeling: Approx. 3 hours (70 km) via Rohini or Mirik tea estate circuit.',
    'NJP Railway Station to Gangtok: Approx. 4 to 4.5 hours (120 km).',
    'Gangtok to Lachung (North Sikkim): Approx. 6 to 7 hours (120 km); requires high-clearance SUV.'
  ];

  return {
    matchedDestinations,
    matchedPackages,
    matchedHotels: VERIFIED_HOTELS.slice(0, 3),
    matchedFleet: VERIFIED_FLEET,
    permitProtocols,
    gatewayLogistics,
    deskContact: {
      phone: `+91 ${VERIFIED_PHONE}`,
      whatsapp: `+91 ${VERIFIED_PHONE}`,
      email: VERIFIED_EMAIL,
      address: 'Bagdogra Bhujiapani, M.E.S. Colony, Darjeeling, West Bengal - 734014',
      operatingHours: 'Mon–Sat: 9:00 AM – 7:00 PM (Sunday: Closed)'
    }
  };
}

export function buildPromptContext(query: string): string {
  const data = retrieveVerifiedKnowledge(query);

  const destText = data.matchedDestinations
    .map((d) => `• ${d.name} (${d.region}) — Best time: ${d.bestTime}. Highlights: ${d.highlights.join(', ')}`)
    .join('\n');

  const pkgText = data.matchedPackages
    .map((p) => `• ${p.title} (${p.duration}) — Circuit stops: ${p.keyStops.join(' → ')}`)
    .join('\n');

  const hotelText = data.matchedHotels
    .map((h) => `• ${h.name} in ${h.location} (${h.category}) — Features: ${h.features.join(', ')} (Room videos shared via WhatsApp)`)
    .join('\n');

  const fleetText = data.matchedFleet
    .map((f) => `• ${f.vehicleName} (${f.category}) — Capacity: ${f.capacity}`)
    .join('\n');

  return `
VERIFIED MYTRAVELEXPERT KNOWLEDGE BASE (USE ACCURATELY):
-------------------------------------------------------
MATCHED DESTINATIONS:
${destText}

MATCHED PACKAGES (RECOMMEND BY NAME & DURATION; NEVER QUOTE PRICES):
${pkgText}

PARTNER HOTELS & RESORTS (ROOM INSPECTION VIDEOS PROVIDED):
${hotelText}

MOUNTAIN FLEET & CHAUFFEURS:
${fleetText}

TRANSIT TIMES & GATEWAYS:
${data.gatewayLogistics.join('\n')}

PERMIT REQUIREMENTS:
${data.permitProtocols.join('\n')}

BAGDOGRA OPERATIONS DESK (AUTHORITATIVE CONTACT ONLY):
- Office: ${data.deskContact.address}
- Phone / WhatsApp: ${data.deskContact.phone}
- Email: ${data.deskContact.email}
- Hours: ${data.deskContact.operatingHours}
-------------------------------------------------------
`;
}

// In-memory sliding rate limiter per IP / session
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const openRouterDailyTracker = { date: '', count: 0 };

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const entry = requestCounts.get(clientIp);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(clientIp, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 40) {
    return false;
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
      const timeoutId = setTimeout(() => controller.abort(), 10000);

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
  const lower = lastUserMsg.toLowerCase();
  const retrieved = retrieveVerifiedKnowledge(lastUserMsg);
  const primaryDest = retrieved.matchedDestinations[0]?.name || context?.destination || 'Sikkim & Darjeeling';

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
  } catch {
    // 2. Secondary: OpenRouter Verified Free Tier (:free models)
    try {
      finalMessage = await callOpenRouter(messages, lastUserMsg);
      providerUsed = 'openrouter-free';
    } catch {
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
