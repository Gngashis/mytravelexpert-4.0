import React from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  MessageCircle,
  Send,
  Sparkles
} from 'lucide-react';
import { COMPANY_INFO, DESTINATIONS, PACKAGES, HOTELS, buildWhatsAppUrl } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

export const MonolithFooter: React.FC = () => {
  return (
    <footer className="relative bg-gradient-to-b from-[#0F2922] via-[#14211D] to-[#0A1714] text-[#FBF9F4] pt-24 pb-28 md:pb-16 overflow-hidden border-t border-[#D96B27]/30">
      {/* Subtle Warm Mountain Ambient Aura */}
      <div
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(217,107,39,0.35) 0%, rgba(15,41,34,0) 70%)',
          filter: 'blur(70px)'
        }}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Sculptural Stage with Bespoke Himalayan Crest */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mb-6 rounded-3xl bg-[#0F2922] border-2 border-[#D96B27]/40 shadow-2xl flex items-center justify-center p-3.5 relative group">
            <svg
              viewBox="0 0 64 64"
              className="w-full h-full text-[#D96B27]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 52L24 18L35 36L44 22L58 52H6Z" fill="currentColor" fillOpacity="0.18" />
              <path d="M24 18L29 27L24 30L19 27L24 18Z" fill="#FBF9F4" stroke="#FBF9F4" strokeWidth="1" />
              <path d="M44 22L48 29L44 31L40 29L44 22Z" fill="#FBF9F4" stroke="#FBF9F4" strokeWidth="1" />
              <circle cx="48" cy="12" r="3" fill="#D96B27" />
            </svg>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBF9F4]/10 border border-[#D96B27]/40 text-xs font-mono-tech uppercase tracking-[0.2em] text-[#D96B27] mb-5 font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#0D7A6F]" />
            <span>Bagdogra (IXB) Operations Desk · Darjeeling, Sikkim, Dooars &amp; Bhutan</span>
          </div>

          <h2
            className="font-serif-display text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.04]"
            style={{
              background: 'linear-gradient(180deg, #FBF9F4 0%, #D96B27 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Explore the Eastern Himalayas with Local Support
          </h2>

          <p className="text-base sm:text-lg text-[#FBF9F4]/90 mt-4 max-w-2xl leading-relaxed">
            {COMPANY_INFO.footer_promise}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
            <button
              type="button"
              onClick={() =>
                openQuickEnquiry({
                  type: 'custom',
                  title: 'Plan Your Himalayan Trip',
                  subtitle: 'Direct confirmation with our Bagdogra (IXB) operations desk'
                })
              }
              className="btn-himalayan-coral px-6 py-3.5 text-xs sm:text-sm uppercase tracking-[0.12em] font-bold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Trip Enquiry</span>
            </button>

            <Link
              to="/packages"
              className="btn-himalayan-teal px-6 py-3.5 text-xs sm:text-sm uppercase tracking-[0.12em] font-bold"
            >
              <span>Browse 16 Tour Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={buildWhatsAppUrl('Hello! I want to explore bespoke travel packages.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 py-3.5 rounded-full bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/20 border border-[#D96B27]/40 text-[#FBF9F4] font-semibold text-xs sm:text-sm uppercase tracking-[0.12em] flex items-center gap-2 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#D96B27]" />
              <span>WhatsApp +91 8001247778</span>
            </a>
          </div>
        </div>

        {/* 3 Perspective-Tilted Assurance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-6xl mx-auto">
          {[
            {
              num: '01',
              tilt: 'md:-rotate-2',
              title: 'Published Cancellation Terms',
              metric: '90% Package Refund (15+ Days)',
              desc: 'Tour packages: 90% refund 15+ days prior, 50% refund 7–14 days prior. Taxi bookings: 100% full refund 24+ hours before pickup. Processed within 7–10 business days.'
            },
            {
              num: '02',
              tilt: 'md:rotate-0 md:-translate-y-2',
              title: 'Bagdogra Gateway Operations',
              metric: 'IXB Airport & NJP Station Pickups',
              desc: 'Corporate Office at Bagdogra Bhujiapani, M.E.S. Colony, Darjeeling - 734014. Direct chauffeured pickups for Darjeeling, Gangtok, Kalimpong, Dooars & Phuentsholing.'
            },
            {
              num: '03',
              tilt: 'md:rotate-2',
              title: 'Transparent Bespoke Quotations',
              metric: 'Direct Desk Confirmation',
              desc: 'Every itinerary is tailored to your travel dates, group size, and preferred stay tier, with written inclusions confirmed directly by our Bagdogra operations desk.'
            }
          ].map((card) => (
            <div
              key={card.num}
              className={`group rounded-2xl p-6 bg-[#FBF9F4]/[0.05] backdrop-blur-xl border border-[#D96B27]/30 hover:border-[#D96B27] transition-all duration-400 transform ${card.tilt} hover:rotate-0 hover:-translate-y-2 hover:scale-[1.01] shadow-xl`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-tech text-xs text-[#D96B27] px-2.5 py-1 rounded bg-[#D96B27]/15 border border-[#D96B27]/35 font-bold">
                  ASSURANCE {card.num}
                </span>
                <span className="font-mono-tech text-xs text-[#0D7A6F] font-bold">{card.metric}</span>
              </div>
              <h3 className="font-serif-display text-2xl sm:text-[26px] text-[#FBF9F4] mb-2">{card.title}</h3>
              <p className="text-sm text-[#FBF9F4]/85 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* Seasonal Updates + Direct WhatsApp Strip */}
        <div className="mt-16 p-6 sm:p-8 rounded-2xl bg-[#0F2922] border border-[#D96B27]/40 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#D96B27] font-bold">
              Travel Updates &amp; Road Advisories
            </span>
            <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FBF9F4] mt-1">
              Ask Us for Seasonal Sikkim, Darjeeling &amp; Bhutan Updates
            </h3>
            <p className="text-sm text-[#FFFDF7]/90 mt-1 leading-relaxed">
              Message our Bagdogra operations desk directly for current Nathula / North Sikkim permit windows, road advisories, and custom itinerary planning.
            </p>
          </div>
          <div className="lg:col-span-5">
            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! Please share seasonal travel advisories and new package updates for the Eastern Himalayas.')}
              target="_blank"
              rel="noreferrer"
              className="btn-himalayan-coral h-12 px-6 w-full text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2"
            >
              <span>Ask Our Desk on WhatsApp</span>
              <Send className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* 5-Column Sitemap & Verified Corporate Office Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mt-16 pt-12 border-t border-[#FBF9F4]/15 text-sm">
          {/* Col 1: Verified Contact Block */}
          <div className="lg:col-span-2 space-y-3 pr-4">
            <div className="font-serif-display text-2xl sm:text-3xl tracking-[0.2em] uppercase text-[#FBF9F4] font-bold">
              MYTRAVELEXPERT
            </div>
            <p className="text-[#D96B27] font-mono-tech text-xs uppercase tracking-wider font-semibold">
              {COMPANY_INFO.tagline} · {COMPANY_INFO.office_label}
            </p>
            <div className="space-y-2 text-[#FBF9F4]/90 pt-1 text-sm sm:text-[15px]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0D7A6F] shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D96B27] shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-[#D96B27]">
                  {COMPANY_INFO.phone} (Calls &amp; WhatsApp)
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D96B27] shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#D96B27] break-all">
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#0D7A6F] shrink-0" />
                <span>
                  Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} · Sunday: {COMPANY_INFO.operating_hours.sunday}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={COMPANY_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-[#FBF9F4]/10 hover:bg-[#0D7A6F] text-[#FBF9F4] transition-colors font-mono-tech text-xs font-medium"
              >
                Facebook
              </a>
              <a
                href={COMPANY_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-[#FBF9F4]/10 hover:bg-[#D96B27] text-[#FBF9F4] transition-colors font-mono-tech text-xs font-medium"
              >
                Instagram (@mytravelexpert.in)
              </a>
              <a
                href={COMPANY_INFO.whatsapp_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-[#0D7A6F] text-[#FBF9F4] border border-[#0D7A6F]/40 hover:brightness-110 transition-colors font-mono-tech text-xs font-bold"
              >
                WhatsApp Desk
              </a>
            </div>
          </div>

          {/* Col 2: Destinations */}
          <div>
            <h3 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#0D7A6F] font-bold mb-4">
              15 Destinations
            </h3>
            <ul className="space-y-2 text-[#FBF9F4]/85 text-sm">
              {DESTINATIONS.slice(0, 8).map((d) => (
                <li key={d.slug}>
                  <Link to={`/destinations/${d.slug}`} className="hover:text-[#D96B27] transition-colors">
                    {d.name.split(' - ')[0].split(' – ')[0]} ({d.package_count > 0 ? `${d.package_count} ${d.package_count === 1 ? 'Tour' : 'Tours'}` : 'Bespoke'})
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/destinations" className="text-[#D96B27] font-semibold hover:underline">
                  View All 15 Destinations →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Popular Tour Packages */}
          <div>
            <h3 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#0D7A6F] font-bold mb-4">
              Featured Packages
            </h3>
            <ul className="space-y-2 text-[#FBF9F4]/85 text-sm">
              {PACKAGES.slice(0, 7).map((p) => (
                <li key={p.slug}>
                  <Link to={`/packages/${p.slug}`} className="hover:text-[#D96B27] transition-colors line-clamp-1">
                    {p.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/packages" className="text-[#D96B27] font-semibold hover:underline">
                  All 16 Packages →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Stays, Fleet & Legal */}
          <div>
            <h3 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#0D7A6F] font-bold mb-4">
              Stays, Fleet &amp; Policies
            </h3>
            <ul className="space-y-2 text-[#FBF9F4]/85 text-sm">
              {HOTELS.slice(0, 4).map((h) => (
                <li key={h.slug}>
                  <Link to={`/hotels/${h.slug}`} className="hover:text-[#D96B27] transition-colors">
                    {h.name}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-[#FBF9F4]/15">
                <Link to="/taxi" className="hover:text-[#D96B27] transition-colors">
                  17 Mountain Taxis &amp; Route Planner
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-[#D96B27] transition-colors">
                  Travel Studio &amp; Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/magazine" className="hover:text-[#D96B27] transition-colors">
                  Travel Magazine &amp; Guides
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#D96B27] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D96B27] transition-colors">
                  Contact Desk
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#D96B27] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#D96B27] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Status Bar */}
        <div className="mt-12 pt-6 border-t border-[#FBF9F4]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech text-[#FBF9F4]/80">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#0D7A6F]" />
            <span>© 2026 MyTravelExpert. All rights reserved. Jurisdiction: Siliguri, West Bengal.</span>
          </div>
          <div className="flex items-center gap-4">
            <span>All itineraries customized transparently for your group</span>
            <Link to="/terms" className="hover:text-[#D96B27]">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-[#D96B27]">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
