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
  VolumeX
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  buildWhatsAppUrl,
  formatINR,
  slugify
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { NotFoundPage } from './NotFoundPage';

const FunctionalTravelGlobe = React.lazy(() =>
  import('../components/globe/FunctionalTravelGlobe').then((m) => ({ default: m.FunctionalTravelGlobe }))
);

export const DestinationsIndexPage: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'West Bengal' | 'Bhutan' | 'Assam' | 'Meghalaya' | 'Arunachal Pradesh'>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'altitude-asc' | 'altitude-desc' | 'price-asc' | 'price-desc'>('featured');
  const [savedOnly, setSavedOnly] = useState(false);
  const [tick, setTick] = useState(0);

  const filtered = useMemo(() => {
    void tick; // re-evaluate saved-place state when bookmarks change
    const q = query.trim().toLowerCase();
    const list = DESTINATIONS.filter((d) => {
      if (regionFilter !== 'All') {
        if (regionFilter === 'Bhutan') {
          if (d.country !== 'Bhutan' && d.state_region !== 'Bhutan') return false;
        } else if (d.state_region !== regionFilter) {
          return false;
        }
      }
      if (savedOnly && !isPlaceSaved(`dest-${d.slug}`)) return false;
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
    const parseAlt = (alt?: string | null) => {
      const m = alt?.match(/\d[\d,]*/);
      return m ? parseInt(m[0].replace(/,/g, ''), 10) : 0;
    };
    if (sortBy === 'altitude-asc') {
      return [...list].sort((a, b) => parseAlt(a.altitude) - parseAlt(b.altitude));
    }
    if (sortBy === 'altitude-desc') {
      return [...list].sort((a, b) => parseAlt(b.altitude) - parseAlt(a.altitude));
    }
    return list;
  }, [regionFilter, query, sortBy, savedOnly, tick]);

  const hasActiveFilters =
    regionFilter !== 'All' || query.trim() !== '' || savedOnly || sortBy !== 'featured';

  const clearFilters = () => {
    setRegionFilter('All');
    setQuery('');
    setSortBy('featured');
    setSavedOnly(false);
  };

  return (
    <div className="bg-[#FBF9F4] text-[#14211D] min-h-screen pt-28 pb-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Breadcrumbs className="mb-4" />
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#14211D]/15">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#0D7A6F] font-bold">
              15 Eastern Himalayan Destinations · Sikkim, Darjeeling, Dooars, Bhutan, Assam, Meghalaya &amp; Arunachal Pradesh
            </span>
            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[52px] text-[#14211D] mt-2 leading-[1.08]">
              Eastern Himalayan Destinations
            </h1>
            <p className="text-base sm:text-lg text-[#14211D]/85 mt-2 max-w-2xl font-light leading-relaxed">
              Discover all 15 published destinations—from the 8 package hubs (Sikkim, Darjeeling, Bhutan, Kurseong, Zuluk, Dooars, Lachen, Kalimpong) to the custom guide hubs across the Eastern Himalayas and Northeast (Ravangla, Mirik, Pelling, Lachung, Assam, Meghalaya, Arunachal Pradesh).
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter destinations by region">
            {(['All', 'Sikkim', 'West Bengal', 'Bhutan', 'Assam', 'Meghalaya', 'Arunachal Pradesh'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionFilter(tab)}
                aria-pressed={regionFilter === tab}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl font-mono-tech text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center font-semibold ${
                  regionFilter === tab
                    ? 'bg-[#0D7A6F] text-white font-bold shadow-md'
                    : 'bg-[#E2DBD0] text-[#14211D] hover:bg-[#0D7A6F]/20'
                }`}
              >
                {tab === 'All' ? 'All 15 Hubs' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Discovery Toolbar: search, sort, saved places */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#14211D]/50 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations, cities, attractions…"
              aria-label="Search destinations"
              className="w-full min-h-[48px] pl-11 pr-4 rounded-xl bg-white border border-[#14211D]/15 text-sm text-[#14211D] placeholder:text-[#14211D]/45 focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/50 focus:border-[#0D7A6F] transition-shadow"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#14211D]/70">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'featured' | 'name-asc' | 'price-asc' | 'price-desc')
                }
                aria-label="Sort destinations"
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#14211D]/15 text-xs font-mono-tech uppercase tracking-wider text-[#14211D] focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/50 cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="name-asc">Name A–Z</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                savedOnly
                  ? 'bg-[#D96B27] text-white font-bold shadow-md'
                  : 'bg-[#E2DBD0] text-[#14211D] hover:bg-[#0D7A6F]/20'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? 'fill-current' : ''}`} />
              Saved Only
            </button>
          </div>
        </div>

        <p aria-live="polite" className="mt-4 font-mono-tech text-xs text-[#14211D]/60">
          Showing {filtered.length} of {DESTINATIONS.length} published destinations
          {query.trim() !== '' && ` matching “${query.trim()}”`}
          {regionFilter !== 'All' && ` in ${regionFilter}`}
          {savedOnly && ' · saved places only'}
        </p>

        {/* Editorial Territory Atlas Layout */}
        <div className="mt-8 space-y-10">
          {filtered.length === 0 && (
            <div className="rounded-[28px] border-2 border-dashed border-[#14211D]/20 bg-white/60 px-6 py-20 text-center">
              <Compass className="w-10 h-10 mx-auto text-[#0D7A6F]/60" aria-hidden="true" />
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#14211D] mt-4">
                No destinations match your search
              </h2>
              <p className="text-sm text-[#14211D]/70 mt-2 max-w-md mx-auto">
                Try a different keyword, region, or clear the saved-only filter to explore all
                12 published destinations.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 min-h-[44px] px-6 py-3 rounded-xl bg-[#0D7A6F] text-white font-mono-tech text-xs uppercase tracking-wider hover:bg-[#0B5F56] transition-colors cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
          {/* Featured Territory Spotlight */}
          {filtered.length > 0 && (
            <div className="relative rounded-[32px] overflow-hidden bg-[#0B2621] text-[#FFFDF7] border-2 border-[#00A99D]/35 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
                {/* Left 7 Columns: Cinematic Image Plate */}
                <div className="lg:col-span-7 relative overflow-hidden min-h-[340px] lg:min-h-full">
                  <img
                    src={filtered[0].image}
                    alt={`${filtered[0].name} — ${getImageMeta(filtered[0].image).imageAlt}`}
                    width={getImageMeta(filtered[0].image).imageWidth}
                    height={getImageMeta(filtered[0].image).imageHeight}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0B2621] via-[#0B2621]/40 to-transparent" />
                  <div className="absolute top-6 left-6 z-10 flex items-center gap-2">
                    <span className="px-3.5 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-xs sm:text-sm font-bold uppercase tracking-wider">
                      Featured Territory · 01
                    </span>
                    <span className="px-3 py-1 rounded-full liquid-glass font-mono-tech text-xs sm:text-sm text-white font-medium">
                      {filtered[0].state_region}
                    </span>
                  </div>
                  <div className="absolute bottom-6 left-6 z-10 hidden sm:block">
                    <span className="font-mono-tech text-xs uppercase tracking-widest text-[#F5B82E] font-bold block">
                      ALTITUDE SPAN
                    </span>
                    <span className="font-serif-display text-2xl sm:text-3xl text-[#FFFDF7]">
                      {filtered[0].altitude || '1,650 m – 5,430 m'}
                    </span>
                  </div>
                </div>

                {/* Right 5 Columns: Editorial Dossier */}
                <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="font-mono-tech text-xs sm:text-sm text-[#00C4B4] uppercase tracking-[0.25em] font-semibold">
                      {filtered[0].coordinates.label}
                    </div>
                    <h2 className="font-serif-display text-3xl sm:text-5xl text-[#FFFDF7] leading-tight">
                      {filtered[0].name}
                    </h2>
                    <p className="text-base sm:text-lg text-[#FFFDF7]/90 font-light leading-relaxed">
                      {filtered[0].overview}
                    </p>

                    <div className="pt-2">
                      <span className="font-mono-tech text-xs uppercase tracking-wider text-[#F5B82E] block mb-2 font-bold">
                        Published Waypoints &amp; Stops:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {filtered[0].attractions.slice(0, 4).map((att, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 rounded-lg bg-[#FFFDF7]/10 border border-[#00A99D]/35 text-xs sm:text-[13px] text-[#FFFDF7]"
                          >
                            {att}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#FFFDF7]/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono-tech text-xs sm:text-sm text-[#FFFDF7]/75 block">Plan Your Journey</span>
                      <span className="font-mono-tech text-xl sm:text-2xl font-bold text-[#F5B82E]">
                        Bespoke Himalayan Circuit
                      </span>
                    </div>
                    <Link
                      to={`/destinations/${filtered[0].slug}`}
                      className="btn-himalayan-coral px-6 py-3 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold"
                    >
                      <span>Read Field Guide</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Asymmetric 2-Column and 3-Column Magazine Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.slice(1).map((dest, idx) => {
              const shortTitle = dest.name.split(' - ')[0].split(' – ')[0].toUpperCase();
              const saved = isPlaceSaved(`dest-${dest.slug}`);
              const imgMeta = getImageMeta(dest.image);
              return (
                <Link
                  key={dest.slug}
                  to={`/destinations/${dest.slug}`}
                  className="group relative h-[450px] rounded-[28px] overflow-hidden border-2 border-[#00A99D]/25 shadow-md hover:shadow-2xl hover:border-[#00A99D] transition-all flex flex-col justify-between p-6 bg-[#0B2621]"
                >
                  <img
                    src={dest.image}
                    alt={`${dest.name} — ${imgMeta.imageAlt}`}
                    width={imgMeta.imageWidth}
                    height={imgMeta.imageHeight}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/95 via-[#0B2621]/45 to-black/30" />

                  {/* Top Metadata Pills */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full liquid-glass font-mono-tech text-xs text-[#FFFDF7] font-medium">
                        0{idx + 2} · {dest.state_region}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-xs font-bold">
                        {dest.package_count > 0 ? `${dest.package_count} ${dest.package_count === 1 ? 'Tour' : 'Tours'}` : 'Retreat Hub'}
                      </span>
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
                      className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        saved
                          ? 'bg-[#D96B27] text-white'
                          : 'bg-[#0F2922]/85 text-white hover:bg-[#0D7A6F]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Mid/Lower Content */}
                  <div className="relative z-10 mb-10">
                    <div className="font-mono-tech text-xs sm:text-[13px] text-[#F5B82E] uppercase tracking-wider font-semibold">
                      {dest.altitude || dest.coordinates.label}
                    </div>
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FFFDF7] mt-1 leading-snug">
                      {dest.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#FFFDF7]/90 mt-1.5 line-clamp-2 leading-relaxed">
                      {dest.overview}
                    </p>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#FFFDF7]/15 font-mono-tech text-xs sm:text-sm text-[#FFFDF7]">
                      <span className="text-[#00C4B4] font-bold">
                        Bespoke Himalayan Journey
                      </span>
                      <span className="text-[#F5B82E] group-hover:text-[#FF704F] flex items-center gap-1 transition-colors font-semibold">
                        <span>Field Guide</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  {/* Clipped Masthead Wordmark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute left-4 right-4 bottom-0 h-[64px] overflow-hidden flex items-start"
                  >
                    <span className="font-serif-display text-[64px] sm:text-[76px] leading-[0.88] font-bold tracking-[-0.04em] text-white/25 group-hover:text-[#00C4B4]/45 transition-colors uppercase whitespace-nowrap">
                      {shortTitle}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-20 min-h-[480px]">
        <Suspense
          fallback={
            <div className="h-[480px] flex flex-col items-center justify-center text-[#14211D]/60 font-mono-tech text-xs gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#0D7A6F] border-t-transparent animate-spin" />
              <span>Loading 3D Himalayan Travel Globe...</span>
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

  const [activeHotspot, setActiveHotspot] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [sightIdx, setSightIdx] = useState<number>(0);

  // Web Audio API subtle mountain wind/stream synthesizer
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
          output[i] *= 0.15;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;

        const gain = ctx.createGain();
        gain.gain.value = 0.08;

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
        gainNodeRef.current.gain.setTargetAtTime(0.08, audioCtxRef.current.currentTime, 0.2);
      }
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  };

  const baseSights =
    dest.attractions.length > 0
      ? dest.attractions.map((att, i) => ({
          title: att,
          sub: dest.why_visit[i % dest.why_visit.length] || `Landmark in ${dest.city}, ${dest.state_region}.`,
          iconIdx: i % 3
        }))
      : dest.blueprint_hotspots.map((bp, i) => ({
          title: bp.title,
          sub: `${bp.metric} — ${bp.description}`,
          iconIdx: i % 3
        }));
  const clonedSights = [...baseSights, ...baseSights, ...baseSights];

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
  const multiStopPackages = PACKAGES.filter(
    (p) =>
      !directPackages.some((dp) => dp.slug === p.slug) &&
      (p.name.toLowerCase().includes(dest.city.toLowerCase()) ||
        p.overview.toLowerCase().includes(dest.city.toLowerCase()) ||
        (p.destination && p.destination.toLowerCase().includes(dest.city.toLowerCase())))
  );

  const hotspot = dest.blueprint_hotspots[activeHotspot] || dest.blueprint_hotspots[0];
  const destImgMeta = getImageMeta(dest.image);

  return (
    <div className="bg-[#FFFDF7] text-[#153D35] min-h-screen">
      {/* SECTION 1: Hero + 4-Cell Telemetry Strip */}
      <section className="relative min-h-[85vh] w-full bg-[#0B2621] text-[#FFFDF7] flex flex-col justify-between pt-28 pb-10 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <FadingVideo src={dest.video} poster={dest.image} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621] via-[#0B2621]/45 to-[#0B2621]/65" />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full relative z-10 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs variant="dark" />

          <div className="flex items-center gap-2">
            <Link
              to="/destinations"
              className="min-h-[44px] px-4 py-2 rounded-full liquid-glass text-xs sm:text-sm font-mono-tech uppercase tracking-wider flex items-center gap-2 hover:border-[#F5B82E] font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All 15 Destinations</span>
            </Link>

            <button
              type="button"
              onClick={toggleAmbientSound}
              aria-pressed={audioOn}
              className="min-h-[44px] px-4 py-2 rounded-full liquid-glass text-xs sm:text-sm font-mono-tech uppercase tracking-wider flex items-center gap-2 cursor-pointer hover:border-[#F5B82E] font-semibold"
            >
              {audioOn ? <Volume2 className="w-4 h-4 text-[#00C4B4]" /> : <VolumeX className="w-4 h-4 text-[#F5B82E]" />}
              <span>{audioOn ? 'Alpine Breeze Active' : 'Enable Alpine Breeze'}</span>
            </button>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full relative z-10 my-auto py-12">
          <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.25em] text-[#F5B82E] font-semibold">
            {dest.country} · {dest.state_region} · {dest.coordinates.label}
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[56px] font-normal text-[#FFFDF7] mt-3 leading-[1.06]">
            {dest.name}
          </h1>
          <p className="text-base sm:text-lg text-[#FFFDF7]/90 max-w-2xl mt-4 font-light leading-relaxed">
            {dest.overview}
          </p>
        </div>

        {/* 4-Cell Glassmorphic Telemetry Bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 w-full relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#FFFDF7]/15 rounded-2xl liquid-glass-strong border border-[#00A99D]/35">
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-xs uppercase tracking-wider text-[#00C4B4] font-semibold">
                01 · ELEVATION / ALTITUDE
              </span>
              <span className="font-mono-tech text-lg sm:text-xl font-bold text-[#FFFDF7] mt-1 block">
                {dest.altitude || dest.coordinates.label.split(' · ')[2] || 'Himalayan Hill Belt'}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-xs uppercase tracking-wider text-[#00C4B4] font-semibold">
                02 · BEST SEASON TO VISIT
              </span>
              <span className="font-mono-tech text-lg sm:text-xl font-bold text-[#FFFDF7] mt-1 block">
                {dest.best_time || 'Mar–Jun, Oct–Dec'}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-xs uppercase tracking-wider text-[#00C4B4] font-semibold">
                03 · PUBLISHED PACKAGES
              </span>
              <span className="font-mono-tech text-lg sm:text-xl font-bold text-[#FFFDF7] mt-1 block">
                {dest.package_count} {dest.package_count === 1 ? 'Direct Tour' : 'Direct Tours'}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-xs uppercase tracking-wider text-[#00C4B4] font-semibold">
                04 · ITINERARY QUOTATION
              </span>
              <span className="font-mono-tech text-lg sm:text-xl font-bold text-[#F5B82E] mt-1 block">
                Bespoke Himalayan Journey
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 12-Column Asymmetric Editorial Story & Top Attractions */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 7 Columns: Editorial Overview & Why Visit */}
          <div className="lg:col-span-7 space-y-6">
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] text-[#087F5B] font-bold">
              Destination Dossier · {dest.city}, {dest.state_region}
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#153D35] leading-tight">
              The Spirit &amp; Geography of {dest.name.split(' - ')[0].split(' – ')[0]}
            </h2>
            <p className="text-base sm:text-lg text-[#153D35]/85 leading-relaxed first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#00A99D]">
              {dest.overview}
            </p>

            {/* Why Visit List */}
            <div className="p-6 rounded-2xl bg-[#E6F4EF] border border-[#00A99D]/25 space-y-3 mt-6">
              <h3 className="font-mono-tech text-xs sm:text-sm uppercase tracking-widest text-[#087F5B] font-bold">
                Why Visit {dest.city}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dest.why_visit.map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#153D35] leading-relaxed">
                    <Sparkles className="w-4 h-4 text-[#FF704F] shrink-0 mt-1" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Published Attractions Card */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-[#F3FAF7] border-2 border-[#00A99D]/25 space-y-5">
            <div className="flex items-center justify-between border-b border-[#00A99D]/20 pb-3">
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#087F5B] font-bold">
                Top Landmarks &amp; Sights
              </span>
              <span className="font-mono-tech text-xs sm:text-sm text-[#153D35]/70">
                {dest.attractions.length > 0 ? `${dest.attractions.length} Published Stops` : 'Key Highlights'}
              </span>
            </div>

            {dest.attractions.length > 0 ? (
              <ul className="space-y-2.5">
                {dest.attractions.map((att, i) => (
                  <li
                    key={i}
                    className="p-3.5 rounded-xl bg-[#FFFDF7] border border-[#00A99D]/20 flex items-center gap-3 text-sm sm:text-base font-medium text-[#153D35]"
                  >
                    <span className="font-mono-tech text-xs sm:text-sm text-[#FF704F] font-bold">0{i + 1}</span>
                    <span>{att}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm sm:text-base text-[#153D35]/80 leading-relaxed">
                Key highlights in {dest.city} include scenic Himalayan viewpoints, tea estates, monasteries, and peaceful mountain walks featured in our regional itineraries.
              </p>
            )}

            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'destination',
                    title: dest.name,
                    subtitle: `${dest.city}, ${dest.state_region} · ${dest.coordinates.label}`,
                    priceLabel: 'Bespoke Himalayan Circuit',
                    defaultDestination: dest.name
                  })
                }
                className="btn-himalayan-coral w-full min-h-[46px] py-3.5 px-4 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Plan A Trip To {dest.city}</span>
              </button>

              <a
                href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like to plan a trip to ${dest.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-himalayan-teal w-full min-h-[46px] py-3 px-4 font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat with Bagdogra Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2B: Landmark Sights Carousel */}
      <section className="py-16 bg-[#E6F4EF] border-t border-[#00A99D]/20 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#087F5B] font-bold">
                Landmark Sights Carousel · {dest.city}
              </span>
              <h2 className="font-ogg text-3xl sm:text-5xl text-[#153D35] mt-1">
                Essential Sights Along the {dest.city} Route
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSightIdx((prev) => (prev - 1 + baseSights.length) % baseSights.length)}
                className="w-11 h-11 rounded-full bg-[#FFFDF7] border border-[#00A99D]/30 text-[#153D35] hover:bg-[#00A99D] hover:text-[#FFFDF7] transition-colors flex items-center justify-center font-mono-tech cursor-pointer"
                aria-label="Previous Sight"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => setSightIdx((prev) => (prev + 1) % baseSights.length)}
                className="w-11 h-11 rounded-full bg-[#FFFDF7] border border-[#00A99D]/30 text-[#153D35] hover:bg-[#00A99D] hover:text-[#FFFDF7] transition-colors flex items-center justify-center font-mono-tech cursor-pointer"
                aria-label="Next Sight"
              >
                →
              </button>
            </div>
          </div>

          <div className="relative pt-8 overflow-hidden">
            <div
              className="flex gap-6 transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                transform: `translate3d(${-(sightIdx * 344)}px, 0, 0)`
              }}
            >
              {clonedSights.map((sight, idx) => (
                <div
                  key={`${sight.title}-${idx}`}
                  className="relative w-[320px] min-h-[220px] shrink-0 rounded-[24px] bg-[#FFFDF7] p-7 pt-10 flex flex-col justify-between shadow-lg border border-[#00A99D]/25"
                >
                  <div className="absolute -top-5 right-5 w-12 h-12 rounded-2xl bg-[#0F2922] text-[#D96B27] border-2 border-[#D96B27]/40 shadow-md flex items-center justify-center">
                    {sight.iconIdx === 0 ? (
                      <MapPin className="w-5 h-5 text-[#D96B27]" />
                    ) : sight.iconIdx === 1 ? (
                      <Compass className="w-5 h-5 text-[#D96B27]" />
                    ) : (
                      <Mountain className="w-5 h-5 text-[#D96B27]" />
                    )}
                  </div>
                  <div>
                    <span className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF704F] font-bold">
                      STOP 0{(idx % baseSights.length) + 1}
                    </span>
                    <h3 className="font-ogg text-2xl text-[#153D35] leading-snug mt-1">
                      {sight.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#153D35]/80 leading-relaxed mt-2 line-clamp-3">
                      {sight.sub}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-[#00A99D]/15 flex items-center justify-between font-mono-tech text-xs uppercase tracking-wider text-[#087F5B] font-semibold">
                    <span>{dest.city}</span>
                    <span>Included in Circuit</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Interactive Blueprint Hotspot Showcase */}
      <section className="py-20 bg-[#0B2621] text-[#FFFDF7] border-y border-[#00A99D]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="mb-10">
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#00C4B4] font-bold">
              Interactive Topographic &amp; Landmark Blueprint · Click Pulsing Nodes
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#FFFDF7] mt-1">
              Key Waypoints &amp; Elevations in {dest.city}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#00A99D]/35 aspect-16/10 bg-[#11332C]">
              <img
                src={dest.image}
                alt={`${dest.name} waypoint map — ${destImgMeta.imageAlt}`}
                width={destImgMeta.imageWidth}
                height={destImgMeta.imageHeight}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621] via-transparent to-[#0B2621]/50" />

              <div
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,253,247,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,253,247,0.2) 1px, transparent 1px)',
                  backgroundSize: '48px 48px'
                }}
              />

              {dest.blueprint_hotspots.map((spot, idx) => {
                const isSelected = idx === activeHotspot;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-label={`Waypoint ${spot.id}: ${spot.title}, ${spot.metric}`}
                    aria-pressed={isSelected}
                    onClick={() => setActiveHotspot(idx)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center font-mono-tech text-xs font-bold transition-all cursor-pointer hotspot-pulse focus:outline-none focus:ring-2 focus:ring-[#FBF9F4] ${
                      isSelected
                        ? 'bg-[#D96B27] text-white scale-115 z-20 shadow-lg'
                        : 'bg-[#0F2922]/90 text-[#FBF9F4] border border-[#0D7A6F] z-10 hover:border-[#D96B27]'
                    }`}
                  >
                    {spot.id}
                  </button>
                );
              })}

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono-tech text-xs text-[#FBF9F4]/90">
                <span>COORDINATES: {dest.coordinates.label}</span>
                <span className="text-[#D96B27] font-bold">HOTSPOT {hotspot.id} SELECTED</span>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-[#0F2922] border border-[#0D7A6F]/40 space-y-5">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#D96B27] text-white font-mono-tech text-xs font-bold">
                  WAYPOINT {hotspot.id}
                </span>
                <span className="font-mono-tech text-xs sm:text-sm text-[#D96B27] font-semibold">{hotspot.metric}</span>
              </div>
              <h3 className="font-serif-display text-3xl text-[#FBF9F4]">{hotspot.title}</h3>
              <p className="text-sm sm:text-base text-[#FBF9F4]/85 leading-relaxed font-light">{hotspot.description}</p>

              <div className="pt-4 border-t border-[#FBF9F4]/15 flex flex-wrap gap-2">
                {dest.blueprint_hotspots.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveHotspot(idx)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg font-mono-tech text-xs sm:text-sm transition-colors cursor-pointer flex items-center ${
                      idx === activeHotspot
                        ? 'bg-[#0D7A6F] text-white font-bold'
                        : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#FBF9F4]/20'
                    }`}
                  >
                    {s.id} · {s.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Attached Tour Packages + Multi-Stop Itineraries */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#14211D]/15">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] text-[#0D7A6F] font-bold">
              Tour Package Mapping · {dest.name}
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#14211D] mt-1">
              {directPackages.length > 0
                ? `${directPackages.length} Published Tour Package(s) for ${dest.city}`
                : `Tour Options Visiting ${dest.city}`}
            </h2>
          </div>

          <div className="p-3.5 rounded-xl bg-[#E2DBD0] border border-[#14211D]/15 flex flex-wrap items-center gap-3 font-mono-tech text-xs sm:text-sm">
            <span className="text-[#14211D] font-medium">Trip Advisory:</span>
            <span className="text-[#0D7A6F] font-bold">Custom itemized quotations provided transparently by Bagdogra operations desk</span>
          </div>
        </div>

        {directPackages.length === 0 && (
          <div className="mt-6 p-5 rounded-2xl bg-[#E2DBD0] border border-[#0D7A6F]/40 text-sm sm:text-base text-[#14211D] leading-relaxed">
            <strong className="font-semibold text-[#0D7A6F]">Multi-Stop Himalayan Circuit:</strong> {dest.city} is explored as a featured highland stop in multi-city itineraries, or as a bespoke private cab excursion from our Bagdogra desk.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {(directPackages.length > 0 ? directPackages : multiStopPackages).map((pkg) => {
            const pkgImg = getImageMeta(pkg.image);
            return (
              <div
                key={pkg.slug}
                className="rounded-2xl bg-white border border-[#14211D]/15 overflow-hidden flex flex-col justify-between hover:border-[#0D7A6F] transition-all shadow-sm"
              >
                <div>
                  <div className="relative h-48 bg-[#0F2922]">
                    <img
                      src={pkg.image}
                      alt={`${pkg.name} — ${pkgImg.imageAlt}`}
                      width={pkgImg.imageWidth}
                      height={pkgImg.imageHeight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/85 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-xs font-semibold">
                      {pkg.duration} · {pkg.group_size}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif-display text-2xl text-[#14211D]">{pkg.name}</h3>
                    <p className="text-xs sm:text-sm text-[#14211D]/80 mt-2 line-clamp-3 leading-relaxed">{pkg.overview}</p>
                    <div className="mt-3 p-2 rounded-lg bg-[#FBF9F4] border border-[#14211D]/10 text-xs font-mono-tech text-[#0D7A6F]">
                      Bespoke Himalayan journey tailored for your group
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-3 border-t border-[#14211D]/10 flex items-center justify-between">
                  <div>
                    <span className="font-mono-tech text-base font-bold text-[#0D7A6F]">
                      Plan Your Circuit
                    </span>
                  </div>
                  <Link
                    to={`/packages/${pkg.slug}`}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#0D7A6F] text-white font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-semibold hover:brightness-110 transition flex items-center gap-1.5"
                  >
                    <span>Full Itinerary</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: Regional Travel Services & Ground Logistics */}
      <section className="pb-24 max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="p-8 rounded-3xl bg-[#E6F4EF] border-2 border-[#00A99D]/30 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-widest text-[#087F5B] font-bold block mb-1">
                COMPLETE LOGISTICS FOR {dest.city.toUpperCase()}
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#153D35]">
                Plan Stays, Mountain Fleet &amp; Transfers
              </h2>
              <p className="text-xs sm:text-sm text-[#153D35]/80 mt-1 max-w-2xl leading-relaxed">
                Connect your visit to {dest.city} with partner stays, chauffeured mountain cabs from Bagdogra (IXB) or NJP, and transparent route estimates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/taxi"
                className="btn-himalayan-teal px-5 py-3 text-xs sm:text-sm uppercase tracking-wider font-semibold"
              >
                <span>Mountain Taxi Fleet</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/hotels"
                className="min-h-[44px] px-5 py-3 rounded-full bg-[#FFFDF7] text-[#153D35] border border-[#00A99D]/40 font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#00A99D] hover:text-[#FFFDF7] transition-all flex items-center gap-1.5"
              >
                <span>Partner Hotels</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/planner"
                className="btn-himalayan-coral px-5 py-3 text-xs sm:text-sm uppercase tracking-wider font-semibold"
              >
                <span>Trip Planner</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] px-5 py-3 rounded-full bg-[#153D35] text-[#FFFDF7] font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#00A99D] transition-all flex items-center gap-1.5"
              >
                <span>Contact Bagdogra Desk</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
