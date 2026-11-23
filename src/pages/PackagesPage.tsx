import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  ArrowLeft,
  Eye,
  X,
  Car,
  Clock,
  PhoneCall,
  ChevronRight,
  Plus,
  Check
} from 'lucide-react';
import {
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl,
  TourPackage
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { MomentumGallery } from '../components/motion/MomentumGallery';
import { ElevationRibbon, ElevationStop } from '../components/motion/ElevationRibbon';
import { PackageHeroCinematic } from '../components/package/PackageHeroCinematic';
import { ExpeditionJournalTimeline } from '../components/package/ExpeditionJournalTimeline';
import { MobileExpeditionBar } from '../components/package/MobileExpeditionBar';
import { ExpeditionDiscoveryStudio, ExpeditionCompareDock } from '../components/package/ExpeditionDiscoveryStudio';
import { NotFoundPage } from './NotFoundPage';
import { triggerTactileFeedback } from '../utils/tactileFeedback';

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
  const [quickPeekPackage, setQuickPeekPackage] = useState<TourPackage | null>(null);
  const [comparePkgSlugs, setComparePkgSlugs] = useState<string[]>([
    'darjeeling-pelling-zuluk-grand-circuit-5n-6d',
    'sikkim-alpine-odyssey-gangtok-lachung-lachen-6n-7d'
  ]);
  const [, setTick] = useState(0);

  const toggleComparePkg = (slug: string) => {
    setComparePkgSlugs((prev) => {
      if (prev.includes(slug)) {
        triggerTactileFeedback('confirm');
        return prev.filter((s) => s !== slug);
      }
      triggerTactileFeedback('confirm');
      if (prev.length >= 3) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  };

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
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pt-28 pb-28 max-w-full overflow-x-clip">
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

        {/* TASK 2 & 3: Interactive Choose Your Expedition Discovery Studio & Comparison Matrix */}
        <ExpeditionDiscoveryStudio
          selectedSlugs={comparePkgSlugs}
          onTogglePackage={toggleComparePkg}
          onClearAll={() => {
            triggerTactileFeedback('light');
            setComparePkgSlugs([]);
          }}
        />

        {/* Filter Bar Console */}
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
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs whitespace-nowrap transition-colors cursor-pointer font-semibold ${
                    selectedDuration === dur
                      ? 'bg-[#162620] text-[#F4F0E8]'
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
                className="w-full md:w-auto min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/16 text-xs font-mono-tech uppercase tracking-wider text-[#162620] cursor-pointer"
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
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase transition-colors cursor-pointer font-semibold ${
                    selectedRegion === reg
                      ? 'bg-[#162620] text-[#F4F0E8]'
                      : 'bg-white text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
                  }`}
                >
                  {reg === 'All' ? 'All Regions (16)' : reg}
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

        {/* 16 Circuits Editorial Grid with Asymmetric Heroic Lead */}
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
                  <div className="md:col-span-7 relative min-h-[280px] md:min-h-[400px] overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-transparent to-black/20" />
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
                          CIRCUIT #{String(pkg.source_id).replace('pkg', '')} · {pkg.difficulty}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleComparePkg(pkg.slug)}
                            aria-label={`${comparePkgSlugs.includes(pkg.slug) ? 'Remove' : 'Add'} ${pkg.name} to comparison`}
                            aria-pressed={comparePkgSlugs.includes(pkg.slug)}
                            className={`cc-tactile-press px-2.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer border transition-all ${
                              comparePkgSlugs.includes(pkg.slug)
                                ? 'bg-[#B88B4A] border-[#B88B4A] text-white shadow-sm'
                                : 'bg-white/10 hover:bg-white/20 text-[#FAF8F3] border-white/15'
                            }`}
                          >
                            {comparePkgSlugs.includes(pkg.slug) ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            <span>{comparePkgSlugs.includes(pkg.slug) ? 'Comparing' : 'Compare'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              triggerTactileFeedback('light');
                              setQuickPeekPackage(pkg);
                            }}
                            aria-label={`Quick peek at ${pkg.name} itinerary`}
                            className="cc-tactile-press px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF8F3] font-mono-tech text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer border border-white/15"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#B88B4A]" />
                            <span>Quick Peek</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleBookmark(pkg)}
                            aria-label="Save package"
                            className={`cc-tactile-press w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                              saved ? 'bg-[#C85A32] text-[#FAF8F3]' : 'bg-[#162620] text-[#F4F0E8] hover:bg-[#B88B4A]'
                            }`}
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#F4F0E8] leading-[1.08] mt-2">
                        {pkg.name}
                      </h3>
                      <p className="text-sm text-[#F4F0E8]/78 mt-3 leading-relaxed font-light line-clamp-3">
                        {pkg.overview}
                      </p>

                      {/* Route Waypoints Sequence Preview */}
                      <div className="mt-3 pt-3 border-t border-[#F4F0E8]/12 space-y-1">
                        <span className="font-mono-tech text-[10px] uppercase text-[#B88B4A] block font-semibold">
                          Route Sequence:
                        </span>
                        <p className="font-mono-tech text-xs text-[#E9D7B7]/90 line-clamp-1">
                          {pkg.days.map((d) => d.title.split('–')[0].split('-')[0].trim()).join(' → ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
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
                        className="cc-tactile-press cc-btn-vermilion px-5 py-2.5 text-[11px] font-mono-tech uppercase cursor-pointer"
                      >
                        Enquire Circuit
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="cc-tactile-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-[#F4F0E8] text-[11px] font-mono-tech uppercase font-semibold"
                      >
                        <span>Full Dossier</span>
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
                className="cc-editorial-card group rounded-3xl bg-white border border-[#162620]/14 overflow-hidden flex flex-col justify-between hover:border-[#B88B4A] transition-all duration-300 shadow-sm hover:shadow-xl"
              >
                <div>
                  <div className="relative h-56 bg-[#0E1318] overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-transparent to-transparent" />

                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#162620]/85 backdrop-blur-md border border-white/10 text-[#F4F0E8] font-mono-tech text-xs font-semibold">
                        {nightsCount}N / {pkg.days.length}D
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleComparePkg(pkg.slug)}
                          aria-label={`${comparePkgSlugs.includes(pkg.slug) ? 'Remove' : 'Add'} ${pkg.name} to comparison`}
                          aria-pressed={comparePkgSlugs.includes(pkg.slug)}
                          className={`cc-tactile-press px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer border transition-all ${
                            comparePkgSlugs.includes(pkg.slug)
                              ? 'bg-[#B88B4A] border-[#B88B4A] text-white shadow-sm'
                              : 'bg-black/60 hover:bg-[#B88B4A] text-white border-white/20'
                          }`}
                        >
                          {comparePkgSlugs.includes(pkg.slug) ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{comparePkgSlugs.includes(pkg.slug) ? 'Comparing' : 'Compare'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            triggerTactileFeedback('light');
                            setQuickPeekPackage(pkg);
                          }}
                          aria-label={`Quick peek at ${pkg.name} itinerary`}
                          className="cc-tactile-press w-8 h-8 rounded-full bg-black/60 hover:bg-[#B88B4A] text-white flex items-center justify-center transition-colors cursor-pointer border border-white/20"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleBookmark(pkg)}
                          aria-label="Save package"
                          className={`cc-tactile-press w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            saved ? 'bg-[#C85A32] text-white' : 'bg-black/60 text-white hover:bg-[#B88B4A]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7] block font-semibold">
                        {pkg.destination} · {pkg.difficulty}
                      </span>
                      <h3 className="font-serif-display text-xl leading-snug text-[#F4F0E8] mt-0.5 truncate">
                        {pkg.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <p className="text-xs sm:text-sm text-[#4E5A55] line-clamp-2 leading-relaxed">
                      {pkg.overview}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {pkg.highlights.slice(0, 3).map((h, hIdx) => (
                        <span
                          key={`${h}-${hIdx}`}
                          className="px-2.5 py-1 rounded-md bg-[#F4F0E8] border border-[#162620]/10 text-[11px] font-mono-tech text-[#162620] truncate max-w-[190px]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-[#162620]/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                        Bespoke Circuit
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-[#162620]">Itemized Desk Quote</span>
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
                        className="min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#162620] text-[#F4F0E8] hover:bg-[#1E332B] transition-colors text-[11px] font-mono-tech uppercase font-semibold"
                      >
                        <span>Dossier</span>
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

      {/* Task 3 Feature: Interactive Circuit Quick-Peek Modal */}
      {quickPeekPackage && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick peek for ${quickPeekPackage.name}`}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <div className="relative w-full max-w-2xl bg-[#FAF8F3] rounded-3xl border border-[#162620]/20 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#162620] text-[#F4F0E8] p-6 flex items-start justify-between gap-4 border-b border-[#B88B4A]/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono-tech text-xs text-[#B88B4A] uppercase tracking-wider">
                  <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>{quickPeekPackage.destination} · {quickPeekPackage.duration} · {quickPeekPackage.difficulty}</span>
                </div>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#F4F0E8] leading-tight">
                  {quickPeekPackage.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setQuickPeekPackage(null)}
                aria-label="Close itinerary preview"
                className="cc-tactile-press w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/20 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Day-by-Day Stage List */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-[#162620]/10 text-xs font-mono-tech flex flex-wrap items-center justify-between gap-3 text-[#4E5A55]">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-[#B88B4A]" />
                  <span>Dedicated Cab (Sedan / SUV)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#C85A32]" />
                  <span>Daily Breakfast &amp; Dinner (MAP)</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#B88B4A]" />
                  <span>Itemized Bagdogra Desk Quote</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block">
                  {quickPeekPackage.days.length}-Day Expedition Stages:
                </span>
                {quickPeekPackage.days.map((day) => (
                  <div
                    key={`quick-day-${day.day}`}
                    className="p-3.5 rounded-2xl bg-white border border-[#162620]/10 flex items-start gap-3.5 text-xs text-[#162620]"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#162620] text-[#F4F0E8] font-mono-tech font-bold flex items-center justify-center shrink-0">
                      D{day.day}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif-display text-base font-semibold leading-tight text-[#162620]">
                        {day.title}
                      </h4>
                      {day.stay && (
                        <span className="font-mono-tech text-[11px] text-[#4E5A55] block mt-0.5">
                          Stay: {day.stay}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-white border-t border-[#162620]/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const p = quickPeekPackage;
                  setQuickPeekPackage(null);
                  openQuickEnquiry({
                    type: 'package',
                    title: p.name,
                    packageSlug: p.slug,
                    subtitle: `${p.destination} · ${p.duration}`,
                    priceLabel: 'Bespoke Circuit',
                    defaultDestination: p.destination,
                    defaultDuration: p.duration
                  });
                }}
                className="cc-tactile-press px-5 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold cursor-pointer shadow-sm"
              >
                Request Custom Quote
              </button>

              <Link
                to={`/packages/${quickPeekPackage.slug}`}
                onClick={() => setQuickPeekPackage(null)}
                className="cc-tactile-press px-5 py-2.5 rounded-full bg-[#162620] hover:bg-[#1E332B] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5"
              >
                <span>Open Full Itinerary Dossier</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
              </Link>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Expedition Compare Sticky Mobile Dock */}
      <ExpeditionCompareDock
        selectedSlugs={comparePkgSlugs}
        onRemove={(slug) => toggleComparePkg(slug)}
        onClearAll={() => {
          triggerTactileFeedback('light');
          setComparePkgSlugs([]);
        }}
      />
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

  const minElevation = useMemo(() => {
    return Math.min(...packageElevationStops.map((s) => s.meters));
  }, [packageElevationStops]);

  const maxElevation = useMemo(() => {
    return Math.max(...packageElevationStops.map((s) => s.meters));
  }, [packageElevationStops]);

  const altitudeSpan = `${minElevation.toLocaleString()} M — ${maxElevation.toLocaleString()} M`;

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

  const handleOpenQuickEnquiry = () => {
    openQuickEnquiry({
      type: 'package',
      title: pkg.name,
      subtitle: `${pkg.destination} · ${pkg.duration} · ${pkg.group_size}`,
      priceLabel: 'Bespoke Circuit',
      defaultDestination: pkg.destination
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pb-32 lg:pb-24 max-w-full overflow-x-clip">
      {/* SECTION 1: Cinematic Full-Bleed Cloudline & Cedar Expedition Hero */}
      <PackageHeroCinematic
        pkg={pkg}
        nightsCount={nightsCount}
        saved={saved}
        onToggleSave={() => {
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
        altitudeSpan={altitudeSpan}
      />

      {/* SECTION 2: Synced Package Elevation Ribbon & Transect Telemetry */}
      <section id="section-elevation-ribbon" className="scroll-mt-24 max-w-[1440px] mx-auto px-5 sm:px-10 pt-16">
        <div className="space-y-6">
          <ElevationRibbon
            stops={packageElevationStops}
            title={`Day-by-Day Altitude Profile · ${pkg.destination}`}
            eyebrow={`Expedition Transect · ${pkg.days.length} Stages · Ascent Range: ${altitudeSpan}`}
          />

          <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-tech text-[#4E5A55]">
            <div className="flex items-center gap-2">
              <Mountain className="w-4 h-4 text-[#B88B4A]" />
              <span>Max Altitude Reached: <strong className="text-[#162620]">{maxElevation.toLocaleString()} M</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C85A32]" />
              <span>Base Transit Gateway: <strong className="text-[#162620]">Bagdogra (IXB) / NJP</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B88B4A]" />
              <span>Terrain Rating: <strong className="text-[#162620]">{pkg.difficulty} · Private Paced Chauffeur</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 12-Column Asymmetric Dossier + Mountain Desk Quotation Studio */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 8 Columns: Overview, Highlights, Day-by-Day Expedition Journal, Inclusions & Guarantees */}
        <div className="lg:col-span-8 space-y-12">
          {pkg.audit_note && (
            <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#B88B4A]/45 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#C85A32] shrink-0 mt-0.5" />
              <p className="text-sm text-[#162620] leading-relaxed">{pkg.audit_note}</p>
            </div>
          )}

          {/* Editorial Overview with Kudanil/Comedor Typography */}
          <div className="space-y-4">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold block">
              01 · EXPEDITION NARRATIVE &amp; ROUTE PHILOSOPHY
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
              The Terrain &amp; Pacing of {pkg.name.split('–')[0].split('-')[0].trim()}
            </h2>
            <p className="text-base sm:text-lg text-[#4E5A55] leading-relaxed first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#162620] font-light">
              {pkg.overview}
            </p>
          </div>

          {/* Circuit Highlights Grid */}
          <div className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-8 border border-[#162620]/14 space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#162620]/10">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold">
                Signature Landmarks &amp; Corridors
              </span>
              <span className="font-mono-tech text-xs text-[#4E5A55]">
                {pkg.highlights.length} Experiences
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {pkg.highlights.map((h, hIdx) => (
                <div
                  key={`${h}-${hIdx}`}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white border border-[#162620]/10 shadow-xs hover:border-[#B88B4A] transition-colors"
                >
                  <Mountain className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-[#162620]">{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Day-by-Day Interactive Expedition Journal */}
          <ExpeditionJournalTimeline
            days={pkg.days}
            elevationStops={packageElevationStops}
            destinationName={pkg.destination}
          />

          {/* Inclusions & Guarantees Dossier */}
          <div id="section-inclusions" className="scroll-mt-24 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#162620]/14">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] font-semibold block mb-1">
                  03 · TRANSPARENT EXPEDITION COVERAGE
                </span>
                <h2 className="font-serif-display text-3xl text-[#162620]">
                  What’s Included &amp; Excluded
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-7 border border-[#162620]/14 space-y-4 shadow-sm">
                <h3 className="font-serif-display text-2xl flex items-center gap-2 text-[#162620]">
                  <CheckCircle2 className="w-5 h-5 text-[#B88B4A]" />
                  <span>Standard Inclusions</span>
                </h3>
                {pkg.inclusions.length > 0 ? (
                  <ul className="space-y-3">
                    {pkg.inclusions.map((inc, incIdx) => (
                      <li key={`${inc}-${incIdx}`} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed bg-white p-4 rounded-2xl border border-[#162620]/10">
                    Our Bagdogra operations desk confirms the complete written inclusion sheet (transfers, sightseeing, partner stays &amp; meal plan) prior to booking confirmation.
                  </p>
                )}
              </div>

              <div className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-7 border border-[#C85A32]/25 space-y-4 shadow-sm">
                <h3 className="font-serif-display text-2xl flex items-center gap-2 text-[#162620]">
                  <XCircle className="w-5 h-5 text-[#C85A32]" />
                  <span>Transparent Exclusions</span>
                </h3>
                {pkg.exclusions.length > 0 ? (
                  <ul className="space-y-3">
                    {pkg.exclusions.map((exc, excIdx) => (
                      <li key={`${exc}-${excIdx}`} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
                        <XCircle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed bg-white p-4 rounded-2xl border border-[#162620]/10">
                    Personal expenses, monument or safari entry fees, and applicable permit surcharges are itemized in writing by our Bagdogra desk prior to booking.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Mountain Desk Bespoke Quotation Studio */}
        <div className="lg:col-span-4">
          <div id="booking-form-card" className="sticky top-24 rounded-3xl overflow-hidden border border-[#162620]/16 bg-[#FAF8F3] shadow-2xl">
            <div className="bg-[#162620] text-[#F4F0E8] p-6 sm:p-7 border-b border-[#B88B4A]/35">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A] block">
                MOUNTAIN DESK RESERVATION · IXB
              </span>
              <h2 className="font-serif-display text-3xl font-light text-[#F4F0E8] mt-1.5 leading-tight">
                Request Bespoke Quote
              </h2>
              <p className="text-xs text-[#F4F0E8]/75 mt-1.5 font-mono-tech">
                Dedicated vehicle · Hotel stays as per itinerary · Itemized desk quotations
              </p>
            </div>

            <div className="p-6 sm:p-7">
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
                    className="cc-btn-cedar w-full py-3.5 px-5 text-xs uppercase font-mono-tech flex items-center justify-center gap-2"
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
                        Phone *
                      </label>
                      <input
                        type="tel"
                        id="pkg-form-phone"
                        aria-label="Phone Number"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pkg-form-date" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Preferred Travel Month / Dates
                    </label>
                    <input
                      type="text"
                      id="pkg-form-date"
                      aria-label="Preferred Travel Month or Dates"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      placeholder="e.g. October 2026 / Autumn Holidays"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#162620]/16 text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                    />
                  </div>

                  <div>
                    <label htmlFor="pkg-form-notes" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#162620] font-semibold mb-1">
                      Permit Requirements &amp; Special Preferences
                    </label>
                    <textarea
                      id="pkg-form-notes"
                      aria-label="Permit Requirements and Special Preferences"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Mention Nathula Pass permits, child ages, senior citizen room preferences, or vehicle upgrades..."
                      className="w-full p-3 rounded-xl bg-white border border-[#162620]/16 text-xs sm:text-sm text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                    />
                  </div>

                  {bookingError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {bookingError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cc-tactile-press w-full min-h-[48px] py-3.5 px-6 rounded-2xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isSubmitting ? 'Registering with Bagdogra Desk…' : 'Submit Consultation Request'}</span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like to inquire about ${pkg.name}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-[#162620] hover:bg-[#162620]/90 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
                    <span>WhatsApp Desk Direct ({COMPANY_INFO.phone_display})</span>
                  </a>

                  <p className="text-[11px] font-mono-tech text-[#4E5A55] text-center leading-relaxed pt-1">
                    Transparent estimates with zero undisclosed booking fees. Government permits, entry fees, and personal extras are itemized clearly in writing.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Contextual Mobile Action Dock */}
      <MobileExpeditionBar
        title={pkg.name.split('–')[0].split('-')[0].trim()}
        meta={`${nightsCount}N / ${pkg.days.length}D · Private Chauffeur`}
        onOpenEnquiry={handleOpenQuickEnquiry}
        whatsappMessage={`Hello MyTravelExpert! I am interested in ${pkg.name}.`}
        ctaText="Enquire Circuit"
      />
    </div>
  );
};
