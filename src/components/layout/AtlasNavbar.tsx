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
  X,
  Sparkles,
  Map,
  Search
} from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { getSavedPlaces, toggleSavedPlace, SavedPlaceItem } from '../../data/storage';
import { HorizonSeal } from '../brand/HorizonSeal';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { MagneticControl } from '../motion/MagneticControl';
import { UnifiedSearchModal } from '../search/UnifiedSearchModal';
import { isTactileAudioEnabled, setTactileAudioEnabled, triggerTactileFeedback } from '../../utils/tactileFeedback';
import { LiveIstClock } from '../common/LiveIstClock';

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
    sublabel: '16 Curated Circuits · 2N/3D to 6N/7D Bespoke Itineraries',
    path: '/packages',
    previewImage: '/images/himalayas/sikkim.jpg',
    previewBadge: '2N/3D to 6N/7D Curated Tours',
    previewCoords: 'IXB / NJP / PBH GATEWAYS · 16 TOURS'
  },
  {
    index: '03',
    label: 'Partner Stays',
    sublabel: '6 Verified Properties · Gangtok, Darjeeling, Pelling & Namchi',
    path: '/hotels',
    previewImage: '/images/himalayas/pelling.jpg',
    previewBadge: 'Verified Partner Stays',
    previewCoords: 'GANGTOK · DARJEELING · PELLING · NAMCHI'
  },
  {
    index: '04',
    label: 'Mountain Fleet',
    sublabel: '17 Chauffeur Vehicles · Crysta, Fortuner, HiAce & Tempo Traveller',
    path: '/taxi',
    previewImage: '/images/himalayas/zuluk.jpg',
    previewBadge: 'Bagdogra (IXB), Siliguri, Gangtok & Thimphu',
    previewCoords: '12 INDIA · 5 BHUTAN VEHICLES'
  },
  {
    index: '05',
    label: 'Travel Studio & Planner',
    sublabel: 'Interactive Day-by-Day Itinerary Builder & AI Photo Studio',
    path: '/planner',
    previewImage: '/images/himalayas/bhutan.jpg',
    previewBadge: 'Mountain Desk Studio',
    previewCoords: 'CUSTOM DAY-BY-DAY CIRCUIT DESIGN'
  },
  {
    index: '06',
    label: 'Travel Journal',
    sublabel: 'Sikkim & Darjeeling 2026 Guides + Old Silk Route Dispatches',
    path: '/magazine',
    previewImage: '/images/himalayas/darjeeling_train.jpg',
    previewBadge: 'Eastern Himalayan Field Guides',
    previewCoords: 'ALTITUDES · SEASONS · TOP 10 LANDMARKS'
  },
  {
    index: '07',
    label: 'Bagdogra Desk & Contact',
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
    badge: 'Darjeeling Hills · 2,042 M',
    captionTitle: 'Queen of the Himalayas (6,700 ft)',
    captionSub: '6 curated circuits · Bespoke Quotes',
    image: '/images/himalayas/darjeeling_train.jpg',
    path: '/destinations/darjeeling-queen-of-the-himalayas'
  },
  {
    title: 'Sikkim Glacial & Alpine',
    sub: 'Gangtok · Lachung · Lachen · Pelling',
    badge: 'North & West Sikkim · 5,430 M',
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
    captionSub: '3 curated circuits · Permit Guided',
    image: '/images/himalayas/bhutan.jpg',
    path: '/destinations/thimphu-paro-punakha'
  },
  {
    title: 'Old Silk Route & Dooars',
    sub: 'Zuluk 32 Hairpins · Jaldapara · Gorumara',
    badge: 'Silk Route & Foothills',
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
  regions: { w: 268, h: 244 }
};

export const AtlasNavbar: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [savedItems, setSavedItems] = useState<SavedPlaceItem[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const [lightPolarity, setLightPolarity] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [tactileAudio, setTactileAudio] = useState<boolean>(() => isTactileAudioEnabled());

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
  const indexTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const drawerWasOpenRef = React.useRef(false);

  const location = useLocation();
  const navigate = useNavigate();
  const isHomeRoute = location.pathname === '/';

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
    if (activePanel && activePanel !== id) setPrevPanel(activePanel);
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

  useEffect(() => {
    setDrawerOpen(false);
    setSavedDrawerOpen(false);
    setSearchOpen(false);
    setActivePanel(null);
    setPrevPanel(null);
  }, [location.pathname]);

  useEffect(() => {
    if (drawerOpen) {
      drawerWasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('#global-navigation-index a[href]')?.focus({ preventScroll: true });
      });
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
    if (drawerWasOpenRef.current) {
      drawerWasOpenRef.current = false;
      requestAnimationFrame(() => indexTriggerRef.current?.focus({ preventScroll: true }));
    }
  }, [drawerOpen]);

  // Auto-adapting polarity: transparent dark over any [data-header-theme="dark"] masthead -> frosted Parchment below
  useEffect(() => {
    const syncPolarity = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(100, Math.max(0, (y / maxScroll) * 100)));
      setScrolled(y > 32);
      const darkHero =
        document.getElementById('hero-stage') ||
        (document.querySelector('[data-header-theme="dark"]') as HTMLElement | null);
      if (!darkHero) {
        setLightPolarity(true);
        return;
      }
      const heroBottom = darkHero.getBoundingClientRect().bottom;
      setLightPolarity(heroBottom <= 80);
    };
    syncPolarity();
    const raf = window.requestAnimationFrame(syncPolarity);
    window.addEventListener('scroll', syncPolarity, { passive: true });
    window.addEventListener('resize', syncPolarity, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', syncPolarity);
      window.removeEventListener('resize', syncPolarity);
    };
  }, [isHomeRoute, location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const navigationIndex = document.getElementById('global-navigation-index');
      const indexIsOpen = navigationIndex?.getAttribute('aria-hidden') === 'false';
      if (e.key === 'Tab' && indexIsOpen && navigationIndex) {
        const focusable = navigationIndex.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && (document.activeElement === first || !navigationIndex.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (document.activeElement === last || !navigationIndex.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen(false);
        setSavedDrawerOpen(false);
        setActivePanel(null);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSavedDrawerOpen(false);
        setSearchOpen(false);
        setActivePanel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const sync = () => setSavedItems(getSavedPlaces());
    sync();
    window.addEventListener('mte-saved-updated', sync);
    return () => window.removeEventListener('mte-saved-updated', sync);
  }, []);

  const activePreview = hoveredIdx !== null ? DRAWER_ITEMS[hoveredIdx] : DRAWER_ITEMS[0];

  const handleExportSavedToWhatsApp = () => {
    if (savedItems.length === 0) return;
    const listText = savedItems.map((it, i) => `${i + 1}. [${it.kind.toUpperCase()}] ${it.title}`).join('\n');
    const url = buildWhatsAppUrl(
      `Hello MyTravelExpert! Here is my saved Himalayan shortlist (${savedItems.length} items):\n\n${listText}\n\nPlease share availability and a bespoke quote.`
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getPanelState = (panelId: AtlasPanelId): string => {
    if (activePanel === panelId) return 'active';
    if (prevPanel === panelId && activePanel) {
      return PANEL_ORDER.indexOf(activePanel) > PANEL_ORDER.indexOf(panelId) ? 'exit-left' : 'exit-right';
    }
    return 'idle';
  };

  const useLightBar = lightPolarity && !drawerOpen && !activePanel;

  return (
    <>
      <header
        id="atlas-navbar"
        ref={headerRef}
        className={`fixed z-[95] transition-all duration-450 ${
          drawerOpen
            ? 'top-0 left-0 right-0 bg-[#0E1318] text-[#F4F0E8] border-b border-[#F4F0E8]/12 py-3'
            : scrolled && !activePanel
              ? useLightBar
                ? 'top-2.5 left-3 right-3 sm:left-6 sm:right-6 max-w-[1380px] mx-auto rounded-full bg-[#F4F0E8]/92 text-[#162620] backdrop-blur-xl border border-[#162620]/16 py-2 shadow-[0_18px_48px_rgba(8,12,14,0.14)]'
                : 'top-2.5 left-3 right-3 sm:left-6 sm:right-6 max-w-[1380px] mx-auto rounded-full bg-[#080C0E]/88 text-[#F4F0E8] backdrop-blur-xl border border-[#B88B4A]/32 py-2 shadow-[0_20px_60px_rgba(0,0,0,0.55)]'
              : activePanel
                ? 'top-0 left-0 right-0 bg-[#080C0E]/94 text-[#F4F0E8] backdrop-blur-xl border-b border-[#B88B4A]/28 py-2.5 shadow-lg'
                : useLightBar
                  ? 'top-0 left-0 right-0 bg-[#F4F0E8]/92 text-[#162620] backdrop-blur-xl border-b border-[#162620]/14 py-2.5 shadow-sm'
                  : 'top-0 left-0 right-0 bg-gradient-to-b from-[#080C0E]/88 to-transparent text-[#F4F0E8] py-3.5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2 sm:gap-4 relative w-full">
          {/* Left: Menu Trigger + Slot-Roll Desktop Links */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <MagneticControl maxDistance={5} strength={0.25} pressDepth={false}>
              <button
                ref={indexTriggerRef}
                type="button"
                onClick={() => {
                  setActivePanel(null);
                  setPrevPanel(null);
                  setSavedDrawerOpen(false);
                  setDrawerOpen((prev) => !prev);
                }}
                aria-expanded={drawerOpen}
                aria-controls="global-navigation-index"
                aria-label="Toggle Navigation Index"
                className={`min-h-[40px] sm:min-h-[42px] px-3 sm:px-4 rounded-full border flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] transition-all cursor-pointer ${
                  drawerOpen
                    ? 'bg-[#C85A32] border-[#C85A32] text-[#FAF8F3]'
                    : useLightBar
                      ? 'border-[#162620]/20 text-[#162620] hover:border-[#B88B4A]'
                      : 'border-[#F4F0E8]/25 text-[#F4F0E8] hover:border-[#B88B4A]'
                }`}
              >
                <span
                  className="relative w-3 h-3 flex items-center justify-center transition-transform duration-300"
                  style={{ transform: drawerOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}
                >
                  <span className="absolute w-3 h-[1.5px] bg-current" />
                  <span className="absolute h-3 w-[1.5px] bg-current" />
                </span>
                <span>{drawerOpen ? 'Close' : 'Index'}</span>
              </button>
            </MagneticControl>

            <nav
              aria-label="Primary Navigation"
              className="hidden xl:flex items-center gap-5 pl-2"
              onMouseLeave={scheduleCloseAtlasPanel}
            >
              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.discover = el;
                }}
                onMouseEnter={() => openAtlasPanel('discover')}
                onFocusCapture={() => openAtlasPanel('discover')}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    openAtlasPanel('discover');
                  }
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'discover'}
                aria-current={location.pathname.startsWith('/destinations') ? 'page' : undefined}
                onClick={() => { triggerTactileFeedback('light'); navigate('/destinations'); }}
                className={`cc-slot-link font-mono-tech text-[11px] uppercase tracking-[0.15em] cursor-pointer ${location.pathname.startsWith('/destinations') ? 'cc-nav-active' : ''}`}
              >
                <span>Destinations</span>
                <span>Destinations</span>
              </button>
              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.journeys = el;
                }}
                onMouseEnter={() => openAtlasPanel('journeys')}
                onFocusCapture={() => openAtlasPanel('journeys')}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    openAtlasPanel('journeys');
                  }
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'journeys'}
                aria-current={location.pathname.startsWith('/packages') ? 'page' : undefined}
                onClick={() => { triggerTactileFeedback('light'); navigate('/packages'); }}
                className={`cc-slot-link font-mono-tech text-[11px] uppercase tracking-[0.15em] cursor-pointer ${location.pathname.startsWith('/packages') ? 'cc-nav-active' : ''}`}
              >
                <span>Journeys</span>
                <span>Journeys</span>
              </button>
              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current.regions = el;
                }}
                onMouseEnter={() => openAtlasPanel('regions')}
                onFocusCapture={() => openAtlasPanel('regions')}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    openAtlasPanel('regions');
                  }
                }}
                aria-haspopup="true"
                aria-expanded={activePanel === 'regions'}
                aria-current={location.pathname.startsWith('/hotels') || location.pathname.startsWith('/taxi') ? 'page' : undefined}
                onClick={() => { triggerTactileFeedback('light'); navigate('/hotels'); }}
                className={`cc-slot-link font-mono-tech text-[11px] uppercase tracking-[0.15em] cursor-pointer ${location.pathname.startsWith('/hotels') || location.pathname.startsWith('/taxi') ? 'cc-nav-active' : ''}`}
              >
                <span>Stays &amp; Fleet</span>
                <span>Stays &amp; Fleet</span>
              </button>
              <Link
                to="/planner"
                onMouseEnter={scheduleCloseAtlasPanel}
                onFocus={scheduleCloseAtlasPanel}
                onClick={() => triggerTactileFeedback('light')}
                aria-current={location.pathname.startsWith('/planner') ? 'page' : undefined}
                className={`cc-slot-link font-mono-tech text-[11px] uppercase tracking-[0.15em] ${location.pathname.startsWith('/planner') ? 'cc-nav-active' : ''}`}
              >
                <span>Studio</span>
                <span>Studio</span>
              </Link>
              <Link
                to="/magazine"
                onMouseEnter={scheduleCloseAtlasPanel}
                onFocus={scheduleCloseAtlasPanel}
                onClick={() => triggerTactileFeedback('light')}
                aria-current={location.pathname.startsWith('/magazine') ? 'page' : undefined}
                className={`cc-slot-link font-mono-tech text-[11px] uppercase tracking-[0.15em] ${location.pathname.startsWith('/magazine') ? 'cc-nav-active' : ''}`}
              >
                <span>Journal</span>
                <span>Journal</span>
              </Link>
            </nav>
          </div>

          {/* Center: Horizon Seal + Sculpted Serif Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group shrink-0 min-h-[44px] py-1 px-1 -my-1 rounded-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B88B4A]/60"
            aria-label="MyTravelExpert Home"
          >
            <HorizonSeal size={34} variant={useLightBar ? 'dark' : 'light'} />
            <span className="flex flex-col items-start leading-none">
              <span className="font-serif-display text-base sm:text-xl md:text-[22px] font-medium tracking-[0.2em] uppercase whitespace-nowrap">
                MYTRAVELEXPERT
              </span>
              <span className="hidden sm:block font-mono-tech text-[9px] tracking-[0.2em] uppercase opacity-70 mt-1">
                DARJEELING · SIKKIM · BHUTAN
              </span>
            </span>
          </Link>

          {/* Right: Unified Search (Cmd+K) + Shortlist + Plan a Journey CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerTactileFeedback('light');
                setActivePanel(null);
                setDrawerOpen(false);
                setSavedDrawerOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Search destinations, circuits, stays, and journal"
              className={`cc-tactile-press min-h-[40px] px-3 rounded-full border flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                useLightBar
                  ? 'border-[#162620]/20 text-[#162620] hover:border-[#B88B4A]'
                  : 'border-[#F4F0E8]/25 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden lg:inline px-1.5 py-0.5 rounded bg-current/10 text-[9px] opacity-75">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePanel(null);
                setDrawerOpen(false);
                setSavedDrawerOpen(true);
              }}
              aria-label="Open saved Himalayan shortlist"
              className={`min-h-[40px] px-3 rounded-full border flex items-center gap-1.5 font-mono-tech text-xs transition-colors cursor-pointer ${
                useLightBar
                  ? 'border-[#162620]/20 text-[#162620] hover:border-[#B88B4A]'
                  : 'border-[#F4F0E8]/25 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>{savedItems.length}</span>
            </button>

            <MagneticControl maxDistance={6} strength={0.3}>
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'custom',
                    title: 'Plan a Bespoke Himalayan Journey',
                    subtitle: 'Direct confirmation with our Bagdogra (IXB) desk',
                    priceLabel: 'Bespoke Quotation'
                  })
                }
                className="cc-tactile-press min-h-[40px] sm:min-h-[42px] px-4 sm:px-5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-[#FAF8F3] font-mono-tech text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="hidden sm:inline">Plan a Journey</span>
                <span className="sm:hidden">Enquire</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </MagneticControl>
          </div>
        </div>

        {/* Morphing Dropdown Container (Cloudline & Cedar Slate/Brass) */}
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
          {/* PANEL A: DISCOVER */}
          <div
            data-state={getPanelState('discover')}
            className={`atlas-panel w-[664px] h-[358px] grid grid-cols-[240px_1fr] ${
              activePanel === 'discover' && !drawerOpen ? 'active' : ''
            }`}
          >
            <div className="p-4 pr-3 flex flex-col justify-between border-r border-[#F4F0E8]/12">
              <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#B88B4A] px-2 pt-1">
                Corridors · 15 Hubs
              </div>
              <div className="flex flex-col gap-0.5">
                {DISCOVER_ROWS.map((row, idx) => (
                  <Link
                    key={row.path}
                    to={row.path}
                    onMouseEnter={() => setDiscoverImgIdx(idx)}
                    onClick={() => setActivePanel(null)}
                    className={`group flex items-center justify-between px-2.5 py-2.5 rounded-lg transition-colors ${
                      discoverImgIdx === idx ? 'bg-[#F4F0E8]/10' : 'hover:bg-[#F4F0E8]/6'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium text-[#F4F0E8]">{row.title}</div>
                      <div className="text-xs text-[#F4F0E8]/60 mt-0.5">{row.sub}</div>
                    </div>
                    <span className="text-xs text-[#B88B4A]">→</span>
                  </Link>
                ))}
              </div>
              <div className="pt-2.5 px-2 border-t border-[#F4F0E8]/12 flex items-center justify-between text-xs">
                <span className="text-[#F4F0E8]/60 font-mono-tech">15 territories</span>
                <Link
                  to="/destinations"
                  onClick={() => setActivePanel(null)}
                  className="text-[#B88B4A] hover:text-[#F4F0E8] font-medium"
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
              <div className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full text-[11px] font-mono-tech uppercase tracking-[0.12em] text-[#F4F0E8] bg-[#0E1318]/75 backdrop-blur-md border border-[#B88B4A]/35">
                {DISCOVER_ROWS[discoverImgIdx].badge}
              </div>
              <div className="absolute left-4 right-4 bottom-4 z-10 flex items-end justify-between gap-2">
                <div>
                  <div className="font-serif-display text-2xl text-[#F4F0E8] leading-tight">
                    {DISCOVER_ROWS[discoverImgIdx].captionTitle}
                  </div>
                  <div className="text-xs text-[#F4F0E8]/80 mt-0.5">
                    {DISCOVER_ROWS[discoverImgIdx].captionSub}
                  </div>
                </div>
                <Link
                  to={DISCOVER_ROWS[discoverImgIdx].path}
                  onClick={() => setActivePanel(null)}
                  className="text-xs font-mono-tech uppercase text-[#FAF8F3] px-3.5 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27]"
                >
                  View →
                </Link>
              </div>
            </div>
          </div>

          {/* PANEL B: JOURNEYS */}
          <div
            data-state={getPanelState('journeys')}
            className={`atlas-panel w-[460px] h-[312px] p-4 flex flex-col justify-between ${
              activePanel === 'journeys' && !drawerOpen ? 'active' : ''
            }`}
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#B88B4A]">
                16 Curated Himalayan Circuits
              </span>
              <Link
                to="/packages"
                onClick={() => setActivePanel(null)}
                className="text-xs font-medium text-[#F4F0E8] hover:text-[#B88B4A]"
              >
                All journeys →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              <Link
                to="/packages"
                onClick={() => setActivePanel(null)}
                className="group relative rounded-xl overflow-hidden border border-[#F4F0E8]/14 flex flex-col justify-end p-4"
              >
                <img
                  src="/images/himalayas/lachung.jpg"
                  alt="Alpine & Glacial Loops"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent" />
                <span className="relative z-10 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B88B4A]">
                  Sikkim · Darjeeling
                </span>
                <span className="relative z-10 font-serif-display text-xl text-[#F4F0E8] leading-tight mt-0.5">
                  Alpine &amp; Glacial Loops
                </span>
              </Link>
              <Link
                to="/packages/bhutan-phuentsholing-thimphu-paro-5n-6d"
                onClick={() => setActivePanel(null)}
                className="group relative rounded-xl overflow-hidden border border-[#F4F0E8]/14 flex flex-col justify-end p-4"
              >
                <img
                  src="/images/himalayas/punakha.jpg"
                  alt="Kingdom of Bhutan"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent" />
                <span className="relative z-10 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B88B4A]">
                  Royal Bhutan
                </span>
                <span className="relative z-10 font-serif-display text-xl text-[#F4F0E8] leading-tight mt-0.5">
                  Paro, Thimphu &amp; Dzongs
                </span>
              </Link>
            </div>
          </div>

          {/* PANEL C: STAYS & FLEET */}
          <div
            data-state={getPanelState('regions')}
            className={`atlas-panel w-[268px] h-[244px] p-4 flex flex-col justify-between ${
              activePanel === 'regions' && !drawerOpen ? 'active' : ''
            }`}
          >
            <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#B88B4A] px-2">
              Hospitality &amp; Transit
            </div>
            <Link to="/hotels" onClick={() => setActivePanel(null)} className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-[#F4F0E8] hover:bg-[#F4F0E8]/8">
              <span>Partner Stays</span>
              <span className="font-mono-tech text-xs text-[#B88B4A]">06</span>
            </Link>
            <Link to="/taxi" onClick={() => setActivePanel(null)} className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-[#F4F0E8] hover:bg-[#F4F0E8]/8">
              <span>Mountain Fleet</span>
              <span className="font-mono-tech text-xs text-[#B88B4A]">17</span>
            </Link>
            <Link to="/planner" onClick={() => setActivePanel(null)} className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-[#F4F0E8] hover:bg-[#F4F0E8]/8">
              <span>Mountain Desk Studio</span>
              <span className="font-mono-tech text-xs text-[#C85A32]">AI</span>
            </Link>
            <Link to="/contact" onClick={() => setActivePanel(null)} className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-[#F4F0E8] hover:bg-[#F4F0E8]/8">
              <span>Bagdogra (IXB) Desk</span>
              <span className="font-mono-tech text-[11px] text-[#F4F0E8]/60">8AM–8PM</span>
            </Link>
          </div>
        </div>
        {!drawerOpen && scrollProgress > 1 && (
          <div aria-hidden="true" className="cc-scroll-progress" style={{ width: `${scrollProgress}%` }} />
        )}
      </header>

      {/* Full-Screen Architectural Index Drawer (F07 Opaque Navigation Overlay) */}
      <div
        id="global-navigation-index"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen ? true : undefined}
        role="navigation"
        aria-label="Global navigation index"
        className={`mte-nav-index fixed inset-0 z-[90] bg-[#0E1318] text-[#F4F0E8] transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto ${
          drawerOpen ? 'mte-nav-index-open translate-y-0 opacity-100 pointer-events-auto' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
        style={{ backgroundColor: '#0E1318' }}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-24 pb-24 min-h-screen flex flex-col justify-between">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start my-auto">
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#F4F0E8]/14 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A]">
                <div className="flex items-center gap-2.5">
                  <span>Index · 01 — 07</span>
                  <span className="hidden md:inline opacity-30">|</span>
                  <span className="hidden md:inline text-[#F4F0E8]/60 text-[10px]">Cloudline &amp; Cedar · IXB Desk</span>
                </div>
                <LiveIstClock variant="drawer-header" />
              </div>

              <div className="flex flex-col divide-y divide-[#F4F0E8]/10" onMouseLeave={() => setHoveredIdx(null)}>
                {DRAWER_ITEMS.map((item, idx) => {
                  const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
                  const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(`${item.path}/`));
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      style={{ '--nav-order': idx } as React.CSSProperties}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onTouchStart={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={isActive || (item.path !== '/' && location.pathname.startsWith(`${item.path}/`)) ? 'page' : undefined}
                      className={`mte-nav-entry group py-4 sm:py-5 flex items-center justify-between gap-4 transition-opacity duration-300 ${
                        isDimmed ? 'opacity-35' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span className="font-mono-tech text-xs text-[#B88B4A]">{item.index}</span>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-serif-display text-2xl sm:text-4xl font-light text-[#F4F0E8] group-hover:translate-x-2 transition-transform duration-300 inline-block">
                              {item.label}
                            </span>
                            {isActive && (
                              <span className="px-2 py-0.5 text-[10px] font-mono-tech uppercase border border-[#C85A32] text-[#C85A32] rounded-full">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#F4F0E8]/68 mt-1">{item.sublabel}</p>
                        </div>
                      </div>
                      <span className="w-10 h-10 rounded-full border border-[#F4F0E8]/18 flex items-center justify-center group-hover:bg-[#C85A32] group-hover:border-[#C85A32] transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-8 pt-6 border-t border-[#F4F0E8]/12 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#F4F0E8]/75">
                <div className="space-y-1">
                  <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A]">
                    {COMPANY_INFO.office_label} · {COMPANY_INFO.operating_hours.mon_sat}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>{COMPANY_INFO.address}</span>
                    <span className="opacity-30 hidden sm:inline">·</span>
                    <LiveIstClock variant="drawer-footer" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-pressed={tactileAudio}
                    onClick={() => setTactileAudio(setTactileAudioEnabled(!tactileAudio))}
                    className="cc-tactile-press px-3.5 py-2 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] font-mono-tech text-[11px] uppercase tracking-wider text-[#E9D7B7] cursor-pointer"
                  >
                    Tactile Sound: {tactileAudio ? "On" : "Off"}
                  </button>
                  <Link to="/terms" onClick={() => setDrawerOpen(false)} className="px-3.5 py-2 rounded-full border border-[#F4F0E8]/18 hover:border-[#B88B4A]">
                    Terms &amp; Refunds
                  </Link>
                  <Link to="/about" onClick={() => setDrawerOpen(false)} className="px-3.5 py-2 rounded-full border border-[#B88B4A]/45 text-[#B88B4A] hover:bg-[#B88B4A] hover:text-[#0E1318] transition-colors">
                    About Us
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#B88B4A]/28 bg-[#162620]">
                <img
                  key={activePreview.previewImage}
                  src={activePreview.previewImage}
                  alt={activePreview.previewBadge}
                  className="mte-nav-preview w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-transparent to-black/25" />
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#0E1318]/75 backdrop-blur-md text-[11px] font-mono-tech uppercase text-[#F4F0E8] border border-[#F4F0E8]/15">
                    {activePreview.previewBadge}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-serif-display text-2xl text-[#F4F0E8]">{activePreview.label}</p>
                  <p className="text-xs font-mono-tech text-[#B88B4A] mt-1">{activePreview.previewCoords}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/packages/gangtok-lachung-lachen"
                  onClick={() => setDrawerOpen(false)}
                  className="p-4 rounded-xl bg-[#162620] border border-[#B88B4A]/28 hover:border-[#C85A32] transition-colors"
                >
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#B88B4A]">6N / 7D Circuit</span>
                  <p className="font-serif-display text-lg text-[#F4F0E8] mt-1">North Sikkim Alpine Loop</p>
                </Link>
                <Link
                  to="/taxi"
                  onClick={() => setDrawerOpen(false)}
                  className="p-4 rounded-xl bg-[#162620] border border-[#B88B4A]/28 hover:border-[#C85A32] transition-colors"
                >
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#B88B4A]">17 Mountain Cabs</span>
                  <p className="font-serif-display text-lg text-[#F4F0E8] mt-1">IXB &amp; NJP Transfers</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Places Shortlist Drawer */}
      {savedDrawerOpen && (
        <div className="fixed inset-0 z-[110] flex justify-end bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#162620] text-[#F4F0E8] h-full border-l border-[#B88B4A]/30 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#F4F0E8]/14">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A]">
                    Shortlist Folio
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-3xl">Saved Places ({savedItems.length})</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(false)}
                  aria-label="Close shortlist drawer"
                  className="w-10 h-10 rounded-full border border-[#F4F0E8]/20 hover:border-[#B88B4A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {savedItems.length === 0 ? (
                <div className="py-16 text-center text-[#F4F0E8]/70">
                  <Bookmark className="w-9 h-9 mx-auto mb-3 text-[#B88B4A]" />
                  <p className="font-serif-display text-xl">Your shortlist is empty.</p>
                  <p className="text-xs mt-1">Bookmark destinations, circuits, or stays to build your quote.</p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {savedItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#0E1318]/55 border border-[#F4F0E8]/12">
                      <img src={item.image} alt={item.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-mono-tech uppercase text-[#B88B4A]">{item.kind}</span>
                        <Link to={item.slugOrLink} onClick={() => setSavedDrawerOpen(false)} className="block text-sm font-medium truncate hover:text-[#B88B4A]">
                          {item.title}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSavedPlace(item)}
                        aria-label={`Remove ${item.title}`}
                        className="w-9 h-9 flex items-center justify-center text-[#F4F0E8]/55 hover:text-[#C85A32] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#F4F0E8]/14 space-y-2.5">
              {savedItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportSavedToWhatsApp}
                  className="w-full min-h-[44px] py-3 px-4 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Shortlist to WhatsApp Desk</span>
                </button>
              )}
              <Link
                to="/planner"
                onClick={() => setSavedDrawerOpen(false)}
                className="w-full min-h-[44px] py-3 px-4 rounded-full border border-[#B88B4A]/45 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4 text-[#B88B4A]" />
                <span>Open Mountain Desk Studio</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick-Bar (Active Route Indicators + Safe-Area Inset) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0E1318]/95 backdrop-blur-xl border-t border-[#B88B4A]/32 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 text-[#F4F0E8]"
      >
        <Link
          to="/destinations"
          className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono-tech uppercase tracking-wider transition-colors ${
            location.pathname.startsWith('/destinations') ? 'bg-[#162620] text-[#E9D7B7] font-semibold' : 'hover:text-[#B88B4A]'
          }`}
        >
          <Map className="w-4 h-4 text-[#B88B4A]" />
          <span>Explore</span>
        </Link>
        <Link
          to="/packages"
          className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono-tech uppercase tracking-wider transition-colors ${
            location.pathname.startsWith('/packages') ? 'bg-[#162620] text-[#E9D7B7] font-semibold' : 'hover:text-[#B88B4A]'
          }`}
        >
          <Compass className="w-4 h-4 text-[#B88B4A]" />
          <span>Journeys</span>
        </Link>
        <Link
          to="/planner"
          className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono-tech uppercase tracking-wider transition-colors ${
            location.pathname.startsWith('/planner') ? 'bg-[#162620] text-[#E9D7B7] font-semibold' : 'hover:text-[#B88B4A]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#B88B4A]" />
          <span>Studio</span>
        </Link>
        <button
          type="button"
          onClick={() => openQuickEnquiry({ type: 'custom', title: 'Bespoke Himalayan Enquiry' })}
          className="min-h-[48px] rounded-xl bg-[#C85A32]/15 border border-[#C85A32]/35 flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono-tech uppercase tracking-wider text-[#F4F0E8] font-semibold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#C85A32]" />
          <span>Enquire</span>
        </button>
      </nav>

      {/* Unified Atlas Search Command Palette (Cmd+K) */}
      <UnifiedSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
