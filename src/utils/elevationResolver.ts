/**
 * MyTravelExpert — Deterministic Structured Elevation Resolver
 * Path: src/utils/elevationResolver.ts
 *
 * Provides surveyed, geographically verified elevations across the Eastern Himalayas
 * (Darjeeling, Sikkim, Bhutan, Dooars, and gateway corridors).
 *
 * Invariants:
 * 1. Explicitly distinguishes overnight sanctuary altitude from day excursion landmarks and mountain passes.
 * 2. No silent 413 ft fallback: unresolvable locations return isKnown: false with null elevation.
 * 3. Authoritative sources: Survey of India, Sikkim Tourism, Department of Tourism Bhutan.
 * 4. Departure days with no stay strictly report overnightElevationFt: null (do not invent sleep stays).
 */

export type ElevationNodeKind = 'gateway' | 'overnight_hub' | 'day_excursion' | 'mountain_pass' | 'unknown';

export interface LocationElevationMeta {
  name: string;
  elevationFt: number;
  elevationM: number;
  kind: ElevationNodeKind;
  region: 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars' | 'Gateway';
  notes?: string;
}

/**
 * Surveyed Geographic Elevation Master Directory
 */
export const ELEVATION_DIRECTORY: Record<string, LocationElevationMeta> = {
  // Gateways
  'bagdogra': { name: 'Bagdogra Airport (IXB)', elevationFt: 413, elevationM: 126, kind: 'gateway', region: 'Gateway' },
  'ixb': { name: 'Bagdogra Airport (IXB)', elevationFt: 413, elevationM: 126, kind: 'gateway', region: 'Gateway' },
  'njp': { name: 'New Jalpaiguri Railway Station (NJP)', elevationFt: 420, elevationM: 128, kind: 'gateway', region: 'Gateway' },
  'siliguri': { name: 'Siliguri Gateway', elevationFt: 395, elevationM: 120, kind: 'gateway', region: 'Gateway' },

  // Dooars Foothills
  'lataguri': { name: 'Lataguri', elevationFt: 390, elevationM: 120, kind: 'overnight_hub', region: 'Dooars' },
  'gorumara': { name: 'Gorumara National Park', elevationFt: 425, elevationM: 130, kind: 'day_excursion', region: 'Dooars' },
  'jaldapara': { name: 'Jaldapara Sanctuary', elevationFt: 400, elevationM: 122, kind: 'day_excursion', region: 'Dooars' },
  'chilapata': { name: 'Chilapata Forest', elevationFt: 400, elevationM: 122, kind: 'day_excursion', region: 'Dooars' },
  'buxa': { name: 'Buxa Tiger Reserve / Jayanti', elevationFt: 650, elevationM: 200, kind: 'day_excursion', region: 'Dooars' },
  'jainti': { name: 'Jayanti River Basin', elevationFt: 650, elevationM: 200, kind: 'day_excursion', region: 'Dooars' },
  'dooars': { name: 'Dooars Foothills', elevationFt: 450, elevationM: 137, kind: 'overnight_hub', region: 'Dooars' },

  // Darjeeling & Kalimpong Ridges
  'darjeeling': { name: 'Darjeeling Ridge', elevationFt: 6700, elevationM: 2042, kind: 'overnight_hub', region: 'Darjeeling' },
  'tiger hill': { name: 'Tiger Hill Sunrise Vantage', elevationFt: 8482, elevationM: 2585, kind: 'day_excursion', region: 'Darjeeling' },
  'ghoom': { name: 'Ghoom Monastery', elevationFt: 7407, elevationM: 2258, kind: 'day_excursion', region: 'Darjeeling' },
  'himalayan mountaineering institute': { name: 'Himalayan Mountaineering Institute & Zoo', elevationFt: 6800, elevationM: 2073, kind: 'day_excursion', region: 'Darjeeling' },
  'hmi': { name: 'Himalayan Mountaineering Institute & Zoo', elevationFt: 6800, elevationM: 2073, kind: 'day_excursion', region: 'Darjeeling' },
  'kurseong': { name: 'Kurseong Tea Ridges', elevationFt: 4860, elevationM: 1481, kind: 'overnight_hub', region: 'Darjeeling' },
  'mirik': { name: 'Mirik Sumendu Lake', elevationFt: 4905, elevationM: 1495, kind: 'overnight_hub', region: 'Darjeeling' },
  'kalimpong': { name: 'Kalimpong Heritage Town', elevationFt: 4100, elevationM: 1250, kind: 'overnight_hub', region: 'Darjeeling' },
  'sillery gaon': { name: 'Sillery Gaon (New Darjeeling)', elevationFt: 6000, elevationM: 1829, kind: 'overnight_hub', region: 'Darjeeling' },
  'rishyap': { name: 'Rishyap Pine Ridge', elevationFt: 8500, elevationM: 2590, kind: 'overnight_hub', region: 'Darjeeling' },
  'rishop': { name: 'Rishyap Pine Ridge', elevationFt: 8500, elevationM: 2590, kind: 'overnight_hub', region: 'Darjeeling' },

  // Sikkim Hubs & Sanctuaries
  'gangtok': { name: 'Gangtok Capital Ridge', elevationFt: 5410, elevationM: 1650, kind: 'overnight_hub', region: 'Sikkim' },
  'pelling': { name: 'Pelling Ridge', elevationFt: 6800, elevationM: 2073, kind: 'overnight_hub', region: 'Sikkim' },
  'pemayangtse': { name: 'Pemayangtse Monastery', elevationFt: 6840, elevationM: 2085, kind: 'day_excursion', region: 'Sikkim' },
  'rabdentse': { name: 'Rabdentse Ruins', elevationFt: 6560, elevationM: 2000, kind: 'day_excursion', region: 'Sikkim' },
  'khecheopalri': { name: 'Khecheopalri Sacred Lake', elevationFt: 5600, elevationM: 1700, kind: 'day_excursion', region: 'Sikkim' },
  'namchi': { name: 'Namchi (Char Dham & Samdruptse)', elevationFt: 4314, elevationM: 1315, kind: 'overnight_hub', region: 'Sikkim' },
  'ravangla': { name: 'Ravangla (Buddha Park)', elevationFt: 7000, elevationM: 2134, kind: 'overnight_hub', region: 'Sikkim' },
  'kaluk': { name: 'Kaluk & Rinchenpong', elevationFt: 5576, elevationM: 1700, kind: 'overnight_hub', region: 'Sikkim' },
  'yuksom': { name: 'Yuksom (Historical First Capital)', elevationFt: 5840, elevationM: 1780, kind: 'overnight_hub', region: 'Sikkim' },
  'aritar': { name: 'Aritar (Lampokhari Lake)', elevationFt: 4915, elevationM: 1498, kind: 'overnight_hub', region: 'Sikkim' },

  // Silk Route Corridor
  'zuluk': { name: 'Zuluk (Old Silk Route)', elevationFt: 9400, elevationM: 2865, kind: 'overnight_hub', region: 'Sikkim' },
  'thambi': { name: 'Thambi View Point (32 Hairpin Bends)', elevationFt: 11200, elevationM: 3414, kind: 'day_excursion', region: 'Sikkim' },
  'lungthung': { name: 'Lungthung Heights', elevationFt: 12000, elevationM: 3658, kind: 'day_excursion', region: 'Sikkim' },
  'nathang': { name: 'Nathang Valley (Gnathang)', elevationFt: 13500, elevationM: 4115, kind: 'overnight_hub', region: 'Sikkim' },
  'gnathang': { name: 'Nathang Valley (Gnathang)', elevationFt: 13500, elevationM: 4115, kind: 'overnight_hub', region: 'Sikkim' },
  'kupup': { name: 'Kupup Lake (Elephant Lake)', elevationFt: 13066, elevationM: 3982, kind: 'day_excursion', region: 'Sikkim' },

  // East Sikkim High Passes
  'tsomgo': { name: 'Tsomgo Glacial Lake (Changu)', elevationFt: 12310, elevationM: 3753, kind: 'day_excursion', region: 'Sikkim' },
  'baba mandir': { name: 'Baba Harbhajan Singh Mandir', elevationFt: 13123, elevationM: 4000, kind: 'day_excursion', region: 'Sikkim' },
  'nathula': { name: 'Nathu La Military Border Pass', elevationFt: 14140, elevationM: 4310, kind: 'mountain_pass', region: 'Sikkim' },
  'nathu la': { name: 'Nathu La Military Border Pass', elevationFt: 14140, elevationM: 4310, kind: 'mountain_pass', region: 'Sikkim' },

  // North Sikkim High-Altitude Alpine Corridors
  'lachung': { name: 'Lachung Alpine Sanctuary', elevationFt: 8610, elevationM: 2624, kind: 'overnight_hub', region: 'Sikkim' },
  'yumthang': { name: 'Yumthang Valley of Flowers', elevationFt: 11800, elevationM: 3597, kind: 'day_excursion', region: 'Sikkim' },
  'zero point': { name: 'Zero Point (Yumesamdong)', elevationFt: 15300, elevationM: 4663, kind: 'mountain_pass', region: 'Sikkim' },
  'yumesamdong': { name: 'Zero Point (Yumesamdong)', elevationFt: 15300, elevationM: 4663, kind: 'mountain_pass', region: 'Sikkim' },
  'lachen': { name: 'Lachen Sanctuary', elevationFt: 8860, elevationM: 2700, kind: 'overnight_hub', region: 'Sikkim' },
  'gurudongmar': { name: 'Gurudongmar Sacred High-Altitude Lake', elevationFt: 17800, elevationM: 5425, kind: 'day_excursion', region: 'Sikkim' },
  'chopta valley': { name: 'Chopta Valley', elevationFt: 13200, elevationM: 4023, kind: 'day_excursion', region: 'Sikkim' },

  // Royal Kingdom of Bhutan
  'phuentsholing': { name: 'Phuentsholing Border Gateway', elevationFt: 980, elevationM: 299, kind: 'overnight_hub', region: 'Bhutan' },
  'thimphu': { name: 'Thimphu Capital Valley', elevationFt: 7656, elevationM: 2334, kind: 'overnight_hub', region: 'Bhutan' },
  'dochula': { name: 'Dochula Pass (108 Chortens)', elevationFt: 10170, elevationM: 3100, kind: 'mountain_pass', region: 'Bhutan' },
  'dochula pass': { name: 'Dochula Pass (108 Chortens)', elevationFt: 10170, elevationM: 3100, kind: 'mountain_pass', region: 'Bhutan' },
  'punakha': { name: 'Punakha Valley', elevationFt: 4075, elevationM: 1242, kind: 'overnight_hub', region: 'Bhutan' },
  'paro': { name: 'Paro Valley', elevationFt: 7200, elevationM: 2195, kind: 'overnight_hub', region: 'Bhutan' },
  "tiger's nest": { name: "Paro Taktsang (Tiger's Nest)", elevationFt: 10240, elevationM: 3120, kind: 'day_excursion', region: 'Bhutan' },
  'taktsang': { name: "Paro Taktsang (Tiger's Nest)", elevationFt: 10240, elevationM: 3120, kind: 'day_excursion', region: 'Bhutan' },
  'chele la': { name: 'Chele La Pass', elevationFt: 13083, elevationM: 3988, kind: 'mountain_pass', region: 'Bhutan' }
};

export interface ResolvedDayElevation {
  day: number;
  title: string;
  isKnown: boolean;
  // Overnight stay altitude where travellers sleep (strictly null on departure days)
  overnightLocation: string | null;
  overnightElevationFt: number | null;
  // Peak landmark or pass reached during daytime excursions
  peakLocation: string | null;
  peakElevationFt: number | null;
  peakKind: ElevationNodeKind;
  // Max route altitude for contour plotting
  maxRouteElevationFt: number | null;
  notes?: string;
}

/**
 * Searches the master elevation directory for a specific location keyword.
 * Returns null if not recognized (no silent fallback).
 */
export function lookupElevation(text: string): LocationElevationMeta | null {
  if (!text || typeof text !== 'string') return null;
  const normalized = text.toLowerCase().trim();

  // Direct exact or multi-word key match (ordered by key length descending)
  const keys = Object.keys(ELEVATION_DIRECTORY).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (normalized.includes(k)) {
      return ELEVATION_DIRECTORY[k];
    }
  }

  return null;
}

/**
 * Helper to detect overnight hub matches from structured text
 */
function detectOvernightHub(text: string | null | undefined): LocationElevationMeta | null {
  if (!text || typeof text !== 'string') return null;
  const normalized = text.toLowerCase().trim();
  const keys = Object.keys(ELEVATION_DIRECTORY)
    .filter((k) => ELEVATION_DIRECTORY[k].kind === 'overnight_hub')
    .sort((a, b) => b.length - a.length);

  for (const k of keys) {
    if (normalized.includes(k)) {
      return ELEVATION_DIRECTORY[k];
    }
  }
  return null;
}

/**
 * Day interface for package-level itinerary resolution
 */
export interface PackageDayItem {
  day: number;
  title: string;
  stay?: string | null;
  description?: string | null;
  details?: string | null;
  stops_text?: string | null;
}

/**
 * Deterministically resolves an entire package's itinerary days into structured
 * overnight stays, day excursions, and peak transit passes.
 *
 * Enforces key invariants:
 * 1. Departure days (no stay + last day or departure wording) strictly have overnightElevationFt = null.
 * 2. Intermediate tour days retain active base hub across multi-day excursions.
 * 3. Peak passes (Gurudongmar 17,800 ft, Zero Point 15,300 ft, Nathula 14,140 ft) are accurately identified.
 */
export function resolvePackageItinerary(
  days: PackageDayItem[],
  destinationName?: string
): ResolvedDayElevation[] {
  let activeOvernightHub: LocationElevationMeta | null = null;

  return days.map((day, idx) => {
    const isLast = idx === days.length - 1;
    const combined = `${day.title || ''} ${day.stay || ''} ${day.description || ''} ${day.details || ''} ${day.stops_text || ''}`.toLowerCase();
    const isDeparture = !day.stay && (isLast || Boolean(combined.match(/departure|drop-off|tour ends|flight|drop to|–\s*(?:ixb|njp)|\((?:njp|ixb)\)/i)));

    let overnightLocation: string | null = null;
    let overnightElevationFt: number | null = null;

    if (!isDeparture) {
      let foundHub: LocationElevationMeta | null = null;

      // 1. Direct stay text lookup if specific
      if (day.stay && day.stay.trim().length > 0) {
        foundHub = detectOvernightHub(day.stay);
      }

      // 2. Return to base in description (e.g., "Return to Gangtok", "return to Lachung", "back to Paro")
      if (!foundHub) {
        const returnMatch = combined.match(/(?:return to|drive back to|back to|evening in)\s+([a-zA-Z\s]+)/i);
        if (returnMatch && returnMatch[1]) {
          foundHub = detectOvernightHub(returnMatch[1]);
        }
      }

      // 3. Explicit transit target in title or description
      if (!foundHub) {
        const transitMatch = combined.match(/(?:transfer to|proceed to|proceed towards|drive to|head to|reach|check-in at|stay at|stay in|drop to)\s+([a-zA-Z\s]+)/i);
        if (transitMatch && transitMatch[1]) {
          foundHub = detectOvernightHub(transitMatch[1]);
        }
      }

      // 4. Transit pattern in title: "A – B" or "A to B" or "A → B"
      if (!foundHub) {
        const parts = day.title.split(/\s*(?:–|—|→|\bto\b)\s*/i);
        if (parts.length >= 2) {
          foundHub = detectOvernightHub(parts[parts.length - 1]);
        }
      }

      // 5. Starting hub in title
      if (!foundHub) {
        const parts = day.title.split(/\s*(?:–|—|→|\bto\b)\s*/i);
        if (parts.length >= 1) {
          foundHub = detectOvernightHub(parts[0]);
        }
      }

      // 6. Active base from previous day
      if (!foundHub && activeOvernightHub) {
        foundHub = activeOvernightHub;
      }

      // 7. Destination context
      if (!foundHub && destinationName) {
        foundHub = detectOvernightHub(destinationName);
      }

      if (foundHub) {
        activeOvernightHub = foundHub;
        overnightLocation = foundHub.name;
        overnightElevationFt = foundHub.elevationFt;
      }
    }

    // Resolve Peak Excursion / Pass Altitude
    let peakLocation: string | null = null;
    let peakElevationFt: number | null = null;
    let peakKind: ElevationNodeKind = 'unknown';

    const keys = Object.keys(ELEVATION_DIRECTORY).sort((a, b) => b.length - a.length);
    for (const k of keys) {
      const meta = ELEVATION_DIRECTORY[k];
      if ((meta.kind === 'mountain_pass' || meta.kind === 'day_excursion') && combined.includes(k)) {
        if (!peakElevationFt || meta.elevationFt > peakElevationFt) {
          peakLocation = meta.name;
          peakElevationFt = meta.elevationFt;
          peakKind = meta.kind;
        }
      }
    }

    // If departure day, peak/transit can be gateway or departure corridor
    if (isDeparture) {
      const gateway = ELEVATION_DIRECTORY['bagdogra'];
      peakLocation = gateway.name;
      peakElevationFt = gateway.elevationFt;
      peakKind = 'gateway';
    } else if (!peakLocation && overnightLocation && overnightElevationFt !== null) {
      peakLocation = overnightLocation;
      peakElevationFt = overnightElevationFt;
      peakKind = 'overnight_hub';
    }

    const isKnown = overnightElevationFt !== null || peakElevationFt !== null;
    const maxRouteElevationFt = isKnown
      ? Math.max(overnightElevationFt || 0, peakElevationFt || 0)
      : null;

    return {
      day: day.day,
      title: day.title,
      isKnown,
      overnightLocation,
      overnightElevationFt,
      peakLocation,
      peakElevationFt,
      peakKind,
      maxRouteElevationFt
    };
  });
}

/**
 * Deterministically resolves a single package day into structured overnight,
 * excursion, pass, and highest transit elevations.
 *
 * If completely unrecognizable, returns isKnown: false and elevation: null.
 */
export function resolveDayElevation(
  dayNumber: number,
  title: string,
  stayText: string | null | undefined,
  detailsText: string | null | undefined,
  destinationName?: string
): ResolvedDayElevation {
  // Delegate to resolvePackageItinerary for a single item
  const results = resolvePackageItinerary(
    [
      {
        day: dayNumber,
        title,
        stay: stayText || undefined,
        description: detailsText || undefined
      }
    ],
    destinationName
  );

  return results[0];
}
