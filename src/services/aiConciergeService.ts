/**
 * AI Concierge Client Service
 * Coordinates multi-turn AI interactions, WhatsApp / email dispatch, context tracking,
 * and intelligent visual media generation / authentic archive retrieval.
 */

export interface ConciergeMediaItem {
  id: string;
  type: 'neural-concept' | 'procedural-illustration' | 'archive-photo';
  isNeural: boolean;
  provider: string;
  url: string;
  caption: string;
  badge: string;
  badgeColor: 'amber' | 'slate' | 'emerald';
  disclaimer: string;
  destinationName: string;
  destinationSlug?: string;
  aspectRatio?: string;
  generationMs?: number;
  downloadFilename?: string;
  cached?: boolean;
}

export interface ConciergeMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  media?: ConciergeMediaItem;
  mediaGenerating?: {
    destinationName: string;
    prompt: string;
    startTime: number;
  };
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
  }>;
}

export interface MediaIntentResult {
  hasIntent: boolean;
  type: 'generate-image' | 'archive-photo' | 'none';
  destinationSlug: string;
  destinationName: string;
  cleanPrompt: string;
  styleId?: string;
}

const DESTINATION_DIRECTORY = [
  {
    slug: 'thimphu-paro-punakha',
    name: 'Bhutan (Tiger\'s Nest, Paro & Punakha)',
    aliases: ['bhutan', "tiger's nest", 'tigers nest', 'taktsang', 'paro', 'thimphu', 'punakha', 'dochula'],
    archivePhoto: '/images/himalayas/bhutan.jpg'
  },
  {
    slug: 'darjeeling-queen-of-the-himalayas',
    name: 'Darjeeling (Queen of the Hills)',
    aliases: ['darjeeling', 'tiger hill', 'batasia loop', 'ghoom', 'toy train', 'himalayan railway', 'kanchenjunga sunrise', 'kanchenjunga'],
    archivePhoto: '/images/himalayas/darjeeling.jpg'
  },
  {
    slug: 'gangtok-nathula-lachung-lachen-pelling-zuluk',
    name: 'Sikkim & Gangtok Ridge',
    aliases: ['sikkim', 'gangtok', 'tsomgo', 'changu', 'mg marg', 'east sikkim', 'nathula', 'himalaya', 'himalayan', 'himalayas'],
    archivePhoto: '/images/himalayas/sikkim.jpg'
  },
  {
    slug: 'lachen',
    name: 'Lachen & Sacred Gurudongmar Lake',
    aliases: ['lachen', 'gurudongmar', 'chopta valley', 'thangu', 'sacred lake'],
    archivePhoto: '/images/himalayas/lachen.jpg'
  },
  {
    slug: 'lachung-valley-of-flowers',
    name: 'Lachung & Yumthang Valley of Flowers',
    aliases: ['north sikkim', 'lachung', 'yumthang', 'zero point', 'yumesamdong', 'valley of flowers'],
    archivePhoto: '/images/himalayas/lachung.jpg'
  },
  {
    slug: 'zuluk-silk-route-adventure-himalayan-views',
    name: 'Zuluk & Old Silk Route (32 Hairpins)',
    aliases: ['zuluk', 'silk route', 'thambi', 'nathang', 'kupup', 'elephant lake', 'hairpin', 'hairpins'],
    archivePhoto: '/images/himalayas/zuluk.jpg'
  },
  {
    slug: 'pelling-kanchenjunga-viewpoint',
    name: 'Pelling & Chenrezig Skywalk',
    aliases: ['pelling', 'pemayangtse', 'skywalk', 'rabdentse', 'khecheopalri', 'west sikkim'],
    archivePhoto: '/images/himalayas/pelling.jpg'
  },
  {
    slug: 'darjeeling-kurseong',
    name: 'Kurseong & Makaibari Tea Slopes',
    aliases: ['kurseong', "eagle's crag", 'dow hill', 'makaibari', 'white orchid'],
    archivePhoto: '/images/himalayas/kurseong.jpg'
  },
  {
    slug: 'kalimpong-orchid-paradise',
    name: 'Kalimpong & Deolo Ridge',
    aliases: ['kalimpong', 'deolo', 'durpin', 'teesta'],
    archivePhoto: '/images/himalayas/kalimpong.jpg'
  },
  {
    slug: 'dooars-the-gateway-to-wildlife',
    name: 'Dooars & Jaldapara Wildlife Corridor',
    aliases: ['dooars', 'jaldapara', 'gorumara', 'lataguri', 'murti', 'buxa', 'rhino'],
    archivePhoto: '/images/himalayas/dooars.jpg'
  },
  {
    slug: 'ravangla-south-sikkim-sikkim',
    name: 'Ravangla & Buddha Park',
    aliases: ['ravangla', 'buddha park', 'tathagata tsal', 'ralong', 'south sikkim'],
    archivePhoto: '/images/himalayas/ravangla.jpg'
  },
  {
    slug: 'mirik-darjeeling',
    name: 'Mirik Sumendu Lake & Pines',
    aliases: ['mirik', 'sumendu', 'gopaldhara', 'orange orchard'],
    archivePhoto: '/images/himalayas/mirik.jpg'
  }
];

/**
 * Accurately detects whether a user's prompt is requesting:
 * 1. An authentic archive photograph (e.g. "Show me Tiger's Nest", "Photos of Darjeeling")
 * 2. An AI-generated concept image (e.g. "Generate a Bhutan photo", "Create a Sikkim travel image")
 * 3. Standard conversational query
 */
export function detectConciergeMediaIntent(message: string): MediaIntentResult {
  const text = message.trim();
  const lower = text.toLowerCase();

  // Guard against very short queries
  if (lower.length < 3) {
    return { hasIntent: false, type: 'none', destinationSlug: '', destinationName: '', cleanPrompt: text };
  }

  // 1. Detect AI concept generation triggers
  const isGenerationTrigger =
    /\b(generate|create|render|paint|illustrate|design|make|draw)\b.*\b(image|images|photo|photos|photograph|photographs|picture|pictures|pic|pics|art|artwork|concept|visual|wallpaper|poster|landscape|landscapes|scene|scenes|scenery|view|views|sketch)\b/i.test(lower) ||
    /\b(ai|neural|synthetic|concept)\s+(image|images|photo|photos|photograph|photographs|picture|pictures|art|artwork|rendering|illustration|landscape|landscapes|scene|scenes|scenery)\b/i.test(lower) ||
    /^(generate|create|render|make)\s+(a|an)?\s*[a-z\s]+(photo|image|art|concept|landscape|scene|poster|scenery)/i.test(lower) ||
    lower.startsWith('generate ') ||
    lower.startsWith('create image') ||
    lower.startsWith('ai photo') ||
    lower.includes('concept art of') ||
    lower.includes('illustrate ');

  // 2. Detect authentic archive photo retrieval triggers
  const isArchiveTrigger =
    /\b(show|see|view|display|look at|can i see|could i see|let me see|want to see)\b.*\b(photo|photos|photograph|photographs|picture|pictures|pic|pics|image|images)\b/i.test(lower) ||
    /\b(authentic|real|actual|genuine|original|archived|reference)\s+(photo|photos|photograph|photographs|picture|pictures|image|images)\b/i.test(lower) ||
    /^(?:can i see|could i see|let me see|show me|view|see)\s+[\w\s'-]+(?:monastery|temple|lake|pass|ridge|peak|sunrise|falls|national park|wildlife|fort|dzong|stupa)?\??$/i.test(lower) ||
    /^(?:show|view|see)\s+(?:me\s+)?(bhutan|tiger's nest|tigers nest|darjeeling|sikkim|gangtok|pelling|zuluk|lachen|lachung|north sikkim|kalimpong|dooars|ravangla|mirik)/i.test(lower) ||
    /^photos?\s+of\s+[\w\s'-]+$/i.test(lower) ||
    /^pictures?\s+of\s+[\w\s'-]+$/i.test(lower);

  if (!isGenerationTrigger && !isArchiveTrigger) {
    return { hasIntent: false, type: 'none', destinationSlug: '', destinationName: '', cleanPrompt: text };
  }

  // Find destination match across aliases (longest alias match first for precision)
  let matchedDest: (typeof DESTINATION_DIRECTORY)[number] | undefined;
  let longestMatchLen = 0;

  for (const d of DESTINATION_DIRECTORY) {
    for (const alias of d.aliases) {
      if (lower.includes(alias) && alias.length > longestMatchLen) {
        longestMatchLen = alias.length;
        matchedDest = d;
      }
    }
  }

  // If no exact alias, try broader regional fallback
  if (!matchedDest) {
    if (lower.includes('kanchenjunga') || lower.includes('himalaya')) {
      matchedDest = DESTINATION_DIRECTORY[1]; // Darjeeling
    } else {
      matchedDest = DESTINATION_DIRECTORY[2]; // Sikkim
    }
  }

  // Clean prompt string for generation
  const clean = text
    .replace(/\b(generate|create|render|show me|show|photos of|photo of|pictures of|picture of|a|an|the|ai|neural|concept|artwork|image|photograph)\b/gi, '')
    .trim();

  return {
    hasIntent: true,
    type: isGenerationTrigger ? 'generate-image' : 'archive-photo',
    destinationSlug: matchedDest.slug,
    destinationName: matchedDest.name,
    cleanPrompt: clean || matchedDest.name,
    styleId: lower.includes('vintage') || lower.includes('poster')
      ? 'vintage-poster'
      : lower.includes('watercolor')
      ? 'watercolor-journal'
      : lower.includes('night') || lower.includes('star')
      ? 'astro-night'
      : lower.includes('mist') || lower.includes('monsoon')
      ? 'misty-cinematic'
      : 'golden-dawn'
  };
}

/**
 * Returns up to 2 verified regional archive photo thumbnails for an itinerary response
 * without invoking neural image generation.
 */
export function getItineraryArchiveThumbnails(text: string): Array<{
  slug: string;
  name: string;
  url: string;
}> {
  const lower = (text || '').toLowerCase();
  const matched: Array<{ slug: string; name: string; url: string }> = [];
  const seen = new Set<string>();

  for (const dest of DESTINATION_DIRECTORY) {
    if (dest.aliases.some((alias) => lower.includes(alias))) {
      if (!seen.has(dest.slug)) {
        seen.add(dest.slug);
        matched.push({
          slug: dest.slug,
          name: dest.name,
          url: dest.archivePhoto
        });
      }
      if (matched.length >= 2) break;
    }
  }

  return matched;
}

/**
 * Asynchronously requests concept artwork or authentic archive photos from the secure server endpoint.
 */
export async function requestConciergeMedia(params: {
  destinationSlug: string;
  customPrompt?: string;
  styleId?: string;
  aspectRatio?: '16:9' | '4:5' | '1:1' | '9:16';
  isArchiveRequest?: boolean;
}): Promise<ConciergeMediaItem> {
  const reqStart = Date.now();
  const res = await fetch('/api/ai-photo-studio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destinationSlug: params.destinationSlug,
      styleId: params.styleId || 'golden-dawn',
      aspectRatio: params.aspectRatio || '16:9',
      composition: 'wide-panorama',
      customPrompt: params.customPrompt || '',
      action: params.isArchiveRequest ? 'archive-photo' : 'generate-concept'
    })
  });

  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Media request failed with HTTP ${res.status}`);
  }

  const elapsed = Date.now() - reqStart;
  const isArchive = data.imageType === 'archive-photo';
  const isNeural = Boolean(data.isNeural);

  return {
    id: data.id || `MEDIA-${Date.now()}`,
    type: data.imageType || (isArchive ? 'archive-photo' : isNeural ? 'neural-concept' : 'procedural-illustration'),
    isNeural,
    provider: data.provider || (isArchive ? 'destination-archive' : isNeural ? 'neural-flux' : 'procedural-himalayan-svg'),
    url: data.imageDataUrl || data.photoUrl || data.svgDataUrl || data.destination?.authenticReferencePhoto,
    caption: `${data.destination?.name || 'Himalayan Destination'} ${isArchive ? 'Reference Photo' : 'Concept Art'}`,
    badge: data.authenticityLabel || (isArchive ? 'DESTINATION ARCHIVE PHOTO' : isNeural ? 'AI-GENERATED CONCEPT (NEURAL)' : 'PROCEDURAL ILLUSTRATION'),
    badgeColor: data.badgeColor || (isArchive ? 'emerald' : isNeural ? 'amber' : 'slate'),
    disclaimer: data.disclaimer || 'MyTravelExpert regional travel visual.',
    destinationName: data.destination?.name || 'Eastern Himalayas',
    destinationSlug: data.destination?.slug,
    aspectRatio: data.aspectRatio || '16:9',
    generationMs: data.generationMs || elapsed,
    downloadFilename: `mte-${data.destination?.slug || 'himalayas'}-${data.id || Date.now()}`,
    cached: Boolean(data.cached)
  };
}

export interface ConciergeTripContext {
  destination?: string;
  durationDays?: number;
  travellers?: number;
  interests?: string[];
  travelMonth?: string;
}

const VERIFIED_PHONE = '8001247778';
const VERIFIED_EMAIL = 'infomytravelexpert4306@gmail.com';

export function buildConciergeWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/91${VERIFIED_PHONE}?text=${encoded}`;
}

export function buildConciergeEmailUrl(subject: string, body: string): string {
  return `mailto:${VERIFIED_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function encodeItineraryContext(ctx: ConciergeTripContext): string {
  return encodeURIComponent(JSON.stringify(ctx));
}

export function decodeItineraryContext(queryParam: string): ConciergeTripContext | null {
  try {
    return JSON.parse(decodeURIComponent(queryParam));
  } catch {
    return null;
  }
}

/**
 * Sanitizes any stray price pattern to preserve zero-pricing policy.
 */
export function sanitizeZeroPrice(text: string): string {
  return text
    .replace(/₹\s*[\d,]+/g, 'custom quotation')
    .replace(/\bINR\s*[\d,]+/gi, 'custom quotation')
    .replace(/\b(?:Rs\.?|Rupees)\s*[\d,]+/gi, 'custom quotation')
    .replace(/\$\s*[\d,]+/g, 'custom quotation')
    .replace(/\b\d+[\d,]*\s*(?:\/|\s*per\s*)(?:pax|person|night|head|couple|vehicle|day)\b/gi, 'custom quotation based on party size');
}

/**
 * Builds deduplicated API message history capped to the last 10 turns.
 */
function buildPayloadMessages(history: ConciergeMessage[], newMessage: string) {
  const trimmedNew = newMessage.trim();
  const mapped = history.slice(-10).map((m) => ({
    role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
    content: m.text
  }));
  const last = mapped[mapped.length - 1];
  if (!last || last.role !== 'user' || last.content.trim() !== trimmedNew) {
    mapped.push({ role: 'user' as const, content: newMessage });
  }
  return mapped;
}

/**
 * Streams chat response from /api/ai-chat via SSE for near-instant first-token rendering.
 * Falls back transparently to JSON or local knowledge engine if streaming is unavailable.
 */
export async function sendConciergeMessageStream(
  history: ConciergeMessage[],
  newMessage: string,
  context: ConciergeTripContext | undefined,
  onChunk: (partialText: string) => void
): Promise<{
  text: string;
  actions?: ConciergeMessage['suggestedActions'];
  tripContext?: ConciergeTripContext;
  providerUsed?: string;
}> {
  const payloadMessages = buildPayloadMessages(history, newMessage);

  try {
    const res = await fetch('/api/ai-chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream'
      },
      body: JSON.stringify({
        messages: payloadMessages,
        context,
        stream: true
      })
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let finalResult: {
        text: string;
        actions?: ConciergeMessage['suggestedActions'];
        tripContext?: ConciergeTripContext;
        providerUsed?: string;
      } | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const rawEvent = buffer.slice(0, idx).trim();
          buffer = buffer.slice(idx + 2);
          if (!rawEvent.startsWith('data:')) continue;
          const jsonStr = rawEvent.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr);
            if (evt.type === 'delta' && typeof evt.text === 'string') {
              accumulated += evt.text;
              onChunk(sanitizeZeroPrice(accumulated));
            } else if (evt.type === 'done') {
              const cleanFinal = sanitizeZeroPrice(evt.message || accumulated);
              finalResult = {
                text: cleanFinal,
                actions: evt.suggestedActions,
                tripContext: evt.tripContext,
                providerUsed: evt.providerUsed
              };
            }
          } catch {
            // ignore malformed chunk
          }
        }
      }

      if (finalResult && finalResult.text) {
        return finalResult;
      }
      if (accumulated.trim()) {
        return { text: sanitizeZeroPrice(accumulated.trim()), tripContext: context };
      }
    } else if (res.ok) {
      const data = await res.json();
      if (data.ok && data.message) {
        const clean = sanitizeZeroPrice(data.message);
        onChunk(clean);
        return {
          text: clean,
          actions: data.suggestedActions,
          tripContext: data.tripContext,
          providerUsed: data.providerUsed
        };
      }
    }
  } catch {
    // fall through to local fallback
  }

  return sendConciergeMessageFallback(newMessage, context);
}

/**
 * Sends chat history and context to /api/ai-chat in standard JSON mode.
 */
export async function sendConciergeMessage(
  history: ConciergeMessage[],
  newMessage: string,
  context?: ConciergeTripContext
): Promise<{
  text: string;
  actions?: ConciergeMessage['suggestedActions'];
  tripContext?: ConciergeTripContext;
  providerUsed?: string;
}> {
  const payloadMessages = buildPayloadMessages(history, newMessage);

  try {
    const res = await fetch('/api/ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: payloadMessages,
        context,
        stream: false
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.ok && data.message) {
        return {
          text: sanitizeZeroPrice(data.message),
          actions: data.suggestedActions,
          tripContext: data.tripContext,
          providerUsed: data.providerUsed
        };
      }
    }
  } catch {
    // network or api fallback continues below
  }

  return sendConciergeMessageFallback(newMessage, context);
}

function sendConciergeMessageFallback(
  newMessage: string,
  context?: ConciergeTripContext
): {
  text: string;
  actions: ConciergeMessage['suggestedActions'];
  tripContext: ConciergeTripContext | undefined;
  providerUsed: string;
} {
  const lower = newMessage.toLowerCase();
  let reply = '';
  let actions: ConciergeMessage['suggestedActions'] = [];

  if (
    lower.includes('price') ||
    lower.includes('cost') ||
    lower.includes('rate') ||
    lower.includes('tariff') ||
    lower.includes('how much') ||
    lower.includes('budget')
  ) {
    reply =
      'All tour package and cab quotations are customized transparently by our Bagdogra Airport operations desk based on your specific travel dates, party size, and vehicle preference. Connect with us directly on WhatsApp for an itemized quotation.';
    actions = [
      {
        label: 'Request Official Quote on WhatsApp',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! Please share a customized quotation for my upcoming holiday.'
      },
      {
        label: 'Open Itinerary Builder',
        actionType: 'planner'
      }
    ];
  } else if (lower.includes('permit') || lower.includes('nathula') || lower.includes('pass')) {
    reply =
      'Permit Guidelines:\n• Sikkim ILP: Indian citizens do not need an ILP for Gangtok/Pelling/South Sikkim (Protected Area Permits apply to North Sikkim, Tsomgo & Nathula); foreign nationals require a free Inner Line Permit (ILP).\n• Nathula Pass: Strictly for Indian citizens with Voter ID/Passport + 2 photos, coordinated 24-48 hrs in advance (closed on Mondays; open Tuesday through Sunday, subject to weather and Army clearance).\n• Bhutan SDF: Nationality-dependent Sustainable Development Fee (SDF) and entry permit/visa requirements apply and are coordinated prior to transit.';
    actions = [
      {
        label: 'Coordinate Permits on WhatsApp',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! I need guidance on Sikkim & Nathula permits.'
      },
      {
        label: 'Plan Route in Studio',
        actionType: 'planner'
      }
    ];
  } else {
    reply =
      'Namaste! Our Bagdogra operations desk specializes in personalized holidays across Sikkim, Darjeeling, Dooars, Bhutan, and the Northeast. Tell me your travel dates and group details to get started.';
    actions = [
      {
        label: 'Connect with Local Travel Expert',
        actionType: 'whatsapp',
        message: 'Hello MyTravelExpert! I would like to plan a Himalayan holiday.'
      },
      {
        label: 'Design in Travel Studio',
        actionType: 'planner'
      }
    ];
  }

  return { text: sanitizeZeroPrice(reply), actions, tripContext: context, providerUsed: 'client-fallback' };
}
