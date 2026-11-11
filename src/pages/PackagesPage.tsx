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
  ChevronRight,
  Info,
  Compass
} from 'lucide-react';
import {
  PACKAGES,
  COMPANY_INFO,
  formatINR,
  buildWhatsAppUrl
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace, saveSubmission } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { LauberhornTrailDashboard } from '../components/motionsites/LauberhornTrailDashboard';
import { VellRunwayLookbook } from '../components/motionsites/VellRunwayLookbook';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { NotFoundPage } from './NotFoundPage';

type SortValue = 'featured' | 'price-asc' | 'price-desc';
type DiscoveryParamKey = 'q' | 'region' | 'duration' | 'destination' | 'sort';

const SORT_OPTIONS: SortValue[] = ['featured', 'price-asc', 'price-desc'];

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
    [query.trim(), selectedDest, selectedDuration, selectedRegion].filter((v) => v && v !== 'All')
      .length + (sortBy !== 'featured' ? 1 : 0);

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

    if (sel === '2n/3d' || sel === '3days' || sel === '3d') {
      return dur === '3days' || name.includes('2n-3d') || name.includes('2n/3d');
    }
    if (sel === '3n/4d' || sel === '4days' || sel === '4d') {
      return dur === '4days' || name.includes('3n-4d') || name.includes('3n/4d');
    }
    if (sel === '4n/5d' || sel === '5days' || sel === '5d') {
      return dur === '5days' || name.includes('4n-5d') || name.includes('4n/5d');
    }
    if (sel === '5n/6d' || sel === '6days' || sel === '6d') {
      return (
        (dur === '6days' && !name.includes('6n-7d') && !name.includes('6n/7d')) ||
        name.includes('5n-6d') ||
        name.includes('5n/6d') ||
        pkg.slug === 'bhutan-phuentsholing-thimphu-paro-5n-6d'
      );
    }
    if (sel === '6n/7d' || sel === '7days' || sel === '7d') {
      return (
        dur === '7days' ||
        name.includes('6n-7d') ||
        name.includes('6n/7d') ||
        pkg.days.length === 7
      );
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
      return (
        dest.includes('sikkim') ||
        dest.includes('lachen') ||
        dest.includes('lachung') ||
        name.includes('sikkim') ||
        name.includes('gangtok')
      );
    }
    if (reg === 'darjeeling') {
      if (dest.includes('bhutan') || dest.includes('dooars')) return false;
      return (
        dest.includes('darjeeling') ||
        dest.includes('kalimpong') ||
        dest.includes('kurseong') ||
        dest.includes('mirik') ||
        name.includes('darjeeling') ||
        name.includes('kalimpong')
      );
    }
    if (reg === 'bhutan') {
      return dest.includes('bhutan') || name.includes('bhutan');
    }
    if (reg === 'dooars') {
      return dest.includes('dooars') || name.includes('dooars');
    }
    if (reg === 'zuluk') {
      return dest.includes('zuluk') || name.includes('zuluk');
    }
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
      if (sortBy === 'price-asc') return a.price_current_num - b.price_current_num;
      if (sortBy === 'price-desc') return b.price_current_num - a.price_current_num;
      return a.source_id - b.source_id;
    });
  }, [query, selectedDest, selectedDuration, selectedRegion, sortBy]);

  const handleBookmark = (pkg: (typeof PACKAGES)[0]) => {
    toggleSavedPlace({
      id: `pkg-${pkg.slug}`,
      kind: 'package',
      title: pkg.name,
      subtitle: `${pkg.destination} · ${pkg.duration}`,
      priceLabel: pkg.price_current,
      slugOrLink: `/packages/${pkg.slug}`,
      image: pkg.image
    });
    setTick((t) => t + 1);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pt-28 pb-24 max-w-full overflow-x-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Breadcrumbs className="mb-5" />
        {/* Header */}
        <div className="rounded-[28px] bg-gradient-to-br from-[#0F2922] via-[#14211D] to-[#0D7A6F] text-[#FBF9F4] p-8 sm:p-12 mb-10 relative overflow-hidden border border-[#0D7A6F]/35 shadow-xl">
          <div className="relative z-10 max-w-3xl">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D96B27] block mb-3 font-semibold">
              HIMALAYAN EXPEDITIONS · ALL 16 TOUR PACKAGES
            </span>
            <h1 className="font-serif-display text-4xl sm:text-6xl leading-[0.96] tracking-tight mb-4 text-[#FBF9F4]">
              Eastern Himalayas &amp; Bhutan Circuit Catalogue.
            </h1>
            <p className="text-sm sm:text-base text-[#FBF9F4]/85 leading-relaxed font-light">
              Every itinerary includes Bagdogra Airport (IXB) / NJP Railway Station pickup &amp; drop, partner stays,
              daily breakfast &amp; dinner (MAP), and dedicated mountain vehicles. All prices are
              published verbatim in INR per person (₹7,500 to ₹27,500) on a 6-pax vehicle-sharing basis.
            </p>
          </div>
        </div>

        {/* Vell Lookbook (#03) 3D Depth Runway Spotlight */}
        <div className="mb-14 rounded-[32px] overflow-hidden border-2 border-[#0D7A6F]/25 shadow-xl bg-[#F3EFE6]">
          <div className="p-6 sm:p-8 border-b border-[#0D7A6F]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#0D7A6F] font-bold">
                Interactive 3D Depth Runway · Drag or Use Arrow Keys
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#14211D] mt-1">
                Signature Expedition Circuits
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#14211D]/70">
              Drag horizontally · Click card to inspect itinerary
            </span>
          </div>
          <VellRunwayLookbook mode="circuits" />
        </div>

        {/* Filter Bar */}
        <div className="bg-[#F3EFE6] rounded-2xl p-4 sm:p-5 border border-[#0D7A6F]/25 shadow-sm mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#0D7A6F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search tour packages"
                value={queryInput}
                onChange={(e) => {
                  setQueryInput(e.target.value);
                  updateParams({ q: e.target.value }, { replace: true });
                }}
                placeholder="Search by circuit, pass (Nathula, Zuluk, Paro, Lachung)..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#0D7A6F]/30 text-sm text-[#14211D] focus:outline-none focus:border-[#0D7A6F]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {durationOptions.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  aria-pressed={selectedDuration === dur}
                  onClick={() => updateParams({ duration: dur === 'All' ? null : dur })}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl font-mono-tech text-xs whitespace-nowrap transition-colors cursor-pointer ${
                    selectedDuration === dur
                      ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold shadow'
                      : 'bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/20 hover:bg-[#F3EFE6]'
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
                className="md:hidden min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs font-mono-tech text-[#14211D] font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>{mobileFilterOpen ? 'Hide Filters' : 'More Filters (Region/Hub)'}</span>
              </button>

              <select
                aria-label="Sort tour packages"
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value === 'featured' ? null : e.target.value })}
                className="w-full md:w-auto min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs font-mono-tech uppercase tracking-wider text-[#14211D]"
              >
                <option value="featured">Sort: Catalogue Order (#1–#16)</option>
                <option value="price-asc">Price: Low to High (₹7,500 → ₹27,500)</option>
                <option value="price-desc">Price: High to Low (₹27,500 → ₹7,500)</option>
              </select>
            </div>
          </div>

          {/* Region & Hub Filters: Always visible on desktop, toggleable on mobile */}
          <div className={`${mobileFilterOpen ? 'block' : 'hidden md:block'} space-y-3 pt-3 border-t border-[#0D7A6F]/15 transition-all`}>
            {/* Region Filter Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold mr-1">
                Region:
              </span>
              {regionOptions.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={selectedRegion === reg}
                  onClick={() => updateParams({ region: reg === 'All' ? null : reg })}
                  className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedRegion === reg
                      ? 'bg-[#14211D] text-[#FBF9F4] font-semibold'
                      : 'bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/20 hover:bg-[#F3EFE6]'
                  }`}
                >
                  {reg === 'All' ? 'All Regions' : reg}
                </button>
              ))}
            </div>

            {/* Destination Hub Filter Row */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0D7A6F]/10">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold mr-1">
                Destination Hub:
              </span>
              {destinationOptions.map((dest) => (
                <button
                  key={dest}
                  type="button"
                  aria-pressed={selectedDest === dest}
                  onClick={() => updateParams({ destination: dest === 'All' ? null : dest })}
                  className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedDest === dest
                      ? 'bg-[#D96B27] text-[#FBF9F4] font-bold'
                      : 'bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/20 hover:bg-[#F3EFE6]'
                  }`}
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          <p role="status" aria-live="polite" className="font-mono-tech text-xs text-[#0D7A6F] font-bold mr-auto">
            Showing {filtered.length} of {PACKAGES.length} published packages
          </p>
          {query.trim() && (
            <button
              type="button"
              onClick={() => updateParams({ q: null })}
              aria-label={`Remove search filter: ${query.trim()}`}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs text-[#14211D] hover:bg-[#F3EFE6] cursor-pointer"
            >
              Search: {query.trim()}
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {selectedRegion !== 'All' && (
            <button
              type="button"
              onClick={() => updateParams({ region: null })}
              aria-label={`Remove region filter: ${selectedRegion}`}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs text-[#14211D] hover:bg-[#F3EFE6] cursor-pointer"
            >
              Region: {selectedRegion}
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {selectedDuration !== 'All' && (
            <button
              type="button"
              onClick={() => updateParams({ duration: null })}
              aria-label={`Remove duration filter: ${selectedDuration}`}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs text-[#14211D] hover:bg-[#F3EFE6] cursor-pointer"
            >
              Duration: {selectedDuration}
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {selectedDest !== 'All' && (
            <button
              type="button"
              onClick={() => updateParams({ destination: null })}
              aria-label={`Remove destination filter: ${selectedDest}`}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FBF9F4] border border-[#0D7A6F]/30 text-xs text-[#14211D] hover:bg-[#F3EFE6] cursor-pointer"
            >
              Hub: {selectedDest}
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[44px] px-3 py-2 text-xs font-mono-tech uppercase tracking-wider text-[#0D7A6F] font-bold underline underline-offset-4 cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Package Grid */}
        <h2 className="font-serif-display text-3xl text-[#153D35] mb-5">All 16 Published Tour Packages</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center bg-[#F3FAF7] rounded-3xl border border-[#00A99D]/25 p-8 space-y-4">
              <Compass className="w-12 h-12 text-[#00A99D] mx-auto" />
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#153D35]">No packages match the current filters.</h3>
              <p className="text-sm text-[#153D35]/70 max-w-md mx-auto">
                Try clearing the active duration or region filter to view all 16 published Himalayan expeditions.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="btn-himalayan-teal px-6 py-2.5 font-mono-tech text-xs uppercase tracking-wider cursor-pointer"
              >
                Reset All Filters (Show All 16 Packages)
              </button>
            </div>
          )}
          {filtered.map((pkg) => {
            const saved = isPlaceSaved(`pkg-${pkg.slug}`);
            const savings = pkg.price_original_num - pkg.price_current_num;
            const nightsCount = pkg.days.filter((d) => d.stay).length;
            const imgMeta = getImageMeta(pkg.image);
            return (
              <div
                key={pkg.slug}
                className="group bg-[#FBF9F4] rounded-[24px] overflow-hidden border-2 border-[#0D7A6F]/20 shadow-sm hover:shadow-xl hover:border-[#0D7A6F] transition-all duration-300 flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-[#14211D]">
                  <img
                    src={pkg.image}
                    alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                    width={imgMeta.imageWidth}
                    height={imgMeta.imageHeight}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-[#0F2922]/25 to-transparent" />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 pr-12">
                    <span className="px-2.5 py-1 rounded-full bg-[#0F2922]/85 backdrop-blur-md text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider">
                      {pkg.destination}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-[10px] uppercase font-bold tracking-wider">
                      {nightsCount}N / {pkg.days.length}D
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookmark(pkg)}
                    aria-label="Save package"
                    className={`absolute top-3.5 right-3.5 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      saved ? 'bg-[#D96B27] text-[#FBF9F4]' : 'bg-[#0F2922]/80 text-[#FBF9F4] hover:bg-[#0D7A6F]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-[#FBF9F4]">
                    <div>
                      <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#D96B27] block font-semibold">
                        EXPEDITION #{String(pkg.source_id).replace('pkg', '')} · {pkg.difficulty}
                      </span>
                      <h3 className="font-serif-display text-2xl leading-snug text-[#FBF9F4] group-hover:text-[#D96B27] transition-colors">
                        {pkg.name}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-xs text-[#14211D]/80 line-clamp-2 leading-relaxed">{pkg.overview}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {pkg.highlights.slice(0, 4).map((h) => (
                        <span
                          key={h}
                          className="px-2 py-0.5 rounded-md bg-[#F3EFE6] border border-[#0D7A6F]/20 text-[11px] text-[#14211D]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>

                    {/* Pricing Disclosure Qualification Badge */}
                    <div className="text-[10.5px] font-mono-tech text-[#0D7A6F] bg-[#F3EFE6] px-2.5 py-1 rounded-lg border border-[#0D7A6F]/20 leading-tight">
                      Per-person tariff based on party of 6 · Custom rates for couples &amp; private parties
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#0D7A6F]/15 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-xs line-through text-[#14211D]/45">{pkg.price_original}</span>
                        {savings > 0 && (
                          <span className="font-mono-tech text-[10px] text-[#0D7A6F] font-bold">
                            Save {formatINR(savings)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono-tech text-xl font-bold text-[#14211D]">{pkg.price_current}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: 'package',
                            title: pkg.name,
                            subtitle: `${pkg.destination} · ${pkg.duration}`,
                            priceLabel: pkg.price_current,
                            defaultDestination: pkg.destination,
                            defaultDuration: pkg.duration
                          })
                        }
                        className="min-h-[44px] px-4 py-2 rounded-full bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition text-xs font-mono-tech font-bold cursor-pointer"
                      >
                        Book Now
                      </button>

                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="min-h-[44px] inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#14211D] text-[#FBF9F4] hover:bg-[#0D7A6F] transition-colors text-xs font-medium"
                      >
                        Itinerary
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-20">
        <LauberhornTrailDashboard />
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
  const [submittedBooking, setSubmittedBooking] = useState<{ id: string; whatsappUrl: string } | null>(null);
  const [, setTick] = useState(0);

  const saved = isPlaceSaved(`pkg-${pkg.slug}`);
  const nightsCount = pkg.days.filter((d) => d.stay).length;
  const heroImgMeta = getImageMeta(pkg.image);

  const elevationNodes = useMemo(() => {
    const isDooars =
      pkg.slug.includes('dooars') ||
      pkg.destination.toLowerCase().includes('dooars') ||
      pkg.name.toLowerCase().includes('dooars');

    const baseElevations = isDooars
      ? [390, 480, 520, 610, 450, 420, 390]
      : [410, 5400, 7100, 9600, 7100, 5400, 420];

    return pkg.days.map((d, idx) => {
      const text = `${d.title} ${d.description || d.details || ''}`.toLowerCase();
      let ft = baseElevations[idx % baseElevations.length];
      if (text.includes('nathula') || text.includes('zero point') || text.includes('gurudongmar')) ft = 14200;
      else if (text.includes('tsomgo') || text.includes('zuluk') || text.includes('kupup') || text.includes("tiger's nest")) ft = 11600;
      else if (text.includes('lachung') || text.includes('lachen') || text.includes('yumthang')) ft = 9600;
      else if (text.includes('darjeeling') || text.includes('pelling') || text.includes('thimphu') || text.includes('paro')) ft = 7100;
      else if (text.includes('gangtok') || text.includes('kurseong') || text.includes('kalimpong') || text.includes('ravangla')) ft = 5400;
      else if (
        text.includes('gorumara') ||
        text.includes('jaldapara') ||
        text.includes('lataguri') ||
        text.includes('murti') ||
        text.includes('buxa') ||
        text.includes('dooars')
      )
        ft = 650;
      else if (text.includes('departure') || text.includes('drop') || text.includes('ixb') || text.includes('njp') || text.includes('siliguri'))
        ft = 420;
      return { day: d.day, title: d.title, ft };
    });
  }, [pkg]);

  const estimatedTotal = pkg.price_current_num * adults;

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

    const record = saveSubmission({
      type: 'package_booking',
      customerName: fullName,
      email,
      phone,
      subjectOrItem: pkg.name,
      amountLabel: `${pkg.price_current} × ${adults} Adults = ${formatINR(estimatedTotal)} (+ GST per Terms §2)`,
      details: {
        packageSlug: pkg.slug,
        destination: pkg.destination,
        duration: pkg.duration,
        unitPriceINR: pkg.price_current,
        travelDate: travelDate || 'Flexible / To be confirmed',
        adults,
        children,
        estimatedSubtotalINR: formatINR(estimatedTotal),
        specialRequests: specialRequests || 'None'
      }
    });

    const waText = `Hello MyTravelExpert! I would like to confirm a Tour Package Booking (Ref: ${record.id}):
• Package: ${pkg.name} (${nightsCount}N / ${pkg.days.length}D)
• Rate: ${pkg.price_current} per person
• Travellers: ${adults} Adults, ${children} Children
• Preferred Travel Date: ${travelDate || 'Flexible'}
• Name: ${fullName}
• Phone: ${phone}
• Special Requests: ${specialRequests || 'Standard MAP plan'}`;

    setSubmittedBooking({
      id: record.id,
      whatsappUrl: buildWhatsAppUrl(waText)
    });
  };

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pb-24 max-w-full overflow-x-hidden">
      {/* Lauberhorn Ridge (#09) Inspired Alpine Telemetry Hero */}
      <section className="relative min-h-[74vh] pt-28 pb-14 px-4 sm:px-8 flex flex-col justify-between overflow-hidden bg-[#0F2922] text-[#FBF9F4]">
        <div className="absolute inset-0 z-0">
          {pkg.video ? (
            <FadingVideo
              src={pkg.video}
              poster={pkg.image}
              className="w-full h-full object-cover opacity-55"
            />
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
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922] via-[#0F2922]/55 to-[#0F2922]/40" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-[#FBF9F4]/80">
              <Link to="/" className="hover:text-[#D96B27] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to="/packages" className="hover:text-[#D96B27] transition-colors">
                Packages
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#D96B27] truncate max-w-[200px] sm:max-w-none">{pkg.name}</span>
            </nav>

            <button
              type="button"
              onClick={() => {
                toggleSavedPlace({
                  id: `pkg-${pkg.slug}`,
                  kind: 'package',
                  title: pkg.name,
                  subtitle: `${pkg.destination} · ${pkg.duration}`,
                  priceLabel: pkg.price_current,
                  slugOrLink: `/packages/${pkg.slug}`,
                  image: pkg.image
                });
                setTick((t) => t + 1);
              }}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                saved ? 'bg-[#D96B27] text-[#FBF9F4]' : 'liquid-glass text-[#FBF9F4] hover:bg-white/15'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
              {saved ? 'Saved in Shortlist' : 'Save Itinerary'}
            </button>
          </div>

          <div className="max-w-4xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0D7A6F]/25 border border-[#0D7A6F]/40 text-[#0D7A6F] font-mono-tech text-[11px] uppercase tracking-widest">
              PUBLISHED MYTRAVELEXPERT TARIFF · {nightsCount} NIGHTS / {pkg.days.length} DAYS
            </span>
            <h1 className="font-serif-display text-4xl sm:text-6xl leading-[0.95] tracking-tight text-[#FBF9F4]">
              {pkg.name}
            </h1>
            <p className="text-sm sm:text-base text-[#FBF9F4]/85 max-w-3xl leading-relaxed font-light">{pkg.overview}</p>
          </div>
        </div>

        {/* Lauberhorn Ridge (#09) Telemetry Strip + Interactive Elevation Scrubber */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full mt-10 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">
                Published Tariff
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-mono-tech text-xl font-bold text-[#14211D]">{pkg.price_current}</span>
                <span className="font-mono-tech text-xs line-through text-[#14211D]/45">{pkg.price_original}</span>
              </div>
              <span className="font-mono-tech text-[10px] text-[#0D7A6F] font-bold">Per Pax (Group of 6)</span>
            </div>

            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">Duration</span>
              <p className="font-mono-tech text-lg font-bold text-[#14211D] mt-1">
                {nightsCount}N / {pkg.days.length}D
              </p>
              <span className="font-mono-tech text-[10px] text-[#14211D]/70">
                {nightsCount} Overnight Stays
              </span>
            </div>

            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">
                Group Baseline
              </span>
              <p className="font-mono-tech text-lg font-bold text-[#14211D] mt-1">{pkg.group_size}</p>
              <span className="font-mono-tech text-[10px] text-[#14211D]/70">Private Vehicle Transfers</span>
            </div>

            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">
                Terrain Grade
              </span>
              <p className="font-mono-tech text-lg font-bold text-[#14211D] mt-1">{pkg.difficulty}</p>
              <span className="font-mono-tech text-[10px] text-[#14211D]/70">Guided Mountain Circuit</span>
            </div>

            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">Meal Plan</span>
              <p className="font-mono-tech text-lg font-bold text-[#14211D] mt-1">MAP Plan</p>
              <span className="font-mono-tech text-[10px] text-[#14211D]/70">Daily Breakfast &amp; Dinner</span>
            </div>

            <div className="cream-glass-hud rounded-2xl p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#14211D]/65 block">
                Transit Gateway
              </span>
              <p className="font-mono-tech text-lg font-bold text-[#14211D] mt-1">IXB / NJP</p>
              <span className="font-mono-tech text-[10px] text-[#14211D]/70">Pickup &amp; Drop Included</span>
            </div>
          </div>

          {/* Interactive Expedition Elevation Profile Scrubber */}
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-[#0D7A6F]/35">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[#D96B27]">
                EXPEDITION ELEVATION PROFILE · CLICK ANY DAY NODE TO INSPECT ALTITUDE &amp; STAGE
              </span>
              <span className="font-mono-tech text-xs text-[#FBF9F4]/90">
                Active Stage: Day {elevationNodes[activeDayIdx]?.day} — {elevationNodes[activeDayIdx]?.title} (Est.{' '}
                {elevationNodes[activeDayIdx]?.ft.toLocaleString()} ft)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {elevationNodes.map((node, i) => (
                <button
                  key={`${node.day}-${i}`}
                  type="button"
                  onClick={() => setActiveDayIdx(i)}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer min-h-[44px] ${
                    activeDayIdx === i
                      ? 'bg-[#D96B27] text-[#FBF9F4] border-[#D96B27]'
                      : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/85 border-[#FBF9F4]/15 hover:bg-[#0D7A6F]/30'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono-tech text-[10px]">
                    <span>DAY 0{node.day}</span>
                    <span>{node.ft.toLocaleString()} ft</span>
                  </div>
                  <p className="text-xs font-medium truncate mt-1">{node.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Booking Form */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left 8 Columns: Highlights, Day-by-Day Itinerary, Inclusions/Exclusions */}
        <div className="lg:col-span-8 space-y-10">
          {pkg.audit_note && (
            <div className="p-4 rounded-2xl bg-[#E6F4EF] border border-[#00A99D]/35 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#087F5B] shrink-0 mt-0.5" />
              <div className="text-xs text-[#153D35] leading-relaxed font-medium">
                {pkg.audit_note}
              </div>
            </div>
          )}

          {/* Key Highlights */}
          <div className="bg-[#F3FAF7] rounded-[24px] p-6 sm:p-8 border border-[#00A99D]/25">
            <h2 className="font-serif-display text-2xl sm:text-3xl mb-4 text-[#153D35]">Circuit Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {pkg.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FFFDF7] border border-[#00A99D]/20"
                >
                  <Mountain className="w-4 h-4 text-[#00A99D] shrink-0" />
                  <span className="text-xs font-medium text-[#153D35]">{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Day-by-Day Verbatim Itinerary */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[#087F5B] font-bold block">
                  DAY-BY-DAY EXPEDITION SCHEDULE ({nightsCount} OVERNIGHT STAYS)
                </span>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#153D35]">Day-by-Day Expedition Itinerary</h2>
              </div>
              <span className="font-mono-tech text-xs text-[#087F5B] font-bold">
                {pkg.days.length} Days · {nightsCount} Nights
              </span>
            </div>

            <div className="space-y-4">
              {pkg.days.map((day, idx) => {
                const isSelected = idx === activeDayIdx;
                const dayBody = day.description || day.details || '';
                return (
                  <div
                    key={`${day.day}-${idx}`}
                    onClick={() => setActiveDayIdx(idx)}
                    className={`rounded-[24px] p-6 sm:p-7 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFFDF7] border-[#00A99D] shadow-lg'
                        : 'bg-[#F3FAF7]/80 border-[#00A99D]/20 hover:bg-[#FFFDF7]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-[#153D35] text-[#FFFDF7] font-mono-tech text-xs font-bold">
                          DAY {day.day}
                        </span>
                        <h3 className="font-serif-display text-xl sm:text-2xl text-[#153D35]">{day.title}</h3>
                      </div>
                      {day.stay ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EF] border border-[#00A99D]/30 text-[#087F5B] font-mono-tech text-[11px] font-bold">
                          <BedDouble className="w-3.5 h-3.5 text-[#00A99D]" />
                          Overnight Stay: {day.stay}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8E7] border border-[#F5B82E]/50 text-[#153D35] font-mono-tech text-[11px] font-semibold">
                          Onward Departure Day
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-[#153D35]/85 leading-relaxed mb-4">{dayBody}</p>

                    {day.bullets && day.bullets.length > 0 && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                        {day.bullets.map((b, bi) => (
                          <li key={bi} className="flex items-start gap-2 text-xs text-[#153D35]/85">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF704F] mt-1.5 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#00A99D]/15 text-xs text-[#153D35]/80">
                      {day.stops_text && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#00A99D]" />
                          <span>
                            <strong>Included Stops:</strong> {day.stops_text}
                          </span>
                        </div>
                      )}
                      {day.meals && (
                        <div className="flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-[#087F5B]" />
                          <span>
                            <strong>Meals:</strong> {day.meals}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inclusions & Exclusions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#F3FAF7] rounded-[24px] p-6 border border-[#00A99D]/25">
              <h2 className="font-serif-display text-2xl mb-4 flex items-center gap-2 text-[#087F5B]">
                <CheckCircle2 className="w-5 h-5" />
                What’s Included
              </h2>
              {pkg.inclusions.length > 0 ? (
                <ul className="space-y-2.5">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#153D35]/85">
                      <CheckCircle2 className="w-4 h-4 text-[#087F5B] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs sm:text-sm text-[#153D35]/80 leading-relaxed bg-[#FFFDF7] p-4 rounded-xl border border-[#00A99D]/20">
                  Not separately published in the source archive for this circuit — our Bagdogra operations desk confirms the complete written inclusion list (transfers, sightseeing, accommodation &amp; meal plan) prior to booking.
                </p>
              )}
            </div>

            <div className="bg-[#FFF8F6] rounded-[24px] p-6 border border-[#FF704F]/30">
              <h2 className="font-serif-display text-2xl mb-4 flex items-center gap-2 text-[#FF704F]">
                <XCircle className="w-5 h-5" />
                What’s Excluded
              </h2>
              {pkg.exclusions.length > 0 ? (
                <ul className="space-y-2.5">
                  {pkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#153D35]/85">
                      <XCircle className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs sm:text-sm text-[#14211D]/80 leading-relaxed bg-[#FBF9F4] p-4 rounded-xl border border-[#D96B27]/25">
                  Not separately published in the source archive for this circuit — personal expenses, monument/safari entry fees, and applicable taxes/permits are confirmed in writing by our Bagdogra desk prior to booking.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Tour Package Booking Form */}
        <div className="lg:col-span-4">
          <div id="booking-form-card" className="sticky top-28 bg-[#FBF9F4] rounded-[28px] p-6 sm:p-8 border-2 border-[#0D7A6F]/30 shadow-xl">
            <div className="pb-5 mb-5 border-b border-[#0D7A6F]/20">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#0D7A6F] font-bold block">
                DIRECT EXPEDITION RESERVATION
              </span>
              <h2 className="font-serif-display text-2xl text-[#14211D] mt-1">Book or Enquire</h2>
              <div className="flex items-baseline justify-between mt-1">
                <div>
                  <span className="font-mono-tech text-3xl font-bold text-[#14211D]">{pkg.price_current}</span>
                </div>
                <span className="font-mono-tech text-sm line-through text-[#14211D]/45">{pkg.price_original}</span>
              </div>
              <p className="font-mono-tech text-[11px] text-[#14211D]/70 mt-1">
                Quoted in INR · Verified base tariff for Group of 6 (Dedicated vehicle).
              </p>
            </div>

            {submittedBooking ? (
              <div className="space-y-4 py-4">
                <div className="p-4 rounded-2xl bg-[#F3EFE6] border border-[#0D7A6F] text-[#14211D]">
                  <div className="flex items-center gap-2 text-[#0D7A6F] font-mono-tech text-xs uppercase font-bold mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    Enquiry Prepared · Ref {submittedBooking.id}
                  </div>
                  <p className="text-xs text-[#14211D] leading-relaxed">
                    Your enquiry for <strong>{pkg.name}</strong> is ready. Send it to our Bagdogra operations desk on WhatsApp to confirm room availability, permits, and deposit.
                  </p>
                </div>

                <a
                  href={submittedBooking.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-himalayan-teal w-full min-h-[44px] py-3.5 px-5 text-xs uppercase tracking-wider"
                >
                  <MessageSquare className="w-4 h-4" />
                  Send Enquiry via WhatsApp ({COMPANY_INFO.phone_display})
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedBooking(null)}
                  className="w-full py-2.5 text-xs font-mono-tech text-[#153D35]/70 hover:text-[#153D35] cursor-pointer"
                >
                  Modify Details
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {/* Party / Group-Size Selector */}
                  <div className="space-y-1.5 pb-2 border-b border-[#00A99D]/15">
                    <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80">
                      Select Party / Group Size:
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setAdults(2)}
                        className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          adults === 2
                            ? 'bg-[#D96B27] text-[#FBF9F4] border-[#D96B27] shadow'
                            : 'bg-[#FBF9F4] text-[#14211D] border-[#14211D]/20 hover:border-[#D96B27]'
                        }`}
                      >
                        <span>2 Guests</span>
                        <span className="text-[9px] opacity-85">Couple / Duo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdults(4)}
                        className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          adults === 4
                            ? 'bg-[#D96B27] text-[#FBF9F4] border-[#D96B27] shadow'
                            : 'bg-[#FBF9F4] text-[#14211D] border-[#14211D]/20 hover:border-[#D96B27]'
                        }`}
                      >
                        <span>4 Guests</span>
                        <span className="text-[9px] opacity-85">Small Family</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdults(6)}
                        className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          adults >= 6
                            ? 'bg-[#D96B27] text-[#FBF9F4] border-[#D96B27] shadow'
                            : 'bg-[#FBF9F4] text-[#14211D] border-[#14211D]/20 hover:border-[#D96B27]'
                        }`}
                      >
                        <span>6+ Guests</span>
                        <span className="text-[9px] opacity-85">Base Rate</span>
                      </button>
                    </div>
                    {adults < 6 ? (
                      <p className="text-[10px] text-[#0D7A6F] font-mono-tech mt-1 bg-[#E8E2D5]/50 p-2 rounded-lg leading-relaxed">
                        ℹ️ Published rate is based on 6 passengers. For {adults} guests in a private vehicle, our Bagdogra desk will confirm exact dedicated cab tariffs.
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#0D7A6F] font-mono-tech mt-1 bg-[#E8E2D5]/50 p-2 rounded-lg leading-relaxed">
                        ✓ Verified base tariff: {pkg.price_current} per person on 6-pax vehicle sharing basis.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="pkg-form-fullname" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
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
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pkg-form-email" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="pkg-form-email"
                        aria-label="Email Address"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pkg-form-phone" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="pkg-form-phone"
                        aria-label="Phone Number"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pkg-form-date" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Travel Date
                    </label>
                    <input
                      type="date"
                      id="pkg-form-date"
                      aria-label="Travel Date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pkg-form-adults" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Adults (18+)
                      </label>
                      <select
                        id="pkg-form-adults"
                        aria-label="Adults count"
                        value={adults}
                        onChange={(e) => setAdults(Number(e.target.value))}
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Adult' : 'Adults'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pkg-form-children" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Children (2–12)
                      </label>
                      <select
                        id="pkg-form-children"
                        aria-label="Children count"
                        value={children}
                        onChange={(e) => setChildren(Number(e.target.value))}
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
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
                    <label htmlFor="pkg-form-requests" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Special Requests / Dietary Requirements
                    </label>
                    <textarea
                      rows={3}
                      id="pkg-form-requests"
                      aria-label="Special Requests or Dietary Requirements"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Pickup flight/train number, Jain/veg meals, Nathula permit request..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#E6F4EF] border border-[#00A99D]/30 flex items-center justify-between">
                    <span className="font-mono-tech text-xs text-[#153D35]">
                      Est. Base ({adults} Adults × {pkg.price_current})
                    </span>
                    <span className="font-mono-tech text-base font-bold text-[#087F5B]">{formatINR(estimatedTotal)}</span>
                  </div>

                  {bookingError && (
                    <div role="alert" className="p-3 rounded-xl bg-[#FFF3EE] border border-[#FF704F] text-xs font-medium text-[#153D35]">
                      {bookingError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-himalayan-teal w-full py-4 px-6 font-mono-tech text-xs uppercase tracking-widest cursor-pointer"
                  >
                    <span>Prepare Booking Enquiry ({pkg.price_current})</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Package Cross-Linking Section */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-16">
        <div className="p-8 rounded-3xl bg-[#F3EFE6] border-2 border-[#0D7A6F]/30 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0D7A6F] font-bold block mb-1">
                COMPLEMENTARY HIMALAYAN SERVICES
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#14211D]">
                Customise Your Stays &amp; Airport Transfers
              </h2>
              <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 max-w-2xl leading-relaxed font-light">
                Extend this {pkg.duration} circuit with partner hotels in Sikkim and Darjeeling, private chauffeured cabs from Bagdogra (IXB) or NJP, or our custom budget planner.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/destinations"
                className="btn-himalayan-teal px-5 py-3 text-xs uppercase tracking-wider min-h-[44px] flex items-center"
              >
                <span>Destinations Guide</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/hotels"
                className="min-h-[44px] px-5 py-3 rounded-full bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/40 font-semibold text-xs uppercase tracking-wider hover:bg-[#0D7A6F] hover:text-[#FBF9F4] transition-all flex items-center gap-1.5"
              >
                <span>Partner Hotels</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/taxi"
                className="btn-himalayan-coral px-5 py-3 text-xs uppercase tracking-wider min-h-[44px] flex items-center"
              >
                <span>Mountain Fleet</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/planner"
                className="min-h-[44px] px-5 py-3 rounded-full bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/40 font-semibold text-xs uppercase tracking-wider hover:bg-[#0D7A6F] hover:text-[#FBF9F4] transition-all flex items-center gap-1.5"
              >
                <span>Trip Planner</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] px-5 py-3 rounded-full bg-[#14211D] text-[#FBF9F4] font-semibold text-xs uppercase tracking-wider hover:bg-[#0D7A6F] transition-all flex items-center gap-1.5"
              >
                <span>Bagdogra Desk</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Safe-Area Aware Sticky Booking Bar on Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F2922]/95 backdrop-blur-md border-t border-[#FBF9F4]/15 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-2xl">
        <div>
          <span className="font-mono-tech text-[10px] text-[#D96B27] uppercase tracking-wider block">From (6-Pax)</span>
          <span className="font-mono-tech text-base font-bold text-[#FBF9F4]">{pkg.price_current}</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={buildWhatsAppUrl(`Hello MyTravelExpert! I am interested in ${pkg.name} (${pkg.price_current}). Please send me custom pricing and availability for ${adults} guests.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#25D366] text-white font-mono-tech text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('booking-form-card');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else {
                openQuickEnquiry({
                  type: 'package',
                  title: pkg.name,
                  subtitle: `${pkg.destination} · ${pkg.duration}`,
                  priceLabel: pkg.price_current
                });
              }
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-xs font-bold uppercase tracking-wider shadow cursor-pointer"
          >
            <span>Book Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
