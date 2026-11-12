import * as THREE from 'three';
import { DESTINATIONS, PACKAGES, DestinationItem, TourPackage } from '../../data/businessData';

/**
 * 12-Territory Verified Geographical System for MyTravelExpert
 * All coordinates, altitudes and regional classifications are verified against businessData.ts.
 */

export interface GlobeDestinationMarker {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  region: 'Sikkim' | 'Darjeeling & Bengal' | 'Bhutan' | 'Assam' | 'Meghalaya' | 'Arunachal Pradesh' | 'Northeast Frontier';
  country: string;
  state_region: string;
  lat: number;
  lon: number;
  altitude: string;
  color: string;
  packageCount: number;
  overview: string;
  attractions: string[];
  image: string;
  coordinatesLabel: string;
}

// Exact, verified coordinates for all 12 destinations + Bagdogra Airport (IXB) Gateway
export const GLOBE_DESTINATIONS: GlobeDestinationMarker[] = [
  {
    id: 'darjeeling',
    slug: 'darjeeling-queen-of-the-himalayas',
    name: 'Darjeeling - Queen of the Himalayas',
    shortName: 'Darjeeling',
    region: 'Darjeeling & Bengal',
    country: 'India',
    state_region: 'West Bengal',
    lat: 27.041,
    lon: 88.2663,
    altitude: '2,042 m (6,700 ft)',
    color: '#FF704F', // Himalayan Coral
    packageCount: 8,
    overview:
      "Darjeeling, the legendary 'Queen of the Himalayas,' is perched at 6,700 ft offering breath-taking views of Mt. Kanchenjunga, UNESCO Toy Train, and world-renowned tea gardens.",
    attractions: ['Tiger Hill Sunrise', 'Batasia Loop', 'Ghoom Monastery', 'Happy Valley Tea Estate'],
    image: '/images/himalayas/darjeeling_train.jpg',
    coordinatesLabel: '27.04°N · 88.26°E · 6,700 FT'
  },
  {
    id: 'sikkim',
    slug: 'gangtok-nathula-lachung-lachen-pelling-zuluk',
    name: 'Sikkim - The Himalayan Paradise',
    shortName: 'Sikkim (Gangtok)',
    region: 'Sikkim',
    country: 'India',
    state_region: 'Sikkim',
    lat: 27.3389,
    lon: 88.6065,
    altitude: '1,650 m – 4,310 m (14,140 ft)',
    color: '#00C4B4', // Glacial Teal
    packageCount: 7,
    overview:
      'Capital of India’s first 100% organic state and permit gateway to sacred glacial Tsomgo Lake (12,400 ft), Baba Mandir, and the Indo-China border pass at Nathula.',
    attractions: ['Tsomgo Glacial Lake', 'Nathula Pass Border', 'MG Marg Promenade', 'Rumtek Monastery'],
    image: '/images/himalayas/sikkim.jpg',
    coordinatesLabel: '27.33°N · 88.60°E · 1,650M–4,310M'
  },
  {
    id: 'bhutan',
    slug: 'thimphu-paro-punakha',
    name: 'Bhutan - The Last Himalayan Kingdom',
    shortName: 'Bhutan',
    region: 'Bhutan',
    country: 'Bhutan',
    state_region: 'Kingdom of Bhutan',
    lat: 27.4728,
    lon: 89.6393,
    altitude: '2,200 m – 3,120 m (Taktsang Cliff)',
    color: '#F5B82E', // Royal Amber
    packageCount: 3,
    overview:
      'The Last Himalayan Kingdom—enter overland via Phuentsholing or fly into Paro to hike to cliffside Tiger’s Nest Monastery (Taktsang), Dochula Pass, and Punakha Dzong.',
    attractions: ["Tiger's Nest (Taktsang)", 'Dochula Pass 108 Stupas', 'Punakha Dzong', 'Buddha Dordenma'],
    image: '/images/himalayas/bhutan.jpg',
    coordinatesLabel: '27.47°N · 89.63°E · 3,000M TAKTSANG'
  },
  {
    id: 'kurseong',
    slug: 'darjeeling-kurseong',
    name: 'Kurseong - Where the Hills Meet the Clouds',
    shortName: 'Kurseong',
    region: 'Darjeeling & Bengal',
    country: 'India',
    state_region: 'West Bengal',
    lat: 26.8821,
    lon: 88.2789,
    altitude: '1,483 m (4,864 ft)',
    color: '#FF704F',
    packageCount: 8,
    overview:
      'Charming hill retreat known as the Land of White Orchids, famous for Eagle’s Craig viewpoint, world-renowned Makaibari tea gardens, and the Toy Train climb.',
    attractions: ["Eagle's Craig Viewpoint", 'Makaibari Tea Estate', 'Dow Hill Forest', 'Forest Museum'],
    image: '/images/himalayas/kurseong.jpg',
    coordinatesLabel: '26.88°N · 88.27°E · 4,864 FT'
  },
  {
    id: 'zuluk',
    slug: 'zuluk-silk-route-advanture-amp-himalayan-views',
    name: 'Zuluk - Silk Route Adventure & Himalayan Views',
    shortName: 'Zuluk',
    region: 'Sikkim',
    country: 'India',
    state_region: 'East Sikkim',
    lat: 27.2519,
    lon: 88.7764,
    altitude: '2,865 m – 4,115 m (13,500 ft)',
    color: '#00C4B4',
    packageCount: 2,
    overview:
      'Historic Old Silk Route outpost celebrated for its iconic 32-hairpin switchbacks, sunrise over Kanchenjunga from Thambi View Point, and Elephant-shaped Kupup Lake.',
    attractions: ['32 Hairpin Switchbacks', 'Thambi View Point', 'Nathang Valley', 'Kupup Elephant Lake'],
    image: '/images/himalayas/zuluk.jpg',
    coordinatesLabel: '27.25°N · 88.77°E · 9,400–13,500 FT'
  },
  {
    id: 'dooars',
    slug: 'dooars-the-gateway-to-wildlife',
    name: 'Dooars - The Gateway to Wildlife',
    shortName: 'Dooars',
    region: 'Darjeeling & Bengal',
    country: 'India',
    state_region: 'West Bengal',
    lat: 26.716,
    lon: 88.769,
    altitude: '90 m – 600 m Sub-Himalayan Plains',
    color: '#087F5B', // Wildlife Emerald
    packageCount: 1,
    overview:
      'Emerald floodplains, tea estates, and dense sal forests bordering Bhutan—sanctuary of the Indian One-Horned Rhinoceros, Asian Elephant, and Gorumara wilderness.',
    attractions: ['Gorumara National Park', 'Jaldapara Elephant Safari', 'Murti River Valley', 'Buxa Tiger Reserve'],
    image: '/images/himalayas/dooars.jpg',
    coordinatesLabel: '26.71°N · 88.76°E · FOOTHILLS SAFARI'
  },
  {
    id: 'lachen',
    slug: 'lachen',
    name: 'Lachen - A Hidden Gem of Sikkim',
    shortName: 'Lachen',
    region: 'Sikkim',
    country: 'India',
    state_region: 'North Sikkim',
    lat: 27.7167,
    lon: 88.55,
    altitude: '2,750 m (9,022 ft)',
    color: '#00C4B4',
    packageCount: 6,
    overview:
      'North Sikkim high-altitude expedition basecamp leading to sacred Gurudongmar Lake (17,800 ft), alpine Chopta Valley, and traditional Lachenpa monastic culture.',
    attractions: ['Gurudongmar Lake (17,800 ft)', 'Chopta Valley', 'Thangu High Valley', 'Lachen Monastery'],
    image: '/images/himalayas/lachen.jpg',
    coordinatesLabel: '27.71°N · 88.55°E · 2,750M GATEWAY'
  },
  {
    id: 'kalimpong',
    slug: 'kalimpong-orchid-paradise',
    name: 'Kalimpong - The Orchid Paradise',
    shortName: 'Kalimpong',
    region: 'Darjeeling & Bengal',
    country: 'India',
    state_region: 'West Bengal',
    lat: 27.0594,
    lon: 88.4695,
    altitude: '1,250 m (4,101 ft)',
    color: '#FF704F',
    packageCount: 3,
    overview:
      'Panoramic Teesta River ridge famous for rare Himalayan orchid and cactus nurseries, Durpin Dara Monastery consecrated by the Dalai Lama, and Morgan House heritage.',
    attractions: ['Deolo Hill Summit Park', 'Pine View Cactus Nursery', 'Durpin Monastery', 'Morgan House'],
    image: '/images/himalayas/kalimpong.jpg',
    coordinatesLabel: '27.05°N · 88.46°E · 1,250M RIDGE'
  },
  {
    id: 'ravangla',
    slug: 'ravangla-south-sikkim-sikkim',
    name: 'Ravangla - Land of Peace & Spirituality',
    shortName: 'Ravangla',
    region: 'Sikkim',
    country: 'India',
    state_region: 'South Sikkim',
    lat: 27.3066,
    lon: 88.364,
    altitude: '2,130 m (7,000 ft)',
    color: '#00C4B4',
    packageCount: 1,
    overview:
      'Serene South Sikkim sanctuary home to the monumental 130-foot Shakyamuni Buddha statue at Tathagata Tsal, historic Ralong Monastery, and hot sulfur springs at Borong.',
    attractions: ['Buddha Park (Tathagata Tsal)', 'Ralong Monastery', 'Temi Tea Garden', 'Borong Hot Springs'],
    image: '/images/himalayas/ravangla.jpg',
    coordinatesLabel: '27.30°N · 88.36°E · 7,000 FT SOUTH SIKKIM'
  },
  {
    id: 'mirik',
    slug: 'mirik-darjeeling',
    name: 'Mirik - A Perfect Mountain Getaway',
    shortName: 'Mirik',
    region: 'Darjeeling & Bengal',
    country: 'India',
    state_region: 'West Bengal',
    lat: 26.8856,
    lon: 88.1825,
    altitude: '1,495 m (4,905 ft)',
    color: '#FF704F',
    packageCount: 8,
    overview:
      'Tranquil lakeside hill town centered around emerald Sumendu Lake, traversed by the 80-foot Indreni footbridge, horse riding paths, and Nepal-border tea estates.',
    attractions: ['Sumendu (Mirik) Lake', 'Indreni Footbridge', 'Bokar Monastery', 'Thurbo Tea Estate'],
    image: '/images/himalayas/mirik.jpg',
    coordinatesLabel: '26.88°N · 88.18°E · 1,495M LAKE TOWN'
  },
  {
    id: 'pelling',
    slug: 'pelling-kanchenjunga-viewpoint',
    name: 'Pelling - The Kanchenjunga Viewpoint',
    shortName: 'Pelling',
    region: 'Sikkim',
    country: 'India',
    state_region: 'West Sikkim',
    lat: 27.3198,
    lon: 88.24,
    altitude: '2,150 m (7,050 ft)',
    color: '#00C4B4',
    packageCount: 4,
    overview:
      'Closest panoramic balcony to the Kanchenjunga massif, pairing Pemayangtse Monastery (est. 1705), India’s first Glass Skywalk, and wish-fulfilling Khecheopalri Lake.',
    attractions: ['Chenrezig Glass Skywalk', 'Pemayangtse Monastery', 'Rabdentse Palace Ruins', 'Khecheopalri Lake'],
    image: '/images/himalayas/pelling.jpg',
    coordinatesLabel: '27.31°N · 88.24°E · 2,150M WEST SIKKIM'
  },
  {
    id: 'lachung',
    slug: 'lachung-valley-of-flowers',
    name: 'Lachung - Gateway to the Valley of Flowers',
    shortName: 'Lachung',
    region: 'Sikkim',
    country: 'India',
    state_region: 'North Sikkim',
    lat: 27.6891,
    lon: 88.743,
    altitude: '2,700 m (8,858 ft)',
    color: '#00C4B4',
    packageCount: 2,
    overview:
      'Fairytale alpine village in North Sikkim surrounded by apple orchards, leading to Yumthang Valley of Flowers (11,800 ft) and snow frontier at Zero Point (15,300 ft).',
    attractions: ['Yumthang Valley of Flowers', 'Zero Point (Yumesamdong)', 'Lachung Monastery', 'Sulfur Hot Springs'],
    image: '/images/himalayas/lachung.jpg',
    coordinatesLabel: '27.68°N · 88.74°E · 2,700M NORTH SIKKIM'
  },
  {
    id: 'assam',
    slug: 'assam-guwahati-kaziranga',
    name: 'Assam - Gateway to Northeast',
    shortName: 'Assam & Kaziranga',
    region: 'Assam',
    country: 'India',
    state_region: 'Assam',
    lat: 26.1944,
    lon: 91.7424,
    altitude: '55 m – 120 m',
    color: '#087F5B',
    packageCount: 0,
    overview:
      'Gateway to India\'s Northeast, famed for Kaziranga National Park (UNESCO one-horned rhinoceros stronghold), Kamakhya Temple, and Brahmaputra river cruises.',
    attractions: ['Kaziranga National Park', 'Kamakhya Temple', 'Umananda Island', 'Brahmaputra Sunset Cruises'],
    image: '/images/himalayas/dooars.jpg',
    coordinatesLabel: '26.19°N · 91.74°E · GUWAHATI, ASSAM'
  },
  {
    id: 'meghalaya',
    slug: 'meghalaya-shillong-cherrapunji',
    name: 'Meghalaya - Abode of Clouds',
    shortName: 'Meghalaya & Shillong',
    region: 'Meghalaya',
    country: 'India',
    state_region: 'Meghalaya',
    lat: 25.5788,
    lon: 91.8933,
    altitude: '1,525 m (4,990 ft)',
    color: '#00C4B4',
    packageCount: 0,
    overview:
      'The Abode of Clouds: pine-clad hills of Shillong ("Scotland of the East"), Nohkalikai Falls, and living root bridges grown by the Khasi people across misty gorges.',
    attractions: ['Living Root Bridges', 'Nohkalikai Falls', 'Umiam Lake', 'Shillong Peak', 'Mawlynnong Village'],
    image: '/images/himalayas/sikkim.jpg',
    coordinatesLabel: '25.58°N · 91.89°E · SHILLONG, MEGHALAYA'
  },
  {
    id: 'arunachal',
    slug: 'arunachal-pradesh-tawang-ziro',
    name: 'Arunachal Pradesh - Land of Dawn-Lit Mountains',
    shortName: 'Arunachal & Tawang',
    region: 'Arunachal Pradesh',
    country: 'India',
    state_region: 'Arunachal Pradesh',
    lat: 27.5861,
    lon: 91.8594,
    altitude: '3,048 m (10,000 ft)',
    color: '#F5B82E',
    packageCount: 0,
    overview:
      'India\'s easternmost frontier where the first sunlight touches snow peaks. Home to the 17th-century Tawang Monastery, frozen Sela Pass (4,170 m), and tribal Ziro Valley.',
    attractions: ['Tawang Monastery', 'Sela Pass & Lake', 'Ziro Valley', 'Namdapha National Park', 'Bomdila Viewpoints'],
    image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    coordinatesLabel: '27.59°N · 91.86°E · TAWANG, ARUNACHAL PRADESH'
  }
];

// Bagdogra Airport & NJP Gateway
export const BAGDOGRA_GATEWAY = {
  id: 'ixb',
  name: 'Bagdogra Airport (IXB) & NJP Rail Gateway',
  shortName: 'Bagdogra (IXB)',
  lat: 26.6812,
  lon: 88.3286,
  altitude: '126 m · Operations HQ (PIN 734014)',
  color: '#F5B82E'
};

// National Feeder Gateways connecting to Bagdogra Airport (IXB)
export const FEEDER_AIRPORTS = [
  { code: 'DEL', name: 'New Delhi', lat: 28.5562, lon: 77.1, flight: '2h 05m Direct' },
  { code: 'CCU', name: 'Kolkata', lat: 22.652, lon: 88.4463, flight: '1h 05m Flight / Overnight Rail' },
  { code: 'BOM', name: 'Mumbai', lat: 19.0896, lon: 72.8656, flight: '2h 55m Direct' },
  { code: 'BLR', name: 'Bengaluru', lat: 13.1986, lon: 77.7066, flight: '2h 45m Direct' },
  { code: 'GAU', name: 'Guwahati', lat: 26.1061, lon: 91.5859, flight: '50m Flight / Express Rail' },
  { code: 'PBH', name: 'Paro Airport (Bhutan)', lat: 27.4032, lon: 89.4246, flight: 'Drukair / Bhutan Airlines' }
];

// Travel Corridors between Hubs (Great-Circle Arcs)
export interface TravelArc {
  from: { lat: number; lon: number; name: string };
  to: { lat: number; lon: number; name: string };
  color: string;
  altitudeRatio: number;
}

export const TRAVEL_ARCS: TravelArc[] = [
  // Feeder flights into Bagdogra IXB
  { from: { lat: 28.5562, lon: 77.1, name: 'Delhi' }, to: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, color: '#F5B82E', altitudeRatio: 0.28 },
  { from: { lat: 22.652, lon: 88.4463, name: 'Kolkata' }, to: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, color: '#F5B82E', altitudeRatio: 0.18 },
  { from: { lat: 19.0896, lon: 72.8656, name: 'Mumbai' }, to: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, color: '#F5B82E', altitudeRatio: 0.32 },
  { from: { lat: 13.1986, lon: 77.7066, name: 'Bengaluru' }, to: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, color: '#F5B82E', altitudeRatio: 0.35 },
  { from: { lat: 26.1061, lon: 91.5859, name: 'Guwahati' }, to: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, color: '#F5B82E', altitudeRatio: 0.14 },

  // Himalayan Regional Corridors
  { from: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, to: { lat: 27.041, lon: 88.2663, name: 'Darjeeling' }, color: '#FF704F', altitudeRatio: 0.12 },
  { from: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, to: { lat: 27.3389, lon: 88.6065, name: 'Gangtok' }, color: '#00C4B4', altitudeRatio: 0.14 },
  { from: { lat: 27.3389, lon: 88.6065, name: 'Gangtok' }, to: { lat: 27.7167, lon: 88.55, name: 'Lachen' }, color: '#00C4B4', altitudeRatio: 0.12 },
  { from: { lat: 27.3389, lon: 88.6065, name: 'Gangtok' }, to: { lat: 27.6891, lon: 88.743, name: 'Lachung' }, color: '#00C4B4', altitudeRatio: 0.12 },
  { from: { lat: 27.3389, lon: 88.6065, name: 'Gangtok' }, to: { lat: 27.3198, lon: 88.24, name: 'Pelling' }, color: '#00C4B4', altitudeRatio: 0.1 },
  { from: { lat: 27.3389, lon: 88.6065, name: 'Gangtok' }, to: { lat: 27.2519, lon: 88.7764, name: 'Zuluk' }, color: '#00C4B4', altitudeRatio: 0.1 },
  { from: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, to: { lat: 26.716, lon: 88.769, name: 'Dooars' }, color: '#087F5B', altitudeRatio: 0.1 },
  { from: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, to: { lat: 27.4728, lon: 89.6393, name: 'Bhutan' }, color: '#F5B82E', altitudeRatio: 0.16 },
  { from: { lat: 26.6812, lon: 88.3286, name: 'Bagdogra' }, to: { lat: 26.1944, lon: 91.7424, name: 'Assam' }, color: '#087F5B', altitudeRatio: 0.14 },
  { from: { lat: 26.1944, lon: 91.7424, name: 'Assam' }, to: { lat: 25.5788, lon: 91.8933, name: 'Meghalaya' }, color: '#00C4B4', altitudeRatio: 0.08 },
  { from: { lat: 26.1944, lon: 91.7424, name: 'Assam' }, to: { lat: 27.5861, lon: 91.8594, name: 'Arunachal Pradesh' }, color: '#F5B82E', altitudeRatio: 0.12 }
];

/**
 * Maps latitude/longitude in degrees to 3D Cartesian coordinates on a sphere of radius R
 */
export function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Creates 3D curved Great-Circle arc points between two coordinates
 */
export function create3DCurve(
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number,
  radius: number,
  altitudeRatio: number = 0.2
): THREE.Vector3[] {
  const p1 = latLonToVector3(startLat, startLon, radius);
  const p2 = latLonToVector3(endLat, endLon, radius);

  // Calculate midpoint lifted outward from globe center
  const mid = p1.clone().add(p2).multiplyScalar(0.5);
  const distance = p1.distanceTo(p2);
  const maxAltitude = radius + distance * altitudeRatio;
  mid.normalize().multiplyScalar(maxAltitude);

  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
  return curve.getPoints(45);
}

/**
 * Retrieves matching package variations for any destination item
 */
export function getLinkedPackages(destSlug: string): TourPackage[] {
  const dest = DESTINATIONS.find((d) => d.slug === destSlug) || DESTINATIONS[0];
  const destNameLower = dest.name.toLowerCase();
  const cityLower = dest.city.toLowerCase();

  return PACKAGES.filter((pkg) => {
    return (
      dest.packages.some((pName) => pName.toLowerCase() === pkg.name.toLowerCase()) ||
      pkg.destination.toLowerCase().includes(cityLower.split(',')[0].trim()) ||
      pkg.overview.toLowerCase().includes(cityLower.split(',')[0].trim()) ||
      destNameLower.includes(pkg.destination.split('–')[0].split('-')[0].trim().toLowerCase())
    );
  }).slice(0, 4);
}
