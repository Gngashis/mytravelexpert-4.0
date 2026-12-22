import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Search,
  Train
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl,
  slugify
} from '../data/businessData';
import { getImageMeta } from '../seo/routeMeta';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { PermitDossierCard } from '../components/common/PermitDossierCard';
import { DestinationHeroCinematic } from '../components/destination/DestinationHeroCinematic';
import { NotFoundPage } from './NotFoundPage';

type TerritoryFilter = 'All' | 'Sikkim' | 'West Bengal' | 'Bhutan' | 'Northeast';

export const DestinationsIndexPage: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<TerritoryFilter>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (regionFilter !== 'All') {
        if (regionFilter === 'Bhutan' && d.country !== 'Bhutan' && d.state_region !== 'Bhutan') return false;
        if (regionFilter === 'Northeast' && !['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(d.state_region)) return false;
        if (regionFilter === 'West Bengal' && d.state_region !== 'West Bengal') return false;
        if (regionFilter === 'Sikkim' && d.state_region !== 'Sikkim') return false;
      }
      if (q) {
        const hay = `${d.name} ${d.city} ${d.state_region} ${d.overview} ${d.attractions.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [regionFilter, query]);

  return (
    <div className="bg-[#FAF8F3] text-[#162620] min-h-screen pb-20">
      {/* Clean Page Banner */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              MyTravelExpert · Destinations Directory
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
              Explore {DESTINATIONS.length} Himalayan &amp; North East Destinations
            </h1>
            <p className="text-sm sm:text-base text-[#FAF8F3]/80 leading-relaxed">
              From Darjeeling and Sikkim to Bhutan, Dooars, Meghalaya, Assam, and Arunachal Pradesh—pick a destination for highlights, visiting seasons, permit guidance, and custom itineraries.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter destinations by territory">
            {[
              { id: 'All', label: `All (${DESTINATIONS.length})` },
              { id: 'Sikkim', label: 'Sikkim' },
              { id: 'West Bengal', label: 'Darjeeling & Dooars' },
              { id: 'Bhutan', label: 'Bhutan' },
              { id: 'Northeast', label: 'Meghalaya, Assam & Arunachal' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={regionFilter === tab.id}
                onClick={() => setRegionFilter(tab.id as TerritoryFilter)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  regionFilter === tab.id
                    ? 'bg-[#C85A32] text-white'
                    : 'bg-white/10 text-[#FAF8F3] hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search + Clean Uniform Grid */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-[#4E5A55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations, sights (e.g. Meghalaya, Tiger Hill, Dawki)..."
              aria-label="Search destinations"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
            />
          </div>
          <p className="text-sm text-[#4E5A55]">
            Showing <strong>{filtered.length}</strong> of {DESTINATIONS.length} destinations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest) => {
            const imgMeta = getImageMeta(dest.image);
            const shortName = dest.name.split(' - ')[0].split(' – ')[0];
            return (
              <article
                key={dest.slug}
                className="group rounded-2xl bg-white border border-[#162620]/12 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#B88B4A]/60 transition-all"
              >
                <div>
                  <Link to={`/destinations/${dest.slug}`} className="block relative h-56 overflow-hidden bg-[#0E1318]">
                    <img
                      src={dest.image}
                      alt={`${dest.name} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-black/20" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0E1318]/80 text-white text-xs font-medium">
                        {dest.state_region}
                      </span>
                      {dest.package_count > 0 && (
                        <span className="px-3 py-1 rounded-full bg-[#C85A32] text-white text-xs font-semibold">
                          {dest.package_count} {dest.package_count === 1 ? 'Package' : 'Packages'}
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h2 className="font-serif-display text-2xl font-normal leading-snug">
                        {shortName}
                      </h2>
                      {dest.best_time && (
                        <p className="text-xs text-[#E9D7B7] mt-0.5">Best Time: {dest.best_time}</p>
                      )}
                    </div>
                  </Link>

                  <div className="p-5 space-y-3">
                    <p className="text-sm text-[#4E5A55] line-clamp-3 leading-relaxed">
                      {dest.overview}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {dest.attractions.slice(0, 3).map((att) => (
                        <span
                          key={att}
                          className="px-2.5 py-1 rounded-lg bg-[#F4F0E8] text-xs text-[#162620]/85 truncate max-w-[200px]"
                        >
                          {att}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#162620]/10 flex items-center justify-between gap-3">
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="text-sm font-semibold text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Explore {shortName}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'destination',
                        title: dest.name,
                        subtitle: `${dest.city}, ${dest.state_region}`,
                        defaultDestination: dest.name
                      })
                    }
                    className="px-4 py-2 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Enquire
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const rawDecoded = decodeURIComponent(slug || '').trim();
  const normalizedSlug = slugify(rawDecoded);

  const dest =
    DESTINATIONS.find((d) => d.slug.toLowerCase() === normalizedSlug) ||
    DESTINATIONS.find((d) => d.slug.toLowerCase() === rawDecoded.toLowerCase());

  const isBhutan = Boolean(dest && (dest.country === 'Bhutan' || dest.state_region.includes('Bhutan')));

  // Accurate regional travel options ("How to Reach") — hook unconditionally above early return
  const travelInfo = useMemo(() => {
    if (!dest) {
      return { air: '', train: '', road: '' };
    }
    if (dest.state_region === 'Meghalaya') {
      return {
        air: 'Fly into Shillong Airport (Umroi, ~30 km) or Guwahati Airport (GAU, ~120 km / 3–3.5 hrs scenic highway drive to Shillong).',
        train: 'Guwahati Railway Station (GHY) is the main rail hub (~100 km / 3 hrs from Shillong via NH6 along Umiam Lake).',
        road: 'Well-connected mountain highways connect Guwahati → Umiam Lake → Shillong → Cherrapunji (Sohra) → Dawki & Mawlynnong.'
      };
    }
    if (dest.state_region === 'Assam') {
      return {
        air: 'Fly into Lokpriya Gopinath Bordoloi International Airport, Guwahati (GAU) or Jorhat Airport (JRH) for Kaziranga.',
        train: 'Guwahati Junction (GHY) offers direct rail connectivity from major Indian cities; Kaziranga is ~4.5 hours by road.',
        road: 'Four-lane NH27 and NH715 connect Guwahati Airport directly to Kaziranga, Nameri, and Assam’s tea districts.'
      };
    }
    if (dest.state_region === 'Arunachal Pradesh') {
      return {
        air: 'Arrive at Guwahati Airport (GAU) or Tezpur Airport (TEZ), then travel onward by private SUV across Bhalukpong and Bomdila.',
        train: 'Guwahati (GHY) and Rangapara North / Naharlagun are the closest major railway gateways into western & central Arunachal.',
        road: 'Overland mountain routes ascend from Tezpur / Guwahati via Bomdila and Sela Pass into Tawang, or via Itanagar to Ziro Valley.'
      };
    }
    if (isBhutan) {
      return {
        air: 'Fly direct into Paro International Airport (PBH), or fly into Bagdogra Airport (IXB, ~4 hrs drive to Phuentsholing land gate).',
        train: 'New Jalpaiguri (NJP) / Hasimara Junction near Jaigaon, followed by seamless Phuentsholing border clearance into Bhutan.',
        road: 'Overland private transfers from Bagdogra / NJP via Phuentsholing onto scenic mountain highways toward Thimphu, Dochula & Punakha.'
      };
    }
    return {
      air: 'Bagdogra International Airport (IXB) is the primary aviation gateway for Darjeeling, Gangtok, Pelling, Zuluk, and Dooars.',
      train: 'New Jalpaiguri Junction (NJP) and Siliguri Junction connect nationwide; private cabs greet you right outside the station.',
      road: `Smooth private hill transfers from Bagdogra / NJP along scenic valleys directly to ${dest.city} with experienced mountain drivers.`
    };
  }, [dest, isBhutan]);

  if (!dest) {
    return <NotFoundPage />;
  }

  const shortName = dest.name.split(' - ')[0].split(' – ')[0];
  const isNortheast = ['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(dest.state_region);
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

  const customIdeas = [
    {
      duration: '3 Nights / 4 Days',
      title: `Short ${shortName} Escape`,
      desc: `Ideal long-weekend itinerary covering top sights around ${dest.city} with private sightseeing cab and comfortable hotel stays.`
    },
    {
      duration: '4 Nights / 5 Days',
      title: `Classic ${shortName} Explorer`,
      desc: `Balanced trip pace covering ${dest.attractions.slice(0, 3).join(', ')} with relaxed transfers and local guidance.`
    },
    {
      duration: '5 Nights / 6 Days',
      title: `Complete ${shortName} Highlights`,
      desc: `Comprehensive circuit including ${dest.attractions.slice(0, 4).join(', ')} with flexible customization for family or couples.`
    }
  ];

  const territoryKey =
    isBhutan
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

  const handleEnquireDestination = (customSubject?: string) => {
    openQuickEnquiry({
      type: 'destination',
      title: customSubject || dest.name,
      subtitle: `${dest.city}, ${dest.state_region}`,
      defaultDestination: dest.name
    });
  };

  return (
    <div className="bg-[#FAF8F3] text-[#162620] min-h-screen pb-20 max-w-full overflow-x-clip">
      {/* 1. CLEAN WELCOMING HERO */}
      <DestinationHeroCinematic dest={dest} />

      {/* 2. WELCOME, WHY VISIT & QUICK FACTS */}
      <section className="py-14 sm:py-16 border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
              Welcome to {shortName}
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620]">
              Why Travellers Love {shortName}
            </h2>
            <p className="text-base text-[#4E5A55] leading-relaxed">
              {dest.overview}
            </p>
            <ul className="space-y-2.5 pt-2">
              {dest.why_visit.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#162620]">
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 Quick Fact Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#162620]/12 shadow-xs space-y-1">
              <Calendar className="w-5 h-5 text-[#C85A32]" />
              <div className="text-xs uppercase tracking-wider text-[#4E5A55] font-semibold pt-1">Best Time to Visit</div>
              <div className="font-serif-display text-xl text-[#162620]">{dest.best_time || 'Mar–Jun, Oct–Dec'}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#162620]/12 shadow-xs space-y-1">
              <MapPin className="w-5 h-5 text-[#C85A32]" />
              <div className="text-xs uppercase tracking-wider text-[#4E5A55] font-semibold pt-1">Main Hub &amp; Region</div>
              <div className="font-serif-display text-xl text-[#162620]">{dest.city}, {dest.state_region}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#162620]/12 shadow-xs space-y-1">
              <Plane className="w-5 h-5 text-[#C85A32]" />
              <div className="text-xs uppercase tracking-wider text-[#4E5A55] font-semibold pt-1">Nearest Airport</div>
              <div className="font-serif-display text-xl text-[#162620]">
                {isNortheast ? 'Guwahati (GAU)' : isBhutan ? 'Paro / Bagdogra' : 'Bagdogra (IXB)'}
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#162620]/12 shadow-xs space-y-1">
              <Compass className="w-5 h-5 text-[#C85A32]" />
              <div className="text-xs uppercase tracking-wider text-[#4E5A55] font-semibold pt-1">Top Attractions</div>
              <div className="font-serif-display text-xl text-[#162620]">{dest.attractions.length} Key Sights</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TOP PLACES TO VISIT */}
      <section id="attractions" className="scroll-mt-24 py-14 sm:py-16 bg-[#F4F0E8] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
              Top Highlights
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mt-1">
              Top Places to Visit in {shortName}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {dest.attractions.map((place, idx) => {
              const hotspot = dest.blueprint_hotspots.find((h) =>
                place.toLowerCase().includes(h.title.split(' ')[0].toLowerCase())
              );
              return (
                <div
                  key={place}
                  className="rounded-2xl bg-white border border-[#162620]/12 p-6 flex flex-col justify-between shadow-xs hover:border-[#B88B4A] transition-colors"
                >
                  <div className="space-y-2.5">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-[#F4F0E8] text-xs font-semibold text-[#C85A32]">
                      Stop {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-serif-display text-2xl text-[#162620] leading-snug">
                      {place}
                    </h3>
                    <p className="text-sm text-[#4E5A55] leading-relaxed">
                      {hotspot
                        ? hotspot.description
                        : `Popular highlight in ${shortName === dest.state_region ? shortName : `${shortName}, ${dest.state_region}`} included in custom MyTravelExpert sightseeing plans.`}
                    </p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-[#162620]/10">
                    <a
                      href={buildWhatsAppUrl(`Hello MyTravelExpert! Please include ${place} in my ${shortName} itinerary.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Ask about this place on WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TOUR PACKAGES OR CUSTOM ITINERARY IDEAS */}
      <section className="py-14 sm:py-16 bg-[#FAF8F3] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                Trip Plans
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mt-1">
                {directPackages.length > 0
                  ? `${shortName} Tour Packages`
                  : `Popular Custom Trips for ${shortName}`}
              </h2>
            </div>
            <Link
              to="/packages"
              className="text-sm font-semibold text-[#C85A32] hover:underline inline-flex items-center gap-1.5"
            >
              <span>Browse All {PACKAGES.length} Tour Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {directPackages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {directPackages.map((pkg) => {
                const pkgImg = getImageMeta(pkg.image);
                return (
                  <article
                    key={pkg.slug}
                    className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#B88B4A] transition-colors"
                  >
                    <div>
                      <div className="relative h-52 bg-[#0E1318]">
                        <img
                          src={pkg.image}
                          alt={`${pkg.name} — ${pkgImg.imageAlt}`}
                          width={pkgImg.imageWidth}
                          height={pkgImg.imageHeight}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#162620]/90 text-white text-xs font-semibold">
                          {pkg.duration}
                        </span>
                        <h3 className="absolute bottom-3 left-4 right-4 font-serif-display text-xl text-white leading-snug">
                          {pkg.name}
                        </h3>
                      </div>
                      <div className="p-5">
                        <p className="text-sm text-[#4E5A55] line-clamp-3 leading-relaxed">
                          {pkg.overview}
                        </p>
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
                        onClick={() => handleEnquireDestination(pkg.name)}
                        className="px-4 py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-xs font-semibold cursor-pointer"
                      >
                        Get Quote
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {customIdeas.map((idea) => (
                <div
                  key={idea.title}
                  className="rounded-2xl bg-white border border-[#162620]/12 p-6 flex flex-col justify-between shadow-xs space-y-5"
                >
                  <div className="space-y-2.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#162620] text-white text-xs font-semibold">
                      {idea.duration}
                    </span>
                    <h3 className="font-serif-display text-2xl text-[#162620]">
                      {idea.title}
                    </h3>
                    <p className="text-sm text-[#4E5A55] leading-relaxed">
                      {idea.desc}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#162620]/10">
                    <button
                      type="button"
                      onClick={() => handleEnquireDestination(`${idea.title} (${idea.duration})`)}
                      className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-xs font-semibold cursor-pointer"
                    >
                      Request Quote
                    </button>
                    <a
                      href={buildWhatsAppUrl(`Hello MyTravelExpert! Please share a custom itinerary for ${idea.title} (${idea.duration}).`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[42px] px-4 py-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. HOW TO REACH */}
      <section className="py-14 sm:py-16 bg-[#F4F0E8] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                Travel Connectivity
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mt-1">
                How to Reach {shortName}
              </h2>
            </div>
            <Link
              to="/taxi"
              className="text-sm font-semibold text-[#C85A32] hover:underline inline-flex items-center gap-1.5"
            >
              <span>Book Airport / Station Pickup Cab</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white border border-[#162620]/12 p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#F4F0E8] flex items-center justify-center text-[#C85A32]">
                <Plane className="w-5 h-5" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#162620]">By Air</h3>
              <p className="text-sm text-[#4E5A55] leading-relaxed">{travelInfo.air}</p>
            </div>
            <div className="rounded-2xl bg-white border border-[#162620]/12 p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#F4F0E8] flex items-center justify-center text-[#C85A32]">
                <Train className="w-5 h-5" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#162620]">By Train</h3>
              <p className="text-sm text-[#4E5A55] leading-relaxed">{travelInfo.train}</p>
            </div>
            <div className="rounded-2xl bg-white border border-[#162620]/12 p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#F4F0E8] flex items-center justify-center text-[#C85A32]">
                <Car className="w-5 h-5" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#162620]">By Road</h3>
              <p className="text-sm text-[#4E5A55] leading-relaxed">{travelInfo.road}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PERMITS & SIMPLE ENQUIRY */}
      <section className="py-14 sm:py-16 bg-[#FAF8F3]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <PermitDossierCard
              territory={territoryKey as any}
              destinationName={dest.name}
            />
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#162620] text-[#FAF8F3] p-6 sm:p-8 space-y-5 shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              Ready to Plan?
            </p>
            <h2 className="font-serif-display text-3xl text-white">
              Plan Your {shortName} Trip With Us
            </h2>
            <p className="text-sm text-[#FAF8F3]/80 leading-relaxed">
              Get a customized day-by-day plan with hotels, private cab, and permits confirmed by our Bagdogra operations desk.
            </p>

            <div className="space-y-3 pt-2">
              <a
                href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like a custom quote for ${dest.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enquire on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => handleEnquireDestination()}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Request Custom Quote Form
              </button>

              <a
                href={`tel:${COMPANY_INFO.phone_primary}`}
                className="w-full min-h-[44px] px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E9D7B7]" />
                <span>Call {COMPANY_INFO.phone_display}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
