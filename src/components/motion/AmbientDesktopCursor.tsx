import React, { useEffect, useRef, useState } from 'react';

type CursorState = 'idle' | 'hover' | 'press' | 'drag';

/**
 * F02 — Ambient Desktop Cursor.
 * A premium, context-sensitive pointer companion: a spring-damped core dot
 * trailed by a soft halo ring. The native cursor is never hidden — this is
 * purely additive ambience.
 *
 * - Spring damping via critically-damped-ish exponential lerp in rAF.
 * - States: idle · hover (links, buttons, magnetic controls, form fields)
 *   · press (pointer down) · drag (pointer down on a grab/drag surface such
 *   as the 3D MomentumGallery).
 * - Only activates for fine pointers (desktop); disabled entirely on touch
 *   devices and when prefers-reduced-motion: reduce is set.
 * - pointer-events: none, so it never interferes with clicks, magnetic
 *   buttons, globes, nav overlays, or the concierge salon.
 */
export const AmbientDesktopCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !finePointer) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let dotX = -100;
    let dotY = -100;
    let haloX = -100;
    let haloY = -100;
    let state: CursorState = 'idle';
    let visible = false;
    let rafId = 0;

    const applyState = () => {
      const dot = dotRef.current;
      const halo = haloRef.current;
      if (dot) {
        const dotScale = state === 'press' ? 0.6 : state === 'drag' ? 1.25 : state === 'hover' ? 1.4 : 1;
        dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${dotScale})`;
        dot.style.opacity = visible ? '1' : '0';
      }
      if (halo) {
        const haloScale =
          state === 'drag' ? 2.1 : state === 'hover' ? 1.7 : state === 'press' ? 0.85 : 1;
        const haloOpacity =
          !visible ? '0' : state === 'drag' ? '0.5' : state === 'hover' ? '0.42' : state === 'press' ? '0.3' : '0.2';
        halo.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${haloScale})`;
        halo.style.opacity = haloOpacity;
        halo.style.borderColor =
          state === 'drag' ? 'rgba(200, 90, 50, 0.85)' : state === 'hover' ? 'rgba(233, 215, 183, 0.9)' : 'rgba(184, 139, 74, 0.6)';
        halo.style.background =
          state === 'drag'
            ? 'radial-gradient(circle, rgba(200,90,50,0.16) 0%, transparent 70%)'
            : state === 'hover'
              ? 'radial-gradient(circle, rgba(184,139,74,0.14) 0%, transparent 70%)'
              : 'transparent';
      }
    };

    const tick = () => {
      // Spring damping: core dot is snappy, halo trails with heavier inertia.
      dotX += (targetX - dotX) * 0.42;
      dotY += (targetY - dotY) * 0.42;
      haloX += (targetX - haloX) * 0.16;
      haloY += (targetY - haloY) * 0.16;
      applyState();
      if (
        Math.abs(targetX - dotX) > 0.1 ||
        Math.abs(targetY - dotY) > 0.1 ||
        Math.abs(targetX - haloX) > 0.1 ||
        Math.abs(targetY - haloY) > 0.1
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const classify = (target: HTMLElement | null): CursorState => {
      if (!target) return 'idle';
      if (target.closest('.cursor-grab, [data-drag-zone="true"]')) return 'drag';
      if (target.closest('a, button, [role="button"], [data-magnetic="true"], input, select, textarea, label, summary')) {
        return 'hover';
      }
      return 'idle';
    };

    let dragging = false;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const next = dragging ? 'drag' : classify(e.target as HTMLElement | null);
      if (next !== state) {
        state = next;
      }
      schedule();
    };

    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest('.cursor-grab, [data-drag-zone="true"]')) {
        dragging = true;
        state = 'drag';
      } else {
        state = 'press';
      }
      schedule();
    };

    const onUp = () => {
      dragging = false;
      state = 'idle';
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
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={haloRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 rounded-full border pointer-events-none z-[130]"
        style={{
          opacity: 0,
          borderColor: 'rgba(184, 139, 74, 0.6)',
          transition: 'opacity 220ms ease, border-color 220ms ease, background 220ms ease',
          willChange: 'transform, opacity'
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#C85A32] pointer-events-none z-[131]"
        style={{ opacity: 0, transition: 'opacity 180ms ease', willChange: 'transform, opacity' }}
      />
    </>
  );
};
