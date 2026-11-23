export interface SanctuaryTelemetry {
  slug: string;
  altitudeFt: number;
  altitudeDisplay: string;
  altitudeBand: 'glacial-ridge' | 'capital-ridge' | 'sacred-valley';
  altitudeBandLabel: string;
  mountainVista: string;
  heatingSystem: string;
  powerBackup: string;
  culinaryTradition: string;
  chauffeurStay: boolean;
  landmarkProximity: string;
  bestSeason: string;
  architecturalStyle: string;
  roomHighlights: {
    tier: string;
    description: string;
    view: string;
    sizeSqFt?: number;
  }[];
}

export const SANCTUARY_TELEMETRY: Record<string, SanctuaryTelemetry> = {
  'kingston-gangtok': {
    slug: 'kingston-gangtok',
    altitudeFt: 5500,
    altitudeDisplay: '5,500 ft / 1,676 m',
    altitudeBand: 'capital-ridge',
    altitudeBandLabel: 'Capital Ridge Corridor',
    mountainVista: 'Upper Sichey Valley & Ranka Ridge Panorama',
    heatingSystem: 'Ceramic Room Heaters & Heated Blankets on Request',
    powerBackup: '24/7 Heavy-Duty Diesel Generator',
    culinaryTradition: 'In-House Multi-Cuisine Fine Dining & Sikkimese Specialties',
    chauffeurStay: true,
    landmarkProximity: '1.2 km to MG Marg · Near Sangram Bhawan',
    bestSeason: 'Year-Round (March–May & Oct–Jan for clearest skies)',
    architecturalStyle: 'Modern Himalayan Boutique Hotel',
    roomHighlights: [
      { tier: 'Deluxe Room', description: 'Cozy mountain-facing room with hardwood accents and modern en-suite bath', view: 'Valley View', sizeSqFt: 240 },
      { tier: 'Super Deluxe Room', description: 'Spacious corner room with panoramic picture windows and valley balcony', view: 'Panoramic Ridge', sizeSqFt: 310 },
      { tier: 'Suite Room', description: 'Executive suite with private sitting salon, deep soaking bathtub, and ridge outlook', view: 'Full Valley Panorama', sizeSqFt: 420 },
      { tier: 'Twin Bed Room', description: 'Comfortable double arrangement ideal for traveling companions and families', view: 'City & Ridge', sizeSqFt: 260 }
    ]
  },
  'kava-suites': {
    slug: 'kava-suites',
    altitudeFt: 4314,
    altitudeDisplay: '4,314 ft / 1,315 m',
    altitudeBand: 'sacred-valley',
    altitudeBandLabel: 'Valley & Sacred Foothills',
    mountainVista: 'Samdruptse Hill & Rangit River Valley Horizon',
    heatingSystem: 'Electric Blanket Warmer Sets & Climate Comfort Units',
    powerBackup: 'Automated Inverter & Generator Redundancy',
    culinaryTradition: 'Organic South Sikkim Harvest Kitchen & Indian Classics',
    chauffeurStay: true,
    landmarkProximity: '4.0 km to Siddhesvara Dham (Char Dham) · 18 km to Temi Tea',
    bestSeason: 'September to May (Cherry blossom season in November)',
    architecturalStyle: 'Contemporary Scenic Mountain Lodge',
    roomHighlights: [
      { tier: 'Deluxe Valley View', description: 'Private balcony looking over the lush terraces of South Sikkim', view: 'Samdruptse Hill', sizeSqFt: 260 },
      { tier: 'Executive Family Suite', description: 'Interconnected twin-chamber accommodation with mountain-facing lounge', view: 'Rangit Valley', sizeSqFt: 380 }
    ]
  },
  'rufina-pinasa-residency': {
    slug: 'rufina-pinasa-residency',
    altitudeFt: 5410,
    altitudeDisplay: '5,410 ft / 1,649 m',
    altitudeBand: 'capital-ridge',
    altitudeBandLabel: 'Capital Ridge Corridor',
    mountainVista: 'Gangtok Promenade & Enchey Monastery Ridgeline',
    heatingSystem: 'Dual Radiant Heaters & High-Loft Thermal Duvets',
    powerBackup: 'Dedicated DG Redundancy Line',
    culinaryTradition: 'North Indian, Continental & Traditional Himalayan Comfort Fare',
    chauffeurStay: true,
    landmarkProximity: '500m pedestrian stroll to MG Marg Promenade',
    bestSeason: 'March to June & September to December',
    architecturalStyle: 'Classic Alpine City Residency',
    roomHighlights: [
      { tier: 'Deluxe Urban Room', description: 'Soundproofed alpine accommodation just steps from the capital promenade', view: 'Capital Cityscape', sizeSqFt: 230 },
      { tier: 'Super Deluxe Balcony', description: 'Elevated floor suite with walk-out private balcony over the valley', view: 'Valley & Enchey Ridge', sizeSqFt: 290 }
    ]
  },
  'divine-himalayan-resort': {
    slug: 'divine-himalayan-resort',
    altitudeFt: 6700,
    altitudeDisplay: '6,700 ft / 2,042 m',
    altitudeBand: 'glacial-ridge',
    altitudeBandLabel: 'High Glacial Ridge',
    mountainVista: 'Unobstructed 180° Kanchenjunga Main Range (8,586m) & Lebong Valley',
    heatingSystem: 'Radiator Space Heating & Evening Turndown Hot Water Bottles',
    powerBackup: 'Full-Capacity Commercial Generator',
    culinaryTradition: 'First-Flush Darjeeling Tea Lounge & Colonial Heritage Dining',
    chauffeurStay: true,
    landmarkProximity: '2.5 km to Mall Road · Near Happy Valley Tea Estate',
    bestSeason: 'October to May (December–January for snow-dusted vistas)',
    architecturalStyle: 'Colonial Hill Station Retreat',
    roomHighlights: [
      { tier: 'Kanchenjunga View Deluxe', description: 'Wake up to the golden sunrise over Mt. Kanchenjunga from your bed', view: 'Direct Kanchenjunga', sizeSqFt: 280 },
      { tier: 'Colonial Heritage Suite', description: 'Antique teak furnishings, fireplace alcove, and panoramic tea valley bay windows', view: 'Kanchenjunga & Tea Estate', sizeSqFt: 410 }
    ]
  },
  'divine-the-celeste': {
    slug: 'divine-the-celeste',
    altitudeFt: 7200,
    altitudeDisplay: '7,200 ft / 2,195 m',
    altitudeBand: 'glacial-ridge',
    altitudeBandLabel: 'High Glacial Ridge',
    mountainVista: 'Dramatic 180° Kanchenjunga East Face & Singalila Range Panorama',
    heatingSystem: 'High-Altitude Radiators & Multi-Layer Winter Thermal Quilts',
    powerBackup: 'Commercial Diesel Generator with Instant Automatic Switch',
    culinaryTradition: '100% Dedicated Pure Vegetarian & Jain-Friendly Himalayan Kitchen',
    chauffeurStay: true,
    landmarkProximity: '3.0 km to Pemayangtse Monastery · 2.2 km to Pelling Skywalk',
    bestSeason: 'September to May (Crispest crystal-clear Kanchenjunga vistas in Nov–Feb)',
    architecturalStyle: 'High-Altitude Panoramic Sanctuary',
    roomHighlights: [
      { tier: 'Imperial Mountain View', description: 'Floor-to-ceiling glass framing the world’s third highest peak in full panorama', view: 'Direct Mt. Kanchenjunga', sizeSqFt: 300 },
      { tier: 'Celeste Valley Suite', description: 'Wrap-around balcony overlooking the sacred forested valleys of West Sikkim', view: 'Singalila Range & Valley', sizeSqFt: 430 }
    ]
  },
  'rufina-premiere-hotels-amp-resorts': {
    slug: 'rufina-premiere-hotels-amp-resorts',
    altitudeFt: 5200,
    altitudeDisplay: '5,200 ft / 1,585 m',
    altitudeBand: 'capital-ridge',
    altitudeBandLabel: 'Capital Ridge Corridor',
    mountainVista: 'Cascading Forested Valley & Eastern Himalayan Cloud Inversions',
    heatingSystem: 'Climate-Controlled Suites & Ceramic Convector Heating',
    powerBackup: 'Dual Generator Setup with 100% Power Redundancy',
    culinaryTradition: 'Full-Service Resort Dining, Lounge Bar & Chauffeur Room Service',
    chauffeurStay: true,
    landmarkProximity: 'East Sikkim valley setting · Quick connection to Rumtek circuit',
    bestSeason: 'Year-Round (Lush monsoon greenery in July–Aug; crystal skies in winter)',
    architecturalStyle: 'Full-Service Mountain Resort & Spa Base',
    roomHighlights: [
      { tier: 'Valley Deluxe', description: 'Serene forested outlook with sound of mountain streams and birdsong', view: 'Forest & Valley', sizeSqFt: 270 },
      { tier: 'Premiere Executive Suite', description: 'Expansive private suite with separate living parlor and cocktail minibar', view: 'Valley Panorama', sizeSqFt: 450 }
    ]
  }
};

export function getSanctuaryTelemetry(slug: string): SanctuaryTelemetry {
  const norm = slug.toLowerCase();
  if (norm.includes('pelling') || norm.includes('celeste')) {
    return SANCTUARY_TELEMETRY['divine-the-celeste'];
  }
  if (norm.includes('darjeeling') || norm.includes('vintage')) {
    return SANCTUARY_TELEMETRY['divine-himalayan-resort'];
  }
  if (norm.includes('kava') || norm.includes('namchi')) {
    return SANCTUARY_TELEMETRY['kava-suites'];
  }
  if (norm.includes('pinasa') || norm.includes('gangtok-rufina')) {
    return SANCTUARY_TELEMETRY['rufina-pinasa-residency'];
  }
  if (norm.includes('premiere')) {
    return SANCTUARY_TELEMETRY['rufina-premiere-hotels-amp-resorts'];
  }
  return SANCTUARY_TELEMETRY['kingston-gangtok'];
}
