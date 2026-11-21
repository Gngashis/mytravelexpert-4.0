import { useState, useEffect, useRef, useCallback } from 'react';

export interface ScrollVelocityData {
  velocity: number; // in pixels / second
  normalized: number; // clamped to [-1, 1]
  direction: 'up' | 'down' | 'idle';
  isScrolling: boolean;
}

/**
 * useScrollVelocity — High-Performance Zero-Thrashing Scroll Velocity Engine (Phase 6)
 *
 * Tracks window scroll velocity with:
 * - RequestAnimationFrame loop that auto-suspends during scroll rest (0 CPU when stationary).
 * - Automatic injection of CSS custom properties `--scroll-vel` and `--scroll-vel-abs` on document.documentElement.
 * - Smooth exponential dampening for kinetic typography, card tilt, and parallax layers.
 * - Reduced-motion bypass to save CPU and eliminate motion sickness risks.
 */
export function useScrollVelocity(options?: {
  dampening?: number;
  maxVelocity?: number;
  bindCssVars?: boolean;
}): ScrollVelocityData {
  const dampening = options?.dampening ?? 0.82;
  const maxVelocity = options?.maxVelocity ?? 1800; // px/sec
  const bindCssVars = options?.bindCssVars ?? true;

  const [data, setData] = useState<ScrollVelocityData>({
    velocity: 0,
    normalized: 0,
    direction: 'idle',
    isScrolling: false
  });

  const lastScrollYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const currentVelRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const isIdleRef = useRef(true);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onMqChange);

    lastScrollYRef.current = window.scrollY;
    lastTimeRef.current = performance.now();

    const updateLoop = () => {
      const now = performance.now();
      const dt = Math.max(1, now - lastTimeRef.current);
      lastTimeRef.current = now;

      // Apply exponential dampening towards 0
      currentVelRef.current *= dampening;

      const absVel = Math.abs(currentVelRef.current);
      if (absVel < 0.5) {
        currentVelRef.current = 0;
        isIdleRef.current = true;
        rafIdRef.current = null;

        if (bindCssVars) {
          document.documentElement.style.setProperty('--scroll-vel', '0');
          document.documentElement.style.setProperty('--scroll-vel-abs', '0');
        }

        setData({
          velocity: 0,
          normalized: 0,
          direction: 'idle',
          isScrolling: false
        });
        return;
      }

      const clampedNorm = Math.min(1, Math.max(-1, currentVelRef.current / maxVelocity));
      const dir = currentVelRef.current > 1 ? 'down' : currentVelRef.current < -1 ? 'up' : 'idle';

      if (bindCssVars && !reducedMotionRef.current) {
        document.documentElement.style.setProperty('--scroll-vel', clampedNorm.toFixed(3));
        document.documentElement.style.setProperty('--scroll-vel-abs', Math.abs(clampedNorm).toFixed(3));
      }

      setData({
        velocity: Math.round(currentVelRef.current),
        normalized: clampedNorm,
        direction: dir,
        isScrolling: true
      });

      rafIdRef.current = requestAnimationFrame(updateLoop);
    };

    const handleScroll = () => {
      if (reducedMotionRef.current) return;

      const now = performance.now();
      const dt = Math.max(1, now - lastTimeRef.current);
      const currentScrollY = window.scrollY;
      const dy = currentScrollY - lastScrollYRef.current;

      lastScrollYRef.current = currentScrollY;
      lastTimeRef.current = now;

      // Calculate instantaneous velocity in px/sec
      const instVel = (dy / dt) * 1000;
      // Blend with current velocity to prevent spikes
      currentVelRef.current = currentVelRef.current * 0.4 + instVel * 0.6;

      if (isIdleRef.current) {
        isIdleRef.current = false;
        if (!rafIdRef.current) {
          rafIdRef.current = requestAnimationFrame(updateLoop);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      mq.removeEventListener('change', onMqChange);
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      if (bindCssVars) {
        document.documentElement.style.removeProperty('--scroll-vel');
        document.documentElement.style.removeProperty('--scroll-vel-abs');
      }
    };
  }, [dampening, maxVelocity, bindCssVars]);

  return data;
}
