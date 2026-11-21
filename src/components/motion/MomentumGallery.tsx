import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Mountain, Sparkles, Compass } from 'lucide-react';
import { triggerTactileFeedback } from './TactileFeedback';

export interface MomentumGalleryItem {
  id: string;
  title: string;
  category: string;
  metricLabel: string;
  metricValue: string;
  region: string;
  description: string;
  imageUrl: string;
  href: string;
  specs?: string[];
  price?: string;
}

interface MomentumGalleryProps {
  items: MomentumGalleryItem[];
  title?: string;
  eyebrow?: string;
  className?: string;
}

/**
 * Production Reusable Momentum Gallery (Phase 3).
 * Compatible with destinations, curated circuits, and partner stay lookbooks.
 * Features:
 * - Fine-pointer inertia dragging with spring resistance.
 * - 3D card tilt & dynamic specular sheen overlay.
 * - Automatic mobile touch fallback to native hardware-accelerated CSS scroll-snap.
 * - ARIA carousel landmarks and keyboard navigation.
 * - Zero layout thrashing & prefers-reduced-motion bypass.
 */
export const MomentumGallery: React.FC<MomentumGalleryProps> = ({
  items,
  title = 'Curated Eastern Himalayan Expeditions',
  eyebrow = 'Momentum Discovery · 3D Depth Gallery',
  className = ''
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const lastTimeRef = useRef(0);

  // Check prefers-reduced-motion & pointer capabilities
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);

    const checkTouch = () => {
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      const isFine = window.matchMedia('(pointer: fine)').matches;
      const isSmallScreen = window.innerWidth < 768;
      setIsTouchDevice(isSmallScreen || (isCoarse && !isFine));
    };
    checkTouch();
    window.addEventListener('resize', checkTouch, { passive: true });

    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', checkTouch);
    };
  }, []);

  const goToSlide = useCallback((index: number) => {
    const bounded = Math.max(0, Math.min(items.length - 1, index));
    setActiveIndex(prev => {
      if (prev !== bounded) {
        triggerTactileFeedback('snap');
      }
      return bounded;
    });
    setDragOffset(0);
  }, [items.length]);

  // Pointer / Mouse events for desktop fine pointers
  const handlePointerDown = (e: React.PointerEvent) => {
    if (reducedMotion || isTouchDevice) return;
    setIsDragging(true);
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      setMousePos({ x: Math.max(0, Math.min(1, nx)), y: Math.max(0, Math.min(1, ny)) });
    }

    if (!isDragging || reducedMotion || isTouchDevice) return;
    const now = performance.now();
    const dt = Math.max(1, now - lastTimeRef.current);
    const dx = e.clientX - lastXRef.current;
    velocityRef.current = dx / dt;

    lastXRef.current = e.clientX;
    lastTimeRef.current = now;
    setDragOffset(e.clientX - startXRef.current);
  };

  const handlePointerUp = () => {
    if (!isDragging || reducedMotion || isTouchDevice) return;
    setIsDragging(false);

    // Momentum thresholding
    const totalDelta = lastXRef.current - startXRef.current;
    const projected = totalDelta + velocityRef.current * 120;

    if (projected < -70 && activeIndex < items.length - 1) {
      goToSlide(activeIndex + 1);
    } else if (projected > 70 && activeIndex > 0) {
      goToSlide(activeIndex - 1);
    } else {
      setDragOffset(0);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(items.length - 1);
    }
  };

  return (
    <section
      className={`relative w-full rounded-3xl bg-[#0E1318] border border-[#162620]/14 shadow-2xl p-6 sm:p-10 text-[#F4F0E8] select-none ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />
            {eyebrow}
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8] font-light mt-1">
            {title}
          </h2>
        </div>

        {/* Desktop Controls */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="p-2.5 rounded-full bg-[#162620] hover:bg-[#233830] border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-[#F4F0E8] cursor-pointer"
            aria-label="Previous Slide"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-tech text-xs text-[#B88B4A] px-2">
            0{activeIndex + 1} / 0{items.length}
          </span>
          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1)}
            disabled={activeIndex === items.length - 1}
            className="p-2.5 rounded-full bg-[#162620] hover:bg-[#233830] border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-[#F4F0E8] cursor-pointer"
            aria-label="Next Slide"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Touch Mobile Fallback Mode (Native CSS Scroll-Snap) */}
      {isTouchDevice ? (
        <div className="mt-8 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="min-w-[85vw] sm:min-w-[360px] snap-center rounded-2xl bg-[#162620]/80 border border-white/15 overflow-hidden flex flex-col justify-between shadow-xl shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${items.length}`}
            >
              <div className="relative h-48 overflow-hidden bg-black">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-transparent to-black/30" />
                <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-mono-tech uppercase tracking-wider bg-black/60 rounded-full border border-white/15 text-[#B88B4A]">
                  {item.category}
                </span>
                <span className="absolute bottom-3 right-3 font-mono-tech text-xs text-[#F4F0E8] bg-black/70 px-2 py-0.5 rounded">
                  {item.metricValue}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-mono-tech text-[#B88B4A] uppercase tracking-wider">
                    {item.region}
                  </span>
                  <h3 className="font-serif-display text-2xl text-[#F4F0E8] mt-0.5 font-light">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#F4F0E8]/75 line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <Link
                  to={item.href}
                  className="cc-btn-vermilion w-full py-2.5 text-xs uppercase flex items-center justify-center gap-1.5"
                >
                  <span>Explore Route</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Fine Pointer 3D Perspective Stage */
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full h-[500px] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing perspective-[1200px] mt-6"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {items.map((item, idx) => {
              const distance = idx - activeIndex;
              const isCenter = distance === 0;

              // Smooth mathematical transforms
              const translateX = distance * 340 + (isDragging ? dragOffset * 0.8 : 0);
              const translateZ = isCenter ? 60 : -Math.abs(distance) * 110;
              const rotateY = reducedMotion ? 0 : distance * -16 + (mousePos.x - 0.5) * (isCenter ? 12 : 0);
              const rotateX = reducedMotion ? 0 : (0.5 - mousePos.y) * (isCenter ? 10 : 0);
              const scale = isCenter ? 1.05 : 0.88;
              const opacity = Math.abs(distance) > 2 ? 0 : isCenter ? 1 : 0.5;
              const zIndex = 20 - Math.abs(distance) * 5;

              const sheenX = Math.round(mousePos.x * 100);
              const sheenY = Math.round(mousePos.y * 100);

              return (
                <div
                  key={item.id}
                  onClick={() => !isCenter && goToSlide(idx)}
                  className="absolute w-[340px] md:w-[380px] h-[450px] rounded-3xl overflow-hidden bg-[#162620] border border-white/15 shadow-2xl transition-all duration-300 ease-out flex flex-col justify-between"
                  style={{
                    transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    boxShadow: isCenter ? '0 32px 80px rgba(0,0,0,0.85), 0 0 24px rgba(184, 139, 74, 0.18)' : 'none'
                  }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${idx + 1} of ${items.length}: ${item.title}`}
                >
                  {/* Dynamic Specular Sheen Overlay */}
                  {!reducedMotion && isCenter && (
                    <div
                      className="absolute inset-0 pointer-events-none opacity-20 z-20"
                      style={{
                        background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, #F4F0E8 0%, transparent 65%)`
                      }}
                    />
                  )}

                  {/* Card Visual Top Half */}
                  <div className="relative h-48 overflow-hidden bg-black shrink-0">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-transparent to-black/40" />
                    
                    <span className="absolute top-4 left-4 z-10 px-3 py-1 text-[10px] font-mono-tech uppercase tracking-wider bg-black/60 rounded-full border border-white/15 text-[#B88B4A]">
                      {item.category}
                    </span>

                    <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5 font-mono-tech text-xs text-[#F4F0E8] bg-black/70 px-2.5 py-1 rounded-full border border-white/10">
                      <Mountain className="w-3.5 h-3.5 text-[#B88B4A]" />
                      <span>{item.metricValue}</span>
                    </div>
                  </div>

                  {/* Card Narrative Bottom Half */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-mono-tech text-[#B88B4A] uppercase tracking-wider">
                        {item.region}
                      </span>
                      <h3 className="font-serif-display text-2xl text-[#F4F0E8] font-light leading-tight mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#F4F0E8]/75 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      {item.price ? (
                        <span className="font-mono-tech text-xs text-[#B88B4A] font-semibold">
                          {item.price}
                        </span>
                      ) : (
                        <span className="font-mono-tech text-[10px] text-[#F4F0E8]/60">
                          Verified Circuit
                        </span>
                      )}

                      <Link
                        to={item.href}
                        className="cc-btn-vermilion px-4 py-2 text-xs uppercase inline-flex items-center gap-1"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pagination Dot Indicators */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goToSlide(i)}
            className={`h-2 transition-all rounded-full cursor-pointer ${
              activeIndex === i ? 'w-8 bg-[#C85A32]' : 'w-2 bg-white/20 hover:bg-white/40'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
