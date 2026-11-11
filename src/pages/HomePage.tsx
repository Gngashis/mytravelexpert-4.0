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
  Search
} from 'lucide-react';
import {
  COMPANY_INFO,
  DESTINATIONS,
  HOTELS,
  PACKAGES,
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

  const [quickRegion, setQuickRegion] = useState('All');
  const [quickDuration, setQuickDuration] = useState('All');
  const [quickQuery, setQuickQuery] = useState('');
  const [interactiveMapTab, setInteractiveMapTab] = useState<'atlas' | 'globe'>('atlas');
  const [heroCorridorIdx, setHeroCorridorIdx] = useState(0);
  const heroCorridors = [
    { slug: 'darjeeling-4n-5d', region: 'Darjeeling' },
    { slug: 'gangtok-lachung-lachen', region: 'Sikkim' },
    { slug: 'bhutan-phuentsholing-thimphu-paro-5n-6d', region: 'Bhutan' }
  ].flatMap(({ slug, region }) => {
    const tour = PACKAGES.find((item) => item.slug === slug);
    return tour ? [{ ...tour, region }] : [];
  });
  const activeHeroCorridor = heroCorridors[heroCorridorIdx] ?? heroCorridors[0];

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
    if (quickQuery.trim()) params.set('q', quickQuery.trim());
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
          SECTION 1: HERO WITH ANIMATED VIDEO & QUICK SEARCH DOCK
         ===================================================================== */}
      <section id="hero-stage" aria-labelledby="home-heading" className="bg-[#FBF9F4] pt-28 sm:pt-36 pb-10 sm:pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="min-w-0 py-2 lg:py-8">
              <p className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#0D7A6F]">
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                Eastern Himalayas &amp; Bhutan
              </p>
              <h1 id="home-heading" className="font-serif-display text-6xl sm:text-7xl xl:text-[96px] font-normal leading-[0.98] tracking-tight text-[#0F2922] mt-6 max-w-[11ch]">
                A little closer to <span className="italic text-[#A64D1A]">the Himalayas.</span>
              </h1>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#14211D]/75 max-w-lg">
                Tea country, mountain trails and a kingdom beyond. Discover Darjeeling, Sikkim, Dooars, the Old Silk Route and Bhutan with MyTravelExpert, based in Bagdogra.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-8">
                <a href="#trip-search" className="btn-himalayan-teal px-6 py-3.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D7A6F]">
                  Find your journey <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link to="/planner" className="min-h-[44px] inline-flex items-center gap-2 text-sm underline underline-offset-4 text-[#0F2922]">
                  Make it your own <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="flex flex-wrap gap-x-7 gap-y-4 mt-10 pt-6 border-t border-[#0F2922]/15">
                {[
                  { count: DESTINATIONS.length, label: 'Destinations', to: '/destinations' },
                  { count: PACKAGES.length, label: 'Tour packages', to: '/packages' },
                  { count: HOTELS.length, label: 'Partner stays', to: '/hotels' },
                  { count: TAXIS.length, label: 'Fleet vehicles', to: '/taxi' }
                ].map((item) => (
                  <Link key={item.to} to={item.to} className="min-h-[44px] group">
                    <span className="block font-serif-display text-3xl text-[#0F2922]">{item.count}</span>
                    <span className="text-xs text-[#14211D]/70 group-hover:underline">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <div className="relative h-64 sm:h-80 lg:h-[380px] rounded-t-[2rem] overflow-hidden bg-[#0F2922]">
                <FadingVideo
                  src="/media/aetheris-voyage-hero/05_prompt_asset_hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4"
                  secondarySrc="/media/wanderful-hero/03_prompt_asset_hf_20260510_060007_60275ce7-030c-4668-a160-8f364ec537d3.mp4"
                  poster="/images/himalayas/kanchenjunga_sunrise.jpg"
                  showControl
                />
              </div>
              {activeHeroCorridor && (
                <div className="rounded-b-[2rem] border border-t-0 border-[#0F2922]/15 bg-[#F3EFE6] p-5 sm:p-6">
                  <div role="group" aria-label="Featured journeys" className="flex flex-wrap gap-2 mb-4">
                    {heroCorridors.map((tour, idx) => (
                      <button key={tour.slug} type="button" onClick={() => setHeroCorridorIdx(idx)} aria-pressed={activeHeroCorridor.slug === tour.slug} aria-controls="featured-journey" className={`min-h-[44px] rounded-full px-4 py-2 text-xs border transition-colors cursor-pointer ${activeHeroCorridor.slug === tour.slug ? 'bg-[#0F2922] text-[#FBF9F4] border-[#0F2922]' : 'text-[#0F2922] border-[#0F2922]/25 hover:bg-[#0F2922]/10'}`}>
                        {tour.region}
                      </button>
                    ))}
                  </div>
                  <div id="featured-journey" aria-live="polite" aria-atomic="true">
                    <Link to={`/packages/${activeHeroCorridor.slug}`} className="group flex items-start gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D7A6F]">
                      <img src={activeHeroCorridor.image} alt="" width={80} height={96} className="w-16 sm:w-20 h-24 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0D7A6F]">Featured journey</span>
                        <h2 className="font-serif-display text-xl sm:text-2xl leading-tight mt-1 group-hover:underline">{activeHeroCorridor.name}</h2>
                        <p className="text-sm font-semibold mt-2">{formatINR(activeHeroCorridor.price_current_num)} <span className="font-normal text-[#14211D]/70">/ person</span></p>
                        <p className="text-xs text-[#14211D]/70 mt-1">Published group size: {activeHeroCorridor.group_size}</p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 shrink-0 mt-1 text-[#0D7A6F]" aria-hidden="true" />
                    </Link>
                    {activeHeroCorridor.audit_note && (
                      <details key={activeHeroCorridor.slug} className="text-xs leading-relaxed text-[#14211D]/75 mt-3">
                        <summary className="min-h-[44px] py-3 cursor-pointer font-semibold">Published itinerary needs confirmation</summary>
                        <p>{activeHeroCorridor.audit_note}</p>
                      </details>
                    )}
                    <button type="button" onClick={() => openQuickEnquiry({ type: 'package', title: activeHeroCorridor.name, subtitle: activeHeroCorridor.destination, priceLabel: activeHeroCorridor.price_current, defaultDestination: activeHeroCorridor.destination, defaultDuration: activeHeroCorridor.duration })} className="min-h-[44px] mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#0D7A6F] underline underline-offset-4 cursor-pointer">
                      Enquire about this journey <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <form id="trip-search" role="search" aria-label="Find a tour package" onSubmit={handleQuickSearch} className="scroll-mt-28 mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto] gap-4 items-end rounded-2xl border border-[#0F2922]/20 bg-white p-5 sm:p-6 shadow-sm">
            <div className="min-w-0">
              <label htmlFor="quick-query" className="block text-xs font-semibold text-[#0F2922]">What would you like to explore?</label>
              <input id="quick-query" type="search" value={quickQuery} onChange={(e) => setQuickQuery(e.target.value)} placeholder="Try Gangtok or tea gardens" className="w-full min-h-[48px] mt-2 px-3 rounded-lg border border-[#0F2922]/20 bg-[#FBF9F4] text-sm focus-visible:outline-2 focus-visible:outline-[#0D7A6F]" />
            </div>
            <div className="min-w-0">
              <label htmlFor="quick-region-select" className="block text-xs font-semibold text-[#0F2922]">Region</label>
              <select id="quick-region-select" value={quickRegion} onChange={(e) => setQuickRegion(e.target.value)} className="w-full min-h-[48px] mt-2 px-3 rounded-lg border border-[#0F2922]/20 bg-[#FBF9F4] text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D7A6F]">
                <option value="All">All regions</option>
                {['Sikkim', 'Darjeeling', 'Bhutan', 'Zuluk', 'Dooars'].map((region) => <option key={region} value={region}>{region}</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="quick-duration-select" className="block text-xs font-semibold text-[#0F2922]">Time away</label>
              <select id="quick-duration-select" value={quickDuration} onChange={(e) => setQuickDuration(e.target.value)} className="w-full min-h-[48px] mt-2 px-3 rounded-lg border border-[#0F2922]/20 bg-[#FBF9F4] text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D7A6F]">
                <option value="All">Any duration</option>
                {[3, 4, 5, 6, 7].map((days) => <option key={days} value={`${days - 1}N/${days}D`}>{days - 1} nights / {days} days</option>)}
              </select>
            </div>
            <button type="submit" className="btn-himalayan-teal min-h-[48px] px-6 text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D7A6F]">
              <Search className="w-4 h-4" aria-hidden="true" /> Search packages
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
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#D96B27] font-bold shrink-0 hidden xs:inline px-1">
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
            className="min-h-[44px] px-3.5 py-2.5 rounded-full bg-[#14211D] hover:bg-[#0D7A6F] hover:text-[#FBF9F4] text-[#FBF9F4] font-mono-tech text-[11px] uppercase tracking-wider font-semibold border border-[#0D7A6F]/30 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {sec.label}
          </a>
        ))}
      </nav>

      {/* =====================================================================
          SECTION 2: DESTINATION DISCOVERY (12 Eastern Himalayan Territories)
         ===================================================================== */}
      <section id="destinations" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#FBF9F4] text-[#14211D] border-b border-[#0D7A6F]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#0D7A6F]/20">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#0D7A6F] font-bold">
                Territory Index · Eastern Himalayas
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#14211D] mt-1">
                {DESTINATIONS.length} places, endless possibilities
              </h2>
              <p className="text-sm text-[#14211D]/75 mt-2 max-w-xl font-light">
                High-altitude alpine valleys in Sikkim, heritage tea hill stations in Darjeeling and Kalimpong, the 32 hairpin switchbacks of Zuluk on the Old Silk Route, Dooars wildlife reserves, and Bhutan.
              </p>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={destFilter === tab}
                  aria-controls="home-destination-grid"
                  onClick={() => {
                    setDestFilter(tab);
                    setShowAllDestinations(false);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    destFilter === tab
                      ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold shadow-md'
                      : 'bg-[#F3EFE6] text-[#14211D] hover:bg-[#0D7A6F]/20'
                  }`}
                >
                  {tab === 'All' ? `All destinations (${DESTINATIONS.length})` : tab}
                </button>
              ))}
            </div>
          </div>

          <p role="status" className="mt-6 text-sm text-[#14211D]/75">{filteredDestinations.length} destinations{destFilter !== 'All' ? ` in ${destFilter}` : ' to explore'}</p>
          <div id="home-destination-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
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
                        <span className="px-2.5 py-1 rounded-md bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider border border-[#0D7A6F]/30">
                          {String(idx + 1).padStart(2, '0')} · {dest.state_region}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-[10px] font-bold">
                          {dest.package_count > 0 ? `${dest.package_count} ${dest.package_count === 1 ? 'Tour' : 'Tours'}` : 'Bespoke Route'}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#FBF9F4]">
                        <div>
                          <span className="font-mono-tech text-[11px] text-[#D96B27] block font-semibold">
                            {dest.altitude || 'Eastern Himalayas'}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FBF9F4] leading-tight">
                            {dest.name}
                          </h3>
                        </div>
                        <span className="text-[10px] font-mono-tech text-[#0D7A6F]">
                          {(dest.best_time || 'All Seasons').split('·')[0].trim()}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-xs text-[#14211D]/80 line-clamp-2 leading-relaxed">
                        {dest.overview}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {dest.attractions.slice(0, 3).map((hl: string, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-[#FBF9F4] border border-[#0D7A6F]/25 text-[11px] text-[#14211D] truncate max-w-[190px]"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#0D7A6F]/15 bg-[#F3EFE6]/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tech text-[11px] text-[#14211D]/80 truncate">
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
                            defaultDestination: dest.name
                          })
                        }
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-[11px] uppercase font-bold hover:brightness-110 transition cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        className="min-h-[44px] text-xs font-mono-tech text-[#0D7A6F] hover:text-[#14211D] transition-colors underline underline-offset-2 flex items-center gap-0.5 px-1"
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
                aria-expanded={showAllDestinations}
                aria-controls="home-destination-grid"
                onClick={() => setShowAllDestinations(!showAllDestinations)}
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#0D7A6F]/40 bg-[#F3EFE6] text-[#14211D] font-mono-tech text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                {showAllDestinations ? 'Show first 6 destinations' : `Show all ${filteredDestinations.length} destinations`}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/destinations"
              className="btn-himalayan-teal px-7 py-3.5 font-mono-tech text-xs uppercase tracking-wider"
            >
              <span>Explore all {DESTINATIONS.length} destinations</span>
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
      <section id="stays" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-[#0F2922] text-[#FBF9F4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#FBF9F4]/15">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#D96B27]">
                Hospitality Partners · Sikkim &amp; Darjeeling
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#FBF9F4] mt-1">
                6 Partner Hotels &amp; Mountain Resorts
              </h2>
              <p className="text-sm text-[#FBF9F4]/80 mt-2 max-w-xl font-light">
                Direct booking coordination for partner properties in Gangtok, Namchi, Pelling, and Darjeeling with published room tariffs (₹2,500–₹3,800/night).
              </p>
            </div>
            <Link
              to="/hotels"
              className="btn-himalayan-coral px-5 py-3 font-mono-tech text-xs uppercase tracking-wider self-start md:self-auto min-h-[44px] flex items-center"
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
                        <span className="px-2.5 py-1 rounded-md bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider border border-[#0D7A6F]/40">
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
                          <span className="text-[9.5px] font-mono-tech text-[#0D7A6F] block">
                            {hotel.image_caption}
                          </span>
                          <h3 className="font-serif-display text-2xl text-[#FBF9F4] leading-tight">
                            {hotel.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono-tech text-base font-bold text-[#D96B27]">
                            {hotelPrice}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-xs text-[#FBF9F4]/80 line-clamp-2 leading-relaxed">
                        {hotel.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {hotel.amenities.slice(0, 3).map((amenity, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-[#FBF9F4]/12 border border-[#FBF9F4]/15 text-[11px] text-[#FBF9F4]"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 p-2.5 rounded-lg bg-[#0F2922]/60 border border-[#0D7A6F]/25 text-[11px] font-mono-tech text-[#FBF9F4]/75">
                        {hotel.room_types
                          ? `Room Types: ${hotel.room_types.join(', ')}`
                          : 'Room categories & meal plans (EP/CP/MAP) confirmed on enquiry.'}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#FBF9F4]/15 bg-[#0F2922]/50 flex items-center justify-between gap-3">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="text-xs font-mono-tech text-[#0D7A6F] hover:text-[#D96B27] transition-colors min-h-[44px] flex items-center"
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
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition-all font-mono-tech text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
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
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#FBF9F4]/25 bg-[#FBF9F4]/10 text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider font-semibold cursor-pointer"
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
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#0D7A6F] font-bold">
                Dedicated Mountain Fleet · 12 India &amp; 5 Bhutan Vehicles
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#14211D] mt-1">
                17 Mountain Taxis &amp; Airport Transfers
              </h2>
              <p className="text-sm text-[#14211D]/80 mt-2 max-w-xl font-light">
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
                  className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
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
                    <span className="px-2.5 py-1 rounded-full bg-[#F3EFE6] font-mono-tech text-[10px] uppercase text-[#0D7A6F] font-bold border border-[#0D7A6F]/25">
                      {taxi.category_tag} · {taxi.region}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-serif-display text-2xl text-[#14211D] leading-tight">
                      #{taxi.id} {taxi.name}
                    </h3>
                    <p className="text-xs text-[#14211D]/75 mt-1 font-mono-tech">
                      Capacity: {taxi.seats} Passengers · Stationed Hub: <strong>{taxi.hub}</strong>
                    </p>
                  </div>

                  <p className="text-xs text-[#14211D]/80 mt-3 leading-relaxed">
                    {taxi.make} ({taxi.year}) · {taxi.features.slice(0, 3).join(' · ')}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#0D7A6F]/15">
                    <div className="font-mono-tech text-xs text-[#0D7A6F] font-bold">
                      Published Base Tariff: {formatINR(taxi.base_fare_inr)}
                      {taxi.hourly_rate_inr > 0 ? ` + ${formatINR(taxi.hourly_rate_inr)}/hr` : ''}
                    </div>
                    <div className="text-[11px] text-[#14211D]/70 mt-0.5">
                      {taxi.rate_note}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#0D7A6F]/15 flex items-center justify-between">
                  <Link
                    to="/taxi"
                    className="font-mono-tech text-xs font-bold text-[#0D7A6F] hover:text-[#D96B27] transition-colors min-h-[44px] flex items-center"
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
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition-all font-mono-tech text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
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
                className="w-full min-h-[44px] py-3 rounded-xl border border-[#0D7A6F]/40 bg-[#FBF9F4] text-[#14211D] font-mono-tech text-xs uppercase tracking-wider font-bold cursor-pointer"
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
      <section id="desk" className="scroll-mt-24 py-14 sm:py-20 lg:py-24 bg-gradient-to-br from-[#0F2922] via-[#14211D] to-[#0D7A6F] text-[#FBF9F4] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#D96B27]">
                Truthful Himalayan Travel · Direct Desk
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl text-[#FBF9F4] leading-tight">
                Authentic Mountain Journeys With Transparent Local Coordination
              </h2>
              <p className="text-base text-[#FBF9F4]/85 leading-relaxed font-light">
                We operate from Bagdogra (IXB) with a network of hill-experienced drivers and partner hotels in Sikkim and Darjeeling. Every itinerary, high-altitude road permit, and room request is coordinated directly by our local booking desk.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FBF9F4]">Restricted Area Permits Handled Locally</h3>
                    <p className="text-xs text-[#FBF9F4]/75 mt-0.5">
                      Permits for Nathula Pass, Tsomgo Lake, North Sikkim (Lachung/Lachen), Zuluk Old Silk Route, and Bhutan cross-border entry are coordinated by our operations desk.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FBF9F4]">100% Refund on Cabs Prior to 24 Hours</h3>
                    <p className="text-xs text-[#FBF9F4]/75 mt-0.5">
                      Weather and flight delays happen in the hills. Cancel your taxi booking 24+ hours before scheduled pickup for a 100% full refund.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#0D7A6F]/30 border border-[#0D7A6F] flex items-center justify-center text-[#0D7A6F] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FBF9F4]">Direct Human Desk via WhatsApp &amp; Phone</h3>
                    <p className="text-xs text-[#FBF9F4]/75 mt-0.5">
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
                    <span className="font-mono-tech text-xs uppercase tracking-wider text-[#D96B27]">
                      Ground Operations Office
                    </span>
                    <h3 className="font-serif-display text-2xl text-[#FBF9F4] mt-0.5">
                      Bagdogra (IXB) &amp; NJP Travel Desk
                    </h3>
                  </div>
                  <div className="text-right font-mono-tech text-xs text-[#0D7A6F]">
                    PIN 734014
                  </div>
                </div>

                <div className="space-y-4 text-sm text-[#FBF9F4]/90">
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
                    <span className="text-xs">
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
                    className="btn-himalayan-coral w-full py-3.5 text-xs font-mono-tech uppercase tracking-wider cursor-pointer min-h-[48px]"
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
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FBF9F4]/12 hover:bg-[#FBF9F4]/20 text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border border-[#FBF9F4]/25"
                    >
                      <MessageCircle className="w-4 h-4 text-[#0D7A6F]" />
                      <span>Chat on WhatsApp</span>
                    </a>
                    <Link
                      to="/contact"
                      className="min-h-[44px] py-3 px-4 rounded-full bg-[#FBF9F4]/12 hover:bg-[#FBF9F4]/20 text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border border-[#FBF9F4]/25"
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
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs uppercase">
                <span>Interactive Tool</span>
                <Calculator className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FBF9F4]">Himalayan Route Matcher &amp; Cost Calculator</h3>
              <p className="text-xs text-[#FBF9F4]/75">Combine tour packages, extra hotel nights, and mountain cabs with transparent INR math.</p>
            </Link>

            <Link
              to="/magazine"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#0D7A6F] font-mono-tech text-xs uppercase">
                <span>Editorial Guides</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FBF9F4]">Eastern Himalayan Travel Journal</h3>
              <p className="text-xs text-[#FBF9F4]/75">Read field guides for Sikkim, Darjeeling, the 32 hairpin bends of Zuluk, and Dooars wildlife.</p>
            </Link>

            <Link
              to="/destinations"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs uppercase">
                <span>12 Regional Hubs</span>
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FBF9F4]">Darjeeling, Sikkim, Dooars &amp; Bhutan</h3>
              <p className="text-xs text-[#FBF9F4]/75">Compare altitudes, best travel seasons, attractions, and linked packages by destination.</p>
            </Link>

            <Link
              to="/contact"
              className="p-5 rounded-2xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 border border-[#0D7A6F]/35 transition flex flex-col justify-between gap-2 min-h-[140px]"
            >
              <div className="flex items-center justify-between text-[#D96B27] font-mono-tech text-xs uppercase">
                <span>Direct Assistance</span>
                <Phone className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-xl text-[#FBF9F4]">Contact MyTravelExpert Desk</h3>
              <p className="text-xs text-[#FBF9F4]/75">Send a custom group enquiry or message our Bagdogra (IXB) and NJP pickup support team.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
