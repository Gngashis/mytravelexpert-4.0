import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  XCircle,
  Mountain,
  ArrowUpRight,
  Search,
  MapPin,
  ShieldCheck,
  MessageSquare,
  Utensils,
  BedDouble,
  Info,
  Compass,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import {
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { MomentumGallery } from '../components/motion/MomentumGallery';
import { ElevationRibbon, ElevationStop } from '../components/motion/ElevationRibbon';
import { NotFoundPage } from './NotFoundPage';

type SortValue = 'featured' | 'duration-asc' | 'duration-desc';
type DiscoveryParamKey = 'q' | 'region' | 'duration' | 'destination' | 'sort';

const SORT_OPTIONS: SortValue[] = ['featured', 'duration-asc', 'duration-desc'];

const canonicalOption = (options: string[], raw: string | null, fallback = 'All'): string => {
  const needle = (raw || '').trim().toLowerCase();
  return options.find((option) => option.toLowerCase() === needle) ?? fallback;
};

export const PackagesIndexPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [, setTick] = useState(0);

  const destinationOptions = useMemo(() => {
    const unique = Array.from(new Set(PACKAGES.map((p) => p.destination)));
    return ['All', ...unique];
  }, []);

  const durationOptions = ['All', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D'];
  const regionOptions = ['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars', 'Zuluk'];

  const query = searchParams.get('q') ?? '';
  const [queryInput, setQueryInput] = useState(query);
  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  const selectedDest = canonicalOption(destinationOptions, searchParams.get('destination'));
  const selectedDuration = canonicalOption(durationOptions, searchParams.get('duration'));
  const selectedRegion = canonicalOption(regionOptions, searchParams.get('region'));
  const sortBy = canonicalOption(SORT_OPTIONS, searchParams.get('sort'), 'featured') as SortValue;

  const activeFilterCount =
    [query.trim(), selectedDest, selectedDuration, selectedRegion].filter((v) => v && v !== 'All').length +
    (sortBy !== 'featured' ? 1 : 0);

  const updateParams = (
    updates: Partial<Record<DiscoveryParamKey, string | null>>,
    options?: { replace?: boolean }
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        (Object.keys(updates) as DiscoveryParamKey[]).forEach((key) => {
          const value = updates[key];
          if (value === null || value === undefined || value === '') next.delete(key);
          else next.set(key, value);
        });
        return next;
      },
      { replace: options?.replace }
    );
  };

  const clearAllFilters = () => {
    updateParams({ q: null, region: null, duration: null, destination: null, sort: null });
  };

  const matchDuration = (pkg: (typeof PACKAGES)[0], selectedDur: string): boolean => {
    if (!selectedDur || selectedDur === 'All') return true;
    const sel = selectedDur.toLowerCase().replace(/\s+/g, '');
    const dur = (pkg.duration || '').toLowerCase().replace(/\s+/g, '');
    const name = (pkg.name || '').toLowerCase();
    if (dur === sel) return true;
    if (sel === '2n/3d' || sel === '3days' || sel === '3d') return dur === '3days' || name.includes('2n-3d') || name.includes('2n/3d');
    if (sel === '3n/4d' || sel === '4days' || sel === '4d') return dur === '4days' || name.includes('3n-4d') || name.includes('3n/4d');
    if (sel === '4n/5d' || sel === '5days' || sel === '5d') return dur === '5days' || name.includes('4n-5d') || name.includes('4n/5d');
    if (sel === '5n/6d' || sel === '6days' || sel === '6d') {
      return (
        (dur === '6days' && !name.includes('6n-7d') && !name.includes('6n/7d')) ||
        name.includes('5n-6d') ||
        name.includes('5n/6d') ||
        pkg.slug === 'bhutan-phuentsholing-thimphu-paro-5n-6d'
      );
    }
    if (sel === '6n/7d' || sel === '7days' || sel === '7d') {
      return dur === '7days' || name.includes('6n-7d') || name.includes('6n/7d') || pkg.days.length === 7;
    }
    return false;
  };

  const matchRegion = (pkg: (typeof PACKAGES)[0], region: string): boolean => {
    if (!region || region === 'All') return true;
    const reg = region.toLowerCase();
    const dest = pkg.destination.toLowerCase();
    const name = pkg.name.toLowerCase();
    const ov = pkg.overview.toLowerCase();
    if (reg === 'sikkim') {
      if (dest.includes('bhutan') || dest.includes('dooars')) return false;
      return dest.includes('sikkim') || dest.includes('lachen') || dest.includes('lachung') || name.includes('sikkim') || name.includes('gangtok');
    }
    if (reg === 'darjeeling') {
      if (dest.includes('bhutan') || dest.includes('dooars')) return false;
      return dest.includes('darjeeling') || dest.includes('kalimpong') || dest.includes('kurseong') || dest.includes('mirik') || name.includes('darjeeling') || name.includes('kalimpong');
    }
    if (reg === 'bhutan') return dest.includes('bhutan') || name.includes('bhutan');
    if (reg === 'dooars') return dest.includes('dooars') || name.includes('dooars');
    if (reg === 'zuluk') return dest.includes('zuluk') || name.includes('zuluk');
    return dest.includes(reg) || name.includes(reg) || ov.includes(reg);
  };

  const filtered = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      const matchesRegionVal = matchRegion(pkg, selectedRegion);
      const matchesDest = selectedDest === 'All' || pkg.destination.toLowerCase() === selectedDest.toLowerCase();
      const matchesDur = matchDuration(pkg, selectedDuration);
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.destination.toLowerCase().includes(q) ||
        pkg.overview.toLowerCase().includes(q) ||
        pkg.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesRegionVal && matchesDest && matchesDur && matchesQ;
    }).sort((a, b) => {
      if (sortBy === 'duration-asc') return a.days.length - b.days.length;
      if (sortBy === 'duration-desc') return b.days.length - a.days.length;
      return a.source_id - b.source_id;
    });
  }, [query, selectedDest, selectedDuration, selectedRegion, sortBy]);

  const handleBookmark = (pkg: (typeof PACKAGES)[0]) => {
    toggleSavedPlace({
      id: `pkg-${pkg.slug}`,
      kind: 'package',
      title: pkg.name,
      subtitle: `${pkg.destination} · ${pkg.duration}`,
      priceLabel: 'Bespoke Circuit',
      slugOrLink: `/packages/${pkg.slug}`,
      image: pkg.image
    });
    setTick((t) => t + 1);
  };

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pt-28 pb-24 max-w-full overflow-x-clip">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <Breadcrumbs className="mb-5" />

        {/* Cloudline & Cedar Photographic Editorial Masthead */}
        <div className="rounded-[28px] bg-[#0E1318] text-[#F4F0E8] p-8 sm:p-14 mb-12 relative overflow-hidden border border-[#B88B4A]/35 shadow-2xl">
          <img
            src="/images/himalayas/kanchenjunga_sunrise.jpg"
            alt="Kanchenjunga dawn light across the Eastern Himalayas"
            className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E1318]/95 via-[#0E1318]/80 to-[#0E1318]/55 pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B88B4A] block mb-3 font-semibold">
                HIMALAYAN EXPEDITIONS · ALL 16 CURATED CIRCUITS
              </span>
              <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[62px] font-light leading-[1.02] tracking-tight mb-4 text-[#F4F0E8]">
                Eastern Himalayas &amp; Bhutan <em className="italic text-[#E9D7B7]">Circuit Catalogue.</em>
              </h1>
              <p className="text-base sm:text-lg text-[#F4F0E8]/82 leading-relaxed font-light max-w-2xl">
                Every circuit coordinates Bagdogra (IXB) / NJP transfers, verified partner stays, daily breakfast &amp; dinner (MAP), and dedicated hill vehicles—custom-quoted directly by our Bagdogra operations desk.
              </p>
            </div>
            <div className="lg:col-span-4 grid grid-cols-3 divide-x divide-[#F4F0E8]/16 border-t lg:border-t-0 lg:border-l border-[#F4F0E8]/16 pt-5 lg:pt-0 lg:pl-6">
              <div className="pr-3">
                <span className="font-serif-display text-3xl text-[#E9D7B7] block leading-none">16</span>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/70 mt-1 block">Circuits</span>
              </div>
              <div className="px-3">
                <span className="font-serif-display text-3xl text-[#E9D7B7] block leading-none">2–6N</span>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/70 mt-1 block">Durations</span>
              </div>
              <div className="pl-3">
                <span className="font-serif-display text-3xl text-[#C85A32] block leading-none">IXB</span>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F4F0E8]/70 mt-1 block">Direct Desk</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Momentum Carousel Spotlight */}
        <div className="mb-14">
          <MomentumGallery
            title="Signature Expedition Circuits"
            eyebrow="3D Momentum Runway · Drag or Use Arrow Keys"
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

        {/* Filter Bar */}
        <div className="bg-[#FAF8F3] rounded-2xl p-4 sm:p-5 border border-[#162620]/14 shadow-xs mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#B88B4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search tour packages"
                value={queryInput}
                onChange={(e) => {
                  setQueryInput(e.target.value);
                  updateParams({ q: e.target.value }, { replace: true });
                }}
                placeholder="Search by circuit, pass (Nathula, Zuluk, Paro, Lachung)..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {durationOptions.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  aria-pressed={selectedDuration === dur}
                  onClick={() => updateParams({ duration: dur === 'All' ? null : dur })}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs whitespace-nowrap transition-colors cursor-pointer ${
                    selectedDuration === dur
                      ? 'bg-[#162620] text-[#F4F0E8] font-semibold'
                      : 'bg-white text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
                  }`}
                >
                  {dur}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen((o) => !o)}
                className="md:hidden min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/16 text-xs font-mono-tech text-[#162620] font-semibold cursor-pointer"
              >
                {mobileFilterOpen ? 'Hide Filters' : 'More Filters'}
              </button>

              <select
                aria-label="Sort tour packages"
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value === 'featured' ? null : e.target.value })}
                className="w-full md:w-auto min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/16 text-xs font-mono-tech uppercase tracking-wider text-[#162620]"
              >
                <option value="featured">Sort: Catalogue Order</option>
                <option value="duration-asc">Duration: Shortest First</option>
                <option value="duration-desc">Duration: Longest First</option>
              </select>
            </div>
          </div>

          <div className={`${mobileFilterOpen ? 'block' : 'hidden md:block'} space-y-3 pt-3 border-t border-[#162620]/10`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A] font-semibold mr-1">
                Region:
              </span>
              {regionOptions.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={selectedRegion === reg}
                  onClick={() => updateParams({ region: reg === 'All' ? null : reg })}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase transition-colors cursor-pointer ${
                    selectedRegion === reg
                      ? 'bg-[#162620] text-[#F4F0E8]'
                      : 'bg-white text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
                  }`}
                >
                  {reg === 'All' ? 'All Regions' : reg}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#162620]/8">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A] font-semibold mr-1">
                Hub:
              </span>
              {destinationOptions.map((dest) => (
                <button
                  key={dest}
                  type="button"
                  aria-pressed={selectedDest === dest}
                  onClick={() => updateParams({ destination: dest === 'All' ? null : dest })}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedDest === dest
                      ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold'
                      : 'bg-white text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
                  }`}
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          <p role="status" aria-live="polite" className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55] font-semibold mr-auto">
            Showing {filtered.length} of {PACKAGES.length} curated Himalayan circuits
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-mono-tech uppercase tracking-wider text-[#C85A32] font-semibold underline underline-offset-4 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* 16 Circuits Editorial Grid */}
        <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mb-6">
          All 16 Curated Tour Circuits
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center bg-[#FAF8F3] rounded-3xl border border-[#162620]/14 p-8 space-y-4">
              <Compass className="w-10 h-10 text-[#B88B4A] mx-auto" />
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">No circuits match your active filters.</h3>
              <button
                type="button"
                onClick={clearAllFilters}
                className="cc-btn-cedar px-6 py-2.5 font-mono-tech text-xs uppercase cursor-pointer"
              >
                Show All 16 Circuits
              </button>
            </div>
          )}

          {filtered.map((pkg, idx) => {
            const saved = isPlaceSaved(`pkg-${pkg.slug}`);
            const nightsCount = pkg.days.filter((d) => d.stay).length;
            const imgMeta = getImageMeta(pkg.image);
            const isLeadCircuit = idx === 0 && activeFilterCount === 0 && filtered.length > 2;
            if (isLeadCircuit) {
              return (
                <article
                  key={pkg.slug}
                  className="cc-editorial-card group lg:col-span-2 rounded-3xl bg-[#0E1318] text-[#F4F0E8] overflow-hidden border border-[#B88B4A]/35 grid grid-cols-1 md:grid-cols-12 shadow-2xl"
                >
                  <div className="md:col-span-7 relative min-h-[260px] md:min-h-[360px] overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-black/20" />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                      <span className="px-3 py-1 rounded-full bg-[#0E1318]/82 backdrop-blur-md border border-[#B88B4A]/45 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                        SIGNATURE LEAD · {pkg.destination}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[11px] font-semibold">
                        {nightsCount}N / {pkg.days.length}D
                      </span>
                    </div>
                    <span className="cc-index-numeral absolute bottom-3 left-5 text-6xl text-[#F4F0E8]/25 select-none">
                      01
                    </span>
                  </div>
                  <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                          CIRCUIT #{String(pkg.source_id).replace("pkg", "")} · {pkg.difficulty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleBookmark(pkg)}
                          aria-label="Save package"
                          className={`cc-tactile-press w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            saved ? "bg-[#C85A32] text-[#FAF8F3]" : "bg-[#162620] text-[#F4F0E8] hover:bg-[#B88B4A]"
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                      <h3 className="font-serif-display text-3xl font-light text-[#F4F0E8] leading-[1.08] mt-2">
                        {pkg.name}
                      </h3>
                      <p className="text-sm text-[#F4F0E8]/78 mt-3 leading-relaxed font-light line-clamp-3">
                        {pkg.overview}
                      </p>
                      <p className="mt-4 pt-3 border-t border-[#F4F0E8]/12 font-mono-tech text-xs text-[#E9D7B7]/85 line-clamp-2">
                        {pkg.highlights.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: "package",
                            title: pkg.name,
                            packageSlug: pkg.slug,
                            subtitle: `${pkg.destination} · ${pkg.duration}`,
                            priceLabel: "Bespoke Circuit",
                            defaultDestination: pkg.destination,
                            defaultDuration: pkg.duration
                          })
                        }
                        className="cc-tactile-press cc-btn-vermilion px-5 py-2.5 text-[11px] font-mono-tech uppercase cursor-pointer"
                      >
                        Enquire Circuit
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="cc-tactile-press min-h-[44px] inline-flex items-center gap-1 px-4 py-2 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-[#F4F0E8] text-[11px] font-mono-tech uppercase"
                      >
                        Full Dossier
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            }
            return (
              <article
                key={pkg.slug}
                className="cc-editorial-card group bg-[#FAF8F3] rounded-2xl overflow-hidden border border-[#162620]/14 hover:border-[#B88B4A] hover:shadow-xl flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-[#0E1318]">
                  <img
                    src={pkg.image}
                    alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                    width={imgMeta.imageWidth}
                    height={imgMeta.imageHeight}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent" />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 pr-12">
                    <span className="px-2.5 py-1 rounded-full bg-[#0E1318]/80 text-[#F4F0E8] font-mono-tech text-[11px] uppercase border border-[#F4F0E8]/15">
                      {pkg.destination}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[11px] font-semibold">
                      {nightsCount}N / {pkg.days.length}D
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookmark(pkg)}
                    aria-label="Save package"
                    className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      saved ? 'bg-[#C85A32] text-[#FAF8F3]' : 'bg-[#0E1318]/75 text-[#F4F0E8] hover:bg-[#B88B4A]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                  <div className="absolute bottom-3.5 left-4 right-4 text-[#F4F0E8]">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A] block">
                      CIRCUIT #{String(pkg.source_id).replace('pkg', '')} · {pkg.difficulty}
                    </span>
                    <h3 className="font-serif-display text-2xl leading-snug text-[#F4F0E8] mt-0.5">
                      {pkg.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-sm text-[#4E5A55] line-clamp-2 leading-relaxed">{pkg.overview}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {pkg.highlights.slice(0, 3).map((h, hIdx) => (
                        <span
                          key={`${h}-${hIdx}`}
                          className="px-2.5 py-1 rounded-full bg-[#F4F0E8] border border-[#162620]/10 text-xs text-[#162620]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#162620]/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                        Bespoke Circuit
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-[#162620]">Custom Quote on Request</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: 'package',
                            title: pkg.name,
                            packageSlug: pkg.slug,
                            subtitle: `${pkg.destination} · ${pkg.duration}`,
                            priceLabel: 'Bespoke Circuit',
                            defaultDestination: pkg.destination,
                            defaultDuration: pkg.duration
                          })
                        }
                        className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-[#FAF8F3] text-[11px] font-mono-tech uppercase font-semibold cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#162620] text-[#F4F0E8] hover:bg-[#1E332B] transition-colors text-[11px] font-mono-tech uppercase"
                      >
                        Dossier
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const PackageDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const normalizedSlug = decodeURIComponent(slug || '').toLowerCase();
  const pkg =
    PACKAGES.find((p) => p.slug.toLowerCase() === normalizedSlug) ||
    PACKAGES.find((p) => p.slug.toLowerCase().includes(normalizedSlug) || normalizedSlug.includes(p.slug.toLowerCase()));

  if (!pkg) {
    return <NotFoundPage />;
  }

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<{ id: string; whatsappUrl: string; serverAccepted: boolean } | null>(null);
  const [, setTick] = useState(0);

  const saved = isPlaceSaved(`pkg-${pkg.slug}`);
  const nightsCount = pkg.days.filter((d) => d.stay).length;
  const heroImgMeta = getImageMeta(pkg.image);

  // Synced per-package elevation stops (in meters) for ElevationRibbon
  const packageElevationStops: ElevationStop[] = useMemo(() => {
    const isDooars =
      pkg.slug.includes('dooars') ||
      pkg.destination.toLowerCase().includes('dooars') ||
      pkg.name.toLowerCase().includes('dooars');

    const baseMeters = isDooars
      ? [126, 155, 180, 210, 150, 140, 126]
      : [126, 1650, 2150, 2900, 2150, 1650, 126];

    return pkg.days.map((d, idx) => {
      const text = `${d.title} ${d.description || d.details || ''}`.toLowerCase();
      let meters = baseMeters[idx % baseMeters.length];
      if (text.includes('gurudongmar')) meters = 5430;
      else if (text.includes('zero point')) meters = 4663;
      else if (text.includes('nathula')) meters = 4310;
      else if (text.includes('tsomgo') || text.includes('kupup')) meters = 3780;
      else if (text.includes('yumthang')) meters = 3564;
      else if (text.includes("tiger's nest") || text.includes('taktsang') || text.includes('dochula')) meters = 3120;
      else if (text.includes('zuluk') || text.includes('lachen') || text.includes('lachung')) meters = 2750;
      else if (text.includes('tiger hill')) meters = 2590;
      else if (text.includes('thimphu') || text.includes('paro') || text.includes('pelling') || text.includes('darjeeling')) meters = 2150;
      else if (text.includes('gangtok') || text.includes('kalimpong') || text.includes('kurseong') || text.includes('ravangla')) meters = 1650;
      else if (text.includes('gorumara') || text.includes('jaldapara') || text.includes('dooars') || text.includes('lataguri')) meters = 180;
      else if (text.includes('departure') || text.includes('drop') || text.includes('ixb') || text.includes('njp')) meters = 126;

      return {
        label: `Day ${d.day}`,
        elevation: `${meters.toLocaleString()} m`,
        meters,
        note: d.title
      };
    });
  }, [pkg]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) return;
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setBookingError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setBookingError('Please enter a valid 10 to 15 digit phone number.');
      return;
    }
    setBookingError('');
    setIsSubmitting(true);

    submitEnquiry({
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType: 'package',
      itemTitle: pkg.name,
      destination: pkg.destination,
      duration: pkg.duration,
      travelDate: travelDate || 'Flexible / To be confirmed',
      adults,
      children,
      specialRequests: specialRequests || 'Standard MAP plan'
    })
      .then((res) => {
        setIsSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedBooking({
            id: res.leadId,
            whatsappUrl: res.whatsappUrl,
            serverAccepted: true
          });
        } else {
          setBookingError(res.error || 'Server registration could not be confirmed. Please retry or contact our desk directly.');
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setBookingError('Network error connecting to booking server. Please retry or WhatsApp our desk directly.');
      });
  };

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pb-32 lg:pb-24 max-w-full overflow-x-clip">
      {/* SECTION 1: Full-Bleed Cloudline & Cedar Expedition Hero */}
      <section data-header-theme="dark" className="relative min-h-[82vh] pt-28 pb-12 px-5 sm:px-10 flex flex-col justify-between overflow-hidden bg-[#080C0E] text-[#F4F0E8]">
        <div className="absolute inset-0 z-0">
          {pkg.video ? (
            <FadingVideo src={pkg.video} poster={pkg.image} className="w-full h-full object-cover opacity-55" />
          ) : (
            <img
              src={pkg.image}
              alt={`${pkg.name} — ${heroImgMeta.imageAlt}`}
              width={heroImgMeta.imageWidth}
              height={heroImgMeta.imageHeight}
              fetchPriority="high"
              className="w-full h-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/48 to-[#0E1318]/70" />
        </div>

        {/* Top Breadcrumb + Controls */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full flex flex-wrap items-center justify-between gap-4">
          <Breadcrumbs variant="dark" />
          <div className="flex items-center gap-2.5">
            <Link
              to="/packages"
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#0E1318]/75 border border-[#F4F0E8]/20 hover:border-[#B88B4A] font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 text-[#F4F0E8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All 16 Circuits</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                toggleSavedPlace({
                  id: `pkg-${pkg.slug}`,
                  kind: 'package',
                  title: pkg.name,
                  subtitle: `${pkg.destination} · ${pkg.duration}`,
                  priceLabel: 'Bespoke Circuit',
                  slugOrLink: `/packages/${pkg.slug}`,
                  image: pkg.image
                });
                setTick((t) => t + 1);
              }}
              className={`min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#C85A32] text-[#FAF8F3]'
                  : 'bg-[#0E1318]/75 border border-[#B88B4A]/40 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
              <span>{saved ? 'Saved in Folio' : 'Save Circuit'}</span>
            </button>
          </div>
        </div>

        {/* Center Editorial Title */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full my-auto py-10">
          <div className="max-w-4xl space-y-4">
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#162620]/85 border border-[#B88B4A]/45 text-[#B88B4A] font-mono-tech text-[11px] uppercase tracking-[0.2em] font-semibold">
              CURATED HIMALAYAN EXPEDITION · {nightsCount} NIGHTS / {pkg.days.length} DAYS
            </span>
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[62px] font-light leading-[1.03] tracking-[-0.02em] text-[#F4F0E8]">
              {pkg.name}
            </h1>
            <p className="text-base sm:text-lg text-[#F4F0E8]/85 max-w-2xl leading-relaxed font-light">
              {pkg.overview}
            </p>
          </div>
        </div>

        {/* 4-Cell Architectural Telemetry Bar */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F4F0E8]/14 rounded-2xl bg-[#162620]/82 backdrop-blur-xl border border-[#B88B4A]/30 shadow-2xl">
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                01 · DURATION
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] mt-1 block">
                {nightsCount} Nights / {pkg.days.length} Days
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                02 · PARTY &amp; TRANSPORT
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] mt-1 block">
                {pkg.group_size} · Private Cab
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                03 · MEAL PLAN &amp; GRADE
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] mt-1 block">
                MAP Plan · {pkg.difficulty}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                04 · COMMERCIAL POLICY
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-[#E9D7B7] italic mt-1 block">
                Bespoke Desk Quote
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Synced Package Elevation Ribbon */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-12">
        <ElevationRibbon
          stops={packageElevationStops}
          title={`Day-by-Day Altitude Profile · ${pkg.destination}`}
          eyebrow={`Expedition Ascent · ${pkg.days.length} Stages · Click Any Node`}
        />
      </section>

      {/* SECTION 3: 12-Column Asymmetric Dossier + Mountain Desk Quotation Studio */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 8 Columns: Overview, Highlights, Day-by-Day Editorial Chapters, Inclusions/Exclusions */}
        <div className="lg:col-span-8 space-y-12">
          {pkg.audit_note && (
            <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#B88B4A]/45 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#C85A32] shrink-0 mt-0.5" />
              <p className="text-sm text-[#162620] leading-relaxed">{pkg.audit_note}</p>
            </div>
          )}

          {/* Editorial Overview with Comedor Drop-Cap */}
          <div className="space-y-4">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold block">
              01 · Expedition Narrative
            </span>
            <p className="text-base sm:text-lg text-[#4E5A55] leading-relaxed first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#162620]">
              {pkg.overview}
            </p>
          </div>

          {/* Circuit Highlights */}
          <div className="bg-[#FAF8F3] rounded-2xl p-6 sm:p-8 border border-[#162620]/14">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold block mb-2">
              02 · Signature Landmarks &amp; Experiences
            </span>
            <h2 className="font-serif-display text-3xl text-[#162620] mb-5">Circuit Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {pkg.highlights.map((h, hIdx) => (
                <div
                  key={`${h}-${hIdx}`}
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white border border-[#162620]/10"
                >
                  <Mountain className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <span className="text-sm font-medium text-[#162620]">{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Day-by-Day Editorial Chapters */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#162620]/14">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold block">
                  03 · Day-by-Day Expedition Schedule
                </span>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620] mt-1">
                  Itinerary Chapters ({nightsCount} Overnight Stays)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {pkg.days.map((d, dIdx) => (
                  <button
                    key={`jump-${d.day}-${dIdx}`}
                    type="button"
                    onClick={() => {
                      setActiveDayIdx(dIdx);
                      document.getElementById(`day-chapter-${d.day}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className={`min-h-[34px] px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                      activeDayIdx === dIdx
                        ? "bg-[#C85A32] text-[#FAF8F3] font-semibold"
                        : "bg-[#FAF8F3] text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]"
                    }`}
                  >
                    D{String(d.day).padStart(2, "0")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {pkg.days.map((day, idx) => {
                const isSelected = idx === activeDayIdx;
                const dayBody = day.description || day.details || '';
                const stopAlt = packageElevationStops[idx]?.elevation;
                return (
                  <article
                    id={`day-chapter-${day.day}`}
                    key={`${day.day}-${idx}`}
                    onClick={() => setActiveDayIdx(idx)}
                    className={`rounded-2xl p-6 sm:p-7 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAF8F3] border-[#B88B4A] shadow-md border-l-4 border-l-[#C85A32]'
                        : 'bg-[#FAF8F3]/65 border-[#162620]/12 hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-xs font-semibold">
                          DAY {String(day.day).padStart(2, '0')}
                        </span>
                        <h3 className="font-serif-display text-2xl text-[#162620]">{day.title}</h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {stopAlt && (
                          <span className="px-2.5 py-1 rounded-full bg-[#F4F0E8] border border-[#162620]/12 font-mono-tech text-[11px] text-[#4E5A55]">
                            ~{stopAlt}
                          </span>
                        )}
                        {day.stay ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#162620]/8 border border-[#162620]/14 text-[#162620] font-mono-tech text-[11px] font-semibold">
                            <BedDouble className="w-3.5 h-3.5 text-[#B88B4A]" />
                            Stay: {day.stay}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F0E8] border border-[#B88B4A]/40 text-[#162620] font-mono-tech text-[11px]">
                            Onward Departure
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-[#4E5A55] leading-relaxed mb-4">{dayBody}</p>

                    {day.bullets && day.bullets.length > 0 && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                        {day.bullets.map((b, bi) => (
                          <li key={bi} className="flex items-start gap-2 text-sm text-[#162620]/85">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] mt-2 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#162620]/10 text-xs sm:text-sm text-[#4E5A55]">
                      {day.stops_text && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#B88B4A]" />
                          <span>
                            <strong className="text-[#162620]">Stops:</strong> {day.stops_text}
                          </span>
                        </div>
                      )}
                      {day.meals && (
                        <div className="flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-[#C85A32]" />
                          <span>
                            <strong className="text-[#162620]">Meals:</strong> {day.meals}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Inclusions & Exclusions Dossier */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF8F3] rounded-2xl p-6 sm:p-7 border border-[#162620]/14">
              <h2 className="font-serif-display text-2xl mb-4 flex items-center gap-2 text-[#162620]">
                <CheckCircle2 className="w-5 h-5 text-[#B88B4A]" />
                What’s Included
              </h2>
              {pkg.inclusions.length > 0 ? (
                <ul className="space-y-2.5">
                  {pkg.inclusions.map((inc, incIdx) => (
                    <li key={`${inc}-${incIdx}`} className="flex items-start gap-2.5 text-sm text-[#4E5A55] leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#4E5A55] leading-relaxed bg-white p-4 rounded-xl border border-[#162620]/10">
                  Our Bagdogra operations desk confirms the complete written inclusion sheet (transfers, sightseeing, partner stays &amp; meal plan) prior to booking confirmation.
                </p>
              )}
            </div>

            <div className="bg-[#FAF8F3] rounded-2xl p-6 sm:p-7 border border-[#C85A32]/25">
              <h2 className="font-serif-display text-2xl mb-4 flex items-center gap-2 text-[#162620]">
                <XCircle className="w-5 h-5 text-[#C85A32]" />
                What’s Excluded
              </h2>
              {pkg.exclusions.length > 0 ? (
                <ul className="space-y-2.5">
                  {pkg.exclusions.map((exc, excIdx) => (
                    <li key={`${exc}-${excIdx}`} className="flex items-start gap-2.5 text-sm text-[#4E5A55] leading-relaxed">
                      <XCircle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#4E5A55] leading-relaxed bg-white p-4 rounded-xl border border-[#162620]/10">
                  Personal expenses, monument or safari entry fees, and applicable permit surcharges are itemized in writing by our Bagdogra desk prior to booking.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Mountain Desk Bespoke Quotation Studio */}
        <div className="lg:col-span-4">
          <div id="booking-form-card" className="sticky top-24 rounded-3xl overflow-hidden border border-[#162620]/16 bg-[#FAF8F3] shadow-xl">
            <div className="bg-[#162620] text-[#F4F0E8] p-6 border-b border-[#B88B4A]/35">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A] block">
                MOUNTAIN DESK RESERVATION · IXB
              </span>
              <h2 className="font-serif-display text-3xl font-light text-[#F4F0E8] mt-1">
                Request Bespoke Quote
              </h2>
              <p className="text-xs text-[#F4F0E8]/75 mt-1 font-mono-tech">
                Private vehicle · MAP stays · Zero hidden markups
              </p>
            </div>

            <div className="p-6">
              {submittedBooking ? (
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-2xl bg-white border border-[#B88B4A]/45 text-[#162620]">
                    <div className="flex items-center gap-2 text-[#C85A32] font-mono-tech text-xs uppercase font-bold mb-1">
                      <ShieldCheck className="w-4 h-4" />
                      Enquiry Received — Ref #{submittedBooking.id}
                    </div>
                    <p className="text-sm text-[#4E5A55] leading-relaxed">
                      Your request for <strong className="text-[#162620]">{pkg.name}</strong> is logged with our Bagdogra desk. Continue on WhatsApp to confirm room allocation and permits.
                    </p>
                  </div>

                  <a
                    href={submittedBooking.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cc-btn-cedar w-full py-3.5 px-5 text-xs uppercase font-mono-tech"
                  >
                    <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
                    <span>Continue on WhatsApp ({COMPANY_INFO.phone_display})</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedBooking(null)}
                    className="w-full min-h-[40px] text-xs font-mono-tech text-[#4E5A55] hover:text-[#162620] cursor-pointer"
                  >
                    Modify Request Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div className="space-y-1.5 pb-3 border-b border-[#162620]/10">
                    <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold">
                      Party Size
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { n: 2, label: '2 Guests', sub: 'Couple' },
                        { n: 4, label: '4 Guests', sub: 'Family' },
                        { n: 6, label: '6+ Guests', sub: 'Group' }
                      ].map((opt) => (
                        <button
                          key={opt.n}
                          type="button"
                          onClick={() => setAdults(opt.n)}
                          className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center border transition-all cursor-pointer ${
                            (opt.n === 6 ? adults >= 6 : adults === opt.n)
                              ? 'bg-[#162620] text-[#F4F0E8] border-[#162620]'
                              : 'bg-white text-[#162620] border-[#162620]/14 hover:border-[#B88B4A]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <span className="text-[10px] opacity-75">{opt.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pkg-form-fullname" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="pkg-form-fullname"
                      aria-label="Full Name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pkg-form-email" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="pkg-form-email"
                        aria-label="Email Address"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pkg-form-phone" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        id="pkg-form-phone"
                        aria-label="Phone Number"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pkg-form-date" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                        Travel Date
                      </label>
                      <input
                        type="date"
                        id="pkg-form-date"
                        aria-label="Travel Date"
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pkg-form-children" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                        Children (2–12)
                      </label>
                      <select
                        id="pkg-form-children"
                        aria-label="Children count"
                        value={children}
                        onChange={(e) => setChildren(Number(e.target.value))}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620]"
                      >
                        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Child' : 'Children'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pkg-form-requests" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Special Notes / Permits
                    </label>
                    <textarea
                      rows={3}
                      id="pkg-form-requests"
                      aria-label="Special Requests or Dietary Requirements"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="IXB flight timing, Nathula / North Sikkim permit notes, stay preference..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                    />
                  </div>

                  {bookingError && (
                    <div role="alert" className="p-3 rounded-xl bg-[#FAF1EE] border border-[#C85A32]/40 text-xs font-medium text-[#C85A32]">
                      {bookingError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cc-btn-vermilion w-full py-3.5 px-6 font-mono-tech text-xs uppercase cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isSubmitting ? 'Registering with Bagdogra Desk...' : 'Request Custom Circuit Quote'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Safe-Area Mobile Sticky Action Strip (Positioned cleanly above Mobile Bottom Quick-Bar) */}
      <div className="lg:hidden fixed bottom-[60px] left-0 right-0 z-40 bg-[#162620]/96 backdrop-blur-md border-t border-[#B88B4A]/35 px-4 py-2.5 flex items-center justify-between gap-3 shadow-xl">
        <div>
          <span className="font-mono-tech text-[10px] text-[#B88B4A] uppercase tracking-wider block">
            {nightsCount}N / {pkg.days.length}D Circuit
          </span>
          <span className="font-serif-display text-lg text-[#F4F0E8]">Bespoke Desk Quote</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={buildWhatsAppUrl(`Hello MyTravelExpert! I am interested in ${pkg.name} for ${adults} guests.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#0E1318] border border-[#B88B4A]/45 text-[#F4F0E8] font-mono-tech text-[11px] uppercase inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#B88B4A]" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => document.getElementById('booking-form-card')?.scrollIntoView({ behavior: 'smooth' })}
            className="min-h-[40px] px-4 py-2 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[11px] uppercase font-semibold cursor-pointer"
          >
            Enquire
          </button>
        </div>
      </div>
    </div>
  );
};
