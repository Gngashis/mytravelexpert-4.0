/**
 * MyTravelExpert AI Gateway
 * Route: /api/ai-gateway
 *
 * Provides intelligent, structured day-by-day itinerary generation,
 * realistic travel route synthesis, and contextual adjustments.
 * Compatible with Edge/Serverless runtimes and Vite middleware.
 */

export const config = {
  runtime: 'edge'
};

export interface DayItinerary {
  dayNumber: number;
  title: string;
  destination: string;
  activities: string[];
  hotel: string;
  transport: string;
  verifiedNotes: string;
  aiSuggestions: string[];
}

export interface GeneratedItinerary {
  title: string;
  destination: string;
  durationDays: number;
  travellers: number;
  seasonContext: string;
  routeOverview: string;
  days: DayItinerary[];
}

export interface GatewayRequest {
  generateItinerary?: boolean;
  regenerateDay?: boolean;
  dayIndex?: number;
  itineraryRequest?: {
    destination?: string;
    durationDays?: number;
    travellers?: number;
    interests?: string[];
    travelMonth?: string;
    hotelCategory?: string;
    vehiclePreference?: string;
    existingDays?: DayItinerary[];
  };
  userInput?: string;
  conversationContext?: any;
  partialItinerary?: any;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

function sanitizeZeroPrice(text: string): string {
  if (!text) return '';
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:Rs\.?|Rupees)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\$\s*[\d,]+/g, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size');
}

/**
 * Verified Real-World Blueprints for Eastern Himalayan Circuits
 */
function buildExpertCircuit(
  destination: string,
  daysCount: number,
  travellers: number
): GeneratedItinerary {
  const destLower = (destination || 'Sikkim & Darjeeling').toLowerCase();
  const safeDays = Math.max(2, Math.min(10, daysCount || 5));
  const safeTravellers = Math.max(1, travellers || 2);
  const vehicle = safeTravellers > 4 ? 'Dedicated Innova Crysta / Tempo Traveller' : 'Private Mountain SUV (Scorpio / Innova)';

  if (destLower.includes('bhutan')) {
    return {
      title: `${safeDays}-Day Kingdom of Bhutan Heritage & Cultural Journey`,
      destination: 'Bhutan (Thimphu, Punakha & Paro)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Ideal in Spring (Mar–May) and Autumn (Sep–Nov) for clear Himalayan visibility.',
      routeOverview: 'Bagdogra / Hasimara → Phuentsholing border gateway → Thimphu → Dochula Pass → Punakha Valley → Paro & Tiger’s Nest Taktsang.',
      days: Array.from({ length: safeDays }).map((_, i) => {
        const dayNum = i + 1;
        if (dayNum === 1) {
          return {
            dayNumber: 1,
            title: 'Arrival & Scenic Mountain Drive to Thimphu',
            destination: 'Phuentsholing / Paro to Thimphu (2,334 m)',
            activities: [
              'Clear Bhutan immigration and biometric registration at the gateway terminal',
              'Scenic winding ascent along the Wangchu River gorge to Thimphu capital',
              'Evening walk around the National Memorial Chorten and Clock Tower Square'
            ],
            hotel: 'Verified Partner 3-Star / Heritage Stay in Thimphu',
            transport: vehicle,
            verifiedNotes: 'SDF (Sustainable Development Fee) permits verified prior to arrival. Acclimatize at 2,330 m.',
            aiSuggestions: [
              'Dress conservatively with full sleeves when visiting religious courtyards.',
              'Sample national dish Ema Datshi (chili cheese) at a local traditional restaurant.'
            ]
          };
        }
        if (dayNum === safeDays) {
          return {
            dayNumber: dayNum,
            title: 'Departure & Gateway Transit',
            destination: 'Paro to Bagdogra Airport (IXB) / Phuentsholing',
            activities: [
              'Morning breakfast overlooking Paro Valley and Rinpung Dzong',
              'Descent through the scenic Himalayan foothills to border exit',
              'Assisted transfer to Bagdogra Airport (IXB) or Hasimara Railway Station'
            ],
            hotel: 'Return Transit / End of Service',
            transport: vehicle,
            verifiedNotes: 'Ensure 5-6 hours transit buffer between Paro/Phuentsholing and Bagdogra flight departures.',
            aiSuggestions: [
              'Keep Bhutanese currency receipts and pass clearances handy at the border gate.'
            ]
          };
        }
        return {
          dayNumber: dayNum,
          title: dayNum === 2 ? 'Thimphu Valley Highlights & Great Buddha Dordenma' : 'Taktsang Monastery (Tiger’s Nest) Sacred Ascent',
          destination: dayNum === 2 ? 'Thimphu Valley (2,334 m)' : 'Paro Sacred Valley (2,200 m)',
          activities: dayNum === 2 ? [
            'Visit the 51-meter bronze statue of Buddha Dordenma at Kuensel Phodrang',
            'Explore Tashichho Dzong, throne room of the King and seat of government',
            'Authentic handmade paper factory and Centenary Farmers Market'
          ] : [
            'Early morning pilgrimage trek (4–5 hrs return) to cliff-hanging Tiger’s Nest (3,120 m)',
            'Cafeteria viewpoint stop with butter tea and Kanchenjunga ridge vistas',
            'Visit 7th-century Kyichu Lhakhang, one of Bhutan’s oldest Buddhist shrines'
          ],
          hotel: dayNum === 2 ? 'Verified Partner Stay in Thimphu' : 'Heritage Riverside Resort in Paro',
          transport: vehicle,
          verifiedNotes: 'Tiger’s Nest ascent requires moderate fitness; walking poles and horse ride options available up to cafeteria.',
          aiSuggestions: [
            'Start early at 7:00 AM for Tiger’s Nest to avoid afternoon heat and mountain winds.'
          ]
        };
      })
    };
  }

  // Default: Sikkim & Darjeeling
  return {
    title: `${safeDays}-Day Grand Sikkim & Darjeeling Himalayan Panorama`,
    destination: 'Sikkim & Darjeeling',
    durationDays: safeDays,
    travellers: safeTravellers,
    seasonContext: 'Best from Oct–Dec for Kanchenjunga vistas, and Mar–May for rhododendron blooms.',
    routeOverview: 'Bagdogra (IXB) / NJP → Teesta Valley Gorge → Gangtok (1,650 m) → High-Altitude Tsomgo & Nathula (4,310 m) → Peshok Tea Corridor → Darjeeling (2,042 m) → Tiger Hill Sunrise → Return.',
    days: Array.from({ length: safeDays }).map((_, i) => {
      const dayNum = i + 1;
      if (dayNum === 1) {
        return {
          dayNumber: 1,
          title: 'Arrival at Bagdogra (IXB) & Scenic Teesta Ascent to Gangtok',
          destination: 'Bagdogra (IXB) / NJP to Gangtok (1,650 m)',
          activities: [
            'Warm reception at Bagdogra Airport arrivals by verified chauffeur with nameplate',
            'Spectacular drive along the turquoise Teesta River and Sevoke Coronation Bridge',
            'Inner Line Permit endorsement at Rangpo checkpoint with assisted paperwork',
            'Evening stroll and warm café hopping on vehicle-free MG Marg promenade'
          ],
          hotel: 'Verified Partner 3-Star / Boutique Hotel in Gangtok (MAP Plan)',
          transport: vehicle,
          verifiedNotes: 'Travel duration is approx. 4.5 to 5 hours (125 km). Check-in and relax to acclimatize.',
          aiSuggestions: [
            'Try warm Sikkimese momos and Thukpa at The Square or Baker’s Café on MG Marg.',
            'Keep original Voter ID/Passport easily accessible for Rangpo checkpoint verification.'
          ]
        };
      }
      if (dayNum === 2) {
        return {
          dayNumber: 2,
          title: 'High-Altitude Tsomgo Glacial Lake & Baba Harbhajan Mandir',
          destination: 'Tsomgo Lake (3,780 m) & Baba Mandir Corridor',
          activities: [
            'Ascent through Kyongnosla Alpine Sanctuary to sacred oval Tsomgo Lake',
            'Yak safari along the snow-dusted shoreline and prayer flag ridge',
            'Visit legendary Baba Harbhajan Singh Memorial shrine (3,960 m)',
            'Optional Nathula Pass Indo-China Border (4,310 m) subject to permit approval'
          ],
          hotel: 'Verified Partner Hotel in Gangtok',
          transport: vehicle,
          verifiedNotes: 'Nathula Pass is closed on Mondays and Tuesdays. Permit requires 2 passport photos and Voter ID.',
          aiSuggestions: [
            'Carry heavy woolens and thermals; wind-chill at 4,000 m drops significantly.',
            'Sip warm ginger tea and avoid strenuous running to prevent altitude shortness of breath.'
          ]
        };
      }
      if (dayNum === 3) {
        return {
          dayNumber: 3,
          title: 'Gangtok Cultural Monasteries & Scenic Transit to Darjeeling',
          destination: 'Gangtok to Darjeeling (2,042 m) via Peshok',
          activities: [
            'Morning visit to Rumtek Monastery or Namgyal Institute of Tibetology',
            'Drive past Peshok Tea Garden tea bushes and Lovers Meet Viewpoint (Teesta-Rangeet confluence)',
            'Scenic ascent into Darjeeling colonial ridge and check-in with Kanchenjunga view',
            'Evening stroll around Mall Road (Chowrasta) and historic Glenary’s bakery'
          ],
          hotel: 'Heritage / Mountain View Partner Stay in Darjeeling',
          transport: vehicle,
          verifiedNotes: 'Transit time 3.5 to 4 hours (98 km). Smooth road via Peshok tea estate corridor.',
          aiSuggestions: [
            'Book a heritage veranda table at Glenary’s for fresh apple strudel and Darjeeling first flush.'
          ]
        };
      }
      if (dayNum === 4) {
        return {
          dayNumber: 4,
          title: 'Early Morning Tiger Hill Sunrise & Darjeeling 7-Points Heritage',
          destination: 'Darjeeling (Tiger Hill 2,590 m, Batasia Loop, Toy Train)',
          activities: [
            'Early 4:00 AM drive to Tiger Hill for majestic sunrise illuminating Mount Kanchenjunga',
            'Stop at Batasia Loop spiral rail garden and Gorkha War Memorial',
            'Visit 1875 Ghoom Monastery housing the 15-foot Maitreya Buddha',
            'Afternoon UNESCO World Heritage Darjeeling Himalayan Railway Steam Joyride',
            'Himalayan Mountaineering Institute (HMI), Padmaja Naidu Himalayan Zoo (Red Panda), and Happy Valley Tea Estate walk'
          ],
          hotel: 'Heritage / Mountain View Partner Stay in Darjeeling',
          transport: vehicle,
          verifiedNotes: 'Tiger Hill vehicle tokens are pre-coordinated by our transport desk the previous evening.',
          aiSuggestions: [
            'Visit Das Studio on Mall Road for vintage black-and-white Himalayan mountaineering prints.'
          ]
        };
      }
      return {
        dayNumber: dayNum,
        title: 'Mirik Pine Lake & Pashupati Nepal Border to Bagdogra Drop',
        destination: 'Darjeeling to Mirik (1,495 m) & Bagdogra (IXB)',
        activities: [
          'Scenic drive via Pashupati Nagar on the Indo-Nepal international border',
          'Boating and pine-fringed lakeside walk across Sumendu Lake (Mirik Lake)',
          'Descent through Dudhia tea gardens and Balason riverbed to the plains',
          'Drop at Bagdogra Airport (IXB) or New Jalpaiguri (NJP) for onward journey'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Ensure departure from Darjeeling by 8:00 AM for afternoon flights from Bagdogra (3.5 hr drive).',
        aiSuggestions: [
          'Purchase fresh orthodox Darjeeling Muscatel tea packets from authorized tea board counters.'
        ]
      };
    })
  };
}

/**
 * Call Groq (Primary) or OpenRouter (Secondary) for Dynamic LLM Itinerary Generation
 */
async function generateDynamicItinerary(req: GatewayRequest): Promise<GeneratedItinerary | null> {
  const dest = req.itineraryRequest?.destination || 'Sikkim & Darjeeling';
  const days = req.itineraryRequest?.durationDays || 5;
  const travellers = req.itineraryRequest?.travellers || 2;
  const interests = req.itineraryRequest?.interests?.join(', ') || 'Scenic viewpoints, culture, monasteries, tea estates';

  const prompt = `You are a Senior Himalayan Route Planner for MyTravelExpert at Bagdogra Airport (IXB).
Generate a realistic, detailed, geographically sequenced ${days}-day travel itinerary for "${dest}" for ${travellers} travellers in valid JSON format.
Interests: ${interests}.

STRICT RULES:
1. Output MUST be strictly valid JSON matching this schema:
{
  "title": "string",
  "destination": "string",
  "durationDays": ${days},
  "travellers": ${travellers},
  "seasonContext": "string",
  "routeOverview": "string",
  "days": [
    {
      "dayNumber": 1,
      "title": "string",
      "destination": "string",
      "activities": ["string", "string", "string"],
      "hotel": "string",
      "transport": "string",
      "verifiedNotes": "string",
      "aiSuggestions": ["string"]
    }
  ]
}
2. ZERO PRICES: NEVER include INR, ₹, USD, or numerical pricing anywhere in the output.
3. Realistic travel times only (Bagdogra to Gangtok: 4.5h, Gangtok to Darjeeling: 3.5h, Gangtok to Lachung: 6h).
4. Do not output anything except the JSON object.`;

  // 1. Primary Engine: Groq API (qwen/qwen3.8-27b)
  const groqApiKey = process.env.GROQ_API_KEY;
  if (groqApiKey) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          messages: [
            {
              role: 'system',
              content:
                'You are a Senior Himalayan Route Planner for MyTravelExpert at Bagdogra Airport (IXB). Respond in valid JSON format adhering to the schema. Strict zero pricing: never quote prices.'
            },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3,
          max_tokens: 2000
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content || '';
        const parsed = JSON.parse(content);
        const candidateDays = parsed?.days || parsed?.itinerary?.days || parsed?.itinerary;
        if (Array.isArray(candidateDays) && candidateDays.length > 0) {
          return {
            title: parsed.title || parsed.itineraryTitle || `${days}-Day Bespoke ${dest} Circuit`,
            destination: parsed.destination || dest,
            durationDays: days,
            travellers,
            seasonContext: parsed.seasonContext || 'Ideal for Eastern Himalayan travel with verified road permits.',
            routeOverview: parsed.routeOverview || `${dest} sequenced via Bagdogra (IXB) hub.`,
            days: candidateDays.map((d: any, idx: number) => ({
              dayNumber: d.dayNumber || idx + 1,
              title: sanitizeZeroPrice(d.title || `Day ${idx + 1}`),
              destination: sanitizeZeroPrice(d.destination || dest),
              activities: (Array.isArray(d.activities) ? d.activities : ['Scenic mountain touring']).map(sanitizeZeroPrice),
              hotel: sanitizeZeroPrice(d.hotel || 'Verified partner mountain stay (MAP Plan)'),
              transport: sanitizeZeroPrice(d.transport || (travellers > 4 ? 'Dedicated Innova Crysta' : 'Dedicated Private SUV')),
              verifiedNotes: sanitizeZeroPrice(d.verifiedNotes || 'All permits pre-verified by Bagdogra operations desk.'),
              aiSuggestions: (Array.isArray(d.aiSuggestions) ? d.aiSuggestions : ['Carry camera and light woolens.']).map(sanitizeZeroPrice)
            }))
          };
        }
      }
    } catch {
      // Fall through to OpenRouter
    }
  }

  // 2. Secondary Engine: OpenRouter Free Models (:free)
  const openRouterApiKey = process.env.OPENROUTER_API_KEY;
  if (openRouterApiKey) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openRouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mytravelexpert.me',
          'X-Title': 'MyTravelExpert Itinerary Builder',
          'User-Agent': 'MyTravelExpert-Concierge/1.0'
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-3.5-lightning:free',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 1800
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content || '';
        const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        const candidateDays = parsed?.days || parsed?.itinerary?.days;
        if (Array.isArray(candidateDays) && candidateDays.length > 0) {
          return {
            title: parsed.title || `${days}-Day Bespoke ${dest} Circuit`,
            destination: parsed.destination || dest,
            durationDays: days,
            travellers,
            seasonContext: parsed.seasonContext || 'Ideal for Eastern Himalayan travel with verified road permits.',
            routeOverview: parsed.routeOverview || `${dest} sequenced via Bagdogra (IXB) hub.`,
            days: candidateDays.map((d: any, idx: number) => ({
              dayNumber: d.dayNumber || idx + 1,
              title: sanitizeZeroPrice(d.title || `Day ${idx + 1}`),
              destination: sanitizeZeroPrice(d.destination || dest),
              activities: (Array.isArray(d.activities) ? d.activities : ['Scenic mountain touring']).map(sanitizeZeroPrice),
              hotel: sanitizeZeroPrice(d.hotel || 'Verified partner mountain stay (MAP Plan)'),
              transport: sanitizeZeroPrice(d.transport || (travellers > 4 ? 'Dedicated Innova Crysta' : 'Dedicated Private SUV')),
              verifiedNotes: sanitizeZeroPrice(d.verifiedNotes || 'All permits pre-verified by Bagdogra operations desk.'),
              aiSuggestions: (Array.isArray(d.aiSuggestions) ? d.aiSuggestions : ['Carry camera and light woolens.']).map(sanitizeZeroPrice)
            }))
          };
        }
      }
    } catch {
      // Fallback to expert blueprints
    }
  }

  return null;
}

export default async function handler(req: any, res?: any): Promise<Response | void> {
  const isViteConnect = Boolean(res && typeof res.setHeader === 'function');

  // OPTIONS Preflight
  if (req.method === 'OPTIONS') {
    if (isViteConnect) {
      res.statusCode = 204;
      Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
      res.end();
      return;
    }
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    if (isViteConnect) {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
      return;
    }
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
    });
  }

  let body: GatewayRequest = {};
  try {
    if (typeof req.body === 'object' && req.body !== null) {
      body = req.body;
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
    const errPayload = { ok: false, error: 'Invalid JSON body: ' + err.message };
    if (isViteConnect) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(errPayload));
      return;
    }
    return new Response(JSON.stringify(errPayload), { status: 400, headers: CORS_HEADERS });
  }

  // Handle Itinerary Generation Request
  if (body.generateItinerary) {
    const dest = body.itineraryRequest?.destination || 'Sikkim & Darjeeling';
    const days = body.itineraryRequest?.durationDays || 5;
    const travellers = body.itineraryRequest?.travellers || 2;

    let result = await generateDynamicItinerary(body);
    if (!result) {
      result = buildExpertCircuit(dest, days, travellers);
    }

    // Sanitize any prices in output
    result.title = sanitizeZeroPrice(result.title);
    result.routeOverview = sanitizeZeroPrice(result.routeOverview);
    result.days = result.days.map((d) => ({
      ...d,
      title: sanitizeZeroPrice(d.title),
      destination: sanitizeZeroPrice(d.destination),
      hotel: sanitizeZeroPrice(d.hotel),
      transport: sanitizeZeroPrice(d.transport),
      verifiedNotes: sanitizeZeroPrice(d.verifiedNotes),
      activities: d.activities.map(sanitizeZeroPrice),
      aiSuggestions: d.aiSuggestions.map(sanitizeZeroPrice)
    }));

    const responsePayload = {
      ok: true,
      itinerary: result
    };

    if (isViteConnect) {
      res.statusCode = 200;
      Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(responsePayload));
      return;
    }

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
    });
  }

  // Default Summarization
  const fallbackSummary = `Custom Himalayan itinerary ready for verified Bagdogra Airport desk quotation.`;
  const defaultPayload = {
    ok: true,
    responseMessage: fallbackSummary,
    updatedItinerary: body.partialItinerary ?? undefined,
    actions: ['review_itinerary', 'save_draft', 'send_whatsapp']
  };

  if (isViteConnect) {
    res.statusCode = 200;
    Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(defaultPayload));
    return;
  }

  return new Response(JSON.stringify(defaultPayload), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
  });
}
