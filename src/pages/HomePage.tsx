import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  BookOpen,
  Compass,
  Calculator,
  Globe as GlobeIcon,
  Shield,
  Award,
  Users,
  Camera
} from 'lucide-react';
import {
  COMPANY_INFO,
  DESTINATIONS,
  HOTELS,
  TAXIS,
  buildWhatsAppUrl,
  formatINR
} from '../data/businessData';
import { toggleSavedPlace, isPlaceSaved } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { VellRunwayLookbook } from '../components/motionsites/VellRunwayLookbook';
import { EasternHimalayasMap } from '../components/motionsites/EasternHimalayasMap';
import { HimalayanGatewayGlobe } from '../components/motionsites/HimalayanGatewayGlobe';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  // Hero Quick Search Dock State
  const [quickRegion, setQuickRegion] = useState('All');
  const [quickDuration, setQuickDuration] = useState('All');
  const [quickGuests, setQuickGuests] = useState('2 Adults');
  const [interactiveMapTab, setInteractiveMapTab] = useState<'atlas' | 'globe'>('atlas');

  // Hero Interactive Dispatch Switcher State (Strictly matched to published packages.json pricing)
  const [heroCorridorIdx, setHeroCorridorIdx] = useState(0);
  const heroCorridors = [
    {
      title: 'Bhutan (Phuentsholing–Thimphu–Paro) 5N/6D',
      subtitle: 'Tiger’s Nest (3,120 m) · Tashichho Dzong · Dochula Pass',
      tag: 'Kingdom of Bhutan',
      slug: 'bhutan-phuentsholing-thimphu-paro-5n-6d',
      image: '/images/himalayas/bhutan.jpg',
      price: '₹27,500 /pax',
      origPrice: '₹32,500'
    },
    {
      title: 'Sikkim 6N-7D (Gangtok–Lachung–Lachen)',
      subtitle: 'Gangtok (1,650 m) · Yumthang Valley · Gurudongmar Lake (5,430 m)',
      tag: 'High Altitude Pass',
      slug: 'gangtok-lachung-lachen',
      image: '/images/himalayas/sikkim.jpg',
      price: '₹22,000 /pax',
      origPrice: '₹28,000'
    },
    {
      title: 'Darjeeling 4N-5D (Kalimpong–Darjeeling–Kurseong)',
      subtitle: 'Tiger Hill Sunrise (2,590 m) · Batasia Loop · Makaibari Tea Estate',
      tag: 'Queen of the Hills',
      slug: 'darjeeling-4n-5d',
      image: '/images/himalayas/darjeeling.jpg',
      price: '₹14,500 /pax',
      origPrice: '₹18,000'
    }
  ];

  const activeHeroCorridor = heroCorridors[heroCorridorIdx];
  const heroImgMeta = getImageMeta(activeHeroCorridor.image);

  // Taxi Fleet Filter State
  const [taxiFilter, setTaxiFilter] = useState<string>('All');

  // Destination Discovery Filter State
  const [destFilter, setDestFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars'>('All');
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [showAllHotels, setShowAllHotels] = useState(false);
  const [showAllTaxis, setShowAllTaxis] = useState(false);

  const [, setTick] = useState(0);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickRegion !== 'All') params.set('region', quickRegion);
    if (quickDuration !== 'All') params.set('duration', quickDuration);
    navigate(`/packages?${params.toString()}`);
  };

  const handleBookmark = (e: React.MouseEvent, item: Parameters<typeof toggleSavedPlace>[0]) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedPlace(item);
    setTick((t) => t + 1);
  };

  // Filtered destinations for the discovery section
  const filteredDestinations = DESTINATIONS.filter((d) => {
    if (destFilter === 'All') return true;
    if (destFilter === 'Sikkim')
      return (
        d.state_region.includes('Sikkim') ||
        d.slug.includes('sikkim') ||
        d.slug.includes('gangtok') ||
        d.slug.includes('lachung') ||
        d.slug.includes('lachen') ||
        d.slug.includes('pelling') ||
        d.slug.includes('zuluk') ||
        d.slug.includes('ravangla')
      );
    if (destFilter === 'Darjeeling')
      return (
        d.state_region.includes('Bengal') ||
        d.slug.includes('darjeeling') ||
        d.slug.includes('kalimpong') ||
        d.slug.includes('kurseong') ||
        d.slug.includes('mirik')
      );
    if (destFilter === 'Bhutan')
      return (
        d.state_region.includes('Bhutan') ||
        d.slug.includes('thimphu') ||
        d.slug.includes('paro') ||
        d.slug.includes('bhutan')
      );
    if (destFilter === 'Dooars') return d.slug.includes('dooars');
    return true;
  });

  // Filtered taxis for the fleet preview
  const filteredTaxis = TAXIS.filter((t) => {
    if (taxiFilter === 'All') return true;
    return t.category_tag === taxiFilter;
  });

  return (
    <div className="aurora-shell bg-[#FFFDF7] text-[#153D35]">
      {/* =====================================================================
          SECTION 1: HERO WITH ANIMATED VIDEO & QUICK SEARCH DOCK
         ===================================================================== */}
      <section
        id="hero-stage"
        className="aurora-hero relative min-h-screen w-full bg-[#0B2621] text-[#FFFDF7] flex flex-col justify-between pt-28 sm:pt-32 pb-12 overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <FadingVideo
            src="/media/aetheris-voyage-hero/05_prompt_asset_hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4"
            secondarySrc="/media/wanderful-hero/03_prompt_asset_hf_20260510_060007_60275ce7-030c-4668-a160-8f364ec537d3.mp4"
            poster="/images/himalayas/kanchenjunga_sunrise.jpg"
            showControl={true}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071C18]/78 via-[#11332C]/45 to-[#0B2621]/92 pointer-events-none" />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full relative z-10 my-auto py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            {/* Left 7 Columns: Display Headline & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full liquid-glass text-xs font-mono-tech uppercase tracking-[0.2em] text-[#F5B82E] border border-[#00A99D]/40">
                <span className="w-2 h-2 rounded-full bg-[#00C4B4] animate-pulse" />
                <span>Eastern Himalaya &amp; Bhutan Travel Desk · Bagdogra (IXB) &amp; NJP</span>
              </div>

              <h1 className="font-serif-display text-5xl sm:text-7xl xl:text-[88px] font-normal leading-[0.92] tracking-tight text-[#FFFDF7]">
                Sacred Peaks <br />
                <span className="italic font-light text-[#F5B82E]">&amp; Emerald Trails.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#FFFDF7]/90 max-w-2xl leading-relaxed font-light">
                Direct local ground operations across <strong className="font-semibold text-[#00C4B4]">Darjeeling, Sikkim, Dooars, Zuluk Old Silk Route &amp; Bhutan</strong>. Curated mountain tour packages, hill-experienced taxi transfers, and partner stays coordinated from our Bagdogra (IXB) and NJP travel desk.
              </p>

              {/* Interactive Corridor Dispatch Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F5B82E] mr-1">
                  Featured Routes:
                </span>
                {heroCorridors.map((c, idx) => (
                  <button
                    key={c.tag}
                    type="button"
                    onClick={() => setHeroCorridorIdx(idx)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs tracking-wider transition-all cursor-pointer ${
                      heroCorridorIdx === idx
                        ? 'bg-[#FF704F] text-[#FFFDF7] font-bold shadow-lg'
                        : 'bg-[#FFFDF7]/15 text-[#FFFDF7]/90 hover:bg-[#00A99D]/40 border border-[#FFFDF7]/20'
                    }`}
                  >
                    {c.tag}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'package',
                      title: activeHeroCorridor.title,
                      subtitle: activeHeroCorridor.subtitle,
                      priceLabel: activeHeroCorridor.price
                    })
                  }
                  className="btn-himalayan-coral px-6 py-3.5 text-xs uppercase tracking-[0.16em] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Book / Enquire Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <Link
                  to="/packages"
                  className="btn-himalayan-teal px-6 py-3.5 text-xs uppercase tracking-[0.16em]"
                >
                  <span>Explore 16 Tour Packages</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/planner"
                  className="text-xs text-[#FFFDF7]/80 hover:text-[#F5B82E] underline underline-offset-4 transition-colors font-mono-tech uppercase tracking-wider"
                >
                  Trip Planner &amp; Cost Calculator →
                </Link>
              </div>

              {/* Catalogue Summary Pill */}
              <div className="inline-flex items-center gap-4 p-3 rounded-2xl liquid-glass max-w-md">
                <div className="flex -space-x-2.5" aria-hidden="true">
                  {[
                    '/images/himalayas/darjeeling.jpg',
                    '/images/himalayas/sikkim.jpg',
                    '/images/himalayas/bhutan.jpg'
                  ].map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      width={36}
                      height={36}
                      className="w-9 h-9 rounded-full object-cover border-2 border-[#00A99D]"
                    />
                  ))}
                </div>
                <div className="text-xs">
                  <div className="font-mono-tech text-[#F5B82E] font-bold">
                    12 DESTINATIONS · 16 PACKAGES · 6 STAYS · 17 CABS
                  </div>
                  <div className="text-[#FFFDF7]/85 text-[11px]">
                    Direct Bagdogra Airport (IXB) &amp; NJP Railway Station Pickups
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Dynamic Spatial Card Connected to Interactive Corridor */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                onClick={() => navigate(`/packages/${activeHeroCorridor.slug}`)}
                className="group p-4 rounded-2xl liquid-glass hover:border-[#F5B82E] transition-all cursor-pointer border border-[#00A99D]/35"
              >
                <div className="relative h-48 rounded-xl overflow-hidden mb-2">
                  <img
                    src={activeHeroCorridor.image}
                    alt={`${activeHeroCorridor.title} — ${heroImgMeta.imageAlt}`}
                    width={heroImgMeta.imageWidth}
                    height={heroImgMeta.imageHeight}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/95 via-[#0B2621]/30 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0B2621]/85 font-mono-tech text-[10px] uppercase text-[#00C4B4] border border-[#00A99D]/40">
                    {activeHeroCorridor.tag}
                  </span>
                  <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FF704F] text-[#FFFDF7] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <div className="max-w-[68%]">
                      <p className="font-serif-display text-xl text-[#FFFDF7] leading-snug">
                        {activeHeroCorridor.title}
                      </p>
                      <p className="font-mono-tech text-[11px] text-[#FFFDF7]/85 truncate mt-0.5">
                        {activeHeroCorridor.subtitle}
                      </p>
                    </div>
                    <div className="text-right font-mono-tech">
                      <span className="block text-[10px] line-through text-[#FFFDF7]/60">{activeHeroCorridor.origPrice}</span>
                      <span className="text-sm font-bold text-[#F5B82E]">{activeHeroCorridor.price}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Spatial Card: Regional Commitments */}
              <div className="p-5 rounded-2xl liquid-glass-strong space-y-3">
                <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider text-[#00C4B4]">
                  <span>Local Ground Desk</span>
                  <span className="text-[#F5B82E]">BAGDOGRA 734014</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <Link to="/packages" className="p-3 rounded-xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/30 transition-colors block">
                    <div className="font-mono-tech text-xs text-[#F5B82E] font-bold">₹7,500 – ₹27,500</div>
                    <div className="text-xs font-medium text-[#FFFDF7] mt-0.5">16 Fixed Tours</div>
                    <div className="text-[11px] text-[#FFFDF7]/75">2N/3D to 6N/7D</div>
                  </Link>
                  <Link to="/hotels" className="p-3 rounded-xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/30 transition-colors block">
                    <div className="font-mono-tech text-xs text-[#00C4B4] font-bold">₹2,500 – ₹3,800</div>
                    <div className="text-xs font-medium text-[#FFFDF7] mt-0.5">6 Partner Stays</div>
                    <div className="text-[11px] text-[#FFFDF7]/75">Sikkim &amp; Darjeeling</div>
                  </Link>
                  <Link to="/taxi" className="p-3 rounded-xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/30 transition-colors block">
                    <div className="font-mono-tech text-xs text-[#FF704F] font-bold">12 India · 5 Bhutan</div>
                    <div className="text-xs font-medium text-[#FFFDF7] mt-0.5">17 Mountain Cabs</div>
                    <div className="text-[11px] text-[#FFFDF7]/75">IXB / NJP / Thimphu</div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Segment Horizontal Quick Search Dock */}
          <form
            onSubmit={handleQuickSearch}
            className="mt-10 p-3 sm:p-4 rounded-2xl liquid-glass-strong border border-[#00A99D]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center shadow-2xl"
          >
            <div className="px-3 py-2 border-b sm:border-b-0 sm:border-r border-[#FFFDF7]/15">
              <label htmlFor="quick-region-select" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#F5B82E]">
                01 Destination Corridor
              </label>
              <select
                id="quick-region-select"
                value={quickRegion}
                onChange={(e) => setQuickRegion(e.target.value)}
                className="w-full bg-transparent text-sm text-[#FFFDF7] font-medium focus:outline-none mt-1 cursor-pointer"
              >
                <option value="All" className="bg-[#0B2621]">All 12 Himalayan Destinations</option>
                <option value="Sikkim" className="bg-[#0B2621]">Sikkim (Gangtok, Lachung, Lachen, Pelling)</option>
                <option value="Darjeeling" className="bg-[#0B2621]">Darjeeling, Kalimpong, Kurseong &amp; Mirik</option>
                <option value="Bhutan" className="bg-[#0B2621]">Bhutan (Phuentsholing, Thimphu, Paro)</option>
                <option value="Zuluk" className="bg-[#0B2621]">Zuluk — Old Silk Route</option>
                <option value="Dooars" className="bg-[#0B2621]">Dooars — Wildlife Safaris</option>
              </select>
            </div>

            <div className="px-3 py-2 border-b sm:border-b-0 lg:border-r border-[#FFFDF7]/15">
              <label htmlFor="quick-duration-select" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#00C4B4]">
                02 Duration Window
              </label>
              <select
                id="quick-duration-select"
                value={quickDuration}
                onChange={(e) => setQuickDuration(e.target.value)}
                className="w-full bg-transparent text-sm text-[#FFFDF7] font-medium focus:outline-none mt-1 cursor-pointer"
              >
                <option value="All" className="bg-[#0B2621]">Any Duration (2N/3D to 6N/7D)</option>
                <option value="3 Days" className="bg-[#0B2621]">Short Escape (2N/3D – 3 Days)</option>
                <option value="4 Days" className="bg-[#0B2621]">Classic Break (3N/4D – 4 Days)</option>
                <option value="5 Days" className="bg-[#0B2621]">Circuit Tour (4N/5D – 5 Days)</option>
                <option value="6 Days" className="bg-[#0B2621]">Grand Expedition (5N/6D – 6N/7D)</option>
              </select>
            </div>

            <div className="px-3 py-2 border-b sm:border-b-0 sm:border-r border-[#FFFDF7]/15">
              <label htmlFor="quick-guests-select" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#F5B82E]">
                03 Travellers &amp; Group
              </label>
              <select
                id="quick-guests-select"
                value={quickGuests}
                onChange={(e) => setQuickGuests(e.target.value)}
                className="w-full bg-transparent text-sm text-[#FFFDF7] font-medium focus:outline-none mt-1 cursor-pointer"
              >
                <option value="2 Adults" className="bg-[#0B2621]">2 Adults · Private Cab</option>
                <option value="4 Adults" className="bg-[#0B2621]">4 Adults · SUV (Innova/Crysta)</option>
                <option value="6 Adults" className="bg-[#0B2621]">Group of 6 (Standard Package Cap)</option>
                <option value="8+ Group" className="bg-[#0B2621]">8–12 Pax (Tempo Traveller / HiAce)</option>
              </select>
            </div>

            <div className="px-3 py-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#00C4B4]">
                04 Pickup Gateway
              </div>
              <div className="text-sm font-medium text-[#FFFDF7] mt-1">
                IXB Airport / NJP Rail / Paro
              </div>
            </div>

            <button
              type="submit"
              className="btn-himalayan-coral h-12 rounded-xl text-xs uppercase tracking-[0.16em] cursor-pointer"
            >
              <span>Search Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>

      {/* =====================================================================
          MOBILE & DESKTOP STICKY QUICK-JUMP ANCHOR BAR (Tap Targets >= 44px)
         ===================================================================== */}
      <nav
        aria-label="Section Quick Jump"
        className="sticky top-[52px] sm:top-[60px] z-30 bg-[#0B2621]/95 backdrop-blur-md border-y border-[#00A99D]/30 py-2.5 px-3 sm:px-6 shadow-lg overflow-x-auto no-scrollbar flex items-center gap-2"
      >
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F5B82E] font-bold shrink-0 hidden xs:inline px-1">
          Jump to:
        </span>
        {[
          { label: 'Destinations', href: '#destinations' },
          { label: 'Tour Packages', href: '#circuits' },
          { label: 'Partner Hotels', href: '#stays' },
          { label: 'Mountain Fleet', href: '#fleet' },
          { label: 'Bagdogra Desk', href: '#desk' }
        ].map((sec) => (
          <a
            key={sec.href}
            href={sec.href}
            className="min-h-[44px] px-3.5 py-2.5 rounded-full bg-[#153D35] hover:bg-[#00A99D] hover:text-[#FFFDF7] text-[#FFFDF7] font-mono-tech text-[11px] uppercase tracking-wider font-semibold border border-[#00A99D]/30 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {sec.label}
          </a>
        ))}
      </nav>

      {/* =====================================================================
          SECTION 2: DESTINATION DISCOVERY (12 Eastern Himalayan Territories)
         ===================================================================== */}
      <section id="destinations" className="aurora-destinations scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#FFFDF7] text-[#153D35] border-b border-[#00A99D]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#00A99D]/20">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#087F5B] font-bold">
                Territory Index · Eastern Himalayas
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#153D35] mt-1">
                12 Eastern Himalayan Destinations
              </h2>
              <p className="text-sm text-[#153D35]/75 mt-2 max-w-xl font-light">
                High-altitude alpine valleys in Sikkim, heritage tea hill stations in Darjeeling and Kalimpong, the 32 hairpin switchbacks of Zuluk on the Old Silk Route, Dooars wildlife reserves, and Bhutan.
              </p>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDestFilter(tab)}
                  className={`min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    destFilter === tab
                      ? 'bg-[#00A99D] text-[#FFFDF7] font-bold shadow-md'
                      : 'bg-[#E6F4EF] text-[#153D35] hover:bg-[#00A99D]/20'
                  }`}
                >
                  {tab === 'All' ? 'All Territories (12)' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Destination Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {filteredDestinations.map((dest, idx) => {
              const imgMeta = getImageMeta(dest.image);
              return (
                <div
                  key={dest.slug}
                  className={`group rounded-2xl bg-[#F3FAF7] border-2 border-[#00A99D]/20 overflow-hidden flex-col justify-between hover:shadow-xl hover:border-[#00A99D] transition-all ${
                    idx >= 6 && !showAllDestinations ? 'hidden md:flex' : 'flex'
                  }`}
                >
                  <div>
                    <div className="relative h-60 overflow-hidden">
                      <img
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/90 via-[#0B2621]/25 to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-[#0B2621]/85 text-[#FFFDF7] font-mono-tech text-[10px] uppercase tracking-wider border border-[#00A99D]/30">
                          0{idx + 1} · {dest.state_region}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[10px] font-bold">
                          {dest.package_count > 0 ? `${dest.package_count} ${dest.package_count === 1 ? 'Tour' : 'Tours'}` : 'Bespoke Route'}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#FFFDF7]">
                        <div>
                          <span className="font-mono-tech text-[11px] text-[#F5B82E] block font-semibold">
                            {dest.altitude || 'Eastern Himalayas'}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FFFDF7] leading-tight">
                            {dest.name}
                          </h3>
                        </div>
                        <span className="text-[10px] font-mono-tech text-[#00C4B4]">
                          {(dest.best_time || 'All Seasons').split('·')[0].trim()}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-xs text-[#153D35]/80 line-clamp-2 leading-relaxed">
                        {dest.overview}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {dest.attractions.slice(0, 3).map((hl: string, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-[#FFFDF7] border border-[#00A99D]/25 text-[11px] text-[#153D35] truncate max-w-[190px]"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#00A99D]/15 bg-[#E6F4EF]/65 flex items-center justify-between gap-2">
                    <div className="font-mono-tech text-[11px] text-[#153D35]/80 truncate">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#087F5B]" />
                      {dest.coordinates.label}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: 'destination',
                            title: dest.name,
                            subtitle: `${dest.state_region} · ${dest.altitude || 'Himalayan Hub'}`,
                            defaultDestination: dest.name
                          })
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[11px] uppercase font-bold hover:brightness-110 transition cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        className="text-xs font-mono-tech text-[#087F5B] hover:text-[#153D35] transition-colors underline underline-offset-2 flex items-center gap-0.5"
                      >
                        {dest.city} Guide <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredDestinations.length > 6 && (
            <div className="mt-8 text-center md:hidden">
              <button
                type="button"
                onClick={() => setShowAllDestinations(!showAllDestinations)}
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#00A99D]/40 bg-[#E6F4EF] text-[#153D35] font-mono-tech text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                {showAllDestinations ? 'Show Featured 6 Territories' : `Show All 12 Territories (${filteredDestinations.length})`}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/destinations"
              className="btn-himalayan-teal px-7 py-3.5 font-mono-tech text-xs uppercase tracking-wider"
            >
              <span>Explore All 12 Eastern Himalayan Destinations</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2.5: INTERACTIVE HIMALAYAN ROUTE ATLAS & GATEWAY HUBS
         ===================================================================== */}
      <section id="himalayan-route-atlas" className="scroll-mt-24 py-16 sm:py-24 bg-[#0F2922] text-[#FBF9F4] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-2 text-[#D96B27] font-mono-tech text-xs uppercase tracking-[0.2em] font-semibold">
                <Compass className="w-4 h-4" />
                <span>Geographic Navigation · Eastern Himalayas</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-5xl text-[#FBF9F4] mt-2">
                Himalayan Circuit Atlas &amp; Gateway Corridors
              </h2>
              <p className="text-sm sm:text-base text-[#FBF9F4]/80 mt-2 max-w-2xl font-light">
                Explore real driving routes and elevation profiles from Bagdogra (IXB) and NJP (126 m) through Darjeeling, Gangtok, high passes, and the Kingdom of Bhutan.
              </p>
            </div>
            {/* View Switcher Tabs */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#14211D] border border-[#FBF9F4]/15 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setInteractiveMapTab('atlas')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  interactiveMapTab === 'atlas'
                    ? 'bg-[#D96B27] text-[#FBF9F4] shadow-md'
                    : 'text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/10'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Topographic Atlas</span>
              </button>
              <button
                type="button"
                onClick={() => setInteractiveMapTab('globe')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  interactiveMapTab === 'globe'
                    ? 'bg-[#D96B27] text-[#FBF9F4] shadow-md'
                    : 'text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/10'
                }`}
              >
                <GlobeIcon className="w-4 h-4" />
                <span>3D Gateway Globe</span>
              </button>
            </div>
          </div>

          <div className="rounded-[28px] overflow-hidden border border-[#FBF9F4]/15 bg-[#14211D]/80 shadow-2xl p-4 sm:p-6">
            {interactiveMapTab === 'atlas' ? (
              <EasternHimalayasMap />
            ) : (
              <HimalayanGatewayGlobe />
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: FEATURED JOURNEYS (3D DEPTH RUNWAY)
         ===================================================================== */}
      <section id="circuits" className="scroll-mt-24 bg-[#E9E4DC] pt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#087F5B] font-bold">
              Curated Himalayan Tour Packages · 2N/3D to 6N/7D
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#153D35] mt-1">
              Featured Tour Circuits Across Sikkim, Darjeeling &amp; Bhutan
            </h2>
          </div>
          <Link
            to="/packages"
            className="btn-himalayan-teal px-5 py-3 font-mono-tech text-xs uppercase tracking-wider self-start md:self-auto"
          >
            <span>Compare All 16 Tour Packages</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div id="curated-packages">
          <VellRunwayLookbook mode="circuits" />
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: HOTELS & BOUTIQUE STAYS SHOWCASE (6 Partner Properties)
         ===================================================================== */}
      <section id="stays" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#11332C] text-[#FFFDF7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#FFFDF7]/15">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F5B82E]">
                Hospitality Partners · Sikkim &amp; Darjeeling
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#FFFDF7] mt-1">
                6 Partner Hotels &amp; Mountain Resorts
              </h2>
              <p className="text-sm text-[#FFFDF7]/80 mt-2 max-w-xl font-light">
                Direct booking coordination for partner properties in Gangtok, Namchi, Pelling, and Darjeeling with published room tariffs (₹2,500–₹3,800/night).
              </p>
            </div>
            <Link
              to="/hotels"
              className="btn-himalayan-coral px-5 py-3 font-mono-tech text-xs uppercase tracking-wider self-start md:self-auto"
            >
              <span>Browse All 6 Partner Hotels</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {HOTELS.map((hotel, idx) => {
              const saved = isPlaceSaved(`hotel-${hotel.slug}`);
              const hotelLoc = `${hotel.city}, ${hotel.state}`;
              const hotelPrice = `${formatINR(hotel.price_current_inr)} /night`;
              const imgMeta = getImageMeta(hotel.exterior_image);

              return (
                <div
                  key={hotel.slug}
                  className={`group rounded-2xl bg-[#FFFDF7]/8 border border-[#00A99D]/35 overflow-hidden flex-col justify-between hover:border-[#F5B82E] transition-all ${
                    idx >= 3 && !showAllHotels ? 'hidden md:flex' : 'flex'
                  }`}
                >
                  <div>
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={hotel.exterior_image || '/images/himalayas/sikkim.jpg'}
                        alt={`${hotel.name} in ${hotel.city}, ${hotel.state} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/95 via-[#0B2621]/30 to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-[#0B2621]/85 text-[#00C4B4] font-mono-tech text-[10px] uppercase tracking-wider border border-[#00A99D]/40">
                          {hotelLoc}
                        </span>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleBookmark(e, {
                              id: `hotel-${hotel.slug}`,
                              kind: 'hotel',
                              title: hotel.name,
                              subtitle: hotelLoc,
                              priceLabel: hotelPrice,
                              slugOrLink: `/hotels/${hotel.slug}`,
                              image: hotel.exterior_image || '/images/himalayas/sikkim.jpg'
                            })
                          }
                          aria-label={`Save ${hotel.name} to shortlist`}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            saved
                              ? 'bg-[#FF704F] text-[#FFFDF7]'
                              : 'bg-[#0B2621]/75 text-[#FFFDF7] hover:bg-[#FF704F]'
                          }`}
                          title="Save to Shortlist"
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#FFFDF7]">
                        <div>
                          <span className="text-[9.5px] font-mono-tech text-[#00C4B4] block">
                            {hotel.image_caption}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FFFDF7] leading-tight">
                            {hotel.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono-tech text-base font-bold text-[#F5B82E]">
                            {hotelPrice}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-xs text-[#FFFDF7]/80 line-clamp-2 leading-relaxed">
                        {hotel.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {hotel.amenities.slice(0, 3).map((amenity, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-[#FFFDF7]/12 border border-[#FFFDF7]/15 text-[11px] text-[#FFFDF7]"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 p-2.5 rounded-lg bg-[#0B2621]/60 border border-[#00A99D]/25 text-[11px] font-mono-tech text-[#FFFDF7]/75">
                        {hotel.room_types
                          ? `Room Types: ${hotel.room_types.join(', ')}`
                          : 'Room categories & meal plans (EP/CP/MAP) confirmed on enquiry.'}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#FFFDF7]/15 bg-[#0B2621]/50 flex items-center justify-between gap-3">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="text-xs font-mono-tech text-[#00C4B4] hover:text-[#F5B82E] transition-colors"
                    >
                      {hotel.name} Details &rarr;
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        openQuickEnquiry({
                          type: 'hotel',
                          title: hotel.name,
                          subtitle: `${hotel.city}, ${hotel.state} · ${hotel.category}`,
                          priceLabel: hotelPrice,
                          defaultDestination: hotel.city
                        })
                      }
                      className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FF704F] text-[#FFFDF7] hover:brightness-110 transition-all font-mono-tech text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Book Stay</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {HOTELS.length > 3 && (
            <div className="mt-8 text-center md:hidden">
              <button
                type="button"
                onClick={() => setShowAllHotels(!showAllHotels)}
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#FFFDF7]/25 bg-[#FFFDF7]/10 text-[#FFFDF7] font-mono-tech text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {showAllHotels ? 'Show Top 3 Stays' : `Show All ${HOTELS.length} Partner Stays`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: MOUNTAIN TRANSPORT FLEET (17 Cabs & Vehicles)
         ===================================================================== */}
      <section id="fleet" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#E6F4EF] text-[#153D35] border-b border-[#00A99D]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#00A99D]/25">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#087F5B] font-bold">
                Dedicated Mountain Fleet · 12 India &amp; 5 Bhutan Vehicles
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#153D35] mt-1">
                17 Mountain Taxis &amp; Airport Transfers
              </h2>
              <p className="text-sm text-[#153D35]/80 mt-2 max-w-xl font-light">
                Direct transfers from Bagdogra Airport (IXB) and NJP Railway Station to Darjeeling, Gangtok, Pelling, Zuluk, and Thimphu (Bhutan) with hill-experienced drivers.
              </p>
            </div>

            {/* Taxi Category Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', '4 Seater Cabs', '6 Seater Cabs', '8+ Seater Cabs'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTaxiFilter(cat)}
                  className={`min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    taxiFilter === cat
                      ? 'bg-[#153D35] text-[#FFFDF7] font-bold shadow-md'
                      : 'bg-[#FFFDF7] text-[#153D35] hover:bg-[#00A99D]/20'
                  }`}
                >
                  {cat === 'All' ? 'All 17 Vehicles' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {filteredTaxis.slice(0, 6).map((taxi, idx) => (
              <div
                key={taxi.id}
                className={`rounded-2xl bg-[#FFFDF7] border-2 border-[#00A99D]/25 p-6 flex-col justify-between hover:border-[#00A99D] hover:shadow-xl transition-all ${
                  idx >= 3 && !showAllTaxis ? 'hidden md:flex' : 'flex'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-[#E6F4EF] border border-[#00A99D]/30 flex items-center justify-center text-[#087F5B]">
                      <Car className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#E6F4EF] font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold border border-[#00A99D]/25">
                      {taxi.category_tag} · {taxi.region}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-serif-display text-2xl text-[#153D35] leading-tight">
                      #{taxi.id} {taxi.name}
                    </h3>
                    <p className="text-xs text-[#153D35]/75 mt-1 font-mono-tech">
                      Capacity: {taxi.seats} Passengers · Stationed Hub: <strong>{taxi.hub}</strong>
                    </p>
                  </div>

                  <p className="text-xs text-[#153D35]/80 mt-3 leading-relaxed">
                    {taxi.make} ({taxi.year}) · {taxi.features.slice(0, 3).join(' · ')}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#00A99D]/15">
                    <div className="font-mono-tech text-xs text-[#087F5B] font-bold">
                      Published Base Tariff: {formatINR(taxi.base_fare_inr)}
                      {taxi.hourly_rate_inr > 0 ? ` + ${formatINR(taxi.hourly_rate_inr)}/hr` : ''}
                    </div>
                    <div className="text-[11px] text-[#153D35]/70 mt-0.5">
                      {taxi.rate_note}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#00A99D]/15 flex items-center justify-between">
                  <Link
                    to="/taxi"
                    className="font-mono-tech text-xs font-bold text-[#087F5B] hover:text-[#FF704F] transition-colors"
                  >
                    Taxi Route Calculator &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'taxi',
                        title: `#${taxi.id} ${taxi.name} (${taxi.hub})`,
                        subtitle: `${taxi.seats} Seats · ${taxi.bags} Bags`,
                        priceLabel: `Base ${formatINR(taxi.base_fare_inr)}`
                      })
                    }
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FF704F] text-[#FFFDF7] hover:brightness-110 transition-all font-mono-tech text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Book Cab</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredTaxis.length > 3 && (
            <div className="mt-8 text-center md:hidden">
              <button
                type="button"
                onClick={() => setShowAllTaxis(!showAllTaxis)}
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#00A99D]/40 bg-[#FFFDF7] text-[#153D35] font-mono-tech text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                {showAllTaxis ? 'Show Top 3 Vehicles' : 'Show All 6 Featured Vehicles'}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/taxi"
              className="btn-himalayan-teal px-7 py-3.5 font-mono-tech text-xs uppercase tracking-wider"
            >
              <span>Open Interactive Route Fare Calculator (All 17 Vehicles)</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: TRUST, INTERNAL HUB LINKS & BAGDOGRA GROUND DESK
         ===================================================================== */}
      <section id="desk" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-gradient-to-br from-[#0B2621] via-[#153D35] to-[#087F5B] text-[#FFFDF7] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F5B82E]">
                Truthful Himalayan Travel · Direct Desk
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#FFFDF7] leading-tight">
                Authentic Mountain Journeys With Transparent Local Coordination
              </h2>
              <p className="text-base text-[#FFFDF7]/85 leading-relaxed font-light">
                We operate from Bagdogra (IXB) with a network of hill-experienced drivers and partner hotels in Sikkim and Darjeeling. Every itinerary, high-altitude road permit, and room request is coordinated directly by our local booking desk.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#00A99D]/30 border border-[#00C4B4] flex items-center justify-center text-[#00C4B4] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FFFDF7]">Restricted Area Permits Handled Locally</h3>
                    <p className="text-xs text-[#FFFDF7]/75 mt-0.5">
                      Permits for Nathula Pass, Tsomgo Lake, North Sikkim (Lachung/Lachen), Zuluk Old Silk Route, and Bhutan cross-border entry are coordinated by our operations desk.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#00A99D]/30 border border-[#00C4B4] flex items-center justify-center text-[#00C4B4] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FFFDF7]">100% Refund on Cabs Prior to 24 Hours</h3>
                    <p className="text-xs text-[#FFFDF7]/75 mt-0.5">
                      Weather and flight delays happen in the hills. Cancel your taxi booking 24+ hours before scheduled pickup for a 100% full refund.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#00A99D]/30 border border-[#00C4B4] flex items-center justify-center text-[#00C4B4] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FFFDF7]">Direct Human Desk via WhatsApp &amp; Phone</h3>
                    <p className="text-xs text-[#FFFDF7]/75 mt-0.5">
                      Speak directly with our local travel specialists Monday through Saturday from 8:00 AM to 8:00 PM IST.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-8 rounded-3xl liquid-glass-strong border border-[#00A99D]/40 space-y-6">
                <div className="flex items-center justify-between border-b border-[#FFFDF7]/15 pb-4">
                  <div>
                    <span className="font-mono-tech text-xs uppercase tracking-wider text-[#F5B82E]">
                      Ground Operations Office
                    </span>
                    <h3 className="font-serif-display text-2xl text-[#FFFDF7] mt-0.5">
                      Bagdogra (IXB) &amp; NJP Travel Desk
                    </h3>
                  </div>
                  <div className="text-right font-mono-tech text-xs text-[#00C4B4]">
                    PIN 734014
                  </div>
                </div>

                <div className="space-y-4 text-sm text-[#FFFDF7]/90">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#F5B82E] shrink-0" />
                    <span>{COMPANY_INFO.address}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#00C4B4] shrink-0" />
                    <a href="tel:+918001247778" className="hover:text-[#F5B82E] transition-colors font-mono-tech font-bold">
                      {COMPANY_INFO.phone_display}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#FF704F] shrink-0" />
                    <span className="text-xs">
                      Monday – Saturday: 8:00 AM – 8:00 PM IST · Sunday: Closed
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#FFFDF7]/15 space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'custom',
                        title: 'Custom Eastern Himalayan & Bhutan Itinerary',
                        subtitle: 'Prepared for direct WhatsApp & phone confirmation with our Bagdogra desk'
                      })
                    }
                    className="btn-himalayan-coral w-full py-3.5 text-xs font-mono-tech uppercase tracking-wider cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Start Custom Trip Enquiry</span>
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        'Hello MyTravelExpert! I would like to plan a custom Eastern Himalayan holiday. Please connect me with a local travel specialist.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FFFDF7]/12 hover:bg-[#FFFDF7]/20 text-[#FFFDF7] font-mono-tech text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border border-[#FFFDF7]/25"
                    >
                      <MessageCircle className="w-4 h-4 text-[#00C4B4]" />
                      <span>Chat on WhatsApp</span>
                    </a>
                    <Link
                      to="/contact"
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FFFDF7]/12 hover:bg-[#FFFDF7]/20 text-[#FFFDF7] font-mono-tech text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border border-[#FFFDF7]/25"
                    >
                      <span>Contact Bagdogra Desk →</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Complete Internal Link Graph Strip */}
          <div className="pt-10 border-t border-[#FFFDF7]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/planner"
              className="p-5 rounded-2xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/35 transition flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[#F5B82E] font-mono-tech text-xs uppercase">
                <span>Interactive Tool</span>
                <Calculator className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FFFDF7]">Himalayan Trip Planner &amp; Budget Calculator</h3>
              <p className="text-xs text-[#FFFDF7]/75">Combine tour packages, extra hotel nights, and mountain cabs with transparent INR math.</p>
            </Link>

            <Link
              to="/magazine"
              className="p-5 rounded-2xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/35 transition flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[#00C4B4] font-mono-tech text-xs uppercase">
                <span>Editorial Guides</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FFFDF7]">Eastern Himalayan Travel Journal</h3>
              <p className="text-xs text-[#FFFDF7]/75">Read field guides for Sikkim, Darjeeling, the 32 hairpin bends of Zuluk, and Dooars wildlife.</p>
            </Link>

            <Link
              to="/destinations"
              className="p-5 rounded-2xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/35 transition flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[#F5B82E] font-mono-tech text-xs uppercase">
                <span>12 Regional Hubs</span>
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FFFDF7]">Darjeeling, Sikkim, Dooars &amp; Bhutan</h3>
              <p className="text-xs text-[#FFFDF7]/75">Compare altitudes, best travel seasons, attractions, and linked packages by destination.</p>
            </Link>

            <Link
              to="/contact"
              className="p-5 rounded-2xl bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/15 border border-[#00A99D]/35 transition flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[#FF704F] font-mono-tech text-xs uppercase">
                <span>Direct Assistance</span>
                <Phone className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FFFDF7]">Contact MyTravelExpert Desk</h3>
              <p className="text-xs text-[#FFFDF7]/75">Send a custom group enquiry or message our Bagdogra (IXB) and NJP pickup support team.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
