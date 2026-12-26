import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck
} from 'lucide-react';
import {
  COMPANY_INFO,
  DESTINATIONS,
  HOTELS,
  MAGAZINE_ARTICLES,
  PACKAGES,
  TAXIS,
  buildWhatsAppUrl
} from '../data/businessData';
import {
  VERIFIED_GOOGLE_REVIEWS,
  GBP_MAPS_URL,
  GBP_RATING_VALUE,
  GBP_REVIEW_COUNT
} from '../data/verifiedReviews';
import { getImageMeta } from '../seo/routeMeta';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { CinemaApertureHero } from '../components/home/CinemaApertureHero';
import { ResponsiveImage } from '../components/common/ResponsiveImage';
import { ConciergeInvitationBand } from '../components/home/ConciergeInvitationBand';
import { submitEnquiry } from '../services/enquiryService';
import { useCms } from '../cms/CmsContext';
import { CustomSectionRenderer } from '../cms/CustomSectionRenderer';

const FEATURED_PACKAGE_SLUGS = [
  'sikkim-darj-via-pelling-5n-6d',
  'darjeeling-4n-5d',
  'gangtok-lachung-lachen',
  'bhutan-phuentsholing-thimphu-paro-5n-6d',
  'zuluk-namchi-darjeeling',
  'dooars-tour-package-3n-4d'
];

const HOME_FAQS = [
  {
    q: 'How do I book a tour package or mountain cab with MyTravelExpert?',
    a: 'Choose a destination or package, or message us directly on WhatsApp at +91 8001247778. You can also submit the quick enquiry form on this page. Our Bagdogra team confirms availability, stays, cab details, and a clear written quote before you confirm.'
  },
  {
    q: 'What permits are required for Sikkim, Nathula Pass, North Sikkim, or Bhutan?',
    a: 'Indian visitors visiting Nathula Pass, Tsomgo Lake, North Sikkim (Lachen/Lachung/Gurudongmar), or Zuluk need a Protected Area Permit (PAP) arranged with Voter ID, Passport, or Driving License (note: Aadhaar card is not accepted by military checkpoints for Sikkim PAP). Nathula Pass is closed on Mondays. For Bhutan, Indian nationals need a Passport or Voter ID and pay Nu/INR 1,200 per adult per night SDF. Our team handles permit coordination for you.'
  },
  {
    q: 'Where do your airport and railway station pickups start?',
    a: 'For Darjeeling, Sikkim, Zuluk, Dooars, and overland Bhutan tours, pickups start directly at Bagdogra Airport (IXB), New Jalpaiguri Railway Station (NJP), or Siliguri. For Assam and Meghalaya itineraries, transfers operate via Guwahati Airport (GAU) and Guwahati Junction.'
  },
  {
    q: 'What is your cancellation and refund policy?',
    a: 'Taxi bookings cancelled 24+ hours before pickup qualify for a 100% refund (<24 hours and no-shows are non-refundable). Tour packages carry a 90% refund if cancelled 15+ days prior and a 50% refund 7–14 days prior. Approved refunds are processed within 7–10 business days to the original payment method.'
  },
  {
    q: 'Can you customize the itinerary for families, senior citizens, or couples?',
    a: 'Yes. Every itinerary on our website can be adjusted for your travel dates, pace, preferred room category, and group size. Tell us your requirements in the enquiry form or on WhatsApp.'
  }
];

export const HomePage: React.FC = () => {
  const [destFilter, setDestFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Northeast'>('All');
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Simple homepage enquiry form state
  const [eqName, setEqName] = useState('');
  const [eqPhone, setEqPhone] = useState('');
  const [eqEmail, setEqEmail] = useState('');
  const [eqDest, setEqDest] = useState('Darjeeling & Sikkim');
  const [eqMessage, setEqMessage] = useState('');
  const [eqHp, setEqHp] = useState('');
  const [eqSubmitting, setEqSubmitting] = useState(false);
  const [eqError, setEqError] = useState('');
  const [eqSuccess, setEqSuccess] = useState<{ id: string; whatsappUrl: string } | null>(null);

  const filteredDestinations = DESTINATIONS.filter((d) => {
    if (destFilter === 'All') return true;
    if (destFilter === 'Sikkim') {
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
    }
    if (destFilter === 'Darjeeling') {
      return d.state_region === 'West Bengal';
    }
    if (destFilter === 'Bhutan') {
      return d.country === 'Bhutan' || d.state_region.includes('Bhutan') || d.slug.includes('thimphu');
    }
    if (destFilter === 'Northeast') {
      return ['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(d.state_region);
    }
    return true;
  });

  const visibleDestinations =
    destFilter === 'All' && !showAllDestinations
      ? filteredDestinations.slice(0, 6)
      : filteredDestinations;

  const featuredPackages = FEATURED_PACKAGE_SLUGS.map((slug) =>
    PACKAGES.find((p) => p.slug === slug)
  ).filter((p): p is (typeof PACKAGES)[number] => Boolean(p));

  const handleHomeEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = eqPhone.replace(/\D/g, '');
    if (!eqName.trim()) {
      setEqError('Please enter your name.');
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setEqError('Please enter a valid 10 to 15 digit mobile or WhatsApp number.');
      return;
    }
    if (eqEmail.trim() && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(eqEmail.trim())) {
      setEqError('Please enter a valid email address.');
      return;
    }

    setEqError('');
    setEqSubmitting(true);

    submitEnquiry({
      customerName: eqName.trim(),
      phone: eqPhone.trim(),
      email: eqEmail.trim() || undefined,
      enquiryType: 'custom',
      itemTitle: `Homepage Trip Enquiry — ${eqDest}`,
      destination: eqDest,
      specialRequests: eqMessage.trim() || 'Requested callback/quote via homepage enquiry form.',
      ...(eqHp ? { honeypot: eqHp } : {})
    } as Parameters<typeof submitEnquiry>[0])
      .then((res) => {
        setEqSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setEqSuccess({ id: res.leadId, whatsappUrl: res.whatsappUrl });
        } else {
          setEqError(res.error || 'Could not save enquiry right now. Please message us on WhatsApp directly.');
        }
      })
      .catch(() => {
        setEqSubmitting(false);
        setEqError('Network error sending enquiry. Please contact us on WhatsApp directly.');
      });
  };

  return (
    <div className="bg-[#FAF8F3] text-[#162620] max-w-full overflow-x-clip">
      {/* 1. CLEAN FIRST SCREEN HERO */}
      <CinemaApertureHero />

      {/* 2. EXPLORE DESTINATIONS */}
      <section id="destinations" className="scroll-mt-24 py-16 sm:py-20 bg-[#FAF8F3] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                Explore Regions
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-light text-[#162620] mt-2 leading-tight">
                Destinations Across the Himalayas &amp; North East
              </h2>
              <p className="text-sm sm:text-base text-[#4E5A55] mt-2 leading-relaxed">
                Pick a region below to read travel guides, key sights, best visiting seasons, and tour options.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter destinations by region">
              {[
                { id: 'All', label: `All (${DESTINATIONS.length})` },
                { id: 'Sikkim', label: 'Sikkim' },
                { id: 'Darjeeling', label: 'Darjeeling & Dooars' },
                { id: 'Bhutan', label: 'Bhutan' },
                { id: 'Northeast', label: 'Meghalaya & North East' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={destFilter === tab.id}
                  onClick={() => {
                    setDestFilter(tab.id as typeof destFilter);
                    setShowAllDestinations(false);
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    destFilter === tab.id
                      ? 'bg-[#162620] text-[#FAF8F3]'
                      : 'bg-white text-[#162620] border border-[#162620]/15 hover:border-[#B88B4A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDestinations.map((dest) => {
              const imgMeta = getImageMeta(dest.image);
              const shortName = dest.name.split(' - ')[0].split(' – ')[0];
              return (
                <article
                  key={dest.slug}
                  className="group rounded-2xl bg-white border border-[#162620]/12 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#B88B4A]/60 transition-all"
                >
                  <div>
                    <Link to={`/destinations/${dest.slug}`} className="block relative h-56 overflow-hidden bg-[#0E1318]">
                      <ResponsiveImage
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        loading="lazy"
                        decoding="async"
                        pictureClassName="block w-full h-full"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/80 via-transparent to-black/20" />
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
                        <h3 className="font-serif-display text-2xl font-normal leading-snug">
                          {shortName}
                        </h3>
                        {dest.best_time && (
                          <p className="text-xs text-[#E9D7B7] mt-0.5">Best Time: {dest.best_time}</p>
                        )}
                      </div>
                    </Link>

                    <div className="p-5 space-y-3">
                      <p className="text-sm text-[#4E5A55] line-clamp-2 leading-relaxed">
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
                      <span>View Destination Guide</span>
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

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {destFilter === 'All' && filteredDestinations.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllDestinations((s) => !s)}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-white border border-[#162620]/20 hover:border-[#B88B4A] text-sm font-semibold text-[#162620] cursor-pointer"
              >
                {showAllDestinations ? 'Show Featured 6' : `Show All ${filteredDestinations.length} Destinations`}
              </button>
            )}
            <Link
              to="/destinations"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Browse Full Destinations Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. POPULAR TOUR PACKAGES */}
      <section id="packages" className="scroll-mt-24 py-16 sm:py-20 bg-[#F4F0E8] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                Tour Packages
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-light text-[#162620] mt-2 leading-tight">
                Handpicked Itineraries Across Sikkim, Darjeeling &amp; Bhutan
              </h2>
              <p className="text-sm sm:text-base text-[#4E5A55] mt-2 leading-relaxed">
                Complete day-by-day tour plans with private vehicle transfers, hotel stays, and permit support.
              </p>
            </div>
            <Link
              to="/packages"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors self-start md:self-auto"
            >
              <span>View All {PACKAGES.length} Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPackages.map((pkg) => {
              const imgMeta = getImageMeta(pkg.image);
              const nightsCount = pkg.days.filter((d) => d.stay).length;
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
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
                      <h3 className="absolute bottom-3 left-4 right-4 font-serif-display text-xl sm:text-2xl text-white leading-snug line-clamp-2">
                        {pkg.name}
                      </h3>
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
                      className="text-sm font-semibold text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-1 transition-colors"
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
        </div>
      </section>

      {/* 3B. RESTORED ORIGINAL ARIA AI CONCIERGE INVITATION BAND */}
      <ConciergeInvitationBand />

      {/* 4. HOTELS & PRIVATE MOUNTAIN CABS */}
      <section className="py-16 sm:py-20 bg-[#FAF8F3] border-b border-[#162620]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
              Stays &amp; Transport
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mt-2">
              Comfortable Stays &amp; Private Hill Cabs
            </h2>
            <p className="text-sm sm:text-base text-[#4E5A55] mt-2">
              Book complete tour packages or arrange partner hotels and reliable mountain vehicles separately.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Partner Hotels Summary Card */}
            <div className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="relative h-56 bg-[#0E1318]">
                  <ResponsiveImage
                    src="/images/himalayas/pelling.jpg"
                    alt="Partner mountain hotels in Sikkim and Darjeeling"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    loading="lazy"
                    pictureClassName="block w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white text-[#162620] text-xs font-semibold inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>{HOTELS.length} Partner Hotels</span>
                  </span>
                  <h3 className="absolute bottom-4 left-5 right-5 font-serif-display text-2xl sm:text-3xl text-white">
                    Verified Partner Hotels in Sikkim &amp; Darjeeling
                  </h3>
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-sm text-[#4E5A55] leading-relaxed">
                    Direct room coordination in Gangtok, Darjeeling, Pelling, and Namchi with honest property details and Bagdogra desk support.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {HOTELS.slice(0, 4).map((h) => (
                      <Link
                        key={h.slug}
                        to={`/hotels/${h.slug}`}
                        className="px-3 py-1 rounded-full bg-[#F4F0E8] hover:bg-[#162620] hover:text-white text-xs font-medium text-[#162620] transition-colors"
                      >
                        {h.name} ({h.city})
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-[#FAF8F3] border-t border-[#162620]/10 flex items-center justify-between">
                <Link
                  to="/hotels"
                  className="text-sm font-semibold text-[#C85A32] hover:underline inline-flex items-center gap-1.5"
                >
                  <span>Browse All {HOTELS.length} Partner Stays</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'hotel',
                      title: 'Partner Hotel Availability Check',
                      defaultDestination: 'Sikkim & Darjeeling'
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Check Availability
                </button>
              </div>
            </div>

            {/* Mountain Taxis Summary Card */}
            <div className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="relative h-56 bg-[#0E1318]">
                  <ResponsiveImage
                    src="/images/himalayas/suv_fleet.jpg"
                    alt="Private mountain SUV and airport pickup fleet from Bagdogra and NJP"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    loading="lazy"
                    decoding="async"
                    pictureClassName="block w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white text-[#162620] text-xs font-semibold inline-flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>{TAXIS.length} Hill Vehicles</span>
                  </span>
                  <h3 className="absolute bottom-4 left-5 right-5 font-serif-display text-2xl sm:text-3xl text-white">
                    Private Cabs from Bagdogra (IXB), NJP &amp; Bhutan
                  </h3>
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-sm text-[#4E5A55] leading-relaxed">
                    Experienced hill drivers for Innova Crysta, Xylo, Scorpio, Dzire, and Tempo Travellers. Taxi cancellations 24+ hours prior get a 100% refund.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-[#162620]">
                    <span className="px-3 py-1 rounded-full bg-[#F4F0E8]">Bagdogra (IXB) → Gangtok</span>
                    <span className="px-3 py-1 rounded-full bg-[#F4F0E8]">IXB / NJP → Darjeeling</span>
                    <span className="px-3 py-1 rounded-full bg-[#F4F0E8]">Thimphu &amp; Paro Fleet</span>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-[#FAF8F3] border-t border-[#162620]/10 flex items-center justify-between">
                <Link
                  to="/taxi"
                  className="text-sm font-semibold text-[#C85A32] hover:underline inline-flex items-center gap-1.5"
                >
                  <span>Explore Cab Fleet &amp; Routes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'taxi',
                      title: 'Private Mountain Cab Enquiry',
                      defaultDestination: 'Bagdogra Airport (IXB) Transfer'
                    })
                  }
                  className="px-4 py-2 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Book a Cab
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US + SIMPLE TRIP ENQUIRY FORM */}
      <section id="enquiry" className="scroll-mt-24 py-16 sm:py-20 bg-[#162620] text-[#FAF8F3]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Why MyTravelExpert & Direct Desk Details */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
                Local Ground Operations
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl font-light text-white mt-2 leading-tight">
                Plan Directly With Our Bagdogra Travel Desk
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F3]/80 mt-3 leading-relaxed">
                No call-center handoffs or confusing checkout steps. Tell us where and when you want to travel, and we will prepare a clear written plan.
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: 'Local Team Near Bagdogra Airport (IXB)',
                  desc: 'Ground coordination for Darjeeling, Sikkim, Zuluk Silk Route, Dooars, and Bhutan pickups.'
                },
                {
                  title: 'Official Permit Assistance Included',
                  desc: 'Guided paperwork for Nathula Pass, Tsomgo Lake, North Sikkim PAP, Arunachal ILP, and Bhutan entry.'
                },
                {
                  title: 'Clear Refund & Cancellation Terms',
                  desc: '90% package refund 15+ days prior, 50% 7–14 days prior, and 100% cab refund 24+ hours before pickup.'
                }
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#E9D7B7] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="text-sm text-[#FAF8F3]/75 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/15 space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5 text-[#FAF8F3]/90">
                <MapPin className="w-4 h-4 text-[#E9D7B7] shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#FAF8F3]/90">
                <Phone className="w-4 h-4 text-[#E9D7B7] shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone_primary}`} className="font-semibold hover:text-[#E9D7B7]">
                  {COMPANY_INFO.phone_display}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-[#FAF8F3]/90">
                <Mail className="w-4 h-4 text-[#E9D7B7] shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#E9D7B7] break-all">
                  {COMPANY_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-[#FAF8F3]/80">
                <Clock className="w-4 h-4 text-[#E9D7B7] shrink-0" />
                <span>Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} · Sunday: {COMPANY_INFO.operating_hours.sunday}</span>
              </div>
            </div>
          </div>

          {/* Right: Clean, Straightforward Trip Enquiry Form */}
          <div className="lg:col-span-6 rounded-3xl bg-white text-[#162620] p-6 sm:p-8 shadow-xl">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15803D]/10 text-[#15803D] text-xs font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" /> Free Custom Quote · No Obligation
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                Get Your Trip Quote
              </h3>
              <p className="text-sm text-[#4E5A55] mt-1">
                Leave your details and we’ll respond via WhatsApp, call, or email.
              </p>
            </div>

            {eqSuccess ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-[#F4F0E8] border border-[#B88B4A]/40 space-y-2">
                  <p className="text-sm font-semibold text-[#162620]">
                    Enquiry Received (Ref #{eqSuccess.id})
                  </p>
                  <p className="text-sm text-[#4E5A55] leading-relaxed">
                    Thank you, <strong>{eqName}</strong>. Our Bagdogra team has logged your request and will reach out shortly.
                  </p>
                </div>
                <a
                  href={eqSuccess.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Immediately on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setEqSuccess(null)}
                  className="w-full py-2 text-xs font-medium text-[#4E5A55] hover:text-[#162620] cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleHomeEnquirySubmit} className="space-y-4">
                <input
                  type="text"
                  name="website"
                  value={eqHp}
                  onChange={(e) => setEqHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="home-eq-name" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      id="home-eq-name"
                      type="text"
                      required
                      value={eqName}
                      onChange={(e) => setEqName(e.target.value)}
                      placeholder="Full name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                  <div>
                    <label htmlFor="home-eq-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                      WhatsApp / Phone No. *
                    </label>
                    <input
                      id="home-eq-phone"
                      type="tel"
                      required
                      value={eqPhone}
                      onChange={(e) => setEqPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="home-eq-dest" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                      Destination / Trip Type
                    </label>
                    <select
                      id="home-eq-dest"
                      value={eqDest}
                      onChange={(e) => setEqDest(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    >
                      <option value="Darjeeling & Sikkim">Darjeeling &amp; Sikkim</option>
                      <option value="Sikkim (Gangtok, Lachung & Lachen)">North Sikkim &amp; Gangtok</option>
                      <option value="Meghalaya (Shillong & Cherrapunji)">Meghalaya (Shillong &amp; Sohra)</option>
                      <option value="Bhutan Overland Tour">Bhutan Cultural Tour</option>
                      <option value="Zuluk Old Silk Route">Zuluk Silk Route</option>
                      <option value="Dooars Wildlife Safari">Dooars Wildlife Safari</option>
                      <option value="Assam & Arunachal Pradesh">Assam / Arunachal Pradesh</option>
                      <option value="Private Cab / Airport Transfer">Private Cab / IXB Airport Pickup</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="home-eq-email" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      id="home-eq-email"
                      type="email"
                      value={eqEmail}
                      onChange={(e) => setEqEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="home-eq-msg" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1.5">
                    Travel Dates, Guests &amp; Notes
                  </label>
                  <textarea
                    id="home-eq-msg"
                    rows={3}
                    value={eqMessage}
                    onChange={(e) => setEqMessage(e.target.value)}
                    placeholder="e.g. 4 adults, travelling in November for 5 nights from Bagdogra Airport..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>

                {eqError && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    {eqError}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={eqSubmitting}
                    className="flex-1 min-h-[48px] px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {eqSubmitting ? 'Sending...' : 'Request Trip Quote'}
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello MyTravelExpert! I am ${eqName || 'a traveller'} planning a trip to ${eqDest}.${eqMessage ? ' ' + eqMessage : ''}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-5 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5b. VERIFIED GOOGLE REVIEWS */}
      <section className="py-16 sm:py-20 bg-[#F4F0E8] border-y border-[#162620]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                Reviews from Google
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620]">
                {GBP_RATING_VALUE}★ Rated Across {GBP_REVIEW_COUNT} Google Reviews
              </h2>
            </div>
            <a
              href={GBP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#C85A32] hover:underline whitespace-nowrap"
            >
              View Google Business Profile →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VERIFIED_GOOGLE_REVIEWS.map((r) => (
              <article
                key={`${r.author}-${r.relativeDate}`}
                className="rounded-2xl bg-white border border-[#162620]/12 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#B88B4A] font-semibold tracking-wide" aria-label={`${r.rating} out of 5 stars`}>
                      {'★'.repeat(r.rating)}
                    </span>
                    <span className="text-[#4E5A55] font-mono-tech">{r.relativeDate}</span>
                  </div>
                  <p className="text-sm text-[#162620] leading-relaxed">
                    &ldquo;{r.text}&rdquo;
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#162620]/8 text-xs">
                  <span className="font-semibold text-[#162620]">{r.author}</span>
                  <a
                    href={GBP_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C85A32] hover:underline"
                  >
                    Reviews from Google
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HELPFUL TRAVEL QUESTIONS (FAQ) + EXTRA TOOLS LINKS */}
      <section className="py-16 sm:py-20 bg-[#FAF8F3]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
              Helpful Information
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620]">
              Common Questions Before You Travel
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F4F0E8]/60 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#162620]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#4E5A55] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={
                      isOpen
                        ? 'px-5 pb-4 text-sm text-[#4E5A55] leading-relaxed border-t border-[#162620]/8 pt-3'
                        : 'hidden'
                    }
                    aria-hidden={!isOpen}
                  >
                    {item.a}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Travel Guides Strip (Internal SEO Linking to Existing /magazine Dispatches) */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                  Field Guides
                </p>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#162620]">
                  Practical Himalayan Travel Guides
                </h3>
              </div>
              <Link
                to="/magazine"
                className="text-sm font-semibold text-[#C85A32] hover:underline inline-flex items-center gap-1"
              >
                <span>All Guides</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MAGAZINE_ARTICLES.slice(0, 4).map((art) => (
                <Link
                  key={art.slug}
                  to={`/magazine/${art.slug}`}
                  className="group rounded-2xl bg-white border border-[#162620]/12 hover:border-[#B88B4A] overflow-hidden flex flex-col transition-colors"
                >
                  <div className="relative h-32 bg-[#0E1318] overflow-hidden">
                    <ResponsiveImage
                      src={art.image}
                      alt={art.title}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      loading="lazy"
                      decoding="async"
                      pictureClassName="block w-full h-full"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <h4 className="font-serif-display text-lg text-[#162620] leading-snug line-clamp-2 group-hover:text-[#C85A32] transition-colors">
                      {art.title}
                    </h4>
                    <span className="text-xs font-medium text-[#4E5A55] inline-flex items-center gap-1">
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Helpful Planning Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Link
              to="/planner"
              className="p-5 rounded-2xl bg-white border border-[#162620]/12 hover:border-[#B88B4A] transition-colors flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-serif-display text-xl text-[#162620]">Custom Trip Planner</h3>
                <p className="text-xs sm:text-sm text-[#4E5A55] mt-0.5">
                  Build your own day-by-day route and match packages to your travel style.
                </p>
              </div>
              <Compass className="w-5 h-5 text-[#C85A32] shrink-0" />
            </Link>
            <Link
              to="/magazine"
              className="p-5 rounded-2xl bg-white border border-[#162620]/12 hover:border-[#B88B4A] transition-colors flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-serif-display text-xl text-[#162620]">Travel Guides &amp; Season Tips</h3>
                <p className="text-xs sm:text-sm text-[#4E5A55] mt-0.5">
                  Read practical seasonal reports on Sikkim, Darjeeling, Zuluk, and Dooars.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-[#C85A32] shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      <HomeCustomSections />
    </div>
  );
};

const HomeCustomSections: React.FC = () => {
  const { config } = useCms();
  if (!config.homeSections.customSections.length) return null;
  return (
    <>
      {config.homeSections.customSections.map((sec) => (
        <CustomSectionRenderer key={sec.id} section={sec} />
      ))}
    </>
  );
};
