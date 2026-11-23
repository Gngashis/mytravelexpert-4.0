import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  BedDouble,
  ArrowUpRight,
  Camera,
  Sparkles,
  Flame,
  Zap,
  Coffee,
  Mountain,
  SlidersHorizontal
} from 'lucide-react';
import { HOTELS, COMPANY_INFO, buildWhatsAppUrl, slugify, HotelProperty } from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { CinematicPageMasthead } from '../components/layout/CinematicPageMasthead';
import { VellRunwayLookbook } from '../components/motionsites/VellRunwayLookbook';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { NotFoundPage } from './NotFoundPage';
import { getSanctuaryTelemetry, SANCTUARY_TELEMETRY } from '../components/hotels/sanctuaryData';
import { SanctuaryCard } from '../components/hotels/SanctuaryCard';
import { SanctuarySpecsMatrix } from '../components/hotels/SanctuarySpecsMatrix';
import { SanctuaryBookingForm } from '../components/hotels/SanctuaryBookingForm';
import { SanctuaryDetailMonograph } from '../components/hotels/SanctuaryDetailMonograph';

// HotelsPage delegates resilient lead capture directly to submitEnquiry(payload)
export const handleDeskSanctuaryEnquiry = (payload: Parameters<typeof submitEnquiry>[0]) => submitEnquiry(payload);

export const HotelsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const normalizedSlug = slug ? slugify(decodeURIComponent(slug)) : undefined;

  const matchingHotelIndex = normalizedSlug
    ? HOTELS.findIndex(
        (h) =>
          h.slug === normalizedSlug ||
          h.canonical_slug === normalizedSlug ||
          slugify(h.canonical_slug) === normalizedSlug ||
          slugify(h.raw_slug) === normalizedSlug ||
          (normalizedSlug === 'divine-peeling-veg-viewpoint' && (h.canonical_slug === 'divine-the-celeste' || h.slug === 'divine-pelling-veg-viewpoint'))
      )
    : -1;

  if (normalizedSlug && matchingHotelIndex === -1) {
    return <NotFoundPage />;
  }

  // If a specific hotel slug is requested in the URL, render the dedicated luxury Monograph!
  if (normalizedSlug && matchingHotelIndex >= 0) {
    const targetHotel = HOTELS[matchingHotelIndex];
    return <SanctuaryDetailMonograph hotel={targetHotel} />;
  }

  // Otherwise, render the Elevated Himalayan Sanctuary Atelier Index View
  return <SanctuaryIndexView />;
};

const SanctuaryIndexView: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'exterior' | 'suite'>('exterior');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedAltitudeBand, setSelectedAltitudeBand] = useState<string>('All');
  const [, setTick] = useState(0);

  const activeHotel = HOTELS[activeIndex] || HOTELS[0];
  const activeTelemetry = getSanctuaryTelemetry(activeHotel.slug);

  // Keyboard navigation for active showcase
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % HOTELS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cities = ['All', 'Gangtok', 'Darjeeling', 'Pelling', 'Namchi'];
  const altitudeBands = [
    { id: 'All', label: 'All Altitudes (6)' },
    { id: 'glacial-ridge', label: 'Glacial Ridges 6,500+ ft' },
    { id: 'capital-ridge', label: 'Capital Ridges 5,200–5,500 ft' },
    { id: 'sacred-valley', label: 'Sacred Valleys 4,300 ft' }
  ];

  const filteredHotels = HOTELS.filter((h) => {
    const matchesCity = selectedCity === 'All' || h.city.toLowerCase() === selectedCity.toLowerCase();
    const telem = SANCTUARY_TELEMETRY[h.canonical_slug] || SANCTUARY_TELEMETRY[h.slug];
    const matchesBand = selectedAltitudeBand === 'All' || telem?.altitudeBand === selectedAltitudeBand;
    return matchesCity && matchesBand;
  });

  const currentDisplayImage = viewMode === 'suite' ? activeHotel.suite_image : activeHotel.exterior_image;
  const currentImgMeta = getImageMeta(currentDisplayImage);

  return (
    <div className="min-h-screen bg-[#F4F0E8] cc-parchment-grain text-[#162620] pb-24">
      {/* Masthead */}
      <CinematicPageMasthead
        eyebrow="Partner Hospitality Atelier · 6 Verified Sanctuaries Across Sikkim & Darjeeling"
        title={<>Himalayan Mountain Sanctuaries &amp; <em className="italic text-[#E9D7B7]">Partner Stays</em></>}
        description="Curated partner accommodations across Gangtok, Darjeeling, Pelling, and Namchi—selected for mountain views, regional hospitality, and direct pre-arrival confirmation by our Bagdogra desk."
        image="/images/himalayas/pelling.jpg"
        imageAlt="Kanchenjunga mountain sunrise from luxury mountain sanctuary in Sikkim"
        telemetry="6 CONTRACTED SANCTUARIES · GANGTOK · DARJEELING · PELLING · NAMCHI"
        conciergePrompt="Recommend the best partner stay in Gangtok or Pelling with direct Kanchenjunga view"
      >
        <div className="flex flex-wrap gap-2 pt-2">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCity(c)}
              className={`cc-tactile-press min-h-[40px] px-4 py-1.5 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                selectedCity === c
                  ? 'bg-[#C85A32] text-white border border-[#C85A32] shadow-sm'
                  : 'bg-[#080C0E]/70 border border-[#F4F0E8]/22 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </CinematicPageMasthead>

      {/* Quality Assurance & Transparency Bar */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 pb-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#4E5A55] shadow-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B88B4A] shrink-0" />
            <span>
              <strong>Contracted Partner Standard:</strong> Partner properties work directly with our Bagdogra operations desk. Seasonal heating provisions, power backups, and room categories are reconfirmed individually prior to guest arrival.
            </span>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-xs font-semibold shrink-0">
            6 Contracted Properties
          </span>
        </div>
      </section>

      {/* Runway Lookbook Motion Feature */}
      <VellRunwayLookbook mode="hotels" />

      {/* SECTION 1: Sanctuary Spotlight Deck (Tactile Photo Deck) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#B88B4A] font-bold block mb-2">
              SANCTUARY SPOTLIGHT DECK · ARCHITECTURAL PRESENTATION
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
              {activeHotel.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5A55] font-mono-tech mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
              {activeHotel.address || `${activeHotel.city}, ${activeHotel.state}`} · {activeTelemetry.altitudeDisplay}
            </p>
          </div>

          {/* Perspective Viewport Toggle */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/14 self-start shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('exterior')}
              className={`min-h-[40px] px-5 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'exterior'
                  ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                  : 'text-[#4E5A55] hover:text-[#162620]'
              }`}
            >
              01 · Panoramic Vista
            </button>
            <button
              type="button"
              onClick={() => setViewMode('suite')}
              className={`min-h-[40px] px-5 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'suite'
                  ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                  : 'text-[#4E5A55] hover:text-[#162620]'
              }`}
            >
              02 · Living Suite
            </button>
          </div>
        </div>

        {/* 2-Column Split: Showcase Frame on Left, Telemetry & Actions on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Viewport Photo Frame (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative h-[380px] sm:h-[480px] rounded-3xl overflow-hidden bg-[#162620] border border-[#162620]/14 shadow-xl">
              <img
                src={currentDisplayImage}
                alt={`${activeHotel.name} — ${currentImgMeta.imageAlt}`}
                width={currentImgMeta.imageWidth}
                height={currentImgMeta.imageHeight}
                className="w-full h-full object-cover transition-all duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-transparent pointer-events-none" />

              {/* Plaque on bottom */}
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 pointer-events-none">
                <div className="bg-[#162620]/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 max-w-md pointer-events-auto">
                  <span className="font-mono-tech text-[10px] uppercase font-bold text-[#B88B4A] block mb-0.5">
                    {viewMode === 'suite' ? 'Interior Living Suite' : 'Exterior Facade & Ridge Horizon'}
                  </span>
                  <p className="text-xs text-[#F4F0E8] leading-tight line-clamp-2">
                    {activeHotel.image_caption}
                  </p>
                </div>

                {/* Keyboard Indicator */}
                <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white/80 font-mono-tech text-[11px] pointer-events-auto">
                  ← → Keys Navigate
                </span>
              </div>
            </div>

            {/* Carousel Navigation Strip */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F3] border border-[#162620]/12">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length)}
                  className="w-10 h-10 rounded-xl bg-white border border-[#162620]/14 hover:bg-[#162620] hover:text-[#F4F0E8] transition flex items-center justify-center cursor-pointer shadow-sm"
                  aria-label="Previous Sanctuary"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % HOTELS.length)}
                  className="w-10 h-10 rounded-xl bg-white border border-[#162620]/14 hover:bg-[#162620] hover:text-[#F4F0E8] transition flex items-center justify-center cursor-pointer shadow-sm"
                  aria-label="Next Sanctuary"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <span className="font-mono-tech text-xs text-[#4E5A55] ml-2">
                  Sanctuary 0{activeIndex + 1} of 0{HOTELS.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleSavedPlace({
                      id: `hotel-${activeHotel.slug}`,
                      kind: 'hotel',
                      title: activeHotel.name,
                      subtitle: `${activeHotel.city}, ${activeHotel.state}`,
                      priceLabel: 'Partner Sanctuary Stay',
                      slugOrLink: `/hotels/${activeHotel.slug}`,
                      image: activeHotel.exterior_image
                    });
                    setTick((t) => t + 1);
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full border transition-all cursor-pointer font-mono-tech text-xs uppercase tracking-wider flex items-center gap-1.5 ${
                    isPlaceSaved(`hotel-${activeHotel.slug}`)
                      ? 'bg-[#C85A32] text-white border-[#C85A32]'
                      : 'bg-white text-[#162620] border-[#162620]/14 hover:border-[#162620]/40'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>{isPlaceSaved(`hotel-${activeHotel.slug}`) ? 'Saved' : 'Save'}</span>
                </button>

                <Link
                  to={`/hotels/${activeHotel.slug}`}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#162620] hover:bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-bold transition flex items-center gap-1"
                >
                  <span>Monograph</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Architectural Dossier & Quick Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl bg-[#FAF8F3] border border-[#162620]/12 space-y-4 shadow-sm">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32] font-bold block mb-1">
                PROPERTY OVERVIEW · {activeTelemetry.altitudeBandLabel}
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                {activeHotel.name}
              </h3>
              <p className="text-sm text-[#4E5A55] leading-relaxed font-light">
                {activeHotel.description}
              </p>

              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 font-mono-tech text-xs">
                <div className="p-3 rounded-xl bg-white border border-[#162620]/10">
                  <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1">Mountain View</span>
                  <p className="truncate text-[#162620]">{activeTelemetry.mountainVista}</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#162620]/10">
                  <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1">Elevation</span>
                  <p className="truncate text-[#162620]">{activeTelemetry.altitudeDisplay}</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#162620]/10">
                  <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1">Heating</span>
                  <p className="truncate text-[#162620]">{activeTelemetry.heatingSystem.split('&')[0]}</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#162620]/10">
                  <span className="text-[#B88B4A] block uppercase font-bold text-[10px] mb-1">Cuisine</span>
                  <p className="truncate text-[#162620]">{activeTelemetry.culinaryTradition.split('&')[0]}</p>
                </div>
              </div>

              {/* Room Tiers */}
              {activeHotel.room_types && activeHotel.room_types.length > 0 && (
                <div className="pt-2">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold block mb-2">
                    Room Categories Available
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeHotel.room_types.map((rt) => (
                      <span
                        key={rt}
                        className="px-3 py-1 rounded-lg bg-white border border-[#162620]/10 text-xs font-mono-tech text-[#162620]"
                      >
                        {rt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action */}
              <div className="pt-4 border-t border-[#162620]/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const formEl = document.getElementById('hotel-booking-form');
                    formEl?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#162620] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm"
                >
                  Reserve This Sanctuary
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'hotel',
                      title: activeHotel.name,
                      subtitle: `${activeHotel.city}, ${activeHotel.state} · ${activeTelemetry.altitudeDisplay}`,
                      priceLabel: 'Partner Sanctuary Stay'
                    })
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#162620]/14 hover:border-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-semibold transition"
                >
                  Instant Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: All 6 Partner Sanctuaries Grid & Reservation Desk */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 pb-16">
        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#162620]/14">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
              CONTRACTED HIMALAYAN HOSPITALITY
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
              The Sanctuary Collection ({filteredHotels.length})
            </h2>
          </div>

          {/* Altitude Band & City Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {altitudeBands.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => setSelectedAltitudeBand(band.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs font-semibold transition cursor-pointer ${
                  selectedAltitudeBand === band.id
                    ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                    : 'bg-[#FAF8F3] border border-[#162620]/14 text-[#162620] hover:border-[#162620]/40'
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Split: Cards Grid (7 cols) + Sticky Direct Desk Reservation Form (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Sanctuary Cards Grid */}
          <div className="lg:col-span-7 space-y-6">
            <div id="hotel-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredHotels.map((hotel) => {
                const isSelected = hotel.slug === activeHotel.slug;
                const idx = HOTELS.findIndex((x) => x.slug === hotel.slug);
                return (
                  <SanctuaryCard
                    key={hotel.slug}
                    hotel={hotel}
                    isSelected={isSelected}
                    onSelect={() => setActiveIndex(idx)}
                  />
                );
              })}
            </div>
          </div>

          {/* Right: Direct Desk Reservation Form */}
          <div id="hotel-booking-form" className="lg:col-span-5 sticky top-28">
            <SanctuaryBookingForm
              activeHotel={activeHotel}
              onSelectHotel={(slug) => {
                const idx = HOTELS.findIndex((h) => h.slug === slug);
                if (idx >= 0) setActiveIndex(idx);
              }}
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: Sanctuary Specifications & Winter Resilience Matrix */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 pb-16">
        <SanctuarySpecsMatrix />
      </section>
    </div>
  );
};
