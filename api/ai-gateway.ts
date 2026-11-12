export const config = {
  runtime: 'edge'
};

type ChatMessage = { message: string; timestamp: string; sender: 'user' | 'assistant' };

type GatewayRequest = {
  conversationContext?: {
    sessionId?: string;
    userId?: string;
    history?: ChatMessage[];
  };
  partialItinerary?: {
    itineraryId?: string;
    customerId?: string;
    startDate?: string;
    endDate?: string;
    days?: Array<{
      dayNumber: number;
      date: string;
      destination: string;
      activities: string[];
      hotel?: string;
      transport?: string;
      notes?: string;
    }>;
    pricingNote?: string;
  };
  userInput?: string;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const routeGuide = [
  'Use the planner to shape the trip around verified destinations, hotels, and transfers.',
  'Save the itinerary in the browser to reopen, edit, or export it later.',
  'Send the final enquiry on WhatsApp or email once the draft is ready.'
];

function summarizeItinerary(input: GatewayRequest): string {
  const lines: string[] = [];
  const text = (input.userInput || '').trim();
  const history = input.conversationContext?.history || [];
  const lastUser = [...history].reverse().find((item) => item.sender === 'user')?.message || text;

  if (lastUser) {
    lines.push(`I can help refine this draft around: ${lastUser}`);
  }

  if (input.partialItinerary?.days?.length) {
    lines.push(`Current draft has ${input.partialItinerary.days.length} day(s) ready for official Bagdogra operations desk quotation.`);
  }

  lines.push(...routeGuide);
  return lines.join(' ');
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  let body: GatewayRequest = {};
  try {
    body = (await req.json()) as GatewayRequest;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const response = {
    responseMessage: summarizeItinerary(body),
    updatedItinerary: body.partialItinerary ?? undefined,
    actions: ['review_itinerary', 'save_draft', 'send_whatsapp']
  };

  return new Response(JSON.stringify(response), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
}
