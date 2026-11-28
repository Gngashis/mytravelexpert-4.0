import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Sparkles, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { MagneticControl } from './MagneticControl';
import {
  isTactileSoundEnabled,
  toggleTactileSound,
  triggerTactileFeedback
} from './TactileFeedback';

export interface MoodJumpTarget {
  id: number;
  label: string;
  region: string;
  altitude: string;
}

interface PassApertureHeroProps {
  moods: MoodJumpTarget[];
  activeMoodIdx: number;
  onSelectMood: (idx: number) => void;
}

/**
 * The Pass Aperture Hero — Production Cinematic Motion Component (Phase 3).
 * Refined for MyTravelExpert Primary:
 * - Jesko Jets-inspired architectural aperture framing with responsive aspect tuning.
 * - Smooth lerped scroll progression with interruption damping and zero layout thrashing.
 * - Viewport-gated & DPR-capped valley mist canvas with true RAF suspension when offscreen.
 * - Image treatment with graceful progressive pre-load and depth parallax.
 * - Full mobile viewport adaptation (<768px), keyboard accessibility, and prefers-reduced-motion bypass.
 */
export const PassApertureHero: React.FC<PassApertureHeroProps> = ({
  moods,
  activeMoodIdx,
  onSelectMood
}) => {
  const stageRef = useRef<HTMLElement | null>(null);
  const mistCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [soundActive, setSoundActive] = useState(false);

  // Target and current progress for smooth lerping
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lerpRafRef = useRef<number | null>(null);

  // Sync tactile audio state
  useEffect(() => {
    setSoundActive(isTactileSoundEnabled());
    const handleSoundChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ enabled: boolean }>;
      setSoundActive(Boolean(customEvent.detail?.enabled));
    };
    window.addEventListener('mte-tactile-sound-change', handleSoundChange);
    return () => window.removeEventListener('mte-tactile-sound-change', handleSoundChange);
  }, []);

  const handleToggleSound = () => {
    const next = toggleTactileSound();
    setSoundActive(next);
    if (next) {
      triggerTactileFeedback('chime', { volume: 0.08 });
    }
  };

  // Check prefers-reduced-motion, responsive breakpoint, and ensure parent overflow-x does not break position: sticky
  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mqMotion.matches);
    syncMotion();
    mqMotion.addEventListener('change', syncMotion);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });

    // Non-destructively upgrade ancestor overflow-x from 'hidden' to 'clip' to preserve position: sticky
    const stage = stageRef.current;
    const modifiedAncestors: HTMLElement[] = [];
    let curr = stage?.parentElement;
    while (curr && curr !== document.body && curr !== document.documentElement) {
      const computed = window.getComputedStyle(curr);
      if (computed.overflowX === 'hidden') {
        curr.style.overflowX = 'clip';
        modifiedAncestors.push(curr);
      }
      curr = curr.parentElement;
    }

    return () => {
      mqMotion.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', checkMobile);
      modifiedAncestors.forEach(el => {
        el.style.overflowX = '';
      });
    };
  }, []);

  // Smooth lerp loop for scroll progression
  const startLerpLoop = useCallback(() => {
    if (lerpRafRef.current) return;

    const tick = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) < 0.001) {
        currentProgressRef.current = targetProgressRef.current;
        setProgress(targetProgressRef.current);
        lerpRafRef.current = null;
        return;
      }

      currentProgressRef.current += diff * 0.18; // Smooth exponential damping
      setProgress(currentProgressRef.current);
      lerpRafRef.current = window.requestAnimationFrame(tick);
    };

    lerpRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  // Scroll listener tracking stage position
  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }

    let ticking = false;
    const calculateProgress = () => {
      ticking = false;
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      const normalized = Math.min(1, Math.max(0, scrolled / scrollable));

      targetProgressRef.current = normalized;
      startLerpLoop();
    };

    const onScrollOrResize = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(calculateProgress);
      }
    };

    calculateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (lerpRafRef.current) {
        window.cancelAnimationFrame(lerpRafRef.current);
      }
    };
  }, [reducedMotion, startLerpLoop]);

  // Viewport-gated valley mist canvas with true RAF suspension
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = mistCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isRunning = false;
    let isIntersecting = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // Capped DPR to save mobile GPU

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particleCount = isMobile ? 12 : 24;
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.46 + Math.random() * 0.46),
      r: (50 + Math.random() * 95) * dpr,
      vx: (0.16 + Math.random() * 0.32) * dpr,
      alpha: 0.03 + Math.random() * 0.06
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const pt of particles) {
        pt.x += pt.vx;
        if (pt.x - pt.r > canvas.width) pt.x = -pt.r;
        const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r);
        grad.addColorStop(0, `rgba(244, 240, 232, ${pt.alpha})`);
        grad.addColorStop(0.6, `rgba(218, 224, 228, ${pt.alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(14, 19, 24, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isRunning) {
        animId = window.requestAnimationFrame(render);
      }
    };

    const startLoop = () => {
      if (isRunning || !isIntersecting || document.hidden) return;
      isRunning = true;
      animId = window.requestAnimationFrame(render);
    };

    const stopLoop = () => {
      isRunning = false;
      if (animId) window.cancelAnimationFrame(animId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? true;
        if (isIntersecting) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isIntersecting) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion, isMobile]);

  // Normalized progression value
  const p = reducedMotion ? 1 : progress;

  // Responsive geometry calculations — grander opening aperture with clean breathing room
  const widthVw = isMobile ? (92 + p * 8) : (78 + p * 22);
  const heightVh = isMobile ? (78 + p * 22) : (76 + p * 24);
  const radiusTop = Math.round((1 - p) * (isMobile ? 84 : 180));
  const radiusBottom = Math.round((1 - p) * (isMobile ? 16 : 28));
  const splitShift = Math.round(p * (isMobile ? 42 : 120));
  const splitOpacity = Math.max(0.02, 1 - p * 1.15);
  const liveElevationM = Math.round(126 + p * 8460).toLocaleString('en-US');

  return (
    <section
      ref={stageRef}
      id="hero-stage"
      data-hero-option="B"
      data-header-theme="dark"
      aria-label="Eastern Himalayas Cinematic Opening"
      className={`relative w-full bg-[#080C0E] text-[#F4F0E8] ${
        reducedMotion ? 'h-[100svh]' : isMobile ? 'h-[145vh]' : 'h-[168vh]'
      }`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        {/* Ambient Golden-Hour Atmospheric Backglow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 35%, rgba(184,139,74,0.18), rgba(200,90,50,0.07) 45%, transparent 75%)'
          }}
        />

        {/* Top live scroll-synced altitude telemetry strip */}
        <div
          className="absolute top-20 sm:top-22 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#080C0E]/78 border border-[#B88B4A]/40 backdrop-blur-md text-[10px] sm:text-xs font-mono-tech uppercase tracking-[0.2em] text-[#E9D7B7] whitespace-nowrap max-w-[calc(100vw-7.5rem)] sm:max-w-[92vw] truncate shadow-lg transition-opacity duration-300 flex items-center gap-2"
          style={{ opacity: Math.max(0.32, 1 - p * 0.55) }}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C85A32]" aria-hidden="true" />
          <span>ELEV {liveElevationM} M</span>
          <span className="hidden sm:inline opacity-45">·</span>
          <span className="hidden sm:inline">KANCHENJUNGA MASSIF</span>
          <span className="hidden sm:inline opacity-45">·</span>
          <span className="hidden sm:inline">BAGDOGRA (IXB) DESK</span>
        </div>

        {/* Tactile Audio Mode Toggle */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundActive ? "Mute tactile audio feedback" : "Enable tactile audio feedback"}
          title={soundActive ? "Tactile Audio Active (Click to mute)" : "Enable luxury tactile audio feedback"}
          className="absolute top-20 sm:top-22 right-4 sm:right-8 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#080C0E]/82 border border-[#B88B4A]/40 backdrop-blur-md font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-wider text-[#E9D7B7] hover:text-[#FAF8F3] hover:border-[#C85A32] transition-all cursor-pointer shadow-lg select-none"
        >
          {soundActive ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#C85A32] motion-safe:animate-pulse" />
              <span className="hidden lg:inline">Sound: On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#B88B4A]/70" />
              <span className="hidden lg:inline">Sound: Off</span>
            </>
          )}
        </button>

        {/* Monumental Split Display Typography */}
        <div
          className="absolute inset-x-0 top-32 z-20 pointer-events-none flex flex-col items-center justify-start gap-1 px-4 text-center md:inset-0 md:flex-row md:justify-between md:gap-0 md:px-12 lg:px-20 md:py-0 transition-opacity duration-200"
          style={{ opacity: splitOpacity }}
        >
          <div
            className="max-w-full text-center md:text-left transition-transform duration-75 ease-out"
            style={{ transform: `translate3d(${-splitShift}px, 0, 0)` }}
          >
            <span className="hidden md:block font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#E9D7B7]/90 mb-2">
              Eastern Himalayan Expedition House
            </span>
            <h1 className="font-serif-display text-5xl sm:text-7xl xl:text-[106px] font-light leading-[0.88] tracking-[-0.03em] text-[#FAF8F3] drop-shadow-[0_18px_48px_rgba(0,0,0,0.75)]">
              Above the
            </h1>
          </div>

          <div
            className="max-w-full text-center md:text-right transition-transform duration-75 ease-out"
            style={{ transform: `translate3d(${splitShift}px, 0, 0)` }}
          >
            <span className="hidden md:block font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#E9D7B7]/90 mb-2">
              15 Hubs · 16 Circuits · 6 Stays · 17 Cabs
            </span>
            <p className="font-serif-display text-5xl sm:text-7xl xl:text-[106px] font-light italic leading-[0.88] tracking-[-0.03em] text-[#E9D7B7] drop-shadow-[0_18px_48px_rgba(0,0,0,0.75)]">
              Cloudline
            </p>
          </div>
        </div>

        {/* Central Expanding Architectural Pass Aperture */}
        <div
          className="relative overflow-hidden border border-[#B88B4A]/40 shadow-[0_40px_140px_rgba(0,0,0,0.8)] transition-[border-radius,box-shadow] duration-200 ease-out"
          style={{
            width: `min(${widthVw}vw, 100vw)`,
            height: `${heightVh}svh`,
            borderRadius: `${radiusTop}px ${radiusTop}px ${radiusBottom}px ${radiusBottom}px`,
            boxShadow: `0 40px 140px rgba(0,0,0,0.82), 0 0 ${Math.round(p * 42)}px rgba(184, 139, 74, 0.22)`
          }}
        >
          {/* Background Dawn Gradient (Visible while image loads) */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#141d26] via-[#212c37] to-[#080C0E]" />

          {/* High-Altitude Massif Imagery */}
          <img
            src="/images/himalayas/kanchenjunga_sunrise.jpg"
            alt="First dawn light across Mount Kanchenjunga in the Eastern Himalayas"
            loading="eager"
            fetchPriority="high"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ transform: `scale(${1.07 - p * 0.07})` }}
          />

          {/* Cinematic Alpenglow & Architectural Vignette */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#080C0E]/60 via-[#080C0E]/15 to-[#080C0E]/90 pointer-events-none" />

          {/* Subtle Drifting Valley Mist (Canvas) */}
          <canvas
            ref={mistCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen"
            aria-hidden="true"
          />

          {/* Revealed Editorial Pitch & Primary Actions — Cleanly spaced above Compass */}
          <div
            className="absolute inset-x-0 bottom-24 sm:bottom-28 z-20 px-5 sm:px-10 text-center flex flex-col items-center gap-4 transition-opacity duration-300"
            style={{ opacity: Math.min(1, 0.55 + p * 0.55) }}
          >
            <p className="max-w-2xl text-sm sm:text-base md:text-lg text-[#FAF8F3]/95 font-light leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
              Private Himalayan expeditions across Darjeeling, Sikkim, Zuluk Old Silk Route, Dooars, Bhutan &amp; Northeast India—crafted directly from our Bagdogra (IXB) operations desk.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <MagneticControl maxDistance={8} strength={0.32} pressDepth={false}>
                <button
                  type="button"
                  onClick={() => {
                    triggerTactileFeedback('click');
                    openQuickEnquiry({
                      type: 'custom',
                      title: 'Bespoke Eastern Himalayan Journey',
                      subtitle: 'Tailored itinerary, permits & mountain vehicle quotation from Bagdogra (IXB) Desk',
                      priceLabel: 'Bespoke Quotation'
                    });
                  }}
                  className="cc-btn-vermilion px-6 py-3 text-xs sm:text-sm uppercase cursor-pointer shadow-xl hover:scale-[1.03] active:scale-95 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Plan a Journey</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </MagneticControl>

              <Link
                to="/packages"
                onClick={() => triggerTactileFeedback('click')}
                className="min-h-[46px] px-5 sm:px-6 py-3 rounded-full bg-[#080C0E]/78 hover:bg-[#162620] text-[#FAF8F3] border border-[#B88B4A]/45 font-mono-tech text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 backdrop-blur-md transition-all hover:scale-[1.03] active:scale-95"
              >
                <span>Explore 16 Circuits</span>
                <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('snap');
                  window.dispatchEvent(new CustomEvent('mte-open-concierge', { detail: { tab: 'chat' } }));
                }}
                className="min-h-[46px] px-5 py-3 rounded-full bg-[#162620]/85 hover:bg-[#1f352d] text-[#E9D7B7] border border-[#E9D7B7]/35 font-mono-tech text-xs uppercase tracking-[0.15em] inline-flex items-center gap-2 backdrop-blur-md transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>Ask Aria AI</span>
              </button>
            </div>
          </div>

          {/* Interactive Keyboard & Click Cue to advance aperture */}
          {!reducedMotion && p < 0.25 && (
            <button
              type="button"
              onClick={() => {
                triggerTactileFeedback('aperture');
                const stage = stageRef.current;
                if (stage) {
                  window.scrollTo({
                    top: stage.offsetTop + window.innerHeight * 0.72,
                    behavior: 'smooth'
                  });
                }
              }}
              className="hidden sm:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-0.5 text-[#E9D7B7]/85 hover:text-[#FAF8F3] transition-colors cursor-pointer group"
              aria-label="Advance into Himalayan Pass Aperture"
            >
              <span className="font-mono-tech text-[9px] uppercase tracking-[0.24em]">
                Scroll to Enter Pass
              </span>
              <ChevronDown className="w-3.5 h-3.5 motion-safe:animate-bounce text-[#B88B4A]" />
            </button>
          )}
        </div>

        {/* Floating Journey Compass Pill */}
        <div
          role="region"
          aria-label="Journey Compass"
          className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#080C0E]/88 border border-[#B88B4A]/42 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.72)] max-w-[94vw] overflow-x-auto no-scrollbar"
        >
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#B88B4A] pl-1 pr-2 border-r border-[#F4F0E8]/15 shrink-0">
            <Compass className="w-3.5 h-3.5" />
            Compass
          </span>

          {moods.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                triggerTactileFeedback('snap');
                onSelectMood(idx);
                document.getElementById('emotion-discovery')?.scrollIntoView({
                  behavior: reducedMotion ? 'auto' : 'smooth'
                });
              }}
              className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeMoodIdx === idx
                  ? 'bg-[#C85A32] text-[#FAF8F3] shadow-md'
                  : 'text-[#F4F0E8]/85 hover:bg-[#F4F0E8]/14 hover:text-[#FAF8F3]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

      </div>
    </section>
  );
};
