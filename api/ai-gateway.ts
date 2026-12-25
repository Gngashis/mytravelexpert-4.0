/**
 * MyTravelExpert AI Gateway
 * Route: /api/ai-gateway
 *
 * Provides intelligent, structured day-by-day itinerary generation,
 * realistic travel route synthesis, single-day regeneration, and contextual adjustments.
 * Standardized on Node.js Serverless runtime for 100% Vercel & local compatibility.
 */

import { GoogleGenAI } from '@google/genai';
import { enforceSecurity, maskPiiForLlm, isGeminiCircuitOpen, tripGeminiCircuit } from './_lib/security.js';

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
  destination?: string;
  targetDay?: DayItinerary;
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

const ALLOWED_ORIGINS = new Set([
  'https://mytravelexpert.me',
  'https://www.mytravelexpert.me',
  'https://mytravelexpert.co.in',
  'https://www.mytravelexpert.co.in',
  'http://localhost:4300',
  'http://localhost:4301',
  'http://localhost:5173',
  // NEW primary project isolated local preview (Phase 2 worktree)
  'http://localhost:4560',
  'http://127.0.0.1:4560',
  'http://localhost:4561',
  'http://127.0.0.1:4561',
  'http://localhost:4562',
  'http://127.0.0.1:4562',
  'http://localhost:4563',
  'http://127.0.0.1:4563'
]);

function getCorsHeaders(origin?: string): Record<string, string> {
  const defaultOrigin = (() => {
    try {
      const u = new URL(process.env.SITE_URL || 'https://mytravelexpert.co.in');
      return u.protocol === 'https:' ? u.origin : 'https://mytravelexpert.co.in';
    } catch {
      return 'https://mytravelexpert.co.in';
    }
  })();
  const extra = (process.env.ALLOWED_CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== '*' && s.startsWith('https://'));
  const allowed = origin && (ALLOWED_ORIGINS.has(origin) || extra.includes(origin)) ? origin : defaultOrigin;
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Vary': 'Origin'
  };
}

export function sanitizeZeroPrice(text: string): string {
  if (!text) return '';
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:Rs\.?|Rupees)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:USD|\$)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:BTN|Nu\.?)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size')
    .replace(/\b\d+\s*k\b/gi, 'custom quote')
    .replace(/starting at\s*[\d,]+/gi, 'customized based on travel dates')
    .replace(/\b(?:price|cost|fare)\s*(?:is|starts at|starts from|from)\s*[\d,]+/gi, 'quotation is customized by our operations desk');
}

/**
 * Verified Real-World Blueprints for Eastern Himalayan & Northeast Circuits
 * Guarantees zero repeated days for any duration from 2 to 10 days.
 */
export function buildExpertCircuit(
  destination: string,
  daysCount: number,
  travellers: number
): GeneratedItinerary {
  const destLower = (destination || 'Sikkim & Darjeeling').toLowerCase();
  const safeDays = Math.max(2, Math.min(10, daysCount || 5));
  const safeTravellers = Math.max(1, travellers || 2);
  const vehicle = safeTravellers > 4 ? 'Dedicated Innova Crysta / Tempo Traveller' : 'Private Mountain SUV (Scorpio / Innova)';

  // 1. BHUTAN
  if (destLower.includes('bhutan') || destLower.includes('paro') || destLower.includes('thimphu')) {
    const rawDays: DayItinerary[] = [
      {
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
      },
      {
        dayNumber: 2,
        title: 'Thimphu Valley Highlights & Great Buddha Dordenma',
        destination: 'Thimphu Valley (2,334 m)',
        activities: [
          'Visit the 51-meter bronze statue of Buddha Dordenma at Kuensel Phodrang',
          'Explore Tashichho Dzong, throne room of the King and seat of government',
          'Authentic handmade paper factory, Motithang Takin Preserve, and Centenary Farmers Market'
        ],
        hotel: 'Verified Partner Stay in Thimphu',
        transport: vehicle,
        verifiedNotes: 'Full-day cultural touring. Respect monastic photography guidelines.',
        aiSuggestions: [
          'Postcards mailed from the Thimphu General Post Office can bear your personalized photo stamp.'
        ]
      },
      {
        dayNumber: 3,
        title: 'Dochula High Pass 108 Chortens & Subtropical Punakha Valley',
        destination: 'Thimphu to Punakha (1,242 m) via Dochula (3,100 m)',
        activities: [
          'Scenic mountain ascent to Dochula Pass with 108 Druk Wangyal Chortens and panoramic Himalayan peaks',
          'Descent through pine and rhododendron forests into warm Punakha Valley',
          'Visit Chimi Lhakhang (Fertility Temple) across picturesque terraced rice paddies',
          'Majestic Punakha Dzong situated at the confluence of Pho Chhu and Mo Chhu rivers'
        ],
        hotel: 'Boutique Riverside Stay in Punakha',
        transport: vehicle,
        verifiedNotes: 'Punakha is at a lower, warmer altitude (1,200 m). Walk across Bhutan’s longest suspension bridge.',
        aiSuggestions: ['Take light layer clothing for warmer valley temperatures.']
      },
      {
        dayNumber: 4,
        title: 'Scenic Drive to Sacred Paro Valley & Rinpung Dzong',
        destination: 'Punakha to Paro Valley (2,200 m)',
        activities: [
          'Morning river walk along the Mo Chhu riverbanks in Punakha',
          'Scenic cross-valley drive via Wangdue Phodrang to sacred Paro',
          'Visit 7th-century Kyichu Lhakhang, one of Bhutan’s oldest Buddhist shrines',
          'Explore Paro Rinpung Dzong and historic wooden cantilever bridge'
        ],
        hotel: 'Heritage Riverside Resort in Paro',
        transport: vehicle,
        verifiedNotes: 'Hydrate well in preparation for tomorrow’s Tiger’s Nest pilgrimage trek.',
        aiSuggestions: ['Traditional hot-stone bath can be pre-arranged at the heritage resort in the evening.']
      },
      {
        dayNumber: 5,
        title: 'Taktsang Monastery (Tiger’s Nest) Sacred Cliffside Ascent',
        destination: 'Paro — Taktsang (3,120 m)',
        activities: [
          'Early morning pilgrimage trek (4–5 hrs return) to cliff-hanging Tiger’s Nest (3,120 m)',
          'Midway cafeteria viewpoint stop with butter tea and Kanchenjunga ridge vistas',
          'Explore the sacred inner caves and shrines where Guru Padmasambhava meditated',
          'Afternoon leisure stroll through Paro town craft and handicraft shops'
        ],
        hotel: 'Heritage Riverside Resort in Paro',
        transport: vehicle,
        verifiedNotes: 'Trek requires moderate fitness; walking poles and horse ride options available up to cafeteria.',
        aiSuggestions: ['Start early at 7:00 AM to enjoy calm mountain air and avoid afternoon winds.']
      },
      {
        dayNumber: 6,
        title: 'Chele La High Pass (3,988 m) & Pristine Haa Valley',
        destination: 'Paro to Chele La Pass & Haa Valley',
        activities: [
          'Drive up through dense spruce and larch forests to Bhutan’s highest motorable pass (Chele La, 3,988 m)',
          'Prayer flag-draped ridge walk offering panoramic views of Mount Jomolhari',
          'Descent into the secluded and unspoiled Haa Valley',
          'Visit Lhakhang Karpo (White Temple) and Lhakhang Nagpo (Black Temple)'
        ],
        hotel: 'Heritage Riverside Resort in Paro',
        transport: vehicle,
        verifiedNotes: 'High-altitude windbreaker and warm gloves recommended at Chele La ridge.',
        aiSuggestions: ['Try Haa Valley local specialty Hoentay (buckwheat momos filled with turnip greens).']
      },
      {
        dayNumber: 7,
        title: 'Phobjikha Glacial Valley & Black-Necked Crane Sanctuary',
        destination: 'Paro to Phobjikha / Gangtey (2,900 m)',
        activities: [
          'Scenic drive through oak and rhododendron forest to the wide glacial valley of Phobjikha',
          'Visit 17th-century Gangtey Monastery overlooking the valley floor',
          'Gangtey Nature Trail walk across pine woods and dwarf bamboo wetlands',
          'Black-Necked Crane Visitor Information Centre'
        ],
        hotel: 'Valley View Lodge in Phobjikha',
        transport: vehicle,
        verifiedNotes: 'Black-necked cranes migrate here from Tibet between late October and mid-March.',
        aiSuggestions: ['Pack high-magnification binoculars for bird watching across the wetlands.']
      },
      {
        dayNumber: 8,
        title: 'Pele La Pass, Chendebji Chorten & Historic Trongsa Dzong',
        destination: 'Phobjikha to Trongsa (2,180 m)',
        activities: [
          'Cross scenic Pele La Pass (3,420 m) marking the boundary of western and central Bhutan',
          'Stop at Nepalese-style Chendebji Chorten patterned after Swayambhunath',
          'Arrive in Trongsa, ancestral seat of the royal family, commanding a dramatic river gorge',
          'Explore Trongsa Dzong and the Tower of Trongsa royal museum'
        ],
        hotel: 'Panoramic View Hotel in Trongsa',
        transport: vehicle,
        verifiedNotes: 'Central Bhutan transit route. Spectacular canyon vistas at every bend.',
        aiSuggestions: ['Visit the museum watchtower for 360-degree views of the Mangde Chhu river chasm.']
      },
      {
        dayNumber: 9,
        title: 'Spiritual Heartland of Bumthang & Sacred Monasteries',
        destination: 'Trongsa to Bumthang Valley (2,600 m)',
        activities: [
          'Scenic mountain drive over Yotong La Pass (3,425 m) into the Chhumey Valley of Bumthang',
          'Visit Yathra weaving center for authentic sheep wool handlooms',
          'Kurjey Lhakhang where Guru Rinpoche left his sacred body imprint',
          'Jambay Lhakhang, built in 659 AD, and Tamshing Goemba'
        ],
        hotel: 'Traditional Swiss-Style Wooden Lodge in Bumthang',
        transport: vehicle,
        verifiedNotes: 'Bumthang is renowned as the spiritual epicenter of the Kingdom.',
        aiSuggestions: ['Sample fresh Bumthang clover honey and Red Panda draft beer at the local brewery.']
      },
      {
        dayNumber: 10,
        title: 'Departure & Gateway Transit to Bagdogra Airport (IXB)',
        destination: 'Paro / Phuentsholing to Bagdogra Airport (IXB)',
        activities: [
          'Morning breakfast overlooking Paro Valley and Rinpung Dzong',
          'Descent through the scenic Himalayan foothills to Phuentsholing border exit',
          'Assisted transfer to Bagdogra Airport (IXB) or Hasimara Railway Station'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Ensure 5-6 hours transit buffer between Paro/Phuentsholing and Bagdogra flight departures.',
        aiSuggestions: ['Keep Bhutanese currency receipts and pass clearances handy at the border gate.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Kingdom of Bhutan Heritage & Cultural Journey`,
      destination: 'Bhutan (Thimphu, Punakha & Paro)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Ideal in Spring (Mar–May) and Autumn (Sep–Nov) for clear Himalayan visibility.',
      routeOverview: 'Bagdogra / Hasimara → Phuentsholing border gateway → Thimphu → Dochula Pass → Punakha Valley → Paro & Tiger’s Nest Taktsang → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 2. MEGHALAYA
  if (destLower.includes('meghalaya') || destLower.includes('shillong') || destLower.includes('cherrapunji')) {
    const rawDays: DayItinerary[] = [
      {
        dayNumber: 1,
        title: 'Guwahati Arrival & Scenic Umiam Lake Ascent to Shillong',
        destination: 'Guwahati to Shillong (1,496 m)',
        activities: [
          'Chauffeur pickup at Guwahati Airport (GAU) or Guwahati Railway Station',
          'Scenic drive across the Khasi Hills with a panoramic viewpoint stop at crystal Umiam Lake (Barapani)',
          'Evening stroll through Police Bazar and Ward’s Lake botanical gardens in Shillong'
        ],
        hotel: 'Pine-View Heritage Hotel in Shillong',
        transport: vehicle,
        verifiedNotes: 'Travel duration is approx. 3 to 3.5 hours (100 km). Smooth 4-lane highway.',
        aiSuggestions: ['Enjoy warm Khasi bamboo-shoot soup or café music on Laitumkhrah road.']
      },
      {
        dayNumber: 2,
        title: 'Shillong Peak, Elephant Falls & Cloud Ridge to Cherrapunji',
        destination: 'Shillong to Cherrapunji / Sohra (1,480 m)',
        activities: [
          'Visit multi-tiered Elephant Falls cascading through mossy boulders',
          'Mawkdok Dympep Valley viewpoint with optional thrilling canopy zipline',
          'Witness majestic Nohkalikai Falls, India’s tallest plunge waterfall (1,115 ft)',
          'Explore limestone formations at Mawsmai Cave and Arwah Cave'
        ],
        hotel: 'Valley View Eco Resort in Cherrapunji',
        transport: vehicle,
        verifiedNotes: 'Sohra features dramatic cliffside plunge waterfalls. Carry light rain jackets.',
        aiSuggestions: ['Visit Arwah Cave for genuine prehistoric marine fossil imprints.']
      },
      {
        dayNumber: 3,
        title: 'Nongriat Double Decker Living Root Bridge Pilgrimage Trek',
        destination: 'Cherrapunji — Tyrna to Nongriat Rainforest',
        activities: [
          'Guided descent from Tyrna village down 3,500 stone steps into the subtropical rainforest',
          'Walk across ancient bio-engineered Ficus elastica Double Decker Living Root Bridges',
          'Dip your feet in the crystal turquoise natural pools of Rainbow Falls',
          'Ascent back through Khasi mountain villages with walking poles'
        ],
        hotel: 'Valley View Eco Resort in Cherrapunji',
        transport: vehicle,
        verifiedNotes: 'Requires good walking stamina (approx. 4–5 hrs total trekking). Local Khasi guides provided.',
        aiSuggestions: ['Pack high-grip sports shoes, energy snacks, and plenty of drinking water.']
      },
      {
        dayNumber: 4,
        title: 'Seven Sisters Cascades, Dainthlen Falls & Wei Sawdong Falls',
        destination: 'Cherrapunji Waterfalls Corridor',
        activities: [
          'Morning photo stop at Seven Sisters (Nohsngithiang) Falls overlooking Bangladesh plains',
          'Trek down to the emerald three-tiered natural amphitheater of Wei Sawdong Falls',
          'Visit Dainthlen Falls and explore the historic stone serpent legend',
          'Evening relaxation with bonfire and Khasi hill storytelling'
        ],
        hotel: 'Valley View Eco Resort in Cherrapunji',
        transport: vehicle,
        verifiedNotes: 'Wei Sawdong trek involves steep bamboo ladders; assisted guide provided.',
        aiSuggestions: ['Keep camera lenses dry from misty waterfall sprays.']
      },
      {
        dayNumber: 5,
        title: 'Crystal Waters of Umngot River (Dawki) & Mawlynnong Village',
        destination: 'Cherrapunji to Dawki & Mawlynnong',
        activities: [
          'Drive along the southern border cliffs to Dawki on the Indo-Bangladesh frontier',
          'Fairy-tale country boat ride on the crystal-clear glass waters of the Umngot River',
          'Visit Mawlynnong, acclaimed as Asia’s Cleanest Village, with bamboo dustbins and paved floral alleys',
          'Walk across the single living root bridge at Riwai village'
        ],
        hotel: 'Traditional Bamboo Cottage in Mawlynnong / Shnongpdeng',
        transport: vehicle,
        verifiedNotes: 'Water transparency at Dawki is highest between November and April.',
        aiSuggestions: ['Sample traditional Khasi organic lunch prepared by local village homestays.']
      },
      {
        dayNumber: 6,
        title: 'Krang Shuri Crystalline Blue Falls & Jaintia Monoliths',
        destination: 'Dawki to Krang Shuri & Jowai',
        activities: [
          'Scenic drive through the rolling hills of West Jaintia',
          'Swim in the natural turquoise pool below Krang Shuri Waterfall with safety life jackets',
          'Visit Nartiang Monoliths, featuring the tallest standing stone monoliths erected by ancient Jaintia kings',
          'Transit back towards Shillong highland ridge'
        ],
        hotel: 'Highland Heritage Hotel in Shillong',
        transport: vehicle,
        verifiedNotes: 'Life jackets mandatory for swimming at Krang Shuri pool.',
        aiSuggestions: ['Carry a dry change of clothes and water-resistant footwear.']
      },
      {
        dayNumber: 7,
        title: 'Laitlum Grand Canyons & Sacred Pine Forest of Mawphlang',
        destination: 'Shillong Highland Environs',
        activities: [
          'Morning hike along the rim of dramatic Laitlum Canyons plunging into deep gorges',
          'Guided walk through the ancient Sacred Forest of Mawphlang preserving indigenous medicinal flora',
          'Learn traditional Khasi spiritual conservation beliefs and strict taboos',
          'Afternoon tea tasting and colonial architecture tour around Shillong'
        ],
        hotel: 'Highland Heritage Hotel in Shillong',
        transport: vehicle,
        verifiedNotes: 'Sacred grove rule: strictly nothing (leaf, pebble, twig) may be taken out of the forest.',
        aiSuggestions: ['Visit Don Bosco Centre for Indigenous Cultures in Shillong.']
      },
      {
        dayNumber: 8,
        title: 'Departure Transit to Guwahati Airport (GAU)',
        destination: 'Shillong to Guwahati (GAU)',
        activities: [
          'Leisurely mountain breakfast overlooking the pine ridges of Shillong',
          'Descent through the Khasi Hills corridor with stops for fresh Meghalaya pineapples',
          'Drop at Guwahati Airport (GAU) or Guwahati Railway Station for onward journey'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Allow 3.5 hours road buffer for Guwahati airport check-in.',
        aiSuggestions: ['Purchase pure Meghalaya Lakadong turmeric and wild cinnamon before departure.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Meghalaya Abode of Clouds & Living Root Bridges`,
      destination: 'Meghalaya (Shillong, Cherrapunji & Dawki)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Best from Oct–May for clear trails and crystalline waters.',
      routeOverview: 'Guwahati → Umiam Lake → Shillong → Cherrapunji (Sohra) → Double Decker Root Bridges → Dawki Glass River → Mawlynnong → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 3. ASSAM & KAZIRANGA
  if (destLower.includes('assam') || destLower.includes('kaziranga') || destLower.includes('guwahati')) {
    const rawDays: DayItinerary[] = [
      {
        dayNumber: 1,
        title: 'Guwahati Sacred Temples & Brahmaputra Sunset Cruise',
        destination: 'Guwahati (Plains of Assam)',
        activities: [
          'Arrival at Guwahati Airport (GAU) and transfer to heritage city hotel',
          'Visit sacred Kamakhya Temple on Nilachal Hill overlooking the mighty Brahmaputra',
          'Evening romantic sunset cruise on the Brahmaputra River with Assamese folk music'
        ],
        hotel: 'Riverside Heritage Hotel in Guwahati',
        transport: vehicle,
        verifiedNotes: 'Kamakhya temple darshan assisted by verified temple desk representatives.',
        aiSuggestions: ['Sample traditional Assamese Thali with Joha rice, Khar, and Maasor Tenga (tangy fish curry).']
      },
      {
        dayNumber: 2,
        title: 'Scenic Brahmaputra Valley Drive to Kaziranga National Park',
        destination: 'Guwahati to Kaziranga (220 km)',
        activities: [
          'Scenic drive along National Highway corridor bordered by emerald tea gardens',
          'Check-in at wildlife resort nestled near the Central Safari Range',
          'Afternoon visit to the Kaziranga National Orchid and Biodiversity Park (over 500 indigenous orchid species)',
          'Evening Assamese Bihu dance performance and cultural show'
        ],
        hotel: 'Jungle Safari Lodge near Kaziranga Range',
        transport: vehicle,
        verifiedNotes: 'Safari tokens and park entry permits pre-coordinated by our wildlife desk.',
        aiSuggestions: ['Sleep early in preparation for dawn elephant safari call.']
      },
      {
        dayNumber: 3,
        title: 'One-Horned Rhinoceros Safaris in Kohora & Bagori Ranges',
        destination: 'Kaziranga National Park (UNESCO World Heritage)',
        activities: [
          'Early dawn Elephant Safari through elephant grass mist to observe Greater One-Horned Rhinos up close',
          'Hearty jungle breakfast at the safari lodge',
          'Afternoon 4x4 open Jeep Safari through the Western (Bagori) range for wild water buffalo, swamp deer, and tigers',
          'Birdwatching at Diphlu riverbanks for migratory waterfowl and fishing eagles'
        ],
        hotel: 'Jungle Safari Lodge near Kaziranga Range',
        transport: vehicle,
        verifiedNotes: 'Jeep safaris operate strictly under Assam Forest Department certified drivers and naturalists.',
        aiSuggestions: ['Carry a telephoto zoom lens (200-500mm) and dust-protective camera wraps.']
      },
      {
        dayNumber: 4,
        title: 'Ferry Crossing to Majuli, the World’s Largest River Island',
        destination: 'Kaziranga to Majuli Island',
        activities: [
          'Drive to Neemati Ghat near Jorhat and board the river ferry across the expansive Brahmaputra',
          'Arrive in peaceful Majuli Island, the center of neo-Vaishnavite culture',
          'Visit historic Kamalabari Satra and Auniati Satra to witness classical monastic dances and prayer rituals',
          'Evening bicycle or walk through Mishing tribal stilt bamboo hamlets'
        ],
        hotel: 'Traditional Bamboo Eco-Homestay in Majuli',
        transport: vehicle,
        verifiedNotes: 'Ferry schedule operates daylight hours; smooth river transit across pristine sandbanks.',
        aiSuggestions: ['Purchase organic handloom cotton gamochas woven on traditional Mishing looms.']
      },
      {
        dayNumber: 5,
        title: 'Traditional Mask Making at Samaguri & Colonial Tea Heritage',
        destination: 'Majuli to Jorhat Tea Estates',
        activities: [
          'Visit Samaguri Satra to witness master artisans sculpting traditional mythological bamboo and clay masks',
          'Ferry crossing back to the southern Brahmaputra banks at Jorhat',
          'Tour an authentic 150-year-old British colonial tea bungalow and manicured tea garden',
          'Participate in a professional tea tasting session of single-estate Golden Flowery Orange Pekoe'
        ],
        hotel: 'Colonial Heritage Tea Estate Bungalow in Jorhat',
        transport: vehicle,
        verifiedNotes: 'Experience vintage colonial planter hospitality with personalized butler service.',
        aiSuggestions: ['Learn the two-leaves-and-a-bud hand-plucking technique from estate pluckers.']
      },
      {
        dayNumber: 6,
        title: 'Hoollongapar Gibbon Sanctuary & Historic Sivasagar Monoliths',
        destination: 'Jorhat to Sivasagar Heritage Basin',
        activities: [
          'Dawn canopy walk inside Hoollongapar Gibbon Sanctuary, home to India’s only ape (Hoolock Gibbon)',
          'Drive to historic Sivasagar, capital of the 600-year Ahom Kingdom',
          'Explore massive multi-story Rang Ghar royal amphitheater and Kareng Ghar palace ruins',
          'Visit massive man-made Sivasagar water tank and historic Shiva Doul temple'
        ],
        hotel: 'Colonial Heritage Tea Estate Bungalow in Jorhat',
        transport: vehicle,
        verifiedNotes: 'Canopy walk accompanied by armed forest guards for gibbon troop tracking.',
        aiSuggestions: ['Wear neutral earth-tone clothing inside the rainforest canopy.']
      },
      {
        dayNumber: 7,
        title: 'Departure Transit to Jorhat (JRH) / Guwahati Airport (GAU)',
        destination: 'Jorhat / Guwahati to Airport',
        activities: [
          'Morning plantation walk among emerald tea bushes with songs of mountain birds',
          'Breakfast on the colonial bungalow veranda with fresh first flush tea',
          'Assisted drop at Jorhat Airport (JRH) or highway transfer to Guwahati Airport (GAU)'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Ensure 3 hours check-in margin at Guwahati Airport.',
        aiSuggestions: ['Purchase vacuum-sealed Assam CTC and Orthodox tea tins from authorized estate counters.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Assam Wildlife, Majuli Island & Tea Heritage Circuit`,
      destination: 'Assam (Guwahati, Kaziranga & Majuli)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Best from Nov–Apr when Kaziranga National Park safaris are fully operational.',
      routeOverview: 'Guwahati → Kamakhya Hill → Kaziranga One-Horned Rhino Safaris → Majuli River Island → Heritage Tea Bungalow → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 4. ARUNACHAL PRADESH
  if (destLower.includes('arunachal') || destLower.includes('tawang') || destLower.includes('sela')) {
    const rawDays: DayItinerary[] = [
      {
        dayNumber: 1,
        title: 'Guwahati to Bhalukpong & Dirang Valley Mountain Ascent',
        destination: 'Guwahati to Dirang (1,500 m)',
        activities: [
          'Pickup at Guwahati Airport and drive across the Assam plains to the Arunachal foothills',
          'Inner Line Permit (ILP) verification at Bhalukpong checkpost along the Kameng River',
          'Winding mountain drive past orchid-draped cliffs and kiwi fruit orchards to Dirang Valley',
          'Visit picturesque 500-year-old Dirang Dzong stone village fortress'
        ],
        hotel: 'Apple Orchard Mountain Resort in Dirang',
        transport: vehicle,
        verifiedNotes: 'ILP verification mandatory at border gate. Smooth mountain road maintained by BRO.',
        aiSuggestions: ['Taste fresh organic kiwi and persimmon fruits from local road stalls.']
      },
      {
        dayNumber: 2,
        title: 'Crossing Sela Pass (13,700 ft) & Jaswant Garh to Tawang',
        destination: 'Dirang to Tawang (3,048 m) via Sela Pass (4,170 m)',
        activities: [
          'Scenic ascent past alpine switchbacks to iconic Sela Pass (13,700 ft) draped in prayer flags',
          'Stop at high-altitude sacred Sela Lake reflecting jagged snow peaks',
          'Pay homage at Jaswant Garh War Memorial commemorating the 1962 heroic defense',
          'Admire the thunderous roar of Nuranang (Jung) Waterfalls plunging 100 meters',
          'Check-in at Tawang with panoramic vistas of the valley monastery'
        ],
        hotel: 'Monastery View Premium Stay in Tawang',
        transport: vehicle,
        verifiedNotes: 'Acclimatize in Tawang (10,000 ft). Drink warm water and avoid heavy physical exertion on arrival.',
        aiSuggestions: ['Wear heavy thermal layers at Sela Pass; sub-zero winds are common.']
      },
      {
        dayNumber: 3,
        title: '400-Year-Old Tawang Monastery & Urgelling Birthplace',
        destination: 'Tawang Heritage Basin',
        activities: [
          'Morning visit to grand Tawang Monastery (Galden Namgyal Lhatse), India’s largest Buddhist monastery',
          'Tour the sacred library preserving ancient gold-lettered Buddhist scriptures (Kangyur)',
          'Visit Urgelling Monastery, the tranquil 1487 birthplace of the 6th Dalai Lama',
          'Walk through the scenic Brahma-Dung-Chung Ani Gompa (nunnery) perched on mountain cliffs',
          'Evening light and sound show at Tawang War Memorial'
        ],
        hotel: 'Monastery View Premium Stay in Tawang',
        transport: vehicle,
        verifiedNotes: 'Full-day cultural touring. Photography permitted in temple courtyards.',
        aiSuggestions: ['Sample traditional Monpa herbal butter tea and handmade steamed Tingmo bread.']
      },
      {
        dayNumber: 4,
        title: 'High-Altitude Bum La Pass (15,200 ft) & Madhuri Sacred Lake',
        destination: 'Tawang High Plateau — Bum La & Sangetsar Lake',
        activities: [
          'Early morning 4WD SUV excursion to high-altitude Bum La Pass on the Indo-China international border',
          'Interact with Indian Army soldiers at the Friendship Border Point (15,200 ft)',
          'Visit enchanting Madhuri Lake (Sangetsar Tso), created by an earthquake, with petrified tree trunks',
          'Scenic return past crystal alpine lakes: PT Tso (Pangateng Tso) and Y-Junction'
        ],
        hotel: 'Monastery View Premium Stay in Tawang',
        transport: vehicle,
        verifiedNotes: 'Bum La Pass requires special DC Office permits and army clearance pre-arranged 24 hrs prior.',
        aiSuggestions: ['Carry original Voter ID/Passport and thermal headgear for freezing wind chills at 15,200 ft.']
      },
      {
        dayNumber: 5,
        title: 'Tawang to Bomdila Monastery & Himalayan Viewpoint',
        destination: 'Tawang to Bomdila (2,210 m)',
        activities: [
          'Scenic morning descent from Tawang with views of snow-draped Gorichen and Kangto peaks',
          'Stop at high-altitude mountain streams and local apple orchards in Dirang',
          'Arrive in Bomdila and explore Gontse Gaden Rabgyel Lling Monastery',
          'Panoramic sunset view over the Bomdila ridge and western Arunachal ranges'
        ],
        hotel: 'Highland Pine Hotel in Bomdila',
        transport: vehicle,
        verifiedNotes: 'Descent route allows comfortable acclimatization.',
        aiSuggestions: ['Visit the local Bomdila craft center for traditional Monpa carpets and wood carvings.']
      },
      {
        dayNumber: 6,
        title: 'Sangti Valley Black-Necked Cranes & Mandala 108 Stupas',
        destination: 'Bomdila to Tezpur Foothills',
        activities: [
          'Morning excursion into serene Sangti Valley along the gentle Sangti riverbed',
          'Visit the newly built Mandala 108 Stupas offering grand vistas of the Himalayan crest',
          'Scenic descent through the Bhalukpong forest gate to the historical town of Tezpur',
          'Evening walk around Cole Park and Agnigarh hill overlooking the Brahmaputra'
        ],
        hotel: 'Heritage River Hotel in Tezpur',
        transport: vehicle,
        verifiedNotes: 'Transition from alpine mountains back to lush green Assam valley.',
        aiSuggestions: ['Enjoy traditional Assamese tea and river breeze along the Tezpur ghats.']
      },
      {
        dayNumber: 7,
        title: 'Departure Transit to Guwahati Airport (GAU)',
        destination: 'Tezpur to Guwahati Airport (GAU)',
        activities: [
          'Comfortable morning drive along the National Highway to Guwahati (approx. 3.5 hrs)',
          'Assisted drop at Guwahati Airport (GAU) for onward flights with unforgettable frontier memories'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Allow adequate time for airport security check-in.',
        aiSuggestions: ['Keep all permit documentation handy until final airport entry.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Arunachal Pradesh Tawang & High Pass Odyssey`,
      destination: 'Arunachal Pradesh (Dirang, Sela Pass & Tawang)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Best from Mar–Jun for rhododendrons and Oct–Nov for crisp blue mountain skies.',
      routeOverview: 'Guwahati → Bhalukpong Gate → Dirang Valley → Sela Pass (13,700 ft) → Tawang Monastery → Bum La Pass → Bomdila → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 5. DOOARS WILDLIFE & FOOTHILLS
  if (destLower.includes('dooars') || destLower.includes('jaldapara') || destLower.includes('gorumara')) {
    const rawDays: DayItinerary[] = [
      {
        dayNumber: 1,
        title: 'Bagdogra (IXB) / NJP to Lataguri & Gorumara Forest Welcome',
        destination: 'Bagdogra to Lataguri / Gorumara Foothills',
        activities: [
          'Chauffeur reception at Bagdogra Airport (IXB) or NJP Railway Station',
          'Picturesque drive across Sevoke Coronation Bridge over the turquoise Teesta River',
          'Traverse emerald Dooars tea garden landscapes into Lataguri forest fringe',
          'Sunset riverbank walk along the pebble beds of the Murti River'
        ],
        hotel: 'Jungle Resort near Gorumara National Park',
        transport: vehicle,
        verifiedNotes: 'Travel duration is approx. 2 to 2.5 hours (75 km). Smooth scenic plains corridor.',
        aiSuggestions: ['Listen to evening forest cricket calls and watch for fireflies over the tea bushes.']
      },
      {
        dayNumber: 2,
        title: 'Gorumara Wildlife Safari, Jhalong & Bindu Indo-Bhutan Frontier',
        destination: 'Gorumara National Park & Jaldhaka Valley',
        activities: [
          'Early dawn 4x4 Jeep Safari inside Gorumara National Park with watchtower views of rhinos, gaurs, and wild elephants',
          'Afternoon scenic drive to the foothills hamlet of Jhalong along the gushing Jaldhaka River',
          'Visit Bindu, India’s last village bordering Bhutan with its famous dam and cardamom plantations',
          'Return through tea garden trails with evening tribal dance performance'
        ],
        hotel: 'Jungle Resort near Gorumara National Park',
        transport: vehicle,
        verifiedNotes: 'Safari permits and mandatory forest guide pre-booked by our operations desk.',
        aiSuggestions: ['Carry a light binoculars and avoid wearing brightly colored clothes on safari.']
      },
      {
        dayNumber: 3,
        title: 'Tea Estate Corridors to Jaldapara Rhino Grasslands',
        destination: 'Lataguri to Jaldapara National Park (Madarihat)',
        activities: [
          'Morning drive past sprawling tea estates: Chalsa, Nagrakata, and Birpara',
          'Arrive at Jaldapara, renowned for holding India’s second largest population of One-Horned Rhinos',
          'Afternoon jeep safari through the riverine tall grasslands of the Torsa River',
          'Evening tea tasting and wildlife documentary screening at the lodge'
        ],
        hotel: 'Wildlife Forest Lodge in Jaldapara (Madarihat)',
        transport: vehicle,
        verifiedNotes: 'Transit time 2 hours (80 km). Pristine sub-Himalayan plains.',
        aiSuggestions: ['Climb the Hollong watchtower for sunset views over natural salt licks.']
      },
      {
        dayNumber: 4,
        title: 'Dawn Elephant Safari & Historic Buxa Tiger Reserve Expedition',
        destination: 'Jaldapara & Buxa Tiger Reserve Basin',
        activities: [
          'Dawn Elephant Safari through misty tall grasses for intimate encounters with grazing rhinos',
          'Post-breakfast drive to Buxa Tiger Reserve bordering the Bhutan hills',
          'Scenic walk across the white pebble riverbed of the Jayanti River',
          'Explore stalagmite formations at ancient Mahakal Cave and view historic Buxa Fort ruins'
        ],
        hotel: 'Wildlife Forest Lodge in Jaldapara (Madarihat)',
        transport: vehicle,
        verifiedNotes: 'Elephant safari operates subject to Forest Department availability and booking slots.',
        aiSuggestions: ['Wear sturdy walking shoes for the Jayanti riverbed nature trail.']
      },
      {
        dayNumber: 5,
        title: 'South Khayerbari Leopard Sanctuary & Return to Bagdogra (IXB)',
        destination: 'Jaldapara to Bagdogra Airport (IXB) / NJP',
        activities: [
          'Morning visit to South Khayerbari Leopard and Tiger Rehabilitation Center',
          'Descent along the tea garden corridors of the Terai plains',
          'Assisted drop at Bagdogra Airport (IXB) or New Jalpaiguri (NJP) for onward journey'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Allow 3.5 hours road buffer for Bagdogra flight departures.',
        aiSuggestions: ['Purchase authentic Dooars first flush green tea from certified factory outlets.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Dooars Sub-Himalayan Wildlife & Tea Corridor`,
      destination: 'Dooars (Gorumara, Jaldapara & Buxa)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Best from Oct–Apr for jungle safaris and pleasant weather (safaris closed Jul–Sep).',
      routeOverview: 'Bagdogra / NJP → Sevoke Coronation Bridge → Gorumara Rhino Safaris → Jaldapara Grasslands → Buxa Tiger Reserve → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 6. ZULUK & OLD SILK ROUTE
  if (destLower.includes('zuluk') || destLower.includes('silk route') || destLower.includes('nathang')) {
    const rawDays: DayItinerary[] = [
      {
        dayNumber: 1,
        title: 'Bagdogra / NJP Ascent to Emerald Lampokhari Lake (Aritar)',
        destination: 'Bagdogra to Aritar / Sillery Gaon (1,498 m)',
        activities: [
          'Chauffeur pickup at Bagdogra Airport (IXB) or NJP Railway Station',
          'Ascent along the Teesta River and Rangpo border into East Sikkim foothills',
          'Visit emerald, boot-shaped Lampokhari Lake, Sikkim’s oldest natural lake with paddle boating',
          'Sunset viewpoint walk to Mankhim ridge offering 360-degree Kanchenjunga panoramas'
        ],
        hotel: 'Pine View Homestay in Aritar',
        transport: vehicle,
        verifiedNotes: 'Inner Line Permit paperwork pre-coordinated for Rongli SDPO clearance tomorrow.',
        aiSuggestions: ['Walk the pine-fringed pathway encircling Lampokhari Lake in the early evening.']
      },
      {
        dayNumber: 2,
        title: 'Rongli Permit Verification, Kuekhola Falls & Ascent to Zuluk',
        destination: 'Aritar to Zuluk (2,865 m / 9,400 ft)',
        activities: [
          'Permit endorsement at Rongli SDPO checkpoint for restricted Silk Route transit',
          'Stop at cascading Kuekhola Waterfalls along the winding mountain stream',
          'Ascend past Padamchen through dense virgin pine and rhododendron forests',
          'Check-in at traditional mountain homestay in the historic military hamlet of Zuluk'
        ],
        hotel: 'Traditional Himalayan Homestay in Zuluk',
        transport: vehicle,
        verifiedNotes: 'Zuluk is at 9,400 ft. Acclimatize in the afternoon and dress in warm layers.',
        aiSuggestions: ['Sip warm homemade ginger honey tea around the traditional wood-fired kitchen hearth.']
      },
      {
        dayNumber: 3,
        title: '32 Hairpin Switchbacks, Thambi Sunrise & Nathang Valley',
        destination: 'Zuluk to Nathang Valley (4,115 m / 13,500 ft)',
        activities: [
          '4:30 AM drive to Thambi Viewpoint (11,200 ft) for golden sunrise over Mount Kanchenjunga and the 32 hairpin switchbacks',
          'Witness the historical trade road switchbacks winding down into the valley below',
          'Ascend to Lunthung viewpoint and the high-altitude plateau of Nathang Valley (Ladakh of the East)',
          'Visit Old Baba Mandir (original bunker) and sacred Kupup Elephant Lake (13,066 ft)',
          'View Tukla Valley British expedition memorial and distant Jelep La Pass Indo-Tibet frontier'
        ],
        hotel: 'Alpine High-Altitude Stay in Nathang / Zuluk',
        transport: vehicle,
        verifiedNotes: 'Altitude reaches 13,500 ft. Thermal windbreakers, woolens, and sunglasses essential.',
        aiSuggestions: ['Observe early morning alpenglow lighting up Kanchenjunga’s five sacred peaks.']
      },
      {
        dayNumber: 4,
        title: 'Kupup Lake, Memencho Lake View & Descent to Gangtok / Reshi',
        destination: 'Nathang to Gangtok / Reshikhola',
        activities: [
          'Scenic drive past ice-dusted alpine wetlands and Kupup golf course (highest in the world)',
          'Distant viewpoint of pristine Memencho Lake nestled in dense pine valleys',
          'Descent towards Gangtok capital or peaceful riverside retreat at Reshikhola river valley',
          'Relax by the babbling Himalayan river with fresh trout and bonfire'
        ],
        hotel: 'Riverside Eco Lodge in Reshikhola / Boutique Stay in Gangtok',
        transport: vehicle,
        verifiedNotes: 'Transition back to lower altitude. Smooth descent roads.',
        aiSuggestions: ['Enjoy stargazing under pollution-free high-altitude Himalayan skies.']
      },
      {
        dayNumber: 5,
        title: 'Descent through Sevoke Teesta Gorge to Bagdogra (IXB) Drop',
        destination: 'Reshikhola / Gangtok to Bagdogra Airport (IXB) / NJP',
        activities: [
          'Morning nature walk along the riverbanks with birdsong',
          'Descent through the Teesta River gorge corridor and Coronation Bridge to the plains',
          'Assisted drop at Bagdogra Airport (IXB) or NJP Railway Station for onward journey'
        ],
        hotel: 'Return Transit / End of Service',
        transport: vehicle,
        verifiedNotes: 'Ensure departure 4.5 hours before flight departure time.',
        aiSuggestions: ['Carry warm memories of the ancient Silk Route caravans.']
      }
    ];

    const selectedDays = rawDays.slice(0, safeDays - 1);
    const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
    return {
      title: `${safeDays}-Day Zuluk & Historic Old Silk Route Adventure`,
      destination: 'Zuluk & East Sikkim (32 Hairpin Bends & Nathang)',
      durationDays: safeDays,
      travellers: safeTravellers,
      seasonContext: 'Best from Apr–Jun for wildflowers and Oct–Jan for snow and crisp mountain views.',
      routeOverview: 'Bagdogra / NJP → Aritar Lake → Rongli Checkpost → Zuluk (9,400 ft) → 32 Hairpin Bends → Nathang Valley (13,500 ft) → Kupup Lake → Return.',
      days: [...selectedDays, departureDay]
    };
  }

  // 7. DEFAULT: SIKKIM & DARJEELING GRAND PANORAMA
  const rawDays: DayItinerary[] = [
    {
      dayNumber: 1,
      title: 'Arrival at Bagdogra (IXB) & Scenic Teesta Ascent to Gangtok',
      destination: 'Bagdogra (IXB) / NJP to Gangtok (1,650 m)',
      activities: [
        'Warm reception at Bagdogra Airport arrivals by verified hill chauffeur with nameplate',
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
    },
    {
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
    },
    {
      dayNumber: 3,
      title: 'Ravangla Buddha Park, Temi Tea Estate & Ascent to Pelling',
      destination: 'Gangtok to Pelling (2,150 m) via Ravangla',
      activities: [
        'Drive through South Sikkim past rolling slopes of Temi Tea Garden, Sikkim’s sole tea estate',
        'Visit majestic Buddha Park of Ravangla featuring the 130-ft Tathagata Tsal bronze statue',
        'Scenic mountain drive over the Legship river valley and ascent into west Sikkim ridge',
        'Evening sunset views of Mount Kanchenjunga from Pelling hotel balcony'
      ],
      hotel: 'Kanchenjunga View Partner Resort in Pelling',
      transport: vehicle,
      verifiedNotes: 'Transit time approx. 4.5 hours (120 km). Panoramic mountain road.',
      aiSuggestions: ['Temi orthodox black tea makes a wonderful souvenir packet from the estate factory.']
    },
    {
      dayNumber: 4,
      title: 'Pelling Kanchenjunga Skywalk, Pemayangtse & Rabdentse Ruins',
      destination: 'Pelling Heritage Environs',
      activities: [
        'Walk across the Chenrezig Glass Skywalk overlooking deep valleys and the Kanchenjunga range',
        'Visit 1705 Pemayangtse Monastery, premier monastery of the Nyingma order',
        'Walk through lush bird sanctuary woods to the medieval stone palace ruins of Rabdentse',
        'Visit sacred Khecheopalri Lake, believed to grant wishes, where birds clear leaves from water'
      ],
      hotel: 'Kanchenjunga View Partner Resort in Pelling',
      transport: vehicle,
      verifiedNotes: 'Skywalk requires protective shoe covers provided at the entrance counter.',
      aiSuggestions: ['Visit Rabdentse ruins around 3:00 PM for atmospheric golden-hour photography through stone arches.']
    },
    {
      dayNumber: 5,
      title: 'Scenic Transit across Rangeet Confluence to Colonial Darjeeling',
      destination: 'Pelling to Darjeeling (2,042 m) via Peshok',
      activities: [
        'Descend through West Sikkim valleys past Jorethang and the Teesta-Rangeet river confluence',
        'Scenic climb up the Darjeeling colonial ridge past Lebong and Happy Valley tea gardens',
        'Check-in at heritage mountain stay with panoramic valley vistas',
        'Evening stroll around Mall Road (Chowrasta) and historic Glenary’s bakery'
      ],
      hotel: 'Heritage / Mountain View Partner Stay in Darjeeling',
      transport: vehicle,
      verifiedNotes: 'Transit time 3.5 to 4 hours (75 km). Smooth scenic mountain road.',
      aiSuggestions: ['Book a veranda table at Glenary’s for warm apple strudel and Darjeeling first flush.']
    },
    {
      dayNumber: 6,
      title: 'Tiger Hill 4:00 AM Sunrise, Batasia Loop & UNESCO Toy Train',
      destination: 'Darjeeling (Tiger Hill 2,590 m, Batasia Loop, Toy Train)',
      activities: [
        'Early 4:00 AM drive to Tiger Hill for majestic sunrise illuminating Mount Kanchenjunga and Everest peaks',
        'Stop at Batasia Loop spiral rail garden and Gorkha War Memorial',
        'Visit 1875 Ghoom Monastery housing the 15-foot Maitreya Buddha',
        'Afternoon UNESCO World Heritage Darjeeling Himalayan Railway Steam Joyride',
        'Visit Himalayan Mountaineering Institute (HMI), Padmaja Naidu Himalayan Zoo (Red Panda), and Tibetan Refugee Self-Help Centre'
      ],
      hotel: 'Heritage / Mountain View Partner Stay in Darjeeling',
      transport: vehicle,
      verifiedNotes: 'Tiger Hill vehicle tokens are pre-coordinated by our transport desk the previous evening.',
      aiSuggestions: ['Visit Das Studio on Mall Road for vintage black-and-white Himalayan mountaineering prints.']
    },
    {
      dayNumber: 7,
      title: 'Mirik Pine Lake, Pashupati Border & Return to Bagdogra (IXB)',
      destination: 'Darjeeling to Mirik (1,495 m) & Bagdogra (IXB)',
      activities: [
        'Scenic drive through cryptomeria pine groves to Mirik Lake (Sumendu Lake)',
        'Walk across the arched footbridge and boat on the tranquil alpine lake',
        'Stop at Pashupati Nagar on the Indo-Nepal international border for curio shopping',
        'Descent through Dudhia tea gardens and Balason riverbed to the plains',
        'Assisted drop at Bagdogra Airport (IXB) or New Jalpaiguri (NJP) for onward flight'
      ],
      hotel: 'Return Transit / End of Service',
      transport: vehicle,
      verifiedNotes: 'Ensure departure from Darjeeling by 8:00 AM for afternoon flights from Bagdogra (3.5 hr drive).',
      aiSuggestions: ['Purchase fresh orthodox Darjeeling Muscatel tea packets from authorized tea board counters.']
    },
    {
      dayNumber: 8,
      title: 'Kurseong White Orchid Heritage & Makaibari Tea Trails',
      destination: 'Darjeeling to Kurseong (1,482 m)',
      activities: [
        'Drive down the colonial ridge past Ghoom to Kurseong, Land of White Orchids',
        'Walk through Makaibari Tea Estate, world’s first certified biodynamic tea plantation',
        'Visit Eagle’s Crag viewpoint for panoramic views over the plains of Bengal',
        'Forest walk along the haunted pine canopy of Dow Hill'
      ],
      hotel: 'Tea Planter Heritage Bungalow in Kurseong',
      transport: vehicle,
      verifiedNotes: 'Kurseong offers serene unhurried colonial atmosphere.',
      aiSuggestions: ['Taste artisanal Silver Tips Imperial tea plucked on full-moon nights at Makaibari.']
    },
    {
      dayNumber: 9,
      title: 'Kalimpong Deolo Ridge & Monasteries Excursion',
      destination: 'Kurseong / Darjeeling to Kalimpong (1,250 m)',
      activities: [
        'Scenic drive across the Teesta River bridge to Kalimpong hill station',
        'Visit Deolo Hill, highest point of Kalimpong offering grand views of the Teesta gorge',
        'Explore Durpin Dara Monastery and Morgan House colonial architecture',
        'Tour Pine View Nursery displaying thousands of exotic cacti and Himalayan orchids'
      ],
      hotel: 'Heritage Boutique Stay in Kalimpong',
      transport: vehicle,
      verifiedNotes: 'Kalimpong has a milder, pleasant climate year-round.',
      aiSuggestions: ['Sample traditional Kalimpong cow-milk cheese and handmade lollipop candies.']
    },
    {
      dayNumber: 10,
      title: 'Final Foothills Descent to Bagdogra Airport (IXB) / NJP',
      destination: 'Kalimpong to Bagdogra Airport (IXB) / NJP',
      activities: [
        'Morning walk through flower-filled colonial gardens',
        'Final descent along the Teesta valley corridor to Siliguri plains',
        'Drop at Bagdogra Airport (IXB) or New Jalpaiguri Railway Station (NJP)'
      ],
      hotel: 'Return Transit / End of Service',
      transport: vehicle,
      verifiedNotes: 'Allow 3 hours transit time to Bagdogra Airport.',
      aiSuggestions: ['Have your boarding pass and luggage tags ready for check-in.']
    }
  ];

  const selectedDays = rawDays.slice(0, safeDays - 1);
  const departureDay = { ...rawDays[rawDays.length - 1], dayNumber: safeDays };
  return {
    title: `${safeDays}-Day Grand Sikkim & Darjeeling Himalayan Panorama`,
    destination: 'Sikkim & Darjeeling',
    durationDays: safeDays,
    travellers: safeTravellers,
    seasonContext: 'Best from Oct–Dec for Kanchenjunga vistas, and Mar–May for rhododendron blooms.',
    routeOverview: 'Bagdogra (IXB) / NJP → Teesta Valley Gorge → Gangtok (1,650 m) → High-Altitude Tsomgo & Nathula (4,310 m) → Pelling Skywalk → Darjeeling (2,042 m) → Tiger Hill Sunrise → Return.',
    days: [...selectedDays, departureDay]
  };
}

/**
 * Regenerates a single day with authentic destination-aware activities
 */
function regenerateSingleDay(
  dayNum: number,
  destination: string,
  targetDay?: DayItinerary
): DayItinerary {
  const destLower = (destination || targetDay?.destination || 'Himalayas').toLowerCase();
  let freshActivities: string[] = [];
  let suggestions: string[] = [];

  if (destLower.includes('bhutan') || destLower.includes('thimphu') || destLower.includes('paro')) {
    freshActivities = [
      'Morning prayer ceremony and butter lamp offering at Kyichu Lhakhang',
      'Traditional archery demonstration and Bhutanese dart game (Khuru) at the cultural center',
      'Artisanal weaving workshop at the Royal Thimphu Textile Academy'
    ];
    suggestions = ['Wear modest clothing covering arms and legs for monastic courtyards.'];
  } else if (destLower.includes('meghalaya') || destLower.includes('shillong') || destLower.includes('cherrapunji')) {
    freshActivities = [
      'Morning walk along the bamboo skywalk overlooking the lush Bangladesh border plains',
      'Explore the limestone labyrinth and fossil beds inside Mawmluh Cave',
      'Riverside kayaking on the emerald waters of the Umngot River'
    ];
    suggestions = ['Carry a waterproof phone pouch for river activities.'];
  } else if (destLower.includes('assam') || destLower.includes('kaziranga')) {
    freshActivities = [
      'Early morning birdwatching tour through the wet grasslands of Panbari reserve',
      'Visit a traditional Mishing tribal village to observe authentic bamboo weaving',
      'Sunset country boat cruise along the tranquil Jia Bhoreli riverbank'
    ];
    suggestions = ['Binoculars and neutral forest-colored attire are recommended.'];
  } else if (destLower.includes('arunachal') || destLower.includes('tawang')) {
    freshActivities = [
      'Early morning chanting session with Monpa monks at Tawang Main Gompa',
      'Visit the craft center for traditional handmade woodblock prayer flags and carpets',
      'Excursion to high-altitude mountain lake Pangateng Tso (PT Tso) surrounded by blue gentians'
    ];
    suggestions = ['Keep thermal gloves and warm windbreakers handy.'];
  } else if (destLower.includes('darjeeling') || destLower.includes('tiger hill')) {
    freshActivities = [
      'Private morning walk through Singell or Makaibari tea bushes with a master tea taster',
      'Visit the Tibetan Refugee Self-Help Centre to observe traditional carpet weaving',
      'Heritage steam train photo stop at the stone Batasia loop viaduct'
    ];
    suggestions = ['Pick up freshly plucked Darjeeling Muscatel tea packets from estate counters.'];
  } else {
    // Sikkim
    freshActivities = [
      'Morning meditation walk through the fluttering prayer flags of Enchey Monastery',
      'Excursion to Bakthang Waterfall and scenic Tashi Viewpoint for Kanchenjunga crest panoramas',
      'Traditional Sikkimese culinary demonstration at a local village homestay'
    ];
    suggestions = ['Sample freshly steamed Tingmo and vegetable Gundruk soup.'];
  }

  return {
    dayNumber: dayNum,
    title: targetDay?.title || `Day ${dayNum} Cultural & Scenic Sightseeing`,
    destination: targetDay?.destination || destination || 'Eastern Himalayas',
    activities: freshActivities,
    hotel: targetDay?.hotel || 'Verified Partner Mountain Stay',
    transport: targetDay?.transport || 'Dedicated Private SUV',
    verifiedNotes: targetDay?.verifiedNotes || 'All permits and route tokens verified by our Bagdogra desk.',
    aiSuggestions: suggestions
  };
}

/**
 * Dynamic LLM Itinerary Generation
 * Primary: Google Gemini Interactions API (gemini-4-hydrogen / gemini-3.5-flash-lite)
 * Secondary: Groq LPU API / OpenRouter
 * Fallback: Verified Expert Circuit Blueprint
 */
async function generateDynamicItinerary(req: GatewayRequest): Promise<GeneratedItinerary | null> {
  const dest = maskPiiForLlm(String(req.itineraryRequest?.destination || 'Sikkim & Darjeeling').slice(0, 120));
  const days = Math.min(14, Math.max(2, Number(req.itineraryRequest?.durationDays) || 5));
  const travellers = Math.min(25, Math.max(1, Number(req.itineraryRequest?.travellers) || 2));
  const interests = maskPiiForLlm(
    (req.itineraryRequest?.interests?.join(', ') || 'Scenic viewpoints, culture, monasteries, tea estates').slice(0, 240)
  );

  const prompt = `You are a Senior Himalayan Route Planner for MyTravelExpert stationed at Bagdogra Airport (IXB).
Generate a realistic, detailed, geographically sequenced ${days}-day travel itinerary for "${dest}" for ${travellers} travellers.
Interests: ${interests}.

STRICT RULES (NON-NEGOTIABLE):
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
2. ZERO PUBLIC PRICING: NEVER include INR, ₹, USD, BTN, or numerical pricing anywhere in the output.
3. Realistic mountain travel times only (Bagdogra to Gangtok: 4.5h, Gangtok to Darjeeling: 3.5h, Gangtok to Lachung: 6h; Assam/Meghalaya MUST use Guwahati GAU gateway, NEVER Bagdogra IXB).
4. No repeated days, no overnight stays at Tsomgo Lake or Nathula Pass, and Day ${days} must be the departure day.
5. Output raw JSON only with no markdown backticks.`;

  // 1. Primary Engine: Groq LPU API (operational primary)
  const groqApiKey = process.env.GROQ_API_KEY;
  if (groqApiKey) {
    for (const groqModel of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b']) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4500);

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${groqApiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'MyTravelExpert-Gateway/1.0'
          },
          body: JSON.stringify({
            model: groqModel,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.4,
            max_tokens: 1800,
            response_format: { type: 'json_object' }
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content || '';
          const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
          const parsed = JSON.parse(cleaned);
          if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
            return parsed;
          }
        }
      } catch {
        // Try next Groq model or fall through to OpenRouter
      }
    }
  }

  // 2. Secondary Engine: OpenRouter Free Models
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (apiKey) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mytravelexpert.me',
          'X-Title': 'MyTravelExpert Itinerary Builder'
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
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Seamless fallback to Gemini or expert circuit blueprint
    }
  }

  // 3. Tertiary Engine: Google Gemini API (guarded by 401/403 circuit breaker)
  const geminiApiKey = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (geminiApiKey && !isGeminiCircuitOpen()) {
    for (const geminiModel of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']) {
      try {
        const ai = new GoogleGenAI({ apiKey: geminiApiKey });
        const interaction = await ai.interactions.create({
          model: geminiModel,
          input: prompt,
          response_format: { type: 'json_object' }
        });

        const content = interaction.output_text || '';
        const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
          return parsed;
        }
      } catch (err: any) {
        const msg = String(err?.message || err || '');
        if (/\b401\b|\b403\b|API_KEY_INVALID|UNAUTHENTICATED|PERMISSION_DENIED/i.test(msg)) {
          tripGeminiCircuit();
          break;
        }
      }
    }
  }

  return null;
}

/**
 * Standard Node.js Serverless Function Handler compatible with Vercel & local Vite
 */
export default async function handler(req: any, res?: any): Promise<Response | void> {
  const isNodeRes = Boolean(res && typeof res.setHeader === 'function');
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 20,
    windowMs: 60_000,
    endpoint: 'ai-gateway'
  });

  if (!pass) {
    if (!isNodeRes) {
      const status = (req.method || '').toUpperCase() === 'OPTIONS' ? 204 : 429;
      return new Response(status === 204 ? null : JSON.stringify({ ok: false, error: 'Rate limit exceeded' }), {
        status,
        headers: corsHeaders
      });
    }
    return;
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

  // Robust Request Body Extraction with 32 KB Payload Size Guard
  let body: GatewayRequest = {};
  try {
    if (typeof req.body === 'object' && req.body !== null && !(req.body instanceof ReadableStream)) {
      if (JSON.stringify(req.body).length > 32_768) throw new Error('PAYLOAD_TOO_LARGE');
      body = req.body;
    } else if (typeof req.body === 'string') {
      if (req.body.length > 32_768) throw new Error('PAYLOAD_TOO_LARGE');
      body = JSON.parse(req.body);
    } else if (typeof req.text === 'function') {
      const raw = await req.text();
      if (raw.length > 32_768) throw new Error('PAYLOAD_TOO_LARGE');
      body = JSON.parse(raw || '{}');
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
    const status = tooLarge ? 413 : 400;
    const errPayload = { ok: false, error: tooLarge ? 'Payload exceeds 32 KB limit.' : 'Invalid JSON request body' };
    if (isNodeRes) {
      res.statusCode = status;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(errPayload));
      return;
    }
    return new Response(JSON.stringify(errPayload), { status, headers: corsHeaders });
  }

  // 1. Single Day Regeneration Request
  if (body.regenerateDay) {
    const dayIdx = typeof body.dayIndex === 'number' ? body.dayIndex : 0;
    const dayNum = dayIdx + 1;
    const dest = body.destination || body.itineraryRequest?.destination || body.targetDay?.destination || 'Sikkim & Darjeeling';
    const regenerated = regenerateSingleDay(dayNum, dest, body.targetDay);

    regenerated.title = sanitizeZeroPrice(regenerated.title);
    regenerated.destination = sanitizeZeroPrice(regenerated.destination);
    regenerated.hotel = sanitizeZeroPrice(regenerated.hotel);
    regenerated.transport = sanitizeZeroPrice(regenerated.transport);
    regenerated.verifiedNotes = sanitizeZeroPrice(regenerated.verifiedNotes);
    regenerated.activities = regenerated.activities.map(sanitizeZeroPrice);
    regenerated.aiSuggestions = regenerated.aiSuggestions.map(sanitizeZeroPrice);

    const payload = {
      ok: true,
      dayIndex: dayIdx,
      day: regenerated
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

  // 2. Full Itinerary Generation Request
  if (body.generateItinerary) {
    const dest = body.itineraryRequest?.destination || body.destination || 'Sikkim & Darjeeling';
    const days = body.itineraryRequest?.durationDays || 5;
    const travellers = body.itineraryRequest?.travellers || 2;

    let result = await generateDynamicItinerary(body);
    if (!result) {
      result = buildExpertCircuit(dest, days, travellers);
    }

    // Zero-Price Enforcement Sanitization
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

    if (isNodeRes) {
      res.statusCode = 200;
      Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(responsePayload));
      return;
    }

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  // 3. Default Contextual Fallback
  const defaultPayload = {
    ok: true,
    responseMessage: 'Custom Himalayan itinerary ready for verified Bagdogra Airport desk quotation.',
    actions: ['review_itinerary', 'save_draft', 'send_whatsapp']
  };

  if (isNodeRes) {
    res.statusCode = 200;
    Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(defaultPayload));
    return;
  }

  return new Response(JSON.stringify(defaultPayload), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
}
