import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  MapPin,
  Mountain,
  Flame,
  Zap,
  Utensils,
  BedDouble,
  CheckCircle2,
  ShieldCheck,
  Compass,
  Calendar,
  Sparkles,
  Camera,
  Share2,
  PhoneCall,
  MessageSquare,
  Maximize2
} from 'lucide-react';
import { HotelProperty, HOTELS, DESTINATIONS, PACKAGES } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { isPlaceSaved, toggleSavedPlace } from '../../data/storage';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { getSanctuaryTelemetry, SanctuaryTelemetry } from './sanctuaryData';
import { SanctuaryBookingForm } from './SanctuaryBookingForm';
import { SanctuaryGalleryModal } from './SanctuaryGalleryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface SanctuaryDetailMonographProps {
  hotel: HotelProperty;
}

export const SanctuaryDetailMonograph: React.FC<SanctuaryDetailMonographProps> = ({ hotel }) => {
  const navigate = useNavigate();
  const telemetry: SanctuaryTelemetry = getSanctuaryTelemetry(hotel.slug);
  const [activePhoto, setActivePhoto] = useState<'exterior' | 'suite'>('exterior');
  const [selectedRoomType, setSelectedRoomType] = useState<string>(
    hotel.room_types?.[0] || 'Deluxe Room'
  );
  const [isSaved, setIsSaved] = useState(() => isPlaceSaved(`hotel-${hotel.slug}`));
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);

  const formRef = useRef<HTMLDivElement>(null);

  const currentDisplayImg = activePhoto === 'suite' ? hotel.suite_image : hotel.exterior_image;
  const currentImgMeta = getImageMeta(currentDisplayImg);

  const handleBookmarkToggle = () => {
    toggleSavedPlace({
      id: `hotel-${hotel.slug}`,
      kind: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.state}`,
      priceLabel: 'Partner Sanctuary Stay',
      slugOrLink: `/hotels/${hotel.slug}`,
      image: hotel.exterior_image
    });
    setIsSaved(isPlaceSaved(`hotel-${hotel.slug}`));
    triggerTactileFeedback('press');
  };

  const handleRoomSelect = (tier: string) => {
    setSelectedRoomType(tier);
    triggerTactileFeedback('switch');
    setSelectionNotice(`Pre-selected: ${tier}`);
    setTimeout(() => setSelectionNotice(null), 3000);

    // Scroll to form smoothly on mobile
    if (window.innerWidth < 1024) {
      const formEl = document.getElementById('hotel-booking-form');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const openGalleryAt = (idx: number) => {
    setGalleryIndex(idx);
    setIsGalleryOpen(true);
    triggerTactileFeedback('press');
  };

  // Find related destination if available
  const relatedDestination = DESTINATIONS.find((d) =>
    d.name.toLowerCase().includes(hotel.city.toLowerCase()) ||
    hotel.city.toLowerCase().includes(d.name.toLowerCase())
  );

  // Find other partner hotels in the same or nearby region
  const otherSanctuaries = HOTELS.filter((h) => h.slug !== hotel.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F4F0E8] cc-parchment-grain text-[#162620] pb-28">
      {/* Top Breadcrumb & Quick Nav Bar */}
      <div className="bg-[#080C0E] text-[#F4F0E8] pt-24 pb-6 px-4 sm:px-8 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Breadcrumbs variant="dark" />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBookmarkToggle}
              className={`min-h-[44px] px-5 py-2.5 rounded-full border font-mono-tech text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                isSaved
                  ? 'bg-[#C85A32] text-white border-[#C85A32]'
                  : 'bg-white/10 text-[#F4F0E8] border-white/20 hover:bg-white/20'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved to Shortlist' : 'Save Sanctuary'}</span>
            </button>

            <Link
              to="/hotels"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Sanctuaries</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Cinematic Sanctuary Hero Header */}
      <section className="bg-[#080C0E] text-[#F4F0E8] py-12 sm:py-16 px-4 sm:px-8 border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img
            src={hotel.exterior_image}
            alt=""
            className="w-full h-full object-cover blur-2xl scale-110"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E] via-[#080C0E]/70 to-transparent pointer-events-none" />

        <div className="relative max-w-[1440px] mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="px-3.5 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-bold shadow-sm">
              {telemetry.altitudeBandLabel}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-[#F4F0E8] font-mono-tech text-xs flex items-center gap-1.5 border border-white/10">
              <Mountain className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>{telemetry.altitudeDisplay}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-[#F4F0E8] font-mono-tech text-xs flex items-center gap-1.5 border border-white/10">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>{hotel.city}, {hotel.state}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs font-semibold shadow-sm">
              Contracted Partner Stay
            </span>
          </div>

          <div className="max-w-4xl space-y-3">
            <h1 className="font-serif-display text-4xl sm:text-6xl lg:text-7xl text-[#F4F0E8] leading-[1.05]">
              {hotel.name}
            </h1>
            <p className="text-base sm:text-xl text-[#F4F0E8]/85 font-light leading-relaxed">
              {telemetry.mountainVista} · {telemetry.architecturalStyle}
            </p>
          </div>

          {/* Quick Specs Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/15 font-mono-tech text-xs">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1 tracking-wider">Mountain Horizon</span>
              <p className="truncate text-[#F4F0E8] font-medium">{telemetry.mountainVista}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1 tracking-wider">Seasonal Heating</span>
              <p className="truncate text-[#F4F0E8] font-medium">{telemetry.heatingSystem.split('&')[0]}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1 tracking-wider">Power Backup</span>
              <p className="truncate text-[#F4F0E8] font-medium">Lighting &amp; Core Desk</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1 tracking-wider">Gastronomy</span>
              <p className="truncate text-[#F4F0E8] font-medium">{telemetry.culinaryTradition.split('&')[0]}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 space-y-14">
        {/* Photo Gallery & View Toggle Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                Visual Documentation · Regional &amp; Property Perspectives
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                Sanctuary Grounds &amp; Living Spaces
              </h2>
            </div>

            {/* Toggle Switcher & Fullscreen Action */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/14 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    setActivePhoto('exterior');
                    triggerTactileFeedback('switch');
                  }}
                  className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                    activePhoto === 'exterior'
                      ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                      : 'text-[#4E5A55] hover:text-[#162620]'
                  }`}
                >
                  01 · Horizon Vista
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePhoto('suite');
                    triggerTactileFeedback('switch');
                  }}
                  className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                    activePhoto === 'suite'
                      ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                      : 'text-[#4E5A55] hover:text-[#162620]'
                  }`}
                >
                  02 · Suite Sanctuary
                </button>
              </div>

              <button
                type="button"
                aria-label="Open fullscreen visual archive"
                onClick={() => openGalleryAt(activePhoto === 'exterior' ? 0 : 1)}
                className="cc-tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#FAF8F3] hover:bg-[#162620] hover:text-[#F4F0E8] border border-[#162620]/14 text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#B88B4A]" />
                <span className="hidden sm:inline">Fullscreen Gallery (4 Views)</span>
                <span className="sm:hidden">Gallery</span>
              </button>
            </div>
          </div>

          {/* Large Panoramic Viewport */}
          <div
            onClick={() => openGalleryAt(activePhoto === 'exterior' ? 0 : 1)}
            className="group relative h-[420px] sm:h-[560px] rounded-[32px] overflow-hidden bg-[#080C0E] border border-[#162620]/14 shadow-2xl cursor-pointer"
          >
            <img
              src={currentDisplayImg}
              alt={`${hotel.name} — ${activePhoto === 'suite' ? 'Suite Interior Ambiance' : 'Exterior Mountain Ridge Setting'}`}
              width={currentImgMeta.imageWidth}
              height={currentImgMeta.imageHeight}
              className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/90 via-[#080C0E]/20 to-transparent pointer-events-none" />

            {/* Click to Expand Floating Hint */}
            <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[#E9D7B7] font-mono-tech text-xs flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
              <Camera className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Tap to Open Gallery</span>
            </div>

            {/* Floating Image Metadata Plaque */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
              <div className="bg-[#162620]/95 backdrop-blur-md p-5 rounded-2xl border border-white/15 max-w-lg pointer-events-auto shadow-xl">
                <span className="font-mono-tech text-[10px] text-[#B88B4A] uppercase tracking-wider font-bold block mb-1">
                  Active Aperture: {activePhoto === 'exterior' ? 'Exterior Ridge Orientation' : 'Suite Living Space'}
                </span>
                <p className="text-xs sm:text-sm text-[#F4F0E8] leading-relaxed font-light">
                  {hotel.image_caption}
                </p>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openQuickEnquiry({
                      type: 'hotel',
                      title: hotel.name,
                      subtitle: `${hotel.city}, ${hotel.state} · ${telemetry.altitudeDisplay}`,
                      priceLabel: 'Partner Sanctuary Stay'
                    });
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Request Live Photo Deck</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Layout: Dossier & Room Tiers on Left, Booking Form on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Comprehensive Dossier (7 cols) */}
          <div className="lg:col-span-7 space-y-10">
            {/* Editorial Overview */}
            <div className="bg-[#FAF8F3] rounded-[32px] p-6 sm:p-8 border border-[#162620]/12 space-y-5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C85A32]" />
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold">
                  Himalayan Sanctuary Monograph
                </span>
              </div>

              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620] leading-snug">
                About {hotel.name}
              </h2>

              <p className="text-base sm:text-lg text-[#162620]/90 font-light leading-relaxed first-letter:font-serif-display first-letter:text-5xl first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:text-[#C85A32]">
                {hotel.description}
              </p>

              <div className="p-4 rounded-2xl bg-white border border-[#162620]/10 flex items-center gap-3 text-xs sm:text-sm text-[#4E5A55]">
                <MapPin className="w-5 h-5 text-[#B88B4A] shrink-0" />
                <span>
                  <strong>Geographic Orientation:</strong> {hotel.address || `${hotel.city}, ${hotel.state}`} ({telemetry.landmarkProximity}).
                </span>
              </div>
            </div>

            {/* Room Tiers & Accommodations */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                    Living Spaces
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                    Room Categories &amp; Suites
                  </h3>
                </div>
                <span className="font-mono-tech text-xs text-[#4E5A55]">
                  Select for Booking Consultation
                </span>
              </div>

              {selectionNotice && (
                <div className="p-3 rounded-xl bg-[#162620] text-[#E9D7B7] text-xs font-mono-tech flex items-center gap-2 border border-[#B88B4A]/40 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-[#B88B4A]" />
                  <span>{selectionNotice} — Form synchronized below.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {telemetry.roomHighlights.map((rh) => {
                  const isSelected = selectedRoomType === rh.tier;
                  return (
                    <div
                      key={rh.tier}
                      onClick={() => handleRoomSelect(rh.tier)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? 'bg-[#162620] text-[#F4F0E8] border-[#162620] shadow-md ring-2 ring-[#B88B4A]/50'
                          : 'bg-white text-[#162620] border-[#162620]/12 hover:border-[#B88B4A] hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className={`font-mono-tech text-[11px] uppercase font-bold tracking-wider ${isSelected ? 'text-[#B88B4A]' : 'text-[#C85A32]'}`}>
                            {rh.view}
                          </span>
                        </div>
                        <h4 className="font-serif-display text-xl leading-snug">
                          {rh.tier}
                        </h4>
                        <p className={`text-xs mt-1.5 leading-relaxed ${isSelected ? 'text-white/80' : 'text-[#4E5A55]'}`}>
                          {rh.description}
                        </p>
                      </div>

                      <div className={`pt-3 border-t text-xs font-mono-tech flex items-center justify-between ${isSelected ? 'border-white/15 text-[#B88B4A]' : 'border-[#162620]/10 text-[#162620]'}`}>
                        <span className="flex items-center gap-1.5">
                          <BedDouble className="w-3.5 h-3.5" />
                          <span>{isSelected ? 'Selected Tier' : 'Enquire for This Suite'}</span>
                        </span>
                        <CheckCircle2 className={`w-4 h-4 ${isSelected ? 'opacity-100 text-[#B88B4A]' : 'opacity-20'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sanctuary Amenities Grid */}
            <div className="bg-[#FAF8F3] rounded-[32px] p-6 sm:p-8 border border-[#162620]/12 space-y-4 shadow-sm">
              <div>
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-bold block mb-1">
                  FULL AMENITY INVENTORY
                </span>
                <h3 className="font-serif-display text-2xl text-[#162620]">
                  Sanctuary Amenities &amp; Services
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hotel.amenities.map((am) => (
                  <div
                    key={am}
                    className="p-3 rounded-xl bg-white border border-[#162620]/10 flex items-center gap-2.5 text-xs sm:text-sm text-[#162620]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Culinary & Dietary Protocols */}
            <div className="bg-[#FAF8F3] rounded-[32px] p-6 sm:p-8 border border-[#162620]/12 space-y-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#C85A32]" />
                <h3 className="font-serif-display text-2xl text-[#162620]">
                  Himalayan Dining &amp; Culinary Provisions
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
                {telemetry.culinaryTradition}. All partner sanctuaries accommodate customized dietary plans including pure vegetarian, Jain food preparation upon advance intimation, and freshly prepared organic local vegetables.
              </p>
              <div className="p-3.5 rounded-xl bg-white border border-[#162620]/10 flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#162620]">
                <span className="px-2.5 py-1 rounded-md bg-[#FAF8F3] border border-[#162620]/10">EP: Room Only</span>
                <span className="px-2.5 py-1 rounded-md bg-[#FAF8F3] border border-[#162620]/10">CP: Bed &amp; Breakfast</span>
                <span className="px-2.5 py-1 rounded-md bg-[#FAF8F3] border border-[#162620]/10">MAP: Modified American Plan</span>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Desk Reservation Form (5 cols) */}
          <div id="hotel-booking-form" ref={formRef} className="lg:col-span-5 sticky top-28 space-y-6">
            <SanctuaryBookingForm
              activeHotel={hotel}
              selectedRoomType={selectedRoomType}
              onSelectRoomType={(rt) => setSelectedRoomType(rt)}
            />

            {/* Quality Assurance Card */}
            <div className="p-5 rounded-2xl bg-[#162620] text-[#F4F0E8] border border-white/10 space-y-3 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-[#B88B4A] font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Pre-Arrival Verification Protocol</span>
              </div>
              <p className="text-xs text-[#F4F0E8]/80 leading-relaxed font-light">
                Direct telephone verification with hotel management before confirming your reservation to verify seasonal heating, room category, and road access.
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-tech text-white/70">
                <span>Bagdogra Desk: +91 8001247778</span>
                <span className="text-[#B88B4A]">Mon–Sat 8am–8pm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nearby Mountain Circuits & Expeditions */}
        {relatedDestination && (
          <section className="pt-8 border-t border-[#162620]/12 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                  REGIONAL BASECAMP CIRCUIT
                </span>
                <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                  Explore {hotel.city} &amp; Surrounding High Passes
                </h3>
              </div>

              <Link
                to={`/destinations/${relatedDestination.slug}`}
                className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase font-bold text-[#162620] hover:text-[#C85A32] transition-colors"
              >
                <span>View {relatedDestination.name} Dossier</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 sm:p-7 rounded-[32px] bg-[#FAF8F3] border border-[#162620]/12 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-sm">
              <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#162620]">
                <img
                  src={relatedDestination.image}
                  alt={relatedDestination.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 font-mono-tech text-xs text-[#B88B4A] mb-1">
                    <span>{relatedDestination.altitude}</span>
                    <span>·</span>
                    <span>Best Time: {relatedDestination.best_time}</span>
                  </div>
                  <h4 className="font-serif-display text-2xl text-[#162620]">{relatedDestination.name} Basecamp</h4>
                  <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed mt-2 font-light">
                    {relatedDestination.overview}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#162620]/10 flex flex-wrap gap-2">
                  {relatedDestination.attractions.slice(0, 4).map((att) => (
                    <span key={att} className="px-2.5 py-1 rounded-lg bg-white border border-[#162620]/10 text-xs font-mono-tech text-[#162620]">
                      {att}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Other Sanctuaries in Collection */}
        <section className="pt-8 border-t border-[#162620]/12 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                COMPLEMENTARY HIMALAYAN STAYS
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                More Partner Sanctuaries
              </h3>
            </div>
            <Link
              to="/hotels"
              className="font-mono-tech text-xs uppercase font-bold text-[#162620] hover:text-[#C85A32] transition-colors inline-flex items-center gap-1"
            >
              <span>View All 6 Stays</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherSanctuaries.map((other) => (
              <Link
                key={other.slug}
                to={`/hotels/${other.slug}`}
                className="group rounded-2xl overflow-hidden bg-[#FAF8F3] border border-[#162620]/12 hover:border-[#B88B4A] transition-all duration-300 p-4 space-y-3 shadow-sm hover:shadow-lg"
              >
                <div className="relative aspect-16/10 rounded-xl overflow-hidden bg-[#162620]">
                  <img
                    src={other.exterior_image}
                    alt={other.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 text-white font-mono-tech text-[10px]">
                    {other.city}
                  </div>
                </div>
                <div>
                  <h4 className="font-serif-display text-lg text-[#162620] group-hover:text-[#C85A32] transition-colors leading-tight">
                    {other.name}
                  </h4>
                  <p className="text-xs text-[#4E5A55] font-light mt-1 line-clamp-2">
                    {other.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#162620]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 flex items-center justify-between shadow-2xl">
        <div className="max-w-[60%]">
          <span className="font-serif-display text-sm text-[#F4F0E8] truncate block font-medium">
            {hotel.name}
          </span>
          <span className="font-mono-tech text-[10px] text-[#B88B4A] truncate block">
            {selectedRoomType} · {hotel.city}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            const formEl = document.getElementById('hotel-booking-form');
            if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
            else {
              openQuickEnquiry({
                type: 'hotel',
                title: hotel.name,
                subtitle: `${hotel.city}, ${hotel.state} · ${telemetry.altitudeDisplay}`,
                priceLabel: 'Partner Sanctuary Stay'
              });
            }
          }}
          className="cc-tactile-press min-h-[44px] px-5 py-2 rounded-xl bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold shadow-md cursor-pointer flex items-center gap-1.5"
        >
          <span>Reserve</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Fullscreen Photographic Gallery Modal */}
      <SanctuaryGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        hotel={hotel}
        initialIndex={galleryIndex}
      />
    </div>
  );
};
