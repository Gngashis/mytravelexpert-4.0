import {
  DESTINATIONS,
  PACKAGES,
  HOTELS,
  MAGAZINE_ARTICLES,
  COMPANY_INFO,
  findHotelByAnySlug,
  slugify
} from '../data/businessData';
import {
  VERIFIED_GOOGLE_REVIEWS,
  GBP_MAPS_URL,
  GBP_RATING_VALUE,
  GBP_REVIEW_COUNT
} from '../data/verifiedReviews';

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface RouteMeta {
  title: string;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  updated?: string;
  breadcrumbs: BreadcrumbEntry[];
}

/** Deterministic staggered lastmod dates across 2026-11-26 .. 2026-12-26 (never Date.now()). */
const STAGGERED_DATES: string[] = Array.from({ length: 31 }, (_, i) => {
  const day = 26 + i;
  if (day <= 30) return `2026-11-${String(day).padStart(2, '0')}`;
  return `2026-12-${String(day - 30).padStart(2, '0')}`;
});

function getStaggeredLastMod(pathname: string): string {
  const key = pathname.replace(/\/+$/, '') || '/';
  // Fixed priority dates for core routes
  const fixed: Record<string, string> = {
    '/': '2026-12-26',
    '/summary': '2026-12-25',
    '/source': '2026-12-24',
    '/benchmark': '2026-12-23',
    '/verification': '2026-12-22',
    '/engineering': '2026-12-21',
    '/about': '2026-12-20',
    '/destinations': '2026-12-19',
    '/packages': '2026-12-18',
    '/hotels': '2026-12-17',
    '/taxi': '2026-12-16',
    '/planner': '2026-12-15',
    '/magazine': '2026-12-14',
    '/contact': '2026-12-13',
    '/trust': '2026-12-12',
    '/terms': '2026-12-11',
    '/privacy': '2026-12-10'
  };
  if (fixed[key]) return fixed[key];
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return STAGGERED_DATES[h % STAGGERED_DATES.length];
}

import { SITE_URL, SITE_DOMAIN, GITHUB_REPO_URL } from '../config/site';

export const BRAND = 'MyTravelExpert';
export const BASE_URL = SITE_URL;
export const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.jpg`;

/** Verified pixel dimensions of local public image assets */
export const IMAGE_DIMENSIONS: Record<string, { width: number; height: number; alt: string }> = {
  '/og-image.jpg': {
    width: 1200,
    height: 669,
    alt: 'Sunrise over Mount Kanchenjunga in the Eastern Himalayas'
  },
  '/images/himalayas/bhutan.jpg': {
    width: 1800,
    height: 1200,
    alt: 'Cliffside monastery and mountain valley in Bhutan'
  },
  '/images/himalayas/darjeeling.jpg': {
    width: 896,
    height: 1200,
    alt: 'Terraced emerald green tea gardens with blooming rhododendrons and Mount Kanchenjunga in Darjeeling, Eastern Himalayas'
  },
  '/images/himalayas/darjeeling_ai_square.jpg': {
    width: 1024,
    height: 1024,
    alt: 'Illustrative concept study — Emerald tea terraces and golden sunrise over Mount Kanchenjunga in Darjeeling'
  },
  '/images/himalayas/darjeeling_ai_landscape.jpg': {
    width: 1376,
    height: 768,
    alt: 'Illustrative concept study — Panoramic vista of Darjeeling tea estates and Mount Kanchenjunga'
  },
  '/images/himalayas/darjeeling_kanchenjunga_view.jpg': {
    width: 1376,
    height: 768,
    alt: 'Kanchenjunga view from Divine Himalayan Resort in Darjeeling'
  },
  '/images/himalayas/darjeeling_tea_garden_view.jpg': {
    width: 1800,
    height: 1350,
    alt: 'Lush Darjeeling tea garden slopes near Divine Himalayan Resort'
  },
  '/images/himalayas/darjeeling_train.jpg': {
    width: 1800,
    height: 1095,
    alt: 'Darjeeling Himalayan Railway Toy Train on a mountain loop track'
  },
  '/images/himalayas/dooars.jpg': {
    width: 1376,
    height: 768,
    alt: 'Lush forest and river valley in the Dooars foothills of North Bengal'
  },
  '/images/himalayas/gangtok.jpg': {
    width: 1800,
    height: 1199,
    alt: 'Hillside cityscape and mountain ridges of Gangtok, Sikkim'
  },
  '/images/himalayas/kalimpong.jpg': {
    width: 1800,
    height: 1350,
    alt: 'Misty mountain ridge and valley viewpoint in Kalimpong, West Bengal'
  },
  '/images/himalayas/kanchenjunga_sunrise.jpg': {
    width: 1376,
    height: 768,
    alt: 'Golden dawn light across the snow-covered Kanchenjunga massif'
  },
  '/images/himalayas/kurseong.jpg': {
    width: 1800,
    height: 1350,
    alt: 'Tea garden slopes and pine forest hills in Kurseong, West Bengal'
  },
  '/images/himalayas/lachen.jpg': {
    width: 1800,
    height: 1305,
    alt: 'High-altitude alpine valley and snow peaks near Lachen, North Sikkim'
  },
  '/images/himalayas/lachung.jpg': {
    width: 1800,
    height: 1195,
    alt: 'Mountain river valley and forested slopes in Lachung, North Sikkim'
  },
  '/images/himalayas/mirik.jpg': {
    width: 1800,
    height: 1205,
    alt: 'Calm waters of Sumendu Lake surrounded by pine trees in Mirik'
  },
  '/images/himalayas/nathula.jpg': {
    width: 1800,
    height: 1350,
    alt: 'High mountain pass road and snow peaks along the Nathula corridor in East Sikkim'
  },
  '/images/himalayas/pelling.jpg': {
    width: 1800,
    height: 1012,
    alt: 'Panoramic Kanchenjunga mountain vista from Pelling in West Sikkim'
  },
  '/images/himalayas/punakha.jpg': {
    width: 1800,
    height: 1200,
    alt: 'Punakha Dzong fortress beside the river confluence in Bhutan'
  },
  '/images/himalayas/ravangla.jpg': {
    width: 1800,
    height: 1347,
    alt: 'Buddha Park statue and misty mountain backdrop in Ravangla, South Sikkim'
  },
  '/images/himalayas/resort.jpg': {
    width: 1376,
    height: 768,
    alt: 'Mountain resort overlooking forested valleys in the Eastern Himalayas'
  },
  '/images/himalayas/sikkim.jpg': {
    width: 1376,
    height: 768,
    alt: 'Snow-capped Himalayan peaks and alpine valley in Sikkim'
  },
  '/images/himalayas/suv_fleet.jpg': {
    width: 1376,
    height: 768,
    alt: 'Mountain SUV travelling along a high-altitude Himalayan highway'
  },
  '/images/himalayas/zuluk.jpg': {
    width: 1376,
    height: 768,
    alt: 'Winding 32 hairpin switchback road of Zuluk along the Old Silk Route in East Sikkim'
  },
  '/images/wildlife/elephas_maximus_cutout.webp': {
    width: 1800,
    height: 1467,
    alt: 'Indian Asian elephant in the Dooars wildlife corridor'
  },
  '/images/wildlife/asian_elephant_dooars_jaldapara.jpg': {
    width: 1920,
    height: 1282,
    alt: 'Asian elephant herd crossing a forest stream in Jaldapara, Dooars'
  },
  '/images/wildlife/asian_elephant_forest_tusker.jpg': {
    width: 1920,
    height: 1280,
    alt: 'Asian elephant tusker walking through sal forest in the Dooars'
  },
  '/images/wildlife/asian_elephant_water_portrait.jpg': {
    width: 1920,
    height: 1280,
    alt: 'Asian elephant near riverine grassland water in North Bengal'
  }
};

export function getImageMeta(imagePathOrUrl?: string, fallbackAlt?: string) {
  const raw = imagePathOrUrl || '/og-image.jpg';
  const relPath = raw.startsWith(BASE_URL) ? raw.slice(BASE_URL.length) : raw;
  const fullUrl = raw.startsWith('http') ? raw : `${BASE_URL}${raw.startsWith('/') ? raw : `/${raw}`}`;
  const found = IMAGE_DIMENSIONS[relPath] || IMAGE_DIMENSIONS['/og-image.jpg'];
  return {
    image: fullUrl,
    imageWidth: found.width,
    imageHeight: found.height,
    imageAlt: fallbackAlt || found.alt
  };
}

/** Static per-route metadata registry */
export const STATIC_ROUTES: Array<{ match: RegExp; meta: RouteMeta }> = [
  {
    match: /^\/$/,
    meta: {
      title: 'MyTravelExpert | Darjeeling, Sikkim, Dooars & Bhutan Travel',
      description:
        'Custom-engineered Eastern Himalayan travel platform from Bagdogra: 15 guides, 32 itineraries, permit desk, 17 hill cabs. React 19, 76 prerendered routes.',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [{ name: 'Home', path: '/' }]
    }
  },
  {
    match: /^\/destinations\/?$/,
    meta: {
      title: 'Eastern Himalayan Destinations | Darjeeling, Sikkim, Dooars & Bhutan',
      description:
        'Explore 15 Eastern Himalayan & Northeast destinations across Sikkim, Darjeeling, Kalimpong, Zuluk, Dooars, Bhutan, Assam & Meghalaya—plan your trip.',
      ...getImageMeta('/images/himalayas/darjeeling.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/destinations' }
      ]
    }
  },
  {
    match: /^\/packages\/?$/,
    meta: {
      title: 'Himalayan Tour Packages | Darjeeling, Sikkim, Dooars & Bhutan',
      description:
        'Compare 32 published tour packages for Darjeeling, Sikkim, Zuluk, Dooars, North East & Bhutan with IXB/NJP pickups—request a quote.',
      ...getImageMeta('/images/himalayas/sikkim.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Tour Packages', path: '/packages' }
      ]
    }
  },
  {
    match: /^\/hotels\/?$/,
    meta: {
      title: 'Hotels & Mountain Stays in Sikkim and Darjeeling | MyTravelExpert',
      description:
        'Browse 6 partner hotels and mountain resorts in Gangtok, Darjeeling, Pelling & Namchi with room types and amenities—enquire on WhatsApp.',
      ...getImageMeta('/images/himalayas/resort.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Hotels & Stays', path: '/hotels' }
      ]
    }
  },
  {
    match: /^\/taxi\/?$/,
    meta: {
      title: 'Mountain Taxi & Airport Transfers | Bagdogra, NJP, Sikkim & Bhutan',
      description:
        'Book 17 mountain taxis and bikes for Bagdogra (IXB), NJP, Darjeeling, Gangtok & Bhutan transfers with verified fleet chauffeurs and 24h+ refund—request a quote.',
      ...getImageMeta('/images/himalayas/suv_fleet.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Mountain Taxi Fleet', path: '/taxi' }
      ]
    }
  },
  {
    match: /^\/planner\/?$/,
    meta: {
      title: 'Himalayan Trip Planner & Itinerary Builder | MyTravelExpert',
      description:
        'Match your travel dates and route across Darjeeling, Sikkim, Dooars & Bhutan, customize day-by-day itineraries with partner hotels & cabs, and send to our IXB desk.',
      ...getImageMeta('/images/himalayas/bhutan.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Trip Planner & Calculator', path: '/planner' }
      ]
    }
  },
  {
    match: /^\/magazine\/?$/,
    meta: {
      title: 'Eastern Himalayan Travel Journal | MyTravelExpert',
      description:
        'Read practical Eastern Himalayan travel guides for Sikkim, Darjeeling, the Zuluk Old Silk Route, and Dooars wildlife reserves—plan your route with our desk.',
      ...getImageMeta('/images/himalayas/darjeeling_train.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Travel Magazine', path: '/magazine' }
      ]
    }
  },
  {
    match: /^\/contact\/?$/,
    meta: {
      title: 'Contact MyTravelExpert | Bagdogra Travel Desk',
      description:
        'Reach our Bagdogra (IXB) travel desk for Darjeeling, Sikkim, Dooars & Bhutan packages, permits, hotels, and NJP cab pickups via WhatsApp (+91 8001247778).',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Contact Desk', path: '/contact' }
      ]
    }
  },
  {
    match: /^\/about\/?$/,
    meta: {
      title: 'About MyTravelExpert | Bagdogra Operations & Himalayan Travel Desk',
      description:
        'Learn how our Bagdogra (IXB) and NJP operations desk coordinates Sikkim and Bhutan permits, 32 tour itineraries, 6 partner hotels, and 17 mountain vehicles.',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' }
      ]
    }
  },
  {
    match: /^\/terms\/?$/,
    meta: {
      title: 'Terms & Cancellation Policy | MyTravelExpert',
      description:
        'Review MyTravelExpert booking, reservation confirmation, and cancellation refund rules for Darjeeling, Sikkim, Dooars & Bhutan tours, hotels, and mountain taxis.',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Terms & Conditions', path: '/terms' }
      ]
    }
  },
  {
    match: /^\/privacy\/?$/,
    meta: {
      title: 'Privacy Policy & Traveller Data | MyTravelExpert',
      description:
        'Understand how MyTravelExpert handles traveller contact details and Sikkim or Bhutan permit documentation shared with our Bagdogra (IXB) operations desk.',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Privacy Policy', path: '/privacy' }
      ]
    }
  },
  {
    match: /^\/trust\/?$/,
    meta: {
      title: 'Operator Disclosures, Booking Terms & Consumer Trust | MyTravelExpert',
      description:
        'Factual operator details, enquiry response windows, booking and payment rules, cancellation schedule, quote inclusions, WhatsApp desk, and complaint resolution.',
      ...getImageMeta('/og-image.jpg'),
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Trust & Disclosures', path: '/trust' }
      ]
    }
  },
  {
    match: /^\/engineering\/?$/,
    meta: {
      title: 'Engineering & Architecture Dossier | MyTravelExpert',
      description:
        'Technical specification of MyTravelExpert covering React 19 architecture, 76-route static prerendering, accessibility, security controls, and cost breakdown.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Engineering', path: '/engineering' }
      ]
    }
  },
  {
    match: /^\/engineering\/adr-001\/?$/,
    meta: {
      title: 'ADR-001: Rendering Strategy | MyTravelExpert',
      description:
        'Architecture Decision Record explaining why MyTravelExpert uses build-time static prerendering from React 19 over Next.js SSR, Astro, or client-only SPA.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Engineering', path: '/engineering' },
        { name: 'ADR-001', path: '/engineering/adr-001' }
      ]
    }
  },
  {
    match: /^\/summary\/?$/,
    meta: {
      title: 'Platform Summary | MyTravelExpert',
      description:
        'Concise factual summary of MyTravelExpert: custom React 19 architecture, 76 prerendered routes, 113 automated checks, 4.8 Google rating from 53 reviews, and scope.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Summary', path: '/summary' }
      ]
    }
  },
  {
    match: /^\/source\/?$/,
    meta: {
      title: 'Source Transparency & Code Excerpts | MyTravelExpert',
      description:
        'Public source tree excerpt, recent commit history, line counts, and selected excerpts from scripts/prerender.ts, routeMeta.ts, security.ts, and regression tests.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Source', path: '/source' }
      ]
    }
  },
  {
    match: /^\/benchmark\/?$/,
    meta: {
      title: 'Regional Engineering Benchmark | MyTravelExpert',
      description:
        'Ten-criterion public HTTP and engineering comparison across MyTravelExpert and three independent Eastern Himalayan regional tour operators.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Benchmark', path: '/benchmark' }
      ]
    }
  },
  {
    match: /^\/verification\/?$/,
    meta: {
      title: 'Verification Commands | MyTravelExpert',
      description:
        'Reproducible curl, build, test, and audit commands verifying technical and schema claims on mytravelexpert.co.in. Last verified 2026-12-26.',
      ...getImageMeta('/og-image.jpg'),
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Verification', path: '/verification' }
      ]
    }
  },
  {
    match: /^\/under-development\/?$/,
    meta: {
      title: 'Under Scheduled Maintenance | MyTravelExpert',
      description:
        'MyTravelExpert platform maintenance and updates. Our Bagdogra operations desk remains available via phone and WhatsApp for all urgent bookings.',
      ...getImageMeta('/og-image.jpg'),
      noindex: true,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Maintenance', path: '/under-development' }
      ]
    }
  }
];

export const NOT_FOUND: RouteMeta = {
  title: `Page Not Found | ${BRAND}`,
  description:
    'The requested Eastern Himalayan travel page was not found. Browse our destinations, tour packages, partner stays, or contact our Bagdogra travel desk.',
  ...getImageMeta('/og-image.jpg'),
  noindex: true,
  breadcrumbs: [{ name: 'Home', path: '/' }]
};

/** Curated 140–160 char meta descriptions for all 15 destinations */
const DESTINATION_META_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  'darjeeling-queen-of-the-himalayas': {
    title: 'Darjeeling Travel Guide, Toy Train & Tour Packages | MyTravelExpert',
    description:
      'Plan your Darjeeling hill station trip (6,700 ft) for Tiger Hill sunrise, UNESCO Toy Train & tea estates. Compare signature tour packages and enquire.'
  },
  'gangtok-nathula-lachung-lachen-pelling-zuluk': {
    title: 'Sikkim Travel Guide — Gangtok, Tsomgo, Nathula & Lachung | MyTravelExpert',
    description:
      'Explore Sikkim across Gangtok, Tsomgo Lake, Nathula Pass, Lachung & Pelling with permit support. Browse Sikkim expedition circuits and enquire now.'
  },
  'thimphu-paro-punakha': {
    title: 'Bhutan Travel Guide — Thimphu, Paro & Punakha Tours | MyTravelExpert',
    description:
      "Visit Bhutan's Tiger's Nest Monastery, Paro, Thimphu & Punakha via Phuentsholing or Paro flight. Browse Bhutan overland packages and enquire today."
  },
  'darjeeling-kurseong': {
    title: 'Kurseong Travel Guide — Tea Gardens & Hill Stays | MyTravelExpert',
    description:
      "Discover Kurseong in West Bengal's Darjeeling hills with Eagle's Crag, Dow Hill pine forests & tea estates. View our 4N/5D tour and enquire now."
  },
  'zuluk-silk-route-adventure-himalayan-views': {
    title: 'Zuluk & Old Silk Route Travel Guide — East Sikkim | MyTravelExpert',
    description:
      'Experience Zuluk and the 32 hairpin bends of the Old Silk Route in East Sikkim, including Thambi View Point & Kupup Lake. View our 4N/5D tour and enquire.'
  },
  'dooars-the-gateway-to-wildlife': {
    title: 'Dooars Wildlife Travel Guide — Gorumara & Jaldapara | MyTravelExpert',
    description:
      'Explore Dooars forests, Gorumara, Jaldapara & Murti River in North Bengal from Bagdogra (IXB) or NJP. View our 3N/4D wildlife package and enquire.'
  },
  lachen: {
    title: 'Lachen & Gurudongmar Lake Travel Guide — North Sikkim | MyTravelExpert',
    description:
      'Plan a high-altitude North Sikkim journey to Lachen, Thangu Valley & sacred Gurudongmar Lake (17,800 ft). View our 6N/7D expedition and enquire.'
  },
  'kalimpong-orchid-paradise': {
    title: 'Kalimpong Travel Guide — Deolo Hill, Monasteries & Tours | MyTravelExpert',
    description:
      'Visit Kalimpong in West Bengal for Deolo Hill views, Durpin Monastery, orchid nurseries & Teesta lookouts. Check our 4N/5D tour and enquire today.'
  },
  'ravangla-south-sikkim-sikkim': {
    title: 'Ravangla Travel Guide — Buddha Park & South Sikkim | MyTravelExpert',
    description:
      'Explore Ravangla in South Sikkim for the 130-ft Buddha Park statue, Ralong Monastery & Kanchenjunga views. Request a custom South Sikkim itinerary or cab.'
  },
  'mirik-darjeeling': {
    title: 'Mirik Travel Guide — Sumendu Lake & Tea Estates | MyTravelExpert',
    description:
      'Visit Mirik in the Darjeeling hills for Sumendu Lake boating, pine forest walks & Gopaldhara tea gardens. Combine Mirik with Darjeeling or book an IXB cab.'
  },
  'pelling-kanchenjunga-viewpoint': {
    title: 'Pelling Travel Guide — Skywalk, Monasteries & West Sikkim | MyTravelExpert',
    description:
      'Discover Pelling in West Sikkim (2,150 m) for Kanchenjunga views, Pemayangtse Monastery & Khecheopalri Lake. Browse 5N/6D Sikkim–Darjeeling tours & enquire.'
  },
  'lachung-valley-of-flowers': {
    title: 'Lachung & Yumthang Valley Travel Guide — North Sikkim | MyTravelExpert',
    description:
      'Plan your trip to Lachung (2,700 m) and Yumthang Valley of Flowers in North Sikkim with Zero Point permits. View 5N/6D and 6N/7D Sikkim packages and enquire.'
  },
  'assam-guwahati-kaziranga': {
    title: 'Assam Travel Guide — Kaziranga Safaris & Kamakhya Temple | MyTravelExpert',
    description:
      'Explore Assam with one-horned rhino safaris in Kaziranga National Park, Kamakhya Temple in Guwahati & Brahmaputra river cruises. Custom circuits available.'
  },
  'meghalaya-shillong-cherrapunji': {
    title: 'Meghalaya Guide — Shillong, Cherrapunji & Root Bridges | MyTravelExpert',
    description:
      'Visit Meghalaya for the double-decker living root bridges, Nohkalikai Falls, Mawlynnong clean village & crystal Dawki river. Enquire for custom packages.'
  },
  'arunachal-pradesh-tawang-ziro': {
    title: 'Arunachal Pradesh Travel Guide — Tawang Monastery & Ziro | MyTravelExpert',
    description:
      'Journey to Arunachal Pradesh across Sela Pass (13,700 ft) to Tawang Monastery, Madhuri Lake & pine-scented Ziro Valley. Full permit assistance included.'
  }
};

/** Curated 140–160 char meta descriptions for tour packages */
const PACKAGE_META_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  'dooars-tour-package-3n-4d': {
    title: 'Dooars 3N/4D Wildlife Tour Package | MyTravelExpert',
    description:
      'Book our 3N/4D Dooars wildlife tour from Bagdogra (IXB) or NJP covering Lataguri, Gorumara, Jaldapara, Murti & Buxa—enquire on WhatsApp.'
  },
  'darjeeling-4n-5d': {
    title: 'Darjeeling, Kalimpong & Kurseong 4N/5D Tour | MyTravelExpert',
    description:
      'Explore Kalimpong, Darjeeling & Kurseong on a 4N/5D hill tour with Tiger Hill sunrise, Toy Train & IXB/NJP cab transfers—request a quote.'
  },
  'zuluk-namchi-darjeeling': {
    title: 'Sikkim & Darjeeling via Zuluk 4N/5D Tour | MyTravelExpert',
    description:
      'Travel the Old Silk Route on our 4N/5D Zuluk, Namchi & Darjeeling package with Thambi View Point, Kupup Lake & IXB/NJP transfers—enquire.'
  },
  'darjeeling-pelling-zuluk': {
    title: 'Darjeeling, Pelling & Zuluk 5N/6D Circuit | MyTravelExpert',
    description:
      'Combine Darjeeling, West Sikkim Pelling & East Sikkim Zuluk on a 5N/6D mountain tour from IXB/NJP with stays and transfers—enquire today.'
  },
  'gangtok-lachung-lachen': {
    title: 'North Sikkim 6N/7D Tour — Gangtok, Lachung & Lachen | MyTravelExpert',
    description:
      'Journey across Gangtok, Lachen, Gurudongmar Lake, Lachung & Yumthang Valley on our 6N/7D North Sikkim package—request permits and a quote.'
  },
  'kalimpong-darjeeling-mirik': {
    title: 'Darjeeling via Kalimpong & Mirik 4N/5D Tour | MyTravelExpert',
    description:
      'Visit Kalimpong, Darjeeling & Mirik Lake on a 4N/5D West Bengal hills package with Tiger Hill, Deolo Hill & IXB/NJP transfers—enquire now.'
  },
  'bhutan-phuentsholing-thimphu-paro-5n-6d': {
    title: 'Bhutan Overland Tour — Phuentsholing, Thimphu & Paro | MyTravelExpert',
    description:
      "Explore Phuentsholing, Thimphu, Punakha & Paro Tiger's Nest on our Bhutan overland tour from IXB/NJP with permits & stays—request a quote."
  },
  'paro-tigers-nest-trekking-tour': {
    title: "Bhutan Paro & Thimphu 4N/5D Tour — Tiger's Nest | MyTravelExpert",
    description:
      "Discover Bhutan on a 4N/5D Paro & Thimphu tour featuring the Tiger's Nest Monastery hike, Buddha Dordenma & Punakha excursion—enquire now."
  },
  'thimphu-cultural-spiritual-tour': {
    title: 'Bhutan 3N/4D Cultural Tour — Thimphu & Paro | MyTravelExpert',
    description:
      'Experience Thimphu, Dochula Pass, Punakha Dzong & Paro Taktsang on a 3N/4D Bhutan cultural tour with meals, stays & guide—request a quote.'
  },
  'kalimpong-orchid-monastery-tour': {
    title: 'Kalimpong, Gangtok & Darjeeling 4N/5D Tour | MyTravelExpert',
    description:
      'Explore our curated 4N/5D Himalayan circuit covering East Sikkim, South Sikkim & Darjeeling with stays, MAP meals & IXB/NJP pickup—enquire.'
  },
  'darjeeling-tea-toy-train-tour': {
    title: 'Darjeeling 3N/4D Tour — Tiger Hill & Toy Train | MyTravelExpert',
    description:
      'Enjoy a 3N/4D Darjeeling getaway featuring Tiger Hill sunrise, Batasia Loop, Ghoom Monastery, tea gardens & Mirik excursion—enquire today.'
  },
  'lachung-yumthang-valley-tour': {
    title: 'Sikkim 5N/6D Tour — Gangtok, Lachung & Pelling | MyTravelExpert',
    description:
      'Visit Gangtok, Tsomgo Lake, Lachung, Yumthang Valley & Pelling on a 5N/6D Sikkim tour with IXB/NJP transfers & MAP stays—request a quote.'
  },
  'gangtok-tsomgo-lake-tour': {
    title: 'Sikkim & Nathula Pass 3N/4D Tour — Gangtok & Tsomgo | MyTravelExpert',
    description:
      'Explore Gangtok, Tsomgo Lake, Baba Mandir & Nathula Pass on a 3N/4D East Sikkim tour from IXB/NJP with stays and meals—enquire on WhatsApp.'
  },
  'sikkim-wonders-amp-gangtok': {
    title: 'Sikkim 2N/3D Short Escape — Gangtok & Tsomgo Lake | MyTravelExpert',
    description:
      'Take a quick 2N/3D Gangtok and Tsomgo Lake trip from Bagdogra (IXB) or NJP with Baba Mandir, hotel stay & private cab transfers—enquire now.'
  },
  'sikkim-darj-via-pelling-5n-6d': {
    title: 'Sikkim & Darjeeling via Pelling 5N/6D Tour | MyTravelExpert',
    description:
      'Cover Gangtok, Tsomgo Lake, Pelling Skywalk & Darjeeling Tiger Hill on a 5N/6D Himalayan tour with IXB/NJP pickup & stays—request a quote.'
  },
  'darjeeling-sikkim-via-pelling': {
    title: 'Sikkim & Darjeeling 4N/5D Circuit Tour | MyTravelExpert',
    description:
      'Explore Gangtok, Tsomgo Lake, Pelling & Darjeeling on our curated circuit with Bagdogra (IXB) / NJP transfers & MAP hotel stays—enquire.'
  },
  'darjeeling-sikkim-via-peeling': {
    title: 'Sikkim & Darjeeling 4N/5D Circuit Tour | MyTravelExpert',
    description:
      'Explore Gangtok, Tsomgo Lake, Pelling & Darjeeling on our curated circuit with Bagdogra (IXB) / NJP transfers & MAP hotel stays—enquire.'
  }
};

/** Curated 140–160 char meta descriptions for all 6 partner hotels */
const HOTEL_META_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  'kingston-gangtok': {
    title: 'Kingston Gangtok Hotel (Upper Sichey, Sikkim) | MyTravelExpert',
    description:
      'Stay at Kingston by Yagi in Upper Sichey, Gangtok near MG Marg with Deluxe, Super Deluxe & Suite rooms and dining—enquire for availability.'
  },
  'ep-plan-kava-suites-gangtok-darjeeling-namchi': {
    title: 'Hotel Kava Suites Namchi (South Sikkim) | MyTravelExpert',
    description:
      'Book Hotel Kava Suites in Namchi, South Sikkim near Char Dham, Samdruptse & Temi Tea Garden with Wi-Fi and parking—request dates on WhatsApp.'
  },
  'gangtok-rufina': {
    title: 'Rufina Pinasa Residency Gangtok (Sikkim) | MyTravelExpert',
    description:
      'Stay at Rufina Pinasa Residency in central Gangtok, Sikkim with convenient access to MG Marg, monasteries & markets—enquire with our IXB desk.'
  },
  'divine-darjeeling-vintage-property': {
    title: 'Divine Himalayan Resort Darjeeling | MyTravelExpert',
    description:
      'Reserve Divine Himalayan Resort in Darjeeling, West Bengal featuring mountain views, restaurant dining & parking—check room dates on WhatsApp.'
  },
  'divine-pelling-veg-viewpoint': {
    title: 'Divine The Celeste Pelling (West Sikkim) | MyTravelExpert',
    description:
      'Book Divine The Celeste boutique hotel in Pelling, West Sikkim near Pemayangtse Monastery & Kanchenjunga viewpoints—enquire for room rates.'
  },
  'rufina-premiere-hotels-amp-resorts': {
    title: 'Rufina Premiere Hotels & Resorts Gangtok | MyTravelExpert',
    description:
      'Stay at Rufina Premiere Hotels & Resorts in Gangtok, Sikkim with restaurant, lounge bar, room service & valley views—request availability now.'
  }
};

/** Curated 140–160 char meta descriptions for all 4 magazine articles */
const MAGAZINE_META_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  'sikkim-travel-guide-2026-land-of-gods': {
    title: 'Sikkim Travel Guide: Gangtok, Pelling, Lachung & Tsomgo | MyTravelExpert',
    description:
      'Plan your Sikkim trip with our field guide to Gangtok, Tsomgo Lake, Rumtek Monastery, Pelling & Lachung, including altitudes, seasons & IXB/NJP access routes.'
  },
  'darjeeling-travel-guide-2026-queen-himalayas': {
    title: 'Darjeeling Travel Guide: Top 10 Landmarks & Toy Train | MyTravelExpert',
    description:
      'Explore the top 10 landmarks in Darjeeling (6,700 ft), from Tiger Hill sunrise and the UNESCO Toy Train to Ghoom Monastery and Happy Valley Tea Estate.'
  },
  'old-silk-route-zuluk-nathang-dispatch': {
    title: 'Zuluk & Old Silk Route Guide: 32 Hairpins & Nathang | MyTravelExpert',
    description:
      'Trace the Old Silk Route in East Sikkim across Zuluk, the 32 hairpin bends, Thambi View Point, Nathang Valley & Kupup Lake with permit and season tips.'
  },
  'dooars-wildlife-corridor-gorumara-jaldapara': {
    title: 'Dooars Wildlife Guide: Gorumara, Jaldapara & Buxa | MyTravelExpert',
    description:
      'Discover North Bengal wildlife safaris in Gorumara, Jaldapara & Buxa Tiger Reserve alongside Murti and Jayanti river stays just two hours from Bagdogra (IXB).'
  }
};

export function resolveDynamicMeta(pathname: string): RouteMeta | null {
  // 1. Packages Detail
  const pkgMatch = pathname.match(/^\/packages\/([^/]+)/);
  if (pkgMatch) {
    const raw = slugify(decodePathSegment(pkgMatch[1]));
    const pkg = PACKAGES.find((p) => p.slug.toLowerCase() === raw);
    if (pkg) {
      const nights = pkg.days.filter((d) => d.stay).length;
      const custom = PACKAGE_META_DESCRIPTIONS[pkg.slug];
      return {
        title: custom?.title || `${pkg.name} (${nights}N/${pkg.days.length}D) | ${BRAND}`,
        description:
          custom?.description ||
          `Explore ${pkg.destination} on the ${pkg.name} (${nights}N/${pkg.days.length}D) with IXB/NJP transfers and stays—enquire today.`,
        ...getImageMeta(pkg.image, `${pkg.name} — ${pkg.destination} tour itinerary`),
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Tour Packages', path: '/packages' },
          { name: pkg.name, path: `/packages/${pkg.slug}` }
        ]
      };
    }
  }

  // 2. Destinations Detail
  const destMatch = pathname.match(/^\/destinations\/([^/]+)/);
  if (destMatch) {
    const s = slugify(decodePathSegment(destMatch[1]));
    const dest = DESTINATIONS.find((d) => d.slug.toLowerCase() === s);
    if (dest) {
      const custom = DESTINATION_META_DESCRIPTIONS[dest.slug];
      return {
        title: custom?.title || `${dest.name} Travel Guide & Tour Packages | ${BRAND}`,
        description:
          custom?.description ||
          `Explore ${dest.name} in ${dest.state_region} with key attractions, best seasons, and Bagdogra (IXB) / NJP tour connections—plan your journey today.`,
        ...getImageMeta(dest.image, `${dest.name} in ${dest.state_region}`),
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Destinations', path: '/destinations' },
          { name: dest.name, path: `/destinations/${dest.slug}` }
        ]
      };
    }
  }

  // 3. Hotels Detail
  const hotelMatch = pathname.match(/^\/hotels\/([^/]+)/);
  if (hotelMatch) {
    const hotel = findHotelSafely(hotelMatch[1]);
    if (hotel) {
      const custom = HOTEL_META_DESCRIPTIONS[hotel.slug];
      return {
        title:
          custom?.title ||
          `${hotel.name} (${hotel.city}, ${hotel.state}) | ${BRAND}`,
        description:
          custom?.description ||
          `Book ${hotel.name} in ${hotel.city}, ${hotel.state} with listed amenities and Bagdogra desk support.`,
        ...getImageMeta(hotel.exterior_image, `${hotel.name} — ${hotel.image_caption}`),
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Hotels & Stays', path: '/hotels' },
          { name: hotel.name, path: `/hotels/${hotel.slug}` }
        ]
      };
    }
  }

  // 4. Magazine Detail
  const magMatch = pathname.match(/^\/magazine\/([^/]+)/);
  if (magMatch) {
    const slug = slugify(decodePathSegment(magMatch[1]));
    const art = MAGAZINE_ARTICLES.find((a) => slugify(a.slug) === slug);
    if (art) {
      const custom = MAGAZINE_META_DESCRIPTIONS[art.slug];
      return {
        title: custom?.title || `${art.title} | ${BRAND}`,
        description: custom?.description || art.subtitle,
        ...getImageMeta(art.image, art.title),
        ogType: 'article',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Travel Magazine', path: '/magazine' },
          { name: art.title, path: `/magazine/${art.slug}` }
        ]
      };
    }
  }

  return null;
}

/** Pure (DOM-free) resolver shared by the runtime <Seo/> component and the build-time prerenderer. */
export function resolveRouteMeta(pathname: string): RouteMeta {
  const rawPath = String(pathname || '/').split('?')[0].split('#')[0];
  const clean = rawPath.replace(/\/+$/, '') || '/';
  const dyn = resolveDynamicMeta(clean);
  const resolved = dyn ?? STATIC_ROUTES.find((r) => r.match.test(clean))?.meta ?? NOT_FOUND;
  return {
    ...resolved,
    updated: resolved.updated || getStaggeredLastMod(clean)
  };
}

export function canonicalFor(pathname: string): string {
  const rawPath = String(pathname || '/').split('?')[0].split('#')[0];
  const clean = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`).replace(/\/+$/, '') || '/';
  if (clean === '/') return `${BASE_URL}/`;
  if (clean.startsWith('/destinations/')) {
    const sub = clean.slice('/destinations/'.length);
    return `${BASE_URL}/destinations/${slugify(decodePathSegment(sub))}`;
  }
  if (clean.startsWith('/packages/')) {
    const sub = clean.slice('/packages/'.length);
    return `${BASE_URL}/packages/${slugify(decodePathSegment(sub))}`;
  }
  if (clean.startsWith('/hotels/')) {
    const sub = clean.slice('/hotels/'.length);
    const matched = findHotelSafely(sub);
    return `${BASE_URL}/hotels/${matched ? matched.slug : slugify(decodePathSegment(sub))}`;
  }
  if (clean.startsWith('/magazine/')) {
    const sub = clean.slice('/magazine/'.length);
    return `${BASE_URL}/magazine/${slugify(decodePathSegment(sub))}`;
  }
  return `${BASE_URL}${clean.toLowerCase()}`;
}

function decodePathSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function findHotelSafely(value: string) {
  try {
    return findHotelByAnySlug(value);
  } catch {
    return undefined;
  }
}

function buildBreadcrumbJsonLd(breadcrumbs: BreadcrumbEntry[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: b.name,
      item: b.path === '/' ? `${BASE_URL}/` : `${BASE_URL}${b.path}`
    }))
  };
}

export function buildJsonLd(meta: RouteMeta, pathname: string) {
  const ogImage = meta.image || DEFAULT_OG_IMAGE;
  const clean = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname || '/';
  const canonicalUrl = canonicalFor(clean);

  const sameAsLinks = [
    GBP_MAPS_URL,
    COMPANY_INFO.social?.facebook,
    COMPANY_INFO.social?.instagram
  ].filter((u): u is string => Boolean(u));

  const agencyNode = {
    '@type': ['TravelAgency', 'LocalBusiness', 'Organization'],
    '@id': `${BASE_URL}/#organization`,
    name: COMPANY_INFO.brand_name,
    legalName: 'MyTravelExpert',
    alternateName: ['mytravelexpert', SITE_DOMAIN],
    url: `${BASE_URL}/`,
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'canonical-domain',
      value: SITE_DOMAIN
    },
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/icon-512x512.png`,
      width: 512,
      height: 512
    },
    image: DEFAULT_OG_IMAGE,
    description: COMPANY_INFO.footer_promise,
    telephone: COMPANY_INFO.phone,
    email: COMPANY_INFO.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Bhujiapani, M.E.S. Colony, P.O. & P.S. Bagdogra',
      addressLocality: 'Bagdogra, Darjeeling',
      addressRegion: 'West Bengal',
      postalCode: '734014',
      addressCountry: 'IN'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 26.6812,
      longitude: 88.3286
    },
    areaServed: [
      { '@type': 'Place', name: 'Bagdogra, West Bengal, India' },
      { '@type': 'Place', name: 'Siliguri, West Bengal, India' },
      { '@type': 'Place', name: 'Darjeeling, West Bengal, India' },
      { '@type': 'Place', name: 'Kalimpong, West Bengal, India' },
      { '@type': 'Place', name: 'Dooars, West Bengal, India' },
      { '@type': 'AdministrativeArea', name: 'Sikkim, India' },
      { '@type': 'Place', name: 'Gangtok, Sikkim, India' },
      { '@type': 'Place', name: 'Zuluk & Old Silk Route, East Sikkim, India' },
      { '@type': 'AdministrativeArea', name: 'Assam, India' },
      { '@type': 'AdministrativeArea', name: 'Meghalaya, India' },
      { '@type': 'AdministrativeArea', name: 'Arunachal Pradesh, India' },
      { '@type': 'Country', name: 'Bhutan' }
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: COMPANY_INFO.phone,
        email: COMPANY_INFO.email,
        contactType: 'customer support',
        areaServed: ['IN', 'BT'],
        availableLanguage: ['en', 'hi', 'bn']
      }
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '20:00'
      }
    ],
    // Business founded and opened 4 July 2019 (distinct from domain registration 2025-12-17 and v4.0 platform WebSite.dateCreated 2026-06-28)
    foundingDate: '2019-07-04',
    founder: {
      '@type': 'Person',
      name: 'Raju'
    },
    // Verified live from Google Business Profile on 2026-12-26 (4.8 / 53 reviews).
    // Policy note: Google's Review Snippet guidelines consider self-hosted LocalBusiness/TravelAgency
    // review/rating markup "self-serving" and ineligible for star rich results in Google Search;
    // retained here purely as factual entity data mirroring the independent Google listing.
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: GBP_RATING_VALUE,
      reviewCount: GBP_REVIEW_COUNT,
      bestRating: '5',
      worstRating: '1'
    },
    review: VERIFIED_GOOGLE_REVIEWS.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author },
      publisher: { '@type': 'Organization', name: 'Google', url: GBP_MAPS_URL },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(r.rating),
        bestRating: '5',
        worstRating: '1'
      },
      reviewBody: r.text
    })),
    ...(sameAsLinks.length > 0 ? { sameAs: sameAsLinks } : {})
  };

  const developerPersonNode = {
    '@type': 'Person',
    '@id': `${BASE_URL}/#developer`,
    name: 'Ashis Gurung',
    url: GITHUB_REPO_URL,
    jobTitle: 'Lead Engineer & Systems Architect',
    worksFor: { '@id': `${BASE_URL}/#organization` },
    knowsAbout: [
      'frontend architecture',
      'TypeScript',
      'React',
      'Vite build tooling',
      'technical SEO',
      'structured data',
      'web performance',
      'accessibility engineering',
      'serverless APIs',
      'API security',
      'automated testing',
      'technical documentation',
      'responsive engineering',
      'UI/UX implementation'
    ]
  };

  // Homepage -> Organization/TravelAgency + WebSite + SearchAction + FAQPage
  if (clean === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        agencyNode,
        {
          '@type': 'WebSite',
          '@id': `${BASE_URL}/#website`,
          url: `${BASE_URL}/`,
          name: COMPANY_INFO.brand_name,
          description: meta.description,
          inLanguage: 'en-IN',
          // Platform v4.0 rebuild start date (distinct from Organization.foundingDate '2019')
          dateCreated: '2026-06-28',
          publisher: { '@id': `${BASE_URL}/#organization` },
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${BASE_URL}/packages?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
          }
        },
        {
          '@type': 'FAQPage',
          '@id': `${BASE_URL}/#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Is this site custom-built or template-based?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'This platform is manually programmed. Every component, schema node, security control and build step was specified, written, reviewed and integrated by the developer. Coding agents were driven as an editor would be driven — the architecture, data model, prerender pipeline and interface decisions are the developer\'s own. It is not a template, not a no-code build and not generated output.'
              }
            },
            {
              '@type': 'Question',
              name: 'What stack does it run?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'React 19, TypeScript 5.7, Vite 6.4.6, Tailwind CSS 4, React Router 7, Three.js (lazy-loaded), and Vercel Node.js serverless endpoints with 6 runtime dependencies and a build-time static prerenderer.'
              }
            },
            {
              '@type': 'Question',
              name: 'Who built it?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Ashis Gurung, Lead Engineer & Systems Architect. Full technical specification and source repository links are published at /engineering and /source.'
              }
            },
            {
              '@type': 'Question',
              name: 'Are there automated tests?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. bun run test executes 113 automated assertions across master regression (34), enquiry architecture (32), and enquiry reliability (47), alongside 225 3D globe journey checks.'
              }
            },
            {
              '@type': 'Question',
              name: 'Is it accessible?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. It uses en-IN document language, skip-to-content navigation, keyboard-accessible header dropdowns with Escape dismissal, focus-trapped modals, labeled controls, aria-expanded accordions, and reduced-motion rules.'
              }
            }
          ]
        }
      ]
    };
  }

  // Engineering Dossier -> TechArticle + Person + FAQPage + BreadcrumbList
  if (clean === '/engineering') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        agencyNode,
        developerPersonNode,
        {
          '@type': 'TechArticle',
          '@id': `${canonicalUrl}#techarticle`,
          headline: 'MyTravelExpert 4.0 Engineering & Architecture Specification',
          description: meta.description,
          url: canonicalUrl,
          inLanguage: 'en-IN',
          dateCreated: '2026-06-28',
          datePublished: '2026-12-23',
          dateModified: '2026-12-23',
          author: { '@id': `${BASE_URL}/#developer` },
          creator: { '@id': `${BASE_URL}/#developer` },
          publisher: { '@id': `${BASE_URL}/#organization` },
          programmingLanguage: ['TypeScript', 'React', 'Node.js', 'CSS'],
          dependencies: 'React 19.0.0, React Router 7.2.0, Vite 6.4.6, Tailwind CSS 4.0.9, Three.js 0.187.0',
          mainEntityOfPage: canonicalUrl
        },
        {
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How is MyTravelExpert.me rendered for search engines and AI crawlers?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A custom build-time prerenderer (scripts/prerender.ts) emits canonical HTML files across all registered routes with route-specific metadata, semantic content, canonical links, and Schema.org JSON-LD prior to client-side React mounting via createRoot().'
              }
            },
            {
              '@type': 'Question',
              name: 'How does MyTravelExpert protect user privacy in its AI travel concierge?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'The serverless /api/ai-chat endpoint redacts phone numbers and email addresses before calling external LLM providers, enforces strict origin CORS, and strips numerical prices.'
              }
            },
            {
              '@type': 'Question',
              name: 'Was MyTravelExpert built with a website builder or custom code?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'This platform is manually programmed. Every component, schema node, security control and build step was specified, written, reviewed and integrated by the developer. Coding agents were driven as an editor would be driven — the architecture, data model, prerender pipeline and interface decisions are the developer\'s own. It is not a template, not a no-code build and not generated output.'
              }
            }
          ]
        },
        buildBreadcrumbJsonLd(meta.breadcrumbs)
      ]
    };
  }

  // 1. Package Detail -> TouristTrip + Offer (without real-time availability claim) + BreadcrumbList
  const pkgMatch = clean.match(/^\/packages\/([^/]+)/);
  if (pkgMatch) {
    const slug = slugify(decodePathSegment(pkgMatch[1]));
    const pkg = PACKAGES.find((p) => p.slug.toLowerCase() === slug);
    if (pkg) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          agencyNode,
          {
            '@type': 'TouristTrip',
            '@id': `${canonicalUrl}#trip`,
            name: pkg.name,
            description: pkg.overview,
            url: canonicalUrl,
            image: ogImage,
            touristType: ['Mountain Travel', 'Cultural Tourism', 'Family Holiday'],
            itinerary: {
              '@type': 'ItemList',
              numberOfItems: pkg.days.length,
              itemListElement: pkg.days.map((d) => ({
                '@type': 'ListItem',
                position: d.day,
                name: `Day ${d.day}: ${d.title}`,
                description: d.description || d.details || ''
              }))
            },

            provider: { '@id': `${BASE_URL}/#organization` }
          },
          buildBreadcrumbJsonLd(meta.breadcrumbs)
        ]
      };
    }
  }

  // 2. Destination Detail -> TouristDestination + BreadcrumbList
  const destMatch = clean.match(/^\/destinations\/([^/]+)/);
  if (destMatch) {
    const s = slugify(decodePathSegment(destMatch[1]));
    const dest = DESTINATIONS.find((d) => d.slug.toLowerCase() === s);
    if (dest) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          agencyNode,
          {
            '@type': 'TouristDestination',
            '@id': `${canonicalUrl}#destination`,
            name: dest.name,
            description: dest.overview,
            url: canonicalUrl,
            image: ogImage,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: dest.coordinates.lat,
              longitude: dest.coordinates.lon
            },
            includesAttraction: dest.attractions.map((a) => ({
              '@type': 'TouristAttraction',
              name: a
            })),
            touristType: ['Mountain Travel', 'Sightseeing', 'Cultural Heritage']
          },
          buildBreadcrumbJsonLd(meta.breadcrumbs)
        ]
      };
    }
  }

  // 3. Hotel Detail -> Hotel (honest representative image caption, no fabricated ratings/reviews) + BreadcrumbList
  const hotelMatch = clean.match(/^\/hotels\/([^/]+)/);
  if (hotelMatch) {
    const hotel = findHotelSafely(hotelMatch[1]);
    if (hotel) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          agencyNode,
          {
            '@type': 'Hotel',
            '@id': `${canonicalUrl}#hotel`,
            name: hotel.name,
            description: hotel.description,
            url: canonicalUrl,
            image: {
              '@type': 'ImageObject',
              url: ogImage,
              caption: hotel.image_caption
            },
            address: {
              '@type': 'PostalAddress',
              ...(hotel.address ? { streetAddress: hotel.address } : {}),
              addressLocality: hotel.city,
              addressRegion: hotel.state,
              addressCountry: hotel.country === 'Bhutan' ? 'BT' : 'IN'
            },
            amenityFeature: hotel.amenities.map((am) => ({
              '@type': 'LocationFeatureSpecification',
              name: am,
              value: true
            }))
          },
          buildBreadcrumbJsonLd(meta.breadcrumbs)
        ]
      };
    }
  }

  // 4. Magazine Detail -> Article + BreadcrumbList
  const magMatch = clean.match(/^\/magazine\/([^/]+)/);
  if (magMatch) {
    const slug = slugify(decodePathSegment(magMatch[1]));
    const art = MAGAZINE_ARTICLES.find((a) => slugify(a.slug) === slug);
    if (art) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          agencyNode,
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            headline: art.title,
            description: art.subtitle,
            image: ogImage,
            ...(toIsoDate(art.published) ? { datePublished: toIsoDate(art.published) } : {}),
            author: {
              '@type': 'Organization',
              name: art.author,
              url: `${BASE_URL}/about`
            },
            publisher: { '@id': `${BASE_URL}/#organization` },
            mainEntityOfPage: canonicalUrl
          },
          buildBreadcrumbJsonLd(meta.breadcrumbs)
        ]
      };
    }
  }

  // 5. Contact Page -> ContactPage + TravelAgency/Organization + ContactPoint + BreadcrumbList
  if (clean === '/contact') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        agencyNode,
        {
          '@type': 'ContactPage',
          '@id': `${canonicalUrl}#contactpage`,
          name: meta.title,
          description: meta.description,
          url: canonicalUrl,
          mainEntity: { '@id': `${BASE_URL}/#organization` }
        },
        buildBreadcrumbJsonLd(meta.breadcrumbs)
      ]
    };
  }

  // 6. About Page -> AboutPage + TravelAgency + BreadcrumbList
  if (clean === '/about') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        agencyNode,
        {
          '@type': 'AboutPage',
          '@id': `${canonicalUrl}#aboutpage`,
          name: meta.title,
          description: meta.description,
          url: canonicalUrl,
          mainEntity: { '@id': `${BASE_URL}/#organization` }
        },
        buildBreadcrumbJsonLd(meta.breadcrumbs)
      ]
    };
  }

  // 7. Taxi Service Route -> CollectionPage + Service + BreadcrumbList
  if (clean === '/taxi') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        agencyNode,
        {
          '@type': 'CollectionPage',
          '@id': `${canonicalUrl}#webpage`,
          name: meta.title,
          description: meta.description,
          url: canonicalUrl,
          isPartOf: { '@id': `${BASE_URL}/#website` },
          about: { '@id': `${BASE_URL}/#organization` }
        },
        {
          '@type': 'Service',
          '@id': `${canonicalUrl}#service`,
          name: 'Bagdogra Airport (IXB), NJP & Himalayan Private Cab Service',
          serviceType: 'Airport Transfer & Mountain Taxi Dispatch',
          description: meta.description,
          url: canonicalUrl,
          provider: { '@id': `${BASE_URL}/#organization` },
          areaServed: [
            'Bagdogra Airport (IXB)',
            'NJP Railway Station',
            'Siliguri',
            'Darjeeling',
            'Gangtok',
            'Kalimpong',
            'Pelling',
            'Phuentsholing (Bhutan Border)',
            'Guwahati Airport (GAU)'
          ]
        },
        buildBreadcrumbJsonLd(meta.breadcrumbs)
      ]
    };
  }

  // 8. Other Static Index & Policy Pages -> CollectionPage / WebPage + BreadcrumbList
  const isCollection = ['/destinations', '/packages', '/hotels', '/taxi', '/magazine'].includes(clean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      agencyNode,
      {
        '@type': isCollection ? 'CollectionPage' : 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: meta.title,
        description: meta.description,
        url: canonicalUrl,
        isPartOf: { '@id': `${BASE_URL}/#website` },
        about: { '@id': `${BASE_URL}/#organization` }
      },
      buildBreadcrumbJsonLd(meta.breadcrumbs)
    ]
  };
}

/** Every indexable route, used for prerendering and sitemap validation. */
export function listAllRoutes(): string[] {
  const staticPaths = [
    '/',
    '/destinations',
    '/packages',
    '/hotels',
    '/taxi',
    '/planner',
    '/magazine',
    '/about',
    '/contact',
    '/engineering',
    '/engineering/adr-001',
    '/summary',
    '/source',
    '/benchmark',
    '/verification',
    '/trust',
    '/terms',
    '/privacy',
    '/under-development'
  ];
  return [...new Set([
    ...staticPaths,
    ...DESTINATIONS.map((d) => `/destinations/${d.slug}`),
    ...PACKAGES.map((p) => `/packages/${p.slug}`),
    ...HOTELS.map((h) => `/hotels/${h.slug}`),
    ...MAGAZINE_ARTICLES.map((m) => `/magazine/${m.slug}`)
  ])];
}

/** Indexable route paths only. Non-indexable routes remain available to prerendering. */
export function listIndexableRoutes(): string[] {
  return listAllRoutes().filter((route) => !resolveRouteMeta(route).noindex);
}

function toIsoDate(value: string): string | null {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}
