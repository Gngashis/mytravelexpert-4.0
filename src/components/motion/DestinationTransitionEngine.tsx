import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mountain, MapPin, Clock, ShieldCheck, ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { triggerTactileFeedback } from './TactileFeedback';

export interface TransitionDestinationItem {
  id: string;
  name: string;
  subtitle: string;
  region: string;
  altitudeMeters: number;
  coordinates: string;
  transitFromIxb: string;
  permitStatus: string;
  imageUrl: string;
  narrative: string;
  badge: string;
  href: string;
  palette: {
    base: string;
    glow: string;
    accent: string;
  };
}

export const CANONICAL_TRANSITION_DESTINATIONS: TransitionDestinationItem[] = [
  {
    id: 'darjeeling',
    name: 'Darjeeling & Tiger Hill',
    subtitle: 'Colonial Planters Verandahs & Historic Tea Strata',
    region: 'North Bengal Highlands',
    altitudeMeters: 2042,
    coordinates: '27.04° N, 88.26° E',
    transitFromIxb: '3.0 Hours via Kurseong Hill Loops',
    permitStatus: 'Standard Indian Transit (No PAP Required)',
    imageUrl: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    narrative: 'Mist-wrapped single-estate tea slopes, heritage 1860s bungalows with cedar wood fireplaces, and panoramic sunrise silhouettes of Kanchenjunga across Tiger Hill.',
    badge: 'Heritage & Tea Estate',
    href: '/destinations/darjeeling-queen-of-the-himalayas',
    palette: { base: '#162620', glow: '#263d33', accent: '#B88B4A' }
  },
  {
    id: 'gangtok',
    name: 'Gangtok & Rumtek Ridge',
    subtitle: 'Monastic Enclaves Overlooking the Deep Teesta Canyon',
    region: 'East Sikkim',
    altitudeMeters: 1650,
    coordinates: '27.33° N, 88.61° E',
    transitFromIxb: '4.0 Hours via Melli Border Corridor',
    permitStatus: 'PAP for Nathula / Tsomgo; RAP for Foreign Nationals',
    imageUrl: '/images/himalayas/gangtok.jpg',
    narrative: 'Cascading Buddhist monasteries adorned with prayer flags, pedestrian MG Marg promenades, and strategic gateway logistics to high glacial passes.',
    badge: 'Capital & Monastery Hub',
    href: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    palette: { base: '#1a2933', glow: '#283e4e', accent: '#C85A32' }
  },
  {
    id: 'lachung-yumthang',
    name: 'Lachung & Yumthang Valley',
    subtitle: 'Alpine Conifer Gorges & Wild Rhododendron Sanctuaries',
    region: 'North Sikkim',
    altitudeMeters: 2700,
    coordinates: '27.69° N, 88.74° E',
    transitFromIxb: '6.5 Hours via Chungthang Confluence',
    permitStatus: 'Protected Area Permit (PAP Desk Clearance Required)',
    imageUrl: '/images/himalayas/lachung.jpg',
    narrative: 'High alpine river gorges lined with timber mountain homes, geothermal sulfur springs, and spring rhododendron meadows leading toward Zero Point.',
    badge: 'Valley of Flowers',
    href: '/destinations/lachung-valley-of-flowers',
    palette: { base: '#1c2229', glow: '#2d3844', accent: '#B88B4A' }
  },
  {
    id: 'gurudongmar',
    name: 'Lachen & Gurudongmar Lake',
    subtitle: 'Turquoise Sacred Waters at the Roof of the Plateau',
    region: 'North Sikkim Trans-Himalaya',
    altitudeMeters: 5430,
    coordinates: '28.02° N, 88.71° E',
    transitFromIxb: 'Overnight Halt at Lachen + 3.5h High 4x4',
    permitStatus: 'Strict Military PAP (Indian Nationals Only)',
    imageUrl: '/images/himalayas/lachen.jpg',
    narrative: 'One of the highest sacred lakes in India, surrounded by glaciated peaks. Travellers acclimatize overnight in Lachen before the early-morning plateau ascent.',
    badge: 'High-Altitude Sanctuary',
    href: '/packages/gangtok-lachung-lachen',
    palette: { base: '#0E1318', glow: '#1d2e3b', accent: '#B88B4A' }
  },
  {
    id: 'punakha',
    name: 'Punakha Dzong & Bhutan',
    subtitle: 'Palace of Great Happiness at Sacred River Confluence',
    region: 'Kingdom of Bhutan',
    altitudeMeters: 1242,
    coordinates: '27.58° N, 89.86° E',
    transitFromIxb: 'Bagdogra → Phuentsholing Desk → Scenic Valley Drive',
    permitStatus: 'Bhutan Permit/Visa & Daily SDF (Official Rates Thru 31 Aug 2027)',
    imageUrl: '/images/himalayas/punakha.jpg',
    narrative: 'Magnificent 17th-century fortress flanked by jacaranda blossoms at the confluence of the Pho Chhu and Mo Chhu rivers along our Thimphu–Paro–Punakha circuit.',
    badge: 'Royal Bhutan Fortress',
    href: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d',
    palette: { base: '#241a15', glow: '#3f2c22', accent: '#C85A32' }
  }];

interface DestinationTransitionEngineProps {
  destinations?: TransitionDestinationItem[];
  defaultIndex?: number;
  className?: string;
  onDestinationChange?: (dest: TransitionDestinationItem) => void;
}

/**
 * Production Destination Transition Engine (Phase 3).
 * Engineered for zero flicker, rapid user interruption handling, and smooth
 * exponential altitude spring interpolation.
 */
export const DestinationTransitionEngine: React.FC<DestinationTransitionEngineProps> = ({
  destinations = CANONICAL_TRANSITION_DESTINATIONS,
  defaultIndex = 0,
  className = '',
  onDestinationChange
}) => {
  const [currentIndex, setCurrentIndex] = useState(defaultIndex);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [transitionProgress, setTransitionProgress] = useState(1);
  const [displayAltitude, setDisplayAltitude] = useState(destinations[defaultIndex]?.altitudeMeters || 2042);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Animation and interruption tokens
  const transitionRafRef = useRef<number | null>(null);
  const altitudeRafRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const current = destinations[currentIndex] || destinations[0];
  const outgoing = outgoingIndex !== null ? destinations[outgoingIndex] : null;

  // Interruption-resilient transition trigger
  const goToDestination = useCallback((targetIndex: number) => {
    if (targetIndex === currentIndex || targetIndex < 0 || targetIndex >= destinations.length) return;

    triggerTactileFeedback('click');

    // 1. Cancel pending transition if currently mid-flight
    if (transitionRafRef.current) {
      window.cancelAnimationFrame(transitionRafRef.current);
      transitionRafRef.current = null;
    }

    // 2. Set outgoing to current view and set new target
    setOutgoingIndex(currentIndex);
    setCurrentIndex(targetIndex);
    setTransitionProgress(0);

    const targetDest = destinations[targetIndex];
    if (onDestinationChange) {
      onDestinationChange(targetDest);
    }

    // 3. Smooth Altitude Spring Animation
    if (altitudeRafRef.current) {
      window.cancelAnimationFrame(altitudeRafRef.current);
    }

    const startAlt = displayAltitude;
    const targetAlt = targetDest.altitudeMeters;
    const altStartTime = performance.now();
    const altDuration = reducedMotion ? 50 : 650;

    const animateAltitude = (now: number) => {
      const elapsed = now - altStartTime;
      const t = Math.min(1, elapsed / altDuration);
      // Smooth exponential ease out
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const val = Math.round(startAlt + (targetAlt - startAlt) * ease);
      setDisplayAltitude(val);

      if (t < 1) {
        altitudeRafRef.current = window.requestAnimationFrame(animateAltitude);
      } else {
        altitudeRafRef.current = null;
      }
    };
    altitudeRafRef.current = window.requestAnimationFrame(animateAltitude);

    // 4. Double-Buffered Crossfade Animation
    if (reducedMotion) {
      setTransitionProgress(1);
      setOutgoingIndex(null);
      return;
    }

    const transStartTime = performance.now();
    const transDuration = 450; // ms

    const animateTransition = (now: number) => {
      const elapsed = now - transStartTime;
      const t = Math.min(1, elapsed / transDuration);
      // Cubic-bezier(0.22, 1, 0.36, 1) ease out
      const ease = 1 - Math.pow(1 - t, 3);
      setTransitionProgress(ease);

      if (t < 1) {
        transitionRafRef.current = window.requestAnimationFrame(animateTransition);
      } else {
        setTransitionProgress(1);
        setOutgoingIndex(null);
        transitionRafRef.current = null;
      }
    };
    transitionRafRef.current = window.requestAnimationFrame(animateTransition);
  }, [currentIndex, destinations, displayAltitude, onDestinationChange, reducedMotion]);

  // Touch swipe gesture handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(diff) > 48) {
      if (diff < 0) {
        goToDestination((currentIndex + 1) % destinations.length);
      } else {
        goToDestination((currentIndex - 1 + destinations.length) % destinations.length);
      }
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToDestination((currentIndex + 1) % destinations.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToDestination((currentIndex - 1 + destinations.length) % destinations.length);
    }
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden bg-[#0E1318] border border-[#162620]/14 shadow-2xl text-[#F4F0E8] select-none ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Interactive Himalayan Destination Engine"
    >
      {/* Top Destination Selector Strip */}
      <div className="p-4 sm:p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#162620]/70 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C85A32] motion-safe:animate-ping" />
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
            Destination Switcher
          </span>
          <span className="text-white/20">·</span>
          <span className="font-mono-tech text-[11px] text-[#F4F0E8]/70">
            0{currentIndex + 1} / 0{destinations.length}
          </span>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
          {destinations.map((dest, idx) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => goToDestination(idx)}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full text-xs font-mono-tech transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                currentIndex === idx
                  ? 'bg-[#B88B4A] text-[#0E1318] font-bold shadow-md scale-105'
                  : 'bg-black/30 text-[#F4F0E8]/70 hover:text-white border border-white/10 hover:border-[#B88B4A]/50'
              }`}
              role="tab"
              aria-selected={currentIndex === idx}
            >
              <span>0{idx + 1}</span>
              <span>{dest.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Double-Buffered Visual Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px] lg:min-h-[520px]">
        
        {/* Visual Viewport (Left 7 Cols) */}
        <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-full overflow-hidden bg-black flex items-center justify-center">
          
          {/* Outgoing Scene (Fades out smoothly during transition) */}
          {outgoing && (
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                opacity: 1 - transitionProgress,
                transform: `scale(${1 + transitionProgress * 0.04})`
              }}
            >
              <div
                className="absolute inset-0"
                style={{ background: `radial-gradient(circle at 50% 30%, ${outgoing.palette.glow} 0%, ${outgoing.palette.base} 75%, #0E1318 100%)` }}
              />
              <img
                src={outgoing.imageUrl}
                alt={outgoing.name}
                width={1800} height={1200} decoding="async" className="absolute inset-0 z-10 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0E1318] via-transparent to-black/40" />
            </div>
          )}

          {/* Incoming Active Scene */}
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: transitionProgress,
              transform: `scale(${1.04 - transitionProgress * 0.04})`
            }}
          >
            <div
              className="absolute inset-0"
              style={{ background: `radial-gradient(circle at 50% 30%, ${current.palette.glow} 0%, ${current.palette.base} 75%, #0E1318 100%)` }}
            />
            <img
              src={current.imageUrl}
              alt={current.name}
              width={1800} height={1200} decoding="async" className="absolute inset-0 z-10 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0E1318] via-transparent to-black/40" />
          </div>

          {/* In-Scene Live Telemetry Badge (Top Left) */}
          <div className="absolute top-5 left-5 z-20 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono-tech uppercase tracking-[0.16em] bg-black/65 backdrop-blur-md border border-white/15 text-[#B88B4A]">
              {current.badge}
            </span>
          </div>

          {/* In-Scene Real-Time Altitude Gauge (Bottom Left) */}
          <div className="absolute bottom-5 left-5 z-20 flex items-center gap-3 bg-black/75 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 shadow-xl">
            <Mountain className="w-5 h-5 text-[#B88B4A]" />
            <div>
              <div className="text-[9px] font-mono-tech text-[#F4F0E8]/60 uppercase tracking-wider">
                GPS Elevation
              </div>
              <div className="text-xl sm:text-2xl font-mono-tech font-bold text-[#F4F0E8] leading-tight">
                {displayAltitude.toLocaleString()} <span className="text-xs text-[#B88B4A]">M</span>
              </div>
            </div>
          </div>

          {/* Coordinates HUD (Bottom Right) */}
          <div className="absolute bottom-5 right-5 z-20 hidden sm:block bg-black/75 backdrop-blur-md px-3 py-2 rounded-xl border border-white/15 text-right">
            <div className="text-[9px] font-mono-tech text-[#F4F0E8]/60 uppercase">Position</div>
            <div className="text-xs font-mono-tech text-[#F4F0E8]">{current.coordinates}</div>
          </div>
        </div>

        {/* Narrative & Route Telemetry Panel (Right 5 Cols) */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-[#162620]/60 backdrop-blur-xl">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#B88B4A]">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>{current.region}</span>
            </div>

            <h3 className="font-serif-display text-3xl sm:text-4xl font-light text-[#F4F0E8] leading-tight">
              {current.name}
            </h3>

            <p className="font-serif-display italic text-lg text-[#B88B4A]">
              {current.subtitle}
            </p>

            <p className="text-xs sm:text-sm text-[#F4F0E8]/85 font-light leading-relaxed">
              {current.narrative}
            </p>
          </div>

          {/* Logistics Metadata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#B88B4A] uppercase">
                <Clock className="w-3.5 h-3.5" />
                Transit Logistics
              </div>
              <div className="text-xs font-medium text-[#F4F0E8]">{current.transitFromIxb}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#C85A32] uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                Permit Protocol
              </div>
              <div className="text-xs font-medium text-[#F4F0E8] truncate" title={current.permitStatus}>
                {current.permitStatus}
              </div>
            </div>
          </div>

          {/* Primary Action & Prev/Next Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToDestination((currentIndex - 1 + destinations.length) % destinations.length)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/40 hover:bg-[#162620] border border-white/15 text-[#F4F0E8] transition-all hover:border-[#B88B4A] cursor-pointer"
                aria-label="Previous Destination"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goToDestination((currentIndex + 1) % destinations.length)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/40 hover:bg-[#162620] border border-white/15 text-[#F4F0E8] transition-all hover:border-[#B88B4A] cursor-pointer"
                aria-label="Next Destination"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <Link
              to={current.href}
              className="cc-btn-vermilion px-5 py-2.5 text-xs uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Explore Hub Details</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};
