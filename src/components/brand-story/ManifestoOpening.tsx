import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Compass, Mountain, Sun } from 'lucide-react';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface LightStudy {
  id: string;
  time: string;
  label: string;
  location: string;
  elevation: string;
  elevationNum: number;
  image: string;
  alt: string;
  glow: string;
  caption: string;
}

const LIGHT_STUDIES: LightStudy[] = [
  {
    id: 'dawn',
    time: '05:18 IST',
    label: 'Dawn Alpenglow',
    location: 'Kanchenjunga Massif',
    elevation: '8,586 M',
    elevationNum: 8586,
    image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    alt: 'First dawn light illuminating Mount Kanchenjunga above the Eastern Himalayan cloudline',
    glow: 'radial-gradient(ellipse 70% 54% at 50% 34%, rgba(200,90,50,0.18), rgba(184,139,74,0.12) 44%, transparent 74%)',
    caption: 'First light across the Eastern Himalayan skyline'
  },
  {
    id: 'mist',
    time: '09:40 IST',
    label: 'Cloudline Tea Mist',
    location: 'Darjeeling Ridges',
    elevation: '2,042 M',
    elevationNum: 2042,
    image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    alt: 'Misty tea terraces folding across Darjeeling hillsides beneath the Himalayas',
    glow: 'radial-gradient(ellipse 70% 54% at 50% 34%, rgba(184,139,74,0.18), rgba(92,148,110,0.10) 46%, transparent 74%)',
    caption: 'Morning mist drifting over heritage Darjeeling tea slopes'
  },
  {
    id: 'glacial',
    time: '16:50 IST',
    label: 'Glacial Silence',
    location: 'Gurudongmar · North Sikkim',
    elevation: '5,430 M',
    elevationNum: 5430,
    image: '/images/himalayas/gurudongmar_lake.jpg',
    alt: 'Sacred high-altitude Gurudongmar Lake framed by snow peaks in North Sikkim',
    glow: 'radial-gradient(ellipse 70% 54% at 50% 34%, rgba(164,198,214,0.20), rgba(184,139,74,0.08) 46%, transparent 74%)',
    caption: 'Thin air and mirror-still waters above the timberline'
  }
];

/**
 * Act I — Wave 11 Dramatic Cinematic Opening for /about.
 * Features an architectural aperture frame, 3 interactive authentic Himalayan light plates,
 * subtle scroll-responsive depth parallax & elevation contour, and full reduced-motion comfort.
 */
export const ManifestoOpening: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeLightIdx, setActiveLightIdx] = useState(0);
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

  const currentStudy = LIGHT_STUDIES[activeLightIdx];
  const p = reducedMotion ? 0 : scrollProgress;
  const imgScale = 1.03 + p * 0.08;
  const imgShiftY = Math.round(p * 44);
  const lockupShiftY = Math.round(p * -18);
  const lockupOpacity = Math.max(0.22, 1 - p * 1.05);
  const contourOffset = Math.round(p * 26);

  return (
    <section
      ref={sectionRef}
      data-header-theme="dark"
      aria-label="MyTravelExpert Himalayan Manifesto Opening"
      className="hm-grain relative min-h-[100svh] w-full bg-[#080C0E] text-[#FAF8F3] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-12 overflow-hidden border-b border-[#B88B4A]/25"
    >
      {/* Full-Bleed Multi-Plate Himalayan Light Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {LIGHT_STUDIES.map((study, idx) => {
          const isCurrent = idx === activeLightIdx;
          return (
            <img
              key={study.id}
              src={study.image}
              alt={study.alt}
              width={1376}
              height={768}
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              decoding="async"
              className={`hm-plate-img absolute inset-0 w-full h-full object-cover object-center ${
                isCurrent ? 'opacity-62' : 'opacity-0 pointer-events-none'
              }`}
              style={{
                transform: isCurrent
                  ? `translate3d(0, ${imgShiftY}px, 0) scale(${imgScale})`
                  : 'scale(1.09)',
                willChange: reducedMotion ? 'auto' : 'transform, opacity'
              }}
            />
          );
        })}

        {/* Layered Architectural Vignette for Guaranteed Typography Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#080C0E]/86 via-[#080C0E]/44 to-[#080C0E]/96"
        />

        {/* Dynamic Light-Study Atmospheric Wash */}
        <div
          aria-hidden="true"
          className="hm-ambient-wash absolute inset-0 pointer-events-none"
          style={{ background: currentStudy.glow }}
        />

        {/* Subtle Sculpted Himalayan Ridge Contour Line */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-28 sm:h-40 opacity-30 pointer-events-none"
          style={{
            transform: `translate3d(0, ${contourOffset}px, 0)`
          }}
        >
          <path
            d="M0 190 L160 154 L285 168 L440 112 L595 144 L740 62 L890 128 L1045 84 L1210 146 L1335 122 L1440 162 L1440 220 L0 220 Z"
            fill="rgba(8,12,14,0.55)"
          />
          <path
            d="M0 190 L160 154 L285 168 L440 112 L595 144 L740 62 L890 128 L1045 84 L1210 146 L1335 122 L1440 162"
            fill="none"
            stroke="rgba(233,215,183,0.45)"
            strokeWidth="1.25"
          />
        </svg>
      </div>

      {/* Top Editorial Telemetry Bar */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 w-full flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs variant="dark" />
        <div className="flex items-center gap-2.5 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E9D7B7]/90">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080C0E]/78 backdrop-blur-md border border-[#B88B4A]/38">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>26.6986° N · 88.3117° E · Bagdogra (IXB)</span>
          </span>
        </div>
      </div>

      {/* Center Architectural Aperture & Film-Title Monograph Lockup */}
      <div
        className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-10 w-full my-auto py-8 sm:py-12"
        style={{
          opacity: lockupOpacity,
          transform: `translate3d(0, ${lockupShiftY}px, 0)`
        }}
      >
        <div className="hm-reticle hm-aperture-frame rounded-[28px] sm:rounded-[36px] border border-[#B88B4A]/28 bg-[#080C0E]/42 backdrop-blur-[3px] px-5 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16 text-center shadow-[0_32px_120px_rgba(0,0,0,0.55)]">
          {/* Eyebrow + Live Study Metadata */}
          <div className="hm-reveal-1 inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-[#080C0E]/72 border border-[#B88B4A]/35 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#E9D7B7] mb-6 sm:mb-7">
            <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>A Himalayan Monograph · Bagdogra Operations House</span>
          </div>

          <h1 className="hm-reveal-2 font-serif-display text-4xl sm:text-6xl md:text-7xl lg:text-[82px] font-light leading-[0.98] tracking-[-0.025em] text-[#FAF8F3] drop-shadow-[0_18px_48px_rgba(0,0,0,0.72)]">
            We do not sell mountains.
            <span className="block italic text-[#E9D7B7] mt-2">
              We guide you into their stillness.
            </span>
          </h1>

          <p className="hm-reveal-3 mt-6 sm:mt-8 max-w-2xl mx-auto text-sm sm:text-base md:text-[18px] text-[#FAF8F3]/88 font-light leading-relaxed">
            From our ground desk near Bagdogra Airport (IXB) and New Jalpaiguri (NJP), MyTravelExpert plans unhurried, permit-verified journeys across Darjeeling, Sikkim, Zuluk's Old Silk Route, Dooars, Bhutan, and Northeast India.
          </p>

          {/* Interactive Himalayan Light-Study Switcher */}
          <div className="hm-reveal-4 mt-8 sm:mt-10 pt-6 border-t border-[#FAF8F3]/12 flex flex-col items-center gap-4">
            <div
              role="tablist"
              aria-label="Preview Himalayan Atmosphere and Light"
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {LIGHT_STUDIES.map((study, idx) => {
                const isSelected = idx === activeLightIdx;
                return (
                  <button
                    key={study.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      triggerTactileFeedback('light');
                      setActiveLightIdx(idx);
                    }}
                    className={`min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#C85A32] text-[#FAF8F3] shadow-lg ring-1 ring-[#E9D7B7]/45'
                        : 'bg-[#080C0E]/75 text-[#FAF8F3]/78 border border-[#FAF8F3]/18 hover:border-[#B88B4A] hover:text-[#FAF8F3]'
                    }`}
                  >
                    <Sun className={`w-3 h-3 ${isSelected ? 'text-[#FAF8F3]' : 'text-[#B88B4A]'}`} />
                    <span>{study.label}</span>
                    <span className="hidden sm:inline opacity-75">· {study.elevation}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E9D7B7]/80">
              <span>{currentStudy.time}</span>
              <span className="opacity-40">·</span>
              <span>{currentStudy.location}</span>
              <span className="hidden sm:inline opacity-40">·</span>
              <span className="hidden sm:inline text-[#FAF8F3]/65">{currentStudy.caption}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Thread Cue & Ground Truth Anchors */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 w-full flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FAF8F3]/55">
          126 M Foothills — 5,430 M Glacial Passes
        </span>

        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback('light');
            document.getElementById('manifesto-sequence')?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth'
            });
          }}
          className="inline-flex flex-col items-center gap-1 text-[#E9D7B7]/90 hover:text-[#FAF8F3] transition-colors cursor-pointer py-1"
          aria-label="Scroll to read the Himalayan Manifesto"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em]">
            Read the Manifesto
          </span>
          <ChevronDown className="w-4 h-4 text-[#B88B4A] hm-thread-drop" />
        </button>

        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FAF8F3]/55">
          Direct Ground Operations · PIN 734014
        </span>
      </div>
    </section>
  );
};