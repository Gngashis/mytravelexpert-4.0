import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { triggerTactileFeedback } from './TactileFeedback';

interface CinematicPageTransitionProps {
  children: React.ReactNode;
  mode?: 'aperture' | 'elevation-fade' | 'curtain';
  playAcousticCue?: boolean;
}

/**
 * CinematicPageTransition — Production Route & Scene Transition Orchestrator (Phase 6)
 *
 * Implements:
 * - Mountain aperture reveal: twin optical elevation shutters (Cedar & Cloudline) that part gracefully.
 * - Hardware-accelerated CSS transforms with cubic-bezier(0.16, 1, 0.3, 1) timing.
 * - Zero flickering, zero competing animation frames.
 * - Optional acoustic cue (soft aperture air sweep) when tactile sound is active.
 * - Strict reduced-motion bypass for immediate instant render.
 */
export const CinematicPageTransition: React.FC<CinematicPageTransitionProps> = ({
  children,
  mode = 'aperture',
  playAcousticCue = true
}) => {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    setIsTransitioning(true);
    if (playAcousticCue) {
      triggerTactileFeedback('aperture', { volume: 0.03, skipHaptic: true });
    }

    const timer = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [location.pathname, reducedMotion, playAcousticCue]);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Page Content with subtle entrance fade */}
      <div
        className={`w-full transition-opacity duration-300 ${
          isTransitioning ? 'opacity-85' : 'opacity-100'
        }`}
      >
        {children}
      </div>

      {/* Cinematic Elevation Aperture Overlay */}
      {isTransitioning && (
        <div
          className="fixed inset-0 pointer-events-none z-50 flex flex-col justify-between"
          aria-hidden="true"
        >
          {/* Top Shutter: Cedar Ridge */}
          <div
            className="w-full h-1/2 bg-[#162620] transform origin-top transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: isTransitioning ? 'scaleY(0)' : 'scaleY(1)'
            }}
          />
          {/* Bottom Shutter: Alpine Mist & Brass Border */}
          <div
            className="w-full h-1/2 bg-[#162620] border-t border-[#C5A880]/30 transform origin-bottom transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: isTransitioning ? 'scaleY(0)' : 'scaleY(1)'
            }}
          />
        </div>
      )}
    </div>
  );
};
