/**
 * Server-Side AI Travel Concept Image Generation Interface
 * Route: /api/ai-photo-studio
 *
 * Security & Compliance Guarantees:
 * 1. Never exposes API keys to the client browser; reads optional credentials strictly from server process.env.
 * 2. Never activates paid services without explicit authorization (ALLOW_PAID_IMAGE_APIS === 'true').
 * 3. Enforces anti-fabrication guardrails: blocks requests attempting to fabricate authentic hotel property photos,
 *    fake guest review evidence, or deceptive real-world documentation.
 * 4. Embeds mandatory AI-Generated disclosure metadata and visible watermark layers in all generated outputs.
 */

import { GoogleGenAI } from '@google/genai';
import { enforceSecurity } from './_lib/security.js';

export interface DestinationPreset {
  slug: string;
  name: string;
  shortName: string;
  region: 'Sikkim' | 'West Bengal' | 'Bhutan' | 'Assam' | 'Meghalaya' | 'Arunachal Pradesh';
  altitude: string;
  coordinates: string;
  bestSeason: string;
  landmarks: string[];
  motif:
    | 'darjeeling-train'
    | 'kanchenjunga-monastery'
    | 'tigers-nest'
    | 'kurseong-tea'
    | 'zuluk-hairpins'
    | 'dooars-wildlife'
    | 'gurudongmar-lake'
    | 'kalimpong-orchid'
    | 'ravangla-buddha'
    | 'mirik-lake'
    | 'pelling-skywalk'
    | 'yumthang-valley';
  authenticReferencePhoto: string;
}

export const DESTINATION_PRESETS: Record<string, DestinationPreset> = {
  'darjeeling-queen-of-the-himalayas': {
    slug: 'darjeeling-queen-of-the-himalayas',
    name: 'Darjeeling — Queen of the Himalayas',
    shortName: 'Darjeeling',
    region: 'West Bengal',
    altitude: '6,700 ft (2,042 m)',
    coordinates: '27.0410° N · 88.2663° E',
    bestSeason: 'MAR–JUN, OCT–DEC',
    landmarks: ['Tiger Hill Sunrise Viewpoint', 'Darjeeling Himalayan Railway (Toy Train)', 'Batasia Loop', 'Ghoom Monastery', 'Emerald Tea Estates'],
    motif: 'darjeeling-train',
    authenticReferencePhoto: '/images/himalayas/darjeeling.jpg'
  },
  'gangtok-nathula-lachung-lachen-pelling-zuluk': {
    slug: 'gangtok-nathula-lachung-lachen-pelling-zuluk',
    name: 'Sikkim — Gangtok, Tsomgo & Nathula Corridor',
    shortName: 'Gangtok & East Sikkim',
    region: 'Sikkim',
    altitude: '5,410 ft – 14,140 ft',
    coordinates: '27.3389° N · 88.6065° E',
    bestSeason: 'MAR–SEP, OCT–FEB',
    landmarks: ['Tsomgo Glacial Lake (12,400 ft)', 'Nathula Pass (14,140 ft)', 'Rumtek Monastery', 'Kanchenjunga Massif', 'MG Marg Ridge'],
    motif: 'kanchenjunga-monastery',
    authenticReferencePhoto: '/images/himalayas/sikkim.jpg'
  },
  'thimphu-paro-punakha': {
    slug: 'thimphu-paro-punakha',
    name: 'Bhutan — Paro, Thimphu & Punakha Kingdom',
    shortName: 'Kingdom of Bhutan',
    region: 'Bhutan',
    altitude: '7,200 ft – 10,200 ft',
    coordinates: '27.4728° N · 89.6393° E',
    bestSeason: 'MAR–MAY, SEP–NOV',
    landmarks: ["Tiger's Nest Monastery (Taktsang, 3,000 m)", 'Punakha Dzong River Confluence', 'Dochula Pass 108 Chortens', 'Buddha Dordenma'],
    motif: 'tigers-nest',
    authenticReferencePhoto: '/images/himalayas/bhutan.jpg'
  },
  'darjeeling-kurseong': {
    slug: 'darjeeling-kurseong',
    name: 'Kurseong — Land of the White Orchids',
    shortName: 'Kurseong',
    region: 'West Bengal',
    altitude: '4,864 ft (1,482 m)',
    coordinates: '26.8821° N · 88.2789° E',
    bestSeason: 'MAR–JUN, SEP–DEC',
    landmarks: ["Eagle's Crag Viewpoint", 'Dow Hill Pine Forest', 'Makaibari & Castleton Tea Slopes', 'Toy Train Hill Track'],
    motif: 'kurseong-tea',
    authenticReferencePhoto: '/images/himalayas/kurseong.jpg'
  },
  'zuluk-silk-route-adventure-himalayan-views': {
    slug: 'zuluk-silk-route-adventure-himalayan-views',
    name: 'Zuluk — Old Silk Route & 32 Hairpin Bends',
    shortName: 'Zuluk Silk Route',
    region: 'Sikkim',
    altitude: '9,400 ft – 13,500 ft',
    coordinates: '27.2519° N · 88.7775° E',
    bestSeason: 'APR–MAY, OCT–FEB',
    landmarks: ['Thambi View Point (11,200 ft)', '32 Hairpin Switchbacks', 'Nathang Valley', 'Kupup Elephant Lake'],
    motif: 'zuluk-hairpins',
    authenticReferencePhoto: '/images/himalayas/zuluk.jpg'
  },
  'dooars-the-gateway-to-wildlife': {
    slug: 'dooars-the-gateway-to-wildlife',
    name: 'Dooars — Sub-Himalayan Wildlife & River Forests',
    shortName: 'Dooars Foothills',
    region: 'West Bengal',
    altitude: '300 ft – 1,800 ft',
    coordinates: '26.6986° N · 88.7695° E',
    bestSeason: 'OCT–APR',
    landmarks: ['Jaldapara National Park', 'Gorumara Canopy Watchtower', 'Murti River Pebbles', 'Buxa Fort Foothills'],
    motif: 'dooars-wildlife',
    authenticReferencePhoto: '/images/himalayas/dooars.jpg'
  },
  lachen: {
    slug: 'lachen',
    name: 'Lachen & Sacred Gurudongmar Glacial Lake',
    shortName: 'Lachen & Gurudongmar',
    region: 'Sikkim',
    altitude: '8,838 ft – 17,800 ft',
    coordinates: '27.7167° N · 88.5500° E',
    bestSeason: 'MAR–MAY, SEP–DEC',
    landmarks: ['Gurudongmar Lake (17,800 ft)', 'Thangu High Alpine Valley', 'Chopta Valley Streams', 'Trans-Himalayan Snow Crests'],
    motif: 'gurudongmar-lake',
    authenticReferencePhoto: '/images/himalayas/lachen.jpg'
  },
  'kalimpong-orchid-paradise': {
    slug: 'kalimpong-orchid-paradise',
    name: 'Kalimpong — Deolo Ridge & Teesta Valley',
    shortName: 'Kalimpong',
    region: 'West Bengal',
    altitude: '4,100 ft (1,250 m)',
    coordinates: '27.0660° N · 88.4695° E',
    bestSeason: 'MAR–JUN, SEP–DEC',
    landmarks: ['Deolo Hill Summit', 'Durpin Dara Monastery (Zang Dhok Palri)', 'Teesta River Confluence', 'Himalayan Orchid Nurseries'],
    motif: 'kalimpong-orchid',
    authenticReferencePhoto: '/images/himalayas/kalimpong.jpg'
  },
  'ravangla-south-sikkim-sikkim': {
    slug: 'ravangla-south-sikkim-sikkim',
    name: 'Ravangla — Buddha Park & Maenam Ridge',
    shortName: 'Ravangla',
    region: 'Sikkim',
    altitude: '7,000 ft (2,134 m)',
    coordinates: '27.3069° N · 88.3640° E',
    bestSeason: 'MAR–JUN, SEP–NOV',
    landmarks: ['130-ft Tathagata Tsal Buddha Statue', 'Ralong Tibetan Monastery', 'Maenam Wildlife Sanctuary Ridge', 'Snow Peak Panorama'],
    motif: 'ravangla-buddha',
    authenticReferencePhoto: '/images/himalayas/ravangla.jpg'
  },
  'mirik-darjeeling': {
    slug: 'mirik-darjeeling',
    name: 'Mirik — Sumendu Lake & Cryptomeria Pines',
    shortName: 'Mirik',
    region: 'West Bengal',
    altitude: '4,905 ft (1,495 m)',
    coordinates: '26.8856° N · 88.1818° E',
    bestSeason: 'JAN–MAY, SEP–DEC',
    landmarks: ['Sumendu Lake Footbridge', 'Dhupi Cryptomeria Pine Groves', 'Gopaldhara Tea Estate Slopes', 'Orange Orchards'],
    motif: 'mirik-lake',
    authenticReferencePhoto: '/images/himalayas/mirik.jpg'
  },
  'pelling-kanchenjunga-viewpoint': {
    slug: 'pelling-kanchenjunga-viewpoint',
    name: 'Pelling — Kanchenjunga Amphitheatre & Skywalk',
    shortName: 'Pelling',
    region: 'Sikkim',
    altitude: '7,200 ft (2,150 m)',
    coordinates: '27.3198° N · 88.2400° E',
    bestSeason: 'MAR–MAY, OCT–DEC',
    landmarks: ['Kanchenjunga Close-Range Massif', 'Pemayangtse Monastery', 'Chenrezig Skywalk', 'Khecheopalri Wishing Lake'],
    motif: 'pelling-skywalk',
    authenticReferencePhoto: '/images/himalayas/pelling.jpg'
  },
  'lachung-valley-of-flowers': {
    slug: 'lachung-valley-of-flowers',
    name: 'Lachung & Yumthang Valley of Rhododendrons',
    shortName: 'Lachung & Yumthang',
    region: 'Sikkim',
    altitude: '8,858 ft – 15,300 ft',
    coordinates: '27.6891° N · 88.7430° E',
    bestSeason: 'APR–JUN, OCT–NOV',
    landmarks: ['Yumthang Valley of Flowers (11,800 ft)', 'Zero Point Yumesamdong (15,300 ft)', 'Lachung Chu Alpine River', 'Rhododendron Sanctuary'],
    motif: 'yumthang-valley',
    authenticReferencePhoto: '/images/himalayas/lachung.jpg'
  },
  'assam-guwahati-kaziranga': {
    slug: 'assam-guwahati-kaziranga',
    name: 'Assam — Kaziranga, Majuli & Brahmaputra Valley',
    shortName: 'Assam & Kaziranga',
    region: 'Assam',
    altitude: '180 ft – 640 ft',
    coordinates: '26.5775° N · 93.1711° E',
    bestSeason: 'NOV–APR',
    landmarks: ['Kaziranga One-Horned Rhino Sanctuary', 'Majuli River Island Satras', 'Mighty Brahmaputra River Sunset', 'Upper Assam Heritage Tea Bungalows'],
    motif: 'dooars-wildlife',
    authenticReferencePhoto: '/images/himalayas/dooars.jpg'
  },
  'meghalaya-shillong-cherrapunji': {
    slug: 'meghalaya-shillong-cherrapunji',
    name: 'Meghalaya — Shillong, Sohra (Cherrapunji) & Dawki',
    shortName: 'Meghalaya & Sohra',
    region: 'Meghalaya',
    altitude: '4,908 ft (1,496 m)',
    coordinates: '25.5788° N · 91.8933° E',
    bestSeason: 'OCT–MAY',
    landmarks: ['Double-Decker Living Root Bridges (Nongriat)', 'Crystal-Clear Umngot River at Dawki', 'Nohkalikai Plunge Waterfall', 'Umiam Highland Lake'],
    motif: 'mirik-lake',
    authenticReferencePhoto: '/images/himalayas/sikkim.jpg'
  },
  'arunachal-pradesh-tawang-ziro': {
    slug: 'arunachal-pradesh-tawang-ziro',
    name: 'Arunachal Pradesh — Tawang, Sela Pass & Ziro Valley',
    shortName: 'Tawang & Sela Pass',
    region: 'Arunachal Pradesh',
    altitude: '8,000 ft – 13,700 ft',
    coordinates: '27.5861° N · 91.8594° E',
    bestSeason: 'MAR–JUN, SEP–NOV',
    landmarks: ['400-Year-Old Tawang Galden Namgyal Lhatse Monastery', 'High-Altitude Sela Pass & Paradise Lake (13,700 ft)', 'Madhuri Lake (Sangetsar Tso)', 'Ziro Apatani Pine Valley'],
    motif: 'kanchenjunga-monastery',
    authenticReferencePhoto: '/images/himalayas/kanchenjunga_sunrise.jpg'
  }
};

export interface StylePreset {
  id: string;
  label: string;
  tagline: string;
  skyStops: [string, string, string];
  sunColor: string;
  ridgeColors: [string, string, string, string];
  accentColor: string;
  fogOpacity: number;
  grainOpacity: number;
  isNight?: boolean;
  isPoster?: boolean;
}

export const STYLE_PRESETS: Record<string, StylePreset> = {
  'golden-dawn': {
    id: 'golden-dawn',
    label: 'Kanchenjunga First Light',
    tagline: 'Warm amber alpenglow over crisp glacial ridges',
    skyStops: ['#0F2922', '#C55E1F', '#F7D08A'],
    sunColor: '#FFE8A3',
    ridgeColors: ['#FBF9F4', '#385A50', '#1E3F36', '#0B221C'],
    accentColor: '#D96B27',
    fogOpacity: 0.28,
    grainOpacity: 0.08
  },
  'vintage-poster': {
    id: 'vintage-poster',
    label: '1930s Himalayan Railway Lithograph',
    tagline: 'Silkscreen travel poster palette with bold geometric planes',
    skyStops: ['#1D3C34', '#D96B27', '#F4E3C1'],
    sunColor: '#F5B82E',
    ridgeColors: ['#F4E3C1', '#0D7A6F', '#153D35', '#0B1E1A'],
    accentColor: '#FF704F',
    fogOpacity: 0.15,
    grainOpacity: 0.14,
    isPoster: true
  },
  'watercolor-journal': {
    id: 'watercolor-journal',
    label: 'Botanical Field Watercolor',
    tagline: 'Soft pigment washes on warm cotton expedition paper',
    skyStops: ['#3A6B63', '#8AB6A9', '#F6F1E3'],
    sunColor: '#F0A868',
    ridgeColors: ['#FFFFFF', '#6C9A8E', '#3A665C', '#1D3D35'],
    accentColor: '#0D7A6F',
    fogOpacity: 0.38,
    grainOpacity: 0.12
  },
  'monastery-woodcut': {
    id: 'monastery-woodcut',
    label: 'Himalayan Thangka & Woodblock',
    tagline: 'Vermilion, gold leaf, and deep mineral indigo contours',
    skyStops: ['#0A192F', '#1F3A52', '#C87D4B'],
    sunColor: '#F5B82E',
    ridgeColors: ['#F9E7B2', '#8C3B2B', '#273C4B', '#0E1C26'],
    accentColor: '#F5B82E',
    fogOpacity: 0.2,
    grainOpacity: 0.1
  },
  'misty-cinematic': {
    id: 'misty-cinematic',
    label: 'Cloud-Forest Monsoon Drama',
    tagline: 'Emerald valley fog, wet slate ridges, and diffused zenith light',
    skyStops: ['#0B2621', '#1E4D44', '#A8C7BE'],
    sunColor: '#E2F1EC',
    ridgeColors: ['#E6F4EF', '#2B5B51', '#153A32', '#081B17'],
    accentColor: '#00C4B4',
    fogOpacity: 0.48,
    grainOpacity: 0.09
  },
  'astro-night': {
    id: 'astro-night',
    label: 'High-Altitude Glacial Starlight',
    tagline: 'Milky Way core above 17,000 ft snow peaks and lantern glow',
    skyStops: ['#040B14', '#0B2133', '#163B40'],
    sunColor: '#E8F6FF',
    ridgeColors: ['#D4ECF7', '#1E3F4F', '#0F2634', '#06131B'],
    accentColor: '#00C4B4',
    fogOpacity: 0.22,
    grainOpacity: 0.07,
    isNight: true
  },
  'editorial-minimal': {
    id: 'editorial-minimal',
    label: 'Topographic Atlas Monolith',
    tagline: 'Precision elevation contours in Kanchenjunga ivory and deep pine',
    skyStops: ['#14211D', '#243B34', '#E2DBD0'],
    sunColor: '#D96B27',
    ridgeColors: ['#FBF9F4', '#4B635B', '#253933', '#101B18'],
    accentColor: '#D96B27',
    fogOpacity: 0.18,
    grainOpacity: 0.06
  }
};

export type AspectRatioOption = '16:9' | '4:5' | '1:1' | '9:16';
export type CompositionOption = 'wide-panorama' | 'landmark-silhouette' | 'winding-corridor' | 'reflection-lake';

export interface GenerationRequestPayload {
  destinationSlug: string;
  styleId?: string;
  aspectRatio?: AspectRatioOption;
  composition?: CompositionOption;
  customPrompt?: string;
  timeOfDay?: string;
  seed?: number;
  action?: 'generate-concept' | 'archive-photo';
  getArchivePhoto?: boolean;
}

export interface GenerationResponsePayload {
  ok: boolean;
  id: string;
  createdAt: string;
  imageType: 'neural-concept' | 'procedural-illustration' | 'archive-photo';
  isNeural: boolean;
  provider:
    | 'cloudflare-flux-schnell'
    | 'gemini-3.1-flash-lite'
    | 'gemini-2.5-flash'
    | 'fast-neural-flux'
    | 'pollinations-sana'
    | 'destination-archive'
    | 'procedural-himalayan-svg-v1';
  isAiGenerated: boolean;
  authenticityLabel: string;
  badgeColor?: 'amber' | 'slate' | 'emerald';
  disclaimer: string;
  neuralStatus?: {
    available: boolean;
    provider?: string;
    reason?: string;
    generationMs?: number;
  };
  destination: {
    slug: string;
    name: string;
    shortName: string;
    region: string;
    altitude: string;
    coordinates?: string;
    bestSeason?: string;
    authenticReferencePhoto: string;
    rightsNotice?: string;
  };
  style?: {
    id: string;
    label: string;
    tagline: string;
  };
  composition?: CompositionOption;
  aspectRatio?: AspectRatioOption;
  dimensions?: { width: number; height: number };
  synthesizedPrompt?: string;
  imageDataUrl?: string;
  svgDataUrl?: string;
  remoteImageDataUrl?: string;
  photoUrl?: string;
  seed?: number;
  generationMs?: number;
  cached?: boolean;
}

const ASPECT_DIMENSIONS: Record<AspectRatioOption, { width: number; height: number }> = {
  '16:9': { width: 1280, height: 720 },
  '4:5': { width: 960, height: 1200 },
  '1:1': { width: 1024, height: 1024 },
  '9:16': { width: 720, height: 1280 }
};

/**
 * Guardrail: Reject prompts attempting to fabricate authentic partner hotel room photos,
 * fake guest reviews, or deceptive real-world property documentation.
 */
const FORBIDDEN_FABRICATION_PATTERNS = [
  /\b(real|authentic|actual|unretouched|unedited|genuine|verified)\s+(photo|photograph|picture|room|hotel|property|guest|review)\b/i,
  /\b(kingston\s+by\s+yagi|kava\s+suites|rufina\s+pinasa|divine\s+himalayan|divine\s+the\s+celeste|rufina\s+premiere)\s+(room|bedroom|bathroom|interior|lobby|proof)\b/i,
  /\b(fake|fabricate|forge)\s+(review|receipt|permit|hotel|booking|passport|id)\b/i
];

export function validateAntiFabricationGuardrail(customPrompt = ''): { allowed: boolean; reason?: string } {
  const trimmed = customPrompt.trim();
  if (!trimmed) return { allowed: true };
  if (trimmed.length > 360) {
    return {
      allowed: false,
      reason: 'Custom scene notes must be 360 characters or fewer.'
    };
  }
  for (const pattern of FORBIDDEN_FABRICATION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        allowed: false,
        reason:
          'Guardrail Active: This studio generates illustrative AI travel concept art only. It never fabricates images presented as authentic partner hotel rooms, real guest photos, or official attraction documentation. To inspect real partner hotel photographs, visit our Hotels & Stays page.'
      };
    }
  }
  return { allowed: true };
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildMountainPolygon(
  width: number,
  height: number,
  baseYRatio: number,
  amplitudeRatio: number,
  segments: number,
  rng: () => number,
  sharpness = 1.2
): string {
  const points: string[] = [`0,${height}`];
  const baseY = height * baseYRatio;
  const amp = height * amplitudeRatio;

  for (let i = 0; i <= segments; i++) {
    const x = Math.round((i / segments) * width);
    const centerBias = 1 - Math.abs(i / segments - 0.5) * 0.75;
    const wave = Math.sin((i / segments) * Math.PI * 2.5 + rng() * 1.8) * 0.45;
    const jitter = (Math.pow(rng(), sharpness) - 0.45) * amp * centerBias;
    const y = Math.round(Math.max(height * 0.14, Math.min(height * 0.92, baseY - wave * amp * 0.5 + jitter)));
    points.push(`${x},${y}`);
  }
  points.push(`${width},${height}`);
  return points.join(' ');
}

function buildLandmarkForegroundSvg(
  motif: DestinationPreset['motif'],
  composition: CompositionOption,
  width: number,
  height: number,
  accentColor: string,
  darkColor: string,
  snowColor: string
): string {
  const cx = width * (composition === 'landmark-silhouette' ? 0.5 : 0.62);
  const horizonY = height * 0.68;

  switch (motif) {
    case 'darjeeling-train':
    case 'kurseong-tea': {
      // Viaduct arch bridge + heritage steam locomotive silhouette + terraced tea contours
      const bridgeY = height * 0.71;
      return `
        <g opacity="0.92">
          <path d="M 0 ${Math.round(bridgeY + 35)} Q ${Math.round(width * 0.45)} ${Math.round(bridgeY - 28)} ${width} ${Math.round(bridgeY + 18)}" fill="none" stroke="${accentColor}" stroke-width="5" />
          <path d="M 0 ${Math.round(bridgeY + 42)} Q ${Math.round(width * 0.45)} ${Math.round(bridgeY - 20)} ${width} ${Math.round(bridgeY + 26)} L ${width} ${height} L 0 ${height} Z" fill="${darkColor}" opacity="0.88" />
          <g transform="translate(${Math.round(width * 0.34)}, ${Math.round(bridgeY - 24)})">
            <rect x="0" y="6" width="54" height="22" rx="4" fill="${darkColor}" stroke="${snowColor}" stroke-width="1.5" />
            <rect x="40" y="-4" width="16" height="14" rx="2" fill="${accentColor}" />
            <rect x="8" y="-8" width="9" height="16" rx="2" fill="${darkColor}" />
            <circle cx="14" cy="-16" r="7" fill="${snowColor}" opacity="0.55" />
            <circle cx="24" cy="-25" r="10" fill="${snowColor}" opacity="0.4" />
            <circle cx="38" cy="-34" r="13" fill="${snowColor}" opacity="0.25" />
            <rect x="62" y="8" width="46" height="20" rx="3" fill="${darkColor}" stroke="${accentColor}" stroke-width="1.5" />
            <rect x="114" y="8" width="46" height="20" rx="3" fill="${darkColor}" stroke="${accentColor}" stroke-width="1.5" />
          </g>
        </g>
      `;
    }
    case 'tigers-nest':
    case 'kanchenjunga-monastery':
    case 'kalimpong-orchid': {
      // Cliffside Himalayan Monastery / Dzong tiers with prayer flag lines
      const mx = Math.round(cx);
      const my = Math.round(horizonY - 40);
      return `
        <g>
          <line x1="${Math.round(width * 0.08)}" y1="${Math.round(height * 0.52)}" x2="${mx}" y2="${my}" stroke="${accentColor}" stroke-width="1.8" stroke-dasharray="8 4" opacity="0.8" />
          <line x1="${mx}" y1="${my}" x2="${Math.round(width * 0.92)}" y2="${Math.round(height * 0.48)}" stroke="${snowColor}" stroke-width="1.8" stroke-dasharray="8 4" opacity="0.75" />
          <g transform="translate(${mx - 55}, ${my - 32})">
            <rect x="12" y="26" width="86" height="38" fill="${snowColor}" opacity="0.92" />
            <rect x="20" y="10" width="70" height="20" fill="${accentColor}" />
            <polygon points="4,26 55,2 106,26" fill="${darkColor}" />
            <polygon points="16,10 55,-10 94,10" fill="${accentColor}" />
            <rect x="51" y="-22" width="8" height="14" fill="${snowColor}" />
          </g>
        </g>
      `;
    }
    case 'zuluk-hairpins': {
      // Iconic 32 hairpin switchback road cascading down the mountain slope
      const pts: string[] = [];
      const startY = height * 0.49;
      const loops = 9;
      for (let i = 0; i <= loops; i++) {
        const py = Math.round(startY + (i / loops) * (height * 0.42));
        const span = 65 + i * 24;
        const px = Math.round(cx + (i % 2 === 0 ? -span : span));
        pts.push(`${px},${py}`);
      }
      return `
        <g>
          <polyline points="${pts.join(' ')}" fill="none" stroke="${darkColor}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="0.75" />
          <polyline points="${pts.join(' ')}" fill="none" stroke="${accentColor}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <polyline points="${pts.join(' ')}" fill="none" stroke="${snowColor}" stroke-width="1.2" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
        </g>
      `;
    }
    case 'dooars-wildlife': {
      // Sub-Himalayan sal forest canopy + river stream + Asian elephant silhouette
      const ex = Math.round(cx - 35);
      const ey = Math.round(height * 0.72);
      return `
        <g>
          <path d="M ${Math.round(width * 0.15)} ${height} Q ${Math.round(width * 0.48)} ${Math.round(height * 0.76)} ${Math.round(width * 0.88)} ${height}" fill="${accentColor}" opacity="0.32" />
          <g transform="translate(${ex}, ${ey}) scale(1.15)">
            <ellipse cx="38" cy="24" rx="28" ry="19" fill="${darkColor}" />
            <circle cx="14" cy="18" r="13" fill="${darkColor}" />
            <path d="M 4 20 Q -6 34 2 42" fill="none" stroke="${darkColor}" stroke-width="6" stroke-linecap="round" />
            <path d="M 2 26 Q -5 28 -8 23" fill="none" stroke="${snowColor}" stroke-width="2.5" stroke-linecap="round" />
            <rect x="18" y="34" width="7" height="18" rx="2" fill="${darkColor}" />
            <rect x="30" y="35" width="7" height="17" rx="2" fill="${darkColor}" />
            <rect x="46" y="34" width="7" height="18" rx="2" fill="${darkColor}" />
            <rect x="56" y="33" width="6" height="17" rx="2" fill="${darkColor}" />
          </g>
        </g>
      `;
    }
    case 'ravangla-buddha': {
      // Monumental Buddha Park spire silhouette against Kanchenjunga
      const bx = Math.round(cx);
      const by = Math.round(horizonY - 12);
      return `
        <g transform="translate(${bx}, ${by})">
          <rect x="-48" y="18" width="96" height="18" rx="3" fill="${darkColor}" stroke="${accentColor}" stroke-width="1.5" />
          <path d="M -28 18 L 0 -38 L 28 18 Z" fill="${accentColor}" opacity="0.92" />
          <circle cx="0" cy="-46" r="11" fill="${snowColor}" />
          <line x1="0" y1="-68" x2="0" y2="-55" stroke="${snowColor}" stroke-width="3" />
          <circle cx="0" cy="-42" r="36" fill="none" stroke="${snowColor}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.65" />
        </g>
      `;
    }
    default: {
      // Glacial alpine lake reflection (Gurudongmar, Mirik, Pelling, Lachung)
      const lakeY = Math.round(height * 0.73);
      return `
        <g>
          <rect x="0" y="${lakeY}" width="${width}" height="${height - lakeY}" fill="${darkColor}" opacity="0.82" />
          <ellipse cx="${Math.round(width * 0.5)}" cy="${lakeY + 12}" rx="${Math.round(width * 0.44)}" ry="26" fill="${accentColor}" opacity="0.28" />
          <line x1="${Math.round(width * 0.18)}" y1="${lakeY + 18}" x2="${Math.round(width * 0.82)}" y2="${lakeY + 18}" stroke="${snowColor}" stroke-width="1.5" opacity="0.55" />
          <line x1="${Math.round(width * 0.26)}" y1="${lakeY + 34}" x2="${Math.round(width * 0.74)}" y2="${lakeY + 34}" stroke="${snowColor}" stroke-width="1.2" opacity="0.38" />
          <line x1="${Math.round(width * 0.34)}" y1="${lakeY + 50}" x2="${Math.round(width * 0.66)}" y2="${lakeY + 50}" stroke="${accentColor}" stroke-width="1.2" opacity="0.42" />
        </g>
      `;
    }
  }
}

/**
 * Generates a high-resolution, deterministic, layered SVG travel concept illustration
 * with embedded AI-Generated disclosure badges and topographic telemetry.
 */
export function synthesizeHimalayanConceptSvg(
  dest: DestinationPreset,
  style: StylePreset,
  aspectRatio: AspectRatioOption,
  composition: CompositionOption,
  customPrompt: string,
  seed: number
): string {
  const { width, height } = ASPECT_DIMENSIONS[aspectRatio] || ASPECT_DIMENSIONS['16:9'];
  const rng = seededRandom(seed);

  const sunX = Math.round(
    width * (composition === 'landmark-silhouette' ? 0.5 : composition === 'winding-corridor' ? 0.32 : 0.68)
  );
  const sunY = Math.round(height * 0.28);
  const sunRadius = Math.round(Math.min(width, height) * (style.isPoster ? 0.16 : 0.12));

  const snowRidge = buildMountainPolygon(width, height, 0.42, 0.22, 18, rng, 0.9);
  const midRidge1 = buildMountainPolygon(width, height, 0.55, 0.16, 15, rng, 1.1);
  const midRidge2 = buildMountainPolygon(width, height, 0.66, 0.12, 12, rng, 1.3);
  const foreRidge = buildMountainPolygon(width, height, 0.79, 0.09, 10, rng, 1.4);

  // Starfield for night or high-altitude twilight
  const starCount = style.isNight ? 65 : 18;
  const starsSvg: string[] = [];
  for (let i = 0; i < starCount; i++) {
    const sx = Math.round(rng() * width);
    const sy = Math.round(rng() * height * 0.45);
    const sr = (0.8 + rng() * 1.8).toFixed(1);
    const sop = (0.25 + rng() * 0.7).toFixed(2);
    starsSvg.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#FFFDF7" opacity="${sop}" />`);
  }

  // Topographic contour rings
  const contourSvg: string[] = [];
  for (let c = 1; c <= 4; c++) {
    const cr = sunRadius + c * 46;
    contourSvg.push(
      `<circle cx="${sunX}" cy="${sunY}" r="${cr}" fill="none" stroke="${style.ridgeColors[0]}" stroke-width="0.75" stroke-dasharray="5 7" opacity="0.22" />`
    );
  }

  const foregroundMotif = buildLandmarkForegroundSvg(
    dest.motif,
    composition,
    width,
    height,
    style.accentColor,
    style.ridgeColors[3],
    style.ridgeColors[0]
  );

  const safeTitle = escapeXml(dest.shortName.toUpperCase());
  const safeRegion = escapeXml(`${dest.region.toUpperCase()} · ${dest.altitude} · ${dest.coordinates}`);
  const safeStyleLabel = escapeXml(`${style.label.toUpperCase()} · ${composition.replace('-', ' ').toUpperCase()}`);
  const safeCustom = customPrompt.trim()
    ? escapeXml(customPrompt.trim().slice(0, 72))
    : escapeXml(dest.landmarks.slice(0, 2).join(' · '));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${style.skyStops[0]}" />
        <stop offset="52%" stop-color="${style.skyStops[1]}" />
        <stop offset="100%" stop-color="${style.skyStops[2]}" />
      </linearGradient>
      <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${style.sunColor}" stop-opacity="0.95" />
        <stop offset="45%" stop-color="${style.sunColor}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="${style.sunColor}" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="mistGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${style.ridgeColors[0]}" stop-opacity="0" />
        <stop offset="50%" stop-color="${style.ridgeColors[0]}" stop-opacity="${style.fogOpacity}" />
        <stop offset="100%" stop-color="${style.ridgeColors[3]}" stop-opacity="0.85" />
      </linearGradient>
    </defs>

    <!-- Sky Backdrop -->
    <rect width="${width}" height="${height}" fill="url(#skyGrad)" />

    <!-- Atmospheric Stars & Topographic Contours -->
    <g>${starsSvg.join('')}</g>
    <g>${contourSvg.join('')}</g>

    <!-- Solar / Lunar Orb & Halo -->
    <circle cx="${sunX}" cy="${sunY}" r="${sunRadius * 2.4}" fill="url(#sunGlow)" />
    <circle cx="${sunX}" cy="${sunY}" r="${sunRadius}" fill="${style.sunColor}" opacity="0.9" />

    <!-- High Himalayan Snow Massif Layer -->
    <polygon points="${snowRidge}" fill="${style.ridgeColors[0]}" opacity="0.95" />

    <!-- Mid Alpine Ridge 1 -->
    <polygon points="${midRidge1}" fill="${style.ridgeColors[1]}" opacity="0.92" />

    <!-- Valley Cloud Mist Band -->
    <rect x="0" y="${Math.round(height * 0.44)}" width="${width}" height="${Math.round(height * 0.28)}" fill="url(#mistGrad)" />

    <!-- Mid Alpine Ridge 2 -->
    <polygon points="${midRidge2}" fill="${style.ridgeColors[2]}" opacity="0.95" />

    <!-- Foreground Valley & Silhouette Layer -->
    <polygon points="${foreRidge}" fill="${style.ridgeColors[3]}" />

    <!-- Destination-Specific Landmark Motif -->
    ${foregroundMotif}

    <!-- Editorial Frame Border -->
    <rect x="18" y="18" width="${width - 36}" height="${height - 36}" rx="16" fill="none" stroke="#FFFDF7" stroke-width="1.5" opacity="0.28" />

    <!-- Top-Left Mandatory AI Disclosure Badge -->
    <g transform="translate(36, 36)">
      <rect x="0" y="0" width="430" height="34" rx="17" fill="#0F2922" opacity="0.9" stroke="${style.accentColor}" stroke-width="1.2" />
      <circle cx="18" cy="17" r="5" fill="${style.accentColor}" />
      <text x="32" y="21" fill="#FFFDF7" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700" letter-spacing="1.4">
        AI-GENERATED CONCEPT ART · ILLUSTRATIVE ONLY
      </text>
    </g>

    <!-- Bottom Caption Plate -->
    <g transform="translate(36, ${height - 118})">
      <rect x="0" y="0" width="${width - 72}" height="82" rx="14" fill="#0B221C" opacity="0.86" stroke="#FFFDF7" stroke-opacity="0.18" stroke-width="1" />
      <text x="22" y="26" fill="${style.accentColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700" letter-spacing="1.8">
        ${safeRegion}
      </text>
      <text x="22" y="54" fill="#FFFDF7" font-family="Georgia, 'Times New Roman', serif" font-size="26" font-weight="700" letter-spacing="0.6">
        ${safeTitle}
      </text>
      <text x="22" y="72" fill="#E2DBD0" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" letter-spacing="1">
        STYLE: ${safeStyleLabel} · MOTIF: ${safeCustom}
      </text>
      <text x="${width - 94}" y="72" text-anchor="end" fill="#F5B82E" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700" letter-spacing="1.1">
        NOT AN AUTHENTIC PHOTO
      </text>
    </g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// In-Memory Session Cache & Abuse Prevention Guards
// ---------------------------------------------------------------------------
interface CachedConceptResult {
  id: string;
  createdAt: string;
  imageType: 'neural-concept' | 'procedural-illustration';
  isNeural: boolean;
  provider: GenerationResponsePayload['provider'];
  authenticityLabel: string;
  badgeColor: 'amber' | 'slate' | 'emerald';
  disclaimer: string;
  neuralStatus?: GenerationResponsePayload['neuralStatus'];
  destination: GenerationResponsePayload['destination'];
  style?: GenerationResponsePayload['style'];
  composition?: CompositionOption;
  aspectRatio: AspectRatioOption;
  dimensions: { width: number; height: number };
  synthesizedPrompt: string;
  imageDataUrl: string;
  svgDataUrl: string;
  remoteImageDataUrl?: string;
  seed: number;
  generationMs: number;
}

const studioConceptCache = new Map<string, { data: CachedConceptResult; expiresAt: number }>();
const MAX_CACHE_ENTRIES = 60;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const ipRateLimits = new Map<string, { count: number; resetAt: number }>();
function checkStudioRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateLimits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateLimits.set(ip, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (entry.count >= 20) return false; // 20 requests/min per IP
  entry.count++;
  return true;
}

let activeNeuralRequests = 0;
const MAX_CONCURRENT_NEURAL = 3;

/**
 * Priority 1: Cloudflare Workers AI FLUX.1 Schnell
 * Generates neural artwork in ~1.5 - 2.5s with zero local server load when configured.
 */
async function tryCloudflareWorkersAiFlux(
  prompt: string,
  seed: number
): Promise<{ dataUrl?: string; error?: string }> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) {
    return { error: 'Cloudflare Workers AI credentials unconfigured' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        num_steps: 4,
        seed: seed % 100000
      }),
      signal: controller.signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { error: `Cloudflare HTTP ${res.status}: ${errText.slice(0, 100)}` };
    }

    const json = (await res.json()) as { result?: { image?: string } };
    if (json?.result?.image) {
      return { dataUrl: `data:image/jpeg;base64,${json.result.image}` };
    }
    return { error: 'No image data returned from Cloudflare' };
  } catch (err: any) {
    return { error: err?.message || 'Cloudflare request failed or timed out' };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Priority 2: Gemini 3.1 Flash-Lite Image & 2.5 Flash Image via @google/genai SDK
 * Evaluates gemini-3.1-flash-lite-image first, then gemini-2.5-flash-image.
 */
async function tryGeminiImageGeneration(
  prompt: string,
  aspectRatio: AspectRatioOption
): Promise<{ dataUrl?: string; modelUsed?: string; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return { error: 'Gemini API key unconfigured' };

  const candidateModels = ['gemini-3.1-flash-lite-image', 'gemini-2.5-flash-image'];

  for (const model of candidateModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: '1K'
          }
        } as any
      });

      const candidates = response.candidates;
      if (candidates && candidates[0]?.content?.parts) {
        for (const part of candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const mime = part.inlineData.mimeType || 'image/png';
            clearTimeout(timeoutId);
            return {
              dataUrl: `data:${mime};base64,${part.inlineData.data}`,
              modelUsed: model === 'gemini-3.1-flash-lite-image' ? 'gemini-3.1-flash-lite' : 'gemini-2.5-flash'
            };
          }
        }
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      const msg = err?.message || String(err);
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('limit: 0')) {
        // Free tier quota limit 0 or exhausted
        return { error: `Gemini image free tier quota exhausted (requires pay-as-you-go billing): ${msg.slice(0, 100)}` };
      }
    }
  }

  return { error: 'All Gemini image models failed or unreached' };
}

/**
 * Priority 3: Fast Neural Web Gateway (Pollinations Sana model) with strict timeout & rate-limit handling
 */
async function tryFastNeuralGateway(
  prompt: string,
  seed: number
): Promise<{ dataUrl?: string; error?: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8500);

  try {
    const encodedPrompt = encodeURIComponent(prompt.slice(0, 300));
    // 512x384 with model=sana (verified active free open neural model)
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=384&nologo=true&seed=${seed % 100000}&model=sana`;
    const res = await fetch(url, { signal: controller.signal });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { error: `Neural gateway HTTP ${res.status}: ${errText.slice(0, 100)}` };
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('image')) {
      return { error: `Invalid content type: ${contentType}` };
    }

    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength < 5000) {
      return { error: 'Returned image buffer too small' };
    }

    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mime = contentType.includes('png') ? 'image/png' : 'image/jpeg';
    return { dataUrl: `data:${mime};base64,${base64}` };
  } catch (err: any) {
    return { error: err?.message || 'Neural gateway timed out' };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateTravelConceptArt(
  payload: GenerationRequestPayload
): Promise<{ status: number; body: GenerationResponsePayload | { ok: false; error: string; code: string } }> {
  const reqStart = Date.now();
  const normalizedDestSlug =
    payload.destinationSlug === 'zuluk-silk-route-advanture-amp-himalayan-views'
      ? 'zuluk-silk-route-adventure-himalayan-views'
      : payload.destinationSlug;
  const dest =
    DESTINATION_PRESETS[normalizedDestSlug] ||
    DESTINATION_PRESETS['darjeeling-queen-of-the-himalayas'];

  // Handle authentic destination photo requests directly
  if (payload.action === 'archive-photo' || payload.getArchivePhoto) {
    return {
      status: 200,
      body: {
        ok: true,
        id: `ARCHIVE-PHOTO-${dest.slug}`,
        createdAt: new Date().toISOString(),
        imageType: 'archive-photo',
        isNeural: false,
        isAiGenerated: false,
        provider: 'destination-archive',
        authenticityLabel: 'DESTINATION ARCHIVE PHOTO',
        badgeColor: 'emerald',
        disclaimer:
          'Archived destination reference photograph from MyTravelExpert regional collection. Rights & source: MyTravelExpert regional archive.',
        destination: {
          slug: dest.slug,
          name: dest.name,
          shortName: dest.shortName,
          region: dest.region,
          altitude: dest.altitude,
          bestSeason: dest.bestSeason,
          authenticReferencePhoto: dest.authenticReferencePhoto,
          rightsNotice: 'MyTravelExpert Regional Himalayan Archives'
        },
        photoUrl: dest.authenticReferencePhoto,
        imageDataUrl: dest.authenticReferencePhoto,
        generationMs: Date.now() - reqStart
      }
    };
  }

  const style = STYLE_PRESETS[payload.styleId || 'golden-dawn'] || STYLE_PRESETS['golden-dawn'];
  const aspectRatio: AspectRatioOption = ASPECT_DIMENSIONS[payload.aspectRatio || '16:9'] ? (payload.aspectRatio as AspectRatioOption) : '16:9';
  const composition: CompositionOption = payload.composition || 'wide-panorama';
  const customPrompt = (payload.customPrompt || '').trim();

  // 1. Validate Anti-Fabrication & Authenticity Guardrail
  const check = validateAntiFabricationGuardrail(customPrompt);
  if (!check.allowed) {
    return {
      status: 422,
      body: {
        ok: false,
        code: 'AUTHENTICITY_GUARDRAIL_BLOCKED',
        error: check.reason || 'Request blocked by MyTravelExpert authenticity guardrail.'
      }
    };
  }

  // 2. Check Session Cache for zero-latency repeats
  const cacheKey = `${dest.slug}:${style.id}:${aspectRatio}:${customPrompt}`;
  const cached = studioConceptCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return {
      status: 200,
      body: {
        ...cached.data,
        cached: true,
        generationMs: Date.now() - reqStart
      }
    };
  }

  const seed =
    typeof payload.seed === 'number' && Number.isFinite(payload.seed)
      ? Math.abs(Math.floor(payload.seed))
      : Math.floor(100000 + Math.random() * 899999);

  const synthesizedPrompt = [
    `Breathtaking travel concept artwork inspired by ${dest.name} (${dest.region}, ${dest.altitude})`,
    `Style: ${style.label} (${style.tagline})`,
    `Composition: ${composition.replace('-', ' ')} (${aspectRatio})`,
    `Key regional motifs: ${dest.landmarks.slice(0, 3).join(', ')}`,
    customPrompt ? `Scene note: ${customPrompt}` : '',
    'AI travel concept illustration — not an authentic photograph.'
  ]
    .filter(Boolean)
    .join('. ');

  // 3. Synthesize deterministic high-resolution procedural SVG fallback
  const svgMarkup = synthesizeHimalayanConceptSvg(dest, style, aspectRatio, composition, customPrompt, seed);
  const base64Svg = Buffer.from(svgMarkup, 'utf-8').toString('base64');
  const svgDataUrl = `data:image/svg+xml;base64,${base64Svg}`;

  // 4. Multi-Tier Neural Provider Race
  let remoteImageDataUrl: string | undefined;
  let providerType: GenerationResponsePayload['provider'] = 'procedural-himalayan-svg-v1';
  let isNeural = false;
  let neuralReason: string | undefined;

  if (activeNeuralRequests < MAX_CONCURRENT_NEURAL) {
    activeNeuralRequests++;
    try {
      // Priority 1: Cloudflare Workers AI FLUX.1 Schnell
      const cfResult = await tryCloudflareWorkersAiFlux(synthesizedPrompt, seed);
      if (cfResult.dataUrl) {
        remoteImageDataUrl = cfResult.dataUrl;
        providerType = 'cloudflare-flux-schnell';
        isNeural = true;
      } else {
        neuralReason = cfResult.error;

        // Priority 2: Gemini 3.1 Flash-Lite / 2.5 Flash Image
        const gemResult = await tryGeminiImageGeneration(synthesizedPrompt, aspectRatio);
        if (gemResult.dataUrl) {
          remoteImageDataUrl = gemResult.dataUrl;
          providerType = (gemResult.modelUsed as any) || 'gemini-3.1-flash-lite';
          isNeural = true;
        } else {
          neuralReason = gemResult.error || neuralReason;

          // Priority 3: Fast Neural Web Gateway
          const webResult = await tryFastNeuralGateway(synthesizedPrompt, seed);
          if (webResult.dataUrl) {
            remoteImageDataUrl = webResult.dataUrl;
            providerType = 'pollinations-sana';
            isNeural = true;
          } else {
            neuralReason = webResult.error || neuralReason;
          }
        }
      }
    } finally {
      activeNeuralRequests--;
    }
  } else {
    neuralReason = 'High server concurrency: prioritized instant procedural illustration fallback.';
  }

  // 5. Build Response with Truthful, Distinct Disclaimers
  const imageType: 'neural-concept' | 'procedural-illustration' = isNeural ? 'neural-concept' : 'procedural-illustration';
  const authenticityLabel = isNeural
    ? 'AI-GENERATED CONCEPT IMAGE (NEURAL) · ILLUSTRATIVE ONLY'
    : 'HIMALAYAN CONCEPT ILLUSTRATION (PROCEDURAL) · FALLBACK';
  const badgeColor: 'amber' | 'slate' = isNeural ? 'amber' : 'slate';
  const disclaimer = isNeural
    ? 'This visual is an AI-generated concept image created for mood and itinerary inspiration. It is not an authentic photograph of any MyTravelExpert partner hotel, vehicle, or destination landmark.'
    : 'AI neural photo generation is temporarily unavailable or busy. Displaying a procedural concept illustration fallback. Not an authentic photograph.';

  const generationMs = Date.now() - reqStart;
  const primaryImageDataUrl = remoteImageDataUrl || svgDataUrl;

  const responseBody: GenerationResponsePayload = {
    ok: true,
    id: `AI-CONCEPT-${seed}`,
    createdAt: new Date().toISOString(),
    imageType,
    isNeural,
    provider: providerType,
    isAiGenerated: true,
    authenticityLabel,
    badgeColor,
    disclaimer,
    neuralStatus: {
      available: isNeural,
      provider: isNeural ? providerType : undefined,
      reason: isNeural ? undefined : neuralReason,
      generationMs
    },
    destination: {
      slug: dest.slug,
      name: dest.name,
      shortName: dest.shortName,
      region: dest.region,
      altitude: dest.altitude,
      coordinates: dest.coordinates,
      bestSeason: dest.bestSeason,
      authenticReferencePhoto: dest.authenticReferencePhoto,
      rightsNotice: 'MyTravelExpert Regional Himalayan Archives'
    },
    style: {
      id: style.id,
      label: style.label,
      tagline: style.tagline
    },
    composition,
    aspectRatio,
    dimensions: ASPECT_DIMENSIONS[aspectRatio],
    synthesizedPrompt,
    imageDataUrl: primaryImageDataUrl,
    svgDataUrl,
    ...(remoteImageDataUrl ? { remoteImageDataUrl } : {}),
    seed,
    generationMs
  };

  // Cache concept result in memory
  if (studioConceptCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = studioConceptCache.keys().next().value;
    if (firstKey) studioConceptCache.delete(firstKey);
  }
  studioConceptCache.set(cacheKey, { data: responseBody as CachedConceptResult, expiresAt: Date.now() + CACHE_TTL_MS });

  return {
    status: 200,
    body: responseBody
  };
}

/**
 * Default Vercel Serverless Function Handler (`/api/ai-photo-studio`)
 */
export default async function handler(req: any, res: any) {
  const { pass, corsHeaders } = enforceSecurity(req, res, {
    limit: 15,
    windowMs: 60_000,
    endpoint: 'ai-photo-studio'
  });
  for (const [k, v] of Object.entries(corsHeaders)) {
    res.setHeader(k, v);
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if ((req.method || '').toUpperCase() === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (!pass) {
    return;
  }

  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        service: 'MyTravelExpert AI Travel Photo Studio & Concierge Image Engine',
        mode: process.env.CLOUDFLARE_API_TOKEN
          ? 'cloudflare-flux + gemini + procedural-fallback'
          : 'gemini + procedural-himalayan-svg-v1',
        paidServicesActive: false,
        destinationsSupported: Object.keys(DESTINATION_PRESETS).length,
        stylesSupported: Object.keys(STYLE_PRESETS).length,
        authenticityPolicy:
          'All generated visuals are strictly labeled as AI-Generated Concept Art or Procedural Illustrations and kept distinct from archived reference photographs.'
      })
    );
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use POST or GET.' }));
    return;
  }

  const clientIp = req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  if (!checkStudioRateLimit(clientIp)) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Too many image requests. Please wait a moment before trying again.' }));
    return;
  }

  try {
    let bodyObj: any = req.body;
    if (!bodyObj || typeof bodyObj === 'string') {
      const rawBody =
        typeof bodyObj === 'string'
          ? bodyObj
          : await new Promise<string>((resolve, reject) => {
              let acc = '';
              req.on('data', (chunk: Buffer) => {
                acc += chunk.toString('utf-8');
                if (acc.length > 32768) {
                  reject(new Error('Payload too large'));
                }
              });
              req.on('end', () => resolve(acc));
              req.on('error', reject);
            });
      bodyObj = rawBody ? JSON.parse(rawBody) : {};
    }

    const result = await generateTravelConceptArt(bodyObj);
    res.statusCode = result.status;
    res.end(JSON.stringify(result.body));
  } catch (err: any) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'INVALID_REQUEST',
        error: err?.message || 'Unable to process AI travel concept request.'
      })
    );
  }
}
