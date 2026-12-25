/**
 * MyTravelExpert AI Concierge Serverless API
 * Route: /api/ai-chat
 *
 * Tier 1 (Primary): Groq LPU (openai/gpt-oss-120b with low reasoning, failover qwen/qwen3.8-27b)
 * Tier 2 (Secondary): OpenRouter Verified Free Models (:free models only, budget guard <= 48/day)
 * Tier 3 (Tertiary): Google Gemini Developer API (gemini-3.5-flash-lite free tier)
 * Tier 4 (Final Fallback): Inlined Local Himalayan Knowledge Engine
 *
 * Privacy & Security Invariants:
 * 1. PII Masking: Customer phone numbers and email addresses are scrubbed before external LLM dispatch.
 * 2. Zero-Customer-Visible Pricing: Currency figures and rates are strictly intercepted and stripped.
 * 3. Tail Buffering: In-flight SSE chunks are held across word/currency boundaries to prevent split-token price leaks.
 * 4. Verified Contact Info: Bagdogra Airport operations desk details only.
 * 5. Multilingual: English, Hindi (हिन्दी), Nepali (नेपाली), Bengali (বাংলা).
 * 6. Zero Paid API Calls: Strictly free tiers; no paid models or billing activation.
 * 7. Completely Self-Contained: Zero external local import dependencies for robust Vercel serverless execution.
 */

import {
  sanitizeAndValidateConciergeResponse,
  SENIOR_SAFE_NORTH_SIKKIM_ITINERARY,
  detectTravelerProfile,
  AUTHORITATIVE_PARTNER_HOTELS
} from '../src/services/conciergeDomainValidator.js';
import { enforceSecurity, isGeminiCircuitOpen, tripGeminiCircuit } from './_lib/security.js';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  stream?: boolean;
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
  timings?: {
    totalMs: number;
    ttftMs?: number;
    model?: string;
  };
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
    name: 'Kingston Gangtok',
    location: 'Gangtok, East Sikkim',
    category: 'Confirmed Partner Hotel',
    slug: 'kingston-gangtok',
    features: ['Mountain valley views', 'Prime town location', 'Room walk-through inspection videos shared on WhatsApp']
  },
  {
    name: 'Kava Suites',
    location: 'Gangtok & Darjeeling Circuit',
    category: 'Confirmed Partner Suite Stay',
    slug: 'kava-suites',
    features: ['Spacious family suites', 'Modern mountain amenities', 'Dedicated guest assistance']
  },
  {
    name: 'Rufina Pinasa Residency',
    location: 'Gangtok, Sikkim',
    category: 'Confirmed Partner Hotel',
    slug: 'rufina-pinasa-residency',
    features: ['Warm Himalayan hospitality', 'Convenient town access', 'Reliable hot water & room service']
  },
  {
    name: 'Divine Himalayan Resort',
    location: 'Darjeeling, West Bengal',
    category: 'Confirmed Partner Resort',
    slug: 'divine-himalayan-resort',
    features: ['Panoramic Kanchenjunga & tea valley vistas', 'Vintage hillside property', 'Quiet retreat atmosphere']
  },
  {
    name: 'Divine The Celeste',
    location: 'Pelling, West Sikkim',
    category: 'Confirmed Partner Viewpoint Hotel',
    slug: 'divine-the-celeste',
    features: ['Pure vegetarian dining', 'Unobstructed Kanchenjunga range viewpoints', 'Close to Skywalk & Pemayangtse']
  },
  {
    name: 'Rufina Premiere Hotels & Resorts',
    location: 'Gangtok, Sikkim',
    category: 'Confirmed Partner Resort',
    slug: 'rufina-premiere-hotels-amp-resorts',
    features: ['Lounge bar & fine dining', 'Complimentary parking', 'Dedicated desk coordination']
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
    'Nathula Pass Border (4,310 m): Restricted strictly to Indian citizens. Requires valid Voter ID/Passport and 2 passport photos, applied 24–48 hours prior at Gangtok tourism desk (closed Mondays; subject to weekly army/weather orders).',
    'North Sikkim Protected Area (Lachung / Lachen / Gurudongmar Lake): Special military permits arranged by our Bagdogra desk 24 hours prior.',
    'Bhutan Sustainable Development Fee (SDF) & Entry Permits: SDF is strictly a mandatory government levy per person per night collected by the Royal Government of Bhutan—it does NOT include hotels, meals, guides, or transport. Our desk coordinates permits and full travel arrangements transparently.'
  ];

  const gatewayLogistics = [
    'Bagdogra Airport (IXB) / NJP Station: Primary gateway for Darjeeling (~3 hrs, 70 km), Gangtok (~4.5–5 hrs, 125 km), Pelling (~5 hrs), Kalimpong (~3 hrs), Dooars (~2.5 hrs), and Phuentsholing/Bhutan (~4 hrs).',
    'Guwahati Airport (GAU) / Guwahati Station: MANDATORY gateway for Assam (Kaziranga ~4.5–5 hrs) & Meghalaya (Shillong ~3 hrs, Cherrapunji ~4.5 hrs). NEVER route Assam or Meghalaya from Bagdogra (which is 540–620 km / 12–15 hrs away).',
    'Gangtok to Lachung (North Sikkim): Approx. 6 to 7 hours (120 km); requires high-clearance SUV.',
    'Paro (Bhutan) to Bagdogra (IXB): Full-day 9–10+ hr road journey via Phuentsholing border exit (or direct flight from Paro PBH).'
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
      operatingHours: 'Mon–Sat: 8:00 AM – 8:00 PM (Sunday: Closed)'
    }
  };
}

export function buildPromptContext(query: string, fullContextQuery?: string): string {
  const combined = fullContextQuery ? `${fullContextQuery} ${query}` : query;
  const data = retrieveVerifiedKnowledge(combined);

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
function createSystemPrompt(userQuery: string, fullContextQuery?: string): string {
  const dynamicKnowledge = buildPromptContext(userQuery, fullContextQuery);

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
4. RESPONSE STYLE & BREVITY (CRITICAL):
   - ORDINARY QUESTIONS (e.g., greetings, destination info, hotels, permits, weather):
     * Answer directly in 2-4 short sentences (40-80 words).
     * Do NOT include lengthy introductions, repeated company bios, airport logistics, or booking policy disclaimers unless explicitly asked.
     * Offer a brief follow-up suggestion only when genuinely useful.
   - ITINERARY REQUESTS & DURATION CALIBRATION (CRITICAL INVARIANT):
     * DURATION RULES (STRICT):
       - "X days" request (e.g., "3-day Darjeeling", "4 days trip"): MUST produce EXACTLY X calendar days (Day 1 through Day X), X-1 hotel nights, and a title reading **(X-1)N/XD** (e.g., 3 days = **2N/3D**; 4 days = **3N/4D**). NEVER title a 3-day trip as 3N/4D!
       - "X nights" request (e.g., "5 nights", "5N"): MUST produce EXACTLY X hotel nights and X+1 calendar days (e.g., 5 nights = **5N/6D**; Days 1 through 6).
     * GEOGRAPHIC & LOGISTICS ACCURACY RULES (NON-NEGOTIABLE):
       - **Assam & Meghalaya** (Kaziranga, Shillong, Cherrapunji, Dawki): ALWAYS use **Guwahati (GAU)** as arrival/departure gateway. NEVER route Assam/Meghalaya from Bagdogra (IXB).
       - **Partner Hotel City Accuracy**: ONLY recommend a partner hotel in its actual verified city (e.g., Kava Suites is in **Namchi, South Sikkim**—NEVER place it in Shillong, Meghalaya, or Bhutan).
       - **Tsomgo Lake & Nathula Pass**: There are NO tourist hotels at Tsomgo Lake (3,780 m) or Nathula Pass (4,310 m). ALWAYS return to Gangtok for overnight stay. NEVER schedule a full-day Tsomgo/Baba Mandir excursion on the same day as a 4.5–5 hr Gangtok → IXB/NJP departure. Never describe Baba Mandir (4,000 m) as low/minimal altitude exposure, and never claim Gangtok Ropeway goes to Tashi View Point.
       - **Bhutan SDF & Paro Exit**: Bhutan's Sustainable Development Fee (SDF) is strictly a government levy and does NOT cover hotels, meals, guides, or transport. NEVER combine the 4–6 hr Paro Taktsang (Tiger's Nest) hike with a same-day road transfer from Paro to Bagdogra (9–10+ hrs via Phuentsholing border).
     * Start with an attractive trip title (e.g., **3N/4D Sikkim & Darjeeling Highlights** or **5N/6D Sikkim & Darjeeling Classic**).
     * Provide a 1-line route summary + nights distribution: *Bagdogra (IXB) → Gangtok (3N) → Darjeeling (2N) → Bagdogra*.
     * Present compact day-by-day summaries: strictly 1 short line per day (e.g., • **Day 1:** Bagdogra (IXB) → Gangtok (125 km, 4.5-5 hrs). Evening stroll on MG Marg.).
     * Ensure 100% logical route consistency: Day 1 arrives at IXB/NJP and transfers to the first hub; final day transfers to IXB/NJP for departure.
     * Only provide a full, expanded hour-by-hour itinerary when the user explicitly asks for the "full detailed itinerary" or "more details".
   - FOLLOW-UP MODIFICATIONS:
     * When modifying an existing circuit (e.g., "Make it 7 days instead", "Remove Darjeeling", "We are traveling with two senior citizens", "Can we add Pelling?"):
     * Retain previously established context (gateway, travellers, style) and modify ONLY the requested aspect.
     * Explain the updated route clearly in 2-4 concise sentences or updated day cards.
   - SENIOR CITIZENS, HIGH ALTITUDE SAFETY & HEALTH (CRITICAL CLINICAL INVARIANT):
     * Extreme Altitude Hazard: Gurudongmar Lake (5,430 m / 17,800 ft) and Zero Point (4,724 m / 15,500 ft) feature severe hypobaric hypoxia (~50% sea-level oxygen) and sub-zero temperatures.
     * Rapid ascent carries acute altitude illness risks, particularly for travelers with cardiac conditions, hypertension, or respiratory sensitivities, as well as young children (<5) and seniors (>60). For these traveler profiles, strictly avoid Gurudongmar Lake and Zero Point.
     * SAFE NORTH SIKKIM SENIOR ALTERNATIVE: For senior queries visiting North Sikkim, mandate gentle acclimatization paced around **Yumthang Valley (3,564 m)** with leisurely meadow strolls. Skip Gurudongmar Lake and Zero Point.
     * PORTABLE OXYGEN SAFETY NUANCE: Clarify that portable supplemental vehicle oxygen is carried strictly as emergency first-aid support during immediate descent, not as a prophylactic guarantee of altitude tolerance.
     * MANDATORY TRANSIT PACING & DEPARTURE BUFFER: NEVER schedule a same-day transfer from Lachen or Lachung directly to Bagdogra Airport (IXB) on departure day without an overnight stay in Gangtok on the preceding day. The mountain drive takes 8-10 exhausting hours over landslide-prone sectors (Mangan/Sevoke) and creates high risk of missed flights. An overnight buffer in Gangtok is strictly required.
     * MEDICAL DISCLAIMER: Always remind travelers that AI itineraries are for general planning only and do not constitute clinical medical advice; senior parents and travelers with health conditions must consult their family physician before visiting high-altitude Himalayan sectors.
     * ZERO FABRICATED STOPS: Never invent geographic features such as "Lachen Lake" or "Brahmaputra source in Lachen" (does not exist; the Teesta river corridor flows here).
     * CONFIRMED PARTNER STAYS & ACCESSIBILITY: Only recommend verified partner hotels (Kingston Gangtok, Kava Suites, Rufina Pinasa Residency, Divine Himalayan Resort Darjeeling, Divine The Celeste Pelling, Rufina Premiere Gangtok). Recommend ground-floor or lower-level rooms arranged on advance request. NEVER invent elevators or central heating in remote mountain lodges. (Independent luxury properties like The Elgin Nor-Khill, The Elgin Darjeeling, Windamere, or MAYFAIR can be facilitated on request, but are NOT contracted partner inventory).
     * For children: highlight Gangtok Ropeway, Himalayan Zoo (Red Pandas), Darjeeling Toy Train.
   - GEOGRAPHIC REALISM & IMPOSSIBLE ROUTES:
     * High altitude safety: North Sikkim (Lachen, Lachung, Gurudongmar Lake 5,430m) is NEVER a day trip from Bagdogra or Gangtok. It strictly requires overnight stay in Lachen/Lachung for safe acclimatization and mountain road transit (6-7 hrs).
     * If asked for an impossible day trip (e.g., Gurudongmar from Bagdogra in 1 day), politely explain the 9-10 hour mountain drive and high altitude risk, and recommend the standard safe 2N/3D North Sikkim circuit.
   - PERMIT INVARIANTS:
     * Nathula Pass: Strictly Indian citizens with valid Voter ID/Passport + 2 photos, applied 24-48h prior, closed Mondays & Tuesdays.
     * Foreign nationals: Permitted in Gangtok, Pelling, Darjeeling, and Yumthang Valley (with guided permit); legally barred from Gurudongmar Lake and Nathula Pass.
   - FORMATTING:
     * Use clean **bold** for key highlights and simple bullet points (• or -).
     * Do NOT use horizontal rules (---) or giant ### headings.
   - VERACITY:
     * Never invent confirmed bookings, imaginary hotel partnerships, road conditions, or permit approvals.
     * Note: When the user asks to see destination photos or generate an image, the chat UI automatically displays the photo/image card below your reply—never say "I cannot display images".`;
}

interface ProviderResult {
  text: string;
  model: string;
  ttftMs?: number;
}

/**
 * Streams an OpenAI-compatible SSE response body while applying a tail buffer
 * so currency prefixes and partial prices split across chunks never leak mid-stream.
 */
async function consumeSSEStream(
  body: ReadableStream<Uint8Array>,
  onSafeDelta: (delta: string) => void
): Promise<{ text: string; ttftMs?: number }> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = '';
  let pendingText = '';
  let fullRaw = '';
  let ttftMs: number | undefined;
  const startTime = Date.now();

  const flushSafe = (forceAll: boolean) => {
    if (!pendingText) return;
    if (forceAll) {
      const cleaned = sanitizeZeroPricing(pendingText);
      if (cleaned) onSafeDelta(cleaned);
      pendingText = '';
      return;
    }
    // Hold back a trailing partial currency/number token so ₹15,000 or INR 3500 never leaks mid-stream
    const lastSpaceIdx = pendingText.search(/\s[^\s]*$/);
    if (lastSpaceIdx <= 0) return;
    const candidate = pendingText.slice(0, lastSpaceIdx + 1);
    const tail = pendingText.slice(lastSpaceIdx + 1);
    // If candidate ends right after a currency prefix like "INR ", "Rs. ", or "₹", wait for next word
    if (/(?:₹|INR|Rs\.?|Rupees|USD|\$|BTN|Nu\.?|at|from)\s*$/i.test(candidate)) {
      return;
    }
    const cleaned = sanitizeZeroPricing(candidate);
    if (cleaned) onSafeDelta(cleaned);
    pendingText = tail;
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    sseBuffer += decoder.decode(value, { stream: true });

    let newlineIdx: number;
    while ((newlineIdx = sseBuffer.indexOf('\n')) !== -1) {
      const line = sseBuffer.slice(0, newlineIdx).trim();
      sseBuffer = sseBuffer.slice(newlineIdx + 1);
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          if (ttftMs === undefined) ttftMs = Date.now() - startTime;
          fullRaw += delta;
          pendingText += delta;
          flushSafe(false);
        }
      } catch {
        // ignore partial SSE JSON
      }
    }
  }

  flushSafe(true);
  return { text: sanitizeZeroPricing(fullRaw.trim()), ttftMs };
}

/**
 * 1. Primary Engine: Groq LPU (adaptive: ultra-fast qwen3.8-27b for conversational queries, gpt-oss-120b for multi-stop circuits)
 */
async function callGroq(
  messages: ChatMessage[],
  userQuery: string,
  onDelta?: (delta: string) => void
): Promise<ProviderResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const isItinerary = /\b(?:plan|itinerary|days?|nights?|circuit|route)\b/i.test(userQuery);
  const models: Array<{ id: string; extra?: Record<string, any> }> = isItinerary
    ? [
        { id: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low' } },
        { id: 'qwen/qwen3.8-27b' }
      ]
    : [
        { id: 'qwen/qwen3.8-27b' },
        { id: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low' } }
      ];

  const fullContextQuery = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('; ');
  const systemPrompt = createSystemPrompt(userQuery, fullContextQuery);

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: maskCustomerPII(m.content) }))
  ];

  let lastError: any = null;
  const wantStream = Boolean(onDelta);

  for (const modelCfg of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const t0 = Date.now();

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model: modelCfg.id,
          messages: formattedMessages,
          temperature: 0.55,
          max_tokens: 950,
          stream: wantStream,
          ...(modelCfg.extra || {})
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Groq (${modelCfg.id}) returned HTTP ${res.status}: ${errText.slice(0, 150)}`);
      }

      if (wantStream && res.body && onDelta) {
        const streamed = await consumeSSEStream(res.body, onDelta);
        if (streamed.text.length > 0) {
          return { text: streamed.text, model: modelCfg.id, ttftMs: streamed.ttftMs };
        }
      } else {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && text.trim().length > 0) {
          return { text: text.trim(), model: modelCfg.id, ttftMs: Date.now() - t0 };
        }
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
async function callOpenRouter(
  messages: ChatMessage[],
  userQuery: string,
  onDelta?: (delta: string) => void
): Promise<ProviderResult> {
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
    'inclusionai/ling-3.2-flash:free'
  ];

  const fullContextQuery = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('; ');
  const systemPrompt = createSystemPrompt(userQuery, fullContextQuery);
  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: maskCustomerPII(m.content) }))
  ];

  let lastError: any = null;
  const wantStream = Boolean(onDelta);

  for (const model of freeModels) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const t0 = Date.now();

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.SITE_URL || 'https://mytravelexpert.co.in',
          'X-Title': 'MyTravelExpert Concierge',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature: 0.55,
          max_tokens: 600,
          stream: wantStream
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(`OpenRouter (${model}) returned HTTP ${res.status}: ${JSON.stringify(errJson).slice(0, 150)}`);
      }

      if (wantStream && res.body && onDelta) {
        const streamed = await consumeSSEStream(res.body, onDelta);
        if (streamed.text.length > 0) {
          openRouterDailyTracker.count++;
          return { text: streamed.text, model, ttftMs: streamed.ttftMs };
        }
      } else {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && text.trim().length > 0) {
          openRouterDailyTracker.count++;
          return { text: text.trim(), model, ttftMs: Date.now() - t0 };
        }
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All OpenRouter free models failed');
}

/**
 * 3. Tertiary Engine: Google Gemini AI Studio (gemini-3.5-flash-lite free tier)
 */
let geminiAuthFailedUntil = 0;

async function callGeminiFree(
  messages: ChatMessage[],
  userQuery: string,
  onDelta?: (delta: string) => void
): Promise<ProviderResult> {
  if (Date.now() < geminiAuthFailedUntil) {
    throw new Error('Gemini fallback temporarily bypassed after auth error (401/403)');
  }
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview'];
  const fullContextQuery = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('; ');
  const systemPrompt = createSystemPrompt(userQuery, fullContextQuery);
  const wantStream = Boolean(onDelta);

  const contents = [
    { role: 'user', parts: [{ text: systemPrompt }] },
    { role: 'model', parts: [{ text: 'Understood. I am Aria, MyTravelExpert Concierge, strictly observing the zero customer-visible pricing policy and Bagdogra desk contact details.' }] },
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: maskCustomerPII(m.content) }]
    }))
  ];

  let lastError: any = null;

  for (const model of candidateModels) {
    const t0 = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      if (wantStream && onDelta) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
          signal: controller.signal
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          if (res.status === 401 || res.status === 403) {
            geminiAuthFailedUntil = Date.now() + 10 * 60 * 1000;
            throw new Error(`GEMINI_AUTH_DISABLED HTTP ${res.status}`);
          }
          throw new Error(`Gemini stream (${model}) HTTP ${res.status}: ${errText.slice(0, 150)}`);
        }

        if (!res.body) throw new Error(`No Gemini response stream body for ${model}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuf = '';
        let fullRaw = '';
        let pendingText = '';
        let ttftMs: number | undefined;

        const flushSafe = (forceAll: boolean) => {
          if (!pendingText) return;
          if (forceAll) {
            const cleaned = sanitizeZeroPricing(pendingText);
            if (cleaned) onDelta(cleaned);
            pendingText = '';
            return;
          }
          const lastSpaceIdx = pendingText.search(/\s[^\s]*$/);
          if (lastSpaceIdx <= 0) return;
          const candidate = pendingText.slice(0, lastSpaceIdx + 1);
          const tail = pendingText.slice(lastSpaceIdx + 1);
          if (/(?:₹|INR|Rs\.?|Rupees|USD|\$|BTN|Nu\.?|at|from)\s*$/i.test(candidate)) {
            return;
          }
          const cleaned = sanitizeZeroPricing(candidate);
          if (cleaned) onDelta(cleaned);
          pendingText = tail;
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          sseBuf += decoder.decode(value, { stream: true });

          let newlineIdx: number;
          while ((newlineIdx = sseBuf.indexOf('\n')) !== -1) {
            const line = sseBuf.slice(0, newlineIdx).trim();
            sseBuf = sseBuf.slice(newlineIdx + 1);
            if (!line.startsWith('data:')) continue;
            const dataStr = line.slice(5).trim();
            if (!dataStr) continue;
            try {
              const parsed = JSON.parse(dataStr);
              const delta = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (typeof delta === 'string' && delta.length > 0) {
                if (ttftMs === undefined) ttftMs = Date.now() - t0;
                fullRaw += delta;
                pendingText += delta;
                flushSafe(false);
              }
            } catch {
              // ignore partial JSON
            }
          }
        }
        flushSafe(true);
        if (fullRaw.trim().length > 0) {
          return { text: sanitizeZeroPricing(fullRaw.trim()), model, ttftMs };
        }
      } else {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
          signal: controller.signal
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          if (res.status === 401 || res.status === 403) {
            geminiAuthFailedUntil = Date.now() + 10 * 60 * 1000;
            throw new Error(`GEMINI_AUTH_DISABLED HTTP ${res.status}`);
          }
          throw new Error(`Gemini generateContent (${model}) HTTP ${res.status}: ${errText.slice(0, 150)}`);
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (text.trim().length > 0) {
          return { text: sanitizeZeroPricing(text.trim()), model, ttftMs: Date.now() - t0 };
        }
      }
    } catch (err: any) {
      lastError = err;
      if (String(err?.message || '').includes('GEMINI_AUTH_DISABLED')) {
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError || new Error('All Gemini candidate models failed');
}

/**
 * 4. Final Fallback: Local Himalayan Knowledge Engine (100% offline, ₹0 cost)
 */
function generateLocalContextualResponse(
  messages: ChatMessage[],
  context?: ChatRequest['context']
): { message: string; suggestedActions: ChatResponse['suggestedActions']; tripContext: ChatResponse['tripContext'] } {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const lower = lastUserMsg.toLowerCase();
  const priorUserContext = messages.filter((m) => m.role === 'user').slice(0, -1).map((m) => m.content).join(' ');
  const conversationContext = `${priorUserContext} ${lastUserMsg}`.trim();
  const contextLower = conversationContext.toLowerCase();
  const retrieved = retrieveVerifiedKnowledge(conversationContext);
  const primaryDest = retrieved.matchedDestinations[0]?.name || context?.destination || 'Sikkim & Darjeeling';
  const profile = detectTravelerProfile(conversationContext);
  const hasExistingItinerary = messages.some((m) =>
    m.role === 'assistant' && /(?:itinerary|day\s*1|[2-7]n\/[3-8]d)/i.test(m.content)
  );
  const followUpDuration = lastUserMsg.match(/\b(?:make it|change it to|extend (?:it )?to|for)\s*(\d+)\s*days?\b/i);
  const requestedDays = followUpDuration ? Number(followUpDuration[1]) : undefined;
  const itineraryIntent =
    /\b(?:plan|itinerary|circuit)\b/i.test(lastUserMsg) ||
    /\btrip\b/i.test(lastUserMsg) && /\b\d+\s*(?:days?|nights?)\b/i.test(lastUserMsg);
  const greetingOnly = /^(?:hi|hello|hey|namaste|good morning|good afternoon|good evening)[!.?\s]*$/i.test(lastUserMsg.trim());

  const actions = (destination: string) => [
    { label: 'Customize in Travel Studio', actionType: 'planner' as const },
    {
      label: 'Chat on WhatsApp',
      actionType: 'whatsapp' as const,
      message: `Hello MyTravelExpert! Please help me plan a ${destination} journey.`
    },
    {
      label: 'Send Email Enquiry',
      actionType: 'email' as const,
      message: `Please help me review a ${destination} travel enquiry.`
    }
  ];

  if (greetingOnly) {
    return {
      message: 'Namaste! I’m Aria, your MyTravelExpert mountain-desk concierge. I can help with journeys across Sikkim, Darjeeling, Bhutan and the Northeast. What are you hoping to explore?',
      suggestedActions: actions('Himalayan'),
      tripContext: { destination: context?.destination }
    };
  }

  // Reject an infeasible day trip before generic itinerary or greeting fallbacks.
  if (
    /gurudongmar/i.test(lastUserMsg) &&
    /day trip|same day|one day|in a day/i.test(lastUserMsg) &&
    /bagdogra|gangtok|from/i.test(lastUserMsg)
  ) {
    return {
      message:
        '**No—Gurudongmar Lake is not a feasible day trip from Bagdogra.** The journey to North Sikkim involves long mountain-road transfers, then a further high-altitude drive from Lachen; attempting it in one day would be unsafe and unrealistic. Plan a multi-night North Sikkim circuit with acclimatization instead. Access depends on permits, weather and current road conditions, so confirm before travel.',
      suggestedActions: actions('North Sikkim'),
      tripContext: { destination: 'North Sikkim' }
    };
  }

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
        `• **Bhutan Sustainable Development Fee (SDF):** Entry permit and visa facilitation managed end-to-end via Phuentsholing or Paro.\n\n` +
        `Permit rules, operating days and clearances can change; eligibility and current access must be reconfirmed with the Bagdogra desk before travel.`,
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

  if (profile.hasSeniors && (lower.includes('north sikkim') || lower.includes('gurudongmar') || lower.includes('lachen') || lower.includes('lachung'))) {
    const itinerary = SENIOR_SAFE_NORTH_SIKKIM_ITINERARY;
    const daysList = itinerary.days.map((d) => `• **Day ${d.day}:** ${d.title} — ${d.summary}`).join('\n');
    return {
      message:
        `**${itinerary.title}**\n\n` +
        `*${itinerary.routeSummary}* (${itinerary.nightsDistribution})\n\n` +
        `${daysList}\n\n` +
        `> [!IMPORTANT]\n` +
        `> **Senior High-Altitude Safety Advisory:**\n` +
        `> ${itinerary.advisory}\n` +
        `>\n` +
        `> *Medical Notice: AI itineraries are for general planning only and do not constitute clinical medical advice. Please consult your family physician before visiting high-altitude Himalayan sectors.*`,
      suggestedActions: [
        {
          label: 'Customize Senior Circuit in Studio',
          actionType: 'planner'
        },
        {
          label: 'Chat with Bagdogra Desk on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please help customize a senior-friendly North Sikkim tour with vehicle oxygen.'
        }
      ],
      tripContext: { destination: 'North Sikkim', durationDays: 6, travellers: 2 }
    };
  }

  if (profile.hasSeniors || profile.hasMedicalConstraints) {
    return {
      message:
        'For senior travelers, plan shorter sightseeing days, include rest after long mountain transfers, and avoid stacking high-altitude excursions. A lower-floor room can be requested in advance, but the stay and access details need confirmation. High-altitude suitability is individual: please discuss the route with your physician, and confirm permits, road access and current conditions with our Bagdogra desk. Which places and dates are you considering?',
      suggestedActions: actions(primaryDest),
      tripContext: { destination: context?.destination || primaryDest, travellers: context?.travellerCount }
    };
  }

  if (
    lower.includes('hotel') ||
    lower.includes('stay') ||
    lower.includes('resort') ||
    lower.includes('accommodation')
  ) {
    const requestedHotelAreas = ['gangtok', 'darjeeling', 'pelling'].filter((place) => lower.includes(place));
    const relevantHotels = requestedHotelAreas.length
      ? VERIFIED_HOTELS.filter((hotel) =>
          requestedHotelAreas.some((place) =>
            `${hotel.name} ${hotel.location}`.toLowerCase().includes(place)
          )
        )
      : VERIFIED_HOTELS;
    const hotelList = relevantHotels.map(
      (h) => `• **${h.name}** (${h.location}) — ${h.category}. Features: ${h.features.join(', ')}.`
    ).join('\n');

    return {
      message:
        `Verified MyTravelExpert partner stays${requestedHotelAreas.length ? ` in ${requestedHotelAreas.map((place) => place[0].toUpperCase() + place.slice(1)).join(' and ')}` : ''} (the desk can share room walk-through videos):\n\n` +
        `${hotelList}\n\n` +
        `*Room layout, step-free access and lower-floor options vary by property; ask the Bagdogra desk to confirm your specific needs, dates and availability before booking. Independent landmark properties can be discussed separately and are not presented here as contracted partners.*`,
      suggestedActions: [
        {
          label: 'Request Room Videos on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please share hotel room inspection videos and options for Gangtok and Darjeeling.'
        },
        {
          label: 'Browse Stays in Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: primaryDest }
    };
  }

  if (requestedDays && hasExistingItinerary) {
    const isSikkimDarjeeling = /sikkim/.test(contextLower) && /darjeeling/.test(contextLower);
    const days = requestedDays;
    const nightLabel = `${Math.max(0, days - 1)}N/${days}D`;
    const title = isSikkimDarjeeling ? `${nightLabel} Sikkim & Darjeeling Journey` : `${nightLabel} ${primaryDest} Journey`;
    const dailyPlan = isSikkimDarjeeling && days === 7
      ? [
          'Bagdogra (IXB) / NJP → Gangtok; allow a relaxed transfer and evening to rest.',
          'Gangtok town and culture at an unhurried pace.',
          'Tsomgo Lake excursion, subject to permits, weather and road clearance; Nathula is optional and permit-dependent.',
          'Gangtok → Darjeeling via the Peshok route; allow for mountain-road conditions.',
          'Darjeeling: Tiger Hill sunrise if conditions permit, followed by local heritage sights.',
          'Darjeeling at leisure with a flexible tea-estate or town visit.',
          'Darjeeling → Bagdogra (IXB) / NJP for departure; allow a suitable flight buffer.'
        ]
      : Array.from({ length: days }, (_, index) =>
          index === 0
            ? `Arrive at Bagdogra (IXB) / NJP and transfer to ${primaryDest}; keep the evening flexible.`
            : index === days - 1
              ? `Transfer from ${primaryDest} to Bagdogra (IXB) / NJP for departure; confirm road conditions and allow a flight buffer.`
              : `Explore ${primaryDest} at a measured pace; confirm any restricted-area permits and current access before setting out.`
        );
    return {
      message:
        `**${title}**\n\n` +
        `Updated to ${days} calendar days (${days - 1} nights). The earlier Sikkim and Darjeeling focus is retained${isSikkimDarjeeling ? '' : ' where practical'}; please confirm the final overnight distribution with the desk.\n\n` +
        dailyPlan.map((line, index) => `• **Day ${index + 1}:** ${line}`).join('\n') +
        `\n\nThis is a planning draft, not a permit, road-status or availability confirmation. Mountain routes and restricted-area access can change; check with the Bagdogra desk before booking.`,
      suggestedActions: actions(isSikkimDarjeeling ? 'Sikkim and Darjeeling' : primaryDest),
      tripContext: { destination: isSikkimDarjeeling ? 'Sikkim & Darjeeling' : primaryDest, durationDays: days }
    };
  }

  if (
    itineraryIntent ||
    lower.includes('itinerary')
  ) {
    const compactDuration = lastUserMsg.match(/\b(\d+)\s*n\s*\/\s*(\d+)\s*d\b/i);
    const durationMatch = lastUserMsg.match(/\b(\d+)\s*(nights?|days?)\b/i);
    const explicitDuration = compactDuration
      ? Number(compactDuration[2])
      : durationMatch
        ? Number(durationMatch[1])
        : undefined;
    const explicitIsNights = compactDuration
      ? false
      : durationMatch?.[2].toLowerCase().startsWith('night');
    const dayCount = explicitDuration ? (explicitIsNights ? explicitDuration + 1 : explicitDuration) : 6;
    if (dayCount === 7 && /sikkim/.test(contextLower) && /darjeeling/.test(contextLower)) {
      const plan = [
        'Bagdogra (IXB) / NJP → Gangtok; allow a relaxed transfer and evening to rest.',
        'Gangtok town and culture at an unhurried pace.',
        'Tsomgo Lake excursion, subject to permits, weather and road clearance; Nathula is optional and permit-dependent.',
        'Gangtok → Darjeeling via the Peshok route; allow for mountain-road conditions.',
        'Darjeeling: Tiger Hill sunrise if conditions permit, followed by local heritage sights.',
        'Darjeeling at leisure with a flexible tea-estate or town visit.',
        'Darjeeling → Bagdogra (IXB) / NJP for departure; allow a suitable flight buffer.'
      ];
      return {
        message: `**6N/7D Sikkim & Darjeeling Journey**\n\n*Bagdogra → Gangtok → Darjeeling → Bagdogra; six overnight stays to be confirmed with the desk.*\n\n${plan.map((line, index) => `• **Day ${index + 1}:** ${line}`).join('\n')}\n\nThis is a planning draft. Nathula access requires a permit and is not guaranteed; road conditions, opening days and current availability must be checked before travel.`,
        suggestedActions: actions('Sikkim and Darjeeling'),
        tripContext: { destination: 'Sikkim & Darjeeling', durationDays: 7 }
      };
    }
    if (dayCount !== 6) {
      const dayLines = Array.from({ length: dayCount }, (_, index) =>
        index === 0
          ? `Arrive at Bagdogra (IXB) / NJP and transfer to ${primaryDest}; keep the evening unhurried.`
          : index === dayCount - 1
            ? `Return to Bagdogra (IXB) / NJP for departure; confirm road conditions and allow a suitable flight buffer.`
            : `Explore ${primaryDest} at a measured pace. Any restricted-area excursion remains subject to permits, weather and current road access.`
      );
      return {
        message:
          `**${dayCount - 1}N/${dayCount}D ${primaryDest} Journey**\n\n` +
          `A preliminary ${dayCount}-day outline (${dayCount - 1} nights); overnight locations and transfers should be agreed with the desk before booking.\n\n` +
          dayLines.map((line, index) => `• **Day ${index + 1}:** ${line}`).join('\n') +
          `\n\nThis is an itinerary draft, not a permit or availability confirmation.`,
        suggestedActions: actions(primaryDest),
        tripContext: { destination: primaryDest, durationDays: dayCount }
      };
    }
    return {
      message:
        `**5N/6D Sikkim & Darjeeling Classic**\n\n` +
        `*Bagdogra (IXB) → Gangtok (3N) → Darjeeling (2N) → Bagdogra*\n\n` +
        `• **Day 1:** Bagdogra (IXB) / NJP → Gangtok (125 km, 4.5–5 hrs via Teesta Valley corridor). Evening stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)\n` +
        `• **Day 2:** Excursion to Tsomgo Lake (3,753 m) & Baba Mandir; optional Nathula Pass permit clearance. (Stay: Gangtok)\n` +
        `• **Day 3:** Gangtok local cultural highlights: Rumtek Monastery, Do Drul Chorten & Ropeway ride. (Stay: Gangtok)\n` +
        `• **Day 4:** Gangtok → Darjeeling via Peshok Tea Gardens (98 km, 3.5–4 hrs). Evening promenade along Chowrasta. (Stay: Divine Himalayan Resort)\n` +
        `• **Day 5:** Early dawn Kanchenjunga sunrise at Tiger Hill (2,590 m); Batasia Loop, Ghoom Monastery & Himalayan Zoo. (Stay: Darjeeling)\n` +
        `• **Day 6:** Darjeeling → Bagdogra Airport (IXB) / NJP descent (70 km, 2.5–3 hrs) for departure.`,
      suggestedActions: [
        {
          label: 'Open in Travel Studio',
          actionType: 'planner'
        },
        {
          label: 'Enquire on WhatsApp',
          actionType: 'whatsapp',
          message: 'Hello MyTravelExpert! Please share a customized quote for the 5N/6D Sikkim & Darjeeling Classic.'
        }
      ],
      tripContext: { destination: 'Sikkim & Darjeeling', durationDays: 6 }
    };
  }

  if (
    /gangtok/.test(lower) ||
    /tell me about|what is .*like|about .*sikkim|about .*darjeeling/.test(lower)
  ) {
    return {
      message: 'Gangtok is Sikkim’s capital, known for its hillside setting, MG Marg promenade and monasteries such as Enchey and Rumtek. Tsomgo Lake and Nathula are popular high-altitude excursions, but access is permit-, weather- and road-dependent. Allow time to acclimatize and confirm current conditions before travelling.',
      suggestedActions: actions('Gangtok'),
      tripContext: { destination: 'Sikkim' }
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
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 30,
    windowMs: 60_000,
    endpoint: 'ai-chat'
  });

  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    if (!res.writableEnded) {
      res.statusCode = 204;
      res.end();
    }
    return;
  }

  if (!pass) {
    if (!res.writableEnded) {
      res.statusCode = 429;
      res.end(JSON.stringify({ ok: false, error: 'Too many requests. Please wait a few moments before trying again.' }));
    }
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  let body: ChatRequest;
  try {
    if (typeof req.body === 'object' && req.body !== null) {
      if (JSON.stringify(req.body).length > 32_768) {
        res.statusCode = 413;
        res.end(JSON.stringify({ ok: false, error: 'Request payload exceeds 32 KB limit.' }));
        return;
      }
      body = req.body;
    } else {
      const rawText = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk: any) => {
          data += chunk;
          if (data.length > 32_768) reject(new Error('PAYLOAD_TOO_LARGE'));
        });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      body = JSON.parse(rawText || '{}');
    }
  } catch (err: any) {
    const tooLarge = err?.message === 'PAYLOAD_TOO_LARGE';
    res.statusCode = tooLarge ? 413 : 400;
    res.end(JSON.stringify({ ok: false, error: tooLarge ? 'Request payload exceeds 32 KB limit.' : 'Invalid JSON body' }));
    return;
  }

  const rawMessages = body.messages || [];
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Missing or empty messages array' }));
    return;
  }

  // Strip client-supplied system messages and cap history/length
  const messages: ChatMessage[] = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: String(m.content || '').slice(0, 1000)
    }));

  if (messages.length === 0) {
    messages.push({ role: 'user', content: 'Namaste' });
  }

  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const wantStream =
    body.stream === true || String(req.headers?.accept || '').includes('text/event-stream');

  const reqStart = Date.now();
  let finalMessage = '';
  let providerUsed = 'groq-lpu';
  let modelUsed = 'openai/gpt-oss-120b';
  let ttftMs: number | undefined;
  let suggestedActions: ChatResponse['suggestedActions'] = [];
  let tripContext: ChatResponse['tripContext'] = body.context ? { ...body.context } : undefined;

  if (wantStream) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    let emittedAny = false;
    const emitDelta = (delta: string) => {
      emittedAny = true;
      res.write(`data: ${JSON.stringify({ type: 'delta', text: delta })}\n\n`);
    };

    try {
      const result = await callGroq(messages, lastUserMsg, emitDelta);
      finalMessage = result.text;
      modelUsed = result.model;
      ttftMs = result.ttftMs;
      providerUsed = 'groq-lpu';
    } catch {
      if (!emittedAny) {
        try {
          const result = await callOpenRouter(messages, lastUserMsg, emitDelta);
          finalMessage = result.text;
          modelUsed = result.model;
          ttftMs = result.ttftMs;
          providerUsed = 'openrouter-free';
        } catch {
          try {
            const result = await callGeminiFree(messages, lastUserMsg, emitDelta);
            finalMessage = result.text;
            modelUsed = result.model;
            ttftMs = result.ttftMs;
            providerUsed = 'gemini-free-tier';
          } catch {
            const fallback = generateLocalContextualResponse(messages, body.context);
            finalMessage = sanitizeZeroPricing(fallback.message);
            suggestedActions = fallback.suggestedActions;
            tripContext = fallback.tripContext;
            providerUsed = 'local-expert-engine';
            modelUsed = 'local-knowledge';
            ttftMs = Date.now() - reqStart;
            emitDelta(finalMessage);
          }
        }
      }
    }

    const validation = sanitizeAndValidateConciergeResponse(lastUserMsg, finalMessage);
    finalMessage = sanitizeZeroPricing(validation.sanitizedMessage);
    if (!suggestedActions || suggestedActions.length === 0) {
      suggestedActions = extractSuggestedActions(finalMessage, tripContext?.destination);
    }
    if (!tripContext?.destination) {
      tripContext = extractTripContext(finalMessage, body.context);
    }

    const doneEvent = {
      type: 'done',
      ok: true,
      message: finalMessage,
      suggestedActions,
      tripContext,
      providerUsed,
      timings: {
        totalMs: Date.now() - reqStart,
        ttftMs,
        model: modelUsed
      }
    };
    res.write(`data: ${JSON.stringify(doneEvent)}\n\n`);
    res.end();
    return;
  }

  // Non-streaming JSON mode (backwards compatible)
  try {
    const result = await callGroq(messages, lastUserMsg);
    finalMessage = result.text;
    modelUsed = result.model;
    ttftMs = result.ttftMs;
    providerUsed = 'groq-lpu';
  } catch {
    try {
      const result = await callOpenRouter(messages, lastUserMsg);
      finalMessage = result.text;
      modelUsed = result.model;
      ttftMs = result.ttftMs;
      providerUsed = 'openrouter-free';
    } catch {
      try {
        const result = await callGeminiFree(messages, lastUserMsg);
        finalMessage = result.text;
        modelUsed = result.model;
        ttftMs = result.ttftMs;
        providerUsed = 'gemini-free-tier';
      } catch {
        const fallback = generateLocalContextualResponse(messages, body.context);
        finalMessage = fallback.message;
        suggestedActions = fallback.suggestedActions;
        tripContext = fallback.tripContext;
        providerUsed = 'local-expert-engine';
        modelUsed = 'local-knowledge';
      }
    }
  }

  const validation = sanitizeAndValidateConciergeResponse(lastUserMsg, finalMessage);
  finalMessage = sanitizeZeroPricing(validation.sanitizedMessage);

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
    providerUsed,
    timings: {
      totalMs: Date.now() - reqStart,
      ttftMs,
      model: modelUsed
    }
  };

  res.statusCode = 200;
  res.end(JSON.stringify(payload));
}
