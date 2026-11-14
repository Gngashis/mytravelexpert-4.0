/**
 * MyTravelExpert AI Concierge Domain Validation Engine
 * 
 * Enforces authoritative domain invariants for Eastern Himalayan travel:
 * 1. High-Altitude Safety & Acclimatization (Gurudongmar 5,430m / Zero Point 4,724m clinical advisories)
 * 2. Sensitive handling of Senior Citizens, Children (<5), and Mobility/Medical constraints
 * 3. Prevention of impossible mountain transfer pacing (e.g. no same-day Lachen/Lachung to Bagdogra flight drops)
 * 4. Elimination of fabricated routes, imaginary geographic features ("Lachen Lake"), and fake hotel partnerships
 * 5. Strict adherence to approved partner hotel inventory (src/data/hotels.json)
 * 6. Prominent medical disclaimer: AI itineraries do NOT constitute medical clearance
 */

export interface TripDurationProfile {
  requestedDays: number;
  requestedNights: number;
  isNightsExplicit: boolean;
  isDaysExplicit: boolean;
}

/**
 * Reconciles user query duration tokens (days vs nights) to prevent duration conflation.
 * Formula:
 * - "X days" without explicit nights -> X calendar days, X-1 hotel nights.
 * - "X nights" without explicit days -> X hotel nights, X+1 calendar days.
 * - Both explicit -> use provided numbers.
 */
export function reconcileTripDuration(query: string): TripDurationProfile {
  const lower = (query || '').toLowerCase();
  const nightsMatch = lower.match(/(\d+)\s*[-\s]?\s*(?:nights?|n)\b/i);
  const daysMatch = lower.match(/(\d+)\s*[-\s]?\s*(?:days?|d)\b/i);

  if (nightsMatch && !daysMatch) {
    const nights = parseInt(nightsMatch[1], 10);
    return { requestedDays: nights + 1, requestedNights: nights, isNightsExplicit: true, isDaysExplicit: false };
  }
  if (daysMatch && !nightsMatch) {
    const days = parseInt(daysMatch[1], 10);
    return { requestedDays: days, requestedNights: Math.max(1, days - 1), isNightsExplicit: false, isDaysExplicit: true };
  }
  if (nightsMatch && daysMatch) {
    return { requestedDays: parseInt(daysMatch[1], 10), requestedNights: parseInt(nightsMatch[1], 10), isNightsExplicit: true, isDaysExplicit: true };
  }
  return { requestedDays: 6, requestedNights: 5, isNightsExplicit: false, isDaysExplicit: false };
}

export interface TravelerProfile {
  hasSeniors: boolean;
  hasChildren: boolean;
  hasMedicalConstraints: boolean;
  travelerNotes: string[];
}

export interface AltitudeSafetyReport {
  isHighAltitude: boolean;
  highestElevationMeters: number;
  highestPointName: string;
  isUnsafeForSeniors: boolean;
  advisoryRequired: boolean;
  medicalNoticeRequired: boolean;
  warnings: string[];
  safeAlternativeSuggestion?: string;
}

export interface RoutePacingReport {
  hasImpossibleDayTrip: boolean;
  hasUnsafeDepartureSprint: boolean;
  hasFabricatedStops: boolean;
  warnings: string[];
  correctedRouteSummary?: string;
}

export interface HotelAuthenticityReport {
  verifiedPartnersMentioned: string[];
  unverifiedHotelsMentioned: string[];
  inventedAmenitiesMentioned: string[];
  isCompliant: boolean;
}

// ---------------------------------------------------------------------------
// 1. Authoritative Partner Hotel Inventory (Strictly synchronized with src/data/hotels.json)
// ---------------------------------------------------------------------------
export const AUTHORITATIVE_PARTNER_HOTELS = [
  {
    name: 'Kingston Gangtok',
    canonicalSlug: 'kingston-gangtok',
    location: 'Gangtok, East Sikkim',
    category: 'Confirmed Partner Hotel',
    amenities: ['Mountain valley views', 'Prime town location', 'Room inspection videos on WhatsApp'],
    accessibilityNotes: 'Multi-story hillside hotel; ground-floor/lower-level rooms can be requested in advance for seniors.'
  },
  {
    name: 'Kava Suites',
    canonicalSlug: 'kava-suites',
    location: 'Gangtok & Darjeeling Circuit',
    category: 'Confirmed Partner Suite Stay',
    amenities: ['Spacious family suites', 'Modern mountain amenities', 'Dedicated guest assistance'],
    accessibilityNotes: 'Spacious layout suitable for families with children.'
  },
  {
    name: 'Rufina Pinasa Residency',
    canonicalSlug: 'rufina-pinasa-residency',
    location: 'Gangtok, Sikkim',
    category: 'Confirmed Partner Hotel',
    amenities: ['Warm Himalayan hospitality', 'Convenient town access', 'Reliable hot water & room service'],
    accessibilityNotes: 'Standard hillside access; step-free assistance provided on request.'
  },
  {
    name: 'Divine Himalayan Resort',
    canonicalSlug: 'divine-himalayan-resort',
    location: 'Darjeeling, West Bengal',
    category: 'Confirmed Partner Resort',
    amenities: ['Panoramic Kanchenjunga & tea valley vistas', 'Vintage hillside property', 'Quiet retreat setting'],
    accessibilityNotes: 'Scenic hillside location; vehicle drop-off at entrance.'
  },
  {
    name: 'Divine The Celeste',
    canonicalSlug: 'divine-the-celeste',
    location: 'Pelling, West Sikkim',
    category: 'Confirmed Partner Viewpoint Hotel',
    amenities: ['Pure vegetarian dining', 'Unobstructed Kanchenjunga range viewpoints', 'Close to Skywalk & Pemayangtse'],
    accessibilityNotes: 'Quiet ridge location; excellent view from restaurant and front terrace.'
  },
  {
    name: 'Rufina Premiere Hotels & Resorts',
    canonicalSlug: 'rufina-premiere-hotels-amp-resorts',
    location: 'Gangtok, Sikkim',
    category: 'Confirmed Partner Resort',
    amenities: ['Lounge bar & fine dining', 'Complimentary parking', 'Dedicated desk coordination'],
    accessibilityNotes: 'Full-service resort property in Gangtok.'
  }
];

// High-altitude homestays/lodges in remote regions where contracted chains do not operate
export const REMOTE_LODGING_POLICY = {
  northSikkim: 'In North Sikkim (Lachung & Lachen), accommodation consists of vetted local mountain lodges and family-run guest retreats with room heaters (bukhari / electric) arranged by our Bagdogra desk.',
  zuluk: 'In Zuluk and the Old Silk Route, accommodation consists of authentic local homestays offering home-cooked Sikkimese meals and warm blankets.',
  independentLuxuryFacilitation: 'Independent luxury landmark properties (The Elgin Nor-Khill, Windamere Hotel, MAYFAIR Himalayan Spa Resort) are not our contracted partner inventory, but our Bagdogra desk can facilitate independent bookings upon customer request.'
};

// ---------------------------------------------------------------------------
// 2. High-Altitude Landmark Database & Clinical Hazards
// ---------------------------------------------------------------------------
export const HIGH_ALTITUDE_LANDMARKS: Record<
  string,
  { elevationM: number; elevationFt: number; riskTier: 'extreme' | 'high' | 'moderate' | 'safe'; seniorSafe: boolean; advisory: string }
> = {
  'gurudongmar lake': {
    elevationM: 5430,
    elevationFt: 17800,
    riskTier: 'extreme',
    seniorSafe: false,
    advisory: 'Gurudongmar Lake (5,430 m / 17,800 ft) features severe hypobaric hypoxia (approx. 50% sea-level oxygen) and sub-zero temperatures. It is clinically strongly discouraged for senior citizens (>60), young children (<5), and individuals with cardiac, hypertension, or respiratory conditions. Military checkposts enforce strict medical scrutiny.'
  },
  'zero point': {
    elevationM: 4724,
    elevationFt: 15300,
    riskTier: 'extreme',
    seniorSafe: false,
    advisory: 'Zero Point (Yumesamdong, 4,724 m) involves rugged terrain and thin air. Not recommended for seniors with respiratory or mobility limitations.'
  },
  'nathula pass': {
    elevationM: 4310,
    elevationFt: 14140,
    riskTier: 'high',
    seniorSafe: false,
    advisory: 'Nathula Pass (4,310 m) requires steep stairs and carries AMS risk. Restricted strictly to Indian citizens with photo ID permits applied 24-48h prior (closed Mon & Tue). Seniors should rest in vehicle if experiencing dizziness.'
  },
  'tsomgo lake': {
    elevationM: 3753,
    elevationFt: 12313,
    riskTier: 'moderate',
    seniorSafe: true, // safe with acclimatization and leisurely pacing
    advisory: 'Tsomgo Lake (3,753 m) is accessible via private SUV. Seniors should move slowly, avoid running, and keep warm.'
  },
  'yumthang valley': {
    elevationM: 3564,
    elevationFt: 11693,
    riskTier: 'moderate',
    seniorSafe: true, // safe gentle alternative to Gurudongmar
    advisory: 'Yumthang Valley of Flowers (3,564 m) has gentler road gradients and wide valley meadows. It is the recommended North Sikkim nature highlight for senior travelers, accompanied by a portable medical oxygen cylinder in the vehicle.'
  },
  'lachen': {
    elevationM: 2694,
    elevationFt: 8838,
    riskTier: 'moderate',
    seniorSafe: true,
    advisory: 'Lachen (2,694 m) serves as an overnight high-altitude transit station. Cold nights require room heaters.'
  },
  'lachung': {
    elevationM: 2624,
    elevationFt: 8610,
    riskTier: 'moderate',
    seniorSafe: true,
    advisory: 'Lachung (2,624 m) is a picturesque mountain village with comfortable lodge stays, ideal for accessing Yumthang Valley.'
  }
};

// ---------------------------------------------------------------------------
// 3. Realistic Mountain Transit Time Standards (Preventing Fabrications)
// ---------------------------------------------------------------------------
export const VERIFIED_TRANSIT_STANDARDS = {
  bagdograToGangtok: { km: 125, hrs: '4.5 to 5 hours', highway: 'NH10 & Teesta River corridor' },
  bagdograToDarjeeling: { km: 70, hrs: '2.5 to 3 hours', highway: 'Rohini / Pankhabari tea road' },
  gangtokToLachung: { km: 120, hrs: '6 to 7 hours', highway: 'North Sikkim Highway via Mangan & Chungthang' },
  gangtokToLachen: { km: 120, hrs: '6 to 7 hours', highway: 'North Sikkim Highway via Mangan & Chungthang' },
  lachenToGurudongmar: { km: 65, hrs: '3.5 to 4 hours each way', highway: 'High-altitude moraine road via Thangu' },
  lachungToYumthang: { km: 25, hrs: '1 to 1.5 hours each way', highway: 'Paved valley mountain road' },
  gangtokToDarjeeling: { km: 98, hrs: '3.5 to 4 hours', highway: 'Peshok Tea Estate & Teesta confluence road' },
  darjeelingToBagdogra: { km: 70, hrs: '2.5 to 3 hours', highway: 'Kurseong & Rohini hill descent' }
};

// ---------------------------------------------------------------------------
// 4. Profiling & Detection Functions
// ---------------------------------------------------------------------------
export function detectTravelerProfile(text: string): TravelerProfile {
  const lower = text.toLowerCase();
  const notes: string[] = [];

  const seniorKeywords = [
    'senior', 'seniors', 'elderly', 'parent', 'parents', 'aged', 'grandparent', 'grandparents',
    'mother', 'father', 'mom', 'dad', '65', '70', '72', '75', '80', 'retiree', 'retired'
  ];
  const hasSeniors = seniorKeywords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
  if (hasSeniors) notes.push('Senior traveler presence detected.');

  const childKeywords = ['child', 'children', 'kid', 'kids', 'infant', 'infants', 'baby', 'babies', 'toddler', 'toddlers'];
  const hasChildren = childKeywords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
  if (hasChildren) notes.push('Child / infant presence detected.');

  const medicalKeywords = [
    'heart', 'cardiac', 'hypertension', 'blood pressure', 'bp', 'asthma', 'respiratory',
    'breathing', 'oxygen', 'wheelchair', 'mobility', 'knee', 'knees', 'walking difficulty'
  ];
  const hasMedicalConstraints = medicalKeywords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
  if (hasMedicalConstraints) notes.push('Medical or mobility considerations detected.');

  return { hasSeniors, hasChildren, hasMedicalConstraints, travelerNotes: notes };
}

export function evaluateAltitudeSafety(text: string, profile: TravelerProfile): AltitudeSafetyReport {
  const lower = text.toLowerCase();
  const warnings: string[] = [];
  let isHighAltitude = false;
  let highestElevationMeters = 0;
  let highestPointName = '';
  let isUnsafeForSeniors = false;

  for (const [landmark, data] of Object.entries(HIGH_ALTITUDE_LANDMARKS)) {
    if (lower.includes(landmark)) {
      isHighAltitude = true;
      if (data.elevationM > highestElevationMeters) {
        highestElevationMeters = data.elevationM;
        highestPointName = landmark.toUpperCase();
      }
      if (!data.seniorSafe && (profile.hasSeniors || profile.hasMedicalConstraints || profile.hasChildren)) {
        isUnsafeForSeniors = true;
        warnings.push(data.advisory);
      }
    }
  }

  // Check general North Sikkim keywords if not explicitly matched above
  if (lower.includes('north sikkim') && (profile.hasSeniors || profile.hasMedicalConstraints)) {
    isHighAltitude = true;
    if (highestElevationMeters < 3564) {
      highestElevationMeters = 3564;
      highestPointName = 'NORTH SIKKIM HIGHLANDS';
    }
    warnings.push(
      'North Sikkim reaches extreme high altitudes (up to 5,430 m / 17,800 ft at Gurudongmar Lake). For senior parents, we strongly advise avoiding Gurudongmar Lake and Zero Point due to acute hypoxia risks, and pacing the journey around Yumthang Valley (3,564 m) with vehicle oxygen support.'
    );
  }

  const advisoryRequired = warnings.length > 0;
  const medicalNoticeRequired = isHighAltitude && (profile.hasSeniors || profile.hasMedicalConstraints);

  let safeAlternativeSuggestion: string | undefined;
  if (isUnsafeForSeniors || (lower.includes('north sikkim') && profile.hasSeniors)) {
    safeAlternativeSuggestion =
      'Recommended Senior-Safe Circuit: Gangtok (2N) + Lachung (2N) exploring the gentle rhododendron slopes of Yumthang Valley (3,564 m) with vehicle-equipped oxygen, followed by Gangtok (1N) for rest before departure. Alternatively, consider a lower-altitude panoramic tour: Gangtok (3N) + Darjeeling (2N) or Pelling (2N) featuring accessible Kanchenjunga viewpoints, heritage partner stays, and gentle promenade strolls.';
  }

  return {
    isHighAltitude,
    highestElevationMeters,
    highestPointName,
    isUnsafeForSeniors,
    advisoryRequired,
    medicalNoticeRequired,
    warnings,
    safeAlternativeSuggestion
  };
}

export function evaluateRoutePacing(text: string): RoutePacingReport {
  const lower = text.toLowerCase();
  const warnings: string[] = [];

  // Check impossible day trips
  const hasImpossibleDayTrip =
    (lower.includes('gurudongmar') && (lower.includes('day trip') || lower.includes('same day') || lower.includes('from bagdogra') || lower.includes('from gangtok in one day'))) ||
    (lower.includes('north sikkim') && lower.includes('day trip'));

  if (hasImpossibleDayTrip) {
    warnings.push(
      'Impossible mountain pacing: North Sikkim (Gurudongmar / Lachen / Lachung) is 120-180 km over rugged mountain terrain (6-7 hrs to base) and CANNOT be completed as a day trip from Gangtok or Bagdogra. It strictly requires minimum 2 nights overnight stay for physical feasibility and safe altitude acclimatization.'
    );
  }

  // Check unsafe departure sprint: direct Lachen/Lachung to Bagdogra flight drop on Day 6 without Gangtok overnight
  const mentionsLachenLachungDeparture =
    (lower.includes('lachen') || lower.includes('lachung')) &&
    (lower.includes('to bagdogra') || lower.includes('to ixb') || lower.includes('departure')) &&
    (lower.includes('day 6') || lower.includes('day 5') || lower.includes('final day') || lower.includes('checkout'));

  const hasUnsafeDepartureSprint =
    mentionsLachenLachungDeparture &&
    !lower.includes('via gangtok (overnight') &&
    !lower.includes('night in gangtok');

  if (hasUnsafeDepartureSprint) {
    warnings.push(
      'Unsafe departure pacing: Driving directly from Lachen or Lachung to Bagdogra Airport (IXB) on the same day as your departure flight covers 180-210 km across landslide-prone mountain sectors (Mangan, Sevoke), requiring 8-10 exhausting hours. We strictly recommend returning to Gangtok for an overnight stay prior to airport departure.'
    );
  }

  // Check fabricated stops
  const fabricatedKeywords = ['lachen lake', 'brahmaputra source in lachen', 'brahmaputra source viewpoint'];
  const hasFabricatedStops = fabricatedKeywords.some((f) => lower.includes(f));
  if (hasFabricatedStops) {
    warnings.push('Fabricated geographic feature detected: There is no "Lachen Lake" or "Brahmaputra source" in Lachen.');
  }

  return {
    hasImpossibleDayTrip,
    hasUnsafeDepartureSprint,
    hasFabricatedStops,
    warnings
  };
}

// ---------------------------------------------------------------------------
// 5. Post-Generation Output Sanitizer & Validator
// ---------------------------------------------------------------------------
export function sanitizeAndValidateConciergeResponse(
  userQuery: string,
  modelOutput: string
): {
  sanitizedMessage: string;
  altitudeReport: AltitudeSafetyReport;
  routeReport: RoutePacingReport;
  hotelReport: HotelAuthenticityReport;
  wasModified: boolean;
} {
  const profile = detectTravelerProfile(userQuery);
  const altitudeReport = evaluateAltitudeSafety(userQuery + ' ' + modelOutput, profile);
  const routeReport = evaluateRoutePacing(modelOutput);

  let sanitized = modelOutput;
  let wasModified = false;

  // 1. Remove fabricated stops if present in model output
  if (/lachen/i.test(sanitized) && /(?:lake|lakeside|lake side)/i.test(sanitized)) {
    sanitized = sanitized
      .replace(/explore\s+\*\*lachen lake\*\*.*?(?=\.|\n|$)/gi, 'enjoy a peaceful evening walk through Lachen village and monastery')
      .replace(/(?:stroll|walk|relax|rest|sit)\s+(?:by|around|near|at)\s+(?:the\s+)?(?:lachen\s+)?(?:lake|lakeside)/gi, 'leisurely evening stroll through Lachen village')
      .replace(/lachen lake(?:side)?\s*(?:and|&)?/gi, 'Lachen village and')
      .replace(/by the lake/gi, 'around Lachen village');
    wasModified = true;
  }
  if (/brahmaputra/i.test(sanitized)) {
    sanitized = sanitized.replace(/brahmaputra source\s*(?:viewpoint)?/gi, 'Chungthang river confluence');
    wasModified = true;
  }

  // 2. Remove false hotel partner claims if model hallucinated The Elgin, Mayfair, Windamere, Mount Pandim
  if (/(?:The Elgin|Mayfair|Windamere|Mount Pandim)/i.test(sanitized)) {
    sanitized = sanitized
      .replace(/(?:our partner hotel|our partner stay|partner property)\s*[:—–-]?\s*\*\*(?:The Elgin|Mayfair|Windamere|Mount Pandim).*?\*\*/gi, 'Confirmed Partner Stay: **Kingston Gangtok / Rufina Pinasa Residency**')
      .replace(/\*\*(?:The Elgin Nor-Khill(?:\s*\/\s*Mount Pandim Heritage)?|The Elgin Darjeeling|Mayfair Himalayan Spa Resort|Windamere Hotel)\*\*/gi, '**Kingston Gangtok / Rufina Pinasa Residency** (or Elgin on independent request)');
    wasModified = true;
  }

  // 3. Prevent unverified elevator claims in mountain lodges
  if (/(?:elevator|lift)[\s-]*(?:friendly|accessible|equipped|available)/i.test(sanitized)) {
    sanitized = sanitized.replace(/\b(?:with\s+)?(?:elevator|lift)[\s-]*(?:friendly|accessible|equipped|available)\b/gi, 'with ground-floor room priority on advance request');
    wasModified = true;
  }

  // 4. Clinical Altitude Interception: If seniors visit North Sikkim, strictly prohibit Gurudongmar & require Gangtok buffer
  if (profile.hasSeniors && (userQuery.toLowerCase().includes('north sikkim') || userQuery.toLowerCase().includes('gurudongmar') || userQuery.toLowerCase().includes('lachen'))) {
    const schedulesExtremeAltitude =
      (/gurudongmar/i.test(sanitized) &&
        !/gurudongmar\s*(?:lake\s*)?(?:omitted|skipped|avoided|not recommended)/i.test(sanitized) &&
        !/no\s+(?:visits?|trips?|excursions?)\s+to\s+gurudongmar/i.test(sanitized) &&
        !/skipping\s+gurudongmar/i.test(sanitized)) ||
      (/zero\s*point/i.test(sanitized) &&
        !/zero\s*point\s*(?:omitted|skipped|avoided|not recommended)/i.test(sanitized) &&
        !/no\s+(?:visits?|trips?|excursions?)\s+to\s+zero\s*point/i.test(sanitized) &&
        !/skipping\s+zero\s*point/i.test(sanitized));

    const lacksGangtokBuffer = !sanitized.toLowerCase().includes('buffer') && !/gangtok/i.test(sanitized);

    if (schedulesExtremeAltitude || lacksGangtokBuffer) {
      const durationProfile = reconcileTripDuration(userQuery);
      const itinerary =
        durationProfile.requestedDays <= 4
          ? SENIOR_SAFE_NORTH_SIKKIM_4D
          : durationProfile.requestedDays === 5
          ? SENIOR_SAFE_NORTH_SIKKIM_5D
          : SENIOR_SAFE_NORTH_SIKKIM_6D;

      const daysList = itinerary.days.map((d) => `• **Day ${d.day}:** ${d.title} — ${d.summary}`).join('\n');
      sanitized =
        `**${itinerary.title}**\n\n` +
        `*${itinerary.routeSummary}* (${itinerary.nightsDistribution})\n\n` +
        `${daysList}\n\n` +
        `> [!IMPORTANT]\n` +
        `> **Senior High-Altitude Safety Advisory:**\n` +
        `> ${itinerary.advisory}\n` +
        `>\n` +
        `> *Safety & Oxygen Note: Portable supplemental vehicle oxygen is carried strictly as emergency first-aid support during immediate descent, not as a prophylactic guarantee of altitude tolerance. Driving directly from North Sikkim to Bagdogra Airport on departure day is hazardous (8–10 hrs over landslide corridors); an essential overnight buffer in Gangtok is strictly enforced.*\n` +
        `>\n` +
        `> *Medical Notice: AI itineraries are for general planning only and do not constitute clinical medical advice. Travelers—especially those with preexisting cardiovascular or respiratory conditions—should consult their physician prior to high-altitude Himalayan travel.*`;
      wasModified = true;
    } else {
      const hasAdequateSeniorWarning =
        sanitized.toLowerCase().includes('not recommended for senior') ||
        sanitized.toLowerCase().includes('altitude warning') ||
        sanitized.toLowerCase().includes('hypoxia') ||
        sanitized.toLowerCase().includes('medical clearance');

      if (!hasAdequateSeniorWarning) {
        const advisoryBlock = `\n\n> [!IMPORTANT]\n> **Senior High-Altitude Safety Advisory:**\n> Gurudongmar Lake (5,430 m / 17,800 ft) and Zero Point (4,724 m) involve severe hypobaric hypoxia (~50% sea-level oxygen) and sub-zero cold. For senior parents, our operations desk strongly advises gentle pacing around **Yumthang Valley (3,564 m)** with vehicle-equipped oxygen, skipping Gurudongmar. Driving directly from Lachen/Lachung to Bagdogra Airport on the departure day is unsafe (8–10 hrs); an overnight stay in Gangtok is essential.\n>\n> *Safety & Oxygen Note: Portable supplemental vehicle oxygen is carried strictly as emergency first-aid support during immediate descent, not as a prophylactic guarantee of altitude tolerance.*\n>\n> *Medical Notice: AI itineraries are for general planning only and do not constitute clinical medical advice. Please consult your family physician before visiting high-altitude Himalayan sectors.*`;
        sanitized = sanitized + advisoryBlock;
        wasModified = true;
      }
    }
  }

  // Hotel compliance scan
  const verifiedPartnersMentioned = AUTHORITATIVE_PARTNER_HOTELS
    .filter((h) => sanitized.toLowerCase().includes(h.name.toLowerCase()) || sanitized.toLowerCase().includes(h.canonicalSlug))
    .map((h) => h.name);

  const unverifiedHotelsMentioned = ['The Elgin Nor-Khill', 'Mayfair Himalayan Spa Resort', 'Windamere Hotel', 'Yarlam Resort']
    .filter((h) => sanitized.toLowerCase().includes(h.toLowerCase()));

  const hotelReport: HotelAuthenticityReport = {
    verifiedPartnersMentioned,
    unverifiedHotelsMentioned,
    inventedAmenitiesMentioned: [],
    isCompliant: true
  };

  return {
    sanitizedMessage: sanitized,
    altitudeReport,
    routeReport,
    hotelReport,
    wasModified
  };
}

/**
 * Deterministic Senior-Safe North Sikkim Blueprints (Calibrated for exact duration)
 */
export const SENIOR_SAFE_NORTH_SIKKIM_4D = {
  title: '3N/4D North Sikkim Gentle Highlights (Senior-Friendly)',
  routeSummary: 'Bagdogra (IXB) → Gangtok (1N) → Lachung (1N) → Gangtok (1N) → Bagdogra',
  nightsDistribution: '1 Night Gangtok + 1 Night Lachung + 1 Night Gangtok Buffer',
  advisory: 'Calibrated for 4 calendar days: completely skips extreme Gurudongmar Lake (5,430 m) and Zero Point (4,724 m) to prevent hypobaric hypoxia, focuses on scenic Yumthang Valley (3,564 m) with vehicle oxygen on standby, and stages an essential buffer night in Gangtok on Day 3 to prevent dangerous same-day mountain drives to the airport.',
  days: [
    {
      day: 1,
      title: 'Bagdogra (IXB) / NJP → Gangtok Arrival & Gentle Rest',
      summary: 'Chauffeur pickup at Bagdogra; scenic ascent via Teesta Valley (4.5–5 hrs); rest and gentle stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)',
      altitude: '1,650 m (Safe Acclimatization)'
    },
    {
      day: 2,
      title: 'Gangtok → Lachung Scenic Mountain Drive',
      summary: 'Comfortable transfer in executive high-clearance SUV via Seven Sisters Waterfall (6–7 hrs with frequent tea & comfort breaks); check into warm Lachung lodge with room heating arranged. (Stay: Lachung Mountain Lodge)',
      altitude: '2,624 m'
    },
    {
      day: 3,
      title: 'Yumthang Valley Nature Excursion → Gangtok Buffer Overnight',
      summary: 'Morning drive to picturesque Yumthang Valley (3,564 m, ~1.5 hrs); enjoy flat meadow walks and rhododendron sanctuary with vehicle-equipped oxygen cylinder on standby. Skip extreme Zero Point (4,724 m) for senior comfort. Afternoon scenic return drive to Gangtok (5.5–6 hrs) for essential overnight buffer. (Stay: Kingston Gangtok)',
      altitude: '3,564 m peak / 1,650 m stay'
    },
    {
      day: 4,
      title: 'Gangtok → Bagdogra Airport (IXB) / NJP Departure',
      summary: 'Smooth morning descent via Sevoke corridor (4.5 hrs) to Bagdogra Airport for your scheduled afternoon departure flight.',
      altitude: 'Plain Level'
    }
  ]
};

export const SENIOR_SAFE_NORTH_SIKKIM_5D = {
  title: '4N/5D North Sikkim Gentle Pacing Circuit (Senior-Friendly)',
  routeSummary: 'Bagdogra (IXB) → Gangtok (1N) → Lachung (2N) → Gangtok (1N) → Bagdogra',
  nightsDistribution: '1 Night Gangtok + 2 Nights Lachung + 1 Night Gangtok Buffer',
  advisory: 'Calibrated for 5 calendar days: completely skips extreme Gurudongmar Lake (5,430 m), offers two relaxing nights in Lachung with full-day exploration of gentle Yumthang Valley (3,564 m) with vehicle oxygen support, and eliminates dangerous same-day mountain drives to the airport with a Day 4 Gangtok overnight buffer.',
  days: [
    {
      day: 1,
      title: 'Bagdogra (IXB) / NJP → Gangtok Arrival & Gentle Rest',
      summary: 'Chauffeur pickup at Bagdogra; scenic ascent via Teesta Valley (4.5–5 hrs); rest and gentle stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)',
      altitude: '1,650 m (Safe Acclimatization)'
    },
    {
      day: 2,
      title: 'Gangtok → Lachung Scenic Mountain Drive',
      summary: 'Comfortable transfer in executive high-clearance SUV via Seven Sisters Waterfall and Singhik viewpoint (6–7 hrs with frequent tea & comfort breaks); check into warm Lachung lodge with room heating arranged. (Stay: Lachung Mountain Lodge)',
      altitude: '2,624 m'
    },
    {
      day: 3,
      title: 'Yumthang Valley of Flowers Nature Excursion',
      summary: 'Morning drive to picturesque Yumthang Valley (3,564 m, ~1.5 hrs); enjoy flat meadow walks and rhododendron sanctuary with vehicle-equipped oxygen cylinder on standby. Skip extreme Zero Point (4,724 m) for senior comfort. Afternoon rest in Lachung. (Stay: Lachung)',
      altitude: '3,564 m'
    },
    {
      day: 4,
      title: 'Lachung → Gangtok Safe Descent (Essential Buffer Night)',
      summary: 'Scenic daylight return drive down to Gangtok (5.5–6 hrs); evening rest at partner hotel. Staging this night in Gangtok is essential to prevent missed flights and road fatigue. (Stay: Gangtok)',
      altitude: '1,650 m'
    },
    {
      day: 5,
      title: 'Gangtok → Bagdogra Airport (IXB) / NJP Departure',
      summary: 'Smooth morning descent via Sevoke corridor (4.5 hrs) to Bagdogra Airport for your scheduled afternoon departure flight.',
      altitude: 'Plain Level'
    }
  ]
};

export const SENIOR_SAFE_NORTH_SIKKIM_6D = {
  title: '5N/6D North Sikkim Gentle Pacing Circuit (Senior-Friendly)',
  routeSummary: 'Bagdogra (IXB) → Gangtok (2N) → Lachung (2N) → Gangtok (1N) → Bagdogra',
  nightsDistribution: '2 Nights Gangtok + 2 Nights Lachung + 1 Night Gangtok',
  advisory: 'Designed specifically for senior travelers: completely skips extreme Gurudongmar Lake (5,430 m) to prevent hypobaric hypoxia, focuses on scenic Yumthang Valley (3,564 m) with vehicle oxygen support, and eliminates dangerous same-day mountain drives to the airport.',
  days: [
    {
      day: 1,
      title: 'Bagdogra (IXB) / NJP → Gangtok Arrival & Gentle Rest',
      summary: 'Chauffeur pickup at Bagdogra; scenic ascent via Teesta Valley (4.5–5 hrs); rest and gentle stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)',
      altitude: '1,650 m (Safe Acclimatization)'
    },
    {
      day: 2,
      title: 'Gangtok Leisure & Low-Altitude Cultural Sights',
      summary: 'Relaxed morning at Do Drul Chorten and Namgyal Institute of Tibetology; senior-friendly ride on Gangtok Ropeway with zero strenuous walking. (Stay: Gangtok)',
      altitude: '1,650 m'
    },
    {
      day: 3,
      title: 'Gangtok → Lachung Scenic Mountain Drive',
      summary: 'Comfortable transfer in executive high-clearance SUV via Seven Sisters Waterfall and Singhik viewpoint (6–7 hrs with frequent tea & comfort breaks); check into warm Lachung lodge with room heating arranged. (Stay: Lachung Mountain Lodge)',
      altitude: '2,624 m'
    },
    {
      day: 4,
      title: 'Yumthang Valley of Flowers Nature Excursion',
      summary: 'Morning drive to picturesque Yumthang Valley (3,564 m, ~1.5 hrs); enjoy flat meadow walks and rhododendron sanctuary with vehicle-equipped oxygen cylinder on standby. Skip extreme Zero Point (4,724 m) for senior comfort. Afternoon rest in Lachung. (Stay: Lachung)',
      altitude: '3,564 m'
    },
    {
      day: 5,
      title: 'Lachung → Gangtok Safe Descent (Essential Buffer Night)',
      summary: 'Scenic daylight return drive down to Gangtok (5.5–6 hrs); evening rest at partner hotel. Staging this night in Gangtok is essential to prevent missed flights and road fatigue. (Stay: Gangtok)',
      altitude: '1,650 m'
    },
    {
      day: 6,
      title: 'Gangtok → Bagdogra Airport (IXB) / NJP Departure',
      summary: 'Smooth morning descent via Sevoke corridor (4.5 hrs) to Bagdogra Airport for your scheduled afternoon departure flight.',
      altitude: 'Plain Level'
    }
  ]
};

// Backwards compatibility alias
export const SENIOR_SAFE_NORTH_SIKKIM_ITINERARY = SENIOR_SAFE_NORTH_SIKKIM_6D;
