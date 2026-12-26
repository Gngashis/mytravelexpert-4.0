import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { COMPANY_INFO, DESTINATIONS, PACKAGES, buildWhatsAppUrl } from '../../data/businessData';
import { GBP_MAPS_URL, GBP_REVIEW_URL, GBP_RATING_VALUE } from '../../data/verifiedReviews';
import { trackEvent } from '../../services/analytics';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { MteBrandLogo } from '../brand/MteBrandLogo';

export const MonolithFooter: React.FC = () => {
  return (
    <footer className="bg-[#0E1318] text-[#F4F0E8] border-t border-white/10">
      {/* Simple Pre-Footer Invitation */}
      <div className="border-b border-white/10 bg-[#162620]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              Bagdogra Operations Desk · Darjeeling, Sikkim, Bhutan &amp; North East
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-white">
              Ready to Plan Your Next Mountain Trip?
            </h2>
            <p className="text-sm sm:text-base text-[#F4F0E8]/80 leading-relaxed">
              Speak directly with our local team for custom tour itineraries, verified stays, hill cabs, and Sikkim/Bhutan permit support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to plan a Himalayan or North East trip.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'footer_cta' })}
              className="min-h-[46px] px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() =>
                openQuickEnquiry({
                  type: 'custom',
                  title: 'Plan Your Himalayan Trip',
                  subtitle: 'Share your destination and dates with our Bagdogra travel desk.'
                })
              }
              className="min-h-[46px] px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Request Trip Quote</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            <Link to="/" aria-label="MyTravelExpert Home" className="shrink-0 group">
              <img
                src="/brand/mte-heritage-medallion-280.webp"
                alt="MyTravelExpert Heritage Emblem"
                width="76"
                height="76"
                loading="lazy"
                decoding="async"
                className="w-[72px] h-[72px] sm:w-[76px] sm:h-[76px] rounded-full object-contain transition-transform duration-300 group-hover:scale-[1.03] drop-shadow-[0_6px_16px_rgba(0,0,0,0.42)]"
              />
            </Link>
            <MteBrandLogo
              layout="compact"
              variant="dark-bg"
              symbolSize={0}
              className="[&>.mte-brand-symbol]:hidden"
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E9D7B7]">
            Travel • Explore • Experience
          </p>
          <p className="text-[#F4F0E8]/75 leading-relaxed">
            {COMPANY_INFO.footer_promise}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={COMPANY_INFO.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#B88B4A] text-xs text-white transition-colors"
            >
              Facebook
            </a>
            <a
              href={COMPANY_INFO.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#B88B4A] text-xs text-white transition-colors"
            >
              Instagram
            </a>
            <a
              href={GBP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#B88B4A] text-xs text-white transition-colors"
            >
              Google Maps ({GBP_RATING_VALUE}★)
            </a>
            <a
              href={GBP_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#B88B4A] text-xs text-[#E9D7B7] transition-colors"
            >
              Write a Review
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7] mb-4">
            Destinations
          </h3>
          <ul className="space-y-2 text-[#F4F0E8]/80">
            {DESTINATIONS.slice(0, 6).map((d) => (
              <li key={d.slug}>
                <Link to={`/destinations/${d.slug}`} className="hover:text-[#E9D7B7] transition-colors">
                  {d.name.split(' - ')[0].split(' – ')[0]}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/destinations/meghalaya-shillong-cherrapunji" className="hover:text-[#E9D7B7] transition-colors">
                Meghalaya (Shillong &amp; Sohra)
              </Link>
            </li>
            <li className="pt-1">
              <Link to="/destinations" className="text-[#C85A32] font-semibold hover:underline">
                View All 15 Destinations →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7] mb-4">
            Packages &amp; Services
          </h3>
          <ul className="space-y-2 text-[#F4F0E8]/80">
            {PACKAGES.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <Link to={`/packages/${p.slug}`} className="hover:text-[#E9D7B7] transition-colors line-clamp-1">
                  {p.name}
                </Link>
              </li>
            ))}
            <li className="pt-1">
              <Link to="/packages" className="text-[#C85A32] font-semibold hover:underline">
                All 32 Tour Packages →
              </Link>
            </li>
            <li className="pt-2 border-t border-white/10">
              <Link to="/hotels" className="hover:text-[#E9D7B7]">Partner Hotels</Link>
            </li>
            <li><Link to="/taxi" className="hover:text-[#E9D7B7]">Mountain Cabs &amp; Transfers</Link></li>
            <li><Link to="/planner" className="hover:text-[#E9D7B7]">Trip Planner</Link></li>
            <li><Link to="/magazine" className="hover:text-[#E9D7B7]">Travel Guides</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7] mb-4">
            Contact &amp; Policies
          </h3>
          <p className="flex items-start gap-2.5 text-[#F4F0E8]/80">
            <MapPin className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
            <span>{COMPANY_INFO.address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-[#F4F0E8]/80">
            <Phone className="w-4 h-4 text-[#C85A32] shrink-0" />
            <a
              href={`tel:${COMPANY_INFO.phone_primary}`}
              onClick={() => trackEvent('phone_click', { location: 'footer' })}
              className="hover:text-[#E9D7B7] font-medium"
            >
              {COMPANY_INFO.phone_display}
            </a>
          </p>
          <p className="flex items-center gap-2.5 text-[#F4F0E8]/80">
            <Mail className="w-4 h-4 text-[#C85A32] shrink-0" />
            <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#E9D7B7] break-all">
              {COMPANY_INFO.email}
            </a>
          </p>
          <p className="flex items-start gap-2.5 text-[#F4F0E8]/80">
            <Clock className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
            <span>Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} · Sun: {COMPANY_INFO.operating_hours.sunday}</span>
          </p>
          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            <Link to="/about" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">About Us</Link>
            <Link to="/contact" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">Contact Us</Link>
            <Link to="/engineering" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">Engineering</Link>
            <Link to="/trust" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">Trust &amp; Disclosures</Link>
            <Link to="/terms" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">Terms &amp; Refunds</Link>
            <Link to="/privacy" className="text-[#F4F0E8]/85 hover:text-[#E9D7B7]">Privacy Policy</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F4F0E8]/65">
          <span>© 2026 MyTravelExpert. All rights reserved. Jurisdiction: Siliguri, West Bengal.</span>
          <span>Clear written quotes · Local Bagdogra &amp; NJP support</span>
        </div>
      </div>
    </footer>
  );
};
