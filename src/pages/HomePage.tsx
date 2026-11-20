import React, { useState, useEffect, useRef, Suspense } from 'react';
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
  PACKAGES,
  HOTELS,
  TAXIS,
  MAGAZINE_ARTICLES,
  buildWhatsAppUrl
} from '../data/businessData';
import { toggleSavedPlace, isPlaceSaved } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { PassApertureHero } from '../components/motion/PassApertureHero';
import { ElevationRibbon } from '../components/motion/ElevationRibbon';
import { DestinationTransitionEngine } from '../components/motion/DestinationTransitionEngine';
import { MomentumGallery } from '../components/motion/MomentumGallery';

const EasternHimalayasMap = React.lazy(() =>
  import('../components/motionsites/EasternHimalayasMap').then((m) => ({ default: m.EasternHimalayasMap }))
);
const HimalayanGatewayGlobe = React.lazy(() =>
  import('../components/motionsites/HimalayanGatewayGlobe').then((m) => ({ default: m.HimalayanGatewayGlobe }))
);

const EMOTION_CHAPTERS = [
  {
    id: 0,
    label: 'Tea & Heritage',
    region: 'Darjeeling · Kurseong · Mirik',
    altitude: '2,042 M',
    duration: '4N / 5D',
    title: 'Misty Tea Ridges & Colonial Heritage',
    desc: 'First-flush dawn light over Tiger Hill, the UNESCO Darjeeling Himalayan Railway through Batasia Loop, and serene pine trails in Kurseong and Mirik.',
    image: '/images/himalayas/darjeeling_train.jpg',
    destPath: '/destinations/darjeeling-queen-of-the-himalayas',
    pkgPath: '/packages/darjeeling-4n-5d'
  },
  {
    id: 1,
    label: 'Glacial Passes',
    region: 'Gangtok · Lachen · Lachung · Nathu La',
    altitude: '5,430 M',
    duration: '6N / 7D',
    title: 'Sacred Alpine Lakes & High Passes',
    desc: 'Climb from Gangtok into North Sikkim’s rhododendron valleys, Yumthang Valley of Flowers, and sacred Gurudongmar Lake with full PAP permit coordination.',
    image: '/images/himalayas/lachen.jpg',
    destPath: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    pkgPath: '/packages/gangtok-lachung-lachen'
  },
  {
    id: 2,
    label: 'Monastic Stillness',
    region: 'Paro · Thimphu · Punakha · Pelling',
    altitude: '3,120 M',
    duration: '5N / 6D',
    title: 'Cliffside Dzongs & Quiet Mountain Valleys',
    desc: 'Cross into the Kingdom of Bhutan for Paro Taktsang (Tiger’s Nest), Dochula’s 108 chortens, and Punakha Dzong, or trace West Sikkim’s ancient monasteries.',
    image: '/images/himalayas/bhutan.jpg',
    destPath: '/destinations/thimphu-paro-punakha',
    pkgPath: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d'
  },
  {
    id: 3,
    label: 'Wild Corridors',
    region: 'Zuluk Silk Route · Dooars · Assam',
    altitude: '180–3,000 M',
    duration: '3N / 4D',
    title: '32 Silk Route Hairpins & Rhino Sanctuaries',
    desc: 'Experience the legendary switchbacks of Zuluk and Thambi View Point, descending into Gorumara and Jaldapara’s emerald wildlife corridors.',
    image: '/images/himalayas/zuluk.jpg',
    destPath: '/destinations/zuluk-silk-route-adventure-himalayan-views',
    pkgPath: '/packages/dooars-tour-package-3n-4d'
  }
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const [activeMoodIdx, setActiveMoodIdx] = useState(0);
  const [mistSweeping, setMistSweeping] = useState(false);
  const [interactiveMapTab, setInteractiveMapTab] = useState<'atlas' | 'globe'>('atlas');
  const [atlasSectionVisible, setAtlasSectionVisible] = useState(false);
  const atlasSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = atlasSectionRef.current;
    if (!node || atlasSectionVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setAtlasSectionVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setAtlasSectionVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [atlasSectionVisible]);
  const [taxiFilter, setTaxiFilter] = useState<string>('All');
  const [destFilter, setDestFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars' | 'Northeast'>('All');
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [showAllHotels, setShowAllHotels] = useState(false);
  const [showAllTaxis, setShowAllTaxis] = useState(false);
  const [, setTick] = useState(0);

  const handleSelectMood = (idx: number) => {
    if (idx === activeMoodIdx) return;
    setMistSweeping(true);
    window.setTimeout(() => {
      setActiveMoodIdx(idx);
      setMistSweeping(false);
    }, 180);
  };

  const activeChapter = EMOTION_CHAPTERS[activeMoodIdx];

  const handleBookmark = (e: React.MouseEvent, item: Parameters<typeof toggleSavedPlace>[0]) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedPlace(item);
    setTick((t) => t + 1);
  };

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

  const filteredTaxis = TAXIS.filter((t) => {
    if (taxiFilter === 'All') return true;
    return t.category_tag === taxiFilter;
  });

  return (
    <div className="bg-[#F4F0E8] cc-parchment-grain text-[#162620] max-w-full overflow-x-clip">
      {/* =====================================================================
          ACT 1: THE PASS APERTURE HERO (NOCTURNAL SLATE #0E1318)
         ===================================================================== */}
      <PassApertureHero
        moods={EMOTION_CHAPTERS.map((c) => ({
          id: c.id,
          label: c.label,
          region: c.region,
          altitude: c.altitude
        }))}
        activeMoodIdx={activeMoodIdx}
        onSelectMood={handleSelectMood}
      />

      {/* =====================================================================
          ACT 2: EMOTION-DRIVEN DISCOVERY & MIST-WIPE TRANSITION (PARCHMENT)
         ===================================================================== */}
      <section
        id="emotion-discovery"
        className="py-20 sm:py-28 bg-[#F4F0E8] text-[#162620] border-b border-[#162620]/14"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#162620]/14">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#C85A32] font-semibold">
                01 · Emotion-Driven Discovery · Eastern Himalayas
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#162620] mt-2 leading-[1.02] tracking-[-0.02em]">
                The Himalayas are not <em className="italic">one feeling.</em>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#4E5A55] max-w-lg leading-relaxed">
              Choose the atmospheric rhythm that calls to you—from heritage tea ridges at 2,000 meters to sacred glacial passes above 5,400 meters. Every route is custom-quoted directly by our Bagdogra (IXB) desk.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left 4 cols: Interactive Chapter Selector */}
            <div className="lg:col-span-4 flex flex-col divide-y divide-[#162620]/12" role="tablist" aria-label="Himalayan Moods">
              {EMOTION_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeMoodIdx;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectMood(idx)}
                    className={`text-left py-5 px-4 transition-all duration-300 cursor-pointer flex flex-col gap-1.5 ${
                      isActive
                        ? 'bg-[#FAF8F3] border-l-3 border-l-[#C85A32] pl-5'
                        : 'hover:bg-[#FAF8F3]/60 hover:pl-5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-display text-2xl sm:text-[28px] font-medium text-[#162620] leading-none">
                        {chapter.label}
                      </span>
                      <span className="font-mono-tech text-[11px] text-[#B88B4A] font-semibold">
                        {chapter.altitude}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#4E5A55]">
                      {chapter.region}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right 8 cols: Mist-Wipe Atmospheric Photography Stage */}
            <div className="lg:col-span-8 relative rounded-2xl overflow-hidden min-h-[420px] sm:min-h-[480px] bg-[#0E1318] border border-[#162620]/14 shadow-xl">
              <img
                src={activeChapter.image}
                alt={activeChapter.title}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                  mistSweeping ? 'scale-105 opacity-70 blur-[3px]' : 'scale-100 opacity-100 blur-0'
                }`}
              />
              {/* Radial Mist Veil Sweep */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
                  mistSweeping ? 'opacity-80' : 'opacity-0'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(244,240,232,0.85), rgba(244,240,232,0.22) 60%, transparent)'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent" />

              <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-[#0E1318]/75 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]">
                  ELEV {activeChapter.altitude} · {activeChapter.duration}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[10px] uppercase tracking-[0.14em]">
                  Bespoke Quotation
                </span>
              </div>

              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5 text-[#F4F0E8]">
                <div className="max-w-xl">
                  <h3 className="font-serif-display text-3xl sm:text-4xl font-light leading-tight">
                    {activeChapter.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#F4F0E8]/82 mt-2 leading-relaxed font-light">
                    {activeChapter.desc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to={activeChapter.pkgPath}
                    className="cc-btn-vermilion px-5 py-2.5 text-xs uppercase"
                  >
                    <span>View Circuit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to={activeChapter.destPath}
                    className="min-h-[46px] px-4 py-2.5 rounded-full bg-[#0E1318]/75 border border-[#F4F0E8]/25 hover:border-[#B88B4A] text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-1.5 text-[#F4F0E8]"
                  >
                    <span>Territory Guide</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Elevation Ribbon + Zero-Flash Destination Transition Engine */}
          <div className="mt-12 space-y-10">
            <ElevationRibbon />
            <DestinationTransitionEngine />
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 3: 15 EASTERN HIMALAYAN TERRITORIES (PARCHMENT EDITORIAL GRID)
         ===================================================================== */}
      <section id="destinations" className="scroll-mt-24 py-20 sm:py-28 bg-[#F4F0E8] text-[#162620] border-b border-[#162620]/14">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#162620]/14">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#C85A32] font-semibold">
                02 · Territory Index · Eastern Himalayas &amp; Northeast
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#162620] mt-2 leading-[1.06]">
                {DESTINATIONS.length} Eastern Himalayan Destinations
              </h2>
              <p className="text-sm sm:text-base text-[#4E5A55] mt-2 max-w-xl leading-relaxed">
                Alpine valleys of Sikkim, heritage Darjeeling tea ridges, Zuluk’s Old Silk Route, Dooars wildlife reserves, Bhutan, and Northeast frontiers.
              </p>
            </div>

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
                  className={`min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    destFilter === tab
                      ? 'bg-[#162620] text-[#F4F0E8] border border-[#162620]'
                      : 'bg-[#FAF8F3] text-[#162620] border border-[#162620]/16 hover:border-[#B88B4A]'
                  }`}
                >
                  {tab === 'All' ? `All (${DESTINATIONS.length})` : tab}
                </button>
              ))}
            </div>
          </div>

          <div id="home-destination-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 mt-10">
            {filteredDestinations.map((dest, idx) => {
              const imgMeta = getImageMeta(dest.image);
              const isLeadFeature = idx === 0 && filteredDestinations.length > 1;
              if (isLeadFeature) {
                return (
                  <article
                    key={dest.slug}
                    className="cc-editorial-card group lg:col-span-2 rounded-3xl bg-[#0E1318] text-[#F4F0E8] border border-[#B88B4A]/32 overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl"
                  >
                    <div className="md:col-span-7 relative min-h-[280px] md:min-h-[380px] overflow-hidden">
                      <img
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-black/20" />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0E1318]/80 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                        LEAD TERRITORY · {dest.state_region}
                      </span>
                      <span className="cc-index-numeral absolute bottom-3 left-5 text-6xl text-[#F4F0E8]/25 select-none">
                        01
                      </span>
                    </div>
                    <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                      <div>
                        <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B88B4A] block">
                          {dest.altitude || "Eastern Himalayas"} · {dest.package_count > 0 ? `${dest.package_count} Circuits` : "Bespoke"}
                        </span>
                        <h3 className="font-serif-display text-3xl sm:text-4xl font-light text-[#F4F0E8] leading-[1.08] mt-2">
                          {dest.name}
                        </h3>
                        <p className="text-sm text-[#F4F0E8]/78 mt-3 leading-relaxed font-light line-clamp-3">
                          {dest.overview}
                        </p>
                        <ul className="mt-5 divide-y divide-[#F4F0E8]/10 border-y border-[#F4F0E8]/10">
                          {dest.attractions.slice(0, 3).map((hl: string, i: number) => (
                            <li key={i} className="py-2 flex items-center justify-between text-xs text-[#F4F0E8]/85">
                              <span className="truncate pr-2">{hl}</span>
                              <span className="font-mono-tech text-[10px] text-[#B88B4A]">0{i + 1}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            openQuickEnquiry({
                              type: "destination",
                              title: dest.name,
                              subtitle: `${dest.state_region} · ${dest.altitude || "Himalayan Hub"}`,
                              priceLabel: "Bespoke Quotation",
                              defaultDestination: dest.name
                            })
                          }
                          className="cc-btn-vermilion px-5 py-2.5 font-mono-tech text-[11px] uppercase cursor-pointer"
                        >
                          Enquire Hub
                        </button>
                        <Link
                          to={`/destinations/${dest.slug}`}
                          className="min-h-[44px] px-4 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-xs font-mono-tech uppercase text-[#F4F0E8] inline-flex items-center gap-1"
                        >
                          Dossier <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={dest.slug}
                  className={`cc-editorial-card group rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 overflow-hidden flex-col justify-between hover:border-[#B88B4A] hover:shadow-xl ${
                    idx >= 6 && !showAllDestinations ? "hidden md:flex" : "flex"
                  }`}
                >
                  <div>
                    <div className="relative h-64 overflow-hidden bg-[#0E1318]">
                      <img
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/20 to-transparent" />

                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-[#0E1318]/78 text-[#F4F0E8] font-mono-tech text-[11px] uppercase tracking-wider border border-[#F4F0E8]/15">
                          {String(idx + 1).padStart(2, "0")} · {dest.state_region}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[11px] font-semibold">
                          {dest.package_count > 0 ? `${dest.package_count} ${dest.package_count === 1 ? "Circuit" : "Circuits"}` : "Bespoke"}
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-[#F4F0E8]">
                        <span className="font-mono-tech text-[11px] text-[#B88B4A] block">
                          {dest.altitude || "Eastern Himalayas"}
                        </span>
                        <h3 className="font-serif-display text-2xl leading-tight mt-0.5">{dest.name}</h3>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-sm text-[#4E5A55] line-clamp-2 leading-relaxed">{dest.overview}</p>
                      <p className="mt-3 pt-3 border-t border-[#162620]/10 text-xs font-mono-tech text-[#162620]/80 truncate">
                        {dest.attractions.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-[#162620]/10 flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] text-[#4E5A55] truncate">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#B88B4A]" />
                      {dest.coordinates.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: "destination",
                            title: dest.name,
                            subtitle: `${dest.state_region} · ${dest.altitude || "Himalayan Hub"}`,
                            priceLabel: "Bespoke Quotation",
                            defaultDestination: dest.name
                          })
                        }
                        className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-[#FAF8F3] font-mono-tech text-[11px] uppercase font-semibold cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        className="min-h-[38px] px-2 text-xs font-mono-tech uppercase text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-0.5 font-semibold"
                      >
                        Guide <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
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
                className="w-full min-h-[44px] py-3 rounded-full border border-[#162620]/25 bg-[#FAF8F3] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {showAllDestinations ? 'Show Featured 6 Territories' : `Show All ${filteredDestinations.length} Territories`}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link to="/destinations" className="cc-btn-cedar px-7 py-3.5 font-mono-tech text-xs uppercase">
              <span>Explore All {DESTINATIONS.length} Eastern Himalayan Destinations</span>
              <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 4: 3D HIMALAYAN ROUTE ATLAS (NOCTURNAL SLATE #0E1318)
         ===================================================================== */}
      <section ref={atlasSectionRef} id="himalayan-route-atlas" className="scroll-mt-24 py-20 sm:py-28 bg-[#0E1318] text-[#F4F0E8] border-b border-[#B88B4A]/20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
                <Compass className="w-3.5 h-3.5" />
                03 · Interactive Geographic Storytelling
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#F4F0E8] mt-2 leading-[1.06]">
                Himalayan Circuit Atlas &amp; <em className="italic text-[#E9D7B7]">3D Gateway</em>
              </h2>
              <p className="text-sm sm:text-base text-[#F4F0E8]/75 mt-2 max-w-2xl font-light">
                Trace real driving corridors from Bagdogra (IXB) and NJP across Darjeeling, Sikkim, Zuluk, Bhutan, and Northeast India.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#162620] border border-[#B88B4A]/30 self-start md:self-auto">
              <button
                type="button"
                onClick={() => {
                  setAtlasSectionVisible(true);
                  setInteractiveMapTab('atlas');
                }}
                className={`min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  interactiveMapTab === 'atlas' ? 'bg-[#C85A32] text-[#FAF8F3]' : 'text-[#F4F0E8]/75 hover:text-[#F4F0E8]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Route Atlas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAtlasSectionVisible(true);
                  setInteractiveMapTab('globe');
                }}
                className={`min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  interactiveMapTab === 'globe' ? 'bg-[#C85A32] text-[#FAF8F3]' : 'text-[#F4F0E8]/75 hover:text-[#F4F0E8]'
                }`}
              >
                <GlobeIcon className="w-3.5 h-3.5" />
                <span>3D Corridor Radar</span>
              </button>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#B88B4A]/25 bg-[#162620]/50 p-4 sm:p-6 min-h-[480px]">
            {atlasSectionVisible ? (
              <Suspense
                fallback={
                  <div className="h-[480px] flex flex-col items-center justify-center text-[#F4F0E8]/70 font-mono-tech text-xs gap-3">
                    <div className="w-8 h-8 rounded-full border-2 border-[#B88B4A] border-t-transparent animate-spin" />
                    <span>Loading Eastern Himalayan Telemetry…</span>
                  </div>
                }
              >
                {interactiveMapTab === 'atlas' ? <EasternHimalayasMap /> : <HimalayanGatewayGlobe />}
              </Suspense>
            ) : (
              <div className="h-[480px] flex flex-col items-center justify-center text-[#F4F0E8]/70 font-mono-tech text-xs gap-3">
                <GlobeIcon className="w-8 h-8 text-[#B88B4A] opacity-75" />
                <span>Scroll or select a view to activate the 3D Himalayan Route Atlas</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 5: 16 CURATED TOUR CIRCUITS RUNWAY (TEA-MIST PARCHMENT)
         ===================================================================== */}
      <section id="circuits" className="scroll-mt-24 bg-[#F4F0E8] pt-20 pb-8 border-b border-[#162620]/14">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#C85A32] font-semibold">
              04 · Curated Circuits · 2N/3D to 6N/7D · Bespoke Quotations
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#162620] mt-2 leading-[1.06]">
              16 Expedition Circuits Across <em className="italic">Sikkim, Darjeeling &amp; Bhutan</em>
            </h2>
          </div>
          <Link to="/packages" className="cc-btn-cedar px-6 py-3 font-mono-tech text-xs uppercase self-start md:self-auto">
            <span>Compare All 16 Circuits</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
        </div>
        <div id="curated-packages" className="max-w-[1440px] mx-auto px-5 sm:px-10 pb-14">
          <MomentumGallery
            title="Featured Signature Circuits"
            eyebrow="3D Momentum Carousel · Drag or Use Arrow Keys"
            items={PACKAGES.slice(0, 6).map((pkg) => ({
              id: pkg.slug,
              title: pkg.name,
              category: pkg.destination,
              metricLabel: 'Duration',
              metricValue: pkg.duration,
              region: `${pkg.destination} · ${pkg.difficulty}`,
              description: pkg.overview,
              imageUrl: pkg.image,
              href: `/packages/${pkg.slug}`,
              price: 'Bespoke Quotation'
            }))}
          />
        </div>
      </section>

      {/* =====================================================================
          ACT 6: 6 VERIFIED PARTNER SANCTUARIES (DEODAR CEDAR #162620)
         ===================================================================== */}
      <section id="stays" className="scroll-mt-24 py-20 sm:py-28 bg-[#162620] text-[#F4F0E8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#F4F0E8]/14">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
                05 · Verified Hospitality Partners · Sikkim &amp; Darjeeling
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#F4F0E8] mt-2 leading-[1.06]">
                6 Partner Hotels &amp; <em className="italic text-[#E9D7B7]">Mountain Sanctuaries</em>
              </h2>
              <p className="text-sm sm:text-base text-[#F4F0E8]/78 mt-2 max-w-xl font-light">
                Direct room coordination across Gangtok, Darjeeling, Pelling, and Namchi with honest property notes and Bagdogra desk support.
              </p>
            </div>
            <Link to="/hotels" className="cc-btn-vermilion px-6 py-3 font-mono-tech text-xs uppercase self-start md:self-auto">
              <span>Browse All 6 Partner Stays</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 mt-10">
            {HOTELS.map((hotel, idx) => {
              const saved = isPlaceSaved(`hotel-${hotel.slug}`);
              const hotelLoc = `${hotel.city}, ${hotel.state}`;
              const imgMeta = getImageMeta(hotel.exterior_image);

              if (idx === 0) {
                return (
                  <article
                    key={hotel.slug}
                    className="cc-editorial-card group lg:col-span-3 rounded-3xl bg-[#0E1318]/78 border border-[#B88B4A]/35 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl"
                  >
                    <div className="lg:col-span-7 relative min-h-[280px] lg:min-h-[380px] overflow-hidden">
                      <img
                        src={hotel.exterior_image || "/images/himalayas/sikkim.jpg"}
                        alt={`${hotel.name} in ${hotel.city}, ${hotel.state} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0E1318]/75 hidden lg:block" />
                      <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#0E1318]/82 backdrop-blur-md border border-[#B88B4A]/45 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                        FLAGSHIP SANCTUARY · {hotelLoc}
                      </span>
                    </div>
                    <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-6">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B88B4A]">
                            01 / 06 · {hotel.category}
                          </span>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleBookmark(e, {
                                id: `hotel-${hotel.slug}`,
                                kind: "hotel",
                                title: hotel.name,
                                subtitle: hotelLoc,
                                priceLabel: "Partner Stay",
                                slugOrLink: `/hotels/${hotel.slug}`,
                                image: hotel.exterior_image || "/images/himalayas/sikkim.jpg"
                              })
                            }
                            aria-label={`Save ${hotel.name} to shortlist`}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                              saved ? "bg-[#C85A32] text-[#FAF8F3]" : "bg-[#162620] text-[#F4F0E8] hover:bg-[#C85A32]"
                            }`}
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                        <h3 className="font-serif-display text-3xl sm:text-4xl font-light text-[#F4F0E8] leading-tight mt-3">
                          {hotel.name}
                        </h3>
                        <p className="text-sm sm:text-base text-[#F4F0E8]/78 mt-3 leading-relaxed font-light">
                          {hotel.description}
                        </p>
                        <div className="mt-5 pt-4 border-t border-[#F4F0E8]/12 flex flex-wrap gap-x-4 gap-y-2 text-xs font-mono-tech text-[#E9D7B7]/85">
                          {hotel.amenities.slice(0, 4).map((amenity, i) => (
                            <span key={i}>• {amenity}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            openQuickEnquiry({
                              type: "hotel",
                              title: hotel.name,
                              subtitle: `${hotel.city}, ${hotel.state} · ${hotel.category}`,
                              priceLabel: "Partner Stay",
                              defaultDestination: hotel.city
                            })
                          }
                          className="cc-btn-vermilion px-6 py-3 font-mono-tech text-xs uppercase cursor-pointer"
                        >
                          Request Stay
                        </button>
                        <Link
                          to={`/hotels/${hotel.slug}`}
                          className="min-h-[44px] px-4 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-xs font-mono-tech uppercase text-[#F4F0E8] inline-flex items-center gap-1.5"
                        >
                          Property Dossier <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={hotel.slug}
                  className={`cc-editorial-card group rounded-2xl bg-[#0E1318]/58 border border-[#F4F0E8]/14 overflow-hidden flex-col justify-between hover:border-[#B88B4A] ${
                    idx >= 4 && !showAllHotels ? "hidden md:flex" : "flex"
                  }`}
                >
                  <div>
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={hotel.exterior_image || "/images/himalayas/sikkim.jpg"}
                        alt={`${hotel.name} in ${hotel.city}, ${hotel.state} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent" />
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-[#0E1318]/80 text-[#F4F0E8] font-mono-tech text-[11px] uppercase border border-[#B88B4A]/35">
                          0{idx + 1} · {hotelLoc}
                        </span>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleBookmark(e, {
                              id: `hotel-${hotel.slug}`,
                              kind: "hotel",
                              title: hotel.name,
                              subtitle: hotelLoc,
                              priceLabel: "Partner Stay",
                              slugOrLink: `/hotels/${hotel.slug}`,
                              image: hotel.exterior_image || "/images/himalayas/sikkim.jpg"
                            })
                          }
                          aria-label={`Save ${hotel.name} to shortlist`}
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            saved ? "bg-[#C85A32] text-[#FAF8F3]" : "bg-[#0E1318]/80 text-[#F4F0E8] hover:bg-[#C85A32]"
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                      <div className="absolute bottom-3.5 left-4 right-4">
                        <h3 className="font-serif-display text-2xl text-[#F4F0E8] leading-tight">{hotel.name}</h3>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-sm text-[#F4F0E8]/78 line-clamp-2 leading-relaxed font-light">
                        {hotel.description}
                      </p>
                      <p className="mt-3 pt-3 border-t border-[#F4F0E8]/10 text-xs font-mono-tech text-[#B88B4A] truncate">
                        {hotel.amenities.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-[#F4F0E8]/12 flex items-center justify-between gap-3">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="text-xs font-mono-tech uppercase text-[#B88B4A] hover:text-[#F4F0E8] transition-colors"
                    >
                      Property Dossier →
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        openQuickEnquiry({
                          type: "hotel",
                          title: hotel.name,
                          subtitle: `${hotel.city}, ${hotel.state} · ${hotel.category}`,
                          priceLabel: "Partner Stay",
                          defaultDestination: hotel.city
                        })
                      }
                      className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-[#FAF8F3] font-mono-tech text-[11px] uppercase font-semibold cursor-pointer"
                    >
                      Request Stay
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {HOTELS.length > 3 && (
            <div className="mt-8 text-center md:hidden">
              <button
                type="button"
                onClick={() => setShowAllHotels(!showAllHotels)}
                className="w-full min-h-[44px] py-3 rounded-full border border-[#F4F0E8]/25 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider cursor-pointer"
              >
                {showAllHotels ? 'Show Top 3 Stays' : `Show All ${HOTELS.length} Partner Stays`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          ACT 7: 17 MOUNTAIN CHAUFFEUR FLEET (TEA-MIST PARCHMENT)
         ===================================================================== */}
      <section id="fleet" className="scroll-mt-24 py-20 sm:py-28 bg-[#F4F0E8] text-[#162620] border-b border-[#162620]/14">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#162620]/14">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#C85A32] font-semibold">
                06 · Dedicated Mountain Chauffeur Fleet · 12 India &amp; 5 Bhutan
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#162620] mt-2 leading-[1.06]">
                17 Mountain Vehicles &amp; <em className="italic">Airport Transfers</em>
              </h2>
              <p className="text-sm sm:text-base text-[#4E5A55] mt-2 max-w-xl leading-relaxed">
                Hill-experienced drivers from Bagdogra (IXB), NJP, Gangtok, Darjeeling, and Thimphu. Taxi cancellations 24+ hours before scheduled pickup qualify for a 100% refund (&lt;24h and no-shows non-refundable;{' '}
                <Link to="/terms" className="underline underline-offset-4 hover:text-[#C85A32]">see Terms</Link>).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['All', '4 Seater Cabs', '6 Seater Cabs', '8+ Seater Cabs'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTaxiFilter(cat)}
                  className={`min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    taxiFilter === cat
                      ? 'bg-[#162620] text-[#F4F0E8]'
                      : 'bg-[#FAF8F3] text-[#162620] border border-[#162620]/16 hover:border-[#B88B4A]'
                  }`}
                >
                  {cat === 'All' ? 'All 17 Vehicles' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cinematic Bagdogra Fleet Hero Banner */}
          <div className="mt-10 rounded-3xl overflow-hidden bg-[#0E1318] text-[#F4F0E8] border border-[#B88B4A]/30 grid grid-cols-1 lg:grid-cols-12 shadow-xl">
            <div className="lg:col-span-5 relative min-h-[220px] overflow-hidden">
              <img
                src="/images/himalayas/suv_fleet.jpg"
                alt="MyTravelExpert mountain SUV fleet on Eastern Himalayan highway"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0E1318]/80 hidden lg:block" />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A]">
                  BAGDOGRA (IXB) · NJP · GANGTOK · THIMPHU DISPATCH
                </span>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#F4F0E8] mt-1.5">
                  Hill-Trained Chauffeurs &amp; High-Clearance Alpine Fleet
                </h3>
              </div>
              <div className="grid grid-cols-3 divide-x divide-[#F4F0E8]/14 border-y border-[#F4F0E8]/14 py-3.5">
                <div className="pr-3">
                  <span className="font-serif-display text-2xl sm:text-3xl text-[#E9D7B7] block leading-none">12</span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/68 mt-1 block">India Vehicles</span>
                </div>
                <div className="px-3">
                  <span className="font-serif-display text-2xl sm:text-3xl text-[#E9D7B7] block leading-none">05</span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/68 mt-1 block">Bhutan Fleet</span>
                </div>
                <div className="pl-3">
                  <span className="font-serif-display text-2xl sm:text-3xl text-[#C85A32] block leading-none">24h+</span>
                  <Link to="/terms" className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/75 hover:text-[#E9D7B7] underline underline-offset-4 mt-1 block">Taxi Refund (Terms)</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {filteredTaxis.slice(0, 6).map((taxi, idx) => (
              <div
                key={taxi.id}
                className={`cc-editorial-card rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 p-6 flex-col justify-between hover:border-[#B88B4A] hover:shadow-xl ${
                  idx >= 3 && !showAllTaxis ? "hidden md:flex" : "flex"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#162620]/10">
                    <span className="cc-index-numeral text-3xl text-[#B88B4A] leading-none">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F4F0E8] font-mono-tech text-[10px] uppercase tracking-wider text-[#162620] border border-[#162620]/12">
                      {taxi.category_tag} · {taxi.region}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-serif-display text-2xl text-[#162620] leading-tight">
                      {taxi.name}
                    </h3>
                    <p className="text-xs text-[#4E5A55] mt-1 font-mono-tech">
                      #{taxi.id} · {taxi.make} ({taxi.year})
                    </p>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#162620]/12 border-y border-[#162620]/12 py-3 my-4 text-center">
                    <div className="pr-2">
                      <span className="font-mono-tech text-[10px] uppercase text-[#4E5A55] block">Seats</span>
                      <span className="font-serif-display text-xl text-[#162620] font-medium">{taxi.seats}</span>
                    </div>
                    <div className="px-2">
                      <span className="font-mono-tech text-[10px] uppercase text-[#4E5A55] block">Bags</span>
                      <span className="font-serif-display text-xl text-[#162620] font-medium">{taxi.bags}</span>
                    </div>
                    <div className="pl-2">
                      <span className="font-mono-tech text-[10px] uppercase text-[#4E5A55] block">Hub</span>
                      <span className="font-mono-tech text-[11px] text-[#162620] font-semibold truncate block mt-1">{taxi.hub.split("/")[0].trim()}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#4E5A55] leading-relaxed">
                    {taxi.features.slice(0, 3).join(" · ")}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#162620]/12 flex items-center justify-between">
                  <Link to="/taxi" className="font-mono-tech text-xs uppercase text-[#162620] hover:text-[#C85A32] font-semibold">
                    Route Planner →
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: "taxi",
                        title: `#${taxi.id} ${taxi.name} (${taxi.hub})`,
                        subtitle: `${taxi.seats} Seats · ${taxi.bags} Bags`,
                        priceLabel: "Chauffeured Mountain Cab"
                      })
                    }
                    className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-[#FAF8F3] font-mono-tech text-[11px] uppercase font-semibold cursor-pointer"
                  >
                    Book Cab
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
                className="w-full min-h-[44px] py-3 rounded-full border border-[#162620]/25 bg-[#FAF8F3] text-[#162620] font-mono-tech text-xs uppercase cursor-pointer"
              >
                {showAllTaxis ? 'Show Top 3 Vehicles' : 'Show All 6 Featured Vehicles'}
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link to="/taxi" className="cc-btn-cedar px-7 py-3.5 font-mono-tech text-xs uppercase">
              <span>Explore All 17 Vehicles &amp; Luggage Fit Calculator</span>
              <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 8: TRAVEL JOURNAL & BAGDOGRA DESK (DEODAR CEDAR #162620)
         ===================================================================== */}
      <section id="desk" className="scroll-mt-24 py-20 sm:py-28 bg-[#162620] text-[#F4F0E8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
                07 · Direct Ground Operations · Bagdogra (IXB)
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#F4F0E8] leading-[1.06]">
                Authentic Mountain Journeys <em className="italic text-[#E9D7B7]">Without Guesswork</em>
              </h2>
              <p className="text-base text-[#F4F0E8]/80 leading-relaxed font-light">
                Every high-altitude permit, partner room, and mountain chauffeur dispatch is coordinated directly by our Bagdogra operations desk—Monday through Saturday, 8:00 AM to 8:00 PM IST.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  {
                    title: 'Official Permit Coordination',
                    desc: 'Nathula Pass (closed Mondays), Tsomgo Lake, North Sikkim PAP, Zuluk Silk Route, Bhutan Entry & SDF guidance, and Arunachal ILP.'
                  },
                  {
                    title: 'Published Cancellation & Refund Rules',
                    desc: 'Taxi bookings cancelled 24+ hours before scheduled pickup receive a 100% refund (<24h / no-shows non-refundable); packages carry 90% refund 15+ days prior and 50% at 7–14 days. Approved refunds process in 7–10 business days via original payment method.'
                  },
                  {
                    title: 'Direct Human Specialists',
                    desc: 'Reach our Bagdogra desk directly via WhatsApp, phone, or our AI-assisted Mountain Desk Studio.'
                  }
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <CheckCircle2 className="w-5 h-5 text-[#B88B4A] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-base font-medium text-[#F4F0E8]">{item.title}</h3>
                      <p className="text-sm text-[#F4F0E8]/72 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-8 rounded-3xl bg-[#0E1318]/75 border border-[#B88B4A]/32 space-y-6">
                <div className="flex items-center justify-between border-b border-[#F4F0E8]/12 pb-4">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A]">
                      Ground Operations Office
                    </span>
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] mt-1">
                      Bagdogra (IXB) &amp; NJP Desk
                    </h3>
                  </div>
                  <span className="font-mono-tech text-xs text-[#C85A32] font-semibold">PIN 734014</span>
                </div>

                <div className="space-y-3.5 text-sm sm:text-base text-[#F4F0E8]/85">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                    <span>{COMPANY_INFO.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#C85A32] shrink-0" />
                    <a href="tel:+918001247778" className="hover:text-[#B88B4A] font-mono-tech font-semibold">
                      {COMPANY_INFO.phone_display}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#B88B4A] shrink-0" />
                    <span className="text-sm">Mon–Sat: 8:00 AM – 8:00 PM IST · Sunday: Closed</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F4F0E8]/12 space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'custom',
                        title: 'Custom Eastern Himalayan & Bhutan Itinerary',
                        subtitle: 'Prepared for direct WhatsApp & phone confirmation with our Bagdogra desk'
                      })
                    }
                    className="cc-btn-vermilion w-full py-3.5 text-xs uppercase cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Start Custom Trip Enquiry</span>
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to plan a custom Eastern Himalayan holiday.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] py-2.5 px-4 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#B88B4A]" />
                      <span>WhatsApp Desk</span>
                    </a>
                    <Link
                      to="/contact"
                      className="min-h-[44px] py-2.5 px-4 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider inline-flex items-center justify-center"
                    >
                      Contact Page →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Hub Strip */}
          <div className="pt-10 border-t border-[#F4F0E8]/14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/planner" className="p-5 rounded-2xl bg-[#0E1318]/55 hover:border-[#B88B4A] border border-[#F4F0E8]/14 transition flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#B88B4A] font-mono-tech text-[11px] uppercase">
                <span>Mountain Desk Studio</span>
                <Camera className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">AI Concierge &amp; Itinerary Builder</h3>
              <p className="text-xs text-[#F4F0E8]/72">Build day-by-day circuits and generate custom trip blueprints.</p>
            </Link>

            <Link to="/magazine" className="p-5 rounded-2xl bg-[#0E1318]/55 hover:border-[#B88B4A] border border-[#F4F0E8]/14 transition flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#B88B4A] font-mono-tech text-[11px] uppercase">
                <span>{MAGAZINE_ARTICLES.length} Field Dispatches</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">Eastern Himalayan Journal</h3>
              <p className="text-xs text-[#F4F0E8]/72">2026 guides for Sikkim, Darjeeling, Zuluk Silk Route &amp; Dooars.</p>
            </Link>

            <Link to="/destinations" className="p-5 rounded-2xl bg-[#0E1318]/55 hover:border-[#B88B4A] border border-[#F4F0E8]/14 transition flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#B88B4A] font-mono-tech text-[11px] uppercase">
                <span>15 Territories</span>
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">Regional Dossiers</h3>
              <p className="text-xs text-[#F4F0E8]/72">Altitudes, official permit rules, and seasonal travel windows.</p>
            </Link>

            <Link to="/contact" className="p-5 rounded-2xl bg-[#0E1318]/55 hover:border-[#B88B4A] border border-[#F4F0E8]/14 transition flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#B88B4A] font-mono-tech text-[11px] uppercase">
                <span>Direct Assistance</span>
                <Phone className="w-4 h-4" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">Bagdogra (IXB) Desk</h3>
              <p className="text-xs text-[#F4F0E8]/72">Speak with our local ground operations team in Siliguri.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
