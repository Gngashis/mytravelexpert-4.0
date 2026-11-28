import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Compass, Sparkles } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { MagneticControl } from './MagneticControl';
import { triggerTactileFeedback } from './TactileFeedback';
import type { MoodJumpTarget } from './PassApertureHero';

type HeroOption = 'A' | 'B' | 'C';

interface Chapter {
  id: string;
  label: string;
  kicker: string;
  title: string;
  accent: string;
  region: string;
  elevation: string;
  image: string;
  position: string;
  subtitle: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: 'kanchenjunga',
    label: 'Kanchenjunga',
    kicker: 'Darjeeling & Sikkim · 27.7025° N, 88.1475° E',
    title: 'Beyond the',
    accent: 'Himalayan cloudline.',
    region: 'KANCHENJUNGA MASSIF',
    elevation: '8,586 M · 28,169 FT',
    image: '/images/himalayas/kanchenjunga_sunrise.jpg',
    position: 'center 42%',
    subtitle: 'Private mountain journeys, composed slowly and locally from the Bagdogra operations desk.'
  },
  {
    id: 'bhutan',
    label: 'Royal Bhutan',
    kicker: 'Paro Taktsang & Thimphu · Bhutan',
    title: 'Sanctuaries of',
    accent: 'the Thunder Dragon.',
    region: 'KINGDOM OF BHUTAN',
    elevation: '3,120 M · 10,240 FT',
    image: '/images/himalayas/bhutan.jpg',
    position: 'center 40%',
    subtitle: 'A considered overland passage from Bagdogra to the monasteries and valleys of Bhutan.'
  },
  {
    id: 'north-sikkim',
    label: 'North Sikkim',
    kicker: 'Lachen, Lachung & Gurudongmar',
    title: 'Glacial valleys',
    accent: 'at high altitude.',
    region: 'NORTH SIKKIM',
    elevation: '5,425 M · 17,800 FT',
    image: '/images/himalayas/sikkim.jpg',
    position: 'center 45%',
    subtitle: 'High passes, alpine lakes and unhurried acclimatisation through Sikkim’s northern valleys.'
  },
  {
    id: 'old-silk-route',
    label: 'Old Silk Route',
    kicker: 'Zuluk · Nathang · East Sikkim',
    title: 'Carved across',
    accent: 'ancient passes.',
    region: 'OLD SILK ROUTE',
    elevation: '4,115 M · 13,500 FT',
    image: '/images/himalayas/zuluk.jpg',
    position: 'center 45%',
    subtitle: 'Follow the old trade road across quiet ridgelines, hairpins and high-altitude hamlets.'
  }
];

const HYBRID_CHAPTERS: Chapter[] = [
  {
    ...CHAPTERS[0],
    id: 'tea-heritage',
    label: 'Tea & Heritage',
    kicker: 'Darjeeling · First flush country',
    title: 'The slow light',
    accent: 'of Darjeeling.',
    region: 'CLOUDLINE TEA BELT',
    elevation: '2,042 M',
    image: '/images/himalayas/darjeeling_train.jpg',
    position: 'center 48%',
    subtitle: 'A quieter ascent through tea gardens, heritage rail and the ridge above the clouds.'
  },
  {
    ...CHAPTERS[2],
    id: 'glacial-passes',
    label: 'Glacial Passes',
    kicker: 'Lachen · Lachung · High Sikkim',
    title: 'Into the',
    accent: 'glacial blue.',
    region: 'HIGH SIKKIM',
    elevation: '5,430 M',
    image: '/images/himalayas/lachen.jpg',
    position: 'center 45%',
    subtitle: 'A measured passage to sacred lakes, alpine valleys and the high country beyond Gangtok.'
  },
  {
    ...CHAPTERS[1],
    id: 'monastic-stillness',
    label: 'Monastic Stillness',
    kicker: 'Paro · Thimphu · Punakha',
    title: 'Stillness above',
    accent: 'the tree line.',
    region: 'KINGDOM OF BHUTAN',
    elevation: '3,120 M',
    image: '/images/himalayas/bhutan.jpg',
    position: 'center 40%',
    subtitle: 'Stone monasteries, pine-scented valleys and a considered overland crossing into Bhutan.'
  },
  {
    ...CHAPTERS[3],
    id: 'wild-corridors',
    label: 'Wild Corridors',
    kicker: 'Zuluk · Dooars · Eastern ridgelines',
    title: 'The old road',
    accent: 'into the wild.',
    region: 'SILK ROUTE & DOOARS',
    elevation: '180–4,115 M',
    image: '/images/himalayas/zuluk.jpg',
    position: 'center 45%',
    subtitle: 'From high Silk Route hairpins down to forest corridors at the Himalayan foothills.'
  }
];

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

const requestJourney = () => {
  triggerTactileFeedback('click');
  openQuickEnquiry({
    type: 'custom',
    title: 'Bespoke Eastern Himalayan Journey',
    subtitle: 'A tailored itinerary coordinated directly by the Bagdogra (IXB) operations desk',
    priceLabel: 'Bespoke Desk Quotation'
  });
};

const askAria = () => {
  triggerTactileFeedback('snap');
  window.dispatchEvent(new CustomEvent('mte-open-concierge', { detail: { tab: 'chat' } }));
};

/** Option A: full-bleed, chapter-led cinema, tuned to the primary site's palette and typography. */
export const FullScreenCinemaHero: React.FC = () => {
  const [active, setActive] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const reduced = useReducedMotion();
  const chapter = CHAPTERS[active];

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrollY(Math.min(120, window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % CHAPTERS.length), 10000);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const select = (idx: number) => {
    triggerTactileFeedback('switch');
    setActive((idx + CHAPTERS.length) % CHAPTERS.length);
  };

  return (
    <section
      id="hero-stage"
      data-hero-option="A"
      aria-label="Full-screen Himalayan cinema"
      className="relative min-h-[100svh] h-[100svh] overflow-hidden bg-[#0E1318] text-[#F4F0E8] flex items-end"
    >
      <div className="absolute inset-0">
        {CHAPTERS.map((item, idx) => (
          <div
            key={item.id}
            aria-hidden={active !== idx}
            className={`absolute inset-0 ${reduced ? '' : 'transition-opacity duration-[1300ms] ease-out'}`}
            style={{
              opacity: active === idx ? 1 : 0,
              transform: reduced ? undefined : `translate3d(0, ${scrollY * 0.12}px, 0)`,
              transition: reduced ? 'none' : 'opacity 1300ms cubic-bezier(.22,1,.36,1), transform 80ms linear'
            }}
          >
            <img
              src={item.image}
              alt={active === idx ? `${item.label}, Eastern Himalayas` : ''}
              className="h-full w-full object-cover"
              style={{
                objectPosition: item.position,
                transform: reduced ? 'scale(1.015)' : 'scale(1.075)',
                animation: active === idx && !reduced ? 'mte-cinema-ken-burns 12s ease-out both' : 'none'
              }}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,12,14,.86)_0%,rgba(8,12,14,.43)_52%,rgba(8,12,14,.05)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,12,14,.84)_0%,transparent_55%,rgba(8,12,14,.22)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[26vh] bg-gradient-to-t from-[#0E1318]/45 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-6 pb-24 pt-36 sm:px-12 sm:pb-28 lg:px-20">
        <div className="mb-7 flex max-w-5xl items-center justify-between gap-4">
          <span className="font-mono-tech text-[10px] uppercase tracking-[.2em] text-[#E9D7B7] sm:text-xs">{chapter.kicker}</span>
          <span className="hidden shrink-0 items-center gap-2 rounded-full border border-[#E9D7B7]/35 bg-[#0E1318]/40 px-4 py-2 font-mono-tech text-[10px] tracking-[.16em] text-[#F4F0E8] backdrop-blur-md sm:inline-flex">
            <i className="h-1.5 w-1.5 rounded-full bg-[#C85A32]" />{chapter.elevation}
          </span>
        </div>

        <div key={chapter.id} className="max-w-5xl" style={{ animation: reduced ? 'none' : 'mte-chapter-enter 760ms cubic-bezier(.16,1,.3,1) both' }}>
          <p className="mb-3 font-mono-tech text-[10px] uppercase tracking-[.25em] text-[#E9D7B7]/85">Eastern Himalayan expedition house</p>
          <h1 className="max-w-5xl font-serif-display text-[clamp(3.2rem,9.5vw,9rem)] font-light leading-[.88] tracking-[-.045em] text-[#F4F0E8] drop-shadow-[0_8px_40px_rgba(0,0,0,.38)]">
            {chapter.title}<br /><em className="font-light text-[#E9D7B7]">{chapter.accent}</em>
          </h1>
          <p className="mt-6 max-w-2xl text-sm font-light leading-relaxed text-[#F4F0E8]/85 sm:text-lg">{chapter.subtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <MagneticControl maxDistance={7} pressDepth={false}>
              <button type="button" onClick={requestJourney} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#B88B4A] px-6 font-mono-tech text-[11px] uppercase tracking-[.14em] text-[#0E1318] transition-colors hover:bg-[#E9D7B7]">
                <Sparkles className="h-4 w-4" />Plan a journey<ArrowUpRight className="h-4 w-4" />
              </button>
            </MagneticControl>
            <button type="button" onClick={askAria} className="inline-flex min-h-12 items-center gap-3 rounded-full border border-[#F4F0E8]/45 bg-[#0E1318]/28 px-6 font-mono-tech text-[11px] uppercase tracking-[.14em] backdrop-blur-md transition-colors hover:bg-[#F4F0E8]/12">
              <Compass className="h-4 w-4 text-[#E9D7B7]" />Ask Aria
            </button>
          </div>
        </div>

        <div className="mt-10 flex max-w-5xl items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Full-screen cinema chapters">
          {CHAPTERS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-label={`Show ${item.label} chapter`}
              aria-selected={active === idx}
              onClick={() => select(idx)}
              className={`group relative flex min-h-12 shrink-0 items-center gap-3 overflow-hidden rounded-full border px-4 font-mono-tech text-[10px] uppercase tracking-[.14em] transition-all sm:px-5 ${active === idx ? 'border-[#E9D7B7]/70 bg-[#0E1318]/65 text-[#F4F0E8]' : 'border-white/20 bg-[#0E1318]/30 text-white/70 hover:border-white/50 hover:text-white'}`}
            >
              <span className={active === idx ? 'text-[#E9D7B7]' : 'text-white/40'}>0{idx + 1}</span>{item.label}
              {active === idx && !reduced && <span className="absolute bottom-0 left-0 h-[2px] bg-[#E9D7B7] motion-safe:animate-[mte-chapter-progress_10s_linear_forwards]" />}
            </button>
          ))}
          <div className="ml-auto hidden gap-2 sm:flex">
            <button type="button" aria-label="Previous chapter" onClick={() => select(active - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-[#0E1318]/30 transition hover:bg-white/15"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" aria-label="Next chapter" onClick={() => select(active + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-[#0E1318]/30 transition hover:bg-white/15"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
      <span className="pointer-events-none absolute bottom-5 right-6 z-10 hidden items-center gap-2 font-mono-tech text-[9px] uppercase tracking-[.2em] text-white/55 sm:flex"><ArrowDown className="h-3 w-3" />Scroll to journey</span>
      <style>{`
        @keyframes mte-cinema-ken-burns { from { transform: scale(1.075) } to { transform: scale(1.015) } }
        @keyframes mte-chapter-enter { from { opacity: 0; transform: translate3d(0, 16px, 0) } to { opacity: 1; transform: translate3d(0, 0, 0) } }
        @keyframes mte-chapter-progress { from { width: 0 } to { width: 100% } }
        @media (prefers-reduced-motion: reduce) { .motion-safe\\:animate-\\[mte-chapter-progress_10s_linear_forwards\\] { animation: none !important } }
      `}</style>
    </section>
  );
};

/** Option C: a bespoke hybrid — wide cinematic frame, architectural arch, quiet valley haze and scroll reveal. */
export const HybridApertureHero: React.FC<{ moods: MoodJumpTarget[]; activeMoodIdx: number; onSelectMood: (idx: number) => void }> = ({ moods, activeMoodIdx, onSelectMood }) => {
  const [progress, setProgress] = useState(0);
  const reduced = useReducedMotion();
  const chapter = HYBRID_CHAPTERS[activeMoodIdx % HYBRID_CHAPTERS.length];
  const moodLabel = useMemo(() => moods[activeMoodIdx]?.label ?? chapter.label, [moods, activeMoodIdx, chapter.label]);

  useEffect(() => {
    if (reduced) { setProgress(1); return; }
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const section = document.getElementById('hero-stage');
        if (!section) return;
        const travel = Math.max(1, section.offsetHeight - window.innerHeight);
        setProgress(Math.max(0, Math.min(1, -section.getBoundingClientRect().top / travel)));
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [reduced]);

  const p = reduced ? 1 : progress;
  const width = 86 + p * 14;
  const height = 82 + p * 18;
  const radius = Math.round((1 - p) * 180);

  return (
    <section
      id="hero-stage"
      data-hero-option="C"
      aria-label="Cloudline hybrid cinematic passage"
      className={`relative w-full overflow-hidden bg-[#0E1318] text-[#F4F0E8] ${reduced ? 'h-[100svh]' : 'h-[132svh]'}`}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(184,139,74,.16),transparent_62%)]" />
        <div
          className="relative overflow-hidden border border-[#E9D7B7]/40 shadow-[0_40px_140px_rgba(0,0,0,.7)] transition-[width,height,border-radius] duration-150 ease-out"
          style={{ width: `min(${width}vw, 100vw)`, height: `${height}svh`, borderRadius: `${radius}px ${radius}px ${Math.round(radius * .16)}px ${Math.round(radius * .16)}px` }}
        >
          {HYBRID_CHAPTERS.map((item, idx) => (
            <div
              key={item.id}
              aria-hidden={idx !== activeMoodIdx}
              className="absolute inset-0 overflow-hidden"
              style={{ opacity: idx === activeMoodIdx ? 1 : 0, transition: reduced ? 'none' : 'opacity 900ms cubic-bezier(.22,1,.36,1)' }}
            >
              <img
                src={item.image}
                alt={idx === activeMoodIdx ? `${item.label}, Eastern Himalayas` : ''}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: item.position,
                  transform: reduced ? 'scale(1)' : `scale(${idx === activeMoodIdx ? 1.035 - p * .035 : 1.075})`,
                  transition: reduced ? 'none' : 'transform 8s cubic-bezier(.2,.65,.3,1)'
                }}
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,19,24,.25)_0%,rgba(14,19,24,.03)_34%,rgba(14,19,24,.24)_52%,rgba(14,19,24,.9)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] opacity-75" style={{ background: 'radial-gradient(ellipse at 18% 100%, rgba(233,215,183,.12), transparent 55%), radial-gradient(ellipse at 78% 92%, rgba(205,220,224,.12), transparent 58%)' }} />
          <div className="absolute left-5 top-24 z-10 flex items-center gap-2 font-mono-tech text-[9px] uppercase tracking-[.18em] text-[#E9D7B7] sm:left-10 sm:top-28 sm:text-[10px]">
            <span className="h-px w-5 bg-[#B88B4A]" />{chapter.region}<span className="hidden sm:inline text-white/40">· {chapter.elevation}</span>
          </div>
          <div key={chapter.id} className="absolute inset-x-5 bottom-24 z-10 mx-auto max-w-6xl text-center sm:inset-x-10 sm:bottom-28" style={{ opacity: Math.min(1, .82 + p * .18) }}>
            <p className="mb-3 font-mono-tech text-[9px] uppercase tracking-[.24em] text-[#E9D7B7]/90 sm:text-[10px]">An Eastern Himalayan passage · {moodLabel}</p>
            <h1 className="font-serif-display text-[clamp(2.8rem,8vw,7.8rem)] font-light leading-[.88] tracking-[-.045em] text-[#F4F0E8] drop-shadow-[0_10px_45px_rgba(0,0,0,.45)]">
              {chapter.title}<br /><em className="text-[#E9D7B7]">{chapter.accent}</em>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-xs font-light leading-relaxed text-white/85 sm:text-base">{chapter.subtitle}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={requestJourney} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B88B4A] px-5 font-mono-tech text-[10px] uppercase tracking-[.14em] text-[#0E1318] transition hover:bg-[#E9D7B7]"><Sparkles className="h-4 w-4" />Plan a journey<ArrowUpRight className="h-4 w-4" /></button>
              <button type="button" onClick={askAria} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 bg-[#0E1318]/35 px-5 font-mono-tech text-[10px] uppercase tracking-[.14em] backdrop-blur-md transition hover:bg-white/15"><Compass className="h-4 w-4 text-[#E9D7B7]" />Meet your concierge</button>
            </div>
          </div>
          <div className="absolute bottom-5 left-1/2 z-20 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-[#E9D7B7]/30 bg-[#0E1318]/70 p-1.5 backdrop-blur-xl sm:bottom-6 sm:gap-2 sm:p-2" role="tablist" aria-label="Hybrid journey compass">
            <span className="hidden items-center gap-1 px-2 font-mono-tech text-[9px] uppercase tracking-[.15em] text-[#E9D7B7] sm:flex"><Compass className="h-3.5 w-3.5" />Compass</span>
            {moods.map((m, idx) => (
              <button key={m.id} type="button" role="tab" aria-selected={activeMoodIdx === idx} onClick={() => { triggerTactileFeedback('switch'); onSelectMood(idx); }}
                className={`min-h-9 shrink-0 rounded-full px-3 text-[10px] transition sm:px-4 sm:text-xs ${activeMoodIdx === idx ? 'bg-[#B88B4A] text-[#0E1318]' : 'text-white/80 hover:bg-white/12'}`}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        {!reduced && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[16vh] bg-gradient-to-t from-[#0E1318]/55 to-transparent" />}
      </div>
    </section>
  );
};

export type { HeroOption };
