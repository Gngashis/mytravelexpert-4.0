import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Calendar, Compass } from 'lucide-react';
import { PACKAGES, TourPackage } from '../../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../../data/storage';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { MagneticWrap } from '../motion/MonasteryMotion';

type CircuitFilter = 'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Silk Route & Dooars';

const FILTERS: CircuitFilter[] = ['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Silk Route & Dooars'];

function matchCircuitFilter(pkg: TourPackage, filter: CircuitFilter): boolean {
  if (filter === 'All') return true;
  const hay = `${pkg.name} ${pkg.destination} ${pkg.slug}`.toLowerCase();
  if (filter === 'Sikkim') return hay.includes('sikkim') || hay.includes('gangtok') || hay.includes('lachung');
  if (filter === 'Darjeeling') return hay.includes('darjeeling') || hay.includes('kalimpong');
  if (filter === 'Bhutan') return hay.includes('bhutan') || hay.includes('paro') || hay.includes('thimphu');
  if (filter === 'Silk Route & Dooars') return hay.includes('zuluk') || hay.includes('dooars');
  return true;
}

export const MomentumCircuitDeck: React.FC = () => {
  const [filter, setFilter] = useState<CircuitFilter>('All');
  const [, setBookmarkTick] = useState(0);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    isDown: false,
    startX: 0,
    dragDistance: 0,
    currentX: 0,
    targetX: 0,
    velocity: 0
  });

  const filteredPackages = PACKAGES.filter((p) => matchCircuitFilter(p, filter));

  useEffect(() => {
    stateRef.current.targetX = 0;
    stateRef.current.currentX = 0;
    if (trackRef.current) {
      trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
    }
  }, [filter]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const tick = () => {
      const s = stateRef.current;
      const track = trackRef.current;
      if (track) {
        if (reduced) {
          s.currentX = s.targetX;
          track.style.transform = `translate3d(${s.currentX}px, 0, 0)`;
        } else {
          const delta = s.targetX - s.currentX;
          if (Math.abs(delta) > 0.15) {
            s.currentX += delta * 0.13;
            const skew = Math.max(-2.6, Math.min(2.6, delta * 0.012));
            track.style.transform = `translate3d(${s.currentX.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
          } else if (s.currentX !== s.targetX) {
            s.currentX = s.targetX;
            track.style.transform = `translate3d(${s.currentX.toFixed(1)}px, 0, 0)`;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const getMaxScroll = () => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return 0;
    return Math.max(0, track.scrollWidth - vp.clientWidth);
  };

  const stepDeck = (direction: -1 | 1) => {
    const maxS = getMaxScroll();
    const cardStep = Math.min(410, (viewportRef.current?.clientWidth || 410) * 0.85);
    const next = stateRef.current.targetX + direction * -cardStep;
    stateRef.current.targetX = Math.max(-maxS, Math.min(0, next));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    stateRef.current.isDown = true;
    stateRef.current.startX = e.clientX;
    stateRef.current.dragDistance = 0;
    stateRef.current.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.isDown) return;
    const dx = e.clientX - stateRef.current.startX;
    stateRef.current.startX = e.clientX;
    stateRef.current.dragDistance += Math.abs(dx);
    stateRef.current.velocity = dx;
    const maxS = getMaxScroll();
    const next = stateRef.current.targetX + dx * 1.18;
    stateRef.current.targetX = Math.max(-maxS - 28, Math.min(28, next));
  };

  const endPointer = () => {
    if (!stateRef.current.isDown) return;
    stateRef.current.isDown = false;
    const maxS = getMaxScroll();
    const projected = stateRef.current.targetX + stateRef.current.velocity * 5.5;
    stateRef.current.targetX = Math.max(-maxS, Math.min(0, projected));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepDeck(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepDeck(-1);
    }
  };

  const handleBookmark = (e: React.MouseEvent, pkg: TourPackage) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedPlace({
      id: `pkg-${pkg.slug}`,
      kind: 'package',
      title: pkg.name,
      subtitle: `${pkg.destination} · ${pkg.duration}`,
      priceLabel: 'Bespoke Circuit',
      slugOrLink: `/packages/${pkg.slug}`,
      image: pkg.image
    });
    setBookmarkTick((t) => t + 1);
  };

  return (
    <section
      id="circuits"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 bg-[#070A09] text-[#F8F7F4] border-t border-white/10"
    >
      <div className="ml-container">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/12">
          <div className="max-w-2xl">
            <p className="ml-kicker-dark mb-2.5">Act II · {PACKAGES.length} Curated Circuits</p>
            <h2 className="ml-serif text-4xl sm:text-5xl lg:text-[4rem] leading-[0.98] text-[#F8F7F4]">
              Drag across the <em className="italic text-[#E2B974] font-light">Eastern Himalayas.</em>
            </h2>
            <p className="text-[15px] sm:text-base text-[#F8F7F4]/74 mt-3 font-light leading-relaxed">
              Every itinerary from 2N/3D escapes to 6N/7D mountain expeditions is coordinated directly
              from our Bagdogra desk with bespoke quotations—no generic published tariffs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline ml-mono text-xs uppercase tracking-[0.14em] text-[#F8F7F4]/55 mr-2">
              Drag or use arrows
            </span>
            <button
              type="button"
              onClick={() => stepDeck(-1)}
              aria-label="Previous tour circuits"
              className="w-11 h-11 rounded-full border border-white/20 text-[#F8F7F4] hover:bg-[#C89B54] hover:border-[#C89B54] hover:text-[#070A09] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepDeck(1)}
              aria-label="Next tour circuits"
              className="w-11 h-11 rounded-full border border-white/20 text-[#F8F7F4] hover:bg-[#C89B54] hover:border-[#C89B54] hover:text-[#070A09] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Circuit Corridor Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-7">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={`min-h-[44px] px-4.5 py-2 rounded-full ml-mono text-xs uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#C89B54] border-[#C89B54] text-[#070A09] font-bold'
                    : 'bg-white/5 border-white/14 text-[#F8F7F4]/78 hover:border-[#E2B974]/60 hover:text-[#F8F7F4]'
                }`}
              >
                {f === 'All' ? `All Circuits (${PACKAGES.length})` : f}
              </button>
            );
          })}
        </div>

        {/* Momentum-Drag Interactive Deck */}
        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-label="Draggable Himalayan tour circuits carousel. Use left and right arrow keys to navigate."
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          className="ml-deck-viewport focus-visible:outline-2 focus-visible:outline-[#C89B54] rounded-2xl"
        >
          <div ref={trackRef} className="ml-deck-track">
            {filteredPackages.map((pkg) => {
              const imgMeta = getImageMeta(pkg.image);
              const saved = isPlaceSaved(`pkg-${pkg.slug}`);
              return (
                <article
                  key={pkg.slug}
                  className="flex-none w-[84vw] sm:w-[392px] bg-[#0E1412] border border-white/12 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#C89B54]/60 transition-colors shadow-2xl"
                >
                  <div>
                    <div className="relative h-60 overflow-hidden bg-[#070A09]">
                      <img
                        src={pkg.image}
                        alt={`${pkg.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none transition-transform duration-700 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1412] via-[#0E1412]/20 to-transparent pointer-events-none" />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#070A09]/80 text-[#E2B974] border border-white/12 ml-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-md">
                        {pkg.duration}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleBookmark(e, pkg)}
                        aria-label={`Save ${pkg.name}`}
                        className={`absolute top-3.5 right-3.5 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#C89B54] text-[#070A09]'
                            : 'bg-[#070A09]/70 text-[#F8F7F4] border border-white/15 hover:bg-[#C89B54] hover:text-[#070A09]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                      <div className="absolute bottom-3 left-4 right-4 ml-mono text-[11px] uppercase tracking-[0.14em] text-[#F8F7F4]/90 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-[#E2B974] shrink-0" />
                        <span className="truncate">{pkg.destination}</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="ml-serif text-[1.65rem] text-[#F8F7F4] leading-[1.12]">
                        <Link
                          to={`/packages/${pkg.slug}`}
                          className="hover:text-[#E2B974] transition-colors"
                        >
                          {pkg.name}
                        </Link>
                      </h3>

                      <p className="text-sm text-[#F8F7F4]/70 line-clamp-2 leading-relaxed font-light">
                        {pkg.overview}
                      </p>

                      {pkg.highlights && pkg.highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {pkg.highlights.slice(0, 2).map((hl, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-full bg-white/6 border border-white/10 text-xs text-[#F8F7F4]/80 truncate max-w-full"
                            >
                              {hl}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-white/10 bg-[#070A09]/60 flex items-center justify-between gap-3">
                    <div className="ml-mono text-[11px] uppercase tracking-[0.12em] text-[#8FA8A1] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-[#E2B974]" />
                      <span>Custom Desk Quote</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: 'package',
                            title: pkg.name,
                            subtitle: `${pkg.destination} · ${pkg.duration}`,
                            priceLabel: 'Bespoke Circuit Quotation',
                            defaultDestination: pkg.destination
                          })
                        }
                        className="ml-mono text-xs uppercase tracking-[0.12em] font-semibold text-[#E2B974] hover:text-[#F8F7F4] min-h-[44px] cursor-pointer"
                      >
                        Enquire
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="ml-mono text-xs uppercase tracking-[0.12em] font-semibold text-[#F8F7F4] hover:text-[#E2B974] inline-flex items-center gap-0.5 min-h-[44px]"
                      >
                        <span>Itinerary</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-10 text-center">
          <MagneticWrap>
            <Link to="/packages" className="ml-btn-alpenglow">
              <span>Compare All {PACKAGES.length} Tour Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </MagneticWrap>
        </div>
      </div>
    </section>
  );
};
