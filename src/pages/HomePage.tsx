import React, { useState, Suspense } from 'react';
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
  Globe as GlobeIcon,
  Camera
} from 'lucide-react';
import {
  COMPANY_INFO,
  DESTINATIONS,
  HOTELS,
  TAXIS,
  buildWhatsAppUrl
} from '../data/businessData';
import { toggleSavedPlace, isPlaceSaved } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { VellRunwayLookbook } from '../components/motionsites/VellRunwayLookbook';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';

const EasternHimalayasMap = React.lazy(() =>
  import('../components/motionsites/EasternHimalayasMap').then((m) => ({ default: m.EasternHimalayasMap }))
);
const HimalayanGatewayGlobe = React.lazy(() =>
  import('../components/motionsites/HimalayanGatewayGlobe').then((m) => ({ default: m.HimalayanGatewayGlobe }))
);

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  // Hero Quick Search Dock State
  const [quickRegion, setQuickRegion] = useState('All');
  const [quickDuration, setQuickDuration] = useState('All');
  const [quickGuests, setQuickGuests] = useState('2 Adults');
  const [interactiveMapTab, setInteractiveMapTab] = useState<'atlas' | 'globe'>('atlas');

  // Hero Interactive Dispatch Switcher State (Zero customer-visible pricing)
  const [heroCorridorIdx, setHeroCorridorIdx] = useState(0);
  const heroCorridors = [
    {
      title: 'Bhutan (Phuentsholing–Thimphu–Paro) 5N/6D',
      subtitle: 'Tiger’s Nest (3,120 m) · Tashichho Dzong · Dochula Pass',
      tag: 'Kingdom of Bhutan',
      slug: 'bhutan-phuentsholing-thimphu-paro-5n-6d',
      image: '/images/himalayas/bhutan.jpg',
      badgeLabel: 'Bespoke Circuit',
      subBadge: 'Permit & Private Transfers'
    },
    {
      title: 'Sikkim 6N-7D (Gangtok–Lachung–Lachen)',
      subtitle: 'Gangtok (1,650 m) · Yumthang Valley · Gurudongmar Lake (5,430 m)',
      tag: 'High Altitude Pass',
      slug: 'gangtok-lachung-lachen',
      image: '/images/himalayas/sikkim.jpg',
      badgeLabel: 'Bespoke Circuit',
      subBadge: 'High-Altitude SUV Included'
    },
    {
      title: 'Darjeeling 4N-5D (Kalimpong–Darjeeling–Kurseong)',
      subtitle: 'Tiger Hill Sunrise (2,590 m) · Batasia Loop · Makaibari Tea Estate',
      tag: 'Queen of the Hills',
      slug: 'darjeeling-4n-5d',
      image: '/images/himalayas/darjeeling.jpg',
      badgeLabel: 'Bespoke Circuit',
      subBadge: 'IXB / NJP Pickup & Drop'
    }
  ];

  const activeHeroCorridor = heroCorridors[heroCorridorIdx];
  const heroImgMeta = getImageMeta(activeHeroCorridor.image);

  // Taxi Fleet Filter State
  const [taxiFilter, setTaxiFilter] = useState<string>('All');

  // Destination Discovery Filter State
  const [destFilter, setDestFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars' | 'Northeast'>('All');
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [showAllHotels, setShowAllHotels] = useState(false);
  const [showAllTaxis, setShowAllTaxis] = useState(false);

  const [, setTick] = useState(0);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickRegion !== 'All') params.set('region', quickRegion);
    if (quickDuration !== 'All') params.set('duration', quickDuration);
    navigate(params.size ? `/packages?${params.toString()}` : '/packages');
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
    if (destFilter === 'Northeast')
      return ['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(d.state_region);
    return true;
  });

  // Filtered taxis for the fleet preview
  const filteredTaxis = TAXIS.filter((t) => {
    if (taxiFilter === 'All') return true;
    return t.category_tag === taxiFilter;
  });

  return (
    <div className="aurora-shell bg-[#FBF9F4] text-[#14211D] max-w-full overflow-x-hidden">
      {/* =====================================================================
          SECTION 1: HERO WITH ANIMATED VIDEO & QUICK SEARCH DOCK (RESTORED)
         ===================================================================== */}
      <section
        id="hero-stage"
        className="aurora-hero relative min-h-screen w-full bg-[#0F2922] text-[#FBF9F4] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-10 overflow-hidden"
      >
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/images/himalayas/kanchenjunga_sunrise.jpg"
            alt="Sunrise over Mount Kanchenjunga in the Eastern Himalayas"
            className="w-full h-full object-cover object-center scale-105"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F2922]/90 via-[#0F2922]/70 to-[#0F2922]/95 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(217,107,39,0.20),transparent_65%)] pointer-events-none" />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full relative z-10 my-auto py-3 sm:py-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            {/* Left 7 Columns: Display Headline & CTAs */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <div className="inline-flex max-w-full items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full liquid-glass text-[10px] sm:text-xs font-mono-tech uppercase tracking-wider sm:tracking-[0.16em] text-[#D96B27] border border-[#0D7A6F]/40 flex-wrap">
                <span className="w-2 h-2 rounded-full bg-[#0D7A6F] animate-pulse shrink-0" />
                <span className="truncate sm:overflow-visible">Eastern Himalaya &amp; Bhutan Travel Desk · Bagdogra (IXB) &amp; NJP</span>
              </div>

              <h1 className="font-serif-display text-4xl sm:text-6xl xl:text-[68px] font-normal leading-[1.04] tracking-tight text-[#FBF9F4]">
                Sacred Peaks <br />
                <span className="italic font-light text-[#D96B27]">&amp; Emerald Trails.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#FBF9F4]/90 max-w-2xl leading-relaxed font-light">
                Direct local ground operations across <strong className="font-semibold text-[#0D7A6F]">Darjeeling, Sikkim, Dooars, Zuluk Old Silk Route, Bhutan &amp; the Northeast</strong>. Curated mountain tour packages, hill-experienced taxi transfers, and partner stays coordinated from our Bagdogra (IXB) and NJP travel desk.
              </p>

              {/* Interactive Corridor Dispatch Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 max-w-full">
                <span className="font-mono-tech text-xs uppercase tracking-widest text-[#D96B27] mr-1 font-semibold">
                  Featured Routes:
                </span>
                {heroCorridors.map((c, idx) => (
                  <button
                    key={c.tag}
                    type="button"
                    onClick={() => setHeroCorridorIdx(idx)}
                    className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs sm:text-sm tracking-wider transition-all cursor-pointer ${
                      heroCorridorIdx === idx
                        ? 'bg-[#D96B27] text-[#FBF9F4] font-bold shadow-lg'
                        : 'bg-[#FBF9F4]/15 text-[#FBF9F4]/95 hover:bg-[#0D7A6F]/40 border border-[#FBF9F4]/20'
                    }`}
                  >
                    {c.tag}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'package',
                      title: activeHeroCorridor.title,
                      subtitle: activeHeroCorridor.subtitle,
                      priceLabel: activeHeroCorridor.badgeLabel
                    })
                  }
                  className="btn-himalayan-coral px-6 py-3.5 text-xs sm:text-sm uppercase tracking-[0.12em] font-bold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Book / Enquire Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <Link
                  to="/packages"
                  className="btn-himalayan-teal px-6 py-3.5 text-xs sm:text-sm uppercase tracking-[0.12em] font-bold"
                >
                  <span>Explore 16 Tour Packages</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/planner"
                  className="text-xs sm:text-sm text-[#FBF9F4]/90 hover:text-[#D96B27] underline underline-offset-4 transition-colors font-mono-tech uppercase tracking-wider min-h-[44px] flex items-center font-medium"
                >
                  Travel Studio &amp; Itinerary Builder →
                </Link>
              </div>

              {/* Catalogue Summary Pill */}
              <div className="inline-flex max-w-full items-center gap-4 p-3.5 rounded-2xl liquid-glass">
                <div className="flex -space-x-2.5 shrink-0" aria-hidden="true">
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
                      className="w-9 h-9 rounded-full object-cover border-2 border-[#0D7A6F]"
                    />
                  ))}
                </div>
                <div className="text-xs sm:text-sm min-w-0">
                  <div className="font-mono-tech text-[#D96B27] font-bold truncate">
                    15 DESTINATIONS · 16 PACKAGES · 6 STAYS · 17 CABS
                  </div>
                  <div className="text-[#FBF9F4]/90 text-xs truncate">
                    Direct Bagdogra Airport (IXB) &amp; NJP Railway Station Pickups
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Dynamic Spatial Card Connected to Interactive Corridor */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <div
                onClick={() => navigate(`/packages/${activeHeroCorridor.slug}`)}
                className="group p-3.5 rounded-2xl liquid-glass hover:border-[#D96B27] transition-all cursor-pointer border border-[#0D7A6F]/35"
              >
                <div className="relative h-44 sm:h-48 rounded-xl overflow-hidden mb-1">
                  <img
                    src={activeHeroCorridor.image}
                    alt={`${activeHeroCorridor.title} — ${heroImgMeta.imageAlt}`}
                    width={heroImgMeta.imageWidth}
                    height={heroImgMeta.imageHeight}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/30 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0F2922]/85 font-mono-tech text-xs uppercase text-[#FBF9F4] border border-[#0D7A6F]/40 font-semibold">
                    {activeHeroCorridor.tag}
                  </span>
                  <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#D96B27] text-[#FBF9F4] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="max-w-[65%]">
                      <p className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4] leading-snug">
                        {activeHeroCorridor.title}
                      </p>
                      <p className="font-mono-tech text-xs sm:text-[13px] text-[#FBF9F4]/90 truncate mt-0.5">
                        {activeHeroCorridor.subtitle}
                      </p>
                    </div>
                    <div className="text-right font-mono-tech shrink-0">
                      <span className="text-xs sm:text-sm font-bold text-[#D96B27] block">{activeHeroCorridor.badgeLabel}</span>
                      <span className="block text-xs text-[#FBF9F4]/80">{activeHeroCorridor.subBadge}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Spatial Card: Regional Commitments */}
              <div className="p-4 sm:p-5 rounded-2xl liquid-glass-strong space-y-2.5">
                <div className="flex items-center justify-between font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold">
                  <span>Local Ground Desk</span>
                  <span className="text-[#D96B27]">BAGDOGRA 734014</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <Link to="/packages" className="p-3 rounded-xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/30 transition-colors block">
                    <div className="font-mono-tech text-xs sm:text-sm text-[#D96B27] font-bold">Bespoke Circuits</div>
                    <div className="text-xs sm:text-sm font-semibold text-[#FBF9F4] mt-0.5">16 Fixed Tours</div>
                    <div className="text-xs text-[#FBF9F4]/80">2N/3D to 6N/7D</div>
                  </Link>
                  <Link to="/hotels" className="p-3 rounded-xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/30 transition-colors block">
                    <div className="font-mono-tech text-xs sm:text-sm text-[#0D7A6F] font-bold">Verified Rooms</div>
                    <div className="text-xs sm:text-sm font-semibold text-[#FBF9F4] mt-0.5">6 Partner Stays</div>
                    <div className="text-xs text-[#FBF9F4]/80">Sikkim &amp; Darjeeling</div>
                  </Link>
                  <Link to="/taxi" className="p-3 rounded-xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/30 transition-colors block">
                    <div className="font-mono-tech text-xs sm:text-sm text-[#D96B27] font-bold">12 India · 5 Bhutan</div>
                    <div className="text-xs sm:text-sm font-semibold text-[#FBF9F4] mt-0.5">17 Mountain Cabs</div>
                    <div className="text-xs text-[#FBF9F4]/80">IXB / NJP / Thimphu</div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Column Horizontal Quick Search Dock */}
          <form
            id="trip-search"
            onSubmit={handleQuickSearch}
            className="mt-6 lg:mt-7 p-3 sm:p-4 rounded-2xl liquid-glass-strong border border-[#0D7A6F]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center shadow-2xl"
          >
            <div className="min-w-0 px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-[#FBF9F4]/15">
              <label htmlFor="quick-region-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#D96B27] truncate font-semibold">
                01 Destination Corridor
              </label>
              <select
                id="quick-region-select"
                value={quickRegion}
                onChange={(e) => setQuickRegion(e.target.value)}
                className="w-full min-w-0 truncate bg-transparent text-sm sm:text-base text-[#FBF9F4] font-medium focus:outline-none mt-0.5 cursor-pointer min-h-[44px]"
              >
                <option value="All" className="bg-[#0F2922]">All 15 Himalayan Destinations</option>
                <option value="Sikkim" className="bg-[#0F2922]">Sikkim (Gangtok, Lachung, Lachen, Pelling)</option>
                <option value="Darjeeling" className="bg-[#0F2922]">Darjeeling, Kalimpong, Kurseong &amp; Mirik</option>
                <option value="Bhutan" className="bg-[#0F2922]">Bhutan (Phuentsholing, Thimphu, Paro)</option>
                <option value="Zuluk" className="bg-[#0F2922]">Zuluk — Old Silk Route</option>
                <option value="Dooars" className="bg-[#0F2922]">Dooars — Wildlife Safaris</option>
              </select>
            </div>

            <div className="min-w-0 px-3 py-1.5 border-b sm:border-b-0 lg:border-r border-[#FBF9F4]/15">
              <label htmlFor="quick-duration-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] truncate font-semibold">
                02 Duration Window
              </label>
              <select
                id="quick-duration-select"
                value={quickDuration}
                onChange={(e) => setQuickDuration(e.target.value)}
                className="w-full min-w-0 truncate bg-transparent text-sm sm:text-base text-[#FBF9F4] font-medium focus:outline-none mt-0.5 cursor-pointer min-h-[44px]"
              >
                <option value="All" className="bg-[#0F2922]">Any Duration (2N/3D to 6N/7D)</option>
                <option value="2N/3D" className="bg-[#0F2922]">Short Escape (2N/3D – 3 Days)</option>
                <option value="3N/4D" className="bg-[#0F2922]">Classic Break (3N/4D – 4 Days)</option>
                <option value="4N/5D" className="bg-[#0F2922]">Circuit Tour (4N/5D – 5 Days)</option>
                <option value="5N/6D" className="bg-[#0F2922]">Extended Expedition (5N/6D – 6 Days)</option>
                <option value="6N/7D" className="bg-[#0F2922]">Grand Expedition (6N/7D – 7 Days)</option>
              </select>
            </div>

            <div className="min-w-0 px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-[#FBF9F4]/15">
              <label htmlFor="quick-guests-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#D96B27] truncate font-semibold">
                03 Travellers &amp; Group
              </label>
              <select
                id="quick-guests-select"
                value={quickGuests}
                onChange={(e) => setQuickGuests(e.target.value)}
                className="w-full min-w-0 truncate bg-transparent text-sm sm:text-base text-[#FBF9F4] font-medium focus:outline-none mt-0.5 cursor-pointer min-h-[44px]"
              >
                <option value="2 Adults" className="bg-[#0F2922]">2 Adults · Private Cab</option>
                <option value="4 Adults" className="bg-[#0F2922]">4 Adults · SUV (Innova/Crysta)</option>
                <option value="6 Adults" className="bg-[#0F2922]">Group of 6 · Dedicated SUV</option>
                <option value="8+ Group" className="bg-[#0F2922]">8–12 Pax (Tempo Traveller / HiAce)</option>
              </select>
            </div>

            <div className="min-w-0 px-3 py-1.5">
              <div className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] truncate font-semibold">
                04 Pickup Gateway
              </div>
              <div className="text-sm sm:text-base font-medium text-[#FBF9F4] mt-0.5 min-h-[44px] flex items-center truncate">
                IXB Airport / NJP Rail / Paro
              </div>
            </div>

            <button
              type="submit"
              className="btn-himalayan-coral min-h-[48px] px-4 rounded-xl text-xs sm:text-sm uppercase tracking-[0.12em] font-bold cursor-pointer whitespace-nowrap w-full"
            >
              <span>Search Packages</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
          </form>
        </div>
      </section>

      {/* =====================================================================
          MOBILE & DESKTOP STICKY QUICK-JUMP ANCHOR BAR (Tap Targets >= 44px)
         ===================================================================== */}
      <nav
        aria-label="Section Quick Jump"
        className="sticky top-[52px] sm:top-[60px] z-30 w-full max-w-full bg-[#0F2922]/95 backdrop-blur-md border-y border-[#0D7A6F]/30 py-2.5 px-3 sm:px-6 shadow-lg overflow-x-auto no-scrollbar flex items-center gap-2"
      >
        <span className="font-mono-tech text-xs uppercase tracking-widest text-[#D96B27] font-bold shrink-0 hidden xs:inline px-1">
          Jump to:
        </span>
        {[
          { label: 'Destinations', href: '#destinations' },
          { label: '3D Travel Globe', href: '#himalayan-route-atlas' },
          { label: 'Tour Packages', href: '#circuits' },
          { label: 'Partner Hotels', href: '#stays' },
          { label: 'Mountain Fleet', href: '#fleet' },
          { label: 'Bagdogra Desk', href: '#desk' }
        ].map((sec) => (
          <a
            key={sec.href}
            href={sec.href}
            className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#14211D] hover:bg-[#0D7A6F] hover:text-[#FBF9F4] text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold border border-[#0D7A6F]/30 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {sec.label}
          </a>
        ))}
      </nav>

      {/* =====================================================================
          SECTION 2: DESTINATION DISCOVERY (15 Eastern Himalayan Territories)
         ===================================================================== */}
      <section id="destinations" className="aurora-destinations scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#FBF9F4] text-[#14211D] border-b border-[#0D7A6F]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#0D7A6F]/20">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] text-[#0D7A6F] font-bold">
                Territory Index · Eastern Himalayas &amp; Northeast
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#14211D] mt-1 leading-[1.15]">
                {DESTINATIONS.length} Eastern Himalayan Destinations
              </h2>
              <p className="text-base sm:text-lg text-[#14211D]/85 mt-2 max-w-xl font-normal leading-relaxed">
                High-altitude alpine valleys in Sikkim, heritage tea hill stations in Darjeeling and Kalimpong, the 32 hairpin switchbacks of Zuluk on the Old Silk Route, Dooars wildlife reserves, Bhutan, and Northeast frontiers in Assam, Meghalaya &amp; Arunachal Pradesh.
              </p>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars', 'Northeast'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={destFilter === tab}
                  aria-controls="home-destination-grid"
                  onClick={() => {
                    setDestFilter(tab);
                    setShowAllDestinations(false);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                    destFilter === tab
                      ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold shadow-md'
                      : 'bg-[#F3EFE6] text-[#14211D] hover:bg-[#0D7A6F]/20'
                  }`}
                >
                  {tab === 'All' ? `All Territories (${DESTINATIONS.length})` : tab}
                </button>
              ))}
            </div>
          </div>

          <div id="home-destination-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {filteredDestinations.map((dest, idx) => {
              const imgMeta = getImageMeta(dest.image);
              return (
                <div
                  key={dest.slug}
                  className={`group rounded-2xl bg-[#F3EFE6] border-2 border-[#0D7A6F]/20 overflow-hidden flex-col justify-between hover:shadow-xl hover:border-[#0D7A6F] transition-all ${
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-[#0F2922]/25 to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider border border-[#0D7A6F]/30 font-semibold">
                          {String(idx + 1).padStart(2, '0')} · {dest.state_region}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-xs font-bold">
                          {dest.package_count > 0 ? `${dest.package_count} ${dest.package_count === 1 ? 'Tour' : 'Tours'}` : 'Bespoke Route'}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#FBF9F4]">
                        <div>
                          <span className="font-mono-tech text-xs text-[#D96B27] block font-bold">
                            {dest.altitude || 'Eastern Himalayas'}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FBF9F4] leading-tight">
                            {dest.name}
                          </h3>
                        </div>
                        <span className="text-xs font-mono-tech text-[#0D7A6F] font-semibold">
                          {(dest.best_time || 'All Seasons').split('·')[0].trim()}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-sm sm:text-base text-[#14211D]/85 line-clamp-2 leading-relaxed">
                        {dest.overview}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {dest.attractions.slice(0, 3).map((hl: string, i: number) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-md bg-[#FBF9F4] border border-[#0D7A6F]/25 text-xs sm:text-[13px] text-[#14211D] font-medium truncate max-w-[210px]"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#0D7A6F]/15 bg-[#F3EFE6]/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tech text-xs text-[#14211D]/85 truncate font-medium">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#0D7A6F]" />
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
                            priceLabel: 'Bespoke Himalayan Circuit',
                            defaultDestination: dest.name
                          })
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase font-bold hover:brightness-110 transition cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        className="min-h-[44px] text-xs sm:text-sm font-mono-tech font-semibold text-[#0D7A6F] hover:text-[#14211D] transition-colors underline underline-offset-2 flex items-center gap-0.5 px-1.5"
                      >
                        {dest.city} Guide <ArrowUpRight className="w-3.5 h-3.5" />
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
                aria-expanded={showAllDestinations}
                aria-controls="home-destination-grid"
                onClick={() => setShowAllDestinations(!showAllDestinations)}
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#0D7A6F]/40 bg-[#F3EFE6] text-[#14211D] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold cursor-pointer"
              >
                {showAllDestinations ? 'Show Featured 6 Territories' : `Show All ${filteredDestinations.length} Territories`}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/destinations"
              className="btn-himalayan-teal px-7 py-3.5 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold"
            >
              <span>Explore All {DESTINATIONS.length} Eastern Himalayan Destinations</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2.5: INTERACTIVE HIMALAYAN ROUTE ATLAS & 3D GATEWAY GLOBE
         ===================================================================== */}
      <section id="himalayan-route-atlas" className="scroll-mt-24 py-16 sm:py-24 bg-[#0F2922] text-[#FBF9F4] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-2 text-[#D96B27] font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] font-semibold">
                <Compass className="w-4 h-4" />
                <span>Geographic Navigation · All 15 Himalayan Territories</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#FBF9F4] mt-2 leading-[1.15]">
                Himalayan Circuit Atlas &amp; 3D Gateway Corridors
              </h2>
              <p className="text-base sm:text-lg text-[#FBF9F4]/90 mt-2 max-w-2xl font-light leading-relaxed">
                Explore real driving routes and elevation profiles from Bagdogra (IXB) and NJP (126 m) through Darjeeling, Gangtok, high passes, the Kingdom of Bhutan, and Northeast India.
              </p>
            </div>
            {/* View Switcher Tabs */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#14211D] border border-[#FBF9F4]/15 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setInteractiveMapTab('atlas')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  interactiveMapTab === 'atlas'
                    ? 'bg-[#D96B27] text-[#FBF9F4] shadow-md'
                    : 'text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/10'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>3D Travel Globe &amp; Atlas</span>
              </button>
              <button
                type="button"
                onClick={() => setInteractiveMapTab('globe')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  interactiveMapTab === 'globe'
                    ? 'bg-[#D96B27] text-[#FBF9F4] shadow-md'
                    : 'text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/10'
                }`}
              >
                <GlobeIcon className="w-4 h-4" />
                <span>Feeder Corridor Radar</span>
              </button>
            </div>
          </div>

          <div className="rounded-[28px] overflow-hidden border border-[#FBF9F4]/15 bg-[#14211D]/80 shadow-2xl p-4 sm:p-6 min-h-[480px]">
            <Suspense
              fallback={
                <div className="h-[480px] flex flex-col items-center justify-center text-[#FBF9F4]/70 font-mono-tech text-xs gap-3">
                  <div className="w-8 h-8 rounded-full border-2 border-[#D96B27] border-t-transparent animate-spin" />
                  <span>Loading Eastern Himalayas Interactive Telemetry...</span>
                </div>
              }
            >
              {interactiveMapTab === 'atlas' ? (
                <EasternHimalayasMap />
              ) : (
                <HimalayanGatewayGlobe />
              )}
            </Suspense>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: FEATURED JOURNEYS (3D DEPTH RUNWAY)
         ===================================================================== */}
      <section id="circuits" className="scroll-mt-24 bg-[#E9E4DC] pt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#087F5B] font-bold">
              Curated Himalayan Tour Packages · 2N/3D to 6N/7D
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#153D35] mt-1 leading-[1.15]">
              Featured Tour Circuits Across Sikkim, Darjeeling &amp; Bhutan
            </h2>
          </div>
          <Link
            to="/packages"
            className="btn-himalayan-teal px-5 py-3 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold self-start md:self-auto"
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
      <section id="stays" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#0F2922] text-[#FBF9F4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#FBF9F4]/15">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D96B27] font-semibold">
                Hospitality Partners · Sikkim &amp; Darjeeling
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#FBF9F4] mt-1 leading-[1.15]">
                6 Partner Hotels &amp; Mountain Resorts
              </h2>
              <p className="text-sm sm:text-base text-[#FBF9F4]/85 mt-2 max-w-xl font-light leading-relaxed">
                Direct booking coordination for partner properties in Gangtok, Namchi, Pelling, and Darjeeling with verified room inspections and Bagdogra desk booking support.
              </p>
            </div>
            <Link
              to="/hotels"
              className="btn-himalayan-coral px-5 py-3 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold self-start md:self-auto min-h-[44px] flex items-center"
            >
              <span>Browse All 6 Partner Hotels</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {HOTELS.map((hotel, idx) => {
              const saved = isPlaceSaved(`hotel-${hotel.slug}`);
              const hotelLoc = `${hotel.city}, ${hotel.state}`;
              const hotelBadge = 'Partner Stay';
              const imgMeta = getImageMeta(hotel.exterior_image);

              return (
                <div
                  key={hotel.slug}
                  className={`group rounded-2xl bg-[#FBF9F4]/8 border border-[#0D7A6F]/35 overflow-hidden flex-col justify-between hover:border-[#D96B27] transition-all ${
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/30 to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider border border-[#0D7A6F]/40 font-medium">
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
                              priceLabel: hotelBadge,
                              slugOrLink: `/hotels/${hotel.slug}`,
                              image: hotel.exterior_image || '/images/himalayas/sikkim.jpg'
                            })
                          }
                          aria-label={`Save ${hotel.name} to shortlist`}
                          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            saved
                              ? 'bg-[#D96B27] text-[#FBF9F4]'
                              : 'bg-[#0F2922]/85 text-[#FBF9F4] hover:bg-[#D96B27]'
                          }`}
                          title="Save to Shortlist"
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#FBF9F4]">
                        <div>
                          <span className="text-[11px] sm:text-xs font-mono-tech text-[#0D7A6F] block font-medium">
                            {hotel.image_caption}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FBF9F4] leading-tight">
                            {hotel.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-[#D96B27]">
                            {hotelBadge}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-sm sm:text-base text-[#FBF9F4]/85 line-clamp-2 leading-relaxed font-light">
                        {hotel.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {hotel.amenities.slice(0, 3).map((amenity, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded bg-[#FBF9F4]/12 border border-[#FBF9F4]/15 text-xs sm:text-[13px] text-[#FBF9F4]"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 p-2.5 rounded-lg bg-[#0F2922]/60 border border-[#0D7A6F]/25 text-xs sm:text-[13px] font-mono-tech text-[#FBF9F4]/80">
                        {hotel.room_types
                          ? `Room Types: ${hotel.room_types.join(', ')}`
                          : 'Room categories & meal plans (EP/CP/MAP) confirmed on enquiry.'}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#FBF9F4]/15 bg-[#0F2922]/50 flex items-center justify-between gap-3">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="text-xs sm:text-sm font-mono-tech font-semibold text-[#0D7A6F] hover:text-[#D96B27] transition-colors min-h-[44px] flex items-center"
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
                          priceLabel: hotelBadge,
                          defaultDestination: hotel.city
                        })
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition-all font-mono-tech text-xs sm:text-sm uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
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
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#FBF9F4]/25 bg-[#FBF9F4]/10 text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold cursor-pointer"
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
      <section id="fleet" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#F3EFE6] text-[#14211D] border-b border-[#0D7A6F]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#0D7A6F]/25">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#0D7A6F] font-bold">
                Dedicated Mountain Fleet · 12 India &amp; 5 Bhutan Vehicles
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#14211D] mt-1 leading-[1.15]">
                17 Mountain Taxis &amp; Airport Transfers
              </h2>
              <p className="text-sm sm:text-base text-[#14211D]/85 mt-2 max-w-xl font-light leading-relaxed">
                Direct transfers from Bagdogra Airport (IXB) and NJP Railway Station to Darjeeling, Gangtok, Pelling, Zuluk, and Thimphu (Bhutan) with hill-experienced drivers and 4WD mountain capability.
              </p>
            </div>

            {/* Taxi Category Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', '4 Seater Cabs', '6 Seater Cabs', '8+ Seater Cabs'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTaxiFilter(cat)}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer ${
                    taxiFilter === cat
                      ? 'bg-[#14211D] text-[#FBF9F4] font-bold shadow-md'
                      : 'bg-[#FBF9F4] text-[#14211D] hover:bg-[#0D7A6F]/20'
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
                className={`rounded-2xl bg-[#FBF9F4] border-2 border-[#0D7A6F]/25 p-6 flex-col justify-between hover:border-[#0D7A6F] hover:shadow-xl transition-all ${
                  idx >= 3 && !showAllTaxis ? 'hidden md:flex' : 'flex'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 flex items-center justify-center text-[#0D7A6F]">
                      <Car className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#F3EFE6] font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold border border-[#0D7A6F]/25">
                      {taxi.category_tag} · {taxi.region}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-serif-display text-2xl text-[#14211D] leading-tight">
                      #{taxi.id} {taxi.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 font-mono-tech">
                      Capacity: {taxi.seats} Passengers · Stationed Hub: <strong>{taxi.hub}</strong>
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[#14211D]/85 mt-3 leading-relaxed font-light">
                    {taxi.make} ({taxi.year}) · {taxi.features.slice(0, 3).join(' · ')}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#0D7A6F]/15">
                    <div className="font-mono-tech text-xs sm:text-sm text-[#0D7A6F] font-bold">
                      Mountain Fleet Dispatch · Bagdogra Desk
                    </div>
                    <div className="text-xs sm:text-[13px] text-[#14211D]/75 mt-0.5">
                      {taxi.rate_note}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#0D7A6F]/15 flex items-center justify-between">
                  <Link
                    to="/taxi"
                    className="font-mono-tech text-xs sm:text-sm font-bold text-[#0D7A6F] hover:text-[#D96B27] transition-colors min-h-[44px] flex items-center"
                  >
                    Taxi Route Planner &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'taxi',
                        title: `#${taxi.id} ${taxi.name} (${taxi.hub})`,
                        subtitle: `${taxi.seats} Seats · ${taxi.bags} Bags`,
                        priceLabel: 'Chauffeured Mountain Cab'
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition-all font-mono-tech text-xs sm:text-sm uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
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
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#0D7A6F]/40 bg-[#FBF9F4] text-[#14211D] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold cursor-pointer"
              >
                {showAllTaxis ? 'Show Top 3 Vehicles' : 'Show All 6 Featured Vehicles'}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/taxi"
              className="btn-himalayan-teal px-7 py-3.5 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold"
            >
              <span>Explore All 17 Mountain Fleet Vehicles &amp; Route Planner</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: TRUST, INTERNAL HUB LINKS & BAGDOGRA GROUND DESK
         ===================================================================== */}
      <section id="desk" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-gradient-to-br from-[#0F2922] via-[#14211D] to-[#0D7A6F] text-[#FBF9F4] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D96B27] font-semibold">
                Truthful Himalayan Travel · Direct Desk
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#FBF9F4] leading-[1.15]">
                Authentic Mountain Journeys With Transparent Local Coordination
              </h2>
              <p className="text-base sm:text-lg text-[#FBF9F4]/90 leading-relaxed font-light">
                We operate from Bagdogra (IXB) with a network of hill-experienced drivers and partner hotels in Sikkim and Darjeeling. Every itinerary, high-altitude road permit, and room request is coordinated directly by our local booking desk.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#FBF9F4]">Restricted Area Permits Handled Locally</h3>
                    <p className="text-sm sm:text-base text-[#FBF9F4]/80 mt-0.5 leading-relaxed">
                      Permits for Nathula Pass, Tsomgo Lake, North Sikkim (Lachung/Lachen), Zuluk Old Silk Route, Bhutan cross-border entry, and Arunachal Pradesh ILP are coordinated by our operations desk.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#FBF9F4]">100% Refund on Cabs Prior to 24 Hours</h3>
                    <p className="text-sm sm:text-base text-[#FBF9F4]/80 mt-0.5 leading-relaxed">
                      Weather and flight delays happen in the hills. Cancel your taxi booking 24+ hours before scheduled pickup for a 100% full refund.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#FBF9F4]">Direct Human Desk via WhatsApp &amp; Phone</h3>
                    <p className="text-sm sm:text-base text-[#FBF9F4]/80 mt-0.5 leading-relaxed">
                      Speak directly with our local travel specialists Monday through Saturday from 8:00 AM to 8:00 PM IST.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-8 rounded-3xl liquid-glass-strong border border-[#0D7A6F]/40 space-y-6">
                <div className="flex items-center justify-between border-b border-[#FBF9F4]/15 pb-4">
                  <div>
                    <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#D96B27] font-semibold">
                      Ground Operations Office
                    </span>
                    <h3 className="font-serif-display text-2xl text-[#FBF9F4] mt-0.5">
                      Bagdogra (IXB) &amp; NJP Travel Desk
                    </h3>
                  </div>
                  <div className="text-right font-mono-tech text-xs sm:text-sm text-[#0D7A6F] font-bold">
                    PIN 734014
                  </div>
                </div>

                <div className="space-y-4 text-sm sm:text-base text-[#FBF9F4]/90">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#D96B27] shrink-0" />
                    <span>{COMPANY_INFO.address}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#0D7A6F] shrink-0" />
                    <a href="tel:+918001247778" className="hover:text-[#D96B27] transition-colors font-mono-tech font-bold min-h-[44px] flex items-center">
                      {COMPANY_INFO.phone_display}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#D96B27] shrink-0" />
                    <span className="text-xs sm:text-sm">
                      Monday – Saturday: 8:00 AM – 8:00 PM IST · Sunday: Closed
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#FBF9F4]/15 space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'custom',
                        title: 'Custom Eastern Himalayan & Bhutan Itinerary',
                        subtitle: 'Prepared for direct WhatsApp & phone confirmation with our Bagdogra desk'
                      })
                    }
                    className="btn-himalayan-coral w-full py-3.5 text-xs sm:text-sm font-mono-tech uppercase tracking-wider font-bold cursor-pointer min-h-[48px]"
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
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FBF9F4]/12 hover:bg-[#FBF9F4]/20 text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors border border-[#FBF9F4]/25"
                    >
                      <MessageCircle className="w-4 h-4 text-[#0D7A6F]" />
                      <span>Chat on WhatsApp</span>
                    </a>
                    <Link
                      to="/contact"
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FBF9F4]/12 hover:bg-[#FBF9F4]/20 text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors border border-[#FBF9F4]/25"
                    >
                      <span>Contact Bagdogra Desk →</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Complete Internal Link Graph Strip */}
          <div className="pt-10 border-t border-[#FBF9F4]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/planner"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs sm:text-sm uppercase font-semibold">
                <span>Travel Studio &amp; AI</span>
                <Camera className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4]">Travel Studio &amp; Itinerary Builder</h3>
              <p className="text-xs sm:text-sm text-[#FBF9F4]/80 leading-relaxed font-light">Design day-by-day circuits, generate AI concept photos, and request tailored group quotes.</p>
            </Link>

            <Link
              to="/magazine"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#0D7A6F] font-mono-tech text-xs sm:text-sm uppercase font-semibold">
                <span>Editorial Guides</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4]">Eastern Himalayan Travel Journal</h3>
              <p className="text-xs sm:text-sm text-[#FBF9F4]/80 leading-relaxed font-light">Read field guides for Sikkim, Darjeeling, the 32 hairpin bends of Zuluk, and Dooars wildlife.</p>
            </Link>

            <Link
              to="/destinations"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs sm:text-sm uppercase font-semibold">
                <span>15 Regional Hubs</span>
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4]">Darjeeling, Sikkim, Bhutan &amp; Northeast</h3>
              <p className="text-xs sm:text-sm text-[#FBF9F4]/80 leading-relaxed font-light">Compare altitudes, best travel seasons, attractions, and linked packages across all 15 territories.</p>
            </Link>

            <Link
              to="/contact"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs sm:text-sm uppercase font-semibold">
                <span>Direct Assistance</span>
                <Phone className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4]">Contact MyTravelExpert Desk</h3>
              <p className="text-xs sm:text-sm text-[#FBF9F4]/80 leading-relaxed font-light">Send a custom group enquiry or message our Bagdogra (IXB) and NJP pickup support team.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
