import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  MessageCircle,
  MapPin,
  Clock
} from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { HorizonSeal } from '../brand/HorizonSeal';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { lockBodyScroll } from '../../utils/scrollLock';

const DESTINATION_QUICK_LINKS = [
  { label: 'Darjeeling Hills', to: '/destinations/darjeeling-queen-of-the-himalayas' },
  { label: 'Sikkim & Gangtok', to: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk' },
  { label: 'North Sikkim (Lachen & Lachung)', to: '/destinations/lachen' },
  { label: 'Zuluk Old Silk Route', to: '/destinations/zuluk-silk-route-adventure-himalayan-views' },
  { label: 'Bhutan (Paro & Thimphu)', to: '/destinations/thimphu-paro-punakha' },
  { label: 'Dooars Wildlife', to: '/destinations/dooars-the-gateway-to-wildlife' },
  { label: 'Meghalaya (Shillong & Cherrapunji)', to: '/destinations/meghalaya-shillong-cherrapunji' },
  { label: 'Assam (Guwahati & Kaziranga)', to: '/destinations/assam-guwahati-kaziranga' },
  { label: 'Arunachal (Tawang & Ziro)', to: '/destinations/arunachal-pradesh-tawang-ziro' }
];

const PACKAGE_QUICK_LINKS = [
  { label: 'Sikkim & Darjeeling Grand (5N/6D)', to: '/packages/sikkim-darj-via-pelling-5n-6d' },
  { label: 'Darjeeling Heritage (4N/5D)', to: '/packages/darjeeling-4n-5d' },
  { label: 'Gangtok, Lachung & Lachen (6N/7D)', to: '/packages/gangtok-lachung-lachen' },
  { label: 'Bhutan Cultural Circuit (5N/6D)', to: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d' },
  { label: 'Dooars Wildlife Safari (3N/4D)', to: '/packages/dooars-tour-package-3n-4d' }
];

type DropdownId = 'destinations' | 'packages' | 'more' | null;

export const AtlasNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownId>(null);
  const [scrolled, setScrolled] = useState(false);
  const [lightBar, setLightBar] = useState(false);

  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const unlock = lockBodyScroll();
    return () => unlock();
  }, [mobileOpen]);

  useEffect(() => {
    const syncBarTheme = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const darkHero =
        document.getElementById('hero-stage') ||
        (document.querySelector('[data-header-theme="dark"]') as HTMLElement | null);
      if (!darkHero) {
        setLightBar(true);
        return;
      }
      setLightBar(darkHero.getBoundingClientRect().bottom <= 84);
    };
    syncBarTheme();
    const raf = window.requestAnimationFrame(syncBarTheme);
    window.addEventListener('scroll', syncBarTheme, { passive: true });
    window.addEventListener('resize', syncBarTheme, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', syncBarTheme);
      window.removeEventListener('resize', syncBarTheme);
    };
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenDropdown = (id: DropdownId) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenDropdown(id);
  };

  const handleScheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 140);
  };

  const isLight = lightBar || mobileOpen;
  const isActive = (prefix: string) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1 px-2.5 2xl:px-3.5 py-2 rounded-full text-[13px] 2xl:text-sm font-medium transition-colors whitespace-nowrap ${
      active
        ? isLight
          ? 'bg-[#162620] text-[#FAF8F3]'
          : 'bg-white/15 text-white'
        : isLight
          ? 'text-[#162620]/85 hover:text-[#C85A32] hover:bg-[#162620]/5'
          : 'text-[#F8F7F4]/90 hover:text-white hover:bg-white/10'
    }`;

  return (
    <header
      id="atlas-navbar"
      className={`fixed top-0 left-0 right-0 z-[95] transition-colors duration-200 ${
        isLight
          ? 'bg-[#FAF8F3]/95 backdrop-blur-md text-[#162620] border-b border-[#162620]/12 shadow-sm'
          : scrolled
            ? 'bg-[#0E1318]/92 backdrop-blur-md text-[#F8F7F4] border-b border-white/10 shadow-md'
            : 'bg-gradient-to-b from-[#0E1318]/90 via-[#0E1318]/65 to-transparent text-[#F8F7F4]'
      }`}
    >
      {/* Top Contact Utility Bar (Desktop) */}
      <div
        className={`hidden lg:block border-b text-xs ${
          isLight
            ? 'border-[#162620]/10 bg-[#F4F0E8]/80 text-[#4E5A55]'
            : 'border-white/10 bg-[#070A09]/55 text-[#F8F7F4]/75'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-6 h-8 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
            <span className="truncate">{COMPANY_INFO.address}</span>
          </span>
          <div className="flex items-center gap-5 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat}</span>
            </span>
            <a
              href={`tel:${COMPANY_INFO.phone_primary}`}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                isLight ? 'text-[#162620] hover:text-[#C85A32]' : 'text-[#E9D7B7] hover:text-white'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>{COMPANY_INFO.phone_display}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Primary Navigation Row */}
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-16 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88B4A] rounded-lg py-1"
          aria-label="MyTravelExpert Home"
        >
          <HorizonSeal size={32} variant={isLight ? 'dark' : 'light'} />
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-serif-display text-sm sm:text-xl font-semibold tracking-wider uppercase whitespace-nowrap">
              MYTRAVELEXPERT
            </span>
            <span
              className={`hidden 2xl:block text-[10px] tracking-[0.14em] uppercase mt-0.5 ${
                isLight ? 'text-[#4E5A55]' : 'text-[#E9D7B7]/85'
              }`}
            >
              Sikkim · Darjeeling · Bhutan · North East
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1"
          onMouseLeave={handleScheduleClose}
        >
          <Link to="/" className={linkClass(isActive('/'))}>
            Home
          </Link>

          {/* Destinations Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => handleOpenDropdown('destinations')}
            onFocus={() => handleOpenDropdown('destinations')}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenDropdown(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpenDropdown(null);
            }}
          >
            <Link
              to="/destinations"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'destinations'}
              className={linkClass(isActive('/destinations'))}
            >
              <span>Destinations</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </Link>
            {openDropdown === 'destinations' && (
              <div
                onMouseEnter={() => handleOpenDropdown('destinations')}
                className="absolute left-0 top-full pt-2 w-72 z-50"
              >
                <div className="rounded-2xl bg-[#FAF8F3] text-[#162620] border border-[#162620]/15 shadow-xl p-2 space-y-0.5">
                  {DESTINATION_QUICK_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="pt-1.5 mt-1 border-t border-[#162620]/10">
                    <Link
                      to="/destinations"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#C85A32] hover:bg-[#C85A32]/10"
                    >
                      View All 15 Destinations →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Tour Packages Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => handleOpenDropdown('packages')}
            onFocus={() => handleOpenDropdown('packages')}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenDropdown(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpenDropdown(null);
            }}
          >
            <Link
              to="/packages"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'packages'}
              className={linkClass(isActive('/packages'))}
            >
              <span>Tour Packages</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </Link>
            {openDropdown === 'packages' && (
              <div
                onMouseEnter={() => handleOpenDropdown('packages')}
                className="absolute left-0 top-full pt-2 w-80 z-50"
              >
                <div className="rounded-2xl bg-[#FAF8F3] text-[#162620] border border-[#162620]/15 shadow-xl p-2 space-y-0.5">
                  {PACKAGE_QUICK_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="pt-1.5 mt-1 border-t border-[#162620]/10">
                    <Link
                      to="/packages"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#C85A32] hover:bg-[#C85A32]/10"
                    >
                      View All 16 Tour Packages →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stays & Cabs / More Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => handleOpenDropdown('more')}
            onFocus={() => handleOpenDropdown('more')}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenDropdown(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpenDropdown(null);
            }}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'more'}
              onClick={() => setOpenDropdown((prev) => (prev === 'more' ? null : 'more'))}
              className={`${linkClass(isActive('/hotels') || isActive('/taxi') || isActive('/planner') || isActive('/magazine'))} cursor-pointer`}
            >
              <span>Hotels &amp; Cabs</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>
            {openDropdown === 'more' && (
              <div
                onMouseEnter={() => handleOpenDropdown('more')}
                className="absolute left-0 top-full pt-2 w-60 z-50"
              >
                <div className="rounded-2xl bg-[#FAF8F3] text-[#162620] border border-[#162620]/15 shadow-xl p-2 space-y-0.5">
                  <Link
                    to="/hotels"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32]"
                  >
                    Partner Hotels (6 Stays)
                  </Link>
                  <Link
                    to="/taxi"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32]"
                  >
                    Mountain Taxis &amp; Airport Transfers
                  </Link>
                  <Link
                    to="/planner"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32]"
                  >
                    Custom Trip Planner
                  </Link>
                  <Link
                    to="/magazine"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-3 py-2 rounded-xl text-sm text-[#162620] hover:bg-[#162620]/5 hover:text-[#C85A32]"
                  >
                    Travel Guides
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link to="/about" className={linkClass(isActive('/about'))}>
            About Us
          </Link>

          <Link to="/contact" className={linkClass(isActive('/contact'))}>
            Contact Us
          </Link>
        </nav>

        {/* Right Actions + Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to plan a Himalayan or North East holiday.')}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 sm:px-4 py-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() =>
              openQuickEnquiry({
                type: 'custom',
                title: 'Plan a Custom Trip',
                subtitle: 'Tell us your destination and travel dates for a quick callback or WhatsApp quote.'
              })
            }
            className="min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span className="sm:hidden">Enquire</span>
            <span className="hidden sm:inline">Enquire Now</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`xl:hidden min-h-[38px] min-w-[38px] p-2 rounded-xl border flex items-center justify-center cursor-pointer ${
              isLight
                ? 'border-[#162620]/20 text-[#162620] hover:bg-[#162620]/5'
                : 'border-white/25 text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Clean Slide-Down Menu */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#FAF8F3] text-[#162620] border-t border-[#162620]/12 shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="px-4 py-5 space-y-1.5">
            {[
              { label: 'Home', to: '/' },
              { label: 'Destinations (15 Places)', to: '/destinations' },
              { label: 'Meghalaya Travel Guide', to: '/destinations/meghalaya-shillong-cherrapunji' },
              { label: 'Tour Packages (16 Itineraries)', to: '/packages' },
              { label: 'Partner Hotels (6 Stays)', to: '/hotels' },
              { label: 'Mountain Taxis & Airport Transfers', to: '/taxi' },
              { label: 'Trip Planner', to: '/planner' },
              { label: 'Travel Guides', to: '/magazine' },
              { label: 'About Us', to: '/about' },
              { label: 'Contact Us', to: '/contact' }
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive(item.to)
                    ? 'bg-[#162620] text-[#FAF8F3]'
                    : 'text-[#162620] hover:bg-[#162620]/5'
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-4 mt-3 border-t border-[#162620]/12 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to enquire about a trip.')}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#15803D] text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enquire on WhatsApp</span>
              </a>
              <a
                href={`tel:${COMPANY_INFO.phone_primary}`}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#162620] text-[#FAF8F3] font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#E9D7B7]" />
                <span>Call {COMPANY_INFO.phone_display}</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
