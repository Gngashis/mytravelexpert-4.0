import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { triggerTactileFeedback, TactileSoundType } from './TactileFeedback';

export interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'vermilion' | 'cedar' | 'cloudline' | 'brass' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  magneticRadius?: number;
  magneticStrength?: number;
  soundType?: TactileSoundType;
  href?: string;
  to?: string;
  className?: string;
}

/**
 * TactileButton — Production Tactile Spring & Magnetic Button (Phase 6)
 *
 * Implements:
 * - Damped spring compression on press (:active, Space, Enter) with 1.5px physical depth.
 * - Precision fine-pointer magnetic attraction with circular clamp.
 * - Dynamic specular sheen overlay tracking cursor coordinates.
 * - Integrated haptic pulse (8ms) and optional Web Audio mechanical micro-sound.
 * - Accessible focus rings (WCAG 2.2 AA compliant) and prefers-reduced-motion bypass.
 */
export const TactileButton: React.FC<TactileButtonProps> = ({
  children,
  variant = 'vermilion',
  size = 'md',
  magnetic = true,
  magneticRadius = 6,
  magneticStrength = 0.3,
  soundType = 'click',
  href,
  to,
  className = '',
  disabled = false,
  onClick,
  onKeyDown,
  onKeyUp,
  ...restProps
}) => {
  const buttonRef = useRef<HTMLElement | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50, active: false });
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

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    setIsPressed(true);
    triggerTactileFeedback(soundType);
  };

  const handlePointerUp = () => {
    if (disabled) return;
    setIsPressed(false);
  };

  const handlePointerLeave = () => {
    setIsPressed(false);
    setMagneticOffset({ x: 0, y: 0 });
    setSheenPos(prev => ({ ...prev, active: false }));
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (disabled || reducedMotion || !isFinePointer || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Specular sheen coordinates (in %)
    const sheenX = ((e.clientX - rect.left) / rect.width) * 100;
    const sheenY = ((e.clientY - rect.top) / rect.height) * 100;
    setSheenPos({ x: sheenX, y: sheenY, active: true });

    if (!magnetic) return;

    // Magnetic pull
    const rawDx = (e.clientX - centerX) * magneticStrength;
    const rawDy = (e.clientY - centerY) * magneticStrength;
    const dist = Math.sqrt(rawDx * rawDx + rawDy * rawDy);

    if (dist > magneticRadius) {
      const angle = Math.atan2(rawDy, rawDx);
      setMagneticOffset({
        x: Math.cos(angle) * magneticRadius,
        y: Math.sin(angle) * magneticRadius
      });
    } else {
      setMagneticOffset({ x: rawDx, y: rawDy });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<any>) => {
    if (disabled) return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (!isPressed) {
        setIsPressed(true);
        triggerTactileFeedback(soundType);
      }
    }
    onKeyDown?.(e as any);
  };

  const handleKeyUp = (e: React.KeyboardEvent<any>) => {
    if (disabled) return;
    if (e.key === ' ' || e.key === 'Enter') {
      setIsPressed(false);
    }
    onKeyUp?.(e as any);
  };

  // Base typography & sizing
  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 min-h-[36px] gap-1.5',
    md: 'text-xs uppercase tracking-wider px-5 py-2.5 min-h-[44px] gap-2',
    lg: 'text-sm uppercase tracking-widest px-7 py-3.5 min-h-[50px] gap-2.5 font-bold'
  }[size];

  // Palette styling adhering strictly to Cloudline & Cedar / Himalayan Coral design language
  const variantClasses = {
    vermilion:
      'bg-[#C85A32] text-[#F4F0E8] hover:bg-[#B04C27] active:bg-[#973F1E] shadow-[0_4px_14px_rgba(200,90,50,0.25)] border border-[#C85A32]/40',
    cedar:
      'bg-[#162620] text-[#F4F0E8] hover:bg-[#1f362e] active:bg-[#0f1b16] shadow-[0_4px_14px_rgba(22,38,32,0.35)] border border-[#C5A880]/30',
    cloudline:
      'bg-[#F4F0E8] text-[#162620] hover:bg-[#EAE4D7] active:bg-[#DFD7C5] shadow-[0_2px_8px_rgba(22,38,32,0.08)] border border-[#C5A880]/40',
    brass:
      'bg-[#C5A880] text-[#162620] hover:bg-[#b8986c] active:bg-[#a68658] shadow-[0_4px_12px_rgba(197,168,128,0.25)] border border-[#C5A880]',
    ghost:
      'bg-transparent text-[#162620] hover:bg-[#162620]/5 active:bg-[#162620]/10 border border-[#162620]/20',
    glass:
      'bg-white/10 backdrop-blur-md text-[#F4F0E8] hover:bg-white/15 active:bg-white/20 border border-white/20 shadow-[0_4px_16px_rgba(0,0,0,0.2)]'
  }[variant];

  // Computed physical transforms
  const transform = reducedMotion
    ? 'none'
    : isPressed
    ? `translate3d(${magneticOffset.x.toFixed(1)}px, ${(magneticOffset.y + 1.5).toFixed(1)}px, 0) scale(0.965)`
    : magneticOffset.x !== 0 || magneticOffset.y !== 0
    ? `translate3d(${magneticOffset.x.toFixed(1)}px, ${magneticOffset.y.toFixed(1)}px, 0) scale(1)`
    : 'none';

  const transition = isPressed
    ? 'transform 0.08s cubic-bezier(0.1, 0.9, 0.2, 1)'
    : magneticOffset.x !== 0 || magneticOffset.y !== 0
    ? 'none'
    : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.15s ease, box-shadow 0.15s ease';

  const commonClass = `
    relative inline-flex items-center justify-center font-mono-tech select-none overflow-hidden rounded-lg font-medium cursor-pointer
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F0E8]
    disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
    ${sizeClasses}
    ${variantClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const content = (
    <>
      {/* Dynamic Specular Sheen Overlay */}
      {sheenPos.active && !reducedMotion && !disabled && (
        <span
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle 60px at ${sheenPos.x}% ${sheenPos.y}%, rgba(255,255,255,0.22), transparent 70%)`
          }}
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </>
  );

  const style: React.CSSProperties = {
    transform,
    transition,
    willChange: 'transform'
  };

  if (to) {
    return (
      <Link
        to={to}
        ref={buttonRef as React.Ref<HTMLAnchorElement>}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        className={commonClass}
        style={style}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        ref={buttonRef as React.Ref<HTMLAnchorElement>}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        className={commonClass}
        style={style}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={buttonRef as React.Ref<HTMLButtonElement>}
      type={restProps.type || 'button'}
      disabled={disabled}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      className={commonClass}
      style={style}
      {...restProps}
    >
      {content}
    </button>
  );
};
