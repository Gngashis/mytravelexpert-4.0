import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Car,
  Bookmark,
  ArrowUpRight,
  Trash2,
  ShieldCheck,
  MessageCircle,
  X
} from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { getSavedPlaces, toggleSavedPlace, SavedPlaceItem } from '../../data/storage';

interface DrawerNavItem {
  index: string;
  label: string;
  sublabel: string;
  path: string;
  previewImage: string;
  previewBadge: string;
  previewCoords: string;
}

const DRAWER_ITEMS: DrawerNavItem[] = [
  {
    index: '01',
    label: 'Destinations',
    sublabel: '15 Himalayan Hubs · Sikkim, Darjeeling, Bhutan & Northeast',
    path: '/destinations',
    previewImage: '/images/himalayas/darjeeling.jpg',
    previewBadge: 'Sikkim, Darjeeling, Bhutan & Northeast',
    previewCoords: '27.3389° N · 88.6065° E · 15 GUIDES'
  },
  {
    index: '02',
    label: 'Tour Packages',
    sublabel: '16 Fixed Itineraries · Curated 2N/3D to 6N/7D Circuits',
    path: '/packages',
    previewImage: '/images/himalayas/sikkim.jpg',
    previewBadge: '2N/3D to 6N/7D Curated Tours',
    previewCoords: 'IXB / NJP / PBH GATEWAYS · 16 TOURS'
  },
  {
    index: '03',
    label: 'Hotels & Stays',
    sublabel: '6 Partner Properties · Gangtok, Darjeeling, Pelling & Namchi',
    path: '/hotels',
    previewImage: '/images/himalayas/pelling.jpg',
    previewBadge: 'Partner Mountain Stays',
    previewCoords: 'GANGTOK · DARJEELING · PELLING · NAMCHI'
  },
  {
    index: '04',
    label: 'Taxi & Mountain Fleet',
    sublabel: '17 Vehicles · SUVs, Crysta, Fortuner, Tempo Traveller & Bikes',
    path: '/taxi',
    previewImage: '/images/himalayas/zuluk.jpg',
    previewBadge: 'Bagdogra (IXB), Siliguri, Gangtok & Thimphu',
    previewCoords: 'CHAUFFEURED MOUNTAIN TRANSFERS'
  },
  {
    index: '05',
    label: 'Travel Studio & Planner',
    sublabel: 'Interactive Day-by-Day Itinerary Builder & AI Photo Studio',
    path: '/planner',
    previewImage: '/images/himalayas/bhutan.jpg',
    previewBadge: 'Interactive Route & Itinerary Studio',
    previewCoords: 'CUSTOM DAY-BY-DAY CIRCUIT DESIGN'
  },
  {
    index: '06',
    label: 'Travel Magazine',
    sublabel: 'Sikkim & Darjeeling 2026 Guides + Silk Route Dispatches',
    path: '/magazine',
    previewImage: '/images/himalayas/darjeeling_train.jpg',
    previewBadge: 'Eastern Himalayan Field Guides',
    previewCoords: 'ALTITUDES · SEASONS · TOP 10 LANDMARKS'
  },
  {
    index: '07',
    label: 'Contact & Bagdogra Desk',
    sublabel: 'Bagdogra M.E.S. Colony · +91 8001247778 · Mon–Sat 8AM–8PM',
    path: '/contact',
    previewImage: '/images/himalayas/punakha.jpg',
    previewBadge: 'Corporate Office · Bagdogra 734014',
    previewCoords: '26.6986° N · 88.3117° E · IST UTC+5:30'
  }
];

const DISCOVER_ROWS = [
  {
    title: 'Darjeeling & Heritage Tea',
    sub: 'Tiger Hill · Toy Train · Kurseong · Mirik',
    badge: 'Featured · Darjeeling Hills',
    captionTitle: 'Queen of the Himalayas (6,700 ft)',
    captionSub: '6 curated circuits · Bespoke Quotes',
    image: '/images/himalayas/darjeeling_train.jpg',
    path: '/destinations/darjeeling-queen-of-the-himalayas'
  },
  {
    title: 'Sikkim Glacial & Alpine',
    sub: 'Gangtok · Lachung · Lachen · Pelling',
    badge: 'Featured · North & West Sikkim',
    captionTitle: 'Gurudongmar & Tsomgo Corridors',
    captionSub: '11 curated circuits · Bespoke Quotes',
    image: '/images/himalayas/sikkim.jpg',
    path: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk'
  },
  {
    title: 'Kingdom of Bhutan',
    sub: 'Paro Taktsang · Thimphu · Punakha Dzong',
    badge: 'Cross-Border · Royal Bhutan',
    captionTitle: 'Paro, Thimphu & Punakha Fortresses',
    captionSub: '3 curated circuits · Bespoke Quotes',
    image: '/images/himalayas/bhutan.jpg',
    path: '/destinations/thimphu-paro-punakha'
  },
  {
    title: 'Old Silk Route & Dooars',
    sub: 'Zuluk 32 Hairpins · Jaldapara · Gorumara',
    badge: 'Expedition · Silk Route & Foothills',
    captionTitle: 'Zuluk Switchbacks & Rhino Reserves',
    captionSub: '3N/4D to 5N/6D · Bespoke Quotes',
    image: '/images/himalayas/zuluk.jpg',
    path: '/destinations/zuluk-silk-route-adventure-himalayan-views'
  }
];

type AtlasPanelId = 'discover' | 'journeys' | 'regions';
const PANEL_ORDER: AtlasPanelId[] = ['discover', 'journeys', 'regions'];
const PANEL_DIMS: Record<AtlasPanelId, { w: number; h: number }> = {
  discover: { w: 664, h: 358 },
  journeys: { w: 460, h: 312 },
  regions: { w: 256, h: 244 }
};

export const AtlasNavbar: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [istTime, setIstTime] = useState<{ hours: string; minutes: string }>({ hours: '10', minutes: '30' });
  const [colonVisible, setColonVisible] = useState(true);
  const [savedItems, setSavedItems] = useState<SavedPlaceItem[]>([]);
  const [scrolled, setScrolled] = useState(false);

  // Original atlas-nav (#01) morphing dropdown state
  const [activePanel, setActivePanel] = useState<AtlasPanelId | null>(null);
  const [prevPanel, setPrevPanel] = useState<AtlasPanelId | null>(null);
  const [ddX, setDdX] = useState<number>(180);
  const [discoverImgIdx, setDiscoverImgIdx] = useState<number>(0);
  const headerRef = React.useRef<HTMLElement | null>(null);
  const triggerRefs = React.useRef<Record<AtlasPanelId, HTMLButtonElement | null>>({
    discover: null,
    journeys: null,
    regions: null
  });
  const closeTimerRef = React.useRef<number | null>(null);

  const openAtlasPanel = (id: AtlasPanelId) => {
    if (drawerOpen) return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const headerEl = headerRef.current;
    const btnEl = triggerRefs.current[id];
    if (headerEl && btnEl) {
      const barRect = headerEl.getBoundingClientRect();
      const btnRect = btnEl.getBoundingClientRect();
      const { w } = PANEL_DIMS[id];
      const ideal = btnRect.left - barRect.left + btnRect.width / 2 - w / 2;
      const clamped = Math.max(16, Math.min(ideal, barRect.width - w - 16));
      setDdX(Math.round(clamped));
    }
    if (activePanel && activePanel !== id) {
      setPrevPanel(activePanel);
    }
    setActivePanel(id);
  };

  const scheduleCloseAtlasPanel = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setPrevPanel(null);
      setActivePanel(null);
    }, 130);
  };

  const cancelCloseAtlasPanel = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const location = useLocation();
  const navigate = useNavigate();

  // Close drawers on route change
  useEffect(() => {
    setDrawerOpen(false);
    setSavedDrawerOpen(false);
    setActivePanel(null);
    setPrevPanel(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // Automatically close active desktop dropdowns whenever Mega-Drawer opens
  useEffect(() => {
    if (drawerOpen) {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setActivePanel(null);
      setPrevPanel(null);
    }
  }, [drawerOpen]);

  // Live IST Clock (Reused from atlas-nav #01 clock engine)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);
      const h = parts.find((p) => p.type === 'hour')?.value || '12';
      const m = parts.find((p) => p.type === 'minute')?.value || '00';
      setIstTime({ hours: h, minutes: m });
      setColonVisible((prev) => !prev);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Scroll detector & Escape key handler
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSavedDrawerOpen(false);
        setActivePanel(null);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Sync saved places from storage
  useEffect(() => {
    const sync = () => setSavedItems(getSavedPlaces());
    sync();
    window.addEventListener('mte-saved-updated', sync);
    return () => window.removeEventListener('mte-saved-updated', sync);
  }, []);

  const activePreview = hoveredIdx !== null ? DRAWER_ITEMS[hoveredIdx] : DRAWER_ITEMS[0];

  const handleExportSavedToWhatsApp = () => {
    if (savedItems.length === 0) return;
    const listText = savedItems.map((it, i) => `${i + 1}. [${it.kind.toUpperCase()}] ${it.title} (${it.priceLabel})`).join('\n');
    const url = buildWhatsAppUrl(
      `Hello MyTravelExpert! Here is my saved Himalayan shortlist (${savedItems.length} items):\n\n${listText}\n\nPlease share availability and a combined quote.`
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Helper to calculate exact transition state for morphing panels (fixes blank content)
  const getPanelState = (panelId: AtlasPanelId): string => {
    if (activePanel === panelId) return 'active';
    if (prevPanel === panelId && activePanel) {
      return PANEL_ORDER.indexOf(activePanel) > PANEL_ORDER.indexOf(panelId)
        ? 'exit-left'
        : 'exit-right';
    }
    return 'idle';
  };

  const isDarkHeroRoute = location.pathname === '/';

  return (
    <>
      {/* Pinned Top Header Bar (z-index: 60 — Reused from atlas-nav #01 with non-overlapping 3-zone geometry) */}
      <header
        id="atlas-navbar"
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-60 transition-all duration-500 ${
          drawerOpen
            ? 'bg-[#0F2922]/98 border-b border-[#FBF9F4]/12 py-3 sm:py-3.5'
            : scrolled || activePanel || !isDarkHeroRoute
              ? 'bg-[#0F2922]/95 backdrop-blur-xl border-b border-[#FBF9F4]/12 py-2.5 sm:py-3 shadow-lg'
              : 'bg-gradient-to-b from-[#0F2922]/95 via-[#0F2922]/75 to-[#0F2922]/25 backdrop-blur-sm py-3 sm:py-3.5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-2 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-3 relative w-full">
          {/* Left: Atlas Menu Trigger + Morphing Dropdown Triggers */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (closeTimerRef.current) {
                  window.clearTimeout(closeTimerRef.current);
                  closeTimerRef.current = null;
                }
                setActivePanel(null);
                setPrevPanel(null);
                setSavedDrawerOpen(false);
                setDrawerOpen((prev) => !prev);
              }}
              aria-expanded={drawerOpen}
              aria-label="Toggle Atlas Navigation Drawer"
              className={`min-h-[38px] sm:min-h-[44px] px-2 sm:px-4 rounded-lg border flex items-center gap-1 sm:gap-2 text-xs sm:text-sm uppercase tracking-[0.08em] sm:tracking-[0.12em] font-semibold transition-all duration-300 cursor-pointer shrink-0 ${
                drawerOpen
                  ? 'bg-[#D96B27] border-[#D96B27] text-[#0F2922] font-bold shadow'
                  : 'bg-[#FBF9F4]/10 border-[#FBF9F4]/25 text-[#FBF9F4] hover:border-[#D96B27] hover:bg-[#FBF9F4]/15'
              }`}
            >
              <span
                className="relative w-3.5 h-3.5 flex items-center justify-center transition-transform duration-300 shrink-0"
                style={{ transform: drawerOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}
              >
                <span className="absolute w-3.5 h-[1.5px] bg-current" />
                <span className="absolute h-3.5 w-[1.5px] bg-current" />
              </span>
              <span>{drawerOpen ? 'Close' : 'Menu'}</span>
            </button>

            <nav
              className="hidden xl:flex items-center gap-1 text-[14.5px] font-medium text-[#FBF9F4]/95"
              onMouseLeave={scheduleCloseAtlasPanel}
            >
              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.discover = el;
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'discover' && !drawerOpen}
                onMouseEnter={() => openAtlasPanel('discover')}
                onClick={() => navigate('/destinations')}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === ' ') {
                    e.preventDefault();
                    openAtlasPanel('discover');
                  }
                }}
                className={`min-h-[44px] px-2.5 py-2 rounded-md inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                  activePanel === 'discover' && !drawerOpen
                    ? 'bg-[#FBF9F4]/12 text-[#FBF9F4]'
                    : 'text-[#FBF9F4]/85 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/8'
                }`}
              >
                <span>Discover</span>
                <svg
                  className={`w-2.5 h-2.5 transition-transform duration-300 ${
                    activePanel === 'discover' && !drawerOpen ? 'rotate-180 opacity-100' : 'opacity-55'
                  }`}
                  viewBox="0 0 10 10"
                  fill="none"
                >
                  <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.journeys = el;
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'journeys' && !drawerOpen}
                onMouseEnter={() => openAtlasPanel('journeys')}
                onClick={() => navigate('/packages')}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === ' ') {
                    e.preventDefault();
                    openAtlasPanel('journeys');
                  }
                }}
                className={`min-h-[44px] px-2.5 py-2 rounded-md inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                  activePanel === 'journeys' && !drawerOpen
                    ? 'bg-[#FBF9F4]/12 text-[#FBF9F4]'
                    : 'text-[#FBF9F4]/85 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/8'
                }`}
              >
                <span>Journeys</span>
                <svg
                  className={`w-2.5 h-2.5 transition-transform duration-300 ${
                    activePanel === 'journeys' && !drawerOpen ? 'rotate-180 opacity-100' : 'opacity-55'
                  }`}
                  viewBox="0 0 10 10"
                  fill="none"
                >
                  <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.regions = el;
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'regions' && !drawerOpen}
                onMouseEnter={() => openAtlasPanel('regions')}
                onClick={() => navigate('/hotels')}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === ' ') {
                    e.preventDefault();
                    openAtlasPanel('regions');
                  }
                }}
                className={`min-h-[44px] px-2.5 py-2 rounded-md inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                  activePanel === 'regions' && !drawerOpen
                    ? 'bg-[#FBF9F4]/12 text-[#FBF9F4]'
                    : 'text-[#FBF9F4]/85 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/8'
                }`}
              >
                <span>Stays &amp; Fleet</span>
                <svg
                  className={`w-2.5 h-2.5 transition-transform duration-300 ${
                    activePanel === 'regions' && !drawerOpen ? 'rotate-180 opacity-100' : 'opacity-55'
                  }`}
                  viewBox="0 0 10 10"
                  fill="none"
                >
                  <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <Link
                to="/planner"
                onMouseEnter={scheduleCloseAtlasPanel}
                className="min-h-[44px] inline-flex items-center px-2.5 py-2 rounded-md text-[#FBF9F4]/85 hover:text-[#00C4B4] transition-colors whitespace-nowrap"
              >
                Planner
              </Link>
              <Link
                to="/magazine"
                onMouseEnter={scheduleCloseAtlasPanel}
                className="min-h-[44px] inline-flex items-center px-2.5 py-2 rounded-md text-[#FBF9F4]/85 hover:text-[#00C4B4] transition-colors whitespace-nowrap"
              >
                Stories
              </Link>
            </nav>
          </div>

          {/* Center: Brand Wordmark Lockup (Protected with responsive scaling so it never collides on mobile) */}
          <Link
            to="/"
            className="flex flex-col items-center text-center group shrink-0 px-1 sm:px-2 min-w-0"
            aria-label="MyTravelExpert Home"
          >
            <span className="font-serif-display text-xs sm:text-lg md:text-2xl font-semibold tracking-[0.06em] sm:tracking-[0.18em] uppercase text-[#FBF9F4] group-hover:text-[#D96B27] transition-colors leading-none whitespace-nowrap block">
              MYTRAVELEXPERT
            </span>
            <span className="hidden 2xl:block font-mono-tech text-[10px] xl:text-[11px] tracking-[0.16em] uppercase text-[#D96B27] mt-1 whitespace-nowrap font-medium">
              {COMPANY_INFO.tagline} · IXB / SIKKIM / BHUTAN
            </span>
          </Link>

          {/* Right: Live IST Clock + Saved Shortlist + Primary CTA */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <div className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FBF9F4]/10 border border-[#FBF9F4]/20 font-mono-tech text-xs text-[#FBF9F4] whitespace-nowrap font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-[#FBF9F4]/80">IXB</span>
              <span className="text-[#FBF9F4] font-bold">
                {istTime.hours}
                <span className={colonVisible ? 'opacity-100' : 'opacity-25'}>:</span>
                {istTime.minutes}
              </span>
              <span className="text-[#D96B27] font-semibold">IST</span>
            </div>

            {/* Saved Shortlist Button (Place Saver #17 integration) */}
            <button
              type="button"
              onClick={() => {
                setActivePanel(null);
                setPrevPanel(null);
                setDrawerOpen(false);
                setSavedDrawerOpen(true);
              }}
              className="flex relative min-w-[34px] sm:min-w-[44px] min-h-[38px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg bg-[#FBF9F4]/10 border border-[#FBF9F4]/20 text-[#FBF9F4] hover:border-[#D96B27] transition-all items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0"
              title="Saved Himalayan Shortlist"
              aria-label="Open saved places shortlist"
            >
              <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D96B27]" />
              <span className="text-[11px] sm:text-sm font-mono-tech font-bold">{savedItems.length}</span>
            </button>

            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! I want to plan a Darjeeling, Sikkim or Bhutan trip.')}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden 2xl:flex min-h-[44px] px-3.5 rounded-lg bg-emerald-600/30 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-600/40 transition-all items-center gap-1.5 text-xs sm:text-sm font-semibold shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp</span>
            </a>

            <Link
              to="/planner"
              className="min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[#D96B27] hover:bg-[#d88c59] text-[#0F2922] font-bold text-[11px] sm:text-sm uppercase tracking-[0.04em] sm:tracking-[0.12em] flex items-center justify-center gap-1 sm:gap-1.5 transition-all shadow-md shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span>Book Now</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>
        </div>

        {/* Original atlas-nav (#01) Morphing Dropdown Container (.atlas-dd) */}
        <div
          className={`atlas-dd hidden xl:block ${activePanel && !drawerOpen ? 'open' : ''}`}
          style={
            {
              '--x': `${ddX}px`,
              '--w': `${activePanel ? PANEL_DIMS[activePanel].w : 664}px`,
              '--h': `${activePanel ? PANEL_DIMS[activePanel].h : 358}px`
            } as React.CSSProperties
          }
          onMouseEnter={cancelCloseAtlasPanel}
          onMouseLeave={scheduleCloseAtlasPanel}
        >
          {/* PANEL A: DISCOVER (664x358 — 4 rows + 4 crossfading blurred/scaled Himalayan photos) */}
          <div
            data-state={getPanelState('discover')}
            className={`atlas-panel w-[664px] h-[358px] grid grid-cols-[236px_1fr] ${
              activePanel === 'discover' && !drawerOpen
                ? 'active'
                : prevPanel === 'discover' && activePanel
                  ? PANEL_ORDER.indexOf(activePanel) > PANEL_ORDER.indexOf('discover')
                    ? 'exit-left'
                    : 'exit-right'
                  : ''
            }`}
          >
            <div className="p-3.5 pr-2.5 flex flex-col justify-between border-r border-white/10">
              <div className="text-xs tracking-[0.12em] uppercase text-white/50 px-2.5 pt-1.5 pb-1 font-semibold">
                Corridors
              </div>
              <div className="flex flex-col gap-0.5">
                {DISCOVER_ROWS.map((row, idx) => {
                  const isRowActive = discoverImgIdx === idx;
                  return (
                    <Link
                      key={row.path}
                      to={row.path}
                      onMouseEnter={() => setDiscoverImgIdx(idx)}
                      onClick={() => setActivePanel(null)}
                      className={`group flex items-center justify-between px-2.5 py-2.5 rounded-lg transition-colors ${
                        isRowActive ? 'bg-white/8' : 'hover:bg-white/6'
                      }`}
                    >
                      <div>
                        <div className="text-[14.5px] font-medium text-white/95 tracking-[-0.01em] flex items-center gap-2">
                          <span>{row.title}</span>
                        </div>
                        <div className="text-xs text-white/60 mt-0.5">{row.sub}</div>
                      </div>
                      <span
                        className={`text-xs transition-all duration-200 ${
                          isRowActive
                            ? 'opacity-100 translate-x-0 text-white/80'
                            : 'opacity-0 -translate-x-1 text-white/40'
                        }`}
                      >
                        →
                      </span>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-1 pt-2.5 px-2.5 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                <span>15 verified hubs</span>
                <Link
                  to="/destinations"
                  onClick={() => setActivePanel(null)}
                  className="text-white/90 hover:text-[#D96B27] font-medium transition-colors py-1"
                >
                  Explore all →
                </Link>
              </div>
            </div>

            <div className="atlas-d-media">
              {DISCOVER_ROWS.map((row, idx) => (
                <img
                  key={row.image}
                  src={row.image}
                  alt={row.title}
                  className={`atlas-d-img ${discoverImgIdx === idx ? 'is-active active' : ''}`}
                />
              ))}
              <div className="absolute top-3.5 right-3.5 z-10 px-2.5 py-1 rounded-full text-xs tracking-[0.08em] uppercase text-white font-semibold bg-black/55 backdrop-blur-md border border-white/20">
                {DISCOVER_ROWS[discoverImgIdx].badge}
              </div>
              <div className="absolute left-4 right-4 bottom-3.5 z-10 flex items-end justify-between">
                <div>
                  <div className="font-serif-display text-2xl tracking-[-0.015em] text-white leading-tight">
                    {DISCOVER_ROWS[discoverImgIdx].captionTitle}
                  </div>
                  <div className="text-xs sm:text-[13px] text-white/80 mt-0.5">
                    {DISCOVER_ROWS[discoverImgIdx].captionSub}
                  </div>
                </div>
                <Link
                  to={DISCOVER_ROWS[discoverImgIdx].path}
                  onClick={() => setActivePanel(null)}
                  className="text-xs sm:text-sm font-medium text-white px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 hover:bg-white/30 transition-colors"
                >
                  View →
                </Link>
              </div>
            </div>
          </div>

          {/* PANEL B: JOURNEYS (460x312 — 2 zoom photo cards from atlas-nav #01) */}
          <div
            data-state={getPanelState('journeys')}
            className={`atlas-panel w-[460px] h-[312px] p-4 flex flex-col justify-between ${
              activePanel === 'journeys' && !drawerOpen
                ? 'active'
                : prevPanel === 'journeys' && activePanel
                  ? PANEL_ORDER.indexOf(activePanel) > PANEL_ORDER.indexOf('journeys')
                    ? 'exit-left'
                    : 'exit-right'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-xs tracking-[0.12em] uppercase text-white/60 font-semibold">
                Curated 2026 — 16 Fixed Circuits
              </span>
              <Link
                to="/packages"
                onClick={() => setActivePanel(null)}
                className="text-xs sm:text-sm font-medium text-white/90 hover:text-[#D96B27] transition-colors py-1"
              >
                All journeys →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              <Link
                to="/packages"
                onClick={() => setActivePanel(null)}
                className="group relative rounded-[9px] overflow-hidden border border-white/10 flex flex-col justify-end p-3.5"
              >
                <img
                  src="/images/himalayas/lachung.jpg"
                  alt="Small Group Expeditions"
                  className="absolute inset-0 w-full h-full object-cover brightness-90 group-hover:scale-105 group-hover:brightness-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e]/90 via-[#080a0e]/25 to-transparent" />
                <span className="relative z-10 text-xs tracking-[0.1em] uppercase text-white/80 font-medium">
                  Sikkim · Darjeeling
                </span>
                <span className="relative z-10 font-serif-display text-xl text-white leading-tight mt-0.5">
                  Alpine &amp; Glacial Loops
                </span>
                <span className="relative z-10 text-xs sm:text-[13px] text-white/75 mt-0.5">
                  2N/3D to 6N/7D · Bespoke Circuits
                </span>
              </Link>

              <Link
                to="/packages/bhutan-phuentsholing-thimphu-paro-5n-6d"
                onClick={() => setActivePanel(null)}
                className="group relative rounded-[9px] overflow-hidden border border-white/10 flex flex-col justify-end p-3.5"
              >
                <img
                  src="/images/himalayas/punakha.jpg"
                  alt="Kingdom of Bhutan"
                  className="absolute inset-0 w-full h-full object-cover brightness-90 group-hover:scale-105 group-hover:brightness-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e]/90 via-[#080a0e]/25 to-transparent" />
                <span className="relative z-10 text-xs tracking-[0.1em] uppercase text-white/80 font-medium">
                  Cross-Border · Royal Bhutan
                </span>
                <span className="relative z-10 font-serif-display text-xl text-white leading-tight mt-0.5">
                  Paro, Thimphu &amp; Dzongs
                </span>
                <span className="relative z-10 text-xs sm:text-[13px] text-white/75 mt-0.5">
                  3N/4D to 5N/6D · Permit Included
                </span>
              </Link>
            </div>
          </div>

          {/* PANEL C: STAYS & FLEET (256x244 — compact list from atlas-nav #01) */}
          <div
            data-state={getPanelState('regions')}
            className={`atlas-panel w-[256px] h-[244px] p-3 flex flex-col justify-between ${
              activePanel === 'regions' && !drawerOpen
                ? 'active'
                : prevPanel === 'regions' && activePanel
                  ? PANEL_ORDER.indexOf(activePanel) > PANEL_ORDER.indexOf('regions')
                    ? 'exit-left'
                    : 'exit-right'
                  : ''
            }`}
          >
            <div className="text-xs tracking-[0.12em] uppercase text-white/50 px-2.5 pt-1 pb-1 font-semibold">
              Hospitality &amp; Transit
            </div>
            <Link
              to="/hotels"
              onClick={() => setActivePanel(null)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-white/90 hover:bg-white/6 hover:text-white transition-colors"
            >
              <span>Partner Hotels &amp; Resorts</span>
              <span className="text-xs text-white/60 font-mono-tech">06</span>
            </Link>
            <Link
              to="/taxi"
              onClick={() => setActivePanel(null)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-white/90 hover:bg-white/6 hover:text-white transition-colors"
            >
              <span>Mountain Taxi Fleet</span>
              <span className="text-xs text-white/60 font-mono-tech">17</span>
            </Link>
            <Link
              to="/planner"
              onClick={() => setActivePanel(null)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-white/90 hover:bg-white/6 hover:text-white transition-colors"
            >
              <span>Travel Studio &amp; Planner</span>
              <span className="text-xs text-[#D96B27] font-mono-tech font-bold">AI</span>
            </Link>
            <Link
              to="/contact"
              onClick={() => setActivePanel(null)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-white/90 hover:bg-white/6 hover:text-white transition-colors"
            >
              <span>Bagdogra (IXB) Desk</span>
              <span className="text-xs text-[#D96B27] font-mono-tech">Mon–Sat 8AM–8PM</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Viewport Expandable Mega-Drawer (Reused from atlas-nav #01) */}
      <div
        aria-hidden={!drawerOpen}
        inert={!drawerOpen ? true : undefined}
        className={`fixed inset-0 z-55 bg-[#0F2922] text-[#FBF9F4] transition-transform duration-650 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto ${
          drawerOpen ? 'translate-y-0 pointer-events-auto' : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-24 pb-12 min-h-screen flex flex-col justify-between">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start my-auto">
            {/* Left 7 Columns: Numbered Navigation Links with Sibling-Dimming Hover */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#FBF9F4]/10 font-mono-tech text-xs uppercase tracking-[0.20em] text-[#EAE5DC]/80 font-medium">
                <span>Directory · 01 — 07</span>
                <span>Eastern Himalayas &amp; Bhutan</span>
              </div>

              <div
                className="flex flex-col divide-y divide-[#FBF9F4]/8"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {DRAWER_ITEMS.map((item, idx) => {
                  const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onClick={() => setDrawerOpen(false)}
                      className={`group py-4 sm:py-5 flex items-center justify-between gap-4 transition-all duration-300 ${
                        isDimmed ? 'opacity-35' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span className="font-mono-tech text-sm text-[#D96B27] font-bold tracking-widest">
                          {item.index}
                        </span>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-serif-display text-2xl sm:text-4xl font-normal tracking-tight text-[#FBF9F4] group-hover:translate-x-3 transition-transform duration-300 inline-block">
                              {item.label}
                            </span>
                            {isActive && (
                              <span className="px-2.5 py-0.5 text-xs font-mono-tech uppercase bg-[#D96B27]/20 text-[#D96B27] border border-[#D96B27]/40 rounded font-semibold">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-sm sm:text-base text-[#EAE5DC]/80 mt-1">
                            {item.sublabel}
                          </p>
                        </div>
                      </div>
                      <span className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full border border-[#FBF9F4]/15 flex items-center justify-center group-hover:bg-[#D96B27] group-hover:border-[#D96B27] group-hover:text-[#0F2922] transition-all shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Bottom Left: Verified Office & Admin Link */}
              <div className="mt-8 pt-6 border-t border-[#FBF9F4]/10 flex flex-wrap items-center justify-between gap-4 text-sm text-[#EAE5DC]/85">
                <div className="flex flex-col gap-1">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#D96B27] font-semibold">
                    {COMPANY_INFO.office_label} · {COMPANY_INFO.operating_hours.mon_sat} (Sun Closed)
                  </span>
                  <span>{COMPANY_INFO.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to="/terms"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[44px] px-3.5 py-2 rounded border border-[#FBF9F4]/15 hover:border-[#D96B27] transition-colors inline-flex items-center font-medium"
                  >
                    Terms &amp; Refund Policy
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[44px] px-3.5 py-2 rounded bg-[#FBF9F4]/8 border border-[#D96B27]/40 text-[#D96B27] hover:bg-[#D96B27] hover:text-[#0F2922] transition-colors inline-flex items-center gap-1.5 font-mono-tech font-semibold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Bagdogra Desk</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Dynamic Crossfading Preview + 2 Promo Cards (Reused from atlas-nav #01) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-16/10 w-full rounded-xl overflow-hidden border border-[#FBF9F4]/15 bg-[#131B24]">
                <img
                  key={activePreview.previewImage}
                  src={activePreview.previewImage}
                  alt={activePreview.previewBadge}
                  className="w-full h-full object-cover transition-all duration-500 scale-102"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922] via-transparent to-black/30" />
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full liquid-glass text-xs font-mono-tech uppercase tracking-wider text-[#FBF9F4] font-medium">
                    {activePreview.previewBadge}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#0F2922]/80 text-xs font-mono-tech text-[#D96B27] border border-[#D96B27]/30">
                    {activePreview.previewCoords}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-serif-display text-2xl text-[#FBF9F4]">
                    {activePreview.label}
                  </p>
                  <p className="text-sm text-[#EAE5DC]/85 mt-0.5">{activePreview.sublabel}</p>
                </div>
              </div>

              {/* Dual Promo Strip from atlas-nav (#01) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/packages/gangtok-lachung-lachen');
                  }}
                  className="group relative rounded-xl overflow-hidden border border-[#FBF9F4]/12 bg-[#131B24] p-4 flex flex-col justify-between min-h-[145px] cursor-pointer hover:border-[#D96B27] transition-all"
                >
                  <img
                    src="/images/himalayas/lachen.jpg"
                    alt="North Sikkim Expedition"
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono-tech text-xs uppercase tracking-widest px-2.5 py-1 rounded bg-[#D96B27] text-[#0F2922] font-bold">
                      Featured 6N/7D
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#FBF9F4]" />
                  </div>
                  <div className="relative z-10 mt-6">
                    <p className="font-serif-display text-lg text-[#FBF9F4] leading-snug">
                      Sikkim 6N-7D (Gangtok–Lachung–Lachen)
                    </p>
                    <p className="font-mono-tech text-xs sm:text-[13px] text-[#00C4B4] mt-0.5 font-medium">
                      Bespoke Himalayan Circuit
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/taxi');
                  }}
                  className="group relative rounded-xl overflow-hidden border border-[#FBF9F4]/12 bg-[#131B24] p-4 flex flex-col justify-between min-h-[145px] cursor-pointer hover:border-[#D96B27] transition-all"
                >
                  <img
                    src="/images/himalayas/zuluk.jpg"
                    alt="IXB & NJP Transfers"
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono-tech text-xs uppercase tracking-widest px-2.5 py-1 rounded bg-[#FBF9F4]/20 text-[#FBF9F4] font-semibold">
                      17 Mountain Vehicles
                    </span>
                    <Car className="w-4 h-4 text-[#D96B27]" />
                  </div>
                  <div className="relative z-10 mt-6">
                    <p className="font-serif-display text-lg text-[#FBF9F4] leading-snug">
                      IXB Airport &amp; NJP Rail Transfers
                    </p>
                    <p className="font-mono-tech text-xs sm:text-[13px] text-[#EAE5DC]/85 mt-0.5">
                      Innova Crysta · Fortuner · Hiace
                    </p>
                  </div>
                </div>
              </div>

              {/* Mobile Shortlist Drawer Trigger */}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setSavedDrawerOpen(true);
                }}
                className="w-full mt-4 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D96B27]/15 border border-[#D96B27]/30 text-[#D96B27] hover:bg-[#D96B27]/25 flex items-center justify-between font-mono-tech text-sm font-semibold uppercase tracking-wider cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#D96B27]" />
                  <span>Saved Himalayan Shortlist</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D96B27] text-[#0F2922] font-bold text-xs">
                  {savedItems.length} Saved
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Places Slide-Over Drawer (Place Saver #17 integration) */}
      {savedDrawerOpen && (
        <div className="fixed inset-0 z-70 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0F2922] text-[#FBF9F4] h-full border-l border-[#FBF9F4]/15 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#FBF9F4]/12">
                <div>
                  <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#D96B27] font-semibold">
                    Place Saver Shortlist
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-3xl">Saved Himalayan Places ({savedItems.length})</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(false)}
                  className="min-w-[44px] min-h-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/20 cursor-pointer flex items-center justify-center text-[#FBF9F4]"
                  aria-label="Close saved shortlist drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {savedItems.length === 0 ? (
                <div className="py-16 text-center text-[#EAE5DC]/70">
                  <Bookmark className="w-10 h-10 mx-auto mb-3 text-[#D96B27]/70" />
                  <p className="text-base font-medium">Your shortlist is empty.</p>
                  <p className="text-sm mt-1">
                    Tap the Bookmark icon on any destination, tour package, hotel, or vehicle to save it here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {savedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[#FBF9F4]/6 border border-[#FBF9F4]/12"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-16 h-16 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-mono-tech uppercase text-[#D96B27] font-semibold">
                          {item.kind}
                        </span>
                        <Link
                          to={item.slugOrLink}
                          onClick={() => setSavedDrawerOpen(false)}
                          className="block text-sm sm:text-base font-medium text-[#FBF9F4] truncate hover:text-[#D96B27]"
                        >
                          {item.title}
                        </Link>
                        <span className="text-xs sm:text-sm font-mono-tech text-[#EAE5DC]/85">{item.priceLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSavedPlace(item)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#EAE5DC]/50 hover:text-rose-400 cursor-pointer"
                        title="Remove"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#FBF9F4]/12 space-y-2.5">
              {savedItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportSavedToWhatsApp}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#D96B27] text-[#0F2922] font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Shortlist to WhatsApp Desk</span>
                </button>
              )}
              <Link
                to="/planner"
                onClick={() => setSavedDrawerOpen(false)}
                className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#FBF9F4]/10 hover:bg-[#FBF9F4]/15 text-[#FBF9F4] text-sm uppercase tracking-wider flex items-center justify-center gap-2 font-medium"
              >
                <Compass className="w-4 h-4 text-[#D96B27]" />
                <span>Open Travel Studio &amp; Planner</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
