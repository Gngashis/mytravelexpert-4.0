import React, { useState, useRef, useEffect, useMemo, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Compass,
  MapPin,
  MessageCircle,
  Mountain,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  ShieldCheck,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl,
  slugify
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { CinematicPageMasthead } from '../components/layout/CinematicPageMasthead';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { PermitDossierCard } from '../components/common/PermitDossierCard';
import { ElevationRibbon, ElevationStop } from '../components/motion/ElevationRibbon';
import { DestinationHeroCinematic } from '../components/destination/DestinationHeroCinematic';
import { TerritoryFieldGuide } from '../components/destination/TerritoryFieldGuide';
import { SeasonalAcclimatizationMatrix } from '../components/destination/SeasonalAcclimatizationMatrix';
import { MobileExpeditionBar } from '../components/package/MobileExpeditionBar';
import { NotFoundPage } from './NotFoundPage';

const FunctionalTravelGlobe = React.lazy(() =>
  import('../components/globe/FunctionalTravelGlobe').then((m) => ({ default: m.FunctionalTravelGlobe }))
);

type TerritoryFilter = 'All' | 'Sikkim' | 'West Bengal' | 'Bhutan' | 'Northeast';
type AltitudeFilter = 'all' | 'valley' | 'ridge' | 'pass';

const parseAltitudeMeters = (alt?: string | null): number => {
  if (!alt) return 0;
  const match = alt.match(/(\d[\d,]*)\s*m/i) || alt.match(/(\d[\d,]*)\s*ft/i);
  if (!match) return 0;
  const num = parseInt(match[1].replace(/,/g, ''), 10);
  return alt.toLowerCase().includes('ft') ? Math.round(num * 0.3048) : num;
};

export const DestinationsIndexPage: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<TerritoryFilter>('All');
  const [altitudeFilter, setAltitudeFilter] = useState<AltitudeFilter>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'altitude-asc' | 'altitude-desc'>('featured');
  const [savedOnly, setSavedOnly] = useState(false);
  const [tick, setTick] = useState(0);

  const filtered = useMemo(() => {
    void tick;
    const q = query.trim().toLowerCase();
    const list = DESTINATIONS.filter((d) => {
      // Territory filter
      if (regionFilter !== 'All') {
        if (regionFilter === 'Bhutan') {
          if (d.country !== 'Bhutan' && d.state_region !== 'Bhutan') return false;
        } else if (regionFilter === 'Northeast') {
          if (!['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(d.state_region)) return false;
        } else if (regionFilter === 'West Bengal') {
          if (d.state_region !== 'West Bengal') return false;
        } else if (regionFilter === 'Sikkim') {
          if (d.state_region !== 'Sikkim') return false;
        }
      }

      // Altitude strata filter
      const altM = parseAltitudeMeters(d.altitude);
      if (altitudeFilter === 'valley' && altM > 1500) return false;
      if (altitudeFilter === 'ridge' && (altM <= 1500 || altM > 2500)) return false;
      if (altitudeFilter === 'pass' && altM <= 2500) return false;

      // Saved filter
      if (savedOnly && !isPlaceSaved(`dest-${d.slug}`)) return false;

      // Search query
      if (q) {
        const haystack = [
          d.name,
          d.city,
          d.state_region,
          d.country,
          d.altitude || '',
          d.overview,
          ...d.attractions
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'altitude-asc') {
      return [...list].sort((a, b) => parseAltitudeMeters(a.altitude) - parseAltitudeMeters(b.altitude));
    }
    if (sortBy === 'altitude-desc') {
      return [...list].sort((a, b) => parseAltitudeMeters(b.altitude) - parseAltitudeMeters(a.altitude));
    }
    return list;
  }, [regionFilter, altitudeFilter, query, sortBy, savedOnly, tick]);

  const clearFilters = () => {
    setRegionFilter('All');
    setAltitudeFilter('all');
    setQuery('');
    setSortBy('featured');
    setSavedOnly(false);
  };

  return (
    <div className="bg-[#F4F0E8] cc-parchment-grain text-[#162620] min-h-screen pb-24">
      <CinematicPageMasthead
        eyebrow="15 Eastern Himalayan Territories · Sikkim · Darjeeling · Bhutan · Dooars · Northeast"
        title={<>Himalayan Hubs &amp; <em className="italic text-[#E9D7B7]">Territories</em></>}
        description="Explore 15 canonical hubs across the Eastern Himalayas—from Darjeeling's misty tea ridges and North Sikkim's glacial passes to the monastic valleys of Bhutan and Dooars wildlife corridors."
        image="/images/himalayas/sikkim.jpg"
        imageAlt="Eastern Himalayan alpine ridge in Sikkim"
        telemetry="180 M — 5,430 M · 15 CANONICAL HUBS"
        conciergePrompt="Help me choose the best Eastern Himalayan destinations for my travel dates"
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter destinations by territory">
          {[
            { id: 'All', label: 'All 15 Hubs' },
            { id: 'Sikkim', label: 'Sikkim' },
            { id: 'West Bengal', label: 'Darjeeling & Bengal' },
            { id: 'Bhutan', label: 'Kingdom of Bhutan' },
            { id: 'Northeast', label: 'Northeast' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegionFilter(tab.id as TerritoryFilter)}
              aria-pressed={regionFilter === tab.id}
              className={`cc-tactile-press min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                regionFilter === tab.id
                  ? 'bg-[#C85A32] text-[#FAF8F3] border border-[#C85A32] shadow-md'
                  : 'bg-[#080C0E]/70 border border-[#F4F0E8]/22 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CinematicPageMasthead>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">

        {/* Discovery & Altitude Control Bar */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/12">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[260px]">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4E5A55] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination, pass, or monastery..."
              aria-label="Search destinations"
              className="w-full min-h-[44px] pl-11 pr-4 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/60 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50 focus:border-[#B88B4A] transition-all"
            />
          </div>

          {/* Altitude Strata Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4E5A55] mr-1 hidden sm:inline">
              Altitude:
            </span>
            {[
              { id: 'all', label: 'All Altitudes' },
              { id: 'valley', label: 'Valleys (< 1,500 m)' },
              { id: 'ridge', label: 'Ridges (1,500–2,500 m)' },
              { id: 'pass', label: 'High Passes (> 2,500 m)' }
            ].map((alt) => (
              <button
                key={alt.id}
                type="button"
                onClick={() => setAltitudeFilter(alt.id as AltitudeFilter)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg font-mono-tech text-xs tracking-wider transition-all cursor-pointer ${
                  altitudeFilter === alt.id
                    ? 'bg-[#B88B4A] text-white font-bold'
                    : 'bg-white border border-[#162620]/10 text-[#4E5A55] hover:text-[#162620]'
                }`}
              >
                {alt.label}
              </button>
            ))}
          </div>

          {/* Sort & Bookmarks */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4E5A55]">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort destinations"
                className="min-h-[42px] px-3 py-1.5 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech uppercase tracking-wider text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50 cursor-pointer"
              >
                <option value="featured">Featured Order</option>
                <option value="name-asc">Alphabetical (A–Z)</option>
                <option value="altitude-asc">Altitude: Low → High</option>
                <option value="altitude-desc">Altitude: High → Low</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                savedOnly
                  ? 'bg-[#C85A32] text-white font-bold'
                  : 'bg-white border border-[#162620]/14 text-[#162620] hover:border-[#162620]/40'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">Saved</span>
            </button>
          </div>
        </div>

        {/* Active Filter Clear Prompt */}
        {(regionFilter !== 'All' || altitudeFilter !== 'all' || query.trim() !== '' || savedOnly || sortBy !== 'featured') && (
          <div className="mt-4 flex items-center justify-between text-xs text-[#4E5A55] font-mono-tech">
            <span>Showing {filtered.length} of {DESTINATIONS.length} canonical destinations</span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[#C85A32] hover:underline cursor-pointer font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* 15 Editorial Destination Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filtered.map((dest, idx) => {
            const shortTitle = dest.name.split(' - ')[0].split(' – ')[0].toUpperCase();
            const saved = isPlaceSaved(`dest-${dest.slug}`);
            const imgMeta = getImageMeta(dest.image);
            const altitudeStr = dest.altitude || dest.coordinates.label.split(' · ')[2] || 'Himalayan Corridor';

            return (
              <div
                key={dest.slug}
                className="group relative h-[480px] rounded-3xl overflow-hidden border border-[#162620]/14 bg-[#162620] text-[#F4F0E8] shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-7"
              >
                {/* Background Image with Cinematic Gradient */}
                <img
                  src={dest.image}
                  alt={`${dest.name} — ${imgMeta.imageAlt}`}
                  width={imgMeta.imageWidth}
                  height={imgMeta.imageHeight}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/50 to-black/35 pointer-events-none" />

                {/* Top Badge Strip */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#162620]/80 backdrop-blur-md border border-[#F4F0E8]/15 font-mono-tech text-xs text-[#F4F0E8]">
                      0{idx + 1} · {dest.state_region}
                    </span>
                    {dest.package_count > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs font-bold">
                        {dest.package_count} {dest.package_count === 1 ? 'Circuit' : 'Circuits'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleSavedPlace({
                        id: `dest-${dest.slug}`,
                        kind: 'destination',
                        title: dest.name,
                        subtitle: `${dest.city}, ${dest.state_region}`,
                        priceLabel: 'Bespoke Himalayan Journey',
                        slugOrLink: `/destinations/${dest.slug}`,
                        image: dest.image
                      });
                      setTick((t) => t + 1);
                    }}
                    aria-label={`Save ${dest.name}`}
                    className={`w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      saved
                        ? 'bg-[#C85A32] text-white'
                        : 'bg-black/50 backdrop-blur-md border border-white/20 text-white hover:bg-[#B88B4A]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Bottom Content Dossier */}
                <div className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2 font-mono-tech text-xs text-[#B88B4A] uppercase tracking-wider font-semibold">
                    <Mountain className="w-3.5 h-3.5 shrink-0" />
                    <span>{altitudeStr}</span>
                  </div>

                  <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] leading-tight">
                    {dest.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#F4F0E8]/85 line-clamp-2 leading-relaxed">
                    {dest.overview}
                  </p>

                  <div className="pt-3 border-t border-[#F4F0E8]/15 flex items-center justify-between font-mono-tech text-xs">
                    <span className="text-[#F4F0E8]/70">
                      Bespoke Itinerary
                    </span>
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="inline-flex items-center gap-1.5 text-[#B88B4A] hover:text-[#C85A32] font-semibold transition-colors"
                    >
                      <span>Explore Dossier</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Watermark Wordmark Background */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute left-4 right-4 bottom-0 h-[52px] overflow-hidden flex items-start"
                >
                  <span className="font-serif-display text-[60px] leading-[0.88] font-bold tracking-[-0.03em] text-white/10 uppercase whitespace-nowrap">
                    {shortTitle}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3D Himalayan Globe Band */}
      <div className="mt-24 min-h-[480px]">
        <Suspense
          fallback={
            <div className="h-[480px] flex flex-col items-center justify-center text-[#4E5A55] font-mono-tech text-xs gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#162620] border-t-transparent animate-spin" />
              <span>Loading 3D Himalayan Route Globe...</span>
            </div>
          }
        >
          <FunctionalTravelGlobe />
        </Suspense>
      </div>
    </div>
  );
};

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const rawDecoded = decodeURIComponent(slug || '');
  const normalizedSlug = slugify(rawDecoded);

  const dest =
    DESTINATIONS.find((d) => d.slug.toLowerCase() === normalizedSlug) ||
    DESTINATIONS.find((d) => d.slug.toLowerCase() === rawDecoded.toLowerCase()) ||
    DESTINATIONS.find((d) => normalizedSlug.includes(d.name.split(' ')[0].toLowerCase()));

  if (!dest) {
    return <NotFoundPage />;
  }

  const [audioOn, setAudioOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const toggleAmbientSound = async () => {
    if (audioOn) {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.15);
      }
      setAudioOn(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        setAudioOn(false);
        return;
      }
      if (!audioCtxRef.current) {
        const ctx: AudioContext = new AudioCtx();
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 0.12;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        const gain = ctx.createGain();
        gain.gain.value = 0.06;

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        whiteNoise.start(0);

        audioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      } else if (audioCtxRef.current && gainNodeRef.current) {
        if (audioCtxRef.current.state === 'suspended') {
          await audioCtxRef.current.resume().catch(() => {});
        }
        gainNodeRef.current.gain.setTargetAtTime(0.06, audioCtxRef.current.currentTime, 0.2);
      }
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  };

  // Linked packages
  const directPackages = PACKAGES.filter(
    (p) =>
      (dest.package_slugs && dest.package_slugs.includes(p.slug)) ||
      (dest.packages && dest.packages.includes(p.name)) ||
      (dest.packages &&
        dest.packages.some((raw) => {
          const cleanRaw = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
          const cleanPkg = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
          return cleanPkg.includes(cleanRaw) || cleanRaw.includes(cleanPkg);
        }))
  );

  // Corridor elevation curve
  const destinationStops: ElevationStop[] = useMemo(() => {
    const isBhutan = dest.country === 'Bhutan' || dest.state_region === 'Bhutan';
    const isNorthSikkim = dest.slug.includes('lachen') || dest.slug.includes('lachung');
    const isZuluk = dest.slug.includes('zuluk');

    if (isBhutan) {
      return [
        { label: 'Bagdogra (IXB)', elevation: '126 m', meters: 126, note: 'Arrival gateway' },
        { label: 'Phuentsholing', elevation: '298 m', meters: 298, note: 'Bhutan border gate & biometric permit' },
        { label: 'Thimphu', elevation: '2,334 m', meters: 2334, note: 'Capital & Tashichho Dzong' },
        { label: 'Dochula Pass', elevation: '3,100 m', meters: 3100, note: '108 memorial chortens' },
        { label: 'Paro Taktsang', elevation: '3,120 m', meters: 3120, note: 'Tiger’s Nest cliffside sanctuary' }
      ];
    }

    if (isNorthSikkim) {
      return [
        { label: 'Bagdogra (IXB)', elevation: '126 m', meters: 126, note: 'Plains airport pickup' },
        { label: 'Gangtok', elevation: '1,650 m', meters: 1650, note: 'Protected Area Permit clearance' },
        { label: 'Lachung', elevation: '2,700 m', meters: 2700, note: 'Valley of flowers gateway' },
        { label: 'Yumthang Zero Pt', elevation: '4,663 m', meters: 4663, note: 'Snowline military boundary' },
        { label: 'Gurudongmar', elevation: '5,430 m', meters: 5430, note: 'Sacred high glacial lake' }
      ];
    }

    if (isZuluk) {
      return [
        { label: 'Bagdogra (IXB)', elevation: '126 m', meters: 126, note: 'Gateway dispatch' },
        { label: 'Rongli', elevation: '520 m', meters: 520, note: 'SDPO permit checkpoint' },
        { label: 'Zuluk', elevation: '2,865 m', meters: 2865, note: '32 hairpin silk route loops' },
        { label: 'Lungthung', elevation: '3,780 m', meters: 3780, note: 'Kanchenjunga dawn viewpoint' },
        { label: 'Kupup Lake', elevation: '4,000 m', meters: 4000, note: 'Elephant lake pass' }
      ];
    }

    // Default Sikkim / Darjeeling circuit
    return [
      { label: 'Bagdogra (IXB)', elevation: '126 m', meters: 126, note: 'Gateway airport' },
      { label: 'Mirik Lake', elevation: '1,495 m', meters: 1495, note: 'Pine forest foothills' },
      { label: 'Kurseong', elevation: '1,458 m', meters: 1458, note: 'Tea estate ridge' },
      { label: 'Darjeeling', elevation: '2,042 m', meters: 2042, note: 'Chowrasta & toy train' },
      { label: 'Tiger Hill', elevation: '2,590 m', meters: 2590, note: 'Kanchenjunga sunrise peak' }
    ];
  }, [dest]);

  const transitEstimate = useMemo(() => {
    const s = dest.slug.toLowerCase();
    if (s.includes('darjeeling')) return { km: '68 km', hours: '2.75 hrs', route: 'Via Matigara, Kurseong & Batasia Loop (NH110)' };
    if (s.includes('gangtok')) return { km: '124 km', hours: '4.5 hrs', route: 'Via Sevoke, Coronation Bridge & Rangpo (NH10)' };
    if (s.includes('kalimpong')) return { km: '74 km', hours: '2.5 hrs', route: 'Via Teesta Bazar & Peshok Tea Gardens' };
    if (s.includes('pelling')) return { km: '135 km', hours: '4.75 hrs', route: 'Via Jorethang & Legship over Rangeet River' };
    if (s.includes('zuluk')) return { km: '110 km', hours: '4.0 hrs', route: 'Via Rongli SDPO Permit Checkpost & Silk Route loops' };
    if (s.includes('thimphu') || s.includes('paro') || dest.country === 'Bhutan') return { km: '320 km', hours: '8.5 hrs', route: 'Via Phuentsholing Border Gate & Chukha Highway' };
    if (s.includes('dooars')) return { km: '85 km', hours: '2.0 hrs', route: 'Via Malbazar, Sevoke & Gorumara forest belt' };
    return { km: '85 km', hours: '3.0 hrs', route: 'Via Bagdogra / NJP hill transit corridor' };
  }, [dest]);

  const territoryKey =
    dest.country === 'Bhutan' || dest.state_region === 'Bhutan'
      ? 'Bhutan'
      : dest.state_region === 'Sikkim'
      ? 'Sikkim'
      : dest.state_region === 'Arunachal Pradesh'
      ? 'Arunachal Pradesh'
      : dest.state_region === 'Assam'
      ? 'Assam'
      : dest.state_region === 'Meghalaya'
      ? 'Meghalaya'
      : 'West Bengal';

  const handleOpenEnquiry = () => {
    openQuickEnquiry({
      type: 'destination',
      title: dest.name,
      subtitle: `${dest.city}, ${dest.state_region} · ${dest.coordinates.label}`,
      priceLabel: 'Bespoke Himalayan Circuit',
      defaultDestination: dest.name
    });
  };

  return (
    <div className="bg-[#F4F0E8] text-[#162620] min-h-screen pb-28 lg:pb-16 max-w-full overflow-x-clip">
      {/* SECTION 1: Cinematic Full-Bleed Atmospheric Hero with Technical Crop Marks */}
      <DestinationHeroCinematic
        dest={dest}
        audioOn={audioOn}
        onToggleAudio={toggleAmbientSound}
      />

      {/* SECTION 2: Topographical Profile & Transit Telemetry */}
      <section id="section-profile" className="scroll-mt-24 py-16 max-w-[1440px] mx-auto px-5 sm:px-10">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#162620]/14">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-1">
                01 · TOPOGRAPHICAL TRANSECT &amp; TRANSIT VECTORS
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
                Ascent Profile &amp; Route Telemetry
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech text-[#4E5A55]">
              <div className="p-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/12 flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />
                <span>IXB Distance: <strong>{transitEstimate.km}</strong> (~{transitEstimate.hours})</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/12 flex items-center gap-2">
                <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>Base Gateway: <strong>Bagdogra Airport (126 M)</strong></span>
              </div>
            </div>
          </div>

          <ElevationRibbon
            stops={destinationStops}
            title={`Topographical Profile · Ascent to ${dest.city}`}
            eyebrow="Continuous Topographical Elevation Transect"
          />

          <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono-tech text-[#162620]">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C85A32] shrink-0" />
              <span>
                <strong>Ground Chauffeur Corridor:</strong> {transitEstimate.route}
              </span>
            </div>
            <Link
              to="/taxi"
              className="text-[#C85A32] hover:text-[#B04C27] font-bold uppercase tracking-wider flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Inspect Mountain Fleet</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 3: Curated Territory Field Guide & Landmark Deck */}
      <section className="py-12 max-w-[1440px] mx-auto px-5 sm:px-10">
        <TerritoryFieldGuide
          destinationName={dest.name}
          cityName={dest.city}
          attractions={dest.attractions}
        />
      </section>

      {/* SECTION 4: Microclimates & Seasonal Radar */}
      <section className="py-12 max-w-[1440px] mx-auto px-5 sm:px-10">
        <SeasonalAcclimatizationMatrix
          destinationName={dest.name}
          cityName={dest.city}
          altitude={dest.altitude}
          stateRegion={dest.state_region}
          country={dest.country}
        />
      </section>

      {/* SECTION 5: Linked Tour Packages passing through this Destination */}
      {directPackages.length > 0 && (
        <section id="section-circuits" className="scroll-mt-24 py-16 bg-[#FAF8F3] border-y border-[#162620]/12">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-1">
                  04 · CURATED CIRCUITS ROUTING THROUGH {dest.city.toUpperCase()}
                </span>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
                  Published Expedition Packages
                </h2>
              </div>
              <Link
                to="/packages"
                className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] hover:text-[#C85A32] flex items-center gap-1 font-semibold"
              >
                <span>View All 16 Circuits</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {directPackages.map((pkg) => {
                const pkgImg = getImageMeta(pkg.image);
                return (
                  <div
                    key={pkg.slug}
                    className="rounded-3xl bg-white border border-[#162620]/14 overflow-hidden flex flex-col justify-between hover:border-[#B88B4A] transition-all duration-300 shadow-sm hover:shadow-xl group"
                  >
                    <div>
                      <div className="relative h-56 bg-[#162620] overflow-hidden">
                        <img
                          src={pkg.image}
                          alt={`${pkg.name} — ${pkgImg.imageAlt}`}
                          width={pkgImg.imageWidth}
                          height={pkgImg.imageHeight}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-transparent to-transparent" />
                        <span className="absolute top-3.5 left-3.5 px-3.5 py-1 rounded-full bg-[#162620]/85 text-[#F4F0E8] font-mono-tech text-xs font-semibold backdrop-blur-md border border-white/10">
                          {pkg.duration} · {pkg.group_size}
                        </span>
                        <span className="absolute bottom-3 left-3.5 text-white/90 font-mono-tech text-[11px] uppercase tracking-wider">
                          {pkg.difficulty} · Staged Meal Inclusions
                        </span>
                      </div>
                      <div className="p-6 sm:p-7 space-y-3">
                        <h3 className="font-serif-display text-2xl text-[#162620] leading-snug group-hover:text-[#C85A32] transition-colors">
                          {pkg.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4E5A55] line-clamp-3 leading-relaxed font-light">
                          {pkg.overview}
                        </p>
                        <div className="pt-2 flex items-center justify-between text-xs font-mono-tech text-[#B88B4A] border-t border-[#162620]/10 font-semibold">
                          <span>Private Mountain Vehicle</span>
                          <span>Bespoke Desk Quotation</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 pt-0 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleOpenEnquiry}
                        className="cc-tactile-press min-h-[42px] px-4 rounded-full border border-[#162620]/20 text-[#162620] hover:border-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="cc-tactile-press min-h-[42px] px-5 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-semibold hover:bg-[#C85A32] transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <span>Inspect Itinerary</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: Regulatory Permits & Ground Operations Desk */}
      <section id="section-logistics" className="scroll-mt-24 py-16 max-w-[1440px] mx-auto px-5 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <PermitDossierCard
              territory={territoryKey as any}
              destinationName={dest.name}
            />
          </div>

          <div className="lg:col-span-6 p-8 rounded-3xl bg-[#162620] text-[#F4F0E8] border border-white/10 shadow-xl space-y-6">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-bold block mb-1">
                05 · BAGDOGRA OPERATIONS DESK (IXB)
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                Ground Logistics Coordination for {dest.city}
              </h3>
              <p className="text-xs sm:text-sm text-[#F4F0E8]/80 mt-2 leading-relaxed font-light">
                Every mountain journey to {dest.city} is coordinated directly from our Bagdogra logistics office. Reach our duty team for real-time weather, vehicle availability, and permit staging.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono-tech pt-2 border-t border-white/15">
              <div>
                <span className="text-[#B88B4A] block uppercase font-bold">Desk Phone</span>
                <span className="text-[#FAF8F3] text-sm mt-0.5 block">{COMPANY_INFO.phone_display}</span>
              </div>
              <div>
                <span className="text-[#B88B4A] block uppercase font-bold">Duty Hours</span>
                <span className="text-[#FAF8F3] text-sm mt-0.5 block">{COMPANY_INFO.operating_hours.mon_sat}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleOpenEnquiry}
                className="cc-tactile-press min-h-[46px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Request Custom Circuit for {dest.city}</span>
              </button>

              <a
                href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like to plan a trip to ${dest.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="cc-tactile-press min-h-[46px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#B88B4A]" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Contextual Mobile Action Dock */}
      <MobileExpeditionBar
        title={dest.name.split(' - ')[0]}
        meta={`${dest.city} · ${dest.altitude || 'Himalayan Ridge'}`}
        onOpenEnquiry={handleOpenEnquiry}
        whatsappMessage={`Hello MyTravelExpert! I am viewing ${dest.name} and would like to request an itinerary quote.`}
        ctaText="Plan Journey"
      />
    </div>
  );
};

