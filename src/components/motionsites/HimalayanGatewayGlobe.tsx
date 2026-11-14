import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe as GlobeIcon,
  Compass,
  Plane,
  Train,
  Mountain,
  ArrowUpRight,
  Pause,
  Play,
  Sparkles,
  MapPin
} from 'lucide-react';
import { DESTINATIONS, PACKAGES, formatINR } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

/**
 * Interactive 3D Globe Component (MIT License COBE physics adaptation)
 * Uses a self-contained high-DPI HTML5 3D spherical projection canvas with Fibonacci-lattice continental land dots,
 * Himalayan altitude beacons, and feeder arcs converging on Bagdogra (IXB), Sikkim, Darjeeling, Dooars & Bhutan.
 */

interface GlobeHub {
  id: string;
  name: string;
  region: 'Gateway' | 'Sikkim' | 'Darjeeling & Bengal' | 'Bhutan';
  lat: number;
  lon: number;
  altitude: string;
  transferFromIXB: string;
  color: string;
  slug: string;
  packageSlug: string;
  summary: string;
  highlights: string[];
}

const HIMALAYAN_GLOBE_HUBS: GlobeHub[] = [
  {
    id: 'ixb',
    name: 'Bagdogra Airport (IXB) & NJP',
    region: 'Gateway',
    lat: 26.6812,
    lon: 88.3286,
    altitude: '126 m · Primary Air & Rail Hub',
    transferFromIXB: '0 hrs · MyTravelExpert Ground HQ (PIN 734014)',
    color: '#F5B82E',
    slug: 'darjeeling-queen-of-the-himalayas',
    packageSlug: 'darjeeling-4n-5d',
    summary:
      'Primary arrival gateway for all Sikkim, Darjeeling, Dooars, and overland Bhutan expeditions. Direct flight connections from Delhi, Kolkata, Mumbai, Bengaluru & Guwahati.',
    highlights: ['M.E.S. Colony Ground Dispatch Desk', '12 India Fleet Cabs Stationed', 'Instant Permit & Transfer Reception']
  },
  {
    id: 'gangtok',
    name: 'Gangtok, Tsomgo & Nathula Pass',
    region: 'Sikkim',
    lat: 27.3389,
    lon: 88.6065,
    altitude: '1,650 m – 4,310 m (14,140 ft)',
    transferFromIXB: '124 km · ~4.5 hrs via NH10 Teesta Corridor',
    color: '#00C4B4',
    slug: 'gangtok-nathula-lachung-lachen-pelling-zuluk',
    packageSlug: 'gangtok-tsomgo-lake-tour',
    summary:
      'Capital of India’s first 100% organic state and permit gateway to sacred glacial Tsomgo Lake (12,400 ft), Baba Mandir, and the Indo-China border pass at Nathula.',
    highlights: ['MG Marg Pedestrian Promenade', 'Rumtek Dharma Chakra Monastery', 'Tsomgo Glacial Lake & Nathula']
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling, Kurseong & Mirik',
    region: 'Darjeeling & Bengal',
    lat: 27.041,
    lon: 88.2663,
    altitude: '2,042 m (6,700 ft) · Tiger Hill 2,590 m',
    transferFromIXB: '68 km · ~3 hrs via Rohini & Kurseong Tea Estates',
    color: '#FF704F',
    slug: 'darjeeling-queen-of-the-himalayas',
    packageSlug: 'darjeeling-tea-toy-train-tour',
    summary:
      'Queen of the Himalayas—famed for golden Kanchenjunga sunrises from Tiger Hill, the UNESCO Toy Train spiral at Batasia Loop, and century-old heritage tea gardens.',
    highlights: ['Tiger Hill Kanchenjunga Sunrise', 'UNESCO Toy Train & Ghoom Monastery', 'Happy Valley & Makaibari Tea Estates']
  },
  {
    id: 'lachung-lachen',
    name: 'Lachung, Lachen & Gurudongmar',
    region: 'Sikkim',
    lat: 27.7167,
    lon: 88.55,
    altitude: '2,700 m – 5,430 m (17,800 ft)',
    transferFromIXB: 'North Sikkim High-Altitude Expedition Circuit',
    color: '#00C4B4',
    slug: 'lachen',
    packageSlug: 'gangtok-lachung-lachen',
    summary:
      'High-alpine North Sikkim sanctuary leading to Yumthang Valley of Flowers (11,800 ft), Zero Point (15,300 ft), and sacred Gurudongmar Lake at 17,800 ft.',
    highlights: ['Gurudongmar Lake (17,800 ft)', 'Yumthang Rhododendron Sanctuary', 'Zero Point Snow Frontier']
  },
  {
    id: 'pelling-ravangla',
    name: 'Pelling, Ravangla & South/West Sikkim',
    region: 'Sikkim',
    lat: 27.3198,
    lon: 88.24,
    altitude: '2,150 m (7,050 ft)',
    transferFromIXB: '135 km · ~5 hrs via Rangeet River Valley',
    color: '#00C4B4',
    slug: 'pelling-kanchenjunga-viewpoint',
    packageSlug: 'sikkim-darj-via-pelling-5n-6d',
    summary:
      'Closest panoramic balcony to the Kanchenjunga massif, pairing Pemayangtse Monastery (est. 1705), Pelling Glass Skywalk, Khecheopalri Lake, and Ravangla Buddha Park.',
    highlights: ['Chenrezig Glass Skywalk', 'Pemayangtse & Rabdentse Ruins', '130-ft Buddha Park Ravangla']
  },
  {
    id: 'bhutan',
    name: 'Thimphu, Paro & Phuentsholing (Bhutan)',
    region: 'Bhutan',
    lat: 27.4728,
    lon: 89.6393,
    altitude: '2,200 m – 3,120 m (Taktsang Cliff)',
    transferFromIXB: '165 km to Phuentsholing Gate OR Direct Flight to Paro',
    color: '#F5B82E',
    slug: 'thimphu-paro-punakha',
    packageSlug: 'bhutan-phuentsholing-thimphu-paro-5n-6d',
    summary:
      'The Last Himalayan Kingdom—enter overland via Phuentsholing or fly into Paro to hike to cliffside Tiger’s Nest Monastery (Taktsang), Dochula Pass, and Thimphu.',
    highlights: ['Tiger’s Nest (Paro Taktsang 3,120 m)', 'Buddha Dordenma & Tashichho Dzong', '5 Thimphu-Stationed Fleet Vehicles']
  },
  {
    id: 'zuluk-kalimpong',
    name: 'Zuluk Silk Route & Kalimpong',
    region: 'Sikkim',
    lat: 27.2519,
    lon: 88.7764,
    altitude: '1,250 m (Kalimpong) – 4,115 m (Kupup)',
    transferFromIXB: '75 km to Kalimpong · 145 km to Zuluk Loops',
    color: '#FF704F',
    slug: 'zuluk-silk-route-adventure-himalayan-views',
    packageSlug: 'zuluk-namchi-darjeeling',
    summary:
      'Climb the 32 dramatic hairpin switchbacks of the historic Old Silk Route from Zuluk to Thambi View Point, Nathang Valley, and Elephant-shaped Kupup Lake.',
    highlights: ['32 Hairpin Switchbacks of Zuluk', 'Thambi View Point Sunrise', 'Deolo Hill & Orchid Nurseries']
  },
  {
    id: 'dooars',
    name: 'Dooars Wildlife (Gorumara & Jaldapara)',
    region: 'Darjeeling & Bengal',
    lat: 26.716,
    lon: 88.769,
    altitude: '90 m – 600 m Sub-Himalayan Foothills',
    transferFromIXB: '75 km · ~2 hrs via Sevoke & Teesta Barrage',
    color: '#087F5B',
    slug: 'dooars-the-gateway-to-wildlife',
    packageSlug: 'dooars-tour-package-3n-4d',
    summary:
      'Emerald sal forests, riverine grasslands, and sprawling tea estates along the Bhutan border—home to the Indian One-Horned Rhinoceros and Asian Elephant.',
    highlights: ['Jaldapara & Gorumara Safaris', 'Murti & Jayanti River Stays', 'Chilapata & Buxa Tiger Reserve']
  }
];

const FEEDER_CITIES = [
  { name: 'New Delhi (DEL)', lat: 28.5562, lon: 77.1, flightTime: '2h 05m Direct to IXB' },
  { name: 'Kolkata (CCU)', lat: 22.652, lon: 88.4463, flightTime: '1h 05m Flight / Overnight NJP Train' },
  { name: 'Mumbai (BOM)', lat: 19.0896, lon: 72.8656, flightTime: '2h 55m Direct to IXB' },
  { name: 'Bengaluru (BLR)', lat: 13.1986, lon: 77.7066, flightTime: '2h 45m Direct to IXB' },
  { name: 'Guwahati (GAU)', lat: 26.1061, lon: 91.5859, flightTime: '50m Flight / Express Rail' },
  { name: 'Kathmandu (KTM)', lat: 27.6966, lon: 85.3591, flightTime: 'Himalayan Neighbour' }
];

// Generate deterministic continental land points centered on South/Central/East Asia + global lattice
function generateGlobeDots() {
  const dots: { lat: number; lon: number; isHimalayaBelt: boolean; isAsia: boolean }[] = [];
  const N = 1650;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < N; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
    const lat = 90 - (phi * 180) / Math.PI;
    const lon = (((theta * 180) / Math.PI + 180) % 360) - 180;

    // Approximate continental land masks so the globe has recognizable geography
    const inIndiaSubcontinent = lat >= 8 && lat <= 35 && lon >= 68 && lon <= 97 && Math.abs(lon - 78) <= (36 - lat) * 0.85;
    const inTibetChina = lat >= 22 && lat <= 50 && lon >= 75 && lon <= 122;
    const inSEAsia = lat >= -8 && lat <= 24 && lon >= 92 && lon <= 109;
    const inMiddleEastCentralAsia = lat >= 14 && lat <= 55 && lon >= 35 && lon <= 75;
    const inEurope = lat >= 36 && lat <= 68 && lon >= -9 && lon <= 40;
    const inAfrica = lat >= -34 && lat <= 35 && lon >= -16 && lon <= 50;
    const inAustralia = lat >= -38 && lat <= -12 && lon >= 114 && lon <= 152;
    const inAmericas =
      (lat >= 15 && lat <= 65 && lon >= -125 && lon <= -65) ||
      (lat >= -52 && lat <= 12 && lon >= -80 && lon <= -35);

    const isLand =
      inIndiaSubcontinent ||
      inTibetChina ||
      inSEAsia ||
      inMiddleEastCentralAsia ||
      inEurope ||
      inAfrica ||
      inAustralia ||
      inAmericas;

    if (isLand || i % 7 === 0) {
      const isHimalayaBelt = lat >= 25.5 && lat <= 29.5 && lon >= 85 && lon <= 92.5;
      const isAsia = inIndiaSubcontinent || inTibetChina || inSEAsia;
      dots.push({ lat, lon, isHimalayaBelt, isAsia: isLand && isAsia });
    }
  }

  // Add dense cluster of topographic dots specifically across the Eastern Himalayan arc (Nepal-Sikkim-Darjeeling-Bhutan)
  for (let lat = 26.2; lat <= 28.4; lat += 0.35) {
    for (let lon = 87.5; lon <= 91.2; lon += 0.35) {
      dots.push({ lat, lon, isHimalayaBelt: true, isAsia: true });
    }
  }

  return dots;
}

const GLOBE_DOTS = generateGlobeDots();

function latLonToXYZ(lat: number, lon: number, radius: number) {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  return {
    x: radius * Math.cos(latRad) * Math.sin(lonRad),
    y: radius * Math.sin(latRad),
    z: radius * Math.cos(latRad) * Math.cos(lonRad)
  };
}

function rotateAndProject(
  lat: number,
  lon: number,
  rotLonRad: number,
  rotLatRad: number,
  radius: number,
  cx: number,
  cy: number
) {
  const p = latLonToXYZ(lat, lon, radius);
  // Rotate around Y axis by -rotLonRad
  const cosY = Math.cos(-rotLonRad);
  const sinY = Math.sin(-rotLonRad);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;
  const y1 = p.y;

  // Rotate around X axis by rotLatRad
  const cosX = Math.cos(rotLatRad);
  const sinX = Math.sin(rotLatRad);
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;
  const x2 = x1;

  return {
    screenX: cx + x2,
    screenY: cy - y2,
    z: z2,
    visible: z2 > 0
  };
}

export const HimalayanGatewayGlobe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string>('gangtok');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [zoomScale, setZoomScale] = useState<number>(1.32); // Focused on South Asia & Eastern Himalayas by default

  // Magic UI COBE pointer drag & spring physics state
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotLonRef = useRef<number>((88.5 * Math.PI) / 180); // Centered on 88.5°E (Sikkim / Darjeeling / Bhutan)
  const rotLatRef = useRef<number>((24.5 * Math.PI) / 180); // Centered on 24.5°N
  const targetLonRef = useRef<number>((88.5 * Math.PI) / 180);
  const targetLatRef = useRef<number>((24.5 * Math.PI) / 180);
  const pulsePhaseRef = useRef<number>(0);

  const selectedHub = HIMALAYAN_GLOBE_HUBS.find((h) => h.id === selectedHubId) || HIMALAYAN_GLOBE_HUBS[0];
  const matchedPackage = PACKAGES.find((p) => p.slug === selectedHub.packageSlug) || PACKAGES[0];
  const matchedDest = DESTINATIONS.find((d) => d.slug === selectedHub.slug) || DESTINATIONS[0];

  // Respect prefers-reduced-motion on initial mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIsRotating(false);
    }
  }, []);

  const focusOnHub = (hub: GlobeHub) => {
    setSelectedHubId(hub.id);
    targetLonRef.current = (hub.lon * Math.PI) / 180;
    targetLatRef.current = (hub.lat * Math.PI) / 180;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId: number = 0;
    let isVisible = true;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const visible = entry ? entry.isIntersecting : true;
          if (visible && !isVisible) {
            isVisible = true;
            if (!rafId) {
              rafId = requestAnimationFrame(renderGlobe);
            }
          } else {
            isVisible = visible;
          }
        },
        { rootMargin: '100px' }
      );
      observer.observe(canvas);
    }

    const renderGlobe = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 520;
      const height = canvas.clientHeight || 520;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Gentle orbital oscillation around the Eastern Himalayan meridian when auto-rotating
      pulsePhaseRef.current += 0.025;
      if (isRotating && pointerInteracting.current === null) {
        const sway = Math.sin(pulsePhaseRef.current * 0.35) * 0.22;
        rotLonRef.current += (targetLonRef.current + sway - rotLonRef.current) * 0.05;
        rotLatRef.current += (targetLatRef.current - rotLatRef.current) * 0.05;
      } else {
        rotLonRef.current += (targetLonRef.current - rotLonRef.current) * 0.09;
        rotLatRef.current += (targetLatRef.current - rotLatRef.current) * 0.09;
      }

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.37 * zoomScale;

      // 1. Outer atmospheric halo glow
      const haloGrad = ctx.createRadialGradient(cx, cy, baseRadius * 0.72, cx, cy, baseRadius * 1.24);
      haloGrad.addColorStop(0, 'rgba(0, 169, 157, 0.28)');
      haloGrad.addColorStop(0.6, 'rgba(8, 127, 91, 0.14)');
      haloGrad.addColorStop(1, 'rgba(11, 38, 33, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // 2. Globe ocean sphere body
      const sphereGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.3,
        cy - baseRadius * 0.3,
        baseRadius * 0.1,
        cx,
        cy,
        baseRadius
      );
      sphereGrad.addColorStop(0, '#174E43');
      sphereGrad.addColorStop(0.55, '#0E332C');
      sphereGrad.addColorStop(1, '#071B17');
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.fill();

      // Rim highlight
      ctx.strokeStyle = 'rgba(0, 196, 180, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Latitude & Longitude graticule lines
      ctx.strokeStyle = 'rgba(255, 253, 247, 0.07)';
      ctx.lineWidth = 0.8;
      for (let lat = -60; lat <= 60; lat += 20) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const pt = rotateAndProject(lat, lon, rotLonRef.current, rotLatRef.current, baseRadius, cx, cy);
          if (pt.visible) {
            if (!started) {
              ctx.moveTo(pt.screenX, pt.screenY);
              started = true;
            } else {
              ctx.lineTo(pt.screenX, pt.screenY);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 20) {
        ctx.beginPath();
        let started = false;
        for (let lat = -80; lat <= 80; lat += 6) {
          const pt = rotateAndProject(lat, lon, rotLonRef.current, rotLatRef.current, baseRadius, cx, cy);
          if (pt.visible) {
            if (!started) {
              ctx.moveTo(pt.screenX, pt.screenY);
              started = true;
            } else {
              ctx.lineTo(pt.screenX, pt.screenY);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 4. Fibonacci Continental Dot Matrix (COBE style)
      for (let i = 0; i < GLOBE_DOTS.length; i++) {
        const d = GLOBE_DOTS[i];
        const pt = rotateAndProject(d.lat, d.lon, rotLonRef.current, rotLatRef.current, baseRadius, cx, cy);
        if (!pt.visible) continue;
        const depthAlpha = Math.min(1, Math.max(0.15, pt.z / baseRadius));
        if (d.isHimalayaBelt) {
          ctx.fillStyle = `rgba(245, 184, 46, ${depthAlpha * 0.92})`;
          ctx.beginPath();
          ctx.arc(pt.screenX, pt.screenY, 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.isAsia) {
          ctx.fillStyle = `rgba(0, 196, 180, ${depthAlpha * 0.72})`;
          ctx.beginPath();
          ctx.arc(pt.screenX, pt.screenY, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 253, 247, ${depthAlpha * 0.28})`;
          ctx.beginPath();
          ctx.arc(pt.screenX, pt.screenY, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Great-circle Feeder Arcs from Delhi, Kolkata, Mumbai, Bengaluru, Guwahati & Kathmandu into Bagdogra (IXB)
      const ixbHub = HIMALAYAN_GLOBE_HUBS[0];
      const ixbPt = rotateAndProject(
        ixbHub.lat,
        ixbHub.lon,
        rotLonRef.current,
        rotLatRef.current,
        baseRadius,
        cx,
        cy
      );

      FEEDER_CITIES.forEach((feeder, idx) => {
        const fPt = rotateAndProject(
          feeder.lat,
          feeder.lon,
          rotLonRef.current,
          rotLatRef.current,
          baseRadius,
          cx,
          cy
        );
        if (fPt.visible && ixbPt.visible) {
          const midX = (fPt.screenX + ixbPt.screenX) / 2;
          const midY = (fPt.screenY + ixbPt.screenY) / 2 - 28;
          ctx.strokeStyle = 'rgba(245, 184, 46, 0.42)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(fPt.screenX, fPt.screenY);
          ctx.quadraticCurveTo(midX, midY, ixbPt.screenX, ixbPt.screenY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Animated flight packet along the quadratic curve
          const t = (pulsePhaseRef.current * 0.4 + idx * 0.19) % 1;
          const px = (1 - t) * (1 - t) * fPt.screenX + 2 * (1 - t) * t * midX + t * t * ixbPt.screenX;
          const py = (1 - t) * (1 - t) * fPt.screenY + 2 * (1 - t) * t * midY + t * t * ixbPt.screenY;
          ctx.fillStyle = '#F5B82E';
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Feeder city dot & label
          ctx.fillStyle = 'rgba(255, 253, 247, 0.8)';
          ctx.beginPath();
          ctx.arc(fPt.screenX, fPt.screenY, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(255, 253, 247, 0.72)';
          ctx.fillText(feeder.name.split(' (')[0], fPt.screenX + 6, fPt.screenY + 3);
        }
      });

      // 6. Himalayan Hub Beacons & Active Target Reticle
      HIMALAYAN_GLOBE_HUBS.forEach((hub) => {
        const pt = rotateAndProject(
          hub.lat,
          hub.lon,
          rotLonRef.current,
          rotLatRef.current,
          baseRadius,
          cx,
          cy
        );
        if (!pt.visible) return;
        const isSelected = hub.id === selectedHubId;

        if (isSelected) {
          const pulseRadius = 10 + Math.sin(pulsePhaseRef.current * 2.2) * 4;
          ctx.strokeStyle = '#FF704F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.screenX, pt.screenY, pulseRadius, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isSelected ? '#FF704F' : hub.color;
        ctx.beginPath();
        ctx.arc(pt.screenX, pt.screenY, isSelected ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFDF7';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (isSelected || hub.id === 'ixb' || hub.id === 'bhutan') {
          ctx.font = isSelected ? '700 11px "JetBrains Mono", monospace' : '600 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = isSelected ? '#FFFDF7' : '#F5B82E';
          ctx.fillText(hub.name.split(',')[0].split(' (')[0], pt.screenX + 8, pt.screenY - 5);
        }
      });

      ctx.restore();
      rafId = requestAnimationFrame(renderGlobe);
    };

    rafId = requestAnimationFrame(renderGlobe);
    return () => {
      cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [selectedHubId, isRotating, zoomScale]);

  return (
    <section
      id="himalayan-globe"
      className="py-16 sm:py-24 bg-gradient-to-br from-[#071F1B] via-[#11332C] to-[#153D35] text-[#FFFDF7] border-b border-[#00A99D]/25 relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#FFFDF7]/15">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00A99D]/25 border border-[#00C4B4]/40 text-[#00C4B4] font-mono-tech text-[11px] uppercase tracking-[0.2em] mb-3">
              <GlobeIcon className="w-3.5 h-3.5" /> Interactive 3D Himalayan Gateway Globe · COBE Physics Engine
            </div>
            <h2 className="font-serif-display text-4xl sm:text-6xl text-[#FFFDF7] leading-[0.95] tracking-tight">
              Where the World Meets the <span className="italic text-[#F5B82E]">Eastern Himalayas.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#FFFDF7]/80 mt-2.5 max-w-2xl font-light">
              Drag the interactive 3D globe or select a corridor below to trace feeder flights into{' '}
              <strong className="text-[#F5B82E] font-medium">Bagdogra Airport (IXB)</strong>,{' '}
              <strong className="text-[#00C4B4] font-medium">NJP Railway Station</strong>, and{' '}
              <strong className="text-[#FF704F] font-medium">Paro International Airport (PBH)</strong> across Sikkim, Darjeeling, Dooars, and Bhutan.
            </p>
          </div>

          {/* Globe Interactive Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setZoomScale((z) => (z > 1.2 ? 1.0 : 1.38))}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#FFFDF7]/10 hover:bg-[#00A99D] text-[#FFFDF7] border border-[#00A99D]/40 font-mono-tech text-xs uppercase tracking-wider transition cursor-pointer"
            >
              {zoomScale > 1.2 ? 'Global View (1.0x)' : 'Zoom Himalayas (1.4x)'}
            </button>
            <button
              type="button"
              onClick={() => setIsRotating((r) => !r)}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#FFFDF7]/10 hover:bg-[#00A99D] text-[#FFFDF7] border border-[#00A99D]/40 font-mono-tech text-xs uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 text-[#F5B82E]" /> : <Play className="w-3.5 h-3.5 text-[#00C4B4]" />}
              <span>{isRotating ? 'Pause Orbit' : 'Resume Orbit'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Hub Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
          {HIMALAYAN_GLOBE_HUBS.map((hub) => {
            const active = hub.id === selectedHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => focusOnHub(hub)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#FF704F] text-[#FFFDF7] font-bold shadow-lg scale-102'
                    : 'bg-[#FFFDF7]/10 text-[#FFFDF7]/85 border border-[#00A99D]/30 hover:bg-[#00A99D]/30'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? '#FFFDF7' : hub.color }}
                />
                <span>{hub.name.split(',')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Main 12-Column Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mt-2">
          {/* Left 7 Columns: Interactive 3D Globe Canvas */}
          <div className="lg:col-span-7 relative flex flex-col items-center">
            <div className="relative w-full max-w-[560px] aspect-square rounded-3xl bg-[#071C18]/75 border border-[#00A99D]/35 shadow-2xl overflow-hidden flex items-center justify-center">
              <canvas
                ref={canvasRef}
                aria-label="Interactive 3D Globe showing Eastern Himalayas, Bagdogra IXB, Sikkim, Darjeeling and Bhutan"
                className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
                onPointerDown={(e) => {
                  pointerInteracting.current = e.clientX;
                  pointerInteractionMovement.current = { x: e.clientX, y: e.clientY };
                }}
                onPointerUp={() => {
                  pointerInteracting.current = null;
                }}
                onPointerOut={() => {
                  pointerInteracting.current = null;
                }}
                onPointerMove={(e) => {
                  if (pointerInteracting.current !== null) {
                    const deltaX = e.clientX - pointerInteractionMovement.current.x;
                    const deltaY = e.clientY - pointerInteractionMovement.current.y;
                    pointerInteractionMovement.current = { x: e.clientX, y: e.clientY };
                    targetLonRef.current -= deltaX * 0.006;
                    targetLatRef.current = Math.max(
                      -1.1,
                      Math.min(1.1, targetLatRef.current + deltaY * 0.006)
                    );
                  }
                }}
              />

              {/* Top-left telemetry badge */}
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-[#0B2621]/85 backdrop-blur-md border border-[#00A99D]/35 font-mono-tech text-[10px] text-[#00C4B4]">
                FOCUS: {selectedHub.lat.toFixed(2)}°N · {selectedHub.lon.toFixed(2)}°E
              </div>

              {/* Bottom feeder legend */}
              <div className="absolute bottom-4 left-4 right-4 px-3.5 py-2 rounded-xl bg-[#0B2621]/85 backdrop-blur-md border border-[#FFFDF7]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FFFDF7]/80">
                <span className="flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-[#F5B82E]" /> Feeder Arcs → Bagdogra (IXB) &amp; Paro (PBH)
                </span>
                <span className="text-[#F5B82E]">Drag Globe to Rotate 360°</span>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Selected Hub Telemetry & Instant Booking Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#FFFDF7] text-[#153D35] p-6 sm:p-7 border-2 border-[#00A99D]/40 shadow-2xl space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EF] text-[#087F5B] font-mono-tech text-[10px] uppercase font-bold tracking-wider">
                    <Compass className="w-3.5 h-3.5" /> {selectedHub.region} Corridor
                  </span>
                  <h3 className="font-serif-display text-3xl text-[#153D35] mt-2 leading-tight">
                    {selectedHub.name}
                  </h3>
                </div>
                <img
                  src={matchedDest.image}
                  alt={selectedHub.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#00A99D]/30 shrink-0"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/25">
                  <div className="text-[10px] font-mono-tech uppercase text-[#087F5B] flex items-center gap-1">
                    <Mountain className="w-3.5 h-3.5" /> Elevation Profile
                  </div>
                  <div className="text-xs font-bold text-[#153D35] mt-1">{selectedHub.altitude}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/25">
                  <div className="text-[10px] font-mono-tech uppercase text-[#FF704F] flex items-center gap-1">
                    <Train className="w-3.5 h-3.5" /> Gateway Access
                  </div>
                  <div className="text-xs font-bold text-[#153D35] mt-1">{selectedHub.transferFromIXB}</div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#153D35]/85 leading-relaxed">
                {selectedHub.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {selectedHub.highlights.map((hl) => (
                  <span
                    key={hl}
                    className="px-2.5 py-1 rounded-lg bg-[#E6F4EF] text-[#153D35] text-[11px] font-medium"
                  >
                    ✓ {hl}
                  </span>
                ))}
              </div>

              {/* Linked Package Highlight */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#153D35] to-[#087F5B] text-[#FFFDF7] flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F5B82E] block">
                    Featured Flagship Package ({matchedPackage.duration})
                  </span>
                  <div className="font-serif-display text-lg text-[#FFFDF7] leading-snug">
                    {matchedPackage.name}
                  </div>
                  <div className="font-mono-tech text-xs text-[#00C4B4] mt-0.5">
                    Bespoke Circuit · Custom Quote
                  </div>
                </div>
                <Link
                  to={`/packages/${matchedPackage.slug}`}
                  className="px-3.5 py-2 rounded-xl bg-[#FFFDF7] text-[#153D35] font-mono-tech text-[11px] font-bold uppercase hover:bg-[#F5B82E] transition shrink-0"
                >
                  Itinerary →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'destination',
                      title: selectedHub.name,
                      subtitle: `${selectedHub.altitude} · ${selectedHub.transferFromIXB}`,
                      priceLabel: 'Bespoke Circuit',
                      defaultDestination: selectedHub.name
                    })
                  }
                  className="btn-himalayan-coral py-3 px-4 text-xs uppercase tracking-wider cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Enquire This Hub
                </button>
                <Link
                  to={`/destinations/${selectedHub.slug}`}
                  className="btn-himalayan-teal py-3 px-4 text-xs uppercase tracking-wider"
                >
                  <MapPin className="w-4 h-4" /> Explore Destination <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
