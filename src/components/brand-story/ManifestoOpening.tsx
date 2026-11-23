import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Compass } from 'lucide-react';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

/**
 * Act I — Film-Title Sequence Opening for the /about Brand Story.
 * Full-bleed obsidian-slate & Kanchenjunga alpenglow composition with subtle
 * scroll-driven depth parallax and automatic reduced-motion bypass.
 */
export const ManifestoOpening: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(Boolean(mq?.matches));
    sync();
    mq?.addEventListener?.('change', sync);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = Math.max(1, el.offsetHeight);
        const passed = Math.min(total, Math.max(0, -rect.top));
        setScrollProgress(passed / total);
      });
    };

    if (!mq?.matches) {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      mq?.removeEventListener?.('change', sync);
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const p = reducedMotion ? 0 : scrollProgress;
  const imgScale = 1.04 + p * 0.08;
  const imgShiftY = Math.round(p * 48);
  const textOpacity = Math.max(0.15, 1 - p * 1.15);

  return (
    <section
      ref={sectionRef}
      data-header-theme="dark"
      aria-label="MyTravelExpert Himalayan Manifesto Opening"
      className="hm-grain relative min-h-[94svh] w-full bg-[#080C0E] text-[#FAF8F3] flex flex-col justify-between pt-28 sm:pt-32 pb-12 overflow-hidden border-b border-[#B88B4A]/25"
    >
      {/* Full-Bleed Kanchenjunga Dawn Plate with Subtle Spatial Parallax */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/images/himalayas/kanchenjunga_sunrise.jpg"
          alt="First dawn light illuminating Mount Kanchenjunga above the Eastern Himalayan cloudline"
          width={1376}
          height={768}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center opacity-58"
          style={{
            transform: `translate3d(0, ${imgShiftY}px, 0) scale(${imgScale})`,
            willChange: reducedMotion ? 'auto' : 'transform'
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#080C0E]/82 via-[#080C0E]/42 to-[#080C0E]/96"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 52% at 50% 38%, rgba(184,139,74,0.16), rgba(200,90,50,0.06) 45%, transparent 74%)'
          }}
        />
      </div>

      {/* Top Editorial Telemetry Bar */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 w-full flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs variant="dark" />
        <div className="flex items-center gap-3 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E9D7B7]/85">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080C0E]/70 backdrop-blur-md border border-[#B88B4A]/35">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>26.6986° N · 88.3117° E · Bagdogra (IXB)</span>
          </span>
        </div>
      </div>

      {/* Center Film-Title Monograph Lockup */}
      <div
        className="relative z-10 max-w-[1220px] mx-auto px-5 sm:px-10 w-full my-auto py-14 sm:py-20 text-center"
        style={{ opacity: textOpacity }}
      >
        <p className="font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#E9D7B7] mb-6">
          A Himalayan Monograph · Bagdogra Operations House
        </p>

        <h1 className="font-serif-display text-4xl sm:text-6xl md:text-7xl lg:text-[84px] font-light leading-[0.98] tracking-[-0.025em] text-[#FAF8F3] drop-shadow-[0_18px_48px_rgba(0,0,0,0.72)]">
          We do not sell mountains.
          <span className="block italic text-[#E9D7B7] mt-2">
            We guide you into their stillness.
          </span>
        </h1>

        <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg md:text-[19px] text-[#FAF8F3]/82 font-light leading-relaxed">
          From our ground desk near Bagdogra Airport (IXB) and New Jalpaiguri (NJP), MyTravelExpert plans unhurried, permit-verified journeys across Darjeeling, Sikkim, Zuluk’s Old Silk Route, Dooars, Bhutan, and Northeast India.
        </p>

        {/* Minimal Horizontal Monograph Rule */}
        <div className="mt-10 flex items-center justify-center gap-4 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
          <span className="h-px w-10 sm:w-16 bg-[#B88B4A]/45" aria-hidden="true" />
          <span>126 M Foothills — 5,430 M Glacial Passes</span>
          <span className="h-px w-10 sm:w-16 bg-[#B88B4A]/45" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Scroll Thread Cue */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 w-full flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FAF8F3]/50">
          About MyTravelExpert · Eastern Himalayas
        </span>

        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback('light');
            document.getElementById('manifesto-sequence')?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth'
            });
          }}
          className="inline-flex flex-col items-center gap-1.5 text-[#E9D7B7]/85 hover:text-[#FAF8F3] transition-colors cursor-pointer"
          aria-label="Scroll to read the Himalayan Manifesto"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em]">
            Read the Manifesto
          </span>
          <ChevronDown className="w-4 h-4 text-[#B88B4A] hm-thread-drop" />
        </button>

        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FAF8F3]/50">
          Direct Ground Operations · PIN 734014
        </span>
      </div>
    </section>
  );
};
