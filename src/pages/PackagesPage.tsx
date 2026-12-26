import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Info,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Utensils,
  BedDouble,
  XCircle
} from 'lucide-react';
import {
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl
} from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { PackageHeroCinematic } from '../components/package/PackageHeroCinematic';
import { ResponsiveImage } from '../components/common/ResponsiveImage';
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

  const durationOptions = ['All', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D', '7N/8D'];
  const regionOptions = ['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars', 'Zuluk', 'Assam', 'Meghalaya', 'Arunachal'];

  const query = searchParams.get('q') ?? '';
  const [queryInput, setQueryInput] = useState(query);
  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  const selectedDuration = canonicalOption(durationOptions, searchParams.get('duration'));
  const selectedRegion = canonicalOption(regionOptions, searchParams.get('region'));
  const sortBy = canonicalOption(SORT_OPTIONS, searchParams.get('sort'), 'featured') as SortValue;

  const activeFilterCount =
    [query.trim(), selectedDuration, selectedRegion].filter((v) => v && v !== 'All').length +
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
    if (sel === '2n/3d') return dur === '3days' || name.includes('2n-3d') || name.includes('2n/3d');
    if (sel === '3n/4d') return dur === '4days' || name.includes('3n-4d') || name.includes('3n/4d');
    if (sel === '4n/5d') return dur === '5days' || name.includes('4n-5d') || name.includes('4n/5d');
    if (sel === '5n/6d') {
      return (
        (dur === '6days' && !name.includes('6n-7d') && !name.includes('6n/7d')) ||
        name.includes('5n-6d') ||
        name.includes('5n/6d') ||
        pkg.slug === 'bhutan-phuentsholing-thimphu-paro-5n-6d'
      );
    }
    if (sel === '6n/7d') {
      return dur === '7days' || name.includes('6n-7d') || name.includes('6n/7d') || pkg.days.length === 7;
    }
    if (sel === '7n/8d') {
      return dur === '8days' || name.includes('7n-8d') || name.includes('7n/8d') || pkg.days.length === 8;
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
    if (reg === 'assam') return dest.includes('assam') || name.includes('assam') || name.includes('guwahati') || name.includes('kaziranga');
    if (reg === 'meghalaya') return dest.includes('meghalaya') || name.includes('meghalaya') || name.includes('cherrapunji') || name.includes('dawki') || name.includes('root bridges');
    if (reg === 'arunachal') return dest.includes('arunachal') || name.includes('arunachal') || name.includes('tawang') || name.includes('ziro') || name.includes('anini');
    return dest.includes(reg) || name.includes(reg) || ov.includes(reg);
  };

  const filtered = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      const matchesRegionVal = matchRegion(pkg, selectedRegion);
      const matchesDur = matchDuration(pkg, selectedDuration);
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.destination.toLowerCase().includes(q) ||
        pkg.overview.toLowerCase().includes(q) ||
        pkg.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesRegionVal && matchesDur && matchesQ;
    }).sort((a, b) => {
      if (sortBy === 'duration-asc') return a.days.length - b.days.length;
      if (sortBy === 'duration-desc') return b.days.length - a.days.length;
      return String(a.source_id).localeCompare(String(b.source_id));
    });
  }, [query, selectedDuration, selectedRegion, sortBy]);

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20 max-w-full overflow-x-clip">
      {/* Clean Page Banner */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              MyTravelExpert · Tour Packages
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
              Himalayan &amp; Bhutan Tour Packages
            </h1>
            <p className="text-sm sm:text-base text-[#FAF8F3]/80 leading-relaxed">
              Browse all {PACKAGES.length} curated itineraries with Bagdogra (IXB) / NJP pickups, partner stays, breakfast &amp; dinner, and private hill vehicles.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter packages by region">
            {regionOptions.map((reg) => (
              <button
                key={reg}
                type="button"
                aria-pressed={selectedRegion === reg}
                onClick={() => updateParams({ region: reg === 'All' ? null : reg })}
                className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  selectedRegion === reg
                    ? 'bg-[#C85A32] text-white'
                    : 'bg-white/10 text-[#FAF8F3] hover:bg-white/20'
                }`}
              >
                {reg === 'All' ? `All Regions (${PACKAGES.length})` : reg}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar & Cards */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div className="rounded-2xl bg-white border border-[#162620]/12 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#4E5A55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="mte-packages-search"
              name="q"
              type="search"
              aria-label="Search tour packages"
              value={queryInput}
              onChange={(e) => {
                setQueryInput(e.target.value);
                updateParams({ q: e.target.value }, { replace: true });
              }}
              placeholder="Search packages (e.g. Gangtok, Tiger Hill, Bhutan)..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {durationOptions.map((dur) => (
              <button
                key={dur}
                type="button"
                aria-pressed={selectedDuration === dur}
                onClick={() => updateParams({ duration: dur === 'All' ? null : dur })}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedDuration === dur
                    ? 'bg-[#162620] text-white'
                    : 'bg-[#FAF8F3] text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
                }`}
              >
                {dur}
              </button>
            ))}
          </div>

          <select
            id="mte-packages-sort"
            name="sort"
            aria-label="Sort tour packages"
            value={sortBy}
            onChange={(e) => updateParams({ sort: e.target.value === 'featured' ? null : e.target.value })}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-xs font-medium text-[#162620] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="duration-asc">Duration: Shortest First</option>
            <option value="duration-desc">Duration: Longest First</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#4E5A55]">
          <p>
            Showing <strong>{filtered.length}</strong> of {PACKAGES.length} tour packages
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-[#C85A32] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#162620]/12 p-12 text-center space-y-4">
            <h2 className="font-serif-display text-2xl text-[#162620]">No tour packages match your filters.</h2>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-6 py-2.5 rounded-full bg-[#162620] text-white text-sm font-semibold cursor-pointer"
            >
              Show All {PACKAGES.length} Packages
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => {
              const nightsCount = pkg.days.filter((d) => d.stay).length;
              const imgMeta = getImageMeta(pkg.image);
              return (
                <article
                  key={pkg.slug}
                  className="group rounded-2xl bg-white border border-[#162620]/12 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#B88B4A]/60 transition-all"
                >
                  <div>
                    <Link to={`/packages/${pkg.slug}`} className="block relative h-52 overflow-hidden bg-[#0E1318]">
                      <ResponsiveImage
                        src={pkg.image}
                        alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        loading="lazy"
                        decoding="async"
                        pictureClassName="block w-full h-full"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-black/20" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#162620]/90 text-white text-xs font-semibold whitespace-nowrap shrink-0">
                          {nightsCount} Nights / {pkg.days.length} Days
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/90 text-[#162620] text-xs font-medium truncate max-w-[145px] shrink-0">
                          {pkg.destination.split(' - ')[0].split(' – ')[0]}
                        </span>
                      </div>
                      <h2 className="absolute bottom-3 left-4 right-4 font-serif-display text-xl text-white leading-snug line-clamp-2">
                        {pkg.name}
                      </h2>
                    </Link>

                    <div className="p-5 space-y-3">
                      <p className="text-sm text-[#4E5A55] line-clamp-2 leading-relaxed">
                        {pkg.overview}
                      </p>
                      <ul className="space-y-1 text-xs text-[#162620]/85">
                        {pkg.highlights.slice(0, 3).map((hl, i) => (
                          <li key={i} className="flex items-center gap-2 truncate">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                            <span className="truncate">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-[#162620]/10 flex items-center justify-between gap-2">
                    <Link
                      to={`/packages/${pkg.slug}`}
                      className="text-sm font-semibold text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-1"
                    >
                      <span>View Itinerary</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        openQuickEnquiry({
                          type: 'package',
                          title: pkg.name,
                          packageSlug: pkg.slug,
                          subtitle: `${pkg.destination} · ${pkg.duration}`,
                          defaultDestination: pkg.destination,
                          defaultDuration: pkg.duration
                        })
                      }
                      className="px-4 py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Get Quote
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const PackageDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const normalizedSlug = decodeURIComponent(slug || '').toLowerCase().trim();
  const pkg = PACKAGES.find((p) => p.slug.toLowerCase() === normalizedSlug);

  const [openDay, setOpenDay] = useState<number | null>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<{ id: string; whatsappUrl: string } | null>(null);
  const [, setTick] = useState(0);

  if (!pkg) {
    return <NotFoundPage />;
  }

  const saved = isPlaceSaved(`pkg-${pkg.slug}`);
  const nightsCount = pkg.days.filter((d) => d.stay).length;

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
          setSubmittedBooking({ id: res.leadId, whatsappUrl: res.whatsappUrl });
        } else {
          setBookingError(res.error || 'Server registration could not be confirmed. Please retry or contact us via WhatsApp.');
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setBookingError('Network error connecting to booking server. Please retry or WhatsApp our desk directly.');
      });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20 max-w-full overflow-x-clip">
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
            priceLabel: 'Custom Desk Quote',
            slugOrLink: `/packages/${pkg.slug}`,
            image: pkg.image
          });
          setTick((t) => t + 1);
        }}
      />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 8 Columns: Overview, Highlights, Day-by-Day Itinerary, Inclusions */}
        <div className="lg:col-span-8 space-y-10">
          {pkg.audit_note && (
            <div className="p-4 rounded-2xl bg-[#F4F0E8] border border-[#B88B4A]/45 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#C85A32] shrink-0 mt-0.5" />
              <p className="text-sm text-[#162620] leading-relaxed">{pkg.audit_note}</p>
            </div>
          )}

          {/* Overview */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
              Tour Overview
            </p>
            <h2 className="font-serif-display text-3xl text-[#162620]">
              About This Itinerary
            </h2>
            <p className="text-base text-[#4E5A55] leading-relaxed">
              {pkg.overview}
            </p>
          </div>

          {/* Highlights */}
          <div className="rounded-2xl bg-white border border-[#162620]/12 p-6 space-y-4">
            <h3 className="font-serif-display text-2xl text-[#162620]">Trip Highlights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pkg.highlights.map((h, i) => (
                <div key={`${h}-${i}`} className="flex items-start gap-2.5 text-sm text-[#162620]">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Day-by-Day Itinerary */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-3xl text-[#162620]">
                Day-by-Day Itinerary ({pkg.days.length} Days)
              </h2>
              <button
                type="button"
                onClick={() => setOpenDay(openDay === null ? 1 : null)}
                className="text-xs font-semibold text-[#C85A32] hover:underline cursor-pointer"
              >
                {openDay === null ? 'Expand Day 1' : 'Collapse'}
              </button>
            </div>

            <div className="space-y-3">
              {pkg.days.map((day) => {
                const isExpanded = openDay === day.day;
                return (
                  <div
                    key={day.day}
                    id={`day-stage-${day.day}`}
                    className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setOpenDay(isExpanded ? null : day.day)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#162620] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          Day {day.day}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif-display text-xl text-[#162620] leading-snug">
                            {day.title}
                          </h3>
                          {day.stay && (
                            <p className="text-xs text-[#4E5A55] flex items-center gap-1.5 mt-0.5">
                              <BedDouble className="w-3.5 h-3.5 text-[#B88B4A]" />
                              <span>Stay: {day.stay}</span>
                            </p>
                          )}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#4E5A55] shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={
                        isExpanded
                          ? 'px-5 pb-5 pt-3 border-t border-[#162620]/10 space-y-3 text-sm text-[#4E5A55] leading-relaxed'
                          : 'hidden'
                      }
                      aria-hidden={!isExpanded}
                    >
                        <p>{day.description || day.details}</p>
                        {day.bullets && day.bullets.length > 0 && (
                          <ul className="space-y-1.5 list-disc pl-5 text-[#162620]/85">
                            {day.bullets.map((b, bi) => (
                              <li key={bi}>{b}</li>
                            ))}
                          </ul>
                        )}
                        <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#162620]">
                          {day.meals && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F0E8]">
                              <Utensils className="w-3.5 h-3.5 text-[#C85A32]" />
                              <span>Meals: {day.meals}</span>
                            </span>
                          )}
                          {day.stay && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F0E8]">
                              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
                              <span>Overnight: {day.stay}</span>
                            </span>
                          )}
                        </div>
                      </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inclusions & Exclusions */}
          <div id="section-inclusions" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-[#162620]/12 p-6 space-y-3">
              <h3 className="font-serif-display text-2xl text-[#162620] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                <span>Inclusions</span>
              </h3>
              {pkg.inclusions.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#4E5A55]">
                  {pkg.inclusions.map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#4E5A55] leading-relaxed">
                  Our Bagdogra desk shares a full written list of transfers, hotel rooms, meals, and sightseeing inclusions with your quote.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[#C85A32]/25 p-6 space-y-3">
              <h3 className="font-serif-display text-2xl text-[#162620] flex items-center gap-2">
                <XCircle className="w-5 h-5 text-[#C85A32]" />
                <span>Exclusions</span>
              </h3>
              {pkg.exclusions.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#4E5A55]">
                  {pkg.exclusions.map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#4E5A55] leading-relaxed">
                  Personal expenses, monument/safari entry fees, and applicable border permit charges are clearly itemized before booking.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Simple Enquiry Form */}
        <div className="lg:col-span-4">
          <div id="booking-form-card" className="sticky top-28 rounded-3xl overflow-hidden border border-[#162620]/15 bg-white shadow-xl">
            <div className="bg-[#162620] text-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E9D7B7]">
                Bagdogra Operations Desk
              </p>
              <h2 className="font-serif-display text-3xl font-light mt-1">
                Request Package Quote
              </h2>
              <p className="text-xs text-white/80 mt-1">
                Private vehicle · Partner hotels · Customized for your dates
              </p>
            </div>

            <div className="p-6">
              {submittedBooking ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#B88B4A]/40">
                    <div className="flex items-center gap-2 text-[#15803D] text-xs font-bold uppercase mb-1">
                      <ShieldCheck className="w-4 h-4" />
                      Enquiry Received — Ref #{submittedBooking.id}
                    </div>
                    <p className="text-sm text-[#4E5A55]">
                      Your enquiry for <strong>{pkg.name}</strong> has been logged. Connect on WhatsApp for quick confirmation.
                    </p>
                  </div>
                  <a
                    href={submittedBooking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[46px] px-5 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedBooking(null)}
                    className="w-full py-2 text-xs text-[#4E5A55] hover:text-[#162620] cursor-pointer"
                  >
                    Edit Enquiry Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                      Guests
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { n: 2, label: '2 Guests' },
                        { n: 4, label: '4 Guests' },
                        { n: 6, label: '6+ Guests' }
                      ].map((opt) => (
                        <button
                          key={opt.n}
                          type="button"
                          onClick={() => setAdults(opt.n)}
                          className={`min-h-[40px] px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                            (opt.n === 6 ? adults >= 6 : adults === opt.n)
                              ? 'bg-[#162620] text-white border-[#162620]'
                              : 'bg-[#FAF8F3] text-[#162620] border-[#162620]/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pkg-form-fullname" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Full Name *
                    </label>
                    <input
                      id="pkg-form-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="pkg-form-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="pkg-form-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="pkg-form-email" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Email *
                    </label>
                    <input
                      id="pkg-form-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="pkg-form-date" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Preferred Dates &amp; Children (if any)
                    </label>
                    <input
                      id="pkg-form-date"
                      type="text"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      placeholder="e.g. October 2026"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="pkg-form-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Special Notes (Optional)
                    </label>
                    <textarea
                      id="pkg-form-notes"
                      rows={2}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Nathula Pass permit, extra beds, cab preference..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm"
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
                    className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Send Enquiry'}
                  </button>

                  <a
                    href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like to enquire about ${pkg.name}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp ({COMPANY_INFO.phone_display})</span>
                  </a>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
