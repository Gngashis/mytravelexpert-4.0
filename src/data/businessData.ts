import contactRaw from './contact.json';
import destinationsRaw from './destinations.json';
import hotelsRaw from './hotels.json';
import packagesRaw from './packages.json';
import taxisRaw from './taxis.json';

export interface PackageDay {
  day: number;
  title: string;
  description: string;
  details?: string;
  bullets: string[];
  stops_text: string | null;
  meals: string | null;
  stay: string | null;
  note?: string;
}

export interface TourPackage {
  name: string;
  destination: string;
  duration: string;
  group_size: string;
  difficulty: string;
  price_original: string;
  price_current: string;
  overview: string;
  highlights: string[];
  days: PackageDay[];
  inclusions: string[];
  exclusions: string[];
  slug: string;
  source_id: number;
  // Enriched computed fields from verified data
  price_current_num: number;
  price_original_num: number;
  image: string;
  video?: string;
  audit_note?: string;
}

export interface DestinationItem {
  name: string;
  slug: string;
  country: string;
  state_region: string;
  city: string;
  package_count: number;
  best_time: string | null;
  starting_price_inr: number | null;
  altitude: string | null;
  attractions: string[];
  packages: string[];
  package_slugs?: string[];
  // Enriched verified fields from 02-destinations.md
  overview: string;
  why_visit: string[];
  coordinates: { lat: number; lon: number; label: string };
  image: string;
  video: string;
  blueprint_hotspots: {
    id: string;
    title: string;
    metric: string;
    x: number;
    y: number;
    description: string;
  }[];
}

export interface HotelProperty {
  name: string;
  also_known_as: string | null;
  slug: string;
  raw_slug: string;
  canonical_slug: string;
  category: string;
  city: string;
  state: string;
  country: string;
  price_original_inr: number;
  price_current_inr: number;
  discount_label: string;
  per: string;
  photos: number;
  address: string | null;
  amenities: string[];
  room_types: string[] | null;
  notes: string | null;
  // Verified description from 04-hotels-and-accommodation.md & regional visual pairing
  description: string;
  exterior_image: string;
  suite_image: string;
  image_caption: string;
}

export interface TaxiVehicle {
  id: number;
  name: string;
  make: string;
  year: number;
  seats: number;
  bags: number;
  ac: boolean;
  hub: string;
  hourly_rate_inr: number;
  base_fare_inr: number;
  features: string[];
  category_tag: '4 Seater Cabs' | '6 Seater Cabs' | '8+ Seater Cabs' | '2-Wheeler';
  cutout_image: string;
  rate_note?: string;
  region?: 'India' | 'Bhutan';
  class_label?: string;
}

export interface MagazineArticle {
  slug: string;
  title: string;
  subtitle: string;
  category: 'Destination Guides' | 'Silk Route & Passes' | 'Wildlife & Tea';
  author: string;
  published: string;
  read_time: string;
  words: number;
  featured: boolean;
  video: string;
  image: string;
  altitude_fact: string;
  gateway_fact: string;
  best_time: string;
  food_highlights: string[];
  sections: { heading: string; body: string; facts?: { place: string; fact: string }[] }[];
}

export const COMPANY_INFO = {
  ...contactRaw,
  phone_primary: contactRaw.phone.replace(/\s+/g, ''),
  phone_display: contactRaw.phone,
  brand_name: 'MyTravelExpert',
  logo_lockup: 'mytravelexpert',
  tagline: 'Explore & Beyond',
  header_badge: 'Eastern Himalayas & Bhutan Specialist · Bagdogra (IXB) Gateway',
  footer_promise:
    'Eastern Himalayan travel operator and Bagdogra (IXB) booking desk for Darjeeling, Sikkim, Dooars, Zuluk Old Silk Route, and Bhutan tours, partner stays, and mountain taxi transfers.',
  gateways: ['Bagdogra Airport (IXB)', 'New Jalpaiguri Railway Station (NJP)', 'Paro International Airport (PBH)'],
  regions_covered: [
    'Darjeeling, Kurseong, Kalimpong, Mirik, Siliguri & Dooars (West Bengal)',
    'Gangtok, Pelling, Lachung, Lachen, Namchi, Ravangla & Zuluk (Sikkim)',
    'Phuentsholing, Thimphu, Paro & Punakha (Bhutan)',
    'Guwahati, Kaziranga & Brahmaputra Corridor (Assam)',
    'Shillong, Cherrapunji / Sohra & Living Root Bridges (Meghalaya)',
    'Tawang, Sela Pass & Ziro Valley (Arunachal Pradesh)'
  ],
  published_stats: [
    { label: 'Curated Destinations', value: '15', detail: '11 with active package circuits · 4 custom guide hubs' },
    { label: 'Himalayan & NE Tour Packages', value: '32', detail: '16 Eastern Himalayan/Bhutan + 16 recovered Assam, Meghalaya, Arunachal & Bhutan circuits' },
    { label: 'Premier Partner Stays', value: '6', detail: 'Partner properties in Gangtok, Darjeeling, Pelling & Namchi' },
    { label: 'Mountain Fleet Vehicles', value: '17', detail: '12 India (IXB/NJP/Gangtok/Darjeeling) · 5 Bhutan (Thimphu)' }
  ]
};

export function parseINR(raw: string | number | null | undefined): number {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  const digits = String(raw).replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(customMessage: string): string {
  const base = 'https://wa.me/918001247778';
  return `${base}?text=${encodeURIComponent(customMessage)}`;
}

export const slugify = (v: string): string =>
  v.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Authentic Himalayan visual pool (100% locally served from /images/himalayas/ and verified hero loops)
const DESTINATION_VISUALS: Record<
  string,
  {
    image: string;
    video: string;
    overview: string;
    why_visit: string[];
    coordinates: { lat: number; lon: number; label: string };
    blueprint_hotspots: DestinationItem['blueprint_hotspots'];
  }
> = {
  'darjeeling-queen-of-the-himalayas': {
    image: '/images/himalayas/darjeeling_train.jpg',
    video: '/media/aetheris-voyage-hero/04_prompt_asset_hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4',
    overview:
      "Darjeeling, the legendary 'Queen of the Himalayas,' is a timeless hill station in West Bengal, India. Perched at an altitude of 6,700 feet, this charming town offers breath-taking views of Mount Kanchenjunga, the world's third-highest peak. Famous for its sprawling tea gardens, the iconic Darjeeling Himalayan Railway (Toy Train), and vibrant colonial heritage, Darjeeling has captivated travellers for centuries.",
    why_visit: [
      'World-famous Himalayan views of Mt. Kanchenjunga',
      'UNESCO World Heritage Darjeeling Himalayan Railway (Toy Train)',
      'World-renowned tea culture & estate tastings (est. 1854)',
      'Peaceful environment & colonial-era architecture'
    ],
    coordinates: { lat: 27.041, lon: 88.2663, label: '27.04°N · 88.26°E · 6,700 FT' },
    blueprint_hotspots: [
      { id: '01', title: 'Tiger Hill Summit Observatory', metric: '2,590 m (8,497 ft)', x: 26, y: 28, description: 'Best visited 4:00–5:30 AM for golden sunrise over Mount Kanchenjunga; Mount Everest is visible on clear days.' },
      { id: '02', title: 'Batasia Spiral Railway Loop', metric: '2,250 m · UNESCO DHR', x: 48, y: 54, description: 'Engineering marvel where the Toy Train negotiates a 360-degree landscaped spiral track around the War Memorial.' },
      { id: '03', title: 'Ghoom Monastery', metric: '2,400 m · Est. 1850', x: 64, y: 38, description: 'Oldest monastery in the Darjeeling hills housing the 15-foot Maitreya Buddha statue.' },
      { id: '04', title: 'Happy Valley Tea Estate & HMI', metric: '2,042 m · Est. 1854 / 1954', x: 78, y: 66, description: 'Historic high-altitude tea gardens paired with the Himalayan Mountaineering Institute (Tenzing Norgay museum).' }
    ]
  },
  'gangtok-nathula-lachung-lachen-pelling-zuluk': {
    image: '/images/himalayas/sikkim.jpg',
    video: '/media/lauberhorn-ridge/04_prompt_asset_48d4c209-86b6-4b1c-b972-4f57e3dafe89.mp4',
    overview:
      "Sikkim is a breath taking Himalayan state nestled in north-eastern India, bordered by Nepal, Bhutan, and Tibet. Known as the 'Land of the Gods,' this pristine paradise offers dramatic snow-capped peaks, ancient Buddhist monasteries, serene alpine lakes, and vibrant cultural heritage. From the bustling capital city of Gangtok to the tranquil valleys of Lachung and the majestic views of Kanchenjunga from Pelling, Sikkim captivates every traveller with its natural beauty and spiritual essence.",
    why_visit: [
      "India's first 100% organic state",
      'Sacred glacial lakes including Tsomgo (12,400 ft) & Gurudongmar',
      'Buddhist culture & Rumtek Monastery (Karma Kagyu seat)',
      'Rhododendron forests & Yumthang Valley of Flowers'
    ],
    coordinates: { lat: 27.3389, lon: 88.6065, label: '27.33°N · 88.60°E · 1,650M–4,310M' },
    blueprint_hotspots: [
      { id: '01', title: 'Nathula Pass Corridor', metric: '14,140 ft (4,310 m)', x: 76, y: 24, description: 'Historic Indo-China border pass along the Old Silk Route, subject to Inner Line Permit and weather.' },
      { id: '02', title: 'Tsomgo Glacial Lake', metric: '12,400 ft (3,780 m)', x: 58, y: 42, description: 'Sacred oval alpine lake reflecting snow peaks; freezes solid during winter months with yak rides.' },
      { id: '03', title: 'Gangtok & MG Marg Promenade', metric: '1,650 m (5,410 ft)', x: 42, y: 62, description: 'Pedestrian-only heart of Sikkim’s capital and gateway to North & East Sikkim circuits.' },
      { id: '04', title: 'Rumtek Dharma Chakra Centre', metric: '1,500 m · Golden Stupa', x: 24, y: 70, description: 'One of the largest and most significant Buddhist monasteries in Sikkim.' }
    ]
  },
  'thimphu-paro-punakha': {
    image: '/images/himalayas/bhutan.jpg',
    video: '/media/wanderful-hero/03_prompt_asset_hf_20260510_060007_60275ce7-030c-4668-a160-8f364ec537d3.mp4',
    overview:
      "Bhutan, the 'Land of the Thunder Dragon,' is a peaceful Himalayan kingdom nestled between India and Tibet. Globally known for its philosophy of Gross National Happiness, Bhutan preserves its ancient traditions, cultural values, and natural beauty through sustainable and responsible tourism. From dramatic mountain landscapes and sacred monasteries to traditional villages and colourful festivals, Bhutan offers a deeply spiritual and refreshing travel experience.",
    why_visit: [
      'Iconic cliffside Tiger’s Nest Monastery (Taktsang) at 3,000 m',
      'Ancient fortress-dzongs in Punakha, Thimphu & Paro',
      'Philosophy of Gross National Happiness & sustainable tourism',
      'Overland entry via Phuentsholing or direct flight to Paro'
    ],
    coordinates: { lat: 27.4728, lon: 89.6393, label: '27.47°N · 89.63°E · 3,000M TAKTSANG' },
    blueprint_hotspots: [
      { id: '01', title: "Tiger's Nest (Paro Taktsang)", metric: '3,000 m Cliffside', x: 25, y: 30, description: 'Sacred monastery clinging to a sheer 900-meter vertical granite cliff above the upper Paro Valley.' },
      { id: '02', title: 'Dochula Pass & 108 Chortens', metric: '3,100 m Mountain Pass', x: 54, y: 36, description: 'Panoramic pass between Thimphu and Punakha crowned by 108 Druk Wangyal memorial stupas.' },
      { id: '03', title: 'Punakha Dzong Confluence', metric: '1,200 m · Pho & Mo Chhu', x: 76, y: 52, description: 'Majestic river-confluence fortress and winter residence of Bhutan’s central monastic body.' },
      { id: '04', title: 'Buddha Dordenma & Tashichho Dzong', metric: '2,334 m · Thimphu', x: 46, y: 68, description: 'Giant bronze Buddha overlooking Thimphu Valley alongside the seat of the royal government.' }
    ]
  },
  'darjeeling-kurseong': {
    image: '/images/himalayas/kurseong.jpg',
    video: '',
    overview:
      'Kurseong is a charming and peaceful hill station in West Bengal, surrounded by lush tea gardens, pine forests, misty mountains and beautiful valleys. Known as the "Land of White Orchids," Kurseong offers a refreshing escape from the busy city life. Tourists can enjoy scenic views, explore tea estates, experience the famous Darjeeling Himalayan Railway (Toy Train), and visit attractions such as Dow Hill, Eagle\'s Crag, Giddapahar and Deer Park.',
    why_visit: [
      'Known as the "Land of White Orchids"',
      'Makaibari & heritage tea estates',
      "Eagle's Crag viewpoint & Dow Hill pine forests",
      'Tranquil colonial-era stopover between Siliguri and Darjeeling'
    ],
    coordinates: { lat: 26.8821, lon: 88.2789, label: '26.88°N · 88.27°E · 4,864 FT' },
    blueprint_hotspots: [
      { id: '01', title: "Eagle's Crag Viewpoint", metric: 'Sweep of Teesta & Plains', x: 34, y: 36, description: 'Commanding cliff viewpoint overlooking the Siliguri plains, Teesta river, and Kanchenjunga horizon.' },
      { id: '02', title: 'Dow Hill & Forest Museum', metric: 'Cryptomeria Pine Corridor', x: 62, y: 44, description: 'Misty Japanese cedar forests, Deer Park, and colonial heritage trails.' },
      { id: '03', title: 'Makaibari Tea Estate', metric: 'World’s First Tea Factory', x: 50, y: 68, description: 'Pioneering organic biodynamic tea garden on the slopes below Kurseong.' }
    ]
  },
  'zuluk-silk-route-adventure-himalayan-views': {
    image: '/images/himalayas/zuluk.jpg',
    video: '',
    overview:
      'Zuluk is a beautiful offbeat destination in East Sikkim, famous for its winding mountain roads, peaceful valleys, dense forests, and spectacular Himalayan views. Located at a high altitude, Zuluk offers tourists a unique experience away from crowded hill stations, with beautiful landscapes, traditional villages, and breathtaking viewpoints. It is especially popular among nature lovers, photographers, adventure seekers, and travellers looking for an offbeat Himalayan experience.',
    why_visit: [
      '32-hairpin-bend Old Silk Route switchbacks',
      'Thambi View Point (11,200 ft) Kanchenjunga sunrise',
      'Nathang Valley, Lungthung & Elephant-shaped Kupup Lake',
      'Authentic East Sikkim high-altitude homestay hospitality'
    ],
    coordinates: { lat: 27.2519, lon: 88.7764, label: '27.25°N · 88.77°E · 9,400–13,500 FT' },
    blueprint_hotspots: [
      { id: '01', title: 'Zuluk 32 Hairpin Loops', metric: '9,400 ft → 11,200 ft', x: 30, y: 60, description: 'Iconic engineering ascent of 32 consecutive switchbacks climbing out of Zuluk village.' },
      { id: '02', title: 'Thambi View Point & Lungthung', metric: '11,200 ft – 11,500 ft', x: 52, y: 40, description: 'Premier eastern sunrise vantage point facing the full Kanchenjunga massif.' },
      { id: '03', title: 'Nathang Valley & Kupup Lake', metric: '13,000 ft · Elephant Lake', x: 75, y: 28, description: 'High-altitude Tibetan plateau meadow and glacial lake near Old Baba Mandir.' }
    ]
  },
  'dooars-the-gateway-to-wildlife': {
    image: '/images/himalayas/dooars.jpg',
    video: '/media/wild-pill-hero/03_prompt_asset_175fbbcd-e50a-480c-bab2-ca16d4678322.mp4',
    overview:
      'Dooars is a beautiful gateway to the Eastern Himalayas, famous for its dense forests, wildlife sanctuaries, tea gardens, rivers, waterfalls, and peaceful natural landscapes. It is an ideal destination for tourists who love wildlife safaris, nature, photography, birdwatching, and adventure. The region offers a wonderful combination of jungle experiences, scenic drives, tribal culture, and relaxing stays surrounded by greenery.',
    why_visit: [
      'One-horned Indian rhinoceros & Asian elephant jungle safaris',
      'Gorumara, Jaldapara & Buxa Tiger Reserve wilderness',
      'Scenic Murti, Jayanti, Jhalong & Bindu river valleys',
      'Easy 2-hour access from Bagdogra (IXB) & NJP'
    ],
    coordinates: { lat: 26.716, lon: 88.769, label: '26.71°N · 88.76°E · FOOTHILLS SAFARI' },
    blueprint_hotspots: [
      { id: '01', title: 'Gorumara & Lataguri Reserve', metric: 'One-Horned Rhino Habitat', x: 32, y: 52, description: 'Riverine grasslands and sal forests bordering the Murti and Jaldhaka rivers.' },
      { id: '02', title: 'Jaldapara & Chilapata Corridor', metric: 'Elephant & Bison Sanctuary', x: 58, y: 46, description: 'Famous savannah grassland safaris and dense Chilapata ancient forest canopy.' },
      { id: '03', title: 'Buxa Tiger Reserve & Jayanti', metric: 'Bhutan Foothill Border', x: 80, y: 38, description: 'Historic Buxa Fort trekking trail and pebble-strewn Jayanti riverbed.' }
    ]
  },
  lachen: {
    image: '/images/himalayas/lachen.jpg',
    video: '/media/halden-stories/04_prompt_asset_efc53bc3-598a-4b28-b2a1-e72355301bac.mp4',
    overview:
      'Lachen is a beautiful mountain town in North Sikkim, surrounded by majestic Himalayan peaks, lush forests, and peaceful valleys. It is a popular destination for tourists seeking natural beauty, adventure, and tranquility. Lachen serves as a gateway to famous attractions such as Gurudongmar Lake, Thangu Valley, and Chopta Valley. With its cool climate, scenic landscapes, and rich Buddhist culture, Lachen offers visitors an unforgettable experience in the heart of the Himalayas.',
    why_visit: [
      'Basecamp for sacred Gurudongmar Lake (17,800 ft)',
      'Alpine meadows of Thangu Valley & Chopta Valley',
      'Traditional Lachenpa wooden architecture & monastic life',
      'High-altitude North Sikkim expedition circuit'
    ],
    coordinates: { lat: 27.7167, lon: 88.55, label: '27.71°N · 88.55°E · 2,750M GATEWAY' },
    blueprint_hotspots: [
      { id: '01', title: 'Lachen Village Base', metric: '2,750 m (9,022 ft)', x: 35, y: 66, description: 'Overnight acclimatization halt in North Sikkim before the early-morning ascent to Gurudongmar.' },
      { id: '02', title: 'Thangu & Chopta Valleys', metric: '3,900 m – 4,023 m', x: 54, y: 45, description: 'Tree-line transition zone with alpine streams and summer yak pastures.' },
      { id: '03', title: 'Gurudongmar Glacial Lake', metric: '5,430 m (17,800 ft)', x: 74, y: 22, description: 'One of the highest sacred lakes in India and the world, ring-fenced by glaciers.' }
    ]
  },
  'kalimpong-orchid-paradise': {
    image: '/images/himalayas/kalimpong.jpg',
    video: '',
    overview:
      "Kalimpong is a picturesque hill station in West Bengal, known for its stunning views of the Himalayan range, lush orchids, and vibrant Buddhist monasteries. This charming town offers a peaceful escape from the hustle and bustle of city life. Kalimpong is famous for its flower nurseries, particularly orchids and cacti, and the historic Durpin Monastery. The town's colonial architecture, scenic viewpoints, and nearby attractions make it a perfect destination for nature lovers and photographers.",
    why_visit: [
      'Rare Himalayan orchid & exotic cactus nurseries (Pine View)',
      'Panoramic Teesta River confluence views from Deolo & Durpin Dara',
      'Zang Dhok Palri Phodang (Durpin) Monastery & Morgan House',
      'Gateway to Neora Valley National Park biodiversity'
    ],
    coordinates: { lat: 27.0594, lon: 88.4695, label: '27.05°N · 88.46°E · 1,250M RIDGE' },
    blueprint_hotspots: [
      { id: '01', title: 'Deolo Hill Summit Park', metric: '1,704 m (5,590 ft)', x: 32, y: 34, description: 'Highest point of Kalimpong offering 360° views of Kanchenjunga, Relli Valley, and Teesta River.' },
      { id: '02', title: 'Durpin Dara & Zang Dhok Palri', metric: '1,372 m Monastery', x: 60, y: 48, description: 'Consecrated by the Dalai Lama; houses rare Kangyur scriptures and 3D mandalas.' },
      { id: '03', title: 'Pine View Orchid & Cactus Nursery', metric: '1,500+ Exotic Species', x: 48, y: 70, description: 'Renowned botanical collection of rare Himalayan orchids and New World succulents.' }
    ]
  },
  'Ravangla-south sikkim-sikkim': {
    image: '/images/himalayas/ravangla.jpg',
    video: '',
    overview:
      'Ravangla is a scenic hill destination in South Sikkim, surrounded by lush forests and stunning Himalayan views. The tour is perfect for exploring Buddha Park, Ralong Monastery, Borang and scenic viewpoints, while enjoying the peaceful mountain atmosphere and breathtaking views of Kanchenjunga.',
    why_visit: [
      '130-foot Shakyamuni statue at Tathagata Tsal (Buddha Park)',
      'Historic Ralong Monastery & hot springs at Borong',
      'Unobstructed views of Kabru, Pandim & Kanchenjunga',
      'Peaceful South Sikkim pairing with Namchi & Temi Tea Garden'
    ],
    coordinates: { lat: 27.3066, lon: 88.364, label: '27.30°N · 88.36°E · 7,000 FT SOUTH SIKKIM' },
    blueprint_hotspots: [
      { id: '01', title: 'Buddha Park (Tathagata Tsal)', metric: '130 ft Statue · 2,130 m', x: 48, y: 38, description: 'Monumental copper statue consecrated in 2013 marking the 2550th birth anniversary of Lord Buddha.' },
      { id: '02', title: 'Ralong Palchen Choling Monastery', metric: 'Kagyu Lineage Seat', x: 70, y: 58, description: 'Vibrant monastery famous for its annual Pang Lhabsol and Kagyed masked dances.' }
    ]
  },
  'Mirik-darjeeling': {
    image: '/images/himalayas/mirik.jpg',
    video: '',
    overview:
      'Mirik is a beautiful and peaceful hill town in the Darjeeling district of West Bengal, known for its scenic Mirik Lake, lush tea gardens, pine forests and charming mountain landscapes. Surrounded by rolling hills and greenery, Mirik offers a relaxing escape from the busy hill stations. Tourists can enjoy boating at Mirik Lake, horse riding, tea garden visits, nature walks and photography while experiencing the calm and refreshing atmosphere of the hills.',
    why_visit: [
      '1.25 km Sumendu (Mirik) Lake spanned by the 80-ft Indreni footbridge',
      'Boating, lakeside horse riding & Japanese cedar (Dhupi) groves',
      'Rolling Thurbo & Gopaldhara tea estates along the Nepal border ridge',
      'Featured stop on our Kalimpong–Darjeeling–Mirik 4N/5D itinerary'
    ],
    coordinates: { lat: 26.8856, lon: 88.1825, label: '26.88°N · 88.18°E · 1,495M LAKE TOWN' },
    blueprint_hotspots: [
      { id: '01', title: 'Sumendu (Mirik) Lake & Footbridge', metric: '1.25 km Alpine Lake', x: 46, y: 48, description: 'Emerald lake ringed by pine forests on the west and manicured promenade gardens on the east.' },
      { id: '02', title: 'Bokar Ngedon Chokhor Ling Monastery', metric: '1,767 m Ridge View', x: 72, y: 34, description: 'Hilltop meditation center overlooking Mirik town and the Kanchenjunga range.' }
    ]
  },
  'pelling-kanchenjunga-viewpoint': {
    image: '/images/himalayas/pelling.jpg',
    video: '',
    overview:
      'Pelling is a serene hill station in West Sikkim, renowned for offering some of the most spectacular views of the Kanchenjunga mountain range. Located at an altitude of 2,150 meters, Pelling is a peaceful retreat that combines natural beauty with spiritual significance. The town is home to the ancient Pemayangtse Monastery, one of the oldest monasteries in Sikkim, and the sacred Khecheopalri Lake, which is believed to fulfill wishes.',
    why_visit: [
      'Closest panoramic vantage point to Mt. Kanchenjunga at 2,150 m',
      'Pemayangtse Monastery (est. 1705) & Rabdentse Royal Palace Ruins',
      'Sacred wish-fulfilling Khecheopalri Lake & Pelling Glass Skywalk',
      'Included across 4 of our flagship Sikkim–Darjeeling 5N/6D packages'
    ],
    coordinates: { lat: 27.3198, lon: 88.24, label: '27.31°N · 88.24°E · 2,150M WEST SIKKIM' },
    blueprint_hotspots: [
      { id: '01', title: 'Pemayangtse Monastery & Rabdentse', metric: '2,085 m · 17th C. Capital', x: 36, y: 40, description: 'Premier Nyingma monastery housing the seven-tiered wooden Zangdok Palri sculpture, adjacent to Sikkim’s second royal capital ruins.' },
      { id: '02', title: 'Chenrezig Statue & Glass Skywalk', metric: '2,200 m · 137 ft Chenrezig', x: 62, y: 34, description: 'India’s first glass skywalk suspended above the West Sikkim valley facing Kanchenjunga.' },
      { id: '03', title: 'Khecheopalri Wish-Fulfilling Lake', metric: '1,700 m Sacred Forest Lake', x: 50, y: 68, description: 'Revered by both Buddhists and Hindus; birds famously keep the water surface free of fallen leaves.' }
    ]
  },
  'lachung-valley-of-flowers': {
    image: '/images/himalayas/lachung.jpg',
    video: '',
    overview:
      "Lachung is a charming mountain village in North Sikkim, nestled at an altitude of 2,700 meters. Famous for its breathtaking Yumthang Valley, also known as the 'Valley of Flowers,' Lachung is a paradise for nature enthusiasts and adventure seekers. The village is surrounded by snow-capped peaks, hot springs, and rhododendron forests. Lachung offers opportunities for trekking, river rafting, and exploring the unique culture of the Lachungpa people.",
    why_visit: [
      'Gateway to Yumthang "Valley of Flowers" (11,800 ft) & 24 rhododendron species',
      'High-altitude excursion to Yumesamdong / Zero Point (15,300 ft)',
      'Natural sulfur hot springs & traditional Lachungpa Dzumsa self-governance',
      'Featured overnight halt in our North Sikkim 5N/6D and 6N/7D packages'
    ],
    coordinates: { lat: 27.6891, lon: 88.743, label: '27.68°N · 88.74°E · 2,700M NORTH SIKKIM' },
    blueprint_hotspots: [
      { id: '01', title: 'Lachung River Village', metric: '2,700 m (8,858 ft)', x: 30, y: 66, description: 'Alpine confluence village surrounded by apple orchards and snow-fed waterfalls.' },
      { id: '02', title: 'Yumthang Valley of Flowers', metric: '3,564 m (11,693 ft)', x: 55, y: 42, description: 'Sanctuary meadow carpeted in blooming rhododendrons, primulas, and poppies from April to June.' },
      { id: '03', title: 'Zero Point (Yumesamdong)', metric: '4,663 m (15,300 ft)', x: 78, y: 24, description: 'End of the civilian motorable road near the Tibetan border where three rivers meet amid perennial snow.' }
    ]
  },
  'assam-guwahati-kaziranga': {
    image: '/images/himalayas/dooars.jpg',
    video: '',
    overview:
      'Assam is the gateway to India\'s Northeast, famed for its sprawling tea estates, the mighty Brahmaputra River, and Kaziranga National Park — a UNESCO World Heritage Site and stronghold of the Indian one-horned rhinoceros. The Kamakhya Temple atop Nilachal Hill and Umananda Island (the world\'s smallest inhabited river island) add spiritual and cultural depth to this lush, verdant state.',
    why_visit: [
      'Kaziranga National Park — UNESCO World Heritage Site, home to two-thirds of the world\'s one-horned rhinoceroses',
      'Kamakhya Temple — one of the oldest Shakti Peethas, perched on Nilachal Hill overlooking Guwahati',
      'Umananda Island (Peacock Island) — river island temple on the Brahmaputra',
      'Assam tea gardens — century-old estates producing world-renowned Assam tea',
      'Brahmaputra River cruises & riverfront sunsets'
    ],
    coordinates: { lat: 26.1944, lon: 91.7424, label: '26.19°N · 91.74°E · GUWAHATI, ASSAM' },
    blueprint_hotspots: [
      { id: '01', title: 'Kaziranga National Park', metric: 'UNESCO World Heritage Site', x: 45, y: 55, description: 'Grasslands and wetlands sheltering the Indian one-horned rhinoceros, elephants, tigers, and water buffalo.' },
      { id: '02', title: 'Kamakhya Temple', metric: 'Ancient Shakti Peetha', x: 65, y: 40, description: 'Tantric pilgrimage temple dedicated to Goddess Kamakhya, with distinctive Nilachal-style architecture.' },
      { id: '03', title: 'Umananda Island', metric: 'Smallest Inhabited River Island', x: 55, y: 65, description: 'Peacock Island in the Brahmaputra, reachable by ferry, housing an ancient Shiva temple.' }
    ]
  },
  'meghalaya-shillong-cherrapunji': {
    image: '/images/himalayas/sikkim.jpg',
    video: '',
    overview:
      'Meghalaya, the \'Abode of Clouds,\' is a land of misty hills, cascading waterfalls, and living root bridges. Shillong, its capital, is known as the \'Scotland of the East\' for its pine-clad hills and colonial charm. Cherrapunji (Sohra), among the wettest places on Earth, features dramatic waterfalls and bio-engineered living root bridges grown by the Khasi people over centuries.',
    why_visit: [
      'Living Root Bridges — bio-engineered aerial bridges grown from Ficus elastica roots by the Khasi people',
      'Nohkalikai Falls — one of India\'s tallest plunge waterfalls near Cherrapunji (Sohra)',
      'Umiam Lake — scenic reservoir with boating and waterfront views near Shillong',
      'Shillong Peak — panoramic city views at 1,965 m, the highest point in Meghalaya',
      'Mawlynnong Village — internationally recognized for community-led cleanliness and eco-tourism'
    ],
    coordinates: { lat: 25.5788, lon: 91.8933, label: '25.58°N · 91.89°E · SHILLONG, MEGHALAYA' },
    blueprint_hotspots: [
      { id: '01', title: 'Living Root Bridge', metric: 'Bio-Engineered Root Span', x: 40, y: 50, description: 'Ancient living bridges grown from trained rubber fig roots across jungle streams, some over 100 years old.' },
      { id: '02', title: 'Nohkalikai Falls', metric: '~335 m Plunge Waterfall', x: 60, y: 35, description: 'Dramatic waterfall near Cherrapunji cascading into a deep plunge pool, surrounded by misty cliffs.' },
      { id: '03', title: 'Shillong Peak', metric: '1,965 m Summit View', x: 70, y: 60, description: 'Highest point in Meghalaya offering panoramic views of Shillong city and the Khasi hills.' }
    ]
  },
  'arunachal-pradesh-tawang-ziro': {
    image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    video: '',
    overview:
      'Arunachal Pradesh, the \'Land of the Rising Sun,\' is India\'s easternmost state, where the first sunlight touches the country. Home to the majestic Tawang Monastery — the largest Buddhist monastery in India — the state offers snow-capped passes, alpine valleys, and rich tribal heritage. Ziro Valley is known for its Apatani culture and rice fields, while Sela Pass provides breathtaking Himalayan vistas.',
    why_visit: [
      'Tawang Monastery — largest monastery in India and second-largest in the world, at ~3,000 m elevation',
      'Sela Pass — high-altitude mountain pass at 4,170 m with alpine lake and snow views',
      'Ziro Valley — UNESCO-recognized Apatani cultural landscape with paddy-cum-fish cultivation',
      'Namdapha National Park — biodiversity hotspot in the Eastern Himalaya foothills',
      'Bomdila — scenic hill town with apple orchards, monasteries, and Himalayan vistas'
    ],
    coordinates: { lat: 27.0844, lon: 93.6063, label: '27.08°N · 93.61°E · ITANAGAR, ARUNACHAL PRADESH' },
    blueprint_hotspots: [
      { id: '01', title: 'Tawang Monastery', metric: '3,000 m · 17th C. Monastery', x: 35, y: 45, description: 'Galden Namgyal Lhatse, founded in the 17th century, is the largest Buddhist monastery in India and a major center of Mahayana Buddhism.' },
      { id: '02', title: 'Sela Pass', metric: '4,170 m Alpine Pass', x: 60, y: 30, description: 'High mountain pass connecting Tawang to the rest of Arunachal Pradesh, with the pristine Sela Lake amid snow-draped peaks.' },
      { id: '03', title: 'Ziro Valley', metric: 'Apatani Cultural Landscape', x: 75, y: 65, description: 'UNESCO-recognized valley known for the Apatani people\'s unique sustainable rice-fish cultivation and facial tattoo traditions.' }
    ]
  }
};

export const DESTINATIONS: DestinationItem[] = (destinationsRaw as any[]).map((d) => {
  const extra = DESTINATION_VISUALS[d.slug] || DESTINATION_VISUALS['darjeeling-queen-of-the-himalayas'];
  return {
    ...d,
    slug: slugify(d.slug),
    overview: extra.overview,
    why_visit: extra.why_visit,
    coordinates: extra.coordinates,
    image: extra.image,
    video: extra.video,
    blueprint_hotspots: extra.blueprint_hotspots
  };
});

// Neutral, customer-facing notes where the PUBLISHED source material is internally inconsistent.
// They state what was published and that the desk confirms the final plan - nothing is invented.
const PACKAGE_AUDIT_NOTES: Record<string, string> = {
  'dooars-tour-package-3n-4d':
    'Published Note (Flag B6): Day 4 departure lists Breakfast & Dinner in the source archive; final departure-day meal arrangement depends on your flight/train schedule from IXB/NJP.',
  'kalimpong-orchid-monastery-tour':
    'Source Contradiction & Route Choice (Flag B2): The published overview describes Kalimpong → Gangtok → Darjeeling, while the published day-by-day lists Zuluk → Namchi → Darjeeling. Both routes are preserved; our Bagdogra desk confirms your preferred 4N/5D route prior to booking.',
  'darjeeling-sikkim-via-pelling':
    'Source Disclosure (Flag B1): Days 1–3 carry full published day text, while Days 4–6 (Pelling → Gangtok, Tsomgo Lake & Baba Mandir, and IXB/NJP departure) are outlined from the published overview. Detailed meals and hotel names for Days 4–6 are confirmed at booking.',
  'darjeeling-sikkim-via-peeling':
    'Source Disclosure (Flag B1): Days 1–3 carry full published day text, while Days 4–6 (Pelling → Gangtok, Tsomgo Lake & Baba Mandir, and IXB/NJP departure) are outlined from the published overview. Detailed meals and hotel names for Days 4–6 are confirmed at booking.',
  'darjeeling-pelling-zuluk':
    'Source Disclosure (Flag B7): Inclusions and exclusions were left blank in the published source archive for this circuit — our Bagdogra desk provides a written inclusion/exclusion sheet prior to deposit.',
  'gangtok-lachung-lachen':
    'Source Disclosure (Flag B3): Published as 6N-7D; the source day-by-day printed Days 1–6 ending with the Gurudongmar Lake excursion, with Day 7 return transfer to IXB/NJP confirmed by our operations desk.',
  'bhutan-phuentsholing-thimphu-paro-5n-6d':
    'Authoritative Source Contradiction & Client Decision Disclosure (Flag B4): The published package title and overview state "5N/6D" (1N Phuentsholing + 2N Thimphu + 2N Paro, Duration: 6 Days), whereas the published day-by-day body contains 7 days / 6 nights (adding Day 4 Thimphu → Punakha via Dochula Pass and Day 5 Punakha → Paro). All 7 published days are preserved verbatim without deleting a day. Client decision required at booking: confirm whether you wish to travel the 5N/6D Phuentsholing–Thimphu–Paro schedule or the 6N/7D Punakha-inclusive schedule.',
  'thimphu-cultural-spiritual-tour':
    'Source Disclosure (Flags B8 & B9): In the published archive, the exclusions block duplicated the inclusions list verbatim and is therefore omitted here; exclusions are confirmed by our desk before booking. Note that this circuit operates Paro International Airport (PBH) to Paro Airport.',
  'sikkim-darj-via-pelling-5n-6d':
    'Source Disclosure (Flag B5): The published archive placed the Pelling sightseeing text in a duplicate Day 5 block; it is reconciled under Day 4 (Pelling sightseeing & transfer to Darjeeling) so that Days 1–5 reflect the 5 overnight stays and Day 6 is the IXB/NJP departure.',
  'lachung-yumthang-valley-tour':
    'Source Disclosure (Flag B7): Exclusions were not separately published in the source archive for this package — confirmed in writing by our Bagdogra desk prior to booking.',
  'assam-guwahati-weekend-3d-2n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Final day timing, accommodation, safari slots, and tariff are confirmed in writing prior to booking; pending client sign-off.',
  'assam-kaziranga-wildlife-safari-4d-3n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Kaziranga safari ranges depend on Assam Forest Department seasonal opening; tariff & stay confirmed in writing; pending client sign-off.',
  'assam-cultural-explorer-5d-4n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Departure hub (Jorhat/Guwahati), stays, and tariff confirmed in writing prior to booking; pending client sign-off.',
  'assam-tea-wildlife-tour-6d-5n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Tea estate walk access and safari permits depend on local schedules; tariff confirmed in writing; pending client sign-off.',
  'assam-complete-circuit-7d-6n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Majuli ferry crossings depend on river/weather conditions; stays & tariff confirmed in writing; pending client sign-off.',
  'meghalaya-cherrapunji-weekend-3d-2n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Stays, vehicle, and tariff confirmed in writing prior to booking; pending client sign-off.',
  'meghalaya-dawki-crystal-river-5d-4n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Umngot River water clarity varies seasonally; stays & tariff confirmed in writing; pending client sign-off.',
  'meghalaya-living-root-bridges-trek-4d-3n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Nongriat trek involves steep stone stairs; guide fee, stays & tariff confirmed in writing; pending client sign-off.',
  'meghalaya-complete-explorer-7d-6n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Representative regional photography shown pending approved Meghalaya photo set; stays & tariff confirmed in writing.',
  'assam-meghalaya-combo-8d-7n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Two-state circuit spanning Kaziranga & Khasi Hills; stays, safari slots & tariff confirmed in writing; pending client sign-off.',
  'arunachal-tawang-quick-getaway-4d-3n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Arunachal ILP/PAP permits apply; road durations over Sela Pass are weather-dependent; tariff confirmed in writing.',
  'arunachal-ziro-valley-retreat-5d-4n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Arunachal ILP/PAP permits apply; stays & departure hub confirmed in writing; pending client sign-off.',
  'arunachal-explorer-tawang-dirang-8d-7n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Arunachal ILP/PAP permits apply; optional Bum La excursions require local union vehicle & permit; tariff confirmed in writing.',
  'arunachal-anini-eastern-circuit-7d-6n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Remote Dibang Valley route subject to weather/road status & ILP/PAP clearance; tariff confirmed in writing.',
  'bhutan-haa-pass-tigers-nest-5d-4n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Royal Government of Bhutan SDF & entry permit rules apply; stays & tariff confirmed in writing; pending client sign-off.',
  'bhutan-phobjikha-grand-circuit-8d-7n':
    'Recovered from legacy mytravelexpert.co.in archive (quote-based). Royal Government of Bhutan SDF & entry permit rules apply; stays & tariff confirmed in writing; pending client sign-off.'
};

const PACKAGE_IMAGE_BY_SLUG: Record<string, string> = {
  'assam-guwahati-weekend-3d-2n': '/images/himalayas/dooars.jpg',
  'assam-kaziranga-wildlife-safari-4d-3n': '/images/himalayas/dooars.jpg',
  'assam-cultural-explorer-5d-4n': '/images/himalayas/dooars.jpg',
  'assam-tea-wildlife-tour-6d-5n': '/images/himalayas/dooars.jpg',
  'assam-complete-circuit-7d-6n': '/images/himalayas/dooars.jpg',
  'meghalaya-cherrapunji-weekend-3d-2n': '/images/himalayas/sikkim.jpg',
  'meghalaya-dawki-crystal-river-5d-4n': '/images/himalayas/sikkim.jpg',
  'meghalaya-living-root-bridges-trek-4d-3n': '/images/himalayas/sikkim.jpg',
  'meghalaya-complete-explorer-7d-6n': '/images/himalayas/sikkim.jpg',
  'assam-meghalaya-combo-8d-7n': '/images/himalayas/dooars.jpg',
  'arunachal-tawang-quick-getaway-4d-3n': '/images/himalayas/kanchenjunga_sunrise.jpg',
  'arunachal-ziro-valley-retreat-5d-4n': '/images/himalayas/kanchenjunga_sunrise.jpg',
  'arunachal-explorer-tawang-dirang-8d-7n': '/images/himalayas/kanchenjunga_sunrise.jpg',
  'arunachal-anini-eastern-circuit-7d-6n': '/images/himalayas/kanchenjunga_sunrise.jpg',
  'bhutan-haa-pass-tigers-nest-5d-4n': '/images/himalayas/bhutan.jpg',
  'bhutan-phobjikha-grand-circuit-8d-7n': '/images/himalayas/punakha.jpg'
};

const PACKAGE_IMAGES = [
  '/images/himalayas/dooars.jpg',
  '/images/himalayas/darjeeling.jpg',
  '/images/himalayas/zuluk.jpg',
  '/images/himalayas/pelling.jpg',
  '/images/himalayas/lachen.jpg',
  '/images/himalayas/kalimpong.jpg',
  '/images/himalayas/punakha.jpg',
  '/images/himalayas/bhutan.jpg',
  '/images/himalayas/punakha.jpg',
  '/images/himalayas/ravangla.jpg',
  '/images/himalayas/darjeeling_train.jpg',
  '/images/himalayas/lachung.jpg',
  '/images/himalayas/nathula.jpg',
  '/images/himalayas/sikkim.jpg',
  '/images/himalayas/gangtok.jpg',
  '/images/himalayas/kurseong.jpg'
];

const cleanBulletText = (s: string): string =>
  s.replace(/^[\s•·\-*]+/, '').replace(/\*\*/g, '').trim();

export const PACKAGES: TourPackage[] = (packagesRaw as any[]).map((pkg, idx) => {
  const normalizedSlug = slugify(pkg.slug);
  const cleanedInclusions = Array.isArray(pkg.inclusions)
    ? pkg.inclusions.map(cleanBulletText).filter(Boolean)
    : [];
  const cleanedExclusions = Array.isArray(pkg.exclusions)
    ? pkg.exclusions.map(cleanBulletText).filter(Boolean)
    : [];
  const cleanedDays = Array.isArray(pkg.days)
    ? pkg.days.map((d: any) => ({
        ...d,
        description: typeof d.description === 'string' ? d.description.replace(/\*\*/g, '') : d.description,
        stops_text: typeof d.stops_text === 'string' ? d.stops_text.replace(/\*\*/g, '') : d.stops_text
      }))
    : [];
  return {
    ...pkg,
    slug: normalizedSlug,
    days: cleanedDays,
    inclusions: cleanedInclusions,
    exclusions: cleanedExclusions,
    price_current_num: parseINR(pkg.price_current),
    price_original_num: parseINR(pkg.price_original),
    image: PACKAGE_IMAGE_BY_SLUG[normalizedSlug] || PACKAGE_IMAGE_BY_SLUG[pkg.slug] || PACKAGE_IMAGES[idx % PACKAGE_IMAGES.length],
    audit_note: PACKAGE_AUDIT_NOTES[normalizedSlug] || PACKAGE_AUDIT_NOTES[pkg.slug]
  };
});

const HOTEL_DESCRIPTIONS: Record<
  string,
  { description: string; exterior_image: string; suite_image: string; image_caption: string }
> = {
  'kingston-gangtok': {
    description:
      'Welcome to Kingston by Yagi, Gangtok, located in the Development Area near Sangram Bhawan, Upper Sichey, close to M.G. Marg. Offers Deluxe Rooms, Super Deluxe Rooms, Suite Rooms, and Twin Bed Rooms with balcony/bathtub options, mountain or city views, Wi-Fi, room heaters, mini-fridge, in-house fine dining restaurant, and 24-hour front desk.',
    exterior_image: '/images/himalayas/gangtok.jpg',
    suite_image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    image_caption: 'Representative Regional Illustration · Gangtok Upper Sichey (4 archive photo refs; actual room photos shared on WhatsApp)'
  },
  'kava-suites': {
    description:
      'Hotel Kava Suites, Namchi is a comfortable and welcoming 3-star deluxe hotel in scenic South Sikkim with convenient access to Siddhesvara Dham (Char Dham), Samdruptse Hill, Namchi Rock Garden, and Temi Tea Garden.',
    exterior_image: '/images/himalayas/ravangla.jpg',
    suite_image: '/images/himalayas/sikkim.jpg',
    image_caption: 'Representative Regional Illustration · Namchi, South Sikkim (0 property photos in source archive)'
  },
  'rufina-pinasa-residency': {
    description:
      "Rufina Pinasa Residency in Gangtok is a convenient 3-star deluxe base for families, couples, and leisure travellers exploring Sikkim's capital, offering easy access to MG Marg, monasteries, local markets, and sightseeing points.",
    exterior_image: '/images/himalayas/sikkim.jpg',
    suite_image: '/images/himalayas/gangtok.jpg',
    image_caption: 'Representative Regional Illustration · Central Gangtok Corridor (0 property photos in source archive)'
  },
  'divine-himalayan-resort': {
    description:
      'A serene resort nestled near the iconic Darjeeling tea gardens with spectacular views of the Kanchenjunga mountain.',
    exterior_image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    suite_image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    image_caption: 'Kanchenjunga view from Divine Himalayan Resort'
  },
  'divine-the-celeste': {
    description:
      'Divine The Celeste in Pelling, West Sikkim combines boutique comfort, tranquillity, and warm hospitality with proximity to Pemayangtse Monastery, Khecheopalri Lake, and Kanchenjunga viewpoints.',
    exterior_image: '/images/himalayas/pelling.jpg',
    suite_image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    image_caption: 'Representative Regional Illustration · Upper Pelling Ridge (0 property photos in source archive)'
  },
  'rufina-premiere-hotels-amp-resorts': {
    description:
      'Rufina Premiere Hotels & Resorts in Gangtok features full-service resort hospitality including Lounge Bar, Fine Dining Restaurant, Dedicated Room Service, Complimentary Parking, and panoramic valley views.',
    exterior_image: '/images/himalayas/resort.jpg',
    suite_image: '/images/himalayas/nathula.jpg',
    image_caption: 'Representative Regional Illustration · East Sikkim Valley Setting (0 property photos in source archive)'
  }
};

// Raw source slugs contain spaces/capitals; map each explicitly to its description record
const HOTEL_KEY_BY_RAW_SLUG: Record<string, string> = {
  'kingston-gangtok': 'kingston-gangtok',
  'EP Plan-Kava suites- gangtok-darjeeling-namchi': 'kava-suites',
  'gangtok-rufina': 'rufina-pinasa-residency',
  'Divine-darjeeling-vintage property': 'divine-himalayan-resort',
  'DIVINE -PEELING-VEG-VIEWPOINT': 'divine-the-celeste',
  'DIVINE -PELLING-VEG-VIEWPOINT': 'divine-the-celeste',
  'divine-pelling-veg-viewpoint': 'divine-the-celeste',
  'rufina-premiere-hotels-amp-resorts': 'rufina-premiere-hotels-amp-resorts'
};

export const HOTELS: HotelProperty[] = (hotelsRaw as any[]).map((h) => {
  const canonicalKey = HOTEL_KEY_BY_RAW_SLUG[h.slug] ?? slugify(h.slug);
  const details = HOTEL_DESCRIPTIONS[canonicalKey];
  return {
    ...h,
    raw_slug: h.slug,
    canonical_slug: canonicalKey,
    slug: slugify(h.slug),
    room_types: h.room_types ?? null,
    description: h.description || details?.description || '',
    exterior_image: h.exterior_image || details?.exterior_image || '/images/himalayas/sikkim.jpg',
    suite_image: h.suite_image || details?.suite_image || '/images/himalayas/sikkim.jpg',
    image_caption: h.image_caption || details?.image_caption || `Representative Regional Illustration · ${h.city}, ${h.state}`
  };
});

export function findHotelByAnySlug(rawParam?: string): HotelProperty | undefined {
  if (!rawParam) return undefined;
  const decoded = decodeURIComponent(rawParam).trim();
  const normalized = slugify(decoded);
  return HOTELS.find(
    (h) =>
      h.slug === normalized ||
      h.canonical_slug === normalized ||
      h.raw_slug.toLowerCase() === decoded.toLowerCase() ||
      slugify(h.name) === normalized ||
      (normalized === 'divine-peeling-veg-viewpoint' && (h.canonical_slug === 'divine-the-celeste' || h.slug === 'divine-pelling-veg-viewpoint'))
  );
}

// No vehicle-specific photographs are available in the verified archive.
// Never reuse one photo for different vehicles: the UI shows an honest placeholder when empty.
const NO_VEHICLE_PHOTO = '';

export const TAXIS: TaxiVehicle[] = (taxisRaw as any[]).map((t) => {
  let category_tag: TaxiVehicle['category_tag'] = '6 Seater Cabs';
  if (t.seats <= 2) category_tag = '2-Wheeler';
  else if (t.seats <= 5) category_tag = '4 Seater Cabs';
  else if (t.seats >= 8) category_tag = '8+ Seater Cabs';

  return {
    ...t,
    category_tag,
    cutout_image: NO_VEHICLE_PHOTO,
    rate_note:
      'Chauffeured Mountain Fleet · Personalized itinerary quotation provided by Bagdogra Desk'
  };
});

export const MAGAZINE_ARTICLES: MagazineArticle[] = [
  {
    slug: 'sikkim-travel-guide-2026-land-of-gods',
    title: 'Sikkim Travel Guide 2026: Land of the Gods — Places, Monasteries & Alpine Routes',
    subtitle: "Practical field guide to India's first organic state: Gangtok (1,650 m), Pelling (2,150 m), Lachung (2,700 m), Tsomgo Lake (3,780 m) & Rumtek Monastery.",
    category: 'Destination Guides',
    author: 'MyTravelExpert Editorial Desk',
    published: '15 Aug 2026',
    read_time: '4 min read',
    words: 629,
    featured: true,
    video: '',
    image: '/images/himalayas/sikkim.jpg',
    altitude_fact: '1,650 m (Gangtok) to 4,310 m (Nathula Pass)',
    gateway_fact: 'Bagdogra Airport (IXB) & NJP Railway Station (4–5 hr scenic drive via Teesta Valley)',
    best_time: 'March–June (Spring/Summer) · September–November (Clear Autumn skies) · December–February (High-altitude snow)',
    food_highlights: ['Steamed Momos', 'Himalayan Thukpa', 'Traditional Dal Bhaat', 'Artisanal Sikkimese Chhurpi Cheese'],
    sections: [
      {
        heading: 'The Sanctuary of the Eastern Himalayas',
        body: "Sikkim, India's first 100% organic state, sits cradled between Nepal, Bhutan, and Tibet. Known across the Himalayas as the 'Land of the Gods,' its vertical geography climbs from subtropical river valleys along the Teesta to the 8,586-meter summit of Mount Kanchenjunga.",
        facts: [
          { place: 'Gangtok (1,650 m)', fact: 'Capital city anchored by pedestrian-only MG Marg; primary permit gateway to Tsomgo Lake, Nathula Pass, and North Sikkim.' },
          { place: 'Tsomgo Lake (3,780 m / 12,400 ft)', fact: 'Sacred high-altitude glacial lake reflecting snow peaks; freezes during winter and offers yak rides along the shore.' },
          { place: 'Rumtek Monastery', fact: 'Largest and most significant Buddhist monastery in Sikkim; seat of the Karma Kagyu lineage housing the Golden Stupa.' },
          { place: 'Pelling (2,150 m)', fact: 'West Sikkim ridge retreat famed for Pemayangtse Monastery, Khecheopalri wish-fulfilling lake, Rimbi Waterfalls, and Kanchenjunga sunrises.' },
          { place: 'Lachung (2,700 m)', fact: 'North Sikkim mountain village and gateway to Yumthang Valley of Flowers, rhododendron sanctuaries, and hot springs.' }
        ]
      },
      {
        heading: 'Seasonal Windows & Gateway Logistics',
        body: 'Travellers arrive via Bagdogra Airport (IXB) or New Jalpaiguri Railway Station (NJP), followed by a 4 to 5 hour chauffeured ascent along the Teesta River corridor. Accommodation spans partner hotels in Gangtok, Pelling, and Namchi to authentic mountain homestays in Lachung, Lachen, and Zuluk.'
      }
    ]
  },
  {
    slug: 'darjeeling-travel-guide-2026-queen-himalayas',
    title: 'Darjeeling Travel Guide 2026: Queen of the Himalayas — Landmarks, Toy Train & Tea Gardens',
    subtitle: 'Top 10 landmarks of Darjeeling (6,700 ft): Tiger Hill (2,590 m), UNESCO Toy Train, Batasia Loop, Ghoom Monastery (est. 1850) & Happy Valley Tea Estate (est. 1854).',
    category: 'Destination Guides',
    author: 'MyTravelExpert Editorial Desk',
    published: '15 Aug 2026',
    read_time: '5 min read',
    words: 814,
    featured: true,
    video: '/media/blog-showcase/04_prompt_asset_hf_20260508_064122_c4750c0e-7476-4b44-94a2-a85a65c63bf2.mp4',
    image: '/images/himalayas/darjeeling_train.jpg',
    altitude_fact: '2,042 m (6,700 ft) Town · 2,590 m Tiger Hill Summit',
    gateway_fact: 'Bagdogra Airport (IXB) & NJP Railway Station (~3-hour drive via Kurseong or Mirik)',
    best_time: 'March–June (Pleasant Spring & First Flush Tea) · October–December (Crystal-clear Kanchenjunga visibility)',
    food_highlights: ['Single-Estate Darjeeling Tea', 'Steaming Momos & Thukpa', 'Wai-Wai Hill Soup', 'Chowrasta Bakery Classics'],
    sections: [
      {
        heading: 'Top 10 Landmarks of Darjeeling',
        body: 'Perched at 6,700 feet in northern West Bengal, Darjeeling blends heritage mountain railways, century-old tea gardens, and high-altitude mountaineering history under the shadow of Mount Kanchenjunga.',
        facts: [
          { place: '01. Tiger Hill (2,590 m)', fact: 'Best visited between 4:00 and 5:30 AM for golden sunrise over Kanchenjunga; Mount Everest is visible on clear days.' },
          { place: '02. Darjeeling Himalayan Railway', fact: 'UNESCO World Heritage Toy Train (~2-hour joyride); the most scenic stretch runs from Darjeeling to Ghoom via Batasia Loop.' },
          { place: '03. Batasia Loop (2,250 m)', fact: 'Spiral railway track, manicured garden, and Gorkha War Memorial with panoramic snow-peak views.' },
          { place: '04. Ghoom Monastery (2,400 m)', fact: 'Established in 1850; houses a revered 15-foot statue of Maitreya (Future) Buddha.' },
          { place: '05. Happy Valley Tea Garden', fact: 'Established in 1854; offers guided factory walks and authentic Darjeeling tea tastings.' },
          { place: '06. Himalayan Mountaineering Institute (HMI)', fact: 'Established in 1954; features the Tenzing Norgay museum, Everest expedition archive, and adjacent Himalayan Zoological Park.' },
          { place: '07. Mall Road & Chowrasta', fact: 'Pedestrian promenade anchored by the historic Clock Tower, bookshops, and heritage cafés.' },
          { place: '08. Japanese Peace Pagoda', fact: 'Built in 1992 on the slopes of Jalapahar; showcases four avatars of Lord Buddha.' },
          { place: '09. Rock Garden & Ganga Maya Park', fact: 'Terraced mountain stream gardens and waterfalls below town.' },
          { place: '10. Observatory Hill & Mahakal Temple', fact: 'Sacred hilltop shrine where Hindu and Buddhist prayer flags flutter side by side.' }
        ]
      }
    ]
  },
  {
    slug: 'old-silk-route-zuluk-nathang-dispatch',
    title: 'Field Dispatch: The 32 Hairpin Bends of Zuluk & the Old Silk Route',
    subtitle: 'Tracing the high-altitude trade corridor from Zuluk Village through Thambi View Point, Lungthung, Nathang Valley, and Elephant-shaped Kupup Lake.',
    category: 'Silk Route & Passes',
    author: 'MyTravelExpert Route Desk',
    published: '21 Aug 2026',
    read_time: '4 min read',
    words: 540,
    featured: false,
    video: '',
    image: '/images/himalayas/zuluk.jpg',
    altitude_fact: '9,400 ft (Zuluk) to 14,140 ft (Nathula Corridor)',
    gateway_fact: 'Covered in SIKKIM-DARJEELING(via Zuluk) 4N-5D & DARJEELING 5N-6D circuits',
    best_time: 'April–May (Rhododendrons) · October–November (Clear photography) · December–February (Winter snow)',
    food_highlights: ['Homestay Organic Millet Brew', 'Hot Thukpa', 'Farm-to-Table Hill Greens'],
    sections: [
      {
        heading: 'Engineering & Panorama Along the Historic Caravan Trail',
        body: 'In East Sikkim, the historic Old Silk Route climbs from Zuluk village through a dramatic series of switchbacks to Thambi View Point, Lungthung, Tukla Valley (with its WWI memorial area), and Kupup Lake—known locally as Elephant Lake for its unmistakable contour.',
        facts: [
          { place: 'Thambi View Point & Lungthung', fact: 'High-altitude sunrise balconies overlooking the winding Silk Route hairpins and eastern Kanchenjunga face.' },
          { place: 'Nathang Valley & Kupup Lake', fact: 'Alpine valley and glacial lake bordering Old Baba Mandir and Nathula Pass (subject to permit and weather).' }
        ]
      }
    ]
  },
  {
    slug: 'dooars-wildlife-corridor-gorumara-jaldapara',
    title: 'Field Dispatch: Dooars — One-Horned Rhinos, Tea Estates & the Bhutan Foothills',
    subtitle: 'Inside Gorumara National Park, Jaldapara, Chilapata Forest, Buxa Tiger Reserve, and the tranquil riverbanks of Murti & Jayanti.',
    category: 'Wildlife & Tea',
    author: 'MyTravelExpert Wildlife Desk',
    published: '21 Aug 2026',
    read_time: '4 min read',
    words: 510,
    featured: false,
    video: '/media/blog-showcase/04_prompt_asset_hf_20260508_064122_c4750c0e-7476-4b44-94a2-a85a65c63bf2.mp4',
    image: '/images/himalayas/dooars.jpg',
    altitude_fact: '90 m – 1,750 m Himalayan Foothills & Riverine Grasslands',
    gateway_fact: 'Covered in Dooars Wildlife & Foothills – 3N/4D (Customized itinerary from IXB/NJP)',
    best_time: 'October–April (Prime jungle safari & birdwatching window; monsoon closures June–September)',
    food_highlights: ['Dooars Estate CTC & Orthodox Tea', 'Bengali River Fish & Foothill Cuisine'],
    sections: [
      {
        heading: 'Sanctuaries of North Bengal',
        body: 'Stretching eastward from the Teesta River along the Bhutan foothills, the Dooars combines dense sal forests, elephant corridors, and emerald tea gardens within easy reach of Bagdogra Airport (IXB) and NJP.',
        facts: [
          { place: 'Jaldapara & Gorumara National Parks', fact: 'Premier habitats of the Indian one-horned rhinoceros, Asian elephants, gaur (Indian bison), deer, and hornbills.' },
          { place: 'Buxa Tiger Reserve, Murti & Jayanti', fact: 'Historic Buxa Fort forest trails paired with serene riverside stays at Lataguri, Murti, Jhalong, and Bindu.' }
        ]
      }
    ]
  }
];

export const VERIFIED_POLICIES = {
  last_updated: 'August 21, 2026',
  booking_and_payment: [
    'Booking Confirmation: A booking is confirmed only after we receive full payment or a valid deposit.',
    'Payment Methods: Online payments, bank transfers, and cash payments.',
    'Custom Quotations: All itineraries, partner stays, and mountain transfers are custom-quoted by our Bagdogra operations desk based on your travel dates, party size, and vehicle preference.',
    'Inclusions & Permits: Applicable permit fees and taxes are clearly itemized in your written quotation prior to booking confirmation.'
  ],
  cancellation_table: [
    { product: 'Tour Packages', window: '15+ days before departure', refund: '90% Refund' },
    { product: 'Tour Packages', window: '7–14 days before departure', refund: '50% Refund' },
    { product: 'Tour Packages', window: 'Less than 7 days / No-show', refund: 'No Refund' },
    { product: 'Hotel Bookings', window: 'Varies by individual property policy', refund: 'Please check at the time of booking' },
    { product: 'Taxi Bookings', window: '24+ hours before scheduled pickup', refund: '100% Full Refund' },
    { product: 'Taxi Bookings', window: 'Less than 24 hours before pickup', refund: 'No Refund' }
  ],
  refund_timeline: 'Approved refunds are processed within 7–10 business days via the original payment method. No refunds are issued for no-shows or unused services.',
  travel_insurance:
    'Travel insurance is strongly recommended (arranged separately from your tour itinerary) covering medical expenses, trip cancellation, loss of baggage, and high-altitude adventure activities.',
  customer_responsibilities: [
    'Carry valid passports, voter ID / government photo ID, visas, and Inner Line / Bhutan permit documents.',
    'Carry personal medication and consult a doctor before travelling to high-altitude areas (Nathula Pass, Gurudongmar Lake, Zero Point, Zuluk).',
    'Be punctual for scheduled pickups, safaris, and sightseeing transfers.',
    'Provide accurate emergency contact details prior to departure.'
  ],
  governing_law:
    'These Terms & Conditions are governed by the laws of India. Any disputes are subject to the exclusive jurisdiction of the courts in Siliguri, West Bengal.'
};

export const AUDIT_FLAGS_SUMMARY = [
  { code: 'A1–A4', category: 'Business Identity', status: 'Harmonised to MyTravelExpert', detail: 'Unified brand name across all pages (replacing legacy TheTravelon/The Tripon title inconsistencies); About Us built strictly from verified Bagdogra operational facts without inventing founding dates or unverified legal IDs.' },
  { code: 'B1–B7', category: 'Package Itineraries', status: 'Reconciled + Transparent Advisory', detail: 'All 16 package names and curated circuits preserved verbatim; overnight stays reconciled with package night counts (3N/5N/6N) and Kalimpong-Gangtok-Darjeeling 4N-5D day blocks aligned with published overview.' },
  { code: 'C1–C9', category: 'Quotation & Booking Transparency', status: 'Explicitly Disclosed', detail: 'Bespoke group quotations, Terms §2 booking confirmation rules, and dedicated mountain vehicle dispatch surfaced clearly without invented corridor multipliers.' },
  { code: 'D2', category: 'Zero-Package Destinations', status: 'Linked to Multi-Stop Itineraries', detail: 'Ravangla, Mirik, Pelling & Lachung display their verified 0 direct-package count while linking to the multi-city packages that visit them and offering bespoke enquiry.' }
];
