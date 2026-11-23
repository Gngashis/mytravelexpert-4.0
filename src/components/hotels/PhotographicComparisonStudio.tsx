import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mountain,
  Flame,
  Zap,
  BedDouble,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Compass,
  Maximize2,
  Sparkles,
  Layers,
  Camera,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { HOTELS, HotelProperty } from '../../data/businessData';
import { getSanctuaryTelemetry, SanctuaryTelemetry } from './sanctuaryData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';
import { SanctuaryGalleryModal } from './SanctuaryGalleryModal';

interface ComparisonSlot {
  hotel: HotelProperty;
  telemetry: SanctuaryTelemetry;
  activePhoto: 'exterior' | 'suite';
}

export const PhotographicComparisonStudio: React.FC = () => {
  // Slots: default Property A is Kingston Gangtok, Property B is Divine Himalayan Resort
  const [slotAIdx, setSlotAIdx] = useState<number>(0);
  const [slotBIdx, setSlotBIdx] = useState<number>(3);
  const [perspectiveMode, setPerspectiveMode] = useState<'exterior' | 'suite'>('exterior');
  const [mobileActiveSlot, setMobileActiveSlot] = useState<'A' | 'B'>('A');

  // Modal gallery state for quick inspection
  const [galleryHotel, setGalleryHotel] = useState<HotelProperty | null>(null);

  const hotelA = HOTELS[slotAIdx] || HOTELS[0];
  const hotelB = HOTELS[slotBIdx] || HOTELS[3];

  const telemetryA = getSanctuaryTelemetry(hotelA.slug);
  const telemetryB = getSanctuaryTelemetry(hotelB.slug);

  const imgMetaAExterior = getImageMeta(hotelA.exterior_image);
  const imgMetaASuite = getImageMeta(hotelA.suite_image);
  const imgMetaBExterior = getImageMeta(hotelB.exterior_image);
  const imgMetaBSuite = getImageMeta(hotelB.suite_image);

  const currentImgA = perspectiveMode === 'exterior' ? hotelA.exterior_image : hotelA.suite_image;
  const currentImgB = perspectiveMode === 'exterior' ? hotelB.exterior_image : hotelB.suite_image;
  const currentMetaA = perspectiveMode === 'exterior' ? imgMetaAExterior : imgMetaASuite;
  const currentMetaB = perspectiveMode === 'exterior' ? imgMetaBExterior : imgMetaBSuite;

  // Curated comparison presets
  const presets = [
    { label: 'Capital Ridge vs Glacial Ridge', a: 0, b: 3 },
    { label: 'West Sikkim vs East Sikkim', a: 4, b: 2 },
    { label: 'Colonial Hill vs Modern Alpine', a: 3, b: 0 }
  ];

  const handleApplyPreset = (a: number, b: number) => {
    setSlotAIdx(a);
    setSlotBIdx(b);
    triggerTactileFeedback('switch');
  };

  const handleSwapSlots = () => {
    setSlotAIdx(slotBIdx);
    setSlotBIdx(slotAIdx);
    triggerTactileFeedback('switch');
  };

  const maxAltitudeFt = 7500;
  const altitudePctA = Math.round((telemetryA.altitudeFt / maxAltitudeFt) * 100);
  const altitudePctB = Math.round((telemetryB.altitudeFt / maxAltitudeFt) * 100);

  return (
    <div className="w-full max-w-full overflow-hidden bg-[#080C0E] text-[#F4F0E8] rounded-[32px] p-6 sm:p-10 border border-white/10 shadow-2xl space-y-10">
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/12">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#B88B4A] animate-pulse" />
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B88B4A] font-semibold">
              ARCHITECTURAL COMPARISON STUDIO
            </span>
          </div>
          <h3 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8]">
            Side-by-Side <em className="italic text-[#E9D7B7]">Sanctuary Monograph</em>
          </h3>
          <p className="text-sm text-[#F4F0E8]/75 max-w-2xl font-light leading-relaxed">
            Direct spatial and environmental comparison of contracted partner properties across elevation profiles, mountain vista orientations, verified heating protocols, and regional basecamp connections.
          </p>
        </div>

        {/* Global Perspective Switcher & Slot Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-full bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setPerspectiveMode('exterior');
                triggerTactileFeedback('switch');
              }}
              className={`min-h-[44px] px-5 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                perspectiveMode === 'exterior'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-sm'
                  : 'text-[#F4F0E8]/70 hover:text-white'
              }`}
            >
              01 · Panoramic Ridge
            </button>
            <button
              type="button"
              onClick={() => {
                setPerspectiveMode('suite');
                triggerTactileFeedback('switch');
              }}
              className={`min-h-[44px] px-5 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                perspectiveMode === 'suite'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-sm'
                  : 'text-[#F4F0E8]/70 hover:text-white'
              }`}
            >
              02 · Living Suite
            </button>
          </div>

          <button
            type="button"
            onClick={handleSwapSlots}
            aria-label="Swap comparison properties"
            className="cc-tactile-press min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#E9D7B7] flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#B88B4A]" />
            <span className="hidden sm:inline">Swap Slots</span>
          </button>
        </div>
      </div>

      {/* Preset Pills */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech">
        <span className="text-[#F4F0E8]/60 uppercase tracking-wider text-[11px] mr-1">Quick Comps:</span>
        {presets.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleApplyPreset(p.a, p.b)}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-[#F4F0E8]/85 text-xs transition-all cursor-pointer flex items-center"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex md:hidden items-center p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setMobileActiveSlot('A');
            triggerTactileFeedback('switch');
          }}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-xl text-xs font-mono-tech uppercase tracking-wider font-semibold transition-all ${
            mobileActiveSlot === 'A'
              ? 'bg-[#162620] text-[#B88B4A] border border-[#B88B4A]/50 shadow-sm'
              : 'text-[#F4F0E8]/60 hover:text-white'
          }`}
        >
          Slot A: {hotelA.city}
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileActiveSlot('B');
            triggerTactileFeedback('switch');
          }}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-xl text-xs font-mono-tech uppercase tracking-wider font-semibold transition-all ${
            mobileActiveSlot === 'B'
              ? 'bg-[#162620] text-[#B88B4A] border border-[#B88B4A]/50 shadow-sm'
              : 'text-[#F4F0E8]/60 hover:text-white'
          }`}
        >
          Slot B: {hotelB.city}
        </button>
      </div>

      {/* Side-by-Side Dual Studio Viewports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* SLOT A */}
        <div className={`space-y-6 flex flex-col justify-between ${mobileActiveSlot === 'B' ? 'hidden md:flex' : 'flex'}`}>
          <div className="space-y-4">
            {/* Slot A Selector & Header */}
            <div className="flex items-center justify-between gap-3 bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#B88B4A] text-[#080C0E] font-mono-tech text-xs font-bold flex items-center justify-center">
                  A
                </span>
                <span className="text-xs font-mono-tech text-[#E9D7B7] uppercase tracking-wider">
                  Primary Selection
                </span>
              </div>
              <select
                value={slotAIdx}
                onChange={(e) => {
                  setSlotAIdx(Number(e.target.value));
                  triggerTactileFeedback('switch');
                }}
                className="bg-[#162620] text-[#F4F0E8] text-xs font-mono-tech px-3 py-1.5 rounded-xl border border-white/20 focus:outline-none focus:border-[#B88B4A] cursor-pointer"
                aria-label="Select property for Slot A"
              >
                {HOTELS.map((h, i) => (
                  <option key={h.slug} value={i}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Viewport */}
            <div className="group relative h-[320px] sm:h-[380px] rounded-[24px] overflow-hidden border border-white/15 bg-black/60 shadow-xl">
              <img
                src={currentImgA}
                alt={`${hotelA.name} ${perspectiveMode === 'exterior' ? 'Panoramic Vista' : 'Living Suite'}`}
                width={currentMetaA.imageWidth}
                height={currentMetaA.imageHeight}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E] via-transparent to-transparent pointer-events-none" />

              {/* Viewport Top Plaque */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#B88B4A] font-mono-tech text-[11px] font-bold tracking-wider border border-white/10">
                  {telemetryA.altitudeBandLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGalleryHotel(hotelA);
                    triggerTactileFeedback('press');
                  }}
                  aria-label={`Open visual archive for ${hotelA.name}`}
                  className="pointer-events-auto min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/60 backdrop-blur-md hover:bg-[#B88B4A] hover:text-[#080C0E] text-white flex items-center justify-center transition-all cursor-pointer border border-white/15"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Viewport Bottom Overlay */}
              <div className="absolute bottom-4 left-4 right-4 pointer-events-none space-y-1">
                <p className="text-xs font-mono-tech text-[#E9D7B7] uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
                  {hotelA.city}, {hotelA.state}
                </p>
                <h4 className="font-serif-display text-2xl text-[#F4F0E8] leading-tight drop-shadow-md">
                  {hotelA.name}
                </h4>
              </div>
            </div>

            {/* Architectural & Environmental Metrics Matrix */}
            <div className="space-y-3 font-mono-tech text-xs">
              {/* Altitude Altimeter Bar */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold">Elevation Altimeter</span>
                  <span className="text-[#F4F0E8] font-bold">{telemetryA.altitudeDisplay}</span>
                </div>
                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B88B4A] to-[#E9D7B7] rounded-full transition-all duration-500"
                    style={{ width: `${altitudePctA}%` }}
                  />
                </div>
              </div>

              {/* Mountain Vista Facing */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold block">Mountain Vista Horizon</span>
                <p className="text-[#F4F0E8] leading-relaxed font-light">{telemetryA.mountainVista}</p>
              </div>

              {/* Architectural Style */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold block">Architectural Vernacular</span>
                <p className="text-[#F4F0E8] leading-relaxed font-light">{telemetryA.architecturalStyle}</p>
              </div>

              {/* Seasonal Heating Protocol */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#C85A32] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Verified Climate Protocol
                </span>
                <p className="text-[#F4F0E8]/90 text-[11px] leading-relaxed font-light">
                  {telemetryA.heatingSystem}
                </p>
              </div>

              {/* Power Backup & Electrical Resilience */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Power Backup Resilience
                </span>
                <p className="text-[#F4F0E8]/90 text-[11px] leading-relaxed font-light">
                  {telemetryA.powerBackup}
                </p>
              </div>

              {/* Curated Accommodations Spectrum */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5" />
                  Suite Tiers Available
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {hotelA.room_types?.map((rt, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-white/10 text-[#E9D7B7] text-[10px]">
                      {rt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/hotels/${hotelA.slug}`}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#F4F0E8] flex items-center justify-center gap-1.5 transition-all text-center"
            >
              <span>Explore Monograph</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B88B4A]" />
            </Link>
            <button
              type="button"
              onClick={() => {
                openQuickEnquiry({
                  type: 'hotel',
                  title: `Consultation: ${hotelA.name}`,
                  subtitle: `Hotel Comparison Studio: ${hotelA.name} (${hotelA.city})`
                });
                triggerTactileFeedback('press');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#b04b25] text-white text-xs font-mono-tech uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer text-center"
            >
              Enquire Desk
            </button>
          </div>
        </div>

        {/* SLOT B */}
        <div className={`space-y-6 flex flex-col justify-between ${mobileActiveSlot === 'A' ? 'hidden md:flex' : 'flex'}`}>
          <div className="space-y-4">
            {/* Slot B Selector & Header */}
            <div className="flex items-center justify-between gap-3 bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs font-bold flex items-center justify-center">
                  B
                </span>
                <span className="text-xs font-mono-tech text-[#E9D7B7] uppercase tracking-wider">
                  Comparative Target
                </span>
              </div>
              <select
                value={slotBIdx}
                onChange={(e) => {
                  setSlotBIdx(Number(e.target.value));
                  triggerTactileFeedback('switch');
                }}
                className="bg-[#162620] text-[#F4F0E8] text-xs font-mono-tech px-3 py-1.5 rounded-xl border border-white/20 focus:outline-none focus:border-[#B88B4A] cursor-pointer"
                aria-label="Select property for Slot B"
              >
                {HOTELS.map((h, i) => (
                  <option key={h.slug} value={i}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Viewport */}
            <div className="group relative h-[320px] sm:h-[380px] rounded-[24px] overflow-hidden border border-white/15 bg-black/60 shadow-xl">
              <img
                src={currentImgB}
                alt={`${hotelB.name} ${perspectiveMode === 'exterior' ? 'Panoramic Vista' : 'Living Suite'}`}
                width={currentMetaB.imageWidth}
                height={currentMetaB.imageHeight}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E] via-transparent to-transparent pointer-events-none" />

              {/* Viewport Top Plaque */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#B88B4A] font-mono-tech text-[11px] font-bold tracking-wider border border-white/10">
                  {telemetryB.altitudeBandLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGalleryHotel(hotelB);
                    triggerTactileFeedback('press');
                  }}
                  aria-label={`Open visual archive for ${hotelB.name}`}
                  className="pointer-events-auto min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/60 backdrop-blur-md hover:bg-[#B88B4A] hover:text-[#080C0E] text-white flex items-center justify-center transition-all cursor-pointer border border-white/15"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Viewport Bottom Overlay */}
              <div className="absolute bottom-4 left-4 right-4 pointer-events-none space-y-1">
                <p className="text-xs font-mono-tech text-[#E9D7B7] uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
                  {hotelB.city}, {hotelB.state}
                </p>
                <h4 className="font-serif-display text-2xl text-[#F4F0E8] leading-tight drop-shadow-md">
                  {hotelB.name}
                </h4>
              </div>
            </div>

            {/* Architectural & Environmental Metrics Matrix */}
            <div className="space-y-3 font-mono-tech text-xs">
              {/* Altitude Altimeter Bar */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold">Elevation Altimeter</span>
                  <span className="text-[#F4F0E8] font-bold">{telemetryB.altitudeDisplay}</span>
                </div>
                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C85A32] to-[#B88B4A] rounded-full transition-all duration-500"
                    style={{ width: `${altitudePctB}%` }}
                  />
                </div>
              </div>

              {/* Mountain Vista Facing */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold block">Mountain Vista Horizon</span>
                <p className="text-[#F4F0E8] leading-relaxed font-light">{telemetryB.mountainVista}</p>
              </div>

              {/* Architectural Style */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold block">Architectural Vernacular</span>
                <p className="text-[#F4F0E8] leading-relaxed font-light">{telemetryB.architecturalStyle}</p>
              </div>

              {/* Seasonal Heating Protocol */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#C85A32] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Verified Climate Protocol
                </span>
                <p className="text-[#F4F0E8]/90 text-[11px] leading-relaxed font-light">
                  {telemetryB.heatingSystem}
                </p>
              </div>

              {/* Power Backup & Electrical Resilience */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Power Backup Resilience
                </span>
                <p className="text-[#F4F0E8]/90 text-[11px] leading-relaxed font-light">
                  {telemetryB.powerBackup}
                </p>
              </div>

              {/* Curated Accommodations Spectrum */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5" />
                  Suite Tiers Available
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {hotelB.room_types?.map((rt, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-white/10 text-[#E9D7B7] text-[10px]">
                      {rt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/hotels/${hotelB.slug}`}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#F4F0E8] flex items-center justify-center gap-1.5 transition-all text-center"
            >
              <span>Explore Monograph</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B88B4A]" />
            </Link>
            <button
              type="button"
              onClick={() => {
                openQuickEnquiry({
                  type: 'hotel',
                  title: `Consultation: ${hotelB.name}`,
                  subtitle: `Hotel Comparison Studio: ${hotelB.name} (${hotelB.city})`
                });
                triggerTactileFeedback('press');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#b04b25] text-white text-xs font-mono-tech uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer text-center"
            >
              Enquire Desk
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Modal Viewer */}
      {galleryHotel && (
        <SanctuaryGalleryModal
          isOpen={true}
          onClose={() => setGalleryHotel(null)}
          hotel={galleryHotel}
          initialIndex={perspectiveMode === 'exterior' ? 0 : 1}
        />
      )}
    </div>
  );
};
