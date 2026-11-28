import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Compass,
  MapPin,
  Mountain,
  Sun,
  ShieldCheck,
  Calendar,
  Layers,
  Camera,
  ChevronRight
} from 'lucide-react';
import { DestinationItem } from '../../data/businessData';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { FadingVideo } from '../motionsites/FadingVideo';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface DestinationHeroCinematicProps {
  dest: DestinationItem;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const VERIFIED_DESTINATION_ELEVATIONS: Record<string, { display: string; note: string }> = {
  'darjeeling-queen-of-the-himalayas': { display: '2,042 m (6,700 ft)', note: 'Ridge Observatory & Tea Slopes' },
  'gangtok-nathula-lachung-lachen-pelling-zuluk': { display: '1,650 m – 4,310 m', note: 'Capital Valley to High Border Pass' },
  'thimphu-paro-punakha': { display: '1,250 m – 3,120 m', note: 'Punakha Valley to Paro Taktsang' },
  'darjeeling-kurseong': { display: '1,458 m (4,783 ft)', note: 'Mid-Himalayan Tea Ridge' },
  'zuluk-silk-route-adventure-himalayan-views': { display: '2,865 m – 4,310 m', note: 'Silk Route High Pass Transect' },
  'dooars-the-gateway-to-wildlife': { display: '90 m – 150 m', note: 'Sub-Himalayan Terai & Wildlife Belt' },
  'lachen': { display: '2,750 m (9,020 ft)', note: 'North Sikkim High Staging Base' },
  'lachung-valley-of-flowers': { display: '2,700 m (8,858 ft)', note: 'Yumthang Alpine Sanctuary Base' },
  'kalimpong-orchid-paradise': { display: '1,250 m (4,101 ft)', note: 'Ridge Saddle overlooking Teesta' },
  'ravangla-south-sikkim-sikkim': { display: '2,133 m (7,000 ft)', note: 'Buddha Park & Maenam Ridge' },
  'Ravangla-south sikkim-sikkim': { display: '2,133 m (7,000 ft)', note: 'Buddha Park & Maenam Ridge' },
  'mirik-darjeeling': { display: '1,495 m (4,905 ft)', note: 'Sumendu Lake Basin & Pine Hills' },
  'Mirik-darjeeling': { display: '1,495 m (4,905 ft)', note: 'Sumendu Lake Basin & Pine Hills' },
  'pelling-kanchenjunga-viewpoint': { display: '2,150 m (7,053 ft)', note: 'Direct Kanchenjunga Ridge Balcony' },
  'assam-guwahati-kaziranga': { display: '55 m – 120 m', note: 'Brahmaputra Floodplain & Wildlife Basin' },
  'meghalaya-shillong-cherrapunji': { display: '1,430 m – 1,496 m', note: 'Shillong Plateau & Sohra Gorges' },
  'arunachal-pradesh-tawang-ziro': { display: '1,572 m – 3,048 m', note: 'Ziro Basin to Tawang Monastic Ridge' }
};

export const DestinationHeroCinematic: React.FC<DestinationHeroCinematicProps> = ({
  dest,
  audioOn,
  onToggleAudio
}) => {
  const territoryLabel =
    dest.country === 'Bhutan' || dest.state_region === 'Bhutan'
      ? 'Royal Himalayan Kingdom · Bhutan'
      : dest.state_region === 'Sikkim'
      ? 'Eastern Himalaya · State of Sikkim'
      : dest.state_region === 'Arunachal Pradesh'
      ? 'Eastern Himalaya · Arunachal Pradesh'
      : dest.state_region === 'Assam'
      ? 'Brahmaputra Valley & Foothills · Assam'
      : dest.state_region === 'Meghalaya'
      ? 'Abode of Clouds · Meghalaya'
      : 'Eastern Himalaya · Darjeeling & Bengal Foothills';

  const verifiedElevation =
    VERIFIED_DESTINATION_ELEVATIONS[dest.slug] ||
    (dest.altitude ? { display: dest.altitude, note: 'Topographical Transect' } : { display: 'Eastern Himalaya', note: 'Regional Terrain' });

  return (
    <section
      data-header-theme="dark"
      className="relative min-h-[88vh] w-full bg-[#080C0E] text-[#F4F0E8] flex flex-col justify-between pt-28 pb-10 overflow-hidden"
    >
      {/* Background Media with Cinema Aperture Overlay + #046 Dawn God Rays */}
      <div className="absolute inset-0 z-0">
        <FadingVideo src={dest.video} poster={dest.image} />
        <div aria-hidden="true" className="mte-dawn-rays opacity-75" />
        {/* Deep cinematic gradient veil */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/55 to-[#080C0E]/75" />
        {/* Subtle radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(8,12,14,0.7)_100%)]" />
      </div>

      {/* Decorative Technical Corner Crosshairs */}
      <div className="absolute top-28 left-6 sm:left-12 pointer-events-none select-none z-10 hidden sm:block">
        <div className="w-4 h-4 border-t border-l border-[#B88B4A]/40" />
      </div>
      <div className="absolute top-28 right-6 sm:right-12 pointer-events-none select-none z-10 hidden sm:block">
        <div className="w-4 h-4 border-t border-r border-[#B88B4A]/40" />
      </div>

      {/* Top Bar: Breadcrumbs + Navigation & Tactile Audio Controls */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 w-full relative z-10 flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs variant="dark" />

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/destinations"
            className="cc-tactile-press min-h-[42px] px-4 py-2 rounded-full bg-[#0E1318]/70 backdrop-blur-md border border-[#F4F0E8]/20 hover:border-[#B88B4A] focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none text-xs sm:text-[13px] font-mono-tech uppercase tracking-wider flex items-center gap-2 transition-all font-semibold text-[#F4F0E8]"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B88B4A]" />
            <span>All 15 Hubs</span>
          </Link>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute ambient alpine soundscape' : 'Enable ambient alpine soundscape'}
            className={`cc-tactile-press min-h-[42px] px-4 py-2 rounded-full backdrop-blur-md border focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none text-xs sm:text-[13px] font-mono-tech uppercase tracking-wider flex items-center gap-2.5 cursor-pointer transition-all font-semibold ${
              audioOn
                ? 'bg-[#B88B4A]/25 border-[#B88B4A] text-[#FAF8F3] shadow-[0_0_15px_rgba(184,139,74,0.3)]'
                : 'bg-[#0E1318]/70 border-[#F4F0E8]/20 text-[#F4F0E8] hover:border-[#B88B4A]'
            }`}
          >
            {audioOn ? (
              <>
                <Volume2 className="w-4 h-4 text-[#B88B4A] animate-pulse motion-reduce:animate-none" />
                <span>Alpine Breeze: Active</span>
                <span className="flex items-center gap-0.5 ml-1">
                  <span className="w-0.5 h-2.5 bg-[#B88B4A] animate-[pulse_1s_infinite_100ms] motion-reduce:animate-none" />
                  <span className="w-0.5 h-3.5 bg-[#B88B4A] animate-[pulse_1s_infinite_200ms] motion-reduce:animate-none" />
                  <span className="w-0.5 h-1.5 bg-[#B88B4A] animate-[pulse_1s_infinite_300ms] motion-reduce:animate-none" />
                </span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[#F4F0E8]/60" />
                <span>Atmospheric Sound</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hero Body: Editorial Typography & Micro-Telemetry */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 w-full relative z-10 my-auto py-10 sm:py-14">
        <div className="max-w-4xl space-y-4">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#162620]/80 backdrop-blur-md border border-[#B88B4A]/40 text-[#B88B4A] font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.22em] font-semibold">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>{territoryLabel}</span>
            <span className="text-white/30">·</span>
            <span className="text-[#F4F0E8]/90 font-mono-tech tracking-wider">{dest.coordinates.label}</span>
          </div>

          {/* Majestic Hero Headline */}
          <h1 className="font-serif-display text-4xl sm:text-6xl lg:text-[72px] font-light leading-[1.02] tracking-[-0.02em] text-[#F4F0E8]">
            {dest.name}
          </h1>

          {/* Editorial Overview Excerpt */}
          <p className="text-base sm:text-xl text-[#F4F0E8]/85 max-w-3xl leading-relaxed font-light">
            {dest.overview}
          </p>

          {/* Photographic Archive Continuity Anchor */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <a
              href="#section-gallery"
              onClick={() => triggerTactileFeedback('light')}
              className="cc-tactile-press inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#162620]/85 hover:bg-[#162620] backdrop-blur-md border border-[#B88B4A]/50 hover:border-[#B88B4A] text-xs font-mono-tech uppercase text-[#F4F0E8] transition-all group/archive cursor-pointer shadow-lg"
            >
              <div className="w-7 h-7 rounded-lg bg-[#C85A32] flex items-center justify-center text-white shrink-0 group-hover/archive:scale-105 transition-transform">
                <Camera className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="block text-[10px] text-[#B88B4A] tracking-widest font-semibold">
                  SECTION 03 CONTINUITY
                </span>
                <span className="font-serif-display text-sm text-[#FAF8F3] group-hover/archive:text-[#E9D7B7] transition-colors">
                  Inspect Vantage Points &amp; Light Studies
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B88B4A] ml-1 group-hover/archive:translate-x-1 transition-transform" />
            </a>
          </div>

          {/* Quick Anchor Jumps */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#F4F0E8]/70">
            <span className="text-[#B88B4A] font-semibold mr-1">Expedition Sections:</span>
            {[
              { id: 'section-profile', label: '01 · Topography' },
              { id: 'section-field-guide', label: '02 · Field Guide' },
              { id: 'section-gallery', label: '03 · Expedition Archive' },
              { id: 'section-seasons', label: '04 · Climate & Altitude' },
              { id: 'section-circuits', label: '05 · Tour Circuits' },
              { id: 'section-logistics', label: '06 · Ground Desk' }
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

      {/* 4-Cell Architectural Telemetry Bar (#005 Spatial Glass) */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 w-full relative z-10">
        <div className="mte-spatial-glass grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15 rounded-2xl">
          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              01 · ELEVATION / ALTITUDE
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Mountain className="w-4 h-4 text-[#C85A32] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                {verifiedElevation.display}
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              {verifiedElevation.note}
            </span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              02 · OPTIMAL WINDOW
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Sun className="w-4 h-4 text-[#B88B4A] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                {dest.best_time || 'Autumn & Spring'}
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              Clear Ridge Visibility
            </span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="block font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
              03 · CONNECTED CIRCUITS
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <Layers className="w-4 h-4 text-[#C85A32] shrink-0" />
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                {dest.package_count} Curated
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              Private Mountain Cabs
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
              Itemized Bagdogra Desk Estimate
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
