import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  BedDouble,
  ArrowUpRight,
  Sparkles,
  Flame,
  Zap,
  Mountain,
  SlidersHorizontal,
  Compass,
  PhoneCall,
  Camera,
  Maximize2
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
import { SanctuaryGalleryModal } from '../components/hotels/SanctuaryGalleryModal';
import { PhotographicComparisonStudio } from '../components/hotels/PhotographicComparisonStudio';
import { SanctuaryJourneyNexus } from '../components/hotels/SanctuaryJourneyNexus';
import { triggerTactileFeedback } from '../components/motion/TactileFeedback';

// HotelsPage delegates resilient lead capture directly to submitEnquiry(payload)
export const handleDeskSanctuaryEnquiry = (payload: Parameters<typeof submitEnquiry>[0]) => submitEnquiry(payload);

export const HotelsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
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
  const [isSpotlightGalleryOpen, setIsSpotlightGalleryOpen] = useState(false);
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
        triggerTactileFeedback('switch');
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % HOTELS.length);
        triggerTactileFeedback('switch');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cities = [
    { label: 'All Regions', count: HOTELS.length, value: 'All' },
    { label: 'Gangtok', count: HOTELS.filter((h) => h.city === 'Gangtok').length, value: 'Gangtok' },
    { label: 'Darjeeling', count: HOTELS.filter((h) => h.city === 'Darjeeling').length, value: 'Darjeeling' },
    { label: 'Pelling', count: HOTELS.filter((h) => h.city === 'Pelling').length, value: 'Pelling' },
    { label: 'Namchi', count: HOTELS.filter((h) => h.city === 'Namchi').length, value: 'Namchi' }
  ];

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
        eyebrow="HOSPITALITY ATELIER · 6 VERIFIED MOUNTAIN PROPERTIES ACROSS SIKKIM & DARJEELING"
        title={<>Himalayan Mountain Sanctuaries &amp; <em className="italic text-[#E9D7B7]">Contracted Stays</em></>}
        description="Curated partner accommodations across Gangtok, Darjeeling, Pelling, and Namchi—selected for mountain views, regional hospitality, and direct pre-arrival telephone confirmation by our Bagdogra desk."
        image="/images/himalayas/pelling.jpg"
        imageAlt="Kanchenjunga mountain sunrise from luxury mountain sanctuary in Sikkim"
        telemetry="6 CONTRACTED SANCTUARIES · GANGTOK · DARJEELING · PELLING · NAMCHI"
        conciergePrompt="Recommend the best partner stay in Gangtok or Pelling with direct Kanchenjunga view"
      >
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {cities.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => {
                setSelectedCity(c.value);
                triggerTactileFeedback('switch');
              }}
              className={`cc-tactile-press min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold flex items-center gap-1.5 ${
                selectedCity === c.value
                  ? 'bg-[#C85A32] text-white border border-[#C85A32] shadow-sm'
                  : 'bg-[#080C0E]/70 border border-[#F4F0E8]/22 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              <span>{c.label}</span>
              <span className="text-[10px] opacity-75">({c.count})</span>
            </button>
          ))}
        </div>
      </CinematicPageMasthead>

      {/* Quality Assurance & Transparency Bar */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 pb-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs sm:text-sm text-[#4E5A55] shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B88B4A] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Contracted Partner Standard:</strong> Partner properties work directly with our Bagdogra operations desk. Seasonal heating schedules, power backups, and room categories are reconfirmed individually prior to guest arrival.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 font-mono-tech text-xs">
            <span className="px-3 py-1 rounded-full bg-[#162620] text-[#F4F0E8] font-semibold">
              6 Contracted Properties
            </span>
            <span className="px-3 py-1 rounded-full bg-[#B88B4A]/15 text-[#8C6D37] border border-[#B88B4A]/30 font-semibold">
              Zero Hidden Markups
            </span>
          </div>
        </div>
      </section>

      {/* Runway Lookbook Motion Feature */}
      <VellRunwayLookbook mode="hotels" />

      {/* SECTION 1: Sanctuary Spotlight Deck (Architectural Presentation) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#B88B4A]/15 text-[#8C6D37] border border-[#B88B4A]/30 font-mono-tech text-[10px] font-bold uppercase tracking-widest">
                PROPERTY 0{activeIndex + 1} OF 0{HOTELS.length}
              </span>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#C85A32] font-semibold">
                ARCHITECTURAL SPOTLIGHT
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#162620] leading-tight">
              {activeHotel.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5A55] font-mono-tech mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
              {activeHotel.address || `${activeHotel.city}, ${activeHotel.state}`} · {activeTelemetry.altitudeDisplay}
            </p>
          </div>

          {/* Perspective Viewport Toggle & Fullscreen Action */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <div className="inline-flex items-center p-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/14 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setViewMode('exterior');
                  triggerTactileFeedback('switch');
                }}
                className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  viewMode === 'exterior'
                    ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                    : 'text-[#4E5A55] hover:text-[#162620]'
                }`}
              >
                01 · Panoramic Vista
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('suite');
                  triggerTactileFeedback('switch');
                }}
                className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  viewMode === 'suite'
                    ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                    : 'text-[#4E5A55] hover:text-[#162620]'
                }`}
              >
                02 · Living Suite
              </button>
            </div>

            <button
              type="button"
              aria-label="Open spotlight visual archive"
              onClick={() => {
                setIsSpotlightGalleryOpen(true);
                triggerTactileFeedback('press');
              }}
              className="cc-tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#FAF8F3] hover:bg-[#162620] hover:text-white border border-[#162620]/14 text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span className="hidden sm:inline">Gallery (4 Views)</span>
            </button>
          </div>
        </div>

        {/* Main Cinematic Aperture Viewport */}
        <div className="rounded-[32px] overflow-hidden bg-[#080C0E] border border-[#162620]/14 relative shadow-2xl">
          <div
            onClick={() => {
              setIsSpotlightGalleryOpen(true);
              triggerTactileFeedback('press');
            }}
            className="relative h-[400px] sm:h-[540px] overflow-hidden group cursor-pointer"
          >
            <img
              src={currentDisplayImage}
              alt={`${activeHotel.name} - ${activeHotel.image_caption}`}
              width={currentImgMeta.imageWidth}
              height={currentImgMeta.imageHeight}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {/* Ambient Vignette & Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/95 via-[#080C0E]/30 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080C0E]/50 via-transparent to-transparent pointer-events-none" />

            {/* Click to expand hint */}
            <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[#E9D7B7] font-mono-tech text-xs flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
              <Camera className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Tap to Open Gallery</span>
            </div>

            {/* Floating Telemetry Strip in Hero */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
              <div className="max-w-xl space-y-2 pointer-events-auto">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-bold shadow-md">
                    {activeTelemetry.altitudeBandLabel}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-xs border border-white/10">
                    {activeHotel.category}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#F4F0E8]/90 drop-shadow-md leading-relaxed font-light">
                  {activeHotel.image_caption}
                </p>
              </div>

              <div className="flex items-center gap-3 pointer-events-auto">
                <Link
                  to={`/hotels/${activeHotel.slug}`}
                  className="cc-tactile-press inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md"
                >
                  <span>Read Monograph</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Scrubber Navigation Carousel */}
          <div className="p-4 sm:p-6 bg-[#162620] border-t border-white/10 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="flex items-center gap-3">
              {HOTELS.map((hotel, idx) => {
                const isActive = idx === activeIndex;
                const hTelem = getSanctuaryTelemetry(hotel.slug);
                return (
                  <button
                    key={hotel.slug}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      triggerTactileFeedback('switch');
                    }}
                    className={`cc-tactile-press text-left px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 border ${
                      isActive
                        ? 'bg-white/15 border-[#B88B4A] text-white shadow-md ring-1 ring-[#B88B4A]/50'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="text-[10px] font-mono-tech uppercase text-[#B88B4A] block font-bold">
                      0{idx + 1} · {hotel.city}
                    </span>
                    <span className="font-serif-display text-sm truncate block max-w-[140px] text-white">
                      {hotel.name}
                    </span>
                    <span className="text-[10px] font-mono-tech text-white/50 block">
                      {hTelem.altitudeDisplay}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length);
                  triggerTactileFeedback('switch');
                }}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#C85A32] text-white flex items-center justify-center transition-all cursor-pointer"
                aria-label="Previous property"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveIndex((prev) => (prev + 1) % HOTELS.length);
                  triggerTactileFeedback('switch');
                }}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#C85A32] text-white flex items-center justify-center transition-all cursor-pointer"
                aria-label="Next property"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Photographic Comparison Studio */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        <PhotographicComparisonStudio />
      </section>

      {/* SECTION 3: Sanctuary & Expedition Journey Nexus */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12">
        <SanctuaryJourneyNexus />
      </section>

      {/* SECTION 4: Curated 2-Column Property Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#162620]/12">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
              SANCTUARY PORTFOLIO ({filteredHotels.length})
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
              Partner Properties in {selectedCity === 'All' ? 'Sikkim & Darjeeling' : selectedCity}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#4E5A55]">
            <Compass className="w-4 h-4 text-[#B88B4A]" />
            <span>Interactive Multi-Perspective Explorer</span>
          </div>
        </div>

        {/* 2-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredHotels.map((hotel, idx) => (
            <SanctuaryCard
              key={hotel.slug}
              hotel={hotel}
              index={idx}
              isSelected={activeHotel.slug === hotel.slug}
              onSelect={() => {
                const targetIdx = HOTELS.findIndex((h) => h.slug === hotel.slug);
                if (targetIdx >= 0) setActiveIndex(targetIdx);
              }}
            />
          ))}
        </div>
      </section>

      {/* SECTION 5: Comparative Specifications & Quality Disclosures Matrix */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-20 overflow-hidden">
        <SanctuarySpecsMatrix />
      </section>

      {/* Fullscreen Spotlight Gallery Modal */}
      <SanctuaryGalleryModal
        isOpen={isSpotlightGalleryOpen}
        onClose={() => setIsSpotlightGalleryOpen(false)}
        hotel={activeHotel}
        initialIndex={viewMode === 'exterior' ? 0 : 1}
      />
    </div>
  );
};
