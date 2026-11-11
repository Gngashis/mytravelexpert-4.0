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

  if (normalizedSlug && !HOTELS.some((h) => h.slug === normalizedSlug)) {
    return <NotFoundPage />;
  }

  const initialIdx = normalizedSlug ? Math.max(0, HOTELS.findIndex((h) => h.slug === normalizedSlug)) : 0;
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
  const estimatedStayTotal = activeHotel.price_current_inr * nightsCount * roomsCountNum;

  const handleHotelBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !checkIn || !checkOut) return;

    const record = saveSubmission({
      type: 'hotel_booking',
      customerName: fullName,
      email,
      phone,
      subjectOrItem: `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`,
      amountLabel: `${formatINR(activeHotel.price_current_inr)}/night × ${nightsCount}N × ${rooms} = ${formatINR(estimatedStayTotal)}`,
      details: {
        hotelSlug: activeHotel.slug,
        city: `${activeHotel.city}, ${activeHotel.state}`,
        checkIn,
        checkOut,
        nights: nightsCount,
        guests,
        rooms,
        roomCategory: selectedRoomType,
        tariffPerNightINR: formatINR(activeHotel.price_current_inr),
        estimatedTotalINR: formatINR(estimatedStayTotal),
        specialRequests: specialRequests || 'None'
      }
    });

    const waText = `Hello MyTravelExpert! I would like to book a hotel stay (Ref: ${record.id}):
• Property: ${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})
• Check-In: ${checkIn} | Check-Out: ${checkOut} (${nightsCount} Night/s)
• Rooms & Guests: ${rooms} (${selectedRoomType}) · ${guests}
• Published Rate: ${formatINR(activeHotel.price_current_inr)} /night (Est. Total: ${formatINR(estimatedStayTotal)})
• Guest Name: ${fullName} (${phone})
• Notes: ${specialRequests || 'None'}`;

    setSubmittedHotelBooking({
      id: record.id,
      whatsappUrl: buildWhatsAppUrl(waText)
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#153D35] pt-24 pb-24">
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-8">
        <Breadcrumbs className="mb-4" />
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#087F5B] font-bold block mb-2">
          PARTNER HOSPITALITY CATALOGUE · 6 PROPERTIES IN SIKKIM &amp; DARJEELING
        </span>
        <h1 className="font-serif-display text-4xl sm:text-6xl leading-[0.95] tracking-tight text-[#153D35]">
          {normalizedSlug
            ? `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`
            : 'Hotels & Mountain Stays in Sikkim and Darjeeling'}
        </h1>
        <p className="text-sm sm:text-base text-[#153D35]/80 mt-2 max-w-2xl">
          {normalizedSlug
            ? activeHotel.description
            : 'Compare 6 partner properties across Gangtok, Darjeeling, Pelling, and Namchi (₹2,500–₹3,800/night) with published room categories, amenities, and Bagdogra desk booking support.'}
        </p>
      </section>

      <VellRunwayLookbook mode="hotels" />

      {/* Interactive 3D Perspective Stage */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#087F5B] font-bold block mb-2">
              3D PROPERTY LOOKBOOK · REGIONAL VISTAS &amp; SUITE MOODS
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl leading-[0.95] tracking-tight text-[#153D35]">
              Sanctuaries of Sikkim &amp; Darjeeling
            </h2>
          </div>

          <div className="inline-flex items-center p-1.5 rounded-full bg-[#E6F4EF] border border-[#00A99D]/25 self-start">
            <button
              type="button"
              onClick={() => setViewMode('exterior')}
              className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'exterior'
                  ? 'bg-[#153D35] text-[#FFFDF7] shadow-sm font-bold'
                  : 'text-[#153D35]/75 hover:text-[#153D35]'
              }`}
            >
              01 · Regional Vista Lookbook
            </button>
            <button
              type="button"
              onClick={() => setViewMode('specs')}
              className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'specs'
                  ? 'bg-[#153D35] text-[#FFFDF7] shadow-sm font-bold'
                  : 'text-[#153D35]/75 hover:text-[#153D35]'
              }`}
            >
              02 · Valley &amp; Suite Mood
            </button>
          </div>
        </div>

        {/* 3D Perspective Stage + Slide-Over Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F3FAF7] rounded-[32px] p-6 sm:p-10 border-2 border-[#00A99D]/25 overflow-hidden">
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
                    className={`vell-carousel-item ${posClass} w-[260px] sm:w-[330px] h-[360px] sm:h-[430px] rounded-[24px] overflow-hidden shadow-2xl border-2 border-[#00A99D]/40 bg-[#0B2621]`}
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
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/95 via-[#0B2621]/30 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-[#0B2621]/80 backdrop-blur-md text-[#FFFDF7] font-mono-tech text-[10px] uppercase tracking-wider">
                        {hotel.city}, {hotel.state}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[10px] font-bold">
                        {hotel.discount_label}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-[#FFFDF7]">
                      <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#00C4B4] block">
                        {hotel.image_caption}
                      </span>
                      <h3 className="font-serif-display text-2xl leading-tight mt-0.5">{hotel.name}</h3>
                      {hotel.also_known_as && (
                        <p className="text-[11px] text-[#FFFDF7]/75">Also known as: {hotel.also_known_as}</p>
                      )}
                      <div className="mt-2 pt-2 border-t border-[#FFFDF7]/15 flex items-baseline justify-between">
                        <div>
                          <span className="font-mono-tech text-lg font-bold text-[#F5B82E]">
                            {formatINR(hotel.price_current_inr)}
                          </span>
                          <span className="font-mono-tech text-xs line-through text-[#FFFDF7]/45 ml-1.5">
                            {formatINR(hotel.price_original_inr)}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[10px] text-[#FFFDF7]/80">/ night</span>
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
                className="w-11 h-11 rounded-full bg-[#FFFDF7] border border-[#00A99D]/30 flex items-center justify-center hover:bg-[#00A99D] hover:text-[#FFFDF7] transition cursor-pointer"
                aria-label="Previous property"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#153D35]">
                Property 0{activeIndex + 1} of 0{HOTELS.length} · Use ← / → Keys
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % HOTELS.length)}
                className="w-11 h-11 rounded-full bg-[#FFFDF7] border border-[#00A99D]/30 flex items-center justify-center hover:bg-[#00A99D] hover:text-[#FFFDF7] transition cursor-pointer"
                aria-label="Next property"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Property Specification Card */}
          <div className="lg:col-span-5 bg-[#FFFDF7] rounded-[28px] p-6 sm:p-8 border-2 border-[#00A99D]/30 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6F4EF] text-[#087F5B] font-mono-tech text-[10px] uppercase font-bold tracking-wider">
                    {activeHotel.category} · {activeHotel.city}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#FF704F] font-bold">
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
                <h3 className="font-serif-display text-3xl sm:text-4xl text-[#153D35] mt-1">{activeHotel.name}</h3>
                {activeHotel.address && (
                  <p className="text-xs text-[#153D35]/75 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#00A99D] shrink-0" />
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
                    priceLabel: `${formatINR(activeHotel.price_current_inr)} /night`,
                    slugOrLink: `/hotels/${activeHotel.slug}`,
                    image: activeHotel.exterior_image
                  });
                  setTick((t) => t + 1);
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center border transition cursor-pointer ${
                  isPlaceSaved(`hotel-${activeHotel.slug}`)
                    ? 'bg-[#FF704F] text-[#FFFDF7] border-[#FF704F]'
                    : 'bg-[#F3FAF7] text-[#153D35] border-[#00A99D]/30'
                }`}
                aria-label="Save hotel"
              >
                <Bookmark className="w-4 h-4 fill-current" />
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-[#E6F4EF] border border-[#00A99D]/25 text-[11px] font-mono-tech text-[#087F5B] flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>{activeHotel.image_caption} (Room &amp; building photos shared on WhatsApp enquiry)</span>
            </div>

            <p className="text-sm text-[#153D35]/85 leading-relaxed">{activeHotel.description}</p>

            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#087F5B] font-bold block mb-2">
                PUBLISHED AMENITIES ({activeHotel.amenities.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeHotel.amenities.map((am) => (
                  <span
                    key={am}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3FAF7] border border-[#00A99D]/20 text-xs text-[#153D35]"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#087F5B]" />
                    {am}
                  </span>
                ))}
              </div>
            </div>

            {activeHotel.room_types && activeHotel.room_types.length > 0 && (
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#087F5B] font-bold block mb-2">
                  PUBLISHED ROOM CATEGORIES
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeHotel.room_types.map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setSelectedRoomType(rt)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        selectedRoomType === rt
                          ? 'bg-[#153D35] text-[#FFFDF7] border-[#153D35]'
                          : 'bg-[#F3FAF7] text-[#153D35] border-[#00A99D]/20'
                      }`}
                    >
                      <BedDouble className="w-3.5 h-3.5 text-[#F5B82E] mb-1" />
                      <span className="font-medium block">{rt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#00A99D]/20 flex items-center justify-between gap-2">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#153D35]/60 block">
                  DIRECT PARTNER TARIFF
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tech text-2xl font-bold text-[#153D35]">
                    {formatINR(activeHotel.price_current_inr)}
                  </span>
                  <span className="font-mono-tech text-xs line-through text-[#153D35]/40">
                    {formatINR(activeHotel.price_original_inr)}
                  </span>
                  <span className="font-mono-tech text-xs text-[#153D35]/70">/ night</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'hotel',
                      title: activeHotel.name,
                      subtitle: `${activeHotel.city}, ${activeHotel.state} · ${activeHotel.category}`,
                      priceLabel: `${formatINR(activeHotel.price_current_inr)} /night`
                    })
                  }
                  className="btn-himalayan-coral px-4 py-2.5 font-mono-tech text-xs uppercase tracking-wider cursor-pointer"
                >
                  Quick Quote
                </button>
                <a
                  href="#hotel-booking-form"
                  className="btn-himalayan-teal px-4 py-2.5 font-mono-tech text-xs uppercase tracking-wider"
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
            <h2 className="font-serif-display text-3xl text-[#153D35]">All 6 Partner Properties</h2>
            <div className="flex flex-wrap gap-1.5">
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs transition cursor-pointer ${
                    selectedCity === c
                      ? 'bg-[#00A99D] text-[#FFFDF7] font-bold'
                      : 'bg-[#F3FAF7] border border-[#00A99D]/25 text-[#153D35]'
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
                  className={`rounded-[24px] overflow-hidden bg-[#FFFDF7] border-2 transition cursor-pointer flex flex-col justify-between ${
                    isSelected ? 'border-[#00A99D] ring-4 ring-[#00A99D]/20 shadow-xl' : 'border-[#00A99D]/20 hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="relative h-48 bg-[#0B2621]">
                      <img
                        src={hotel.exterior_image}
                        alt={`${hotel.name} — ${hotel.image_caption}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/90 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0B2621]/85 text-[#FFFDF7] font-mono-tech text-[10px]">
                        {hotel.city}, {hotel.state}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[10px] font-bold">
                        {hotel.discount_label}
                      </span>
                      <span className="absolute bottom-2.5 left-3 right-3 font-mono-tech text-[9.5px] text-[#00C4B4] truncate">
                        {hotel.image_caption}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono-tech text-[10px] uppercase font-bold text-[#087F5B] tracking-wider">
                          {hotel.category}
                        </span>
                        <span className="font-mono-tech text-[10px] text-[#00A99D] font-semibold">
                          EP / CP / MAP Available
                        </span>
                      </div>
                      <h3 className="font-serif-display text-xl text-[#153D35]">{hotel.name}</h3>
                      <p className="text-xs text-[#153D35]/75 mt-1 line-clamp-2">{hotel.description}</p>

                      {hotel.room_types && hotel.room_types.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-mono-tech text-[#153D35]/85">
                          <BedDouble className="w-3.5 h-3.5 text-[#00A99D] shrink-0" />
                          <span className="truncate">Rooms: {hotel.room_types.join(' · ')}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1 mt-3">
                        {hotel.amenities.slice(0, 4).map((am) => (
                          <span key={am} className="px-2 py-0.5 rounded bg-[#F3FAF7] border border-[#00A99D]/20 text-[10px] text-[#153D35]">
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 bg-[#F3FAF7] border-t border-[#00A99D]/20 flex items-center justify-between">
                    <div>
                      <span className="font-mono-tech text-lg font-bold text-[#153D35]">{formatINR(hotel.price_current_inr)}</span>
                      <span className="font-mono-tech text-xs line-through text-[#153D35]/45 ml-1.5">
                        {formatINR(hotel.price_original_inr)}
                      </span>
                      <span className="font-mono-tech text-[10px] text-[#153D35]/65"> / night</span>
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
                        className="min-h-[34px] px-3 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[10px] uppercase font-bold hover:brightness-110 transition cursor-pointer"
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
          <div className="sticky top-28 bg-[#FFFDF7] rounded-[28px] p-6 sm:p-8 border-2 border-[#00A99D]/30 shadow-xl">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#087F5B] font-bold block">
              PARTNER HOTEL BOOKING DESK
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl mt-1 text-[#153D35]">Reserve {activeHotel.name}</h2>
            <p className="text-xs text-[#153D35]/75 mt-0.5">
              {activeHotel.city}, {activeHotel.state} · Published Rate:{' '}
              <strong>{formatINR(activeHotel.price_current_inr)}/night</strong> (was{' '}
              {formatINR(activeHotel.price_original_inr)})
            </p>

            {submittedHotelBooking ? (
              <div className="space-y-4 mt-6">
                <div className="p-4 rounded-2xl bg-[#E6F4EF] border border-[#087F5B]">
                  <div className="flex items-center gap-2 text-[#087F5B] font-mono-tech text-xs uppercase font-bold mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    Stay Enquiry Prepared · Ref {submittedHotelBooking.id}
                  </div>
                  <p className="text-xs text-[#153D35]">
                    Your stay enquiry for <strong>{activeHotel.name}</strong> is ready. Send it on WhatsApp to confirm room availability and meal plan options.
                  </p>
                </div>
                <a
                  href={submittedHotelBooking.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-himalayan-teal w-full py-3.5 px-5 text-xs uppercase tracking-wider"
                >
                  <MessageSquare className="w-4 h-4" />
                  Send Enquiry via WhatsApp ({COMPANY_INFO.phone_display})
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedHotelBooking(null)}
                  className="w-full py-2 text-xs font-mono-tech text-[#153D35]/70 hover:text-[#153D35] cursor-pointer"
                >
                  Modify Details
                </button>
              </div>
            ) : (
              <form onSubmit={handleHotelBookingSubmit} className="space-y-4 mt-5">
                <div>
                  <label htmlFor="hotel-property-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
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
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35]"
                  >
                    {HOTELS.map((h) => (
                      <option key={h.slug} value={h.slug}>
                        {h.name} ({h.city}) — {formatINR(h.price_current_inr)}/night
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hotel-guest-fullname" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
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
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-guest-email" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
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
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                  <div>
                    <label htmlFor="hotel-guest-phone" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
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
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-check-in-input" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Check In *
                    </label>
                    <input
                      id="hotel-check-in-input"
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                  <div>
                    <label htmlFor="hotel-check-out-input" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Check Out *
                    </label>
                    <input
                      id="hotel-check-out-input"
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hotel-guests-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Guests
                    </label>
                    <select
                      id="hotel-guests-select"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    >
                      {['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5+ Guests'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hotel-rooms-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Rooms
                    </label>
                    <select
                      id="hotel-rooms-select"
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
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
                  <label htmlFor="hotel-guest-requests" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    rows={2}
                    id="hotel-guest-requests"
                    aria-label="Special Requests"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Kanchenjunga view room, extra mattress, early check-in..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#E6F4EF] border border-[#00A99D]/30 flex items-center justify-between">
                  <span className="font-mono-tech text-xs text-[#153D35]">
                    {nightsCount} Night(s) × {rooms}
                  </span>
                  <span className="font-mono-tech text-base font-bold text-[#087F5B]">{formatINR(estimatedStayTotal)}</span>
                </div>

                <button
                  type="submit"
                  className="btn-himalayan-coral w-full py-4 px-6 font-mono-tech text-xs uppercase tracking-widest cursor-pointer"
                >
                  <span>Prepare Stay Enquiry ({formatINR(activeHotel.price_current_inr)}/night)</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Connected Tour Packages, Destinations & Transfers */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
        <div className="rounded-3xl bg-[#F3FAF7] border-2 border-[#00A99D]/25 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/packages" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
            <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">16 Tour Circuits</span>
            <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Himalayan Tour Packages</h3>
            <p className="text-xs text-[#153D35]/75 mt-1">Combine stays with 2N/3D to 6N/7D Sikkim, Darjeeling &amp; Bhutan packages.</p>
          </Link>
          <Link to="/destinations" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
            <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">12 Destinations</span>
            <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Sikkim &amp; Darjeeling Guides</h3>
            <p className="text-xs text-[#153D35]/75 mt-1">Explore Gangtok, Darjeeling, Pelling, Namchi, Lachung, and Zuluk.</p>
          </Link>
          <Link to="/taxi" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
            <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">17 Hill Vehicles</span>
            <h3 className="font-serif-display text-xl text-[#153D35] mt-1">IXB &amp; NJP Airport Transfers</h3>
            <p className="text-xs text-[#153D35]/75 mt-1">Book point-to-point mountain cabs from Bagdogra and NJP to your hotel.</p>
          </Link>
          <Link to="/contact" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
            <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">Direct Support</span>
            <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Contact Bagdogra Travel Desk</h3>
            <p className="text-xs text-[#153D35]/75 mt-1">Request actual room photos, group rates, or custom MAP meal plans.</p>
          </Link>
        </div>
      </section>
    </div>
  );
};
