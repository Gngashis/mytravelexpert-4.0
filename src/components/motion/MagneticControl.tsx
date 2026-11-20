import React, { useRef, useState, useEffect } from 'react';

interface MagneticControlProps {
  children: React.ReactNode;
  maxDistance?: number;
  strength?: number;
  className?: string;
  disabled?: boolean;
}

/**
 * Production Fine-Pointer Magnetic Control (Phase 3).
 * Attracts buttons and interactive pills subtly toward mouse coordinates.
 * - Enforces @media (pointer: fine) check so touch devices operate natively with 0 lag.
 * - Bounds maximum displacement (default 7px) preventing erratic cursor disconnect.
 * - Smooth exponential spring return on mouse leave.
 * - Respects prefers-reduced-motion: reduce by bypassing transforms.
 */
export const MagneticControl: React.FC<MagneticControlProps> = ({
  children,
  maxDistance = 7,
  strength = 0.35,
  className = '',
  disabled = false
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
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

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const isShifted = offset.x !== 0 || offset.y !== 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block will-change-transform ${className}`}
      style={{
        transform: !disabled && !reducedMotion && isFinePointer
          ? `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`
          : 'none',
        transition: isShifted ? 'none' : 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
      }}
    >
      {children}
    </div>
  );
};
