import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Mountain } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface ManifestoChapter {
  roman: string;
  eyebrow: string;
  elevation: string;
  peakMeters: number;
  coordinates: string;
  title: string;
  emphasis: string;
  prose: string;
  footnote: string;
  image: string;
  imageAlt: string;
  companionImage: string;
  companionCaption: string;
}

const CHAPTERS: ManifestoChapter[] = [
  {
    roman: 'I',
    eyebrow: 'The Threshold',
    elevation: '126 M → 2,042 M',
    peakMeters: 2042,
    coordinates: '27°02′ N · 88°16′ E · DARJEELING',
    title: 'Every real mountain journey begins',
    emphasis: 'before the climb.',
    prose:
      'Most itineraries fail before the first hairpin bend—rushed transfers, unverified room promises, or permits left to chance. Because our operations desk sits directly at Bagdogra (IXB), we treat the plains-to-pass ascent as a single, continuous choreography.',
    footnote: 'Direct Bagdogra (IXB) & NJP arrival dispatch with hill-trained mountain chauffeurs.',
    image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    imageAlt: 'Misty tea terraces folding across Darjeeling hillsides beneath the Eastern Himalayas',
    companionImage: '/images/himalayas/darjeeling_train.jpg',
    companionCaption: 'Darjeeling Himalayan Railway'
  },
  {
    roman: 'II',
    eyebrow: 'The Pace of Altitude',
    elevation: '2,700 M → 5,430 M',
    peakMeters: 5430,
    coordinates: '27°43′ N · 88°33′ E · NORTH SIKKIM',
    title: 'Altitude rewards patience,',
    emphasis: 'never haste.',
    prose:
      'Climbing from Gangtok toward Lachung, Yumthang, and sacred Gurudongmar Lake demands respect for mountain weather, acclimatization, and border checkpoints. We design days around light and road conditions—leaving room for silence rather than cramming checklists.',
    footnote: 'Protected Area Permits, Tsomgo/Nathula advisories (closed Mondays), and acclimatized pacing.',
    image: '/images/himalayas/lachen.jpg',
    imageAlt: 'High-altitude alpine valley and snow ridges in Lachen, North Sikkim',
    companionImage: '/images/himalayas/gurudongmar_lake.jpg',
    companionCaption: 'Gurudongmar · 5,430 M'
  },
  {
    roman: 'III',
    eyebrow: 'The Unseen Craft',
    elevation: '2,334 M → 3,120 M',
    peakMeters: 3120,
    coordinates: '27°35′ N · 89°52′ E · ROYAL BHUTAN',
    title: 'True hospitality is measured in what',
    emphasis: 'never goes wrong.',
    prose:
      'Whether coordinating an overland border crossing at Phuentsholing with official Bhutan Sustainable Development Fee (SDF) guidance or confirming heating and backup power at our contracted stays in Pelling and Gangtok, the quiet logistics are what protect your peace of mind.',
    footnote: '6 contracted partner stays, 17 dedicated India & Bhutan mountain vehicles, and verified permit briefings.',
    image: '/images/himalayas/punakha.jpg',
    imageAlt: 'Punakha Dzong standing at the confluence of two glacial rivers in Bhutan',
    companionImage: '/images/himalayas/bhutan_dzong.jpg',
    companionCaption: 'Western Bhutan Dzongs'
  },
  {
    roman: 'IV',
    eyebrow: 'The Quiet Promise',
    elevation: '2,865 M → 4,000 M',
    peakMeters: 4000,
    coordinates: '27°15′ N · 88°46′ E · OLD SILK ROUTE',
    title: 'Radical clarity over',
    emphasis: 'invented claims.',
    prose:
      'We publish zero misleading teaser rates. Every quotation is prepared transparently for your exact dates, party size, and vehicle class—backed by published cancellation and refund terms you can read before you ever confirm a booking.',
    footnote: 'Zero-price transparency, published Terms & Privacy safeguards, and direct human coordination.',
    image: '/images/himalayas/zuluk.jpg',
    imageAlt: 'The 32 hairpin switchbacks of the Old Silk Route climbing above Zuluk in East Sikkim',
    companionImage: '/images/himalayas/nathula.jpg',
    companionCaption: 'East Sikkim High Passes'
  }
];

/**
 * Act II — Wave 11 Scroll-Driven Altitude Manifesto.
 * Combines a continuous scroll-synced elevation gauge, depth-layered sticky film plate
 * with companion contact-sheet inset, interactive controls, and native mobile story cards.
 */
export const ScrollManifestoSequence: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [sequenceProgress, setSequenceProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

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
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.7);
        const passed = Math.min(scrollable, Math.max(0, -rect.top + window.innerHeight * 0.15));
        setSequenceProgress(Math.min(1, Math.max(0, passed / scrollable)));
      });
    };

    if (!mq?.matches) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    return () => {
      mq?.removeEventListener?.('change', sync);
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIdx);
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      {
        rootMargin: '-15% 0px -70% 0px',
        threshold: 0
      }
    );

    chapterRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS[activeIdx];
  const progressPct = reducedMotion
    ? Math.round(((activeIdx + 1) / CHAPTERS.length) * 100)
    : Math.max(12, Math.round(sequenceProgress * 100));

  const selectChapter = (idx: number, shouldScroll = true) => {
    const bounded = (idx + CHAPTERS.length) % CHAPTERS.length;
    triggerTactileFeedback('light');
    setActiveIdx(bounded);
    if (shouldScroll) {
      chapterRefs.current[bounded]?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="manifesto-sequence"
      aria-label="Four Principles of Himalayan Travel"
      className="relative bg-[#F4F0E8] cc-parchment-grain text-[#162620] py-18 sm:py-28 border-b border-[#162620]/14"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        {/* Section Prelude */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 sm:pb-12 border-b border-[#162620]/14">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#C85A32] font-semibold">
              The Manifesto · Four Principles
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#162620] mt-2 leading-[1.03]">
              How we shape <em className="italic">unhurried altitude.</em>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#4E5A55]/85 max-w-lg font-light leading-relaxed">
            Four chapters. Each anchored to verified elevations, corridors, and permits. Scroll, step, or tap to navigate.
          </p>
        </div>

        {/* Mobile Compact Elevation Telemetry Ribbon (< lg) */}
        <div className="lg:hidden sticky top-[72px] z-20 mt-6 -mx-1 px-3.5 py-2.5 rounded-2xl bg-[#080C0E]/92 backdrop-blur-md border border-[#B88B4A]/35 text-[#FAF8F3] flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2 min-w-0 font-mono-tech text-[10px] uppercase tracking-[0.16em]">
            <Mountain className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
            <span className="text-[#E9D7B7] truncate">
              {current.roman} · {current.eyebrow}
            </span>
          </div>
          <span className="font-mono-tech text-[10px] text-[#B88B4A] shrink-0">
            {current.elevation}
          </span>
        </div>

        {/* Sticky Split-Stage Editorial Sequence */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left 5 Cols: Scroll-Directed Monograph Chapters with Vertical Elevation Spine */}
          <div className="lg:col-span-5 relative">
            {/* Desktop Continuous Brass Elevation Progress Spine */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-8 bottom-8 w-[2px] bg-[#162620]/12 rounded-full overflow-hidden"
            >
              <div
                className="w-full bg-gradient-to-b from-[#C85A32] to-[#B88B4A] transition-[height] duration-200 ease-out"
                style={{ height: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-12 lg:space-y-28 lg:py-8">
              {CHAPTERS.map((ch, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <article
                    key={ch.roman}
                    ref={(el) => {
                      chapterRefs.current[idx] = el;
                    }}
                    data-chapter-idx={idx}
                    onClick={() => {
                      triggerTactileFeedback('light');
                      setActiveIdx(idx);
                    }}
                    className={`cursor-pointer transition-all duration-500 border-l-2 lg:border-l-0 pl-5 sm:pl-7 lg:pl-9 py-2 relative ${
                      isActive
                        ? 'border-[#C85A32] opacity-100'
                        : 'border-[#162620]/15 opacity-62 hover:opacity-92'
                    }`}
                  >
                    {/* Desktop Spine Node */}
                    <span
                      aria-hidden="true"
                      className={`hidden lg:block absolute -left-[4px] top-4 w-2.5 h-2.5 rounded-full border-2 transition-all duration-300 ${
                        isActive
                          ? 'bg-[#C85A32] border-[#F4F0E8] scale-125 shadow-[0_0_0_4px_rgba(200,90,50,0.18)]'
                          : 'bg-[#FAF8F3] border-[#162620]/30'
                      }`}
                    />

                    <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em]">
                      <span className="text-[#C85A32] font-semibold">
                        Chapter {ch.roman} · {ch.eyebrow}
                      </span>
                      <span className="text-[#4E5A55]">{ch.elevation}</span>
                    </div>

                    <h3 className="font-serif-display text-3xl sm:text-4xl font-light text-[#162620] mt-3 leading-[1.08]">
                      {ch.title} <em className="italic text-[#162620]">{ch.emphasis}</em>
                    </h3>

                    <p className="mt-4 text-base text-[#4E5A55] leading-relaxed font-light">
                      {ch.prose}
                    </p>

                    <p className="mt-5 pt-4 border-t border-[#162620]/10 font-mono-tech text-xs text-[#162620]/78 leading-relaxed">
                      {ch.footnote}
                    </p>

                    {/* Mobile-only full-bleed plate with subtle coordinates */}
                    <div className="mt-6 lg:hidden relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#080C0E] border border-[#162620]/14 shadow-md">
                      <img
                        src={ch.image}
                        alt={ch.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7]">
                        <span className="truncate">{ch.coordinates}</span>
                        <span className="text-[#FAF8F3]/75 shrink-0">0{idx + 1} / 04</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right 7 Cols: Desktop Sticky Depth-Layered Photographic Monograph Plate */}
          <div className="hidden lg:block lg:col-span-7 sticky top-26">
            <div className="hm-reticle relative h-[650px] rounded-[32px] overflow-hidden bg-[#080C0E] border border-[#B88B4A]/38 shadow-[0_36px_110px_rgba(8,12,14,0.32)]">
              {CHAPTERS.map((ch, idx) => (
                <img
                  key={ch.image}
                  src={ch.image}
                  alt={ch.imageAlt}
                  width={1376}
                  height={768}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`hm-plate-img absolute inset-0 w-full h-full object-cover ${
                    idx === activeIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-106 pointer-events-none'
                  }`}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/94 via-[#080C0E]/20 to-[#080C0E]/38 pointer-events-none" />

              {/* Top Telemetry & Manual Step Controls */}
              <div className="absolute top-6 left-6 right-6 z-20 flex items-center justify-between gap-3">
                <span className="px-3.5 py-1.5 rounded-full bg-[#080C0E]/80 backdrop-blur-md border border-[#B88B4A]/42 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E9D7B7] inline-flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>{current.elevation}</span>
                </span>

                <div className="flex items-center gap-2">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FAF8F3]/80 bg-[#080C0E]/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#FAF8F3]/14">
                    PLATE 0{activeIdx + 1} / 04
                  </span>
                  <button
                    type="button"
                    onClick={() => selectChapter(activeIdx - 1)}
                    aria-label="Previous manifesto chapter"
                    className="w-9 h-9 rounded-full bg-[#080C0E]/75 hover:bg-[#C85A32] border border-[#FAF8F3]/18 text-[#FAF8F3] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectChapter(activeIdx + 1)}
                    aria-label="Next manifesto chapter"
                    className="w-9 h-9 rounded-full bg-[#080C0E]/75 hover:bg-[#C85A32] border border-[#FAF8F3]/18 text-[#FAF8F3] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Companion Contact-Sheet Detail Inset (Spatial Depth Layer) */}
              <div className="hm-inset-card absolute right-6 bottom-28 z-20 w-[196px] rounded-2xl overflow-hidden bg-[#080C0E]/90 backdrop-blur-md border border-[#E9D7B7]/32 shadow-2xl p-1.5">
                <div className="relative h-24 rounded-xl overflow-hidden">
                  <img
                    key={current.companionImage}
                    src={current.companionImage}
                    alt={current.companionCaption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/70 via-transparent to-transparent" />
                </div>
                <div className="px-2 pt-2 pb-1 flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#E9D7B7] truncate">
                    {current.companionCaption}
                  </span>
                  <span className="font-mono-tech text-[9px] text-[#B88B4A] shrink-0">
                    FIELD
                  </span>
                </div>
              </div>

              {/* Bottom Plate Caption & Progress Hairline */}
              <div className="absolute bottom-6 left-7 right-7 z-20 space-y-4">
                <div className="flex items-end justify-between gap-6 text-[#FAF8F3]">
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#B88B4A] block">
                      {current.coordinates}
                    </span>
                    <p className="font-serif-display text-3xl font-light text-[#FAF8F3] mt-1 leading-tight">
                      {current.roman}. {current.eyebrow}
                    </p>
                  </div>
                  <span className="font-serif-display italic text-6xl text-[#FAF8F3]/22 leading-none select-none">
                    0{activeIdx + 1}
                  </span>
                </div>

                {/* Four-Segment Architectural Progress Track */}
                <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                  {CHAPTERS.map((ch, idx) => (
                    <div
                      key={ch.roman}
                      className="h-[2px] rounded-full bg-[#FAF8F3]/18 overflow-hidden"
                    >
                      <div
                        className={`h-full transition-all duration-500 ${
                          idx <= activeIdx ? 'w-full bg-[#E9D7B7]' : 'w-0 bg-[#E9D7B7]'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};