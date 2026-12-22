import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MessageCircle, Compass } from 'lucide-react';
import { DestinationItem, buildWhatsAppUrl } from '../../data/businessData';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

interface DestinationHeroCinematicProps {
  dest: DestinationItem;
  audioOn?: boolean;
  onToggleAudio?: () => void;
}

export const DestinationHeroCinematic: React.FC<DestinationHeroCinematicProps> = ({ dest }) => {
  const shortName = dest.name.split(' - ')[0].split(' – ')[0];
  const isNortheast = ['Assam', 'Meghalaya', 'Arunachal Pradesh'].includes(dest.state_region);
  const badgeText =
    dest.state_region === 'Meghalaya'
      ? 'Meghalaya · The Abode of Clouds'
      : dest.country === 'Bhutan'
        ? 'Royal Kingdom of Bhutan'
        : `${dest.state_region} · ${dest.country}`;

  return (
    <section
      data-header-theme="dark"
      className="relative min-h-[68vh] w-full bg-[#080C0E] text-[#F4F0E8] flex flex-col justify-between pt-28 sm:pt-32 pb-12 overflow-hidden"
    >
      {/* Crisp Full-Bleed Destination Photo */}
      <div className="absolute inset-0 z-0">
        <img
          src={dest.image}
          alt={dest.name}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/55 to-[#080C0E]/80"
        />
      </div>

      {/* Top Breadcrumbs + Back Link */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 w-full relative z-10 flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs variant="dark" />
        <Link
          to="/destinations"
          className="min-h-[38px] px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#E9D7B7]" />
          <span>All 15 Destinations</span>
        </Link>
      </div>

      {/* Clear Centered-Left Destination Hero */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 w-full relative z-10 my-auto py-8 sm:py-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-[#E9D7B7]/35 text-xs font-medium uppercase tracking-wider text-[#E9D7B7]">
            <Compass className="w-3.5 h-3.5" />
            <span>MyTravelExpert · {badgeText}</span>
          </div>

          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.08] tracking-tight">
            Discover {dest.name}
          </h1>

          <p className="text-base sm:text-lg text-[#F4F0E8]/90 max-w-2xl leading-relaxed">
            {dest.overview}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#attractions"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-md"
            >
              <span>Places to Visit</span>
            </a>

            <a
              href={buildWhatsAppUrl(`Hello MyTravelExpert! I would like to plan a trip to ${shortName} (${dest.state_region}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>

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
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Request Custom Quote
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Key Travel Facts */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 w-full relative z-10 pt-5 border-t border-white/15">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs sm:text-sm text-[#F4F0E8]/85">
          {dest.best_time && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#E9D7B7]" />
              <span><strong>Best Season:</strong> {dest.best_time}</span>
            </span>
          )}
          <span>
            <strong>Main Hub:</strong> {dest.city}, {dest.state_region}
          </span>
          <span>
            <strong>Nearest Gateway:</strong>{' '}
            {isNortheast ? 'Guwahati Airport & Railway Station (GAU)' : 'Bagdogra Airport (IXB) & NJP Station'}
          </span>
        </div>
      </div>
    </section>
  );
};
