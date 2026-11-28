import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Compass, Sparkles, ChevronDown } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { getImageMeta } from '../../seo/routeMeta';
import { MagneticControl } from '../motion/MagneticControl';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
};

const triggerHaptic = (duration = 10) => {
  triggerTactileFeedback(duration >= 12 ? 'click' : duration >= 10 ? 'snap' : 'switch');
};

interface CinemaApertureHeroProps {
  onOpenConcierge: () => void;
}

const CINEMA_CHAPTERS = [
  {
    id: 'kanchenjunga',
    num: '01',
    shortLabel: 'Kanchenjunga',
    kicker: 'Darjeeling & Sikkim · 27.7025° N, 88.1475° E',
    headlineTop: 'Beyond the',
    headlineAccent: 'Himalayan cloudline.',
    subtitle:
      'Private mountain expeditions across Darjeeling, Sikkim, Zuluk’s Old Silk Route, Dooars, and the Kingdom of Bhutan—orchestrated locally from Bagdogra (IXB).',
    elevation: '8,586 M · 28,169 FT',
    src: '/images/himalayas/kanchenjunga_sunrise.jpg',
    cropClass: 'object-[62%_28%] sm:object-center'
  },
  {
    id: 'bhutan',
    num: '02',
    shortLabel: 'Royal Bhutan',
    kicker: 'Paro Taktsang & Thimphu · 27.4919° N, 89.3635° E',
    headlineTop: 'Sanctuaries of',
    headlineAccent: 'the Thunder Dragon.',
    subtitle:
      'Cross-border overland journeys from Bagdogra through Phuentsholing to Thimphu, Punakha, and Paro with licensed Bhutanese guides and dedicated fleet.',
    elevation: '3,120 M · 10,240 FT',
    src: '/images/himalayas/bhutan.jpg',
    cropClass: 'object-[54%_32%] sm:object-center'
  },
  {
    id: 'sikkim',
    num: '03',
    shortLabel: 'North Sikkim',
    kicker: 'Lachen, Lachung & Gurudongmar · 28.0258° N, 88.7097° E',
    headlineTop: 'Glacial valleys',
    headlineAccent: 'at high altitude.',
    subtitle:
      'High-clearance mountain vehicles, local permit coordination, and unhurried pacing through Yumthang Valley, Zero Point, and sacred alpine lakes.',
    elevation: '5,425 M · 17,800 FT',
    src: '/images/himalayas/sikkim.jpg',
    cropClass: 'object-[50%_34%] sm:object-center'
  },
  {
    id: 'zuluk',
    num: '04',
    shortLabel: 'Old Silk Route',
    kicker: 'Zuluk 32 Hairpins & Nathang · 27.2528° N, 88.7819° E',
    headlineTop: 'Carved across',
    headlineAccent: 'ancient passes.',
    subtitle:
      'Trace the historic Lhasa–Kalimpong trade trail across Thambi View Point, Kupup Lake, and mist-draped ridge homestays in East Sikkim.',
    elevation: '4,115 M · 13,500 FT',
    src: '/images/himalayas/zuluk.jpg',
    cropClass: 'object-[58%_38%] sm:object-center'
  }
];

const DOCK_REGIONS = ['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Zuluk', 'Dooars'] as const;
const DOCK_DURATIONS = ['All', '3N/4D', '4N/5D', '5N/6D', '6N/7D'] as const;

export const CinemaApertureHero: React.FC<CinemaApertureHeroProps> = ({ onOpenConcierge }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [scrollY, setScrollY] = useState(0);
  const reducedMotion = useReducedMotion();
  const navigate = useNavigate();

  const activeChapter = CINEMA_CHAPTERS[activeIdx] || CINEMA_CHAPTERS[0];
  const heroMeta = getImageMeta(activeChapter.src);

  // Subtle parallax on scroll
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setScrollY(Math.min(260, window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Gentle auto-advance every 9 seconds when motion is allowed
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CINEMA_CHAPTERS.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const handleExploreCircuits = () => {
    triggerHaptic(10);
    const params = new URLSearchParams();
    if (selectedRegion !== 'All') params.set('region', selectedRegion);
    if (selectedDuration !== 'All') params.set('duration', selectedDuration);
    const qs = params.toString();
    navigate(qs ? `/packages?${qs}` : '/packages');
  };

  return (
    <section
      id="hero-stage"
      data-header-theme="dark"
      aria-label="Eastern Himalayas Cinematic Showcase"
      className="relative min-h-[100svh] w-full bg-[#070A09] text-[#F8F7F4] overflow-hidden flex flex-col justify-between pt-20 sm:pt-24 pb-24 sm:pb-24 lg:pb-12"
    >
      {/* Full-Bleed Edge-to-Edge Himalayan Cinema Canvas */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {CINEMA_CHAPTERS.map((chap, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={chap.id}
              aria-hidden={!isActive}
              className="absolute inset-0"
              style={{
                opacity: isActive ? 1 : 0,
                transition: reducedMotion ? 'none' : 'opacity 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: reducedMotion ? undefined : `translate3d(0, ${(scrollY * 0.18).toFixed(1)}px, 0)`
              }}
            >
              <img
                src={chap.src}
                alt={isActive ? (heroMeta.imageAlt || chap.shortLabel) : chap.shortLabel}
                width={heroMeta.imageWidth}
                height={heroMeta.imageHeight}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : undefined}
                decoding="async"
                className={`w-full h-full object-cover ${chap.cropClass} ${isActive && !reducedMotion ? 'hero-ken-burns' : ''}`}
              />
            </div>
          );
        })}

        {/* Sculpted Cinema Vignettes — Portrait-Tuned Mobile + Cinema Desktop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070A09]/68 via-[#070A09]/24 to-[#070A09]/96 sm:to-[#070A09]/92 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070A09]/82 via-[#070A09]/30 to-transparent pointer-events-none"
        />
      </div>

      {/* Top Spatial Coordinate Bar */}
      <div className="relative z-10 hero-ml-container w-full pt-3 sm:pt-6 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 sm:gap-2.5 hero-ml-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#E2B974] min-w-0">
          <span className="w-5 sm:w-6 h-[1px] bg-[#C89B54] shrink-0" />
          <span className="truncate">{activeChapter.kicker}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#070A09]/60 backdrop-blur-md border border-[#C89B54]/30 hero-ml-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#F8F7F4]/90 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C89B54]" />
          <span>{activeChapter.elevation}</span>
        </div>
      </div>

      {/* Center-Left Monumental Editorial Title + Right Vertical Chapter Rail */}
      <div className="relative z-10 hero-ml-container w-full my-auto py-5 sm:py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
        <div className="lg:col-span-9 space-y-4 sm:space-y-6">
          <h1
            key={activeChapter.id}
            className="hero-ml-serif hero-headline text-[#F8F7F4] hero-ml-enter"
          >
            {activeChapter.headlineTop}
            <br />
            <em className="italic font-light text-[#E2B974]">{activeChapter.headlineAccent}</em>
          </h1>

          <p className="text-[14.5px] sm:text-lg text-[#F8F7F4]/85 font-light leading-[1.64] sm:leading-[1.68] max-w-[54ch] hero-ml-enter-delay-1">
            {activeChapter.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-2 hero-ml-enter-delay-2">
            <MagneticControl pressDepth={false}>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  openQuickEnquiry({
                    type: 'custom',
                    title: 'Bespoke Eastern Himalayan Journey',
                    subtitle: 'Custom quotation coordinated directly from our Bagdogra (IXB) desk',
                    priceLabel: 'Custom Desk Quotation'
                  });
                }}
                className="hero-btn-alpenglow mte-clay-hero mte-clay-hero-gold text-[11px] sm:text-xs"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Commission a Journey</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </button>
            </MagneticControl>

            <MagneticControl strength={0.16} pressDepth={false}>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  onOpenConcierge();
                }}
                className="hero-btn-outline-dark mte-clay-hero mte-clay-hero-obsidian text-[11px] sm:text-xs"
              >
                <Compass className="w-4 h-4 text-[#E2B974]" />
                <span>Private AI Concierge</span>
              </button>
            </MagneticControl>
          </div>
        </div>

        {/* Right Vertical 4-Chapter Story Switcher (Desktop) / Horizontal Scroll Strip (Mobile) */}
        <div
          role="tablist"
          aria-label="Select Himalayan story chapter"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((prev) => (prev + 1) % CINEMA_CHAPTERS.length);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((prev) => (prev - 1 + CINEMA_CHAPTERS.length) % CINEMA_CHAPTERS.length);
            }
          }}
          className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 lg:items-end"
        >
          {CINEMA_CHAPTERS.map((chap, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={chap.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  triggerHaptic(8);
                  setActiveIdx(idx);
                }}
                className={`mte-clay-hero mte-clay-hero-obsidian group min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full lg:rounded-xl flex items-center gap-2.5 sm:gap-3 transition-all cursor-pointer whitespace-nowrap border shrink-0 focus-visible:outline-2 focus-visible:outline-[#E2B974] focus-visible:outline-offset-2 ${
                  isActive
                    ? 'bg-[#070A09]/82 border-[#C89B54]/75 text-[#F8F7F4] shadow-lg backdrop-blur-md'
                    : 'bg-[#070A09]/40 border-white/12 text-[#F8F7F4]/72 hover:text-[#F8F7F4] hover:border-white/30 backdrop-blur-sm'
                }`}
              >
                <span className={`hero-ml-mono text-[11px] font-bold ${isActive ? 'text-[#E2B974]' : 'text-white/50'}`}>
                  {chap.num}
                </span>
                <span className="hero-ml-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] font-medium">
                  {chap.shortLabel}
                </span>
                {isActive && !reducedMotion && (
                  <span
                    key={`prog-${chap.id}-${activeIdx}`}
                    aria-hidden="true"
                    className="block w-7 lg:w-10 h-[2px] rounded-full bg-white/15 overflow-hidden ml-1"
                  >
                    <span className="block w-full h-full bg-[#E2B974] hero-chapter-progress" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Floating Glass-Obsidian Journey Command Dock — Exact 4300 Enclosure */}
      <div className="relative z-10 hero-ml-container w-full">
        <div className="hero-atelier-dock rounded-2xl p-3 sm:p-4 grid grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 items-center">
          <div className="col-span-1 md:col-span-4 px-1.5 sm:px-2">
            <label
              htmlFor="hero-dock-region"
              className="block hero-ml-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#E2B974] mb-0.5 sm:mb-1"
            >
              01 · Corridor
            </label>
            <select
              id="hero-dock-region"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full min-h-[44px] bg-transparent text-[#F8F7F4] text-xs sm:text-sm font-medium focus:outline-none cursor-pointer truncate"
            >
              {DOCK_REGIONS.map((r) => (
                <option key={r} value={r} className="bg-[#070A09] text-[#F8F7F4]">
                  {r === 'All' ? 'All 15 Territories' : `${r} Corridor`}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-1 md:col-span-3 px-1.5 sm:px-2 border-l border-white/12">
            <label
              htmlFor="hero-dock-duration"
              className="block hero-ml-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#E2B974] mb-0.5 sm:mb-1"
            >
              02 · Duration
            </label>
            <select
              id="hero-dock-duration"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="w-full min-h-[44px] bg-transparent text-[#F8F7F4] text-xs sm:text-sm font-medium focus:outline-none cursor-pointer truncate"
            >
              {DOCK_DURATIONS.map((d) => (
                <option key={d} value={d} className="bg-[#070A09] text-[#F8F7F4]">
                  {d === 'All' ? 'Any Pace (2N–6N)' : `${d} Circuit`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 px-2 md:border-l md:border-white/12 hidden lg:block">
            <span className="block hero-ml-mono text-[10px] uppercase tracking-[0.2em] text-[#8FA8A1] mb-1">
              03 · Operations Desk
            </span>
            <span className="text-xs text-[#F8F7F4]/80 block">
              Bagdogra (IXB) · Zero Published Tariffs
            </span>
          </div>

          <div className="col-span-2 md:col-span-5 lg:col-span-2 flex items-center justify-end">
            <button
              type="button"
              onClick={handleExploreCircuits}
              className="hero-touch-press mte-clay-hero mte-clay-hero-ivory w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#F8F7F4] hover:bg-[#E2B974] text-[#070A09] hero-ml-mono text-xs uppercase tracking-[0.14em] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore Circuits</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Quiet Bottom Statistics & Scroll Cue (Positioned clear of bottom-right Aria Atelier launcher) */}
        <div className="mt-4 lg:mt-5 flex items-center justify-between hero-ml-mono text-[11px] uppercase tracking-[0.18em] text-[#F8F7F4]/55">
          <span>15 Territories · 16 Circuits · 6 Partner Stays · 17 Mountain Vehicles</span>
          <a
            href="#territories"
            className="hidden sm:inline-flex md:hidden items-center gap-1.5 hover:text-[#E2B974] transition-colors"
          >
            <span>Scroll to Gallery</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <style>{`
        #hero-stage .hero-ml-container {
          max-width: 1400px;
          margin-left: auto;
          margin-right: auto;
          padding-left: clamp(1.125rem, 4.5vw, 3.75rem);
          padding-right: clamp(1.125rem, 4.5vw, 3.75rem);
        }

        #hero-stage .hero-ml-serif {
          font-family: 'Cormorant Garamond', 'Instrument Serif', Georgia, serif;
          font-weight: 400;
          letter-spacing: -0.025em;
        }

        #hero-stage .hero-headline {
          font-size: clamp(2.125rem, 3.8vw, 3.25rem);
          line-height: 1.08;
        }

        #hero-stage .hero-ml-mono {
          font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
          font-variant-numeric: tabular-nums;
        }

        #hero-stage .hero-btn-alpenglow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.625rem;
          min-height: 48px;
          padding: 0.8rem 1.85rem;
          border-radius: 9999px;
          background: linear-gradient(135deg, #D9AF6B 0%, #B8863B 100%);
          color: #070A09;
          font-family: var(--font-mono, 'JetBrains Mono', monospace);
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          border: 1px solid rgba(226, 185, 116, 0.6);
          cursor: pointer;
          transition:
            filter 240ms ease,
            transform 340ms cubic-bezier(0.22, 1.28, 0.36, 1),
            box-shadow 300ms ease;
        }

        #hero-stage .hero-btn-alpenglow:hover {
          filter: brightness(1.08);
          transform: translateY(-2.5px);
          box-shadow: 0 18px 38px -10px rgba(200, 155, 84, 0.5);
        }

        #hero-stage .hero-btn-alpenglow:active {
          transform: translateY(0) scale(0.965);
        }

        #hero-stage .hero-btn-outline-dark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          min-height: 46px;
          padding: 0.7rem 1.45rem;
          border-radius: 9999px;
          background: rgba(248, 247, 244, 0.05);
          border: 1px solid rgba(248, 247, 244, 0.18);
          color: #F8F7F4;
          font-family: var(--font-mono, 'JetBrains Mono', monospace);
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          transition:
            border-color 240ms ease,
            background-color 240ms ease,
            transform 300ms cubic-bezier(0.22, 1.28, 0.36, 1);
        }

        #hero-stage .hero-btn-outline-dark:hover {
          border-color: #E2B974;
          background: rgba(200, 155, 84, 0.14);
          transform: translateY(-2px);
        }

        #hero-stage .hero-btn-outline-dark:active {
          transform: scale(0.97);
        }

        #hero-stage .hero-atelier-dock {
          background: rgba(7, 10, 9, 0.76);
          backdrop-filter: blur(24px) saturate(135%);
          -webkit-backdrop-filter: blur(24px) saturate(135%);
          border: 1px solid rgba(248, 247, 244, 0.14);
          box-shadow: 0 32px 64px -20px rgba(0, 0, 0, 0.65);
        }

        #hero-stage .hero-touch-press {
          transition:
            transform 220ms cubic-bezier(0.22, 1.28, 0.36, 1),
            border-color 240ms ease,
            background-color 240ms ease;
        }

        #hero-stage .hero-touch-press:active {
          transform: scale(0.975);
        }

        @keyframes heroAtelierKenBurns {
          0% {
            transform: scale(1.04) translate3d(0, 0, 0);
          }
          100% {
            transform: scale(1.11) translate3d(-1.2%, -0.8%, 0);
          }
        }

        #hero-stage .hero-ken-burns {
          animation: heroAtelierKenBurns 18s ease-out forwards;
        }

        @keyframes heroMlFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        #hero-stage .hero-ml-enter {
          animation: heroMlFadeUp 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        #hero-stage .hero-ml-enter-delay-1 {
          animation: heroMlFadeUp 760ms cubic-bezier(0.22, 1, 0.36, 1) 110ms both;
        }

        #hero-stage .hero-ml-enter-delay-2 {
          animation: heroMlFadeUp 840ms cubic-bezier(0.22, 1, 0.36, 1) 210ms both;
        }

        @keyframes heroChapterProgress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }

        #hero-stage .hero-chapter-progress {
          transform-origin: left center;
          animation: heroChapterProgress 9s linear forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          #hero-stage .hero-ken-burns,
          #hero-stage .hero-ml-enter,
          #hero-stage .hero-ml-enter-delay-1,
          #hero-stage .hero-ml-enter-delay-2,
          #hero-stage .hero-chapter-progress {
            animation: none !important;
          }
          #hero-stage .hero-btn-alpenglow,
          #hero-stage .hero-btn-outline-dark,
          #hero-stage .hero-touch-press {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};
