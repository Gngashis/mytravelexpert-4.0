import React, { useEffect, useRef, useState } from 'react';
import { Mountain } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface ManifestoChapter {
  roman: string;
  eyebrow: string;
  elevation: string;
  coordinates: string;
  title: string;
  emphasis: string;
  prose: string;
  footnote: string;
  image: string;
  imageAlt: string;
}

const CHAPTERS: ManifestoChapter[] = [
  {
    roman: 'I',
    eyebrow: 'The Threshold',
    elevation: '126 M → 2,042 M',
    coordinates: '27°02′ N · 88°16′ E · DARJEELING',
    title: 'Every real mountain journey begins',
    emphasis: 'before the climb.',
    prose:
      'Most itineraries fail before the first hairpin bend—rushed transfers, unverified room promises, or permits left to chance. Because our operations desk sits directly at Bagdogra (IXB), we treat the plains-to-pass ascent as a single, continuous choreography.',
    footnote: 'Direct Bagdogra (IXB) & NJP arrival dispatch with hill-trained mountain chauffeurs.',
    image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    imageAlt: 'Misty tea terraces folding across Darjeeling hillsides beneath the Eastern Himalayas'
  },
  {
    roman: 'II',
    eyebrow: 'The Pace of Altitude',
    elevation: '2,700 M → 5,430 M',
    coordinates: '27°43′ N · 88°33′ E · NORTH SIKKIM',
    title: 'Altitude rewards patience,',
    emphasis: 'never haste.',
    prose:
      'Climbing from Gangtok toward Lachung, Yumthang, and sacred Gurudongmar Lake demands respect for mountain weather, acclimatization, and border checkpoints. We design days around light and road conditions—leaving room for silence rather than cramming checklists.',
    footnote: 'Protected Area Permits, Tsomgo/Nathula advisories (closed Mondays), and acclimatized pacing.',
    image: '/images/himalayas/lachen.jpg',
    imageAlt: 'High-altitude alpine valley and snow ridges in Lachen, North Sikkim'
  },
  {
    roman: 'III',
    eyebrow: 'The Unseen Craft',
    elevation: '2,334 M → 3,120 M',
    coordinates: '27°35′ N · 89°52′ E · ROYAL BHUTAN',
    title: 'True hospitality is measured in what',
    emphasis: 'never goes wrong.',
    prose:
      'Whether coordinating an overland border crossing at Phuentsholing with official Bhutan Sustainable Development Fee (SDF) guidance or confirming heating and backup power at our contracted stays in Pelling and Gangtok, the quiet logistics are what protect your peace of mind.',
    footnote: '6 contracted partner stays, 17 dedicated India & Bhutan mountain vehicles, and verified permit briefings.',
    image: '/images/himalayas/punakha.jpg',
    imageAlt: 'Punakha Dzong standing at the confluence of two glacial rivers in Bhutan'
  },
  {
    roman: 'IV',
    eyebrow: 'The Quiet Promise',
    elevation: '2,865 M → 4,000 M',
    coordinates: '27°15′ N · 88°46′ E · OLD SILK ROUTE',
    title: 'Radical clarity over',
    emphasis: 'invented claims.',
    prose:
      'We publish zero misleading teaser rates. Every quotation is prepared transparently for your exact dates, party size, and vehicle class—backed by published cancellation and refund terms you can read before you ever confirm a booking.',
    footnote: 'Zero-price transparency, published Terms & Privacy safeguards, and direct human coordination.',
    image: '/images/himalayas/zuluk.jpg',
    imageAlt: 'The 32 hairpin switchbacks of the Old Silk Route climbing above Zuluk in East Sikkim'
  }
];

/**
 * Act II — Scroll-Directed Altitude Manifesto.
 * Sticky full-bleed photographic plate paired with monograph stanzas.
 * Responds to both natural scroll progression and manual/keyboard chapter selection.
 */
export const ScrollManifestoSequence: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-chapter-idx');
            if (idxAttr !== null) {
              setActiveIdx(Number(idxAttr));
            }
          }
        }
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: 0.15 }
    );

    chapterRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS[activeIdx];

  const selectChapter = (idx: number) => {
    triggerTactileFeedback('light');
    setActiveIdx(idx);
    chapterRefs.current[idx]?.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center'
    });
  };

  return (
    <section
      id="manifesto-sequence"
      aria-label="Four Principles of Himalayan Travel"
      className="relative bg-[#F4F0E8] cc-parchment-grain text-[#162620] py-20 sm:py-28 border-b border-[#162620]/14"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        {/* Section Prelude */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[#162620]/14">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#C85A32] font-semibold">
              The Manifesto · Four Principles
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#162620] mt-2 leading-[1.03] tracking-[-0.02em]">
              How we read <em className="italic">the mountains.</em>
            </h2>
          </div>

          {/* Interactive Chapter Jump Rail */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Manifesto Chapters">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.roman}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                onClick={() => selectChapter(idx)}
                className={`cc-tactile-press min-h-[40px] px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                  activeIdx === idx
                    ? 'bg-[#162620] text-[#FAF8F3] shadow-sm'
                    : 'bg-[#FAF8F3] border border-[#162620]/16 text-[#162620] hover:border-[#B88B4A]'
                }`}
              >
                {ch.roman} · {ch.eyebrow}
              </button>
            ))}
          </div>
        </div>

        {/* Sticky Split-Stage Editorial Sequence */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left 5 Cols: Scroll-Directed Monograph Chapters */}
          <div className="lg:col-span-5 space-y-12 lg:space-y-24 lg:py-8">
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
                  className={`cursor-pointer transition-opacity duration-500 border-l-2 pl-6 sm:pl-8 py-2 ${
                    isActive
                      ? 'border-[#C85A32] opacity-100'
                      : 'border-[#162620]/15 opacity-60 hover:opacity-90'
                  }`}
                >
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

                  <p className="mt-5 pt-4 border-t border-[#162620]/10 font-mono-tech text-xs text-[#162620]/75 leading-relaxed">
                    {ch.footnote}
                  </p>

                  {/* Mobile-only inline plate so small screens see every chapter's photograph */}
                  <div className="mt-6 lg:hidden relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#080C0E] border border-[#162620]/14">
                    <img
                      src={ch.image}
                      alt={ch.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/80 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7]">
                      {ch.coordinates}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right 7 Cols: Desktop Sticky Full-Bleed Photographic Monograph Plate */}
          <div className="hidden lg:block lg:col-span-7 sticky top-28">
            <div className="hm-reticle relative h-[640px] rounded-[32px] overflow-hidden bg-[#080C0E] border border-[#B88B4A]/35 shadow-[0_32px_100px_rgba(8,12,14,0.28)]">
              {CHAPTERS.map((ch, idx) => (
                <img
                  key={ch.image}
                  src={ch.image}
                  alt={ch.imageAlt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`hm-plate-img absolute inset-0 w-full h-full object-cover ${
                    idx === activeIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                  }`}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/92 via-[#080C0E]/20 to-[#080C0E]/35 pointer-events-none" />

              {/* Top Telemetry Pill */}
              <div className="absolute top-6 left-6 right-6 flex items-center justify-between gap-3">
                <span className="px-3.5 py-1.5 rounded-full bg-[#080C0E]/78 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E9D7B7] inline-flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>{current.elevation}</span>
                </span>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FAF8F3]/75 bg-[#080C0E]/65 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#FAF8F3]/12">
                  PLATE 0{activeIdx + 1} / 04
                </span>
              </div>

              {/* Bottom Plate Caption */}
              <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between gap-6 text-[#FAF8F3]">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#B88B4A] block">
                    {current.coordinates}
                  </span>
                  <p className="font-serif-display text-3xl font-light text-[#FAF8F3] mt-1 leading-tight">
                    {current.roman}. {current.eyebrow}
                  </p>
                </div>
                <span className="font-serif-display italic text-6xl text-[#FAF8F3]/20 leading-none select-none">
                  0{activeIdx + 1}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
