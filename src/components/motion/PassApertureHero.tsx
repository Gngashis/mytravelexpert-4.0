import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Sparkles, ChevronDown } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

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
 * The Pass Aperture Hero — Signature CLOUDLINE & CEDAR opening sequence.
 * Integrates Jesko Jets-inspired architectural aperture framing, Antigravity 1's
 * drifting valley-mist canvas (viewport-gated & DPR-capped), and Safeer's
 * floating Journey Compass pill with instant prefers-reduced-motion fallback.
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

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Scroll-scrubbed aperture expansion (0 -> 1)
  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    let ticking = false;
    const update = () => {
      ticking = false;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      setProgress(scrolled / scrollable);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  // Viewport-gated subtle drifting silver valley mist (Antigravity 1 inspired)
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = mistCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let inView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const particles = Array.from({ length: 22 }).map(() => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.48 + Math.random() * 0.44),
      r: (60 + Math.random() * 110) * dpr,
      vx: (0.18 + Math.random() * 0.34) * dpr,
      alpha: 0.035 + Math.random() * 0.065
    }));

    const render = () => {
      if (inView && !document.hidden) {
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
      }
      animId = window.requestAnimationFrame(render);
    };
    animId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      window.cancelAnimationFrame(animId);
    };
  }, [reducedMotion]);

  const p = reducedMotion ? 1 : progress;
  const widthVw = 60 + p * 40;
  const heightVh = 66 + p * 34;
  const radiusTop = Math.round((1 - p) * 240);
  const radiusBottom = Math.round((1 - p) * 20);
  const splitShift = Math.round(p * 100);
  const splitOpacity = Math.max(0.08, 1 - p * 0.95);

  return (
    <section
      ref={stageRef}
      id="hero-stage"
      data-header-theme="dark"
      aria-label="Eastern Himalayas Cinematic Opening"
      className={`relative w-full bg-[#0E1318] text-[#F4F0E8] ${reducedMotion ? 'h-[100svh]' : 'h-[168vh]'}`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        {/* Top geographic telemetry strip */}
        <div
          className="absolute top-22 sm:top-24 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#0E1318]/70 border border-[#B88B4A]/35 backdrop-blur-md text-[10px] sm:text-xs font-mono-tech uppercase tracking-[0.2em] text-[#B88B4A] whitespace-nowrap max-w-[92vw] truncate"
          style={{ opacity: Math.max(0.25, 1 - p * 0.6) }}
        >
          Bagdogra (IXB) &amp; NJP Desk · 27.7025° N, 88.1475° E · Darjeeling · Sikkim · Bhutan
        </div>

        {/* Monumental Split Display Typography */}
        <div
          className="absolute inset-0 z-20 pointer-events-none flex flex-col md:flex-row items-center justify-between px-6 sm:px-10 lg:px-16 py-32 md:py-0"
          style={{ opacity: splitOpacity }}
        >
          <div
            className="text-center md:text-left"
            style={{ transform: `translate3d(${-splitShift}px, 0, 0)` }}
          >
            <span className="hidden md:block font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A] mb-2">
              Eastern Himalayan Expedition House
            </span>
            <h1 className="font-serif-display text-5xl sm:text-7xl xl:text-[94px] font-light leading-[0.92] tracking-[-0.025em] text-[#F4F0E8] drop-shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
              Above the
            </h1>
          </div>

          <div
            className="text-center md:text-right"
            style={{ transform: `translate3d(${splitShift}px, 0, 0)` }}
          >
            <span className="hidden md:block font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A] mb-2">
              15 Hubs · 16 Circuits · 6 Stays · 17 Cabs
            </span>
            <p className="font-serif-display text-5xl sm:text-7xl xl:text-[94px] font-light italic leading-[0.92] tracking-[-0.025em] text-[#E9D7B7] drop-shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
              Cloudline
            </p>
          </div>
        </div>

        {/* Central Expanding Architectural Pass Aperture */}
        <div
          className="relative overflow-hidden border border-[#B88B4A]/35 shadow-[0_36px_120px_rgba(0,0,0,0.72)] will-change-[width,height,border-radius]"
          style={{
            width: `min(${widthVw}vw, 100vw)`,
            height: `${heightVh}svh`,
            borderRadius: `${radiusTop}px ${radiusTop}px ${radiusBottom}px ${radiusBottom}px`
          }}
        >
          <img
            src="/images/himalayas/kanchenjunga_sunrise.jpg"
            alt="First dawn light across Mount Kanchenjunga in the Eastern Himalayas"
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover object-center transition-transform duration-300 ease-out"
            style={{ transform: `scale(${1.08 - p * 0.08})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1318]/65 via-[#0E1318]/22 to-[#0E1318]/82 pointer-events-none" />
          <canvas
            ref={mistCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen"
            aria-hidden="true"
          />

          {/* Revealed Editorial Pitch & Primary Actions as Aperture Opens */}
          <div
            className="absolute inset-x-0 bottom-28 sm:bottom-32 z-20 px-5 sm:px-10 text-center flex flex-col items-center gap-4 transition-opacity duration-300"
            style={{ opacity: Math.min(1, 0.35 + p * 0.9) }}
          >
            <p className="max-w-2xl text-sm sm:text-base md:text-lg text-[#F4F0E8]/92 font-light leading-relaxed drop-shadow">
              Bespoke Himalayan journeys across Darjeeling, Sikkim, Zuluk Old Silk Route, Dooars, Bhutan &amp; Northeast India—coordinated directly from our Bagdogra (IXB) operations desk.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'custom',
                    title: 'Bespoke Eastern Himalayan Journey',
                    subtitle: 'Tailored itinerary, permits & mountain vehicle quotation from Bagdogra (IXB) Desk',
                    priceLabel: 'Bespoke Quotation'
                  })
                }
                className="cc-btn-vermilion px-6 py-3 text-xs sm:text-sm uppercase cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Plan a Journey</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <Link
                to="/packages"
                className="min-h-[46px] px-6 py-3 rounded-full bg-[#0E1318]/75 hover:bg-[#162620] text-[#F4F0E8] border border-[#B88B4A]/45 font-mono-tech text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 backdrop-blur-md transition-colors"
              >
                <span>Explore 16 Circuits</span>
                <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
              </Link>
            </div>
          </div>

          {!reducedMotion && p < 0.2 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 hidden sm:flex flex-col items-center gap-1 text-[#B88B4A]/90 pointer-events-none">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em]">Scroll to Enter Pass</span>
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
            </div>
          )}
        </div>

        {/* Floating Journey Compass Pill (Safeer-inspired quick mood & discovery bar) */}
        <div
          role="region"
          aria-label="Journey Compass"
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#0E1318]/82 border border-[#B88B4A]/40 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.55)] max-w-[94vw] overflow-x-auto no-scrollbar"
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
                onSelectMood(idx);
                document.getElementById('emotion-discovery')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
              }}
              className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeMoodIdx === idx
                  ? 'bg-[#C85A32] text-[#FAF8F3]'
                  : 'text-[#F4F0E8]/85 hover:bg-[#F4F0E8]/12 hover:text-[#FAF8F3]'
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
