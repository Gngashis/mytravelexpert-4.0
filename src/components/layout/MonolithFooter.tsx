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
  Sparkles
} from 'lucide-react';
import { COMPANY_INFO, DESTINATIONS, PACKAGES, HOTELS, buildWhatsAppUrl } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { HorizonSeal } from '../brand/HorizonSeal';
import { MagneticControl } from '../motion/MagneticControl';
import { LiveIstClock } from '../common/LiveIstClock';
import { BagdograDeskStatus } from '../common/BagdograDeskStatus';

export const MonolithFooter: React.FC = () => {
  return (
    <footer className="relative bg-[#0E1318] text-[#F4F0E8] pt-24 pb-28 md:pb-16 overflow-hidden border-t border-[#B88B4A]/25">
      {/* Subtle Topographic Elevation Contours & Architectural Wordmark Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 w-full h-[380px] opacity-[0.07] pointer-events-none select-none"
      >
        <path d="M0,340 Q260,180 540,260 T1080,190 T1440,290" fill="none" stroke="#B88B4A" strokeWidth="1.2" />
        <path d="M0,300 Q300,130 620,210 T1120,140 T1440,240" fill="none" stroke="#B88B4A" strokeWidth="0.9" strokeDasharray="6 8" />
        <path d="M0,255 Q340,85 680,175 T1180,95 T1440,195" fill="none" stroke="#F4F0E8" strokeWidth="0.7" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-12 flex justify-center overflow-hidden opacity-[0.035]"
      >
        <span className="font-serif-display text-[15vw] leading-none tracking-[0.18em] uppercase whitespace-nowrap text-[#F4F0E8]">
          MYTRAVELEXPERT
        </span>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 relative z-10">
        {/* Top Editorial Crest & Conversion Invitation */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <HorizonSeal size={64} variant="brass" animated className="mb-6" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#162620] border border-[#B88B4A]/35 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#B88B4A] mb-5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Bagdogra (IXB) Operations Desk · Darjeeling, Sikkim, Dooars &amp; Bhutan</span>
          </div>

          <h2 className="font-serif-display text-4xl sm:text-6xl md:text-[68px] font-light tracking-[-0.02em] leading-[1.02] text-[#F4F0E8]">
            Explore the Eastern Himalayas <em className="italic text-[#E9D7B7]">with Local Mastery</em>
          </h2>

          <p className="text-sm sm:text-base md:text-lg text-[#F4F0E8]/78 mt-5 max-w-2xl leading-relaxed font-light">
            {COMPANY_INFO.footer_promise}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-9">
            <MagneticControl maxDistance={8} strength={0.32}>
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'custom',
                    title: 'Plan Your Himalayan Journey',
                    subtitle: 'Direct confirmation with our Bagdogra (IXB) operations desk'
                  })
                }
                className="cc-btn-vermilion px-7 py-3.5 text-xs uppercase cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Trip Enquiry</span>
              </button>
            </MagneticControl>

            <Link
              to="/packages"
              className="min-h-[46px] px-6 py-3.5 rounded-full bg-[#162620] hover:bg-[#1E332B] border border-[#B88B4A]/40 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
            >
              <span>Browse 16 Circuits</span>
              <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
            </Link>

            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! I want to explore bespoke Eastern Himalayan travel packages.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-3.5 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#B88B4A]" />
              <span>WhatsApp +91 8001247778</span>
            </a>
          </div>
        </div>

        {/* Three Architectural Assurance Panels (Zero Tilt, Hairline Discipline) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-6xl mx-auto">
          {[
            {
              num: '01',
              title: 'Published Cancellation Terms',
              metric: '90% Package Refund (15+ Days)',
              desc: 'Tour packages: 90% refund 15+ days prior, 50% refund 7–14 days prior. Taxi bookings: 100% full refund 24+ hours before pickup. Processed within 7–10 business days.'
            },
            {
              num: '02',
              title: 'Bagdogra Gateway Operations',
              metric: 'IXB Airport & NJP Pickups',
              desc: 'Corporate Office at Bagdogra Bhujiapani, M.E.S. Colony, Darjeeling - 734014. Direct chauffeured pickups for Darjeeling, Gangtok, Kalimpong, Dooars & Phuentsholing.'
            },
            {
              num: '03',
              title: 'Transparent Bespoke Quotations',
              metric: 'Direct Desk Confirmation',
              desc: 'Every itinerary is tailored to your travel dates, party size, and stay tier, with written inclusions confirmed directly by our Bagdogra operations desk.'
            }
          ].map((card) => (
            <div
              key={card.num}
              className="rounded-2xl p-6 bg-[#162620]/55 border border-[#F4F0E8]/12 hover:border-[#B88B4A]/45 transition-colors"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F4F0E8]/10">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#B88B4A]">
                  Assurance {card.num}
                </span>
                <span className="font-mono-tech text-[11px] text-[#C85A32] font-semibold">{card.metric}</span>
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8] mb-2">{card.title}</h3>
              <p className="text-sm text-[#F4F0E8]/76 leading-relaxed font-light">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* 5-Column Sitemap & Verified Operations Desk Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 mt-16 pt-14 border-t border-[#F4F0E8]/12 text-sm">
          <div className="lg:col-span-2 space-y-3.5 pr-4">
            <div className="flex items-center gap-3">
              <HorizonSeal size={36} variant="light" />
              <div>
                <div className="font-serif-display text-2xl tracking-[0.2em] uppercase text-[#F4F0E8]">
                  MYTRAVELEXPERT
                </div>
                <p className="text-[#B88B4A] font-mono-tech text-[10px] uppercase tracking-[0.18em]">
                  {COMPANY_INFO.tagline} · {COMPANY_INFO.office_label}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-[#F4F0E8]/80 pt-2 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C85A32] shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-[#B88B4A]">
                  {COMPANY_INFO.phone} (Calls &amp; WhatsApp)
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B88B4A] shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#B88B4A] break-all">
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#B88B4A] shrink-0" />
                <span>
                  Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} · Sunday: {COMPANY_INFO.operating_hours.sunday}
                </span>
              </p>
              <div className="pt-1.5 flex flex-wrap items-center gap-2.5">
                <LiveIstClock variant="footer" />
                <BagdograDeskStatus />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={COMPANY_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-[#F4F0E8]/18 hover:border-[#B88B4A] text-[#F4F0E8] font-mono-tech text-[11px]"
              >
                Facebook
              </a>
              <a
                href={COMPANY_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-[#F4F0E8]/18 hover:border-[#B88B4A] text-[#F4F0E8] font-mono-tech text-[11px]"
              >
                Instagram (@mytravelexpert.in)
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] mb-4">
              15 Destinations
            </h3>
            <ul className="space-y-2 text-[#F4F0E8]/78 text-sm">
              {DESTINATIONS.slice(0, 8).map((d) => (
                <li key={d.slug}>
                  <Link to={`/destinations/${d.slug}`} className="hover:text-[#B88B4A] transition-colors">
                    {d.name.split(' - ')[0].split(' – ')[0]}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link to="/destinations" className="text-[#C85A32] font-medium hover:underline">
                  View All 15 Destinations →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] mb-4">
              16 Tour Circuits
            </h3>
            <ul className="space-y-2 text-[#F4F0E8]/78 text-sm">
              {PACKAGES.slice(0, 7).map((p) => (
                <li key={p.slug}>
                  <Link to={`/packages/${p.slug}`} className="hover:text-[#B88B4A] transition-colors line-clamp-1">
                    {p.name}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link to="/packages" className="text-[#C85A32] font-medium hover:underline">
                  All 16 Circuits →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A] mb-4">
              Stays, Fleet &amp; Legal
            </h3>
            <ul className="space-y-2 text-[#F4F0E8]/78 text-sm">
              {HOTELS.slice(0, 4).map((h) => (
                <li key={h.slug}>
                  <Link to={`/hotels/${h.slug}`} className="hover:text-[#B88B4A] transition-colors">
                    {h.name}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-[#F4F0E8]/12">
                <Link to="/taxi" className="hover:text-[#B88B4A]">17 Mountain Taxis</Link>
              </li>
              <li><Link to="/planner" className="hover:text-[#B88B4A]">Mountain Desk Studio</Link></li>
              <li><Link to="/magazine" className="hover:text-[#B88B4A]">Travel Journal</Link></li>
              <li><Link to="/about" className="hover:text-[#B88B4A]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#B88B4A]">Contact Desk</Link></li>
              <li><Link to="/terms" className="hover:text-[#B88B4A]">Terms &amp; Refunds</Link></li>
              <li><Link to="/privacy" className="hover:text-[#B88B4A]">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#F4F0E8]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono-tech text-[#F4F0E8]/65">
          <span>© 2026 MyTravelExpert. All rights reserved. Jurisdiction: Siliguri, West Bengal.</span>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <span className="hidden sm:inline opacity-30">·</span>
            <span>Bespoke Himalayan Quotations · Zero Hidden Markups</span>
            <Link to="/terms" className="hover:text-[#B88B4A]">Terms</Link>
            <Link to="/privacy" className="hover:text-[#B88B4A]">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
