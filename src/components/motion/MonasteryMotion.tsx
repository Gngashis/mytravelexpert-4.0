/**
 * MyTravelExpert — Monastery Light × Altimeter Tactile Motion Architecture
 * Path: src/components/motion/MonasteryMotion.tsx
 *
 * Purposeful, physics-tuned motion primitives:
 * - Spring-damped magnetic pointer pull & press depth (desktop fine pointers)
 * - Velocity-aware editorial scroll reveals (zero flash, always accessible)
 * - GPU-composited photographic parallax frames
 * - Subtle 2px Altimeter elevation scroll progress rail
 * - Non-blocking editorial folio route transition
 * - Optional supported mobile haptic feedback
 * - Strict prefers-reduced-motion compliance
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Check reduced motion safely in browser or SSR/prerender contexts.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

/**
 * Trigger subtle tactile haptic pulse on supported mobile devices.
 * Respects reduced-motion and fails silently on unsupported browsers.
 */
export function triggerHaptic(pattern: number | number[] = 10): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported or blocked haptics
  }
}

/**
 * Spring-damped Magnetic Wrapper for high-value CTAs and interactive controls.
 * Gently attracts toward cursor on desktop fine pointers and adds tactile press depth.
 */
interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const MagneticWrap: React.FC<MagneticProps> = ({
  children,
  strength = 0.22,
  className = 'inline-block'
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reduced || !ref.current) return;
      if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
      const rect = ref.current.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const tx = Math.max(-10, Math.min(10, relX * strength));
      const ty = Math.max(-8, Math.min(8, relY * strength));
      ref.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    },
    [reduced, strength]
  );

  const handleMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate3d(0, 0, 0)';
  }, []);

  const handlePointerDown = useCallback(() => {
    triggerHaptic(8);
  }, []);

  return (
    <div
      ref={ref}
      data-magnetic="true"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      className={className}
      style={{
        transition: reduced ? 'none' : 'transform 420ms cubic-bezier(0.22, 1.28, 0.36, 1)',
        willChange: reduced ? undefined : 'transform'
      }}
    >
      {children}
    </div>
  );
};

/**
 * Velocity-Aware Editorial Scroll Reveal.
 * Reveals content with silk-damped elevation as it enters viewport.
 * Falls back cleanly to visible state for reduced-motion or prerendered snapshots.
 */
interface VelocityRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  yOffset?: number;
  className?: string;
}

export const VelocityReveal: React.FC<VelocityRevealProps> = ({
  children,
  delayMs = 0,
  yOffset = 22,
  className = ''
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={className}
      style={
        reduced
          ? undefined
          : {
              opacity: visible ? 1 : 0.01,
              transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${yOffset}px, 0)`,
              transition: `opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 760ms cubic-bezier(0.19, 1, 0.22, 1) ${delayMs}ms`,
              willChange: visible ? 'auto' : 'transform, opacity'
            }
      }
    >
      {children}
    </div>
  );
};

/**
 * GPU-Composited Photographic Parallax Plate.
 * Moves image gently within its overflow-hidden frame as the user scrolls.
 */
interface ParallaxPlateProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  imgClassName?: string;
  intensity?: number;
  priority?: boolean;
  children?: React.ReactNode;
}

export const ParallaxPlate: React.FC<ParallaxPlateProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  imgClassName = '',
  intensity = 18,
  priority = false,
  children
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      const img = imgRef.current;
      if (!el || !img) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < -60 || rect.top > vh + 60) return;
      const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2);
      const shift = Math.max(-intensity, Math.min(intensity, progress * intensity));
      img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.07)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduced, intensity]);

  const hasPosition = /\b(absolute|fixed|sticky|relative)\b/.test(className);

  return (
    <div ref={containerRef} className={`${hasPosition ? '' : 'relative '}overflow-hidden bg-[#070A09] ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={`w-full h-full object-cover transition-transform duration-700 ease-out ${imgClassName}`}
        style={reduced ? undefined : { willChange: 'transform', transform: 'scale(1.05)' }}
      />
      {children}
    </div>
  );
};

/**
 * Ultra-thin 2px Altimeter Scroll Progress Thread at top of viewport.
 * Gives quiet spatial orientation on long Himalayan dossiers without clutter.
 */
export const ElevationProgressRail: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (!barRef.current) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      barRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#8E672B] via-[#C89B54] to-[#E2B974]"
        style={{ transform: 'scaleX(0)', willChange: 'transform' }}
      />
    </div>
  );
};

/**
 * Editorial Folio Route Transition Wrapper.
 * Smooth, non-blocking 320ms entrance when switching routes.
 */
export const RouteTransitionStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  return (
    <div key={pathname} className={reduced ? '' : 'ml-route-enter'}>
      {children}
    </div>
  );
};

/**
 * Subtle Ambient Reticle for desktop fine-pointer devices.
 * Preserves the native OS cursor while adding a quiet saffron ring that blooms on interactive targets.
 */
export const AmbientDesktopCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || !window.matchMedia) return;
    const isFine = window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
    if (!isFine) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let hoveringInteractive = false;
    let pressing = false;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      if (ringRef.current) {
        const scale = pressing ? 0.78 : hoveringInteractive ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.style.opacity = visible ? (hoveringInteractive ? '0.65' : '0.28') : '0';
        ringRef.current.style.borderColor = hoveringInteractive ? '#E2B974' : 'rgba(200, 155, 84, 0.58)';
      }
      if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const target = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(target?.closest('a, button, [role="button"], [data-magnetic="true"], input, select'));
      schedule();
    };

    const onDown = () => {
      pressing = true;
      schedule();
    };

    const onUp = () => {
      pressing = false;
      schedule();
    };

    const onLeave = () => {
      visible = false;
      schedule();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  if (!enabled || reduced) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-7 h-7 rounded-full border pointer-events-none z-[90]"
      style={{
        opacity: 0,
        transition: 'opacity 220ms ease, border-color 220ms ease',
        willChange: 'transform, opacity'
      }}
    />
  );
};
