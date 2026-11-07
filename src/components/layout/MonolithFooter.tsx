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
    <footer className="relative bg-gradient-to-b from-[#0B2621] via-[#11332C] to-[#071C18] text-[#FFFDF7] pt-24 pb-28 md:pb-16 overflow-hidden border-t border-[#00A99D]/30">
      {/* Subtle Ambient Glow */}
      <div
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(0,169,157,0.48) 0%, rgba(11,38,33,0) 70%)',
          filter: 'blur(60px)'
        }}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Sculptural Stage (Reused from rovin-footer #12) */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-6">
            <img
              src="/media/rovin-footer/03_prompt_asset_6e8f5228-3a76-453d-a3de-610a8f8cfc09.webp"
              alt=""
              aria-hidden="true"
              width={112}
              height={112}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain animate-float-sphere drop-shadow-[0_16px_32px_rgba(0,169,157,0.35)]"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFDF7]/10 border border-[#00A99D]/40 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#F5B82E] mb-5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00C4B4]" />
            <span>Bagdogra (IXB) Operations Desk · Darjeeling, Sikkim, Dooars &amp; Bhutan</span>
          </div>

          <h2
            className="font-serif-display text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.04]"
            style={{
              background: 'linear-gradient(180deg, #FFFDF7 0%, #96E6D8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Explore the Eastern Himalayas with Local Support
          </h2>

          <p className="text-sm sm:text-base text-[#FFFDF7]/80 mt-4 max-w-2xl leading-relaxed">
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
              className="btn-himalayan-coral px-6 py-3.5 text-xs uppercase tracking-[0.16em] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Trip Enquiry</span>
            </button>

            <Link
              to="/packages"
              className="btn-himalayan-teal px-6 py-3.5 text-xs uppercase tracking-[0.16em]"
            >
              <span>Browse 16 Tour Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={buildWhatsAppUrl('Hello! I want to explore bespoke travel packages.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 py-3.5 rounded-full bg-[#FFFDF7]/10 hover:bg-[#FFFDF7]/20 border border-[#00A99D]/40 text-[#FFFDF7] font-semibold text-xs uppercase tracking-[0.16em] flex items-center gap-2 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#00C4B4]" />
              <span>WhatsApp +91 8001247778</span>
            </a>
          </div>
        </div>

        {/* 3 Perspective-Tilted Frosted Glass Assurance Cards (Reused from rovin-footer #12) */}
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
              title: 'Flexible INR Payment Modes',
              metric: 'Online · Bank Transfer · Cash',
              desc: 'All prices published transparently in Indian Rupees (INR). Booking confirmed upon full payment or valid deposit; applicable GST added to final booking amount.'
            }
          ].map((card) => (
            <div
              key={card.num}
              className={`group rounded-2xl p-6 bg-[#FFFDF7]/[0.06] backdrop-blur-xl border border-[#00A99D]/30 hover:border-[#F5B82E] transition-all duration-400 transform ${card.tilt} hover:rotate-0 hover:-translate-y-2 hover:scale-[1.01] shadow-xl`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-tech text-xs text-[#F5B82E] px-2.5 py-1 rounded bg-[#F5B82E]/15 border border-[#F5B82E]/35 font-bold">
                  ASSURANCE {card.num}
                </span>
                <span className="font-mono-tech text-[11px] text-[#00C4B4]">{card.metric}</span>
              </div>
              <h3 className="font-serif-display text-2xl text-[#FFFDF7] mb-2">{card.title}</h3>
              <p className="text-xs text-[#FFFDF7]/75 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* Seasonal Updates + Direct WhatsApp Strip */}
        <div className="mt-16 p-6 sm:p-8 rounded-2xl bg-[#153D35] border border-[#00A99D]/40 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F5B82E]">
              Travel Updates &amp; Road Advisories
            </span>
            <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FFFDF7] mt-1">
              Ask Us for Seasonal Sikkim, Darjeeling &amp; Bhutan Updates
            </h3>
            <p className="text-xs text-[#FFFDF7]/80 mt-1">
              Message our Bagdogra operations desk directly for current Nathula / North Sikkim permit windows, seasonal tariffs, and custom itinerary planning.
            </p>
          </div>
          <div className="lg:col-span-5">
            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! Please share seasonal travel advisories and new package updates for the Eastern Himalayas.')}
              target="_blank"
              rel="noreferrer"
              className="btn-himalayan-coral h-12 px-6 w-full text-xs uppercase tracking-wider"
            >
              <span>Ask Our Desk on WhatsApp</span>
              <Send className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 5-Column Sitemap & Verified Corporate Office Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mt-16 pt-12 border-t border-[#FFFDF7]/15 text-xs">
          {/* Col 1: Verified Contact Block */}
          <div className="lg:col-span-2 space-y-3 pr-4">
            <div className="font-serif-display text-2xl tracking-[0.2em] uppercase text-[#FFFDF7] font-bold">
              MYTRAVELEXPERT
            </div>
            <p className="text-[#F5B82E] font-mono-tech text-[11px] uppercase tracking-wider">
              {COMPANY_INFO.tagline} · {COMPANY_INFO.office_label}
            </p>
            <div className="space-y-2 text-[#FFFDF7]/85 pt-1">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#00C4B4] shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5B82E] shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-[#F5B82E]">
                  {COMPANY_INFO.phone} (Calls &amp; WhatsApp)
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF704F] shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#F5B82E] break-all">
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#00C4B4] shrink-0" />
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
                className="px-3 py-1.5 rounded-lg bg-[#FFFDF7]/10 hover:bg-[#00A99D] text-[#FFFDF7] transition-colors font-mono-tech text-[11px]"
              >
                Facebook
              </a>
              <a
                href={COMPANY_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#FFFDF7]/10 hover:bg-[#FF704F] text-[#FFFDF7] transition-colors font-mono-tech text-[11px]"
              >
                Instagram (@mytravelexpert.in)
              </a>
              <a
                href={COMPANY_INFO.whatsapp_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#087F5B] text-[#FFFDF7] border border-[#00C4B4]/40 hover:bg-[#00A99D] transition-colors font-mono-tech text-[11px]"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Col 2: Destinations */}
          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00C4B4] font-bold mb-4">
              12 Destinations
            </h3>
            <ul className="space-y-2 text-[#FFFDF7]/80">
              {DESTINATIONS.slice(0, 8).map((d) => (
                <li key={d.slug}>
                  <Link to={`/destinations/${d.slug}`} className="hover:text-[#F5B82E] transition-colors">
                    {d.name.split(' - ')[0].split(' – ')[0]} ({d.package_count > 0 ? `${d.package_count} ${d.package_count === 1 ? 'Tour' : 'Tours'}` : 'Bespoke'})
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/destinations" className="text-[#F5B82E] font-semibold hover:underline">
                  View All 12 Destinations →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Popular Tour Packages */}
          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00C4B4] font-bold mb-4">
              Featured Packages
            </h3>
            <ul className="space-y-2 text-[#FFFDF7]/80">
              {PACKAGES.slice(0, 7).map((p) => (
                <li key={p.slug}>
                  <Link to={`/packages/${p.slug}`} className="hover:text-[#F5B82E] transition-colors line-clamp-1">
                    {p.name} ({p.price_current})
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/packages" className="text-[#F5B82E] font-semibold hover:underline">
                  All 16 Packages (₹7,500–₹27,500) →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Stays, Fleet & Legal */}
          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00C4B4] font-bold mb-4">
              Stays, Fleet &amp; Policies
            </h3>
            <ul className="space-y-2 text-[#FFFDF7]/80">
              {HOTELS.slice(0, 4).map((h) => (
                <li key={h.slug}>
                  <Link to={`/hotels/${h.slug}`} className="hover:text-[#F5B82E] transition-colors">
                    {h.name} (₹{h.price_current_inr}/night)
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-[#FFFDF7]/15">
                <Link to="/taxi" className="hover:text-[#F5B82E] transition-colors">
                  17 Mountain Taxis &amp; Fare Calculator
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-[#F5B82E] transition-colors">
                  Trip Planner &amp; Budget Calculator
                </Link>
              </li>
              <li>
                <Link to="/magazine" className="hover:text-[#F5B82E] transition-colors">
                  Travel Magazine &amp; Guides
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F5B82E] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F5B82E] transition-colors">
                  Contact Desk
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#F5B82E] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#F5B82E] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Status Bar */}
        <div className="mt-12 pt-6 border-t border-[#FFFDF7]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono-tech text-[#FFFDF7]/70">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00C4B4]" />
            <span>© 2026 MyTravelExpert. All rights reserved. Jurisdiction: Siliguri, West Bengal.</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Currency: INR (₹) · GST extra as applicable</span>
            <Link to="/terms" className="hover:text-[#F5B82E]">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-[#F5B82E]">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
