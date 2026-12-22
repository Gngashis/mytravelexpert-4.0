/**
 * MyTravelExpert Concierge Structured Itinerary Extractor
 * 
 * Safely parses unstructured or semi-structured model output (text, markdown, tables)
 * into a strongly-typed ItineraryData model for rich ChatGPT-quality visual rendering.
 * 
 * Works seamlessly with fast SSE streaming: handles complete or in-progress text without crashing.
 */

export interface ItineraryDayItem {
  day: number;
  title: string;
  summary: string;
  highlights: string[];
  meals?: {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
  };
  stay?: {
    name: string;
    location?: string;
    isPartner?: boolean;
    accessibilityNote?: string;
  };
  destinationSlug: string;
  destinationName: string;
  photoUrl: string;
  photoAlt: string;
  photoCaption: string;
  altitude?: string;
}

export interface StructuredItineraryData {
  title: string;
  durationLabel: string;
  daysCount: number;
  nightsCount: number;
  routeSummary: string;
  nightsDistribution: string;
  waypoints: Array<{ name: string; lat: number; lng: number; dayIndex: number }>;
  days: ItineraryDayItem[];
  advisory?: string;
  medicalNotice?: string;
  isSeniorItinerary: boolean;
}

// ---------------------------------------------------------------------------
// Verified Geographic Coordinates for Schematic Route Visualization
// ---------------------------------------------------------------------------
export const VERIFIED_COORDINATES: Record<string, { lat: number; lng: number; elevationM: number }> = {
  bagdogra: { lat: 26.6812, lng: 88.3286, elevationM: 126 },
  njp: { lat: 26.6880, lng: 88.4410, elevationM: 120 },
  gangtok: { lat: 27.3389, lng: 88.6065, elevationM: 1650 },
  darjeeling: { lat: 27.0410, lng: 88.2663, elevationM: 2042 },
  pelling: { lat: 27.3167, lng: 88.2333, elevationM: 2150 },
  kalimpong: { lat: 27.0667, lng: 88.4667, elevationM: 1250 },
  lachung: { lat: 27.6891, lng: 88.7430, elevationM: 2624 },
  lachen: { lat: 27.7167, lng: 88.5500, elevationM: 2694 },
  yumthang: { lat: 27.8286, lng: 88.6958, elevationM: 3564 },
  gurudongmar: { lat: 28.0258, lng: 88.7077, elevationM: 5430 },
  tsomgo: { lat: 27.3742, lng: 88.7619, elevationM: 3753 },
  nathula: { lat: 27.3867, lng: 88.8317, elevationM: 4310 },
  ravangla: { lat: 27.3056, lng: 88.3639, elevationM: 2000 },
  zuluk: { lat: 27.2514, lng: 88.7806, elevationM: 2865 },
  mirik: { lat: 26.8833, lng: 88.1667, elevationM: 1495 },
  kurseong: { lat: 26.8800, lng: 88.2800, elevationM: 1458 },
  dooars: { lat: 26.7167, lng: 88.7667, elevationM: 120 },
  lataguri: { lat: 26.7167, lng: 88.7667, elevationM: 120 }
};

// ---------------------------------------------------------------------------
// Authentic Regional Photograph Mapping (Zero AI Hallucination)
// ---------------------------------------------------------------------------
interface PhotoRef {
  url: string;
  caption: string;
  alt: string;
}

export function matchAuthenticDestinationPhoto(text: string, dayNumber: number): PhotoRef {
  const lower = text.toLowerCase();

  if (lower.includes('darjeeling') && (lower.includes('toy train') || lower.includes('batasia') || lower.includes('railway') || lower.includes('dhr'))) {
    return {
      url: '/images/himalayas/darjeeling_train.jpg',
      caption: 'Darjeeling Himalayan Railway (UNESCO World Heritage)',
      alt: 'Darjeeling Toy Train steam engine at Batasia Loop'
    };
  }
  if (lower.includes('tiger hill') || lower.includes('sunrise') || lower.includes('kanchenjunga sunrise')) {
    return {
      url: '/images/himalayas/kanchenjunga_sunrise.jpg',
      caption: 'Mount Kanchenjunga Sunrise from Tiger Hill (2,590 m)',
      alt: 'Golden dawn illumination across Mount Kanchenjunga'
    };
  }
  if (lower.includes('tea') && (lower.includes('darjeeling') || lower.includes('peshok') || lower.includes('garden'))) {
    return {
      url: '/images/himalayas/darjeeling_tea_garden_view.jpg',
      caption: 'Peshok & Happy Valley Mountain Tea Terraces',
      alt: 'Lush green Himalayan tea estate slopes in Darjeeling'
    };
  }
  if (lower.includes('darjeeling') || lower.includes('chowrasta') || lower.includes('mall road')) {
    return {
      url: '/images/himalayas/darjeeling.jpg',
      caption: 'Darjeeling Queen of the Hills Ridge View',
      alt: 'Scenic view of Darjeeling hillside and promenade'
    };
  }
  if (lower.includes('tsomgo') || lower.includes('changu') || lower.includes('baba mandir')) {
    return {
      url: '/images/himalayas/sikkim.jpg',
      caption: 'Glacial Tsomgo Lake Alpine Sanctuary (3,753 m)',
      alt: 'High altitude Tsomgo lake surrounded by snow-capped peaks'
    };
  }
  if (lower.includes('nathula') || lower.includes('border pass')) {
    return {
      url: '/images/himalayas/nathula.jpg',
      caption: 'Nathula Pass Indo-China Border (4,310 m)',
      alt: 'Historic high-altitude pass along the Himalayan border'
    };
  }
  if (lower.includes('yumthang') || lower.includes('valley of flowers') || lower.includes('shingba')) {
    return {
      url: '/images/himalayas/lachung.jpg',
      caption: 'Yumthang Valley of Flowers Alpine Sanctuary (3,564 m)',
      alt: 'Picturesque valley meadows and pine forests in North Sikkim'
    };
  }
  if (lower.includes('lachung')) {
    return {
      url: '/images/himalayas/lachung.jpg',
      caption: 'Lachung Mountain Hamlet Gateway (2,624 m)',
      alt: 'Traditional hillside settlement in North Sikkim'
    };
  }
  if (lower.includes('lachen')) {
    return {
      url: '/images/himalayas/lachen.jpg',
      caption: 'Lachen High-Mountain Wooden Hamlet (2,694 m)',
      alt: 'Peaceful valley settlement surrounded by alpine peaks'
    };
  }
  if (lower.includes('pelling') || lower.includes('skywalk') || lower.includes('pemayangtse')) {
    return {
      url: '/images/himalayas/pelling.jpg',
      caption: 'Pelling Chenrezig Skywalk & Kanchenjunga Vistas',
      alt: 'Scenic viewpoint in West Sikkim looking towards Kanchenjunga'
    };
  }
  if (lower.includes('ravangla') || lower.includes('buddha park')) {
    return {
      url: '/images/himalayas/ravangla.jpg',
      caption: 'Ravangla Buddha Park Tathagata Tsal (2,000 m)',
      alt: 'Monumental Buddha statue surrounded by mountain ranges'
    };
  }
  if (lower.includes('zuluk') || lower.includes('silk route') || lower.includes('hairpin')) {
    return {
      url: '/images/himalayas/zuluk.jpg',
      caption: 'Zuluk 32-Hairpins Old Silk Route (2,865 m)',
      alt: 'Legendary winding mountain switchbacks of the Old Silk Route'
    };
  }
  if (lower.includes('mirik')) {
    return {
      url: '/images/himalayas/mirik.jpg',
      caption: 'Mirik Sumendu Lake & Pine Forest Footbridge',
      alt: 'Scenic lake nestled among cedar and pine hills'
    };
  }
  if (lower.includes('kurseong')) {
    return {
      url: '/images/himalayas/kurseong.jpg',
      caption: 'Kurseong White Orchid & Makaibari Slopes',
      alt: 'Quiet colonial hill station along the toy train tracks'
    };
  }
  if (lower.includes('dooars') || lower.includes('gorumara') || lower.includes('jaldapara') || lower.includes('lataguri')) {
    return {
      url: '/images/himalayas/dooars.jpg',
      caption: 'Dooars Gorumara & Jaldapara Foothills Wilderness',
      alt: 'Murti river and subtropical forest sanctuary in North Bengal'
    };
  }
  if (lower.includes('bhutan') || lower.includes('paro') || lower.includes('thimphu')) {
    return {
      url: '/images/himalayas/bhutan.jpg',
      caption: 'Tiger’s Nest Taktsang Monastery, Paro, Bhutan',
      alt: 'Clifftop monastery clinging to sheer rock above the Paro valley'
    };
  }
  if (lower.includes('punakha')) {
    return {
      url: '/images/himalayas/punakha.jpg',
      caption: 'Punakha Dzong at the River Confluence, Bhutan',
      alt: 'Historic Bhutanese fortress monastery flanked by jacaranda trees'
    };
  }
  if (lower.includes('bagdogra') || lower.includes('njp') || lower.includes('pickup') || lower.includes('transfer') || lower.includes('chauffeur') || dayNumber === 1) {
    return {
      url: '/images/himalayas/gangtok.jpg',
      caption: 'Gangtok Himalayan Capital Gateway (1,650 m)',
      alt: 'Mountain road ascending into the green hills of Sikkim'
    };
  }

  // General Sikkim / Gangtok default
  return {
    url: '/images/himalayas/gangtok.jpg',
    caption: 'Gangtok Himalayan Capital Panorama (1,650 m)',
    alt: 'Panoramic mountain ridge of Gangtok with prayer flags'
  };
}

// ---------------------------------------------------------------------------
// Main Parser: Extracts Structured Itinerary from Concierge Response
// ---------------------------------------------------------------------------
export function parseStructuredItinerary(text: string): StructuredItineraryData | null {
  if (!text) return null;

  // Detection: Must contain at least Day 1 and Day 2 (or markdown table with Day 1)
  const hasDay1 = /\bDay[\s\u202f\u00a0]*1\b/i.test(text);
  const hasDay2 = /\bDay[\s\u202f\u00a0]*2\b/i.test(text);
  if (!hasDay1 || !hasDay2) return null;

  const lines = text.split('\n');

  // 1. Title Extraction (prefer top heading / bold header in first 3 lines; ignore conversational closings)
  let title = 'Himalayan Bespoke Itinerary';
  const topLines = lines.map((l) => l.trim()).filter(Boolean).slice(0, 3);
  const topHeading = topLines.find((line) => {
    const clean = line.replace(/^[#*\-\s]+|[*\s]+$/g, '').trim();
    return (
      clean.length >= 6 &&
      clean.length <= 72 &&
      !/^day\s*1\b/i.test(clean) &&
      !/^(feel free|let me know|would you like|please let me|happy to)/i.test(clean) &&
      (/^#{1,3}\s/.test(line) || /^\*\*[^*]+\*\*$/.test(line))
    );
  });
  if (topHeading) {
    title = topHeading.replace(/^[#*\-\s]+|[*\s]+$/g, '').trim();
  } else {
    const titleMatch = text.match(/^\s*(?:\*\*)?(?:#+\s*)?([^\n*#]+?(?:Classic|Itinerary|Tour|Circuit|Package|Explorer|Special|Journey|Adventure|Highlights|Holiday|Escape)[^\n*#]*)(?:\*\*)?/im);
    if (
      titleMatch &&
      titleMatch[1].trim().length > 6 &&
      titleMatch[1].trim().length <= 72 &&
      !/^(feel free|let me know|would you like|please let me|happy to)/i.test(titleMatch[1].trim())
    ) {
      title = titleMatch[1].trim();
    } else {
      const firstBold = text.match(/\*\*([^*]+)\*\*/);
      if (firstBold && firstBold[1].length >= 6 && firstBold[1].length < 64 && !/^day\s*1\b/i.test(firstBold[1].trim())) {
        title = firstBold[1].trim();
      }
    }
  }

  // 2. Duration Extraction
  let nightsCount = 5;
  let daysCount = 6;
  const nightsMatch = text.match(/(\d+)\s*(?:nights?|n)\b/i);
  const daysMatch = text.match(/(\d+)\s*(?:days?|d)\b/i);

  if (nightsMatch) {
    nightsCount = parseInt(nightsMatch[1], 10);
    daysCount = daysMatch ? parseInt(daysMatch[1], 10) : nightsCount + 1;
  } else if (daysMatch) {
    daysCount = parseInt(daysMatch[1], 10);
    nightsCount = Math.max(1, daysCount - 1);
  }

  const durationLabel = `${nightsCount} Nights / ${daysCount} Days`;

  // 3. Route Summary & Nights Distribution
  let routeSummary = 'Bagdogra (IXB) → Gangtok → Darjeeling → Bagdogra';
  const arrowLine = lines.find((l) => (l.includes('→') || l.includes('->')) && !l.toLowerCase().includes('day'));
  if (arrowLine) {
    routeSummary = arrowLine.replace(/[*_]/g, '').trim();
    // Strip trailing nights distribution if in same line e.g. "(2 Nights Gangtok...)"
    routeSummary = routeSummary.replace(/\s*\([^)]*nights?[^)]*\)/i, '').trim();
  } else {
    const routeMatch = text.match(/(?:Route(?:\s*Summary)?|\*Route\*)\s*[:—–-]?\s*([^\n]+)/i);
    if (routeMatch) {
      routeSummary = routeMatch[1].replace(/[*_]/g, '').trim();
    }
  }

  let nightsDistribution = `${Math.ceil(nightsCount / 2)}N Gangtok + ${Math.floor(nightsCount / 2)}N Darjeeling`;
  const distMatch = text.match(/(?:Nights\s*Distribution|Hotel\s*stay\s*plan|Stays?)\s*[:—–-]?\s*([^\n]+)/i);
  if (distMatch) {
    nightsDistribution = distMatch[1].replace(/[*_]/g, '').trim();
  }

  // 4. Advisory & Medical Notices
  let advisory: string | undefined;
  const advisoryMatch = text.match(/>\s*\*\*Senior High-Altitude Safety Advisory:\*\*\s*\n([\s\S]*?)(?=\n\n|\n>|$)/i);
  if (advisoryMatch) {
    advisory = advisoryMatch[1].replace(/^>\s*/gm, '').trim();
  }

  let medicalNotice: string | undefined;
  const medicalMatch = text.match(/\*Medical Notice:\s*([^*]+)\*/i);
  if (medicalMatch) {
    medicalNotice = medicalMatch[1].trim();
  }

  const isSeniorItinerary = /senior/i.test(text) || /gentle pacing/i.test(title);

  // 5. Day-by-Day Section Parser
  const days: ItineraryDayItem[] = [];

  // Support both bullet format (• **Day 1:** ...) and table format (| Day 1 | ...)
  let currentDay: Partial<ItineraryDayItem> | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for Day header (e.g. `• **Day 1:** ...` or `**Day 1 – Arrival**` or `| **Day 1** |`)
    const dayHeaderMatch = line.match(/(?:^|\*|•|\|)\s*(?:\*\*)?Day[\s\u202f\u00a0]*(\d+)[\s\u202f\u00a0]*(?:[:–—–|-]|\*\*)\s*(.*)/i);
    if (dayHeaderMatch) {
      if (currentDay && currentDay.day) {
        finalizeDay(currentDay, days);
      }
      const dayNum = parseInt(dayHeaderMatch[1], 10);
      let dayTitleRest = dayHeaderMatch[2].replace(/[*|]/g, '').trim();

      // Check for inline stay e.g. "(Stay: Kingston Gangtok / Rufina Pinasa)"
      let inlineStay: { name: string; isPartner?: boolean } | undefined;
      const stayMatch = dayTitleRest.match(/\(Stay:\s*([^)]+)\)/i);
      if (stayMatch) {
        const sName = stayMatch[1].trim();
        inlineStay = {
          name: sName,
          isPartner: /kingston|kava|rufina|divine/i.test(sName)
        };
        dayTitleRest = dayTitleRest.replace(/\(Stay:\s*[^)]+\)/i, '').trim();
      }

      // Split title and summary if separated by dash or period
      let dayTitle = dayTitleRest;
      let daySummary = '';
      if (dayTitleRest.includes('—')) {
        const parts = dayTitleRest.split('—');
        dayTitle = parts[0].trim();
        daySummary = parts.slice(1).join('—').trim();
      } else if (dayTitleRest.includes(' - ')) {
        const parts = dayTitleRest.split(' - ');
        dayTitle = parts[0].trim();
        daySummary = parts.slice(1).join(' - ').trim();
      }

      currentDay = {
        day: dayNum,
        title: dayTitle || `Day ${dayNum}`,
        summary: daySummary || dayTitleRest,
        highlights: [],
        stay: inlineStay
      };
      continue;
    }

    if (!currentDay) continue;

    // Extract Meals if present
    const mealMatch = line.match(/(?:Meals?|Food|Dining)\s*[:—–-]?\s*([^\n|]+)/i);
    if (mealMatch) {
      const mealStr = mealMatch[1].trim();
      currentDay.meals = {
        breakfast: mealStr.includes('Breakfast') ? 'Included at Hotel' : undefined,
        lunch: mealStr.includes('Lunch') ? 'Local Himalayan Café / En-route' : undefined,
        dinner: mealStr.includes('Dinner') ? 'Partner Hotel Dining' : undefined
      };
      continue;
    }

    // Extract Stay if present
    const stayMatch = line.match(/(?:Stay|Hotel|Overnight(?:\s*stay)?)\s*(?:at|in|:)?\s*([^\n|.]+)/i);
    if (stayMatch) {
      const stayName = stayMatch[1].replace(/[*_()]/g, '').trim();
      if (stayName && stayName.length > 3 && !stayName.toLowerCase().includes('flight')) {
        const isPartner = /kingston|kava|rufina|divine/i.test(stayName);
        currentDay.stay = {
          name: stayName,
          isPartner
        };
      }
    }

    // Bullet points / highlights
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
      const cleanBullet = line.replace(/^[•\-*]\s*/, '').replace(/[*_]/g, '').trim();
      if (cleanBullet.length > 4 && !cleanBullet.toLowerCase().startsWith('stay') && !cleanBullet.toLowerCase().startsWith('meal')) {
        currentDay.highlights = currentDay.highlights || [];
        currentDay.highlights.push(cleanBullet);
      }
    } else if (line.length > 10 && !line.startsWith('|') && !line.startsWith('>')) {
      // Append to summary
      if (!currentDay.summary) {
        currentDay.summary = line.replace(/[*_]/g, '').trim();
      }
    }
  }

  if (currentDay && currentDay.day) {
    finalizeDay(currentDay, days);
  }

  if (days.length === 0) return null;

  // Calibrate duration against actual parsed day items to eliminate off-by-one labeling defects
  const actualDaysCount = days.length;
  let resolvedNights = Math.max(1, actualDaysCount - 1);
  if (nightsMatch) {
    const parsedN = parseInt(nightsMatch[1], 10);
    if (parsedN === actualDaysCount - 1 || parsedN === actualDaysCount) {
      resolvedNights = parsedN;
    }
  }
  const calibratedDurationLabel = `${resolvedNights} Night${resolvedNights > 1 ? 's' : ''} / ${actualDaysCount} Day${actualDaysCount > 1 ? 's' : ''}`;

  // 6. Assemble Waypoints for Schematic Map
  const waypoints = generateWaypointsFromDays(days);

  return {
    title,
    durationLabel: calibratedDurationLabel,
    daysCount: actualDaysCount,
    nightsCount: resolvedNights,
    routeSummary,
    nightsDistribution,
    waypoints,
    days,
    advisory,
    medicalNotice,
    isSeniorItinerary
  };
}

function finalizeDay(day: Partial<ItineraryDayItem>, list: ItineraryDayItem[]) {
  const dayNum = day.day || list.length + 1;
  const combinedText = `${day.title || ''} ${day.summary || ''} ${(day.highlights || []).join(' ')}`;
  const photo = matchAuthenticDestinationPhoto(combinedText, dayNum);

  // Extract destination name
  let destName = 'Sikkim & Darjeeling';
  let destSlug = 'gangtok';
  if (/darjeeling|tiger hill|toy train/i.test(combinedText)) {
    destName = 'Darjeeling';
    destSlug = 'darjeeling';
  } else if (/tsomgo|nathula/i.test(combinedText)) {
    destName = 'Tsomgo & Nathula';
    destSlug = 'nathula';
  } else if (/yumthang|lachung/i.test(combinedText)) {
    destName = 'Lachung & Yumthang';
    destSlug = 'lachung';
  } else if (/lachen/i.test(combinedText)) {
    destName = 'Lachen';
    destSlug = 'lachen';
  } else if (/pelling/i.test(combinedText)) {
    destName = 'Pelling';
    destSlug = 'pelling';
  } else if (/gangtok/i.test(combinedText)) {
    destName = 'Gangtok';
    destSlug = 'gangtok';
  } else if (/bagdogra|njp/i.test(combinedText)) {
    destName = 'Bagdogra Gateway';
    destSlug = 'bagdogra';
  }

  // Ensure default meals if not explicitly specified
  const meals = day.meals || {
    breakfast: dayNum > 1 ? 'Buffet Breakfast at Hotel' : undefined,
    lunch: 'Scenic Mountain Stop / Local Café',
    dinner: 'Dinner at Hotel Residence'
  };

  list.push({
    day: dayNum,
    title: day.title || `Day ${dayNum}`,
    summary: day.summary || (day.highlights && day.highlights[0]) || 'Scenic mountain transfer and local discovery.',
    highlights: day.highlights && day.highlights.length > 0 ? day.highlights.slice(0, 4) : ['Scenic Himalayan highway drive', 'Hotel check-in & relaxation', 'Evening promenade stroll'],
    meals,
    stay: day.stay,
    destinationSlug: destSlug,
    destinationName: destName,
    photoUrl: photo.url,
    photoAlt: photo.alt,
    photoCaption: photo.caption
  });
}

function generateWaypointsFromDays(days: ItineraryDayItem[]): Array<{ name: string; lat: number; lng: number; dayIndex: number }> {
  const points: Array<{ name: string; lat: number; lng: number; dayIndex: number }> = [];

  days.forEach((d) => {
    const slug = d.destinationSlug.toLowerCase();
    const coord = VERIFIED_COORDINATES[slug] || VERIFIED_COORDINATES.gangtok;
    points.push({
      name: d.destinationName,
      lat: coord.lat,
      lng: coord.lng,
      dayIndex: d.day
    });
  });

  return points;
}
