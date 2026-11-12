/**
 * AI Concierge Client Service
 * Coordinates multi-turn AI interactions, WhatsApp / email dispatch, and context tracking.
 */

export interface ConciergeMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
  }>;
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
 * Sends chat history and context to /api/ai-chat, with graceful local fallback.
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
  const payloadMessages = [
    ...history.map((m) => ({
      role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
      content: m.text
    })),
    { role: 'user' as const, content: newMessage }
  ];

  try {
    const res = await fetch('/api/ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: payloadMessages,
        context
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

  // Graceful client-side fallback knowledge engine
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
      'Permit Guidelines:\n• Sikkim ILP: Free for Indian citizens; simple checkpost endorsement for foreign nationals.\n• Nathula Pass: Strictly for Indian citizens with Voter ID/Passport + 2 photos, coordinated 24-48 hrs in advance (closed Mon & Tue).\n• Bhutan SDF: Entry permits and SDF handled prior to transit.';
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
