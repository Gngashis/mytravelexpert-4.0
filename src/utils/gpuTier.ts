import { useEffect, useState, RefObject } from 'react';

export type GpuTierLevel = 1 | 2 | 3;

export interface GpuProfile {
  tier: GpuTierLevel;
  hasWebGL: boolean;
  reducedMotion: boolean;
  isTouch: boolean;
  recommendedDpr: number;
  particleScale: number;
}

let cachedProfile: GpuProfile | null = null;

function detectWebGL(): { supported: boolean; renderer: string } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, renderer: '' };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, renderer: '' };
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    return { supported: true, renderer };
  } catch {
    return { supported: false, renderer: '' };
  }
}

/**
 * Effect #030 — Adaptive GPU Tiering & Device Capability Guard.
 * Evaluates WebGL availability, hardware concurrency, device memory,
 * pointer coarseness, and prefers-reduced-motion once per session.
 */
export function getGpuProfile(): GpuProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 1,
      hasWebGL: false,
      reducedMotion: false,
      isTouch: false,
      recommendedDpr: 1,
      particleScale: 0.35
    };
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (cachedProfile) {
    return { ...cachedProfile, reducedMotion };
  }

  const { supported: hasWebGL, renderer } = detectWebGL();
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const lowerRenderer = renderer.toLowerCase();

  const isSoftwareRenderer =
    lowerRenderer.includes('swiftshader') ||
    lowerRenderer.includes('llvmpipe') ||
    lowerRenderer.includes('software');

  let tier: GpuTierLevel = 2;
  if (!hasWebGL || isSoftwareRenderer || cores <= 2 || mem <= 2) {
    tier = 1;
  } else if (!isTouch && cores >= 6 && mem >= 8) {
    tier = 3;
  } else if (isTouch && cores >= 6 && mem >= 4) {
    tier = 2;
  }

  cachedProfile = {
    tier,
    hasWebGL: hasWebGL && !isSoftwareRenderer,
    reducedMotion,
    isTouch,
    recommendedDpr: tier === 3 ? Math.min(window.devicePixelRatio || 1, 2) : tier === 2 ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    particleScale: tier === 3 ? 1 : tier === 2 ? 0.55 : 0.25
  };

  return cachedProfile;
}

export function useGpuProfile(): GpuProfile {
  const [profile, setProfile] = useState<GpuProfile>(() => getGpuProfile());

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = () => setProfile(getGpuProfile());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return profile;
}

/**
 * Suspends offscreen WebGL / Canvas / animation loops via IntersectionObserver
 * to conserve GPU, CPU, and mobile battery.
 */
export function useInViewport(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '180px 0px'
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
