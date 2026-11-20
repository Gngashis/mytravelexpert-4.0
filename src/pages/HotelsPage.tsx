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
  Mountain
} from 'lucide-react';
import { HOTELS, COMPANY_INFO, buildWhatsAppUrl, slugify } from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { VellRunwayLookbook } from '../components/motionsites/VellRunwayLookbook';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { NotFoundPage } from './NotFoundPage';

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
          slugify(h.raw_slug) === normalizedSlug
      )
    : -1;

  if (normalizedSlug && matchingHotelIndex === -1) {
    return <NotFoundPage />;
  }

  const initialIdx = matchingHotelIndex >= 0 ? matchingHotelIndex : 0;
  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [viewMode, setViewMode] = useState<'exterior' | 'suite'>('exterior');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [, setTick] = useState(0);

  // Hotel Booking Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2 Guests');
  const [rooms, setRooms] = useState('1 Room');
  const [selectedRoomType, setSelectedRoomType] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hotelBookingError, setHotelBookingError] = useState('');
  const [submittedHotelBooking, setSubmittedHotelBooking] = useState<{ id: string; whatsappUrl: string; serverAccepted: boolean } | null>(null);

  useEffect(() => {
    if (normalizedSlug) {
      const idx = HOTELS.findIndex((h) => h.slug === normalizedSlug);
      if (idx >= 0) setActiveIndex(idx);
    }
  }, [normalizedSlug]);

  const activeHotel = HOTELS[activeIndex] || HOTELS[0];

  useEffect(() => {
    setSelectedRoomType(activeHotel.room_types?.[0] || 'Deluxe Room');
  }, [activeHotel]);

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
  const filteredHotels =
    selectedCity === 'All' ? HOTELS : HOTELS.filter((h) => h.city.toLowerCase() === selectedCity.toLowerCase());

  const nightsCount = (() => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn).getTime();
    const d2 = new Date(checkOut).getTime();
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  })();

  const handleHotelBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !checkIn || !checkOut) return;

    setIsSubmitting(true);
    setHotelBookingError('');
    submitEnquiry({
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType: 'hotel',
      itemTitle: `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`,
      destination: activeHotel.city,
      duration: `${nightsCount} Night(s)`,
      travelDate: checkIn,
      hotelTier: selectedRoomType || activeHotel.category,
      specialRequests: `Check-out: ${checkOut} | Rooms: ${rooms} | Guests: ${guests} | ${specialRequests || 'Standard booking'}`
    })
      .then((res) => {
        setIsSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedHotelBooking({
            id: res.leadId,
            whatsappUrl: res.whatsappUrl,
            serverAccepted: true
          });
        } else {
          setHotelBookingError(res.error || 'Server registration could not be confirmed. Please retry or contact our desk directly.');
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setHotelBookingError('Network error connecting to booking server. Please retry or WhatsApp our desk directly.');
      });
  };

  const currentDisplayImage = viewMode === 'suite' ? activeHotel.suite_image : activeHotel.exterior_image;
  const currentImgMeta = getImageMeta(currentDisplayImage);

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pt-28 pb-24">
      {/* Editorial Header */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-10 border-b border-[#162620]/14">
        <Breadcrumbs className="mb-4" />
        <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-2">
          Partner Hospitality Atelier · 6 Verified Sanctuaries Across Sikkim &amp; Darjeeling
        </span>
        <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[54px] leading-[1.06] text-[#162620]">
          {normalizedSlug
            ? `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`
            : 'Mountain Sanctuaries & Partner Stays'}
        </h1>
        <p className="text-base sm:text-lg text-[#4E5A55] mt-3 max-w-2xl font-light leading-relaxed">
          {normalizedSlug
            ? activeHotel.description
            : 'We partner exclusively with 6 verified properties across Gangtok, Darjeeling, Pelling, and Namchi. Each stay is selected for certified heating, generator resilience, valley panoramas, and authentic hospitality.'}
        </p>

        {/* Quality Assurance & Transparency Bar */}
        <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#4E5A55]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B88B4A] shrink-0" />
            <span>
              <strong>Contracted Partner Standard:</strong> Every property maintains active commercial partnership with our Bagdogra desk. Real-time suite photos and bathroom inspection videos are shared on WhatsApp prior to booking.
            </span>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-xs font-semibold shrink-0">
            6 Contracted Properties
          </span>
        </div>
      </section>

      {/* Runway Lookbook Motion Feature */}
      <VellRunwayLookbook mode="hotels" />

      {/* SECTION 2: SanctuaryPhotoDeck — High-Touch Editorial Presentation */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#B88B4A] font-semibold block mb-2">
              Sanctuary Photo Deck · High-Altitude Hospitality
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
              {activeHotel.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5A55] font-mono-tech mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
              {activeHotel.address || `${activeHotel.city}, ${activeHotel.state}`}
            </p>
          </div>

          {/* Perspective Viewport Toggle */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/14 self-start">
            <button
              type="button"
              onClick={() => setViewMode('exterior')}
              className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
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
              className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'suite'
                  ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                  : 'text-[#4E5A55] hover:text-[#162620]'
              }`}
            >
              02 · Suite &amp; Interiors
            </button>
          </div>
        </div>

        {/* Tactile Sanctuary Deck Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-[#FAF8F3] rounded-[32px] p-6 sm:p-10 border border-[#162620]/14 shadow-sm">
          {/* Main Visual Display */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative h-[380px] sm:h-[480px] rounded-2xl overflow-hidden bg-[#162620] border border-[#162620]/15 shadow-md group">
              <img
                src={currentDisplayImage}
                alt={`${activeHotel.name} — ${activeHotel.image_caption}`}
                width={currentImgMeta.imageWidth}
                height={currentImgMeta.imageHeight}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#162620]/85 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider">
                  {activeHotel.city} · {activeHotel.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs font-bold">
                  Verified Partner
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 text-[#F4F0E8]">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] block mb-1">
                  {activeHotel.image_caption}
                </span>
                <p className="text-xs sm:text-sm text-[#F4F0E8]/85 font-light">
                  Authentic inspection visuals dispatched directly via WhatsApp on consultation
                </p>
              </div>
            </div>

            {/* Navigation Carousel Dots & Controls */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length)}
                  className="w-10 h-10 rounded-full bg-white border border-[#162620]/14 flex items-center justify-center hover:bg-[#162620] hover:text-[#F4F0E8] transition-all cursor-pointer shadow-xs"
                  aria-label="Previous partner stay"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % HOTELS.length)}
                  className="w-10 h-10 rounded-full bg-white border border-[#162620]/14 flex items-center justify-center hover:bg-[#162620] hover:text-[#F4F0E8] transition-all cursor-pointer shadow-xs"
                  aria-label="Next partner stay"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55] ml-2">
                  Stay 0{activeIndex + 1} of 0{HOTELS.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleSavedPlace({
                    id: `hotel-${activeHotel.slug}`,
                    kind: 'hotel',
                    title: activeHotel.name,
                    subtitle: `${activeHotel.city}, ${activeHotel.state}`,
                    priceLabel: 'Partner Stay',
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
                <span>Save to Shortlist</span>
              </button>
            </div>
          </div>

          {/* Right Column: Detailed Property Dossier & Room Tiers */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                Property Dossier &amp; Specifications
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                {activeHotel.name}
              </h3>
              <p className="text-sm text-[#4E5A55] mt-2 leading-relaxed">
                {activeHotel.description}
              </p>
            </div>

            {/* Room Tier Selector */}
            {activeHotel.room_types && activeHotel.room_types.length > 0 && (
              <div className="space-y-2">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold block">
                  Select Room Category &amp; Plan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {activeHotel.room_types.map((rt) => {
                    const isSelected = selectedRoomType === rt;
                    return (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => setSelectedRoomType(rt)}
                        className={`min-h-[44px] p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#162620] text-[#F4F0E8] border-[#162620] shadow-sm font-semibold'
                            : 'bg-white text-[#162620] border-[#162620]/14 hover:border-[#162620]/40'
                        }`}
                      >
                        <BedDouble className={`w-3.5 h-3.5 ${isSelected ? 'text-[#B88B4A]' : 'text-[#4E5A55]'}`} />
                        <span className="block mt-1 leading-snug">{rt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Amenities Grid */}
            <div className="space-y-2">
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold block">
                Sanctuary Amenities ({activeHotel.amenities.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeHotel.amenities.map((am) => (
                  <span
                    key={am}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#162620]/10 text-xs text-[#162620]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#B88B4A]" />
                    <span>{am}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="pt-4 border-t border-[#162620]/12 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'hotel',
                    title: activeHotel.name,
                    subtitle: `${activeHotel.city}, ${activeHotel.state} · ${selectedRoomType}`,
                    priceLabel: 'Partner Stay'
                  })
                }
                className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Request Quotation for {activeHotel.name}</span>
              </button>

              <a
                href="#hotel-booking-form"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#162620] hover:bg-[#162620]/90 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all flex items-center justify-center gap-2"
              >
                <span>Reserve Room Directly ↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Filterable 6-Partner Catalogue + Direct Booking Form */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: All 6 Partner Properties */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
              All 6 Partner Properties
            </h2>

            {/* City Filters */}
            <div className="flex flex-wrap gap-2">
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs font-semibold transition cursor-pointer ${
                    selectedCity === c
                      ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                      : 'bg-[#FAF8F3] border border-[#162620]/14 text-[#162620] hover:border-[#162620]/40'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div id="hotel-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {filteredHotels.map((hotel) => {
              const idx = HOTELS.findIndex((x) => x.slug === hotel.slug);
              const isSelected = hotel.slug === activeHotel.slug;
              const imgMeta = getImageMeta(hotel.exterior_image);

              return (
                <div
                  key={hotel.slug}
                  onClick={() => {
                    setActiveIndex(idx);
                    navigate(`/hotels/${hotel.slug}`, { replace: true });
                  }}
                  className={`rounded-2xl overflow-hidden bg-white border transition-all cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/30 shadow-md'
                      : 'border-[#162620]/14 hover:border-[#162620]/40 shadow-sm'
                  }`}
                >
                  <div>
                    <div className="relative h-48 bg-[#162620] overflow-hidden">
                      <img
                        src={hotel.exterior_image}
                        alt={`${hotel.name} — ${hotel.image_caption}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#162620]/85 text-[#F4F0E8] font-mono-tech text-xs font-medium">
                        {hotel.city}, {hotel.state}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs font-bold">
                        Partner Stay
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono-tech text-xs uppercase font-bold text-[#C85A32] tracking-wider">
                          {hotel.category}
                        </span>
                        <span className="font-mono-tech text-xs text-[#B88B4A]">
                          EP / CP / MAP
                        </span>
                      </div>
                      <h3 className="font-serif-display text-2xl text-[#162620] leading-snug">{hotel.name}</h3>
                      <p className="text-xs sm:text-sm text-[#4E5A55] mt-1 line-clamp-2 leading-relaxed">{hotel.description}</p>

                      {hotel.room_types && hotel.room_types.length > 0 && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-mono-tech text-[#162620]">
                          <BedDouble className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                          <span className="truncate">{hotel.room_types.join(' · ')}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1 mt-3">
                        {hotel.amenities.slice(0, 3).map((am) => (
                          <span key={am} className="px-2 py-0.5 rounded bg-[#FAF8F3] border border-[#162620]/10 text-xs text-[#4E5A55]">
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[#FAF8F3] border-t border-[#162620]/10 flex items-center justify-between">
                    <div>
                      <span className="font-mono-tech text-xs font-bold text-[#162620] block uppercase tracking-wider">Verified Stay</span>
                      <span className="font-mono-tech text-xs text-[#4E5A55]">Room Inventory Guaranteed</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuickEnquiry({
                          type: 'hotel',
                          title: hotel.name,
                          subtitle: `${hotel.city}, ${hotel.state} · ${hotel.category}`,
                          priceLabel: 'Partner Stay'
                        });
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#162620] text-[#F4F0E8] hover:bg-[#C85A32] font-mono-tech text-xs uppercase font-bold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>Quote</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Direct Reservation Form (wiring to submitEnquiry) */}
        <div id="hotel-booking-form" className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl bg-[#FAF8F3] border border-[#162620]/14 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                Direct Desk Reservation
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                Reserve {activeHotel.name}
              </h3>
              <p className="text-xs text-[#4E5A55] mt-1 leading-relaxed">
                Direct booking support via our Bagdogra Operations Desk. No hidden platform markups.
              </p>
            </div>

            {submittedHotelBooking ? (
              <div className="p-6 rounded-2xl bg-white border border-[#162620]/14 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#162620] text-[#B88B4A] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif-display text-2xl text-[#162620]">Reservation Request Staged</h4>
                  <p className="font-mono-tech text-xs text-[#C85A32] mt-1">Reference: {submittedHotelBooking.id}</p>
                  <p className="text-xs text-[#4E5A55] mt-2 leading-relaxed">
                    Our Bagdogra operations coordinator is verifying room inventory at {activeHotel.name} for your dates.
                  </p>
                </div>
                <a
                  href={submittedHotelBooking.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#162620] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
                  <span>Confirm on WhatsApp Desk</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleHotelBookingSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                    Select Property
                  </label>
                  <select
                    value={activeHotel.slug}
                    onChange={(e) => {
                      const idx = HOTELS.findIndex((h) => h.slug === e.target.value);
                      if (idx >= 0) setActiveIndex(idx);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50 cursor-pointer"
                  >
                    {HOTELS.map((h) => (
                      <option key={h.slug} value={h.slug}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Check-In Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Check-Out Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Guests
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech text-[#162620] cursor-pointer"
                    >
                      <option value="1 Guest">1 Guest</option>
                      <option value="2 Guests">2 Guests</option>
                      <option value="3 Guests">3 Guests</option>
                      <option value="4+ Guests">4+ Guests</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Rooms
                    </label>
                    <select
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech text-[#162620] cursor-pointer"
                    >
                      <option value="1 Room">1 Room</option>
                      <option value="2 Rooms">2 Rooms</option>
                      <option value="3+ Rooms">3+ Rooms</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Phone (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                    Meal Plan &amp; Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="EP (Room Only), CP (Breakfast), MAP (Breakfast + Dinner), mountain view preference..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#162620]/14 text-xs text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                  />
                </div>

                {hotelBookingError && (
                  <p className="text-xs text-[#C85A32] font-mono-tech">{hotelBookingError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#162620] hover:bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-[#B88B4A]" />
                  <span>{isSubmitting ? 'Contacting Bagdogra Desk...' : 'Submit Sanctuary Reservation'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
