/**
 * AI Verified Knowledge Retrieval & RAG Service
 * Grounds AI conversational responses in authentic MyTravelExpert business data.
 *
 * Strict Compliance:
 * 1. Zero customer-visible package prices or numerical fares.
 * 2. Verified contact details and physical operations desk info only.
 * 3. Accurate mountain transit times and seasonal permit protocols.
 */

import {
  DESTINATIONS,
  PACKAGES,
  HOTELS,
  TAXIS,
  COMPANY_INFO
} from '../data/businessData';

export interface RetrievedKnowledgeContext {
  matchedDestinations: Array<{ name: string; region: string; bestTime: string; highlights: string[] }>;
  matchedPackages: Array<{ title: string; duration: string; circuit: string; keyStops: string[] }>;
  matchedHotels: Array<{ name: string; location: string; category: string; features: string[] }>;
  matchedFleet: Array<{ vehicleName: string; category: string; capacity: string }>;
  permitProtocols: string[];
  gatewayLogistics: string[];
  deskContact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    operatingHours: string;
  };
}

export function retrieveVerifiedKnowledge(userQuery: string): RetrievedKnowledgeContext {
  const queryLower = (userQuery || '').toLowerCase();

  // 1. Matched Destinations
  const matchedDestinations = DESTINATIONS
    .filter((d) => {
      const name = d.name.toLowerCase();
      const slug = d.slug.toLowerCase();
      const stateRegion = (d.state_region || '').toLowerCase();
      return (
        queryLower.includes(name) ||
        queryLower.includes(slug) ||
        queryLower.includes(stateRegion) ||
        (d.attractions && d.attractions.some((a) => queryLower.includes(a.toLowerCase())))
      );
    })
    .slice(0, 3)
    .map((d) => ({
      name: d.name,
      region: d.state_region || 'Eastern Himalayas',
      bestTime: d.best_time || 'October to May',
      highlights: (d.attractions || []).slice(0, 4)
    }));

  // If no specific destination matched, provide default major circuits
  if (matchedDestinations.length === 0) {
    matchedDestinations.push(
      {
        name: 'Sikkim (Gangtok, North Sikkim & Pelling)',
        region: 'Sikkim',
        bestTime: 'Oct–Dec (clear Kanchenjunga views), Mar–May (rhododendrons)',
        highlights: ['Tsomgo Lake', 'Nathula Pass (4,310m)', 'Yumthang Valley', 'Gurudongmar Lake']
      },
      {
        name: 'Darjeeling & Kurseong',
        region: 'West Bengal Hills',
        bestTime: 'Year-round (Best Oct–May)',
        highlights: ['Tiger Hill sunrise', 'Batasia Loop', 'Himalayan Mountaineering Institute', 'Heritage Tea Estates']
      }
    );
  }

  // 2. Matched Packages (Strictly WITHOUT prices)
  const matchedPackages = PACKAGES
    .filter((p) => {
      const title = p.name.toLowerCase();
      const slug = p.slug.toLowerCase();
      return (
        queryLower.includes(slug) ||
        queryLower.includes(title) ||
        matchedDestinations.some((d) => title.includes(d.name.toLowerCase()))
      );
    })
    .slice(0, 3)
    .map((p) => ({
      title: p.name,
      duration: p.duration,
      circuit: p.destination || p.duration,
      keyStops: (p.days || []).map((day) => day.stops_text || day.title).filter(Boolean).slice(0, 4)
    }));

  // 3. Matched Partner Stays (Strictly WITHOUT rates)
  const matchedHotels = HOTELS
    .filter((h) => {
      const name = h.name.toLowerCase();
      const city = (h.city || '').toLowerCase();
      return (
        queryLower.includes(name) ||
        queryLower.includes(city) ||
        matchedDestinations.some((d) => city.includes(d.name.toLowerCase()))
      );
    })
    .slice(0, 3)
    .map((h) => ({
      name: h.name,
      location: `${h.city}, ${h.state}`,
      category: h.category || 'Verified Partner Stay',
      features: (h.amenities || []).slice(0, 4)
    }));

  // 4. Mountain Fleet Vehicles
  const matchedFleet = TAXIS.slice(0, 4).map((t) => ({
    vehicleName: `${t.make} ${t.name}`,
    category: t.category_tag || 'High-Clearance Mountain SUV',
    capacity: `${t.seats || 6} passengers + mountain luggage`
  }));

  // 5. Verified Permit Protocols
  const permitProtocols = [
    'Sikkim Inner Line Permit (ILP): Free for Indian nationals; foreign nationals require valid passport & Indian visa with checkpost endorsement (facilitated by our chauffeurs at Rangpo / Melli).',
    'Nathula Pass Border (4,310 m): Restricted strictly to Indian citizens. Requires valid Voter ID/Passport and 2 passport photos, applied 24–48 hours prior at Gangtok tourism desk (closed Mon & Tue).',
    'North Sikkim Protected Area (Lachung / Lachen / Gurudongmar Lake): Special military permits arranged by our Bagdogra desk 24 hours prior.',
    'Bhutan Sustainable Development Fee (SDF) & Entry Permits: Handled end-to-end for entry via Phuentsholing or Paro.'
  ];

  // 6. Mountain Gateway Logistics
  const gatewayLogistics = [
    'Bagdogra Airport (IXB) to Gangtok: Approx. 4.5 to 5 hours (125 km) via Sevoke & Teesta Valley.',
    'Bagdogra Airport (IXB) to Darjeeling: Approx. 3 hours (70 km) via Rohini or Mirik tea route.',
    'NJP Railway Station to Gangtok: Approx. 4 to 4.5 hours (120 km).',
    'Gangtok to Lachung (North Sikkim): Approx. 6 to 7 hours (120 km); requires high-clearance SUV.'
  ];

  return {
    matchedDestinations,
    matchedPackages,
    matchedHotels,
    matchedFleet,
    permitProtocols,
    gatewayLogistics,
    deskContact: {
      phone: COMPANY_INFO.phone,
      whatsapp: COMPANY_INFO.whatsapp,
      email: COMPANY_INFO.email,
      address: COMPANY_INFO.address,
      operatingHours: `Mon–Sat: ${COMPANY_INFO.operating_hours.mon_sat} (Sunday: ${COMPANY_INFO.operating_hours.sunday})`
    }
  };
}

/**
 * Builds formatted system context text for prompt grounding
 */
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
${pkgText || '• Custom Himalayan circuits tailored to exact passenger dates'}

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
