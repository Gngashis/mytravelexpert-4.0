/**
 * MyTravelExpert AI Concierge Gateway API Handler
 * Handles multi-turn conversational AI for Eastern Himalayan travel planning.
 * Operates in edge/serverless and local Vite dev server middleware.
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
  error?: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

const VERIFIED_PHONE = '8001247778';
const VERIFIED_EMAIL = 'infomytravelexpert4306@gmail.com';

function sanitizeZeroPricing(text: string): string {
  // Replace any accidental customer pricing digits with quotation advisory
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size')
    .replace(/starting at\s*[\d,]+/gi, 'customized based on travel dates');
}

/**
 * Intelligent Multi-Turn Knowledge Engine
 * Analyzes conversation history and current query to produce context-aware responses.
 */
function generateContextualResponse(
  messages: ChatMessage[],
  context?: ChatRequest['context']
): { message: string; suggestedActions: ChatResponse['suggestedActions']; tripContext: ChatResponse['tripContext'] } {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const fullHistoryText = messages.map((m) => `${m.role}: ${m.content}`).join('\n').toLowerCase();
  const lower = lastUserMsg.toLowerCase();

  // Detect destination intent across multi-turn history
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

  // Detect duration
  let detectedDuration = context?.durationDays || 0;
  const daysMatch = fullHistoryText.match(/(\d+)\s*(?:days?|nights?|n\/?\d*d?)/);
  if (daysMatch && !detectedDuration) {
    detectedDuration = parseInt(daysMatch[1], 10);
  }

  // PRICING / COST INQUIRY: Strict sanitization and clear operational policy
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
    const destClause = detectedDest ? `for ${detectedDest}` : 'across the Eastern Himalayas and Bhutan';
    return {
      message:
        `At MyTravelExpert, all tour package and mountain transport quotations ${destClause} are customized transparently by our Bagdogra Airport operations desk.\n\n` +
        `Because mountain logistics depend on your exact dates, group size (couple, family, or group), vehicle requirement (Innova, Crysta, Scorpio, or Tempo Traveler), and required high-altitude permits (such as Nathula Pass or North Sikkim), we do not publish blanket price tags.\n\n` +
        `Our local operations team will prepare an itemized quotation tailored specifically to your party. You can connect with our Bagdogra desk instantly on WhatsApp or email.`,
      suggestedActions: [
        {
          label: 'Request Official Quote on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I am requesting a personalized quotation${detectedDest ? ` for ${detectedDest}` : ''}${detectedDuration ? ` (${detectedDuration} days)` : ''}. Please share options and vehicle availability.`
        },
        {
          label: 'Open Itinerary Builder in Travel Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  // PERMIT GUIDELINES: Sikkim ILP, Nathula Pass, Gurudongmar, Bhutan SDF, Arunachal PAP
  if (
    lower.includes('permit') ||
    lower.includes('ilp') ||
    lower.includes('nathula') ||
    lower.includes('pass') ||
    lower.includes('document') ||
    lower.includes('visa') ||
    lower.includes('id card')
  ) {
    return {
      message:
        `Here are the verified permit guidelines for Eastern Himalayan frontier sectors:\n\n` +
        `1. **Sikkim Inner Line Permit (ILP):** Free for all travelers. Indian citizens enter with any government photo ID (Voter ID, Passport, Aadhaar, Driving License). Foreign nationals receive free ILP endorsement at Rangpo or Melli checkposts.\n\n` +
        `2. **Nathula Pass (4,310 m):** Strictly restricted to Indian citizens only. Requires Voter ID or Passport and two passport-sized photographs. Our Gangtok operations desk coordinates application 24–48 hours in advance (closed on Mondays and Tuesdays).\n\n` +
        `3. **North Sikkim (Lachen, Lachung, Gurudongmar Lake, Zero Point):** Protected zone requiring a police and tourism permit. Processed seamlessly through our Bagdogra and Gangtok desks with high-clearance SUV logistics.\n\n` +
        `4. **Kingdom of Bhutan:** Indian nationals require a valid Passport (minimum 6 months validity) or Voter ID Card, plus Sustainable Development Fee (SDF) processing. International guests require visa clearance.\n\n` +
        `5. **Arunachal Pradesh (Tawang / Ziro):** Protected Area Permit (PAP) for international visitors and Inner Line Permit (ILP) for domestic visitors, coordinated prior to your mountain ascent.`,
      suggestedActions: [
        {
          label: 'Coordinate Permits on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I need assistance coordinating permits for ${detectedDest || 'Sikkim / Nathula / Bhutan'}.`
        },
        {
          label: 'Plan Trip Route in Travel Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  // WEATHER, SEASONS, AND BEST TIME
  if (
    lower.includes('weather') ||
    lower.includes('best time') ||
    lower.includes('season') ||
    lower.includes('month') ||
    lower.includes('snow') ||
    lower.includes('rain') ||
    lower.includes('monsoon') ||
    lower.includes('when to visit')
  ) {
    return {
      message:
        `Seasonal Windows across the Eastern Himalayas:\n\n` +
        `• **Spring (March to May):** Outstanding clarity, pleasant temperatures, and peak blooming of wild rhododendrons, magnolias, and orchids across Darjeeling, Yumthang Valley, and Barsey Rhododendron Sanctuary.\n\n` +
        `• **Autumn (October to December):** Pristine alpine atmosphere with the sharpest views of Mount Kanchenjunga (8,586 m) and the Himalayan range. Ideal for photography, family tours, and tea garden walks.\n\n` +
        `• **Winter (December to February):** Crisp cold weather with reliable snow in North Sikkim (Lachung, Lachen, Zero Point, Gurudongmar) and misty heritage ambiance in Darjeeling and Kurseong.\n\n` +
        `• **Monsoon (July to August):** Lush emerald tea garden landscapes in the foothills and Dooars, though high passes may experience landslide delays. We recommend foothills, Kurseong, or cultural circuits during peak rains.`,
      suggestedActions: [
        {
          label: 'Check Current Weather & Road Status',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! What is the current road condition and best route for travel right now?`
        },
        {
          label: 'Draft Itinerary in Travel Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  // FLEET, TAXIS, PICKUPS, MOUNTAIN VEHICLES
  if (
    lower.includes('taxi') ||
    lower.includes('cab') ||
    lower.includes('car') ||
    lower.includes('innova') ||
    lower.includes('vehicle') ||
    lower.includes('fleet') ||
    lower.includes('pickup') ||
    lower.includes('airport transfer') ||
    lower.includes('ixb') ||
    lower.includes('njp')
  ) {
    return {
      message:
        `Mountain Fleet Logistics & Gateways:\n\n` +
        `MyTravelExpert operates dedicated transit and dispatch desks at **Bagdogra Airport (IXB)** and **New Jalpaiguri Railway Station (NJP)**.\n\n` +
        `• **High-Altitude & Heavy Snow Sectors:** Toyota Innova, Innova Crysta, Mahindra Scorpio, Xylo, and Bolero with reinforced suspensions, high ground clearance, and certified hill-licensed syndicate drivers.\n` +
        `• **Foothills & Hill Stations:** Premium sedans and compact SUVs for Siliguri, Darjeeling, Kurseong, and Mirik transfers.\n` +
        `• **Small Group Travel:** 12 to 26-seater Force Urbania and Tempo Travelers for family delegations and corporate groups.\n` +
        `• **Safety Protocol:** Every driver undergoes route certification for foggy mountain passes, mountain hairpin navigation, and zero night-driving in snow corridors.`,
      suggestedActions: [
        {
          label: 'Book Vehicle Dispatch on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I would like to book a mountain vehicle from Bagdogra Airport (IXB) / NJP.`
        },
        {
          label: 'Send Email Query',
          actionType: 'email',
          message: `Vehicle dispatch request from Bagdogra / NJP`
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  // HOTELS & PARTNER STAYS
  if (
    lower.includes('hotel') ||
    lower.includes('stay') ||
    lower.includes('resort') ||
    lower.includes('homestay') ||
    lower.includes('room') ||
    lower.includes('accommodation')
  ) {
    return {
      message:
        `Partner Stays & Ethical Photography Standard:\n\n` +
        `We maintain active partnerships with vetted properties across Gangtok, Darjeeling, Pelling, Lachung, and Dooars:\n\n` +
        `• **Darjeeling & Kurseong:** Heritage colonial tea garden bungalows (e.g. Happy Valley & Makaibari surroundings), boutique hill resorts with unobstructed Kanchenjunga sunrise balconies.\n` +
        `• **Gangtok & Pelling:** Certified partner hotels with clean heating, mountain-view suites, and verified hygiene standards.\n` +
        `• **North Sikkim & Zuluk:** Genuine local homestays with home-cooked organic meals, traditional Sikkimese hospitality, and bukhari heating.\n` +
        `• **Authenticity Guarantee:** We share real, unedited video walk-throughs of actual room interiors and bathrooms via WhatsApp before you confirm any reservation.`,
      suggestedActions: [
        {
          label: 'Request Hotel Video Previews on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! Please share authentic photos and video walk-throughs for partner hotels.`
        }
      ],
      tripContext: { destination: detectedDest, durationDays: detectedDuration }
    };
  }

  // NORTHEAST EXPANSION: Assam, Meghalaya, Arunachal Pradesh
  if (
    lower.includes('assam') ||
    lower.includes('kaziranga') ||
    lower.includes('meghalaya') ||
    lower.includes('shillong') ||
    lower.includes('cherrapunji') ||
    lower.includes('root bridge') ||
    lower.includes('arunachal') ||
    lower.includes('tawang')
  ) {
    return {
      message:
        `Northeast India Regional Circuits:\n\n` +
        `In addition to Sikkim and Darjeeling, MyTravelExpert coordinates custom overland circuits into the wider Northeast:\n\n` +
        `• **Assam (Guwahati & Kaziranga):** UNESCO World Heritage rhinoceros safaris in Kaziranga National Park, tea garden tours, Kamakhya Temple, and Brahmaputra riverfront cruises.\n` +
        `• **Meghalaya (Shillong & Cherrapunji):** Ancient living root bridges engineered by Khasi clans, Nohkalikai Falls, pristine crystal waters of Dawki, and pine-scented hills of Shillong.\n` +
        `• **Arunachal Pradesh (Tawang & Ziro):** Snow-bound crossing over Sela Pass (4,170 m), the historic 17th-century Tawang Monastery, and the UNESCO Apatani cultural landscape of Ziro Valley.`,
      suggestedActions: [
        {
          label: 'Enquire for Northeast Circuit on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I am interested in planning a Northeast circuit across Assam / Meghalaya / Arunachal Pradesh.`
        },
        {
          label: 'Shape Itinerary in Travel Studio',
          actionType: 'planner'
        }
      ],
      tripContext: { destination: 'Northeast (Assam / Meghalaya / Arunachal)' }
    };
  }

  // ITINERARY PLANNING / RECOMMENDATION REQUEST
  if (
    lower.includes('plan') ||
    lower.includes('itinerary') ||
    lower.includes('suggest') ||
    lower.includes('recommend') ||
    lower.includes('trip') ||
    lower.includes('circuit') ||
    lower.includes('days') ||
    detectedDuration > 0
  ) {
    const days = detectedDuration || 5;
    const dest = detectedDest || 'Sikkim & Darjeeling';

    let dayByDay = '';
    if (dest === 'Bhutan') {
      dayByDay =
        `• Day 1: Arrive Phuentsholing via Bagdogra (IXB) · Immigration clearance · Evening town walk\n` +
        `• Day 2: Phuentsholing to Thimphu (2,320 m) · Scenic valley climb · Tashichho Dzong at dusk\n` +
        `• Day 3: Thimphu cultural immersion · Buddha Dordenma · National Memorial Chorten · Folk Heritage Museum\n` +
        `• Day 4: Thimphu to Punakha via Dochula Pass (3,100 m) with 108 Druk Wangyal Chortens · Punakha Dzong\n` +
        `• Day 5: Punakha to Paro · Hike to the iconic Tiger's Nest Monastery (Taktsang, 3,120 m) · Evening market\n` +
        `• Day 6: Departure from Paro Airport (PBH) or return road transit to Bagdogra (IXB)`;
    } else if (dest.includes('Silk Route') || dest.includes('Zuluk')) {
      dayByDay =
        `• Day 1: Bagdogra (IXB) / NJP to Sillery Gaon or Rongli · Pine valley homestay arrival\n` +
        `• Day 2: Rongli permit processing · Ascent to Zuluk (9,400 ft) via switchback valley\n` +
        `• Day 3: Sunrise at Thambi View Point (11,200 ft) over 32 hairpin loops · Lungthung · Elephant-shaped Kupup Lake · Baba Mandir · Reach Gangtok\n` +
        `• Day 4: Gangtok local sights (Rumtek Monastery, Enchey, Ropeway, MG Marg)\n` +
        `• Day 5: Chauffeured Teesta River descent to Bagdogra Airport (IXB) / NJP for departure`;
    } else {
      dayByDay =
        `• Day 1: Pickup at Bagdogra Airport (IXB) / NJP · Scenic Teesta River drive to Gangtok (1,650 m) · Check-in & MG Marg walk\n` +
        `• Day 2: Day excursion to high-altitude Tsomgo Lake (3,780 m), Baba Mandir & optional Nathula Pass permit corridor\n` +
        `• Day 3: Gangtok to Darjeeling via Peshok Tea Estate viewpoints & Lover's Meet confluence · Chowrasta evening promenade\n` +
        `• Day 4: Early 4:00 AM Tiger Hill sunrise (2,590 m) over Mount Kanchenjunga · Batasia Loop & UNESCO Toy Train joyride · Happy Valley Tea Estate\n` +
        `• Day 5: Mirik Lake pine ridge drive & Pashupati Nepal border market · Drop at Bagdogra Airport (IXB) / NJP`;
    }

    return {
      message:
        `Here is a recommended ${days}-Day bespoke blueprint for **${dest}**:\n\n` +
        `${dayByDay}\n\n` +
        `This itinerary is fully customizable. You can adjust the days, add North Sikkim (Lachung/Gurudongmar), or change vehicle preferences in our Travel Studio. When you are ready, our Bagdogra desk will provide a complete written quotation.`,
      suggestedActions: [
        {
          label: 'Customize Itinerary in Travel Studio',
          actionType: 'planner'
        },
        {
          label: 'Discuss Itinerary on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I would like to discuss this ${days}-day ${dest} itinerary with your Bagdogra operations desk.`
        }
      ],
      tripContext: { destination: dest, durationDays: days }
    };
  }

  // GENERAL GREETING / DEFAULT ASSISTANT RESPONSE
  return {
    message:
      `Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am your AI Travel Concierge.\n\n` +
      `I can help you with:\n` +
      `• Designing custom itineraries for **Sikkim, Darjeeling, Dooars, Bhutan, Assam, Meghalaya, and Arunachal Pradesh**\n` +
      `• Frontier permit coordination (Sikkim ILP, Nathula Pass, North Sikkim, Bhutan SDF)\n` +
      `• Mountain vehicle fleet bookings (Innova, Crysta, Scorpio, Bolero) from Bagdogra Airport (IXB) & NJP\n` +
      `• Seasonal weather advice and authentic room video inspections\n\n` +
      `What destination or type of journey are you envisioning?`,
    suggestedActions: [
      {
        label: 'Plan 5-Day Sikkim & Darjeeling',
        actionType: 'planner'
      },
      {
        label: 'Check Nathula & Sikkim Permits',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! Please guide me on Sikkim & Nathula Pass permit requirements.'
      },
      {
        label: 'Connect with Bagdogra Desk on WhatsApp',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! I am planning a Himalayan journey and would like to speak with a travel specialist.'
      }
    ],
    tripContext: { destination: detectedDest }
  };
}

/**
 * Main HTTP Handler compatible with Vite Dev Server Middleware and Vercel Serverless
 */
export default async function aiChatHandler(req: any, res: any): Promise<void> {
  // Handle CORS Preflight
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

  // Parse Body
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

  try {
    const { message, suggestedActions, tripContext } = generateContextualResponse(messages, body.context);
    const sanitizedMessage = sanitizeZeroPricing(message);

    const payload: ChatResponse = {
      ok: true,
      message: sanitizedMessage,
      suggestedActions,
      tripContext
    };

    res.statusCode = 200;
    res.end(JSON.stringify(payload));
  } catch (err: any) {
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal AI Concierge Error' }));
  }
}
