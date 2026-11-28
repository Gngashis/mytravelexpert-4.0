import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../motion/useReducedMotion';
import type { RouteDayInsight } from './RouteIntelligenceModule';

interface CinematicRouteStageProps {
  stages: RouteDayInsight[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

function StageImage({ stage }: { stage: RouteDayInsight }) {
  const { isReducedMotion } = useReducedMotion();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(stage.image ? 'loading' : 'error');

  useEffect(() => {
    setStatus(stage.image ? 'loading' : 'error');
  }, [stage.image]);

  if (!stage.image || status === 'error') {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[#101412] p-6 text-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C89B54]">Visual note unavailable</p>
          <p className="mt-2 text-sm text-white/80">The published route detail remains available.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-[#101412] text-[10px] uppercase tracking-[0.22em] text-white/80" role="status">
          Loading visual field note
        </div>
      )}
      <img
        src={stage.image}
        alt={`${stage.place} route visual`}
        className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ${isReducedMotion ? 'duration-0' : 'duration-700'} ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
    </>
  );
}

export function CinematicRouteStage({ stages, activeIndex, onSelect }: CinematicRouteStageProps) {
  const { isReducedMotion } = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stage = stages[activeIndex];

  if (!stage) {
    return (
      <div className="grid min-h-72 place-items-center rounded-[1.5rem] border border-white/15 bg-[#101412] p-6 text-center text-white" role="status">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C89B54]">Route stages unavailable</p>
          <p className="mt-3 text-sm leading-6 text-white/80">No published waypoints are available for this route.</p>
        </div>
      </div>
    );
  }

  const select = (index: number, moveFocus = false) => {
    const nextIndex = Math.max(0, Math.min(stages.length - 1, index));
    onSelect(nextIndex);
    if (moveFocus) tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className="relative touch-pan-y overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#101412]"
      onPointerDown={(event) => {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') touchStartX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (touchStartX.current === null) return;
        const distance = event.clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(distance) >= 44) select(activeIndex + (distance < 0 ? 1 : -1));
      }}
      onPointerCancel={() => {
        touchStartX.current = null;
      }}
      onPointerMove={(event) => {
        if (isReducedMotion || event.pointerType === 'touch' || event.pointerType === 'pen') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        setTilt({
          x: Math.max(-2.5, Math.min(2.5, (event.clientX - bounds.left - bounds.width / 2) / 90)),
          y: Math.max(-2.5, Math.min(2.5, (event.clientY - bounds.top - bounds.height / 2) / 90))
        });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div
        className={`relative min-h-[25rem] overflow-hidden sm:min-h-[31rem] ${isReducedMotion ? '' : 'transition-transform duration-500 ease-out'}`}
        style={{ transform: `perspective(1100px) rotateX(${tilt.y * -1}deg) rotateY(${tilt.x}deg)` }}
        aria-live="polite"
      >
        <StageImage key={`${stage.day.day}-${stage.place}-${stage.image || 'empty'}`} stage={stage} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,10,9,0.08)_20%,rgba(7,10,9,0.92)_100%)]" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C89B54]">Day {String(stage.day.day).padStart(2, '0')} · {stage.place}</p>
              <h3 className="mt-3 max-w-3xl font-serif-display text-3xl leading-none sm:text-5xl">{stage.day.title}</h3>
            </div>
            <div className="rounded-full border border-white/25 bg-[#070A09]/60 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm">
              {stage.movement}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-white/90">
            <span className="rounded-full border border-white/20 bg-[#070A09]/50 px-3 py-1.5 backdrop-blur-sm">Overnight: {stage.overnight}</span>
            {stage.day.stay && <span className="rounded-full border border-white/20 bg-[#070A09]/50 px-3 py-1.5 backdrop-blur-sm">{stage.day.stay}</span>}
            <span className="rounded-full border border-white/20 bg-[#070A09]/50 px-3 py-1.5 backdrop-blur-sm">
              Elevation: {stage.elevation?.label || 'Not stated in source'}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0C1110] p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/75">Swipe or select a published day</p>
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#C89B54]">{activeIndex + 1} / {stages.length}</span>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Cinematic route stages">
          {stages.map((item, index) => (
            <button
              key={item.day.day}
              type="button"
              role="tab"
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              aria-selected={activeIndex === index}
              tabIndex={activeIndex === index ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault();
                  select(index + 1, true);
                }
                if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  select(index - 1, true);
                }
                if (event.key === 'Home') {
                  event.preventDefault();
                  select(0, true);
                }
                if (event.key === 'End') {
                  event.preventDefault();
                  select(stages.length - 1, true);
                }
              }}
              className={`min-w-20 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${isReducedMotion ? 'duration-0' : 'duration-300'} ${
                activeIndex === index ? 'border-[#C89B54] bg-[#C89B54] text-[#070A09]' : 'border-white/15 bg-white/[0.04] text-white/80 hover:border-white/35'
              }`}
            >
              <span className="block text-[10px] font-bold">{String(item.day.day).padStart(2, '0')}</span>
              <span className="mt-1 block truncate text-[10px] uppercase tracking-[0.12em]">{item.place}</span>
              <span className={`mt-2 block h-0.5 rounded-full ${item.elevation ? (activeIndex === index ? 'bg-[#070A09]' : 'bg-[#C89B54]') : 'bg-current opacity-20'}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
          <span className="text-[10px] uppercase tracking-[0.16em] text-white/65">Verified altitude context</span>
          <span className="text-right text-[10px] uppercase tracking-[0.14em] text-[#C89B54]">
            {stage.elevation ? `${stage.elevation.label} · ${stage.elevation.source}` : 'Not stated for this waypoint'}
          </span>
        </div>
      </div>
    </div>
  );
}
