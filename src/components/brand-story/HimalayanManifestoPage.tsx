import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Compass,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { COMPANY_INFO, VERIFIED_POLICIES, buildWhatsAppUrl } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';
import { ManifestoOpening } from './ManifestoOpening';
import { ScrollManifestoSequence } from './ScrollManifestoSequence';
import { RegionalAtlasNarrative } from './RegionalAtlasNarrative';
import { ManifestoClosing } from './ManifestoClosing';
import './manifesto.css';

/**
 * Wave 11 — Extraordinary Cinematic Himalayan Brand Story & Manifesto (/about).
 * Five-act documentary monograph strictly grounded in verified Bagdogra (IXB)
 * operational facts and published policies.
 */
export const HimalayanManifestoPage: React.FC = () => {
  return (
    <div className="hm-page min-h-screen">
      {/* ACT I: Dramatic Cinematic Opening with Interactive Light Studies */}
      <ManifestoOpening />

      {/* ACT II: Scroll-Driven Altitude Manifesto (4-Chapter Sticky Monograph) */}
      <ScrollManifestoSequence />

      {/* ACT III: Five Corridors We Know By Heart (Spatial Folio & Ascent Contours) */}
      <RegionalAtlasNarrative />

      {/* ACT IV: Ground Truth & Radical Transparency (Strictly Verified Operational Facts) */}
      <section
        aria-label="Bagdogra Ground Operations and Published Standards"
        className="bg-[#F4F0E8] cc-parchment-grain text-[#162620] py-20 sm:py-28 border-b border-[#162620]/14"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 6 Cols: Ground Operations Monograph */}
            <div className="lg:col-span-6 space-y-6">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#C85A32] font-semibold block">
                Ground Truth · Bagdogra Operations Office
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#162620] leading-[1.05]">
                At the crossroads of <em className="italic">North Bengal, Sikkim & Bhutan.</em>
              </h2>
              <p className="text-base sm:text-lg text-[#4E5A55] leading-relaxed font-light">
                Every route we coordinate passes through our home gateway near Bagdogra Airport (IXB) and New Jalpaiguri (NJP). Rather than operating as a distant call center, our local team oversees arrival dispatches, mountain road advisories, partner hotel inspections, and permit filings directly.
              </p>

              {/* Verified Published Ledger (Zero Fabricated Biographies or Claims) */}
              <div className="pt-6 border-t border-[#162620]/14 grid grid-cols-2 gap-6">
                {COMPANY_INFO.published_stats.map((st) => (
                  <div key={st.label} className="space-y-1">
                    <span className="font-serif-display text-4xl sm:text-5xl font-light text-[#162620] block leading-none">
                      {st.value}
                    </span>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C85A32] font-semibold block pt-1">
                      {st.label}
                    </span>
                    <span className="text-xs sm:text-sm text-[#4E5A55] block leading-relaxed">
                      {st.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 6 Cols: Architectural Ground Desk Dossier */}
            <div className="lg:col-span-6 rounded-[28px] bg-[#162620] text-[#FAF8F3] p-7 sm:p-10 border border-[#B88B4A]/32 shadow-xl space-y-7">
              <div className="flex items-center justify-between border-b border-[#FAF8F3]/14 pb-4">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#B88B4A] block">
                    {COMPANY_INFO.office_label}
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#FAF8F3] mt-1">
                    Bagdogra (IXB) & NJP Desk
                  </h3>
                </div>
                <span className="font-mono-tech text-xs text-[#E9D7B7] px-3 py-1 rounded-full border border-[#B88B4A]/35">
                  PIN 734014
                </span>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-[#FAF8F3]/85 font-light">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                  <span>{COMPANY_INFO.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C85A32] shrink-0" />
                  <a href={`tel:${COMPANY_INFO.phone}`} className="font-mono-tech hover:text-[#E9D7B7] transition-colors">
                    {COMPANY_INFO.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <a href={`mailto:${COMPANY_INFO.email}`} className="font-mono-tech text-xs sm:text-sm hover:text-[#E9D7B7] transition-colors break-all">
                    {COMPANY_INFO.email}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <span className="text-xs sm:text-sm">
                    Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} IST · Sunday: {COMPANY_INFO.operating_hours.sunday}
                  </span>
                </div>
              </div>

              {/* Published Policy Transparency Strip */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#080C0E]/65 border border-[#FAF8F3]/12 space-y-2.5 text-xs sm:text-sm text-[#FAF8F3]/80">
                <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E9D7B7]">
                  <ShieldCheck className="w-4 h-4 text-[#B88B4A]" />
                  <span>Published Cancellation & Privacy Standards</span>
                </div>
                <p className="leading-relaxed">
                  Tour packages carry a 90% refund 15+ days prior and 50% at 7–14 days; taxi bookings cancelled 24+ hours before pickup qualify for a 100% refund ({'<'}&24h and no-shows non-refundable). {VERIFIED_POLICIES.refund_timeline}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono-tech text-[11px] uppercase tracking-wider">
                  <Link to="/terms" className="text-[#E9D7B7] hover:text-[#C85A32] underline underline-offset-4">
                    Read Full Terms →
                  </Link>
                  <Link to="/privacy" className="text-[#E9D7B7] hover:text-[#C85A32] underline underline-offset-4">
                    Privacy Policy →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Catalogue Links Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
            {[
              { label: '15 Himalayan Destinations', sub: 'Altitudes & permit dossiers', to: '/destinations' },
              { label: '16 Curated Circuits', sub: '2N/3D to 6N/7D itineraries', to: '/packages' },
              { label: '6 Partner Stays', sub: 'Gangtok, Darjeeling, Pelling & Namchi', to: '/hotels' },
              { label: '17 Mountain Vehicles', sub: '12 India & 5 Bhutan fleet', to: '/taxi' }
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => triggerTactileFeedback('light')}
                className="hm-bridge-card group p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 hover:border-[#B88B4A] transition-all flex items-center justify-between gap-3"
              >
                <div>
                  <span className="font-serif-display text-xl text-[#162620] group-hover:text-[#C85A32] transition-colors block">
                    {item.label}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#4E5A55] block mt-0.5">
                    {item.sub}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#B88B4A] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ACT V: Interactive Seasonal Closing Experience */}
      <ManifestoClosing />
    </div>
  );
};