import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  Compass,
  MapPin,
  Mountain,
  ShieldCheck,
  Car,
  Utensils,
  ChevronRight,
  Camera,
  X,
  Eye,
  Sparkles
} from 'lucide-react';
import { TourPackage, COMPANY_INFO } from '../../data/businessData';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { FadingVideo } from '../motionsites/FadingVideo';
import { getImageMeta } from '../../seo/routeMeta';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface PackageHeroCinematicProps {
  pkg: TourPackage;
  nightsCount: number;
  saved: boolean;
  onToggleSave: () => void;
  altitudeSpan?: string;
}

const getWaypointPhoto = (title: string, destination: string): string => {
  const t = title.toLowerCase();
  const d = destination.toLowerCase();
  if (t.includes('tiger hill') || t.includes('darjeeling') || d.includes('darjeeling')) {
    return '/images/himalayas/darjeeling_tea_garden_view.jpg';
  }
  if (t.includes('gangtok') || t.includes('rumtek') || t.includes('tsomgo')) {
    return '/images/himalayas/gangtok.jpg';
  }
  if (t.includes('yumthang') || t.includes('lachung')) {
    return '/images/himalayas/lachung.jpg';
  }
  if (t.includes('gurudongmar') || t.includes('lachen')) {
    return '/images/himalayas/lachen.jpg';
  }
  if (t.includes('pelling') || t.includes('kanchenjunga')) {
    return '/images/himalayas/pelling.jpg';
  }
  if (t.includes('zuluk') || t.includes('silk route') || t.includes('kupup')) {
    return '/images/himalayas/zuluk.jpg';
  }
  if (t.includes('bhutan') || t.includes('thimphu') || t.includes('paro') || d.includes('bhutan')) {
    return '/images/himalayas/bhutan.jpg';
  }
  if (t.includes('punakha')) {
    return '/images/himalayas/punakha.jpg';
  }
  if (t.includes('dooars') || t.includes('jaldapara') || t.includes('gorumara') || d.includes('dooars')) {
    return '/images/wildlife/asian_elephant_dooars_jaldapara.jpg';
  }
  return '/images/himalayas/sikkim.jpg';
};

const getTerrainClassification = (title: string, destination: string): string => {
  const t = title.toLowerCase();
  if (t.includes('gurudongmar')) return '5,430 M · Sacred Glacial Sanctuary';
  if (t.includes('zero point') || t.includes('nathula')) return '4,310 M – 4,663 M · Alpine Military Pass';
  if (t.includes('tsomgo') || t.includes('kupup')) return '3,780 M · High Sacred Glacial Lake';
  if (t.includes('yumthang')) return '3,564 M · Sub-Alpine Rhododendron Sanctuary';
  if (t.includes("tiger's nest") || t.includes('taktsang') || t.includes('dochula')) return '3,100 M – 3,120 M · Monastic Cliff Sanctuary';
  if (t.includes('zuluk')) return '2,865 M · 32 Hairpin Silk Route Loops';
  if (t.includes('lachen') || t.includes('lachung')) return '2,700 M – 2,750 M · Pine River Conifer Gorge';
  if (t.includes('tiger hill')) return '2,590 M · Eastern Himalayan Dawn Crest';
  if (t.includes('darjeeling') || t.includes('pelling') || t.includes('thimphu') || t.includes('paro')) return '2,042 M – 2,334 M · Mist Tea Ridge & Dzong Valley';
  if (t.includes('gangtok') || t.includes('kalimpong') || t.includes('kurseong')) return '1,458 M – 1,650 M · Mid-Himalayan Cultural Capital';
  if (t.includes('punakha')) return '1,250 M · Subtropical River Confluence Palace';
  if (t.includes('dooars') || t.includes('jaldapara') || t.includes('gorumara')) return '95 M – 150 M · Sub-Himalayan Wildlife Floodplain';
  return '126 M · Bagdogra Plains Gateway Corridor';
};

export const PackageHeroCinematic: React.FC<PackageHeroCinematicProps> = ({
  pkg,
  nightsCount,
  saved,
  onToggleSave,
  altitudeSpan = '126 M — 2,590 M'
}) => {
  const [activeWaypointIdx, setActiveWaypointIdx] = useState<number | null>(null);
  const heroImgMeta = getImageMeta(pkg.image);

  // Extract key waypoints from day titles with authentic landscape photography and terrain classification
  const routeWaypoints = useMemo(() => {
    return pkg.days.map((d) => {
      // Clean up common prefixes like "Day 1 - " or "Arrival at "
      const cleanTitle = d.title
        .replace(/^(Day\s*\d+\s*[:–-]\s*)/i, '')
        .replace(/^(Arrival\s*(at|in)\s*)/i, '')
        .replace(/^(Departure\s*(from)?\s*)/i, 'Departure ')
        .split('–')[0]
        .split('-')[0]
        .trim();

      const photo = getWaypointPhoto(d.title, pkg.destination);
      const terrain = getTerrainClassification(d.title, pkg.destination);

      return {
        day: d.day,
        label: cleanTitle.length > 24 ? cleanTitle.slice(0, 22) + '…' : cleanTitle,
        fullTitle: d.title,
        stay: d.stay ? d.stay.split(' ')[0] : 'Transit',
        photo,
        terrain
      };
    });
  }, [pkg.days, pkg.destination]);

  const handleWaypointSelect = (idx: number, dayNumber: number) => {
    triggerTactileFeedback('confirm');
    setActiveWaypointIdx(idx);
    const el = document.getElementById(`day-stage-${dayNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      data-header-theme="dark"
      className="relative min-h-[88vh] pt-28 pb-10 px-5 sm:px-10 flex flex-col justify-between overflow-hidden bg-[#080C0E] text-[#F4F0E8]"
    >
      {/* Background Media with Cinema Aperture Overlay */}
      <div className="absolute inset-0 z-0">
        {pkg.video ? (
          <FadingVideo src={pkg.video} poster={pkg.image} className="w-full h-full object-cover opacity-60" />
        ) : (
          <img
            src={pkg.image}
            alt={`${pkg.name} — ${heroImgMeta.imageAlt}`}
            width={heroImgMeta.imageWidth}
            height={heroImgMeta.imageHeight}
            fetchPriority="high"
            className="w-full h-full object-cover opacity-60"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/50 to-[#080C0E]/75" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(8,12,14,0.7)_100%)]" />
      </div>

      {/* Technical Corner Crop Marks */}
      <div className="absolute top-28 left-6 sm:left-12 pointer-events-none select-none z-10 hidden sm:block">
        <div className="w-4 h-4 border-t border-l border-[#B88B4A]/40" />
      </div>
      <div className="absolute top-28 right-6 sm:right-12 pointer-events-none select-none z-10 hidden sm:block">
        <div className="w-4 h-4 border-t border-r border-[#B88B4A]/40" />
      </div>

      {/* Top Breadcrumbs & Folio Action Controls */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs variant="dark" />

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/packages"
            className="cc-tactile-press min-h-[42px] px-4 py-2 rounded-full bg-[#0E1318]/70 backdrop-blur-md border border-[#F4F0E8]/20 hover:border-[#B88B4A] focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none font-mono-tech text-xs sm:text-[13px] uppercase tracking-wider inline-flex items-center gap-2 text-[#F4F0E8] transition-all font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B88B4A]" />
            <span>All 16 Circuits</span>
          </Link>

          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? 'Remove circuit from saved folio' : 'Save circuit to folio'}
            onClick={() => {
              triggerTactileFeedback('confirm');
              onToggleSave();
            }}
            className={`cc-tactile-press min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs sm:text-[13px] uppercase tracking-wider inline-flex items-center gap-2 transition-all cursor-pointer font-semibold focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
              saved
                ? 'bg-[#C85A32] text-[#FAF8F3] shadow-md border border-[#C85A32]'
                : 'bg-[#0E1318]/70 backdrop-blur-md border border-[#F4F0E8]/20 text-[#F4F0E8] hover:border-[#B88B4A]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
            <span>{saved ? 'Saved in Folio' : 'Save Circuit'}</span>
          </button>
        </div>
      </div>

      {/* Center Editorial Title & Route Waypoint Sequence */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full my-auto py-8 sm:py-12">
        <div className="max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620]/80 backdrop-blur-md border border-[#B88B4A]/45 text-[#B88B4A] font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.2em] font-semibold">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>CURATED EXPEDITION CIRCUIT</span>
            <span className="text-white/30">·</span>
            <span className="text-[#F4F0E8]/90 font-mono-tech">{nightsCount} NIGHTS / {pkg.days.length} DAYS</span>
          </div>

          <h1 className="font-serif-display text-4xl sm:text-6xl lg:text-[68px] font-light leading-[1.02] tracking-[-0.02em] text-[#F4F0E8]">
            {pkg.name}
          </h1>

          <p className="text-base sm:text-xl text-[#F4F0E8]/85 max-w-3xl leading-relaxed font-light">
            {pkg.overview}
          </p>

          {/* Interactive Route Waypoint Transect (Wave 11 Feature) */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold block">
                Interactive Expedition Route Transect:
              </span>
              <span className="font-mono-tech text-[10px] text-[#F4F0E8]/70">
                Click waypoint to inspect &amp; focus stage
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {routeWaypoints.map((wp, wIdx) => {
                const isSelected = activeWaypointIdx === wIdx;
                return (
                  <React.Fragment key={`wp-${wp.day}-${wIdx}`}>
                    <button
                      type="button"
                      onClick={() => handleWaypointSelect(wIdx, wp.day)}
                      aria-label={`Inspect Stage ${wp.day}: ${wp.fullTitle}`}
                      className={`cc-tactile-press flex items-center gap-2 px-3.5 py-2 rounded-xl backdrop-blur-md text-xs font-mono-tech shrink-0 transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#C85A32] text-white border-[#C85A32] shadow-lg ring-2 ring-[#B88B4A]/50'
                          : 'bg-[#162620]/80 text-[#F4F0E8] border-white/10 hover:border-[#B88B4A] hover:bg-[#162620]'
                      }`}
                    >
                      <span className={`font-bold ${isSelected ? 'text-[#FAF8F3]' : 'text-[#C85A32]'}`}>
                        D{wp.day}
                      </span>
                      <span className="font-medium">{wp.label}</span>
                    </button>
                    {wIdx < routeWaypoints.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-[#B88B4A]/60 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Active Waypoint Inspection Flyout Card */}
            {activeWaypointIdx !== null && routeWaypoints[activeWaypointIdx] && (() => {
              const curWp = routeWaypoints[activeWaypointIdx];
              const progressPct = Math.round((curWp.day / routeWaypoints.length) * 100);
              return (
                <div className="p-4 rounded-2xl bg-[#162620]/95 backdrop-blur-xl border border-[#B88B4A]/40 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-200 max-w-xl">
                  <div className="flex items-center justify-between text-xs font-mono-tech text-[#E9D7B7]">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#C85A32] text-white font-bold text-[10px]">
                        STAGE 0{curWp.day}
                      </span>
                      <span>Progress: Stage {curWp.day} of {routeWaypoints.length} ({progressPct}%)</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveWaypointIdx(null)}
                      aria-label="Close waypoint preview"
                      className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Route Progression Progress Bar */}
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#B88B4A] to-[#C85A32] transition-all duration-500 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-white/20 bg-black">
                      <img src={curWp.photo} alt={curWp.fullTitle} className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-serif-display text-base text-[#FAF8F3] leading-snug truncate">
                        {curWp.fullTitle}
                      </h4>
                      <div className="flex items-center gap-2 text-xs font-mono-tech text-[#B88B4A]">
                        <Mountain className="w-3.5 h-3.5 shrink-0 text-[#C85A32]" />
                        <span className="truncate">{curWp.terrain}</span>
                      </div>
                      <div className="text-[11px] font-mono-tech text-[#F4F0E8]/70">
                        Overnight Base: <strong className="text-white">{curWp.stay}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <a
                      href={`#day-stage-${curWp.day}`}
                      onClick={() => triggerTactileFeedback('light')}
                      className="text-xs font-mono-tech text-[#B88B4A] hover:text-[#C85A32] font-semibold flex items-center gap-1 transition-colors"
                    >
                      <span>Jump to Stage Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </a>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={activeWaypointIdx === 0}
                        onClick={() => handleWaypointSelect(activeWaypointIdx - 1, routeWaypoints[activeWaypointIdx - 1].day)}
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-xs font-mono-tech cursor-pointer transition-colors"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={activeWaypointIdx === routeWaypoints.length - 1}
                        onClick={() => handleWaypointSelect(activeWaypointIdx + 1, routeWaypoints[activeWaypointIdx + 1].day)}
                        className="px-2.5 py-1 rounded bg-[#B88B4A] hover:bg-[#C85A32] disabled:opacity-30 disabled:pointer-events-none text-xs font-mono-tech font-bold cursor-pointer transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Quick Anchor Jumps */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#F4F0E8]/70">
            <span className="text-[#B88B4A] font-semibold mr-1">Circuit Jumps:</span>
            {[
              { id: 'section-elevation-ribbon', label: '01 · Altitude Profile' },
              { id: 'section-itinerary-journal', label: '02 · Day-by-Day Schedule' },
              { id: 'section-inclusions', label: '03 · Inclusions Dossier' },
              { id: 'booking-form-card', label: '04 · Request Bespoke Quote' }
            ].map((anchor) => (
              <a
                key={anchor.id}
                href={`#${anchor.id}`}
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 hover:border-[#B88B4A]/50 focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none transition-colors text-[#F4F0E8]/80 hover:text-[#FAF8F3]"
              >
                {anchor.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 4-Cell Architectural Telemetry Bar */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15 rounded-2xl bg-[#162620]/85 backdrop-blur-xl border border-[#B88B4A]/30 shadow-2xl">
          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              01 · CIRCUIT DURATION
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Clock className="w-4 h-4 text-[#C85A32] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                {nightsCount}N / {pkg.days.length}D
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              Private Paced Schedule
            </span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              02 · PRIVATE VEHICLE
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Car className="w-4 h-4 text-[#B88B4A] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                Dedicated Cab
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              Point-to-Point &amp; Sightseeing (Sedan / SUV)
            </span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              03 · MEALS &amp; TERRAIN
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Utensils className="w-4 h-4 text-[#C85A32] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                Meal Plan
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              {pkg.difficulty} · As Detailed in Daily Stages
            </span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              04 · COMMERCIAL MODEL
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <ShieldCheck className="w-4 h-4 text-[#B88B4A] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#E9D7B7] italic">
                Bespoke Quote
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              Transparent Itemized Estimate
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
