import React from 'react';

interface HorizonSealProps {
  size?: number;
  className?: string;
  variant?: 'light' | 'dark' | 'brass';
  animated?: boolean;
}

/**
 * The Horizon Seal — Original MyTravelExpert CLOUDLINE & CEDAR emblem.
 * Three ascending architectural ridge strokes (Eastern Himalayan massif)
 * resting above a horizontal cloudline bar with a vermilion dawn point.
 */
export const HorizonSeal: React.FC<HorizonSealProps> = ({
  size = 38,
  className = '',
  variant = 'light',
  animated = false
}) => {
  const strokeColor =
    variant === 'brass' ? '#B88B4A' : variant === 'dark' ? '#162620' : '#F4F0E8';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={animated ? 'mte-seal-ink' : ''}
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke={strokeColor}
          strokeWidth="1.3"
          strokeOpacity="0.48"
          className={animated ? 'origin-center animate-[spin_28s_linear_infinite]' : ''}
          strokeDasharray="16 6"
        />
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeOpacity="0.22"
        />
        <path
          d="M24 65 L37 46 L46 55"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M41 65 L54 29 L66 51"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M60 65 L72 39 L80 65"
          stroke={strokeColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="21"
          y1="71"
          x2="79"
          y2="71"
          stroke="#B88B4A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="54" cy="21" r="2.8" fill="#C85A32" />
      </svg>
    </span>
  );
};
