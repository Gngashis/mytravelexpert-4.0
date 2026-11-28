import { useState, useEffect } from 'react';
import { DEFAULT_SPRING_EASE, DEFAULT_SNAP_EASE } from './types';

export interface ReducedMotionState {
  isReducedMotion: boolean;
  springEase: string;
  snapEase: string;
}

/**
 * useReducedMotion
 * React hook that dynamically detects user's motion preferences.
 * Automatically switches spring curves to linear/instant transitions.
 */
export function useReducedMotion(): ReducedMotionState {
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleChange = (event: MediaQueryListEvent) => {
      setIsReducedMotion(event.matches);
    };

    // Use modern addEventListener with fallback for older browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Legacy fallback
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  return {
    isReducedMotion,
    springEase: isReducedMotion ? 'linear' : DEFAULT_SPRING_EASE,
    snapEase: isReducedMotion ? 'linear' : DEFAULT_SNAP_EASE,
  };
}
