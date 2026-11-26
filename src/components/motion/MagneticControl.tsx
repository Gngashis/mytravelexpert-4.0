import React, { useRef, useState, useEffect } from 'react';
import { triggerTactileFeedback, TactileSoundType } from './TactileFeedback';

interface MagneticControlProps {
  children: React.ReactNode;
  maxDistance?: number;
  strength?: number;
  className?: string;
  disabled?: boolean;
  pressDepth?: boolean;
  tactileSound?: TactileSoundType;
}

/**
 * Production Fine-Pointer Magnetic Control (Phase 6).
 * Attracts buttons and interactive pills subtly toward mouse coordinates.
 * - Enforces @media (pointer: fine) check so touch devices operate natively with 0 lag.
 * - Bounds maximum displacement (default 7px) preventing erratic cursor disconnect.
 * - Physical press depth: compresses subtly on pointer down with spring release.
 * - Integrated mobile haptic pulse (8ms) and optional Web Audio micro-sound.
 * - Smooth exponential spring return on mouse leave.
 * - Respects prefers-reduced-motion: reduce by bypassing transforms.
 */
export const MagneticControl: React.FC<MagneticControlProps> = ({
  children,
  maxDistance = 7,
  strength = 0.35,
  className = '',
  disabled = false,
  pressDepth = true,
  tactileSound = 'click'
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPressed, setIsPressed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mqMotion.matches);
    syncMotion();
    mqMotion.addEventListener('change', syncMotion);

    const mqPointer = window.matchMedia('(pointer: fine)');
    const syncPointer = () => setIsFinePointer(mqPointer.matches);
    syncPointer();
    mqPointer.addEventListener('change', syncPointer);

    return () => {
      mqMotion.removeEventListener('change', syncMotion);
      mqPointer.removeEventListener('change', syncPointer);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || reducedMotion || !isFinePointer || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rawDx = (e.clientX - centerX) * strength;
    const rawDy = (e.clientY - centerY) * strength;

    // Constrain distance within maxDistance circle
    const distance = Math.sqrt(rawDx * rawDx + rawDy * rawDy);
    if (distance > maxDistance) {
      const angle = Math.atan2(rawDy, rawDx);
      setOffset({
        x: Math.cos(angle) * maxDistance,
        y: Math.sin(angle) * maxDistance
      });
    } else {
      setOffset({ x: rawDx, y: rawDy });
    }
  };

  const handlePointerDown = () => {
    if (disabled || reducedMotion) return;
    if (pressDepth) {
      setIsPressed(true);
      triggerTactileFeedback(tactileSound);
    }
  };

  const handlePointerUp = () => {
    if (pressDepth) {
      setIsPressed(false);
    }
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
    setIsPressed(false);
  };

  const isShifted = offset.x !== 0 || offset.y !== 0;

  const transform = !disabled && !reducedMotion && isFinePointer
    ? isPressed
      ? `translate3d(${offset.x.toFixed(1)}px, ${(offset.y + 1.2).toFixed(1)}px, 0) scale(0.965)`
      : `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0) scale(1)`
    : 'none';

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseLeave={handleMouseLeave}
      className={`${className.includes('block') || className.includes('w-full') ? '' : 'inline-block'} will-change-transform ${className}`}
      style={{
        transform,
        transition: isPressed
          ? 'transform 0.08s cubic-bezier(0.1, 0.9, 0.2, 1)'
          : isShifted
          ? 'none'
          : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}
    >
      {children}
    </div>
  );
};
