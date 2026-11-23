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
  verificationStatus: string;
  roomHighlights: {
    tier: string;
    description: string;
    view: string;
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
    heatingSystem: 'Room heaters & heated blankets on seasonal request (subject to grid load)',
    powerBackup: 'Generator backup for primary lighting and reception circuits during cuts',
    culinaryTradition: 'In-House Multi-Cuisine Dining & Sikkimese Regional Specialties',
    chauffeurStay: true,
    landmarkProximity: '1.2 km to MG Marg · Near Sangram Bhawan',
    bestSeason: 'Year-Round (March–May & Oct–Jan for clearest skies)',
    architecturalStyle: 'Modern Himalayan Boutique Hotel',
    verificationStatus: 'Partner property · Seasonal heating & room availability confirmed by Bagdogra desk per reservation',
    roomHighlights: [
      { tier: 'Deluxe Room', description: 'Cozy mountain-facing room with hardwood accents and en-suite bath', view: 'Valley View' },
      { tier: 'Super Deluxe Room', description: 'Corner accommodation with picture windows and valley balcony', view: 'Panoramic Ridge' },
      { tier: 'Suite Room', description: 'Executive accommodation with sitting area, deep bathtub, and ridge outlook', view: 'Full Valley Panorama' },
      { tier: 'Twin Bed Room', description: 'Double configuration suitable for traveling companions and families', view: 'City & Ridge' }
    ]
  },
  'kava-suites': {
    slug: 'kava-suites',
    altitudeFt: 4314,
    altitudeDisplay: '4,314 ft / 1,315 m',
    altitudeBand: 'sacred-valley',
    altitudeBandLabel: 'Valley & Sacred Foothills',
    mountainVista: 'Samdruptse Hill & Rangit River Valley Horizon',
    heatingSystem: 'Electric blanket warmer sets on request; seasonal room warming units',
    powerBackup: 'Inverter & generator support covering essential lighting during outages',
    culinaryTradition: 'South Sikkim Regional Harvest Kitchen & Indian Classics',
    chauffeurStay: true,
    landmarkProximity: '4.0 km to Siddhesvara Dham (Char Dham) · 18 km to Temi Tea',
    bestSeason: 'September to May (Cherry blossom season in November)',
    architecturalStyle: 'Contemporary Scenic Mountain Lodge',
    verificationStatus: 'Partner property · Amenities and regional transit access confirmed prior to booking',
    roomHighlights: [
      { tier: 'Deluxe Valley View', description: 'Private balcony looking over the terraced hills of South Sikkim', view: 'Samdruptse Hill' },
      { tier: 'Executive Family Suite', description: 'Interconnected twin-chamber accommodation with mountain-facing lounge', view: 'Rangit Valley' }
    ]
  },
  'rufina-pinasa-residency': {
    slug: 'rufina-pinasa-residency',
    altitudeFt: 5410,
    altitudeDisplay: '5,410 ft / 1,649 m',
    altitudeBand: 'capital-ridge',
    altitudeBandLabel: 'Capital Ridge Corridor',
    mountainVista: 'Gangtok Townscape & Enchey Monastery Ridgeline',
    heatingSystem: 'Radiant space heaters and winter duvets available upon seasonal request',
    powerBackup: 'Generator line backup for essential room lighting and reception',
    culinaryTradition: 'North Indian, Continental & Himalayan Comfort Fare',
    chauffeurStay: true,
    landmarkProximity: '500m pedestrian stroll to MG Marg Promenade',
    bestSeason: 'March to June & September to December',
    architecturalStyle: 'Classic Alpine City Residency',
    verificationStatus: 'Partner property · Heating protocol and pedestrian access verified on request',
    roomHighlights: [
      { tier: 'Deluxe Urban Room', description: 'Soundproofed alpine accommodation just steps from the capital promenade', view: 'Capital Cityscape' },
      { tier: 'Super Deluxe Balcony', description: 'Elevated floor accommodation with private balcony over the valley', view: 'Valley & Enchey Ridge' }
    ]
  },
  'divine-himalayan-resort': {
    slug: 'divine-himalayan-resort',
    altitudeFt: 6700,
    altitudeDisplay: '6,700 ft / 2,042 m',
    altitudeBand: 'glacial-ridge',
    altitudeBandLabel: 'High Glacial Ridge',
    mountainVista: 'Direct Kanchenjunga Range (weather permitting) & Lebong Valley',
    heatingSystem: 'Space heating units and evening hot water bottles on winter schedule',
    powerBackup: 'Commercial generator backup covering core lighting and operational circuits',
    culinaryTradition: 'First-Flush Darjeeling Tea Lounge & Regional Dining',
    chauffeurStay: true,
    landmarkProximity: '2.5 km to Mall Road · Near Happy Valley Tea Estate',
    bestSeason: 'October to May (December–January for crispest mountain air)',
    architecturalStyle: 'Colonial Hill Station Retreat',
    verificationStatus: 'Partner property · Mountain vista orientation and seasonal heating verified on request',
    roomHighlights: [
      { tier: 'Kanchenjunga View Deluxe', description: 'East-facing room positioned toward Mount Kanchenjunga', view: 'Kanchenjunga Facing' },
      { tier: 'Colonial Heritage Suite', description: 'Teak accents, heritage sitting alcove, and tea valley bay windows', view: 'Valley & Tea Estate' }
    ]
  },
  'divine-the-celeste': {
    slug: 'divine-the-celeste',
    altitudeFt: 7200,
    altitudeDisplay: '7,200 ft / 2,195 m',
    altitudeBand: 'glacial-ridge',
    altitudeBandLabel: 'High Glacial Ridge',
    mountainVista: 'Kanchenjunga Range & Singalila Ridge Panorama (clear weather)',
    heatingSystem: 'High-altitude space heaters and winter quilts on seasonal schedule',
    powerBackup: 'Generator backup supporting essential lighting; high-wattage heating curtailed during grid cuts',
    culinaryTradition: 'Partner-reported vegetarian & Jain-friendly dining; confirm menu and kitchen protocols for your dates',
    chauffeurStay: true,
    landmarkProximity: '3.0 km to Pemayangtse Monastery · 2.2 km to Pelling Skywalk',
    bestSeason: 'September to May (November–February for clearest mountain views)',
    architecturalStyle: 'High-Altitude Panoramic Sanctuary',
    verificationStatus: 'Partner property · Pure-vegetarian kitchen protocol and generator boundaries verified on request',
    roomHighlights: [
      { tier: 'Imperial Mountain View', description: 'Panoramic glazing positioned toward the Kanchenjunga range', view: 'Mountain Facing' },
      { tier: 'Celeste Valley Suite', description: 'Balcony overlooking the forested slopes and valleys of West Sikkim', view: 'Singalila Valley' }
    ]
  },
  'rufina-premiere-hotels-amp-resorts': {
    slug: 'rufina-premiere-hotels-amp-resorts',
    altitudeFt: 5200,
    altitudeDisplay: '5,200 ft / 1,585 m',
    altitudeBand: 'capital-ridge',
    altitudeBandLabel: 'Capital Ridge Corridor',
    mountainVista: 'Forested Valley Slopes & Cloud Formations',
    heatingSystem: 'Convector space heating and winter bedding provided on seasonal schedule',
    powerBackup: 'Dual generator capacity for resort lighting and core services during municipal cuts',
    culinaryTradition: 'Full-Service Resort Dining & Himalayan Regional Selections',
    chauffeurStay: true,
    landmarkProximity: 'East Sikkim valley setting · Quick connection to Rumtek circuit',
    bestSeason: 'Year-Round (Lush monsoon greenery in July–Aug; clear skies in winter)',
    architecturalStyle: 'Full-Service Mountain Resort Base',
    verificationStatus: 'Partner property · Resort amenities and group inventory confirmed via Bagdogra desk',
    roomHighlights: [
      { tier: 'Valley Deluxe', description: 'Forested outlook with tranquil mountain atmosphere', view: 'Forest & Valley' },
      { tier: 'Premiere Executive Suite', description: 'Spacious private suite with separate living area', view: 'Valley Outlook' }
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
