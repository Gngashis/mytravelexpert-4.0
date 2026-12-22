import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Calendar, CheckCircle2, MessageCircle } from 'lucide-react';
import { TourPackage, buildWhatsAppUrl } from '../../data/businessData';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

interface PackageHeroCinematicProps {
  pkg: TourPackage;
  nightsCount: number;
  saved: boolean;
  onToggleSave: () => void;
  altitudeSpan?: string;
}

export const PackageHeroCinematic: React.FC<PackageHeroCinematicProps> = ({
  pkg,
  nightsCount,
  saved,
  onToggleSave
}) => {
  const heroImgMeta = getImageMeta(pkg.image);

  return (
    <section
      data-header-theme="dark"
      className="relative min-h-[62vh] pt-28 sm:pt-32 pb-12 px-4 sm:px-6 flex flex-col justify-between overflow-hidden bg-[#080C0E] text-[#F4F0E8]"
    >
      <div className="absolute inset-0 z-0">
        <img
          src={pkg.image}
          alt={`${pkg.name} — ${heroImgMeta.imageAlt}`}
          width={heroImgMeta.imageWidth}
          height={heroImgMeta.imageHeight}
          fetchPriority="high"
          className="w-full h-full object-cover opacity-65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/55 to-[#080C0E]/80"
        />
      </div>

      <div className="max-w-[1320px] mx-auto w-full relative z-10 flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs variant="dark" />
        <div className="flex items-center gap-2">
          <Link
            to="/packages"
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#E9D7B7]" />
            <span>All Tour Packages</span>
          </Link>
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={saved ? 'Remove from saved list' : 'Save package'}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              saved
                ? 'bg-[#C85A32] border-[#C85A32] text-white'
                : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto w-full relative z-10 my-auto py-8">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-[#C85A32] text-white text-xs font-semibold">
              {nightsCount} Nights / {pkg.days.length} Days
            </span>
            <span className="px-3.5 py-1 rounded-full bg-white/15 text-[#E9D7B7] text-xs font-medium">
              {pkg.destination} · {pkg.difficulty}
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.08] tracking-tight">
            {pkg.name}
          </h1>

          <p className="text-base sm:text-lg text-[#F4F0E8]/90 max-w-2xl leading-relaxed">
            {pkg.overview}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#booking-form-card"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Request Quote</span>
            </a>

            <a
              href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like a quote for ${pkg.name} (${pkg.duration}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>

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
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Quick Enquiry
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto w-full relative z-10 pt-5 border-t border-white/15 flex flex-wrap gap-x-8 gap-y-2 text-xs sm:text-sm text-[#F4F0E8]/85">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#E9D7B7]" />
          <span><strong>Duration:</strong> {pkg.duration}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#E9D7B7]" />
          <span><strong>Meals:</strong> Breakfast &amp; Dinner (MAP)</span>
        </span>
        <span><strong>Transport:</strong> Private Chauffeur Vehicle (IXB / NJP)</span>
      </div>
    </section>
  );
};
