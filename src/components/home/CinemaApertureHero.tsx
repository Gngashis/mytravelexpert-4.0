import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO, DESTINATIONS, PACKAGES, HOTELS, TAXIS, buildWhatsAppUrl } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { HeroBookingBox } from './HeroBookingBox';
import { ResponsiveImage } from '../common/ResponsiveImage';

interface CinemaApertureHeroProps {
  onOpenConcierge?: () => void;
}

export const CinemaApertureHero: React.FC<CinemaApertureHeroProps> = () => {
  const heroSrc = '/images/himalayas/kanchenjunga_sunrise.jpg';
  const heroMeta = getImageMeta(heroSrc);

  const handleScrollToDestinations = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById('destinations');
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero-stage"
      data-header-theme="dark"
      aria-label="Explore Darjeeling, Sikkim, Bhutan and North East India"
      className="relative min-h-[84svh] w-full bg-[#070A09] text-[#F8F7F4] overflow-hidden flex flex-col justify-between pt-28 sm:pt-32 pb-16 sm:pb-20"
    >
      {/* Strong Destination Photography Background */}
      <div className="absolute inset-0 z-0">
        <ResponsiveImage
          src={heroSrc}
          alt={heroMeta.imageAlt || 'Sunrise over Mount Kanchenjunga in Darjeeling and Sikkim'}
          width={heroMeta.imageWidth}
          height={heroMeta.imageHeight}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          pictureClassName="block w-full h-full"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070A09]/75 via-[#070A09]/55 to-[#070A09]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070A09]/85 via-[#070A09]/45 to-transparent"
        />
      </div>

      {/* Main Two-Column Hero Content */}
      <div className="relative z-10 max-w-[1320px] mx-auto w-full px-4 sm:px-6 my-auto py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Headline & Primary Actions */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-[#E2B974]/40 text-xs font-medium uppercase tracking-wider text-[#E9D7B7]">
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span>MyTravelExpert · Bagdogra Local Travel Desk</span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.08] tracking-tight">
              Explore Darjeeling, Sikkim, Bhutan{' '}
              <span className="italic text-[#E9D7B7]">&amp; North East India</span>
            </h1>

            <p className="text-base sm:text-lg text-[#F8F7F4]/90 leading-relaxed max-w-xl">
              Private tour packages, verified partner hotels, comfortable hill cabs, and official travel permits—all planned clearly by our local team in Bagdogra.
            </p>

            {/* Obvious Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#destinations"
                onClick={handleScrollToDestinations}
                className="min-h-[48px] px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors shadow-lg"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to enquire about a trip.')}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enquire on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'custom',
                    title: 'Request a Custom Trip Quote',
                    subtitle: 'Get a custom itinerary from our Bagdogra operations team'
                  })
                }
                className="min-h-[48px] px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Quick Quote Form
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#F8F7F4]/80">
              <a
                href={`tel:${COMPANY_INFO.phone_primary}`}
                className="inline-flex items-center gap-2 hover:text-[#E9D7B7] transition-colors font-medium"
              >
                <Phone className="w-4 h-4 text-[#E9D7B7]" />
                <span>Call {COMPANY_INFO.phone_display}</span>
              </a>
              <Link to="/packages" className="hover:text-[#E9D7B7] underline underline-offset-4 transition-colors">
                Browse all {PACKAGES.length} Tour Packages
              </Link>
            </div>
          </div>

          {/* Right Column: Premium Trip Enquiry & Cab Booking Box */}
          <div className="lg:col-span-5 w-full max-w-[460px] lg:max-w-none mx-auto">
            <HeroBookingBox />
          </div>
        </div>
      </div>

      {/* Simple Verified Summary Strip at Bottom */}
      <div className="relative z-10 max-w-[1320px] mx-auto w-full px-4 sm:px-6 pt-6 border-t border-white/15">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8">
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-medium text-[#E9D7B7]">
              {DESTINATIONS.length} Destinations
            </div>
            <div className="text-xs sm:text-sm text-[#F8F7F4]/75">
              Darjeeling, Sikkim, Bhutan &amp; North East
            </div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-medium text-[#E9D7B7]">
              {PACKAGES.length} Tour Packages
            </div>
            <div className="text-xs sm:text-sm text-[#F8F7F4]/75">
              2N/3D to 6N/7D custom itineraries
            </div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-medium text-[#E9D7B7]">
              {HOTELS.length} Partner Hotels
            </div>
            <div className="text-xs sm:text-sm text-[#F8F7F4]/75">
              Gangtok, Darjeeling, Pelling &amp; Namchi
            </div>
          </div>
          <div>
            <div className="font-serif-display text-2xl sm:text-3xl font-medium text-[#E9D7B7]">
              {TAXIS.length} Hill Vehicles
            </div>
            <div className="text-xs sm:text-sm text-[#F8F7F4]/75">
              Bagdogra (IXB), NJP &amp; Bhutan cabs
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
