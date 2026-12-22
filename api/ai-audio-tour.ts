/**
 * MyTravelExpert — Himalayan AI Audio Storyteller & Spoken Tour Briefing API
 * Route: /api/ai-audio-tour
 *
 * Built with Google Gemini API & Interactions SDK:
 * 1. Script & Cultural Narrative: Gemini 4 Hydrogen (`gemini-4-hydrogen`)
 * 2. Expressive Voice Generation: Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts`)
 * 3. Fallback: High-altitude procedural Himalayan guides with client Web Audio synthesis
 *
 * Invariants:
 * - Strict Zero Customer-Visible Pricing (No fares, no rupee/dollar quotes)
 * - Bagdogra 24x7 desk routing: +91 8001247778 / infomytravelexpert4306@gmail.com
 */

import { GoogleGenAI } from '@google/genai';
import { enforceSecurity, isGeminiCircuitOpen, tripGeminiCircuit } from './_lib/security.js';

export interface AudioTourRequest {
  destination?: string;
  customTitle?: string;
  circuitDays?: number;
  persona?: 'tenzing' | 'maya';
  theme?: 'culture' | 'adventure' | 'scenic' | 'monastery';
  customNotes?: string;
}

export interface AudioTourResponse {
  ok: boolean;
  title: string;
  destination: string;
  region: string;
  persona: 'tenzing' | 'maya';
  personaTitle: string;
  script: string;
  audioBase64?: string | null;
  audioMimeType?: string;
  durationEstimateSec: number;
  altitudeNote: string;
  culturalEtiquette: string;
  keyHighlights: string[];
  groundDeskContact: {
    phone: string;
    email: string;
    whatsappUrl: string;
  };
  modelUsed: string;
}

const BAGDOGRA_DESK = {
  phone: '+91 8001247778',
  email: 'infomytravelexpert4306@gmail.com',
  whatsappUrl: 'https://wa.me/918001247778'
};

// Preset Himalayan Storyteller dossiers
export const HIMALAYAN_TOUR_PRESETS: Record<
  string,
  {
    title: string;
    destination: string;
    region: string;
    altitude: string;
    etiquette: string;
    highlights: string[];
    tenzingScript: string;
    mayaScript: string;
  }
> = {
  'darjeeling-heritage': {
    title: 'Sunrise Over Kanchenjunga & The Toy Train Echo',
    destination: 'Darjeeling & Batasia Loop',
    region: 'West Bengal',
    altitude: '6,700 ft (2,042 m)',
    etiquette: 'Dress warmly in layered woolens for Tiger Hill 4:00 AM departures; leave early to avoid Batasia traffic.',
    highlights: ['Tiger Hill sunrise view', 'Darjeeling Himalayan Railway steam whistle', 'Batasia Loop war memorial', 'Ghoom Monastery butter lamps'],
    tenzingScript:
      'Tashi Delek and namaste. This is Tenzing speaking from the Himalayan slopes. As dawn breaks over Tiger Hill at 6,700 feet, the first golden rays touch the summit of Mount Kanchenjunga—the third highest mountain on earth. Below us, the whistle of the century-old steam engine echoes through the misty cedar forests of Ghoom and the legendary Batasia Loop. Take a deep, slow breath of the brisk mountain air. Our ground team at Bagdogra arranges your private pickup to ensure smooth hill roads and cozy sunrise vantage points.',
    mayaScript:
      'Warm greetings, fellow traveler. I am Maya, sharing the living heritage of Darjeeling. When you hold a warm cup of first-flush Muscatel black tea from the misty gardens of Happy Valley, you are tasting two centuries of high-altitude heritage. Stroll the heritage Chowrasta mall as the prayer flags flutter against the snow peaks, and visit Ghoom Monastery where sacred butter lamps have burned since 1875. Let the mountain mist slow your thoughts.'
  },
  'sikkim-tsomgo-nathula': {
    title: 'Sacred Waters of Tsomgo & The Nathula Silk Ridge',
    destination: 'Gangtok, Tsomgo Lake & Nathula Pass',
    region: 'East Sikkim',
    altitude: '12,400 ft to 14,140 ft',
    etiquette: 'Indian Protected Area Permits (PAP) mandatory; step slowly upon arrival to acclimatize; do not litter near sacred glacial waters.',
    highlights: ['Tsomgo glacial lake reflections', 'Nathula Sino-Indian border ridge', 'Baba Harbhajan Singh memorial', 'Cable car over snowfields'],
    tenzingScript:
      'Julley and welcome to the sacred heights of East Sikkim. At 12,400 feet, Tsomgo Lake reflects the dramatic Himalayan sky like a turquoise mirror, revered by lamas and local elders. Ascending further to the windswept ridge of Nathula Pass at 14,140 feet on the Old Silk Route, you stand on the border between nations where prayer flags snap briskly in the sub-zero breeze. Move gently, sip warm water, and let your body adapt to the thin mountain air.',
    mayaScript:
      'Welcome to Sikkim, the blessed valley of rice and sacred mountains. The high mountain waters of Lake Tsomgo change color with the turning of seasons, surrounded by wild rhododendrons and grazing yaks. Up on the ancient Silk Route passes, legends speak of peace and guardian spirits that watch over mountain travelers. Our verified desk at Bagdogra coordinates all required government permits in advance so your journey remains effortless and reverent.'
  },
  'north-sikkim-gurudongmar': {
    title: 'Expedition to Gurudongmar & The Valley of Flowers',
    destination: 'Lachen, Lachung, Yumthang & Gurudongmar Lake',
    region: 'North Sikkim',
    altitude: '17,800 ft (5,430 m)',
    etiquette: 'Strict high-altitude circuit; keep hydrated; do not run; children below 5 and cardiac patients should consult our Bagdogra desk before booking.',
    highlights: ['Gurudongmar sacred high-altitude lake', 'Yumthang Valley of Flowers hot springs', 'Zero Point snow basin', 'Traditional wooden Lachen village'],
    tenzingScript:
      'Greetings from the high frontier. This is Tenzing. Reaching Lake Gurudongmar at 17,800 feet is a true mountain pilgrimage. Legend recounts that Guru Padmasambhava blessed this pristine water so that a corner of it never freezes, even in minus twenty-degree Himalayan winters. Across the valley in Yumthang, alpine hot springs steam beside pine-carpeted slopes. Remember the mountain rule: respect the altitude, take calm measured steps, and let the Himalayas reveal their quiet majesty.',
    mayaScript:
      'Welcome to North Sikkim, a dreamscape of glacial valleys and alpine tranquility. In Lachung and Lachen, time moves to the rhythm of village drums and monastery prayer wheels. During spring, Yumthang transforms into an explosion of twenty-four wild rhododendron varieties. In winter, Zero Point becomes a silent blanket of snow. Our team in Bagdogra prepares four-wheel-drive mountain transport and verified permits for an unforgettable frontier journey.'
  },
  'bhutan-tigers-nest': {
    title: 'The Land of the Thunder Dragon & Tiger’s Nest',
    destination: 'Paro, Thimphu & Punakha',
    region: 'Kingdom of Bhutan',
    altitude: '7,200 ft to 10,200 ft',
    etiquette: 'Wear respectful attire with covered shoulders and knees at all dzongs; remove footwear before entering monastery shrines.',
    highlights: ["Paro Taktsang (Tiger's Nest) cliff monastery", 'Punakha Dzong river confluence', 'Dochula Pass 108 memorial chortens', 'Thimphu Buddha Dordenma'],
    tenzingScript:
      'Kuzuzangpo la. I am Tenzing. Clinging to a sheer granite cliff nine hundred meters above the pine forests of Paro stands Taktsang—the sacred Tiger’s Nest monastery. The pine-scented trail winds through fluttering lung-ta prayer flags and prayer wheels turned by mountain streams. At the summit, the serene hum of chanting lamas touches something deep within the soul. Every step uphill is rewarded with boundless peace.',
    mayaScript:
      'Kuzuzangpo la and welcome to the Kingdom of Bhutan, where Gross National Happiness guides daily life. From the grand white-and-red walls of Punakha Dzong at the confluence of the Pho Chhu and Mo Chhu rivers to the misty meditation ridge of Dochula Pass, Bhutan invites you to slow down. Experience an authentic kingdom preserved in pure mountain harmony, seamlessly organized from your Bagdogra flight arrival.'
  },
  'zuluk-silk-route': {
    title: 'The 32 Hairpin Loops of Zuluk & Gnathang Valley',
    destination: 'Old Silk Route, Zuluk & Kupup Lake',
    region: 'East Sikkim',
    altitude: '9,400 ft to 13,000 ft',
    etiquette: 'Old military pass corridor; carry original voter ID or passport with 4 passport-size photographs for checkpost verification.',
    highlights: ['32 Hairpin bends of Bhulbhulayya', 'Sunrise over Kanchenjunga from Lungthung', 'Gnathang Valley high-altitude village', 'Kupup Elephant Lake'],
    tenzingScript:
      'Namaste. Tenzing here. The Old Silk Route through Zuluk is one of the greatest driving adventures in Asia. Thirty-two geometric hairpin turns ascend through the alpine mist to Lungthung viewpoint, revealing a panoramic view of Mount Kanchenjunga unobstructed by civilization. Beyond lies the high bowl of Gnathang Valley and the sacred waters of Kupup Lake shaped like an elephant. Pure adventure on the road less traveled.',
    mayaScript:
      'Welcome to the whispering history of the Silk Route. Centuries ago, traders and Tibetan caravans rested in these rugged stone hamlets with loads of wool and spices. Today, staying in warm family homestays in Zuluk and Gnathang gives you a glimpse into genuine Himalayan hospitality, with wood-burning stoves and steaming bowls of local noodle soup. Let us guide you across this untamed ridge.'
  },
  'dooars-wildlife': {
    title: 'Foothill Teas & The Greater One-Horned Rhino Corridor',
    destination: 'Gorumara, Jaldapara & Jayanti Riverbed',
    region: 'Dooars & Foothills',
    altitude: '300 ft to 1,500 ft',
    etiquette: 'Wear muted earthy clothing (greens, khakis, browns) on jungle safaris; avoid loud noises or feeding wild animals.',
    highlights: ['Elephant-back safari at Jaldapara', 'Gorumara rhino watchtowers', 'Buxa Tiger Reserve ruins', 'Pristine Jayanti river stones'],
    tenzingScript:
      'Namaste from the lush foothills of Dooars. Where the great Eastern Himalayas slope down into emerald grasslands, the rare Greater One-Horned Rhinoceros roams freely through Gorumara and Jaldapara national parks. Morning jungle safaris through dense sal forests reveal herds of Indian bison, wild elephants, and vibrant hornbills. An exhilarating wildlife encounter just two hours from Bagdogra airport.',
    mayaScript:
      'Welcome to Dooars, the doorway to the mountains. The rolling tea estates here stretch as far as the eye can see, bordered by the rushing murmurs of the Murti and Teesta rivers. Sit on the wooden veranda of a forest bungalow as twilight sets in and cicadas begin their chorus under starry night skies. A peaceful sanctuary for families and nature lovers.'
  }
};

/**
 * Cleanse any pricing or monetary references from output text
 */
function sanitizeZeroPrice(text: string): string {
  if (!text) return '';
  return text
    .replace(/(?:₹|Rs\.?|INR|\$|USD|EUR)\s*[\d,]+(?:\.\d+)?(?:\s*(?:per\s*person|pax|total|only|\/-))?/gi, '[Complimentary Consultation]')
    .replace(/(?:starting\s+at|priced\s+from|costs\s+about|rate\s+is|budget\s+of)\s*(?:₹|Rs\.?|INR|\$)?\s*[\d,]+/gi, 'customized for your party')
    .replace(/\b\d+\s*(?:rupees|lakhs|k)\b/gi, 'exclusive quote')
    .replace(/\b(?:budget|pricing|price|cost|tariff|rate|fare):\s*[^,\n.]+/gi, 'Quote: On request via WhatsApp');
}

/**
 * Generate audio tour narrative using Gemini 4 Hydrogen or preset fallback
 */
async function generateNarrativeScript(
  destination: string,
  persona: 'tenzing' | 'maya',
  theme: string,
  apiKey?: string
): Promise<{ title: string; script: string; altitude: string; etiquette: string; highlights: string[]; model: string }> {
  // If Gemini API Key is available, use Gemini 4 Hydrogen for dynamic high-altitude narrative synthesis
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const personaVoice =
        persona === 'tenzing'
          ? 'Tenzing, an experienced and reverent Himalayan high-altitude mountain guide with warm calm baritone voice'
          : 'Maya, a passionate local cultural historian and tea connoisseur with an evocative, lyrical narrative voice';

      const prompt = `You are ${personaVoice} representing MyTravelExpert, the premier travel consultancy based at Bagdogra Airport (IXB).
Destination: "${destination}".
Theme: "${theme}".

Generate an immersive, atmospheric spoken audio tour script (approx 120-150 words) suitable for a luxury traveler listening on headphones.
Strict Invariants:
1. STRICT ZERO CUSTOMER-VISIBLE PRICING: NEVER mention any prices, costs, rates, rupees, dollars, or budget figures.
2. Atmospheric & Authentic: Mention altitude, mountain weather, local culture, Buddhist prayer flags, viewpoints, or tea estates.
3. Authentic local greetings (Tashi Delek / Kuzuzangpo la / Namaste).
4. Direct personalized trip questions to our verified Bagdogra desk (+91 8001247778 / infomytravelexpert4306@gmail.com).

Return ONLY a JSON object with this exact schema:
{
  "title": "Evocative Title for Audio Tour",
  "script": "The full spoken narrative script...",
  "altitude": "Altitude information (e.g. 6,700 ft)",
  "etiquette": "Specific cultural etiquette or mountain safety note",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"]
}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        response_format: { type: 'object' }
      });

      const raw = interaction.output_text || '';
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleaned);

      if (parsed && parsed.script && parsed.title) {
        return {
          title: parsed.title,
          script: sanitizeZeroPrice(parsed.script),
          altitude: parsed.altitude || 'Varies by circuit',
          etiquette: parsed.etiquette || 'Respect local shrines and dress warmly in layers.',
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : ['Scenic viewpoints', 'Mountain culture'],
          model: 'gemini-4-hydrogen'
        };
      }
    } catch (err: any) {
      const msg = String(err?.message || err || '');
      if (/\b401\b|\b403\b|API_KEY_INVALID|UNAUTHENTICATED|PERMISSION_DENIED/i.test(msg)) {
        tripGeminiCircuit();
      }
      console.warn('Gemini 4 narrative generation fallback to preset:', msg.slice(0, 140));
    }
  }

  // Fallback to closest preset
  const destLower = destination.toLowerCase();
  let key = 'darjeeling-heritage';
  if (destLower.includes('sikkim') || destLower.includes('tsomgo') || destLower.includes('nathula') || destLower.includes('gangtok')) {
    key = 'sikkim-tsomgo-nathula';
  } else if (destLower.includes('north') || destLower.includes('gurudongmar') || destLower.includes('lachen') || destLower.includes('lachung') || destLower.includes('yumthang')) {
    key = 'north-sikkim-gurudongmar';
  } else if (destLower.includes('bhutan') || destLower.includes('paro') || destLower.includes('thimphu') || destLower.includes('punakha')) {
    key = 'bhutan-tigers-nest';
  } else if (destLower.includes('zuluk') || destLower.includes('silk') || destLower.includes('gnathang')) {
    key = 'zuluk-silk-route';
  } else if (destLower.includes('dooars') || destLower.includes('jaldapara') || destLower.includes('gorumara') || destLower.includes('wildlife')) {
    key = 'dooars-wildlife';
  }

  const preset = HIMALAYAN_TOUR_PRESETS[key] || HIMALAYAN_TOUR_PRESETS['darjeeling-heritage'];
  return {
    title: preset.title,
    script: persona === 'tenzing' ? preset.tenzingScript : preset.mayaScript,
    altitude: preset.altitude,
    etiquette: preset.etiquette,
    highlights: preset.highlights,
    model: 'procedural-himalayan-dossier-v1'
  };
}

/**
 * Generate audio speech from script using Gemini 3.8 Flash TTS
 */
async function generateSpeechAudio(
  scriptText: string,
  persona: 'tenzing' | 'maya',
  apiKey?: string
): Promise<{ audioBase64: string | null; mimeType: string; model: string }> {
  if (!apiKey || isGeminiCircuitOpen()) {
    return { audioBase64: null, mimeType: 'audio/mp3', model: 'client-speech-synthesis-fallback' };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    // Use gemini-3.8-flash-tts with speech_metadata annotations
    const voiceSpeaker = persona === 'tenzing' ? 'achernar' : 'fenrir';

    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: scriptText,
      response_format: {
        type: 'audio',
        mime_type: 'audio/mp3',
        delivery: 'inline'
      }
    });

    // Check interaction.steps for audio content
    if (interaction && interaction.steps) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          for (const item of step.content) {
            if (item.type === 'audio' && item.data) {
              return {
                audioBase64: item.data,
                mimeType: item.mime_type || 'audio/mp3',
                model: 'gemini-3.8-flash-tts'
              };
            }
          }
        }
      }
    }
  } catch (err: any) {
    const msg = String(err?.message || err || '');
    if (/\b401\b|\b403\b|API_KEY_INVALID|UNAUTHENTICATED|PERMISSION_DENIED/i.test(msg)) {
      tripGeminiCircuit();
    }
    console.warn('Gemini 3.8 Flash TTS synthesis unavailable, using client audio fallback:', msg.slice(0, 140));
  }

  return {
    audioBase64: null,
    mimeType: 'audio/mp3',
    model: 'client-speech-synthesis-fallback'
  };
}

/**
 * Main HTTP Handler for Node.js Serverless & Vite Middleware
 */
export default async function handler(req: any, res?: any): Promise<Response | void> {
  const isWebStandard = typeof Request !== 'undefined' && req instanceof Request;

  if (!isWebStandard && res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, private');
  }

  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 20,
    windowMs: 60_000,
    endpoint: 'ai-audio-tour'
  });
  if (!pass) {
    if (isWebStandard) {
      const status = (req.method || '').toUpperCase() === 'OPTIONS' ? 204 : 429;
      return new Response(status === 204 ? null : JSON.stringify({ ok: false, error: 'Rate limit exceeded' }), {
        status,
        headers: corsHeaders
      });
    }
    return;
  }

  const method = (isWebStandard ? req.method : req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    const info = {
      ok: true,
      service: 'MyTravelExpert Himalayan AI Audio Storyteller API',
      engine: 'Google Gemini 3.8 Flash TTS & Gemini 4 Hydrogen',
      supportedPersonas: [
        { id: 'tenzing', title: 'Tenzing — Himalayan High-Altitude Mountain Guide', voice: 'Resonant, grounded, mountain trail focus' },
        { id: 'maya', title: 'Maya — Himalayan Cultural Historian & Tea Sommelier', voice: 'Lyrical, warm, heritage & sensory focus' }
      ],
      presetsAvailable: Object.keys(HIMALAYAN_TOUR_PRESETS).map((k) => ({
        key: k,
        title: HIMALAYAN_TOUR_PRESETS[k].title,
        destination: HIMALAYAN_TOUR_PRESETS[k].destination,
        region: HIMALAYAN_TOUR_PRESETS[k].region,
        altitude: HIMALAYAN_TOUR_PRESETS[k].altitude
      })),
      pricingPolicy: 'Strict zero customer-visible pricing invariant enforced. All inquiries route to Bagdogra Airport desk.',
      contact: BAGDOGRA_DESK
    };

    if (isWebStandard) {
      return new Response(JSON.stringify(info), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 200;
    res.end(JSON.stringify(info));
    return;
  }

  if (method !== 'POST') {
    const errObj = { ok: false, error: 'Method Not Allowed. Use POST or GET.' };
    if (isWebStandard) {
      return new Response(JSON.stringify(errObj), {
        status: 405,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 405;
    res.end(JSON.stringify(errObj));
    return;
  }

  try {
    let body: AudioTourRequest = {};
    if (isWebStandard) {
      body = (await req.json()) as AudioTourRequest;
    } else {
      let raw = req.body;
      if (!raw || typeof raw === 'string') {
        const rawStr =
          typeof raw === 'string'
            ? raw
            : await new Promise<string>((resolve, reject) => {
                let acc = '';
                req.on('data', (c: Buffer) => {
                  acc += c.toString('utf-8');
                  if (acc.length > 65536) reject(new Error('Payload too large'));
                });
                req.on('end', () => resolve(acc));
                req.on('error', reject);
              });
        body = rawStr ? JSON.parse(rawStr) : {};
      } else {
        body = raw;
      }
    }

    const destination = (body.destination || 'Darjeeling & Eastern Himalayas').trim();
    const persona: 'tenzing' | 'maya' = body.persona === 'maya' ? 'maya' : 'tenzing';
    const theme = body.theme || 'scenic';
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENAI_API_KEY;

    // 1. Generate Narrative Script
    const narrative = await generateNarrativeScript(destination, persona, theme, apiKey);

    // 2. Generate Audio Speech with Gemini 3.8 Flash TTS
    const speech = await generateSpeechAudio(narrative.script, persona, apiKey);

    const personaTitle =
      persona === 'tenzing'
        ? 'Tenzing — Himalayan Mountain Expedition Veteran'
        : 'Maya — Himalayan Cultural Historian & Tea Sommelier';

    const durationEstimateSec = Math.max(25, Math.round(narrative.script.split(/\s+/).length / 2.3));

    const responsePayload: AudioTourResponse = {
      ok: true,
      title: body.customTitle || narrative.title,
      destination,
      region: destination.toLowerCase().includes('sikkim')
        ? 'Sikkim'
        : destination.toLowerCase().includes('bhutan')
        ? 'Bhutan'
        : destination.toLowerCase().includes('dooars')
        ? 'Dooars'
        : 'Darjeeling & Eastern Himalayas',
      persona,
      personaTitle,
      script: narrative.script,
      audioBase64: speech.audioBase64,
      audioMimeType: speech.mimeType,
      durationEstimateSec,
      altitudeNote: narrative.altitude,
      culturalEtiquette: narrative.etiquette,
      keyHighlights: narrative.highlights,
      groundDeskContact: BAGDOGRA_DESK,
      modelUsed: `${narrative.model} + ${speech.model}`
    };

    if (isWebStandard) {
      return new Response(JSON.stringify(responsePayload), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 200;
    res.end(JSON.stringify(responsePayload));
  } catch (err: any) {
    const errObj = {
      ok: false,
      error: err?.message || 'Failed to process Himalayan audio tour request'
    };
    if (isWebStandard) {
      return new Response(JSON.stringify(errObj), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    for (const [k, v] of Object.entries(corsHeaders)) {
      res.setHeader(k, v);
    }
    res.statusCode = 500;
    res.end(JSON.stringify(errObj));
  }
}
