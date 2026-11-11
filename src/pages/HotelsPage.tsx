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
  Camera
} from 'lucide-react';
import { HOTELS, COMPANY_INFO, formatINR, buildWhatsAppUrl, slugify } from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace, saveSubmission } from '../data/storage';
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
  const [viewMode, setViewMode] = useState<'exterior' | 'specs'>('exterior');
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
  const [submittedHotelBooking, setSubmittedHotelBooking] = useState<{ id: string; whatsappUrl: string } | null>(null);

  useEffect(() => {
    if (normalizedSlug) {
      const idx = HOTELS.findIndex((h) => h.slug === normalizedSlug);
      if (idx >= 0) setActiveIndex(idx);
    }
  }, [normalizedSlug]);

  const activeHotel = HOTELS[activeIndex] || HOTELS[0];

  useEffect(() => {
    setSelectedRoomType(activeHotel.room_types?.[0] || 'Standard Double Room');
  }, [activeHotel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % HOTELS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const getRelativePositionClass = (idx: number) => {
    const total = HOTELS.length;
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    if (diff === 0) return 'vell-pos-0';
    if (diff === -1) return 'vell-pos--1';
    if (diff === 1) return 'vell-pos-1';
    if (diff === -2) return 'vell-pos--2';
    if (diff === 2) return 'vell-pos-2';
    return 'vell-pos-hidden';
  };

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

  const roomsCountNum = parseInt(rooms, 10) || 1;
  const roomTierSurplus = (() => {
    const rt = selectedRoomType.toLowerCase();
    if (rt.includes('suite')) return 1200;
    if (rt.includes('deluxe') || rt.includes('view') || rt.includes('valley')) return 600;
    return 0;
  })();
  const effectiveNightlyRate = activeHotel.price_current_inr + roomTierSurplus;
  const estimatedStayTotal = effectiveNightlyRate * nightsCount * roomsCountNum;

  const handleHotelBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !checkIn || !checkOut) return;

    const record = saveSubmission({
      type: 'hotel_booking',
      customerName: fullName,
      email,
      phone,
      subjectOrItem: `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`,
      amountLabel: `${formatINR(effectiveNightlyRate)}/night × ${nightsCount}N × ${rooms} = ${formatINR(estimatedStayTotal)}`,
      details: {
        hotelSlug: activeHotel.slug,
        city: `${activeHotel.city}, ${activeHotel.state}`,
        checkIn,
        checkOut,
        nights: nightsCount,
        guests,
        rooms,
        roomCategory: selectedRoomType,
        roomTierSurplusINR: formatINR(roomTierSurplus),
        tariffPerNightINR: formatINR(effectiveNightlyRate),
        estimatedTotalINR: formatINR(estimatedStayTotal),
        specialRequests: specialRequests || 'None'
      }
    });

    const waText = `Hello MyTravelExpert! I would like to book a hotel stay (Ref: ${record.id}):
• Property: ${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})
• Check-In: ${checkIn} | Check-Out: ${checkOut} (${nightsCount} Night/s)
• Rooms & Guests: ${rooms} (${selectedRoomType}) · ${guests}
• Rate: ${formatINR(effectiveNightlyRate)} /night${roomTierSurplus > 0 ? ` (includes ${formatINR(roomTierSurplus)} tier upgrade)` : ''} (Est. Total: ${formatINR(estimatedStayTotal)})
• Guest Name: ${fullName} (${phone})
• Notes: ${specialRequests || 'None'}`;

    setSubmittedHotelBooking({
      id: record.id,
      whatsappUrl: buildWhatsAppUrl(waText)
    });
  };

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pt-24 pb-24">
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-8">
        <Breadcrumbs className="mb-4" />
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#0D7A6F] font-bold block mb-2">
          PARTNER HOSPITALITY CATALOGUE · 6 PROPERTIES IN SIKKIM &amp; DARJEELING
        </span>
        <h1 className="font-serif-display text-4xl sm:text-6xl leading-[0.95] tracking-tight text-[#14211D]">
          {normalizedSlug
            ? `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`
            : 'Hotels & Mountain Stays in Sikkim and Darjeeling'}
        </h1>
        <p className="text-sm sm:text-base text-[#14211D]/80 mt-2 max-w-2xl">
          {normalizedSlug
            ? activeHotel.description
            : 'Compare 6 partner properties across Gangtok, Darjeeling, Pelling, and Namchi (₹2,500–₹3,800/night) with published room categories, amenities, and Bagdogra desk booking support.'}
        </p>

        {/* Ethical Transparency Banner */}
        <div className="mt-6 p-4 rounded-2xl bg-[#E2DBD0]/60 border border-[#14211D]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#14211D]/85">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#0D7A6F] shrink-0" />
            <span>
              <strong>Visual Transparency Notice:</strong> Property visuals showcase regional mountain architectural styles and room categories. Authentic real-time room photography and bathroom inspection videos are provided directly via WhatsApp before booking confirmation.
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#0D7A6F]/10 text-[#0D7A6F] font-mono-tech text-[10px] font-bold shrink-0">
            Verified Partner Stays
          </span>
        </div>
      </section>

      <VellRunwayLookbook mode="hotels" />

      {/* Interactive 3D Perspective Stage */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#0D7A6F] font-bold block mb-2">
              3D PROPERTY LOOKBOOK · REGIONAL VISTAS &amp; SUITE MOODS
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl leading-[0.95] tracking-tight text-[#14211D]">
              Sanctuaries of Sikkim &amp; Darjeeling
            </h2>
          </div>

          <div className="inline-flex items-center p-1.5 rounded-full bg-[#E2DBD0] border border-[#0D7A6F]/25 self-start">
            <button
              type="button"
              onClick={() => setViewMode('exterior')}
              className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer flex items-center ${
                viewMode === 'exterior'
                  ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm font-bold'
                  : 'text-[#14211D]/75 hover:text-[#14211D]'
              }`}
            >
              01 · Regional Vista Lookbook
            </button>
            <button
              type="button"
              onClick={() => setViewMode('specs')}
              className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer flex items-center ${
                viewMode === 'specs'
                  ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm font-bold'
                  : 'text-[#14211D]/75 hover:text-[#14211D]'
              }`}
            >
              02 · Valley &amp; Suite Mood
            </button>
          </div>
        </div>

        {/* 3D Perspective Stage + Slide-Over Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F3EFE6] rounded-[32px] p-6 sm:p-10 border border-[#14211D]/15 overflow-hidden shadow-sm">
          <div className="lg:col-span-7">
            <div className="vell-stage-wrapper h-[400px] sm:h-[460px] flex items-center justify-center relative select-none">
              {HOTELS.map((hotel, idx) => {
                const posClass = getRelativePositionClass(idx);
                const imgSrc = viewMode === 'specs' ? hotel.suite_image : hotel.exterior_image;
                const imgMeta = getImageMeta(imgSrc);
                return (
                  <div
                    key={hotel.slug}
                    onClick={() => {
                      setActiveIndex(idx);
                      navigate(`/hotels/${hotel.slug}`, { replace: true });
                    }}
                    className={`vell-carousel-item ${posClass} w-[260px] sm:w-[330px] h-[360px] sm:h-[430px] rounded-[24px] overflow-hidden shadow-2xl border-2 border-[#0D7A6F]/40 bg-[#0F2922]`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${hotel.name} — ${hotel.image_caption}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/30 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-[#0F2922]/80 backdrop-blur-md text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider">
                        {hotel.city}, {hotel.state}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#D96B27] text-white font-mono-tech text-[10px] font-bold">
                        {hotel.discount_label}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-[#FBF9F4]">
                      <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#0D7A6F] block bg-white/90 px-2 py-0.5 rounded w-fit mb-1 font-semibold">
                        {hotel.image_caption}
                      </span>
                      <h3 className="font-serif-display text-2xl leading-tight mt-0.5">{hotel.name}</h3>
                      {hotel.also_known_as && (
                        <p className="text-[11px] text-[#FBF9F4]/75">Also known as: {hotel.also_known_as}</p>
                      )}
                      <div className="mt-2 pt-2 border-t border-[#FBF9F4]/15 flex items-baseline justify-between">
                        <div>
                          <span className="font-mono-tech text-lg font-bold text-[#D96B27]">
                            {formatINR(hotel.price_current_inr)}
                          </span>
                          <span className="font-mono-tech text-xs line-through text-[#FBF9F4]/50 ml-1.5">
                            {formatINR(hotel.price_original_inr)}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[10px] text-[#FBF9F4]/80">/ night</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev - 1 + HOTELS.length) % HOTELS.length)}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0D7A6F]/30 flex items-center justify-center hover:bg-[#0D7A6F] hover:text-white transition cursor-pointer shadow-xs"
                aria-label="Previous property"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#14211D]">
                Property 0{activeIndex + 1} of 0{HOTELS.length} · Use ← / → Keys
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % HOTELS.length)}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0D7A6F]/30 flex items-center justify-center hover:bg-[#0D7A6F] hover:text-white transition cursor-pointer shadow-xs"
                aria-label="Next property"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Property Specification Card */}
          <div className="lg:col-span-5 bg-white rounded-[28px] p-6 sm:p-8 border border-[#14211D]/15 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E2DBD0] text-[#0F2922] font-mono-tech text-[10px] uppercase font-bold tracking-wider">
                    {activeHotel.category} · {activeHotel.city}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#D96B27] font-bold">
                    {activeHotel.discount_label}
                  </span>
                  {activeHotel.photos > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#0D7A6F]/15 text-[#0D7A6F] font-mono-tech text-[10px] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified Photos
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-[#D96B27]/15 text-[#D96B27] font-mono-tech text-[10px] font-semibold flex items-center gap-1">
                      <Camera className="w-3 h-3" />
                      Representative Visual
                    </span>
                  )}
                </div>
                <h3 className="font-serif-display text-3xl sm:text-4xl text-[#14211D] mt-1">{activeHotel.name}</h3>
                {activeHotel.address && (
                  <p className="text-xs text-[#14211D]/75 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0D7A6F] shrink-0" />
                    {activeHotel.address}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleSavedPlace({
                    id: `hotel-${activeHotel.slug}`,
                    kind: 'hotel',
                    title: activeHotel.name,
                    subtitle: `${activeHotel.city}, ${activeHotel.state}`,
                    priceLabel: `${formatINR(effectiveNightlyRate)} /night`,
                    slugOrLink: `/hotels/${activeHotel.slug}`,
                    image: activeHotel.exterior_image
                  });
                  setTick((t) => t + 1);
                }}
                className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center border transition cursor-pointer shrink-0 ${
                  isPlaceSaved(`hotel-${activeHotel.slug}`)
                    ? 'bg-[#D96B27] text-white border-[#D96B27]'
                    : 'bg-[#FBF9F4] text-[#14211D] border-[#14211D]/20 hover:border-[#D96B27]'
                }`}
                aria-label="Save hotel"
              >
                <Bookmark className="w-4 h-4 fill-current" />
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-[#F3EFE6] border border-[#14211D]/10 text-[11px] font-mono-tech text-[#0D7A6F] flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 shrink-0 text-[#D96B27]" />
              <span>{activeHotel.image_caption} (Authentic room photos sent via WhatsApp on enquiry)</span>
            </div>

            <p className="text-sm text-[#14211D]/85 leading-relaxed">{activeHotel.description}</p>

            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold block mb-2">
                PUBLISHED AMENITIES ({activeHotel.amenities.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeHotel.amenities.map((am) => (
                  <span
                    key={am}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FBF9F4] border border-[#14211D]/10 text-xs text-[#14211D]"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#0D7A6F]" />
                    {am}
                  </span>
                ))}
              </div>
            </div>

            {activeHotel.room_types && activeHotel.room_types.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold">
                    SELECT ROOM TIER &amp; AMBIENCE
                  </span>
                  {roomTierSurplus > 0 && (
                    <span className="font-mono-tech text-[10px] text-[#D96B27] font-semibold">
                      +{formatINR(roomTierSurplus)}/night upgrade applied
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeHotel.room_types.map((rt) => {
                    const isSelected = selectedRoomType === rt;
                    const tierExtra = rt.toLowerCase().includes('suite') ? 1200 : (rt.toLowerCase().includes('deluxe') || rt.toLowerCase().includes('view') ? 600 : 0);
                    return (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => setSelectedRoomType(rt)}
                        className={`min-h-[46px] p-2.5 rounded-xl border text-left text-xs transition cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#0F2922] text-[#FBF9F4] border-[#0F2922] shadow-sm'
                            : 'bg-[#FBF9F4] text-[#14211D] border-[#14211D]/15 hover:border-[#0D7A6F]'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <BedDouble className={`w-3.5 h-3.5 ${isSelected ? 'text-[#D96B27]' : 'text-[#0D7A6F]'}`} />
                          {tierExtra > 0 && (
                            <span className={`font-mono text-[9px] ${isSelected ? 'text-[#D96B27]' : 'text-[#0D7A6F]'}`}>
                              +{formatINR(tierExtra)}
                            </span>
                          )}
                        </div>
                        <span className="font-medium block mt-1 leading-snug">{rt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#14211D]/10 flex items-center justify-between gap-2">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/60 block">
                  EFFECTIVE TARIFF
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tech text-2xl font-bold text-[#14211D]">
                    {formatINR(effectiveNightlyRate)}
                  </span>
                  <span className="font-mono-tech text-xs line-through text-[#14211D]/40">
                    {formatINR(activeHotel.price_original_inr + roomTierSurplus)}
                  </span>
                  <span className="font-mono-tech text-xs text-[#14211D]/70">/ night</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'hotel',
                      title: activeHotel.name,
                      subtitle: `${activeHotel.city}, ${activeHotel.state} · ${selectedRoomType}`,
                      priceLabel: `${formatINR(effectiveNightlyRate)} /night`
                    })
                  }
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#D96B27] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold hover:brightness-110 transition cursor-pointer flex items-center"
                >
                  Quick Quote
                </button>
                <a
                  href="#hotel-booking-form"
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#0D7A6F] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold hover:brightness-110 transition flex items-center"
                >
                  Reserve ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Catalogue Grid + Hotel Booking Form */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-display text-3xl text-[#14211D]">All 6 Partner Properties</h2>
            <div className="flex flex-wrap gap-2">
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs transition cursor-pointer flex items-center ${
                    selectedCity === c
                      ? 'bg-[#0D7A6F] text-white font-bold'
                      : 'bg-[#F3EFE6] border border-[#14211D]/15 text-[#14211D] hover:bg-[#E2DBD0]'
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
                  className={`rounded-[24px] overflow-hidden bg-white border-2 transition cursor-pointer flex flex-col justify-between ${
                    isSelected ? 'border-[#0D7A6F] ring-4 ring-[#0D7A6F]/20 shadow-xl' : 'border-[#14211D]/15 hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="relative h-48 bg-[#0F2922]">
                      <img
                        src={hotel.exterior_image}
                        alt={`${hotel.name} — ${hotel.image_caption}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-[10px]">
                        {hotel.city}, {hotel.state}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#D96B27] text-white font-mono-tech text-[10px] font-bold">
                        {hotel.discount_label}
                      </span>
                      <span className="absolute bottom-2.5 left-3 right-3 font-mono-tech text-[9.5px] text-[#0D7A6F] bg-white/90 px-2 py-0.5 rounded w-fit truncate font-semibold">
                        {hotel.image_caption}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono-tech text-[10px] uppercase font-bold text-[#0D7A6F] tracking-wider">
                          {hotel.category}
                        </span>
                        <span className="font-mono-tech text-[10px] text-[#D96B27] font-semibold">
                          EP / CP / MAP Available
                        </span>
                      </div>
                      <h3 className="font-serif-display text-xl text-[#14211D]">{hotel.name}</h3>
                      <p className="text-xs text-[#14211D]/75 mt-1 line-clamp-2">{hotel.description}</p>

                      {hotel.room_types && hotel.room_types.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-mono-tech text-[#14211D]/85">
                          <BedDouble className="w-3.5 h-3.5 text-[#0D7A6F] shrink-0" />
                          <span className="truncate">Rooms: {hotel.room_types.join(' · ')}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1 mt-3">
                        {hotel.amenities.slice(0, 4).map((am) => (
                          <span key={am} className="px-2 py-0.5 rounded bg-[#FBF9F4] border border-[#14211D]/10 text-[10px] text-[#14211D]">
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 bg-[#F3EFE6] border-t border-[#14211D]/10 flex items-center justify-between">
                    <div>
                      <span className="font-mono-tech text-lg font-bold text-[#14211D]">{formatINR(hotel.price_current_inr)}</span>
                      <span className="font-mono-tech text-xs line-through text-[#14211D]/45 ml-1.5">
                        {formatINR(hotel.price_original_inr)}
                      </span>
                      <span className="font-mono-tech text-[10px] text-[#14211D]/65"> / night</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openQuickEnquiry({
                            type: 'hotel',
                            title: hotel.name,
                            subtitle: `${hotel.city}, ${hotel.state} · ${hotel.category}`,
                            priceLabel: `${formatINR(hotel.price_current_inr)} /night`
                          });
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-full bg-[#D96B27] text-white font-mono-tech text-[11px] uppercase font-bold hover:brightness-110 transition cursor-pointer flex items-center"
                      >
                        Book Stay
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Partner Hotel Booking Form */}
        <div className="lg:col-span-5" id="hotel-booking-form">
          <div className="sticky top-28 bg-white rounded-[28px] p-6 sm:p-8 border border-[#14211D]/15 shadow-xl">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold block">
              PARTNER HOTEL BOOKING DESK
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl mt-1 text-[#14211D]">Reserve {activeHotel.name}</h2>
            <p className="text-xs text-[#14211D]/75 mt-0.5">
              {activeHotel.city}, {activeHotel.state} · Base Rate:{' '}
              <strong>{formatINR(effectiveNightlyRate)}/night</strong>
              {roomTierSurplus > 0 && <span className="text-[#D96B27]"> (incl. {formatINR(roomTierSurplus)} tier upgrade)</span>}
            </p>

            {submittedHotelBooking ? (
              <div className="space-y-4 mt-6">
                <div className="p-4 rounded-2xl bg-[#E2DBD0]/60 border border-[#0D7A6F]">
                  <div className="flex items-center gap-2 text-[#0D7A6F] font-mono-tech text-xs uppercase font-bold mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    Stay Enquiry Prepared · Ref {submittedHotelBooking.id}
                  </div>
                  <p className="text-xs text-[#14211D]">
                    Your stay enquiry for <strong>{activeHotel.name}</strong> ({selectedRoomType}) is prepared. Send it via WhatsApp to verify live room availability and request meal plans.
                  </p>
                </div>
                <a
                  href={submittedHotelBooking.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#0D7A6F] text-white text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Send Enquiry via WhatsApp ({COMPANY_INFO.phone_display})
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedHotelBooking(null)}
                  className="w-full min-h-[44px] py-2 text-xs font-mono-tech text-[#14211D]/70 hover:text-[#14211D] cursor-pointer flex items-center justify-center"
                >
                  Modify Details
                </button>
              </div>
            ) : (
              <form onSubmit={handleHotelBookingSubmit} className="space-y-4 mt-5">
                <div>
                  <label htmlFor="hotel-property-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                    Select Property
                  </label>
                  <select
                    id="hotel-property-select"
                    aria-label="Select Property"
                    value={activeHotel.slug}
                    onChange={(e) => {
                      const idx = HOTELS.findIndex((h) => h.slug === e.target.value);
                      if (idx >= 0) setActiveIndex(idx);
                    }}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm font-medium text-[#14211D]"
                  >
                    {HOTELS.map((h) => (
                      <option key={h.slug} value={h.slug}>
                        {h.name} ({h.city}) — {formatINR(h.price_current_inr)}/night
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hotel-guest-fullname" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="hotel-guest-fullname"
                    aria-label="Full Name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Guest full name"
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-guest-email" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="hotel-guest-email"
                      aria-label="Email Address"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="hotel-guest-phone" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="hotel-guest-phone"
                      aria-label="Phone Number"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-check-in-input" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Check In *
                    </label>
                    <input
                      id="hotel-check-in-input"
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="hotel-check-out-input" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Check Out *
                    </label>
                    <input
                      id="hotel-check-out-input"
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-guests-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Guests
                    </label>
                    <select
                      id="hotel-guests-select"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    >
                      {['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5+ Guests'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hotel-rooms-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                      Rooms
                    </label>
                    <select
                      id="hotel-rooms-select"
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                    >
                      {['1 Room', '2 Rooms', '3 Rooms', '4+ Rooms'].map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="hotel-guest-requests" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/80 mb-1 font-bold">
                    Special Requests
                  </label>
                  <textarea
                    rows={2}
                    id="hotel-guest-requests"
                    aria-label="Special Requests"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Kanchenjunga view room, extra mattress, early check-in..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm text-[#14211D]"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#F3EFE6] border border-[#14211D]/10 flex items-center justify-between">
                  <span className="font-mono-tech text-xs text-[#14211D]">
                    {nightsCount} Night(s) × {rooms} ({selectedRoomType})
                  </span>
                  <span className="font-mono-tech text-base font-bold text-[#0D7A6F]">{formatINR(estimatedStayTotal)}</span>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-[#D96B27] text-white font-mono-tech text-xs uppercase tracking-widest font-bold hover:brightness-110 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Prepare Stay Enquiry ({formatINR(effectiveNightlyRate)}/night)</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Connected Tour Packages, Destinations & Transfers */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
        <div className="rounded-3xl bg-[#F3EFE6] border border-[#14211D]/15 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-sm">
          <Link to="/packages" className="p-4 rounded-2xl bg-white border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono-tech text-[10px] uppercase text-[#0D7A6F] font-bold">16 Tour Circuits</span>
            <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Himalayan Tour Packages</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Combine stays with 2N/3D to 6N/7D Sikkim, Darjeeling &amp; Bhutan packages.</p>
          </Link>
          <Link to="/destinations" className="p-4 rounded-2xl bg-white border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono-tech text-[10px] uppercase text-[#0D7A6F] font-bold">12 Destinations</span>
            <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Sikkim &amp; Darjeeling Guides</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Explore Gangtok, Darjeeling, Pelling, Namchi, Lachung, and Zuluk.</p>
          </Link>
          <Link to="/taxi" className="p-4 rounded-2xl bg-white border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono-tech text-[10px] uppercase text-[#0D7A6F] font-bold">17 Hill Vehicles</span>
            <h3 className="font-serif-display text-xl text-[#14211D] mt-1">IXB &amp; NJP Airport Transfers</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Book point-to-point mountain cabs from Bagdogra and NJP to your hotel.</p>
          </Link>
          <Link to="/contact" className="p-4 rounded-2xl bg-white border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono-tech text-[10px] uppercase text-[#0D7A6F] font-bold">Direct Support</span>
            <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Contact Bagdogra Travel Desk</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Request actual room photos, group rates, or custom MAP meal plans.</p>
          </Link>
        </div>
      </section>
    </div>
  );
};
