import React, { useId } from 'react';

export type BrandVariant = 'dark-bg' | 'light-bg' | 'brass' | 'mono-light' | 'mono-dark';
export type BrandLayout = 'symbol' | 'compact' | 'horizontal' | 'stacked';

interface MteBrandLogoProps {
  layout?: BrandLayout;
  variant?: BrandVariant;
  symbolSize?: number;
  showRegions?: boolean;
  animated?: boolean;
  className?: string;
}

/**
 * Pure Vector Himalayan Compass Emblem (derived from the approved MyTravelExpert master logo):
 *  - Tapered outer horizon arcs & subtle dashed inner ring
 *  - Upper-right aviation trail & jet silhouette
 *  - Rising Eastern Himalayan sun behind Kanchenjunga twin-peak massif
 *  - Winding alpine road ribbon curving into the central valley
 *  - Crisp 4-point compass star anchoring the lower arc
 */
export const MteBrandSymbol: React.FC<{
  size?: number;
  variant?: BrandVariant;
  animated?: boolean;
  className?: string;
}> = ({ size = 38, variant = 'dark-bg', animated = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const goldId = `mte-gold-${uid}`;
  const sunId = `mte-sun-${uid}`;

  const isMonoLight = variant === 'mono-light';
  const isMonoDark = variant === 'mono-dark';
  const isBrass = variant === 'brass';
  const isLightBg = variant === 'light-bg';

  const primary = isMonoLight
    ? '#F4F0E8'
    : isMonoDark
      ? '#162620'
      : isBrass
        ? `url(#${goldId})`
        : isLightBg
          ? '#162620'
          : '#F4F0E8';

  const secondary = isMonoLight
    ? '#F4F0E8'
    : isMonoDark
      ? '#162620'
      : `url(#${goldId})`;

  const sunFill = isMonoLight
    ? '#F4F0E8'
    : isMonoDark
      ? '#162620'
      : isBrass
        ? `url(#${goldId})`
        : `url(#${sunId})`;

  const roadFill = isMonoLight
    ? '#F4F0E8'
    : isMonoDark
      ? '#162620'
      : isLightBg
        ? '#162620'
        : '#253932';

  const roadStroke = isMonoLight || isMonoDark || isLightBg ? 'none' : '#E9D7B7';
  const roadDash = isMonoLight ? '#162620' : isMonoDark ? '#F4F0E8' : isLightBg ? '#FAF8F3' : '#F4F0E8';
  const snowFill = isMonoDark ? '#FAF8F3' : '#F4F0E8';
  const shadowFill = isMonoLight ? '#162620' : '#0E1318';

  return (
    <span
      className={`mte-brand-symbol relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        {!isMonoLight && !isMonoDark && (
          <defs>
            <linearGradient id={goldId} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#F2DFBE" />
              <stop offset="52%" stopColor="#C99B58" />
              <stop offset="100%" stopColor="#9A7034" />
            </linearGradient>
            <linearGradient id={sunId} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F5B34A" />
              <stop offset="58%" stopColor="#DF8334" />
              <stop offset="100%" stopColor="#C85A32" />
            </linearGradient>
          </defs>
        )}

        {/* Outer horizon arc */}
        <path
          d="M10.5 52 A 40 40 0 0 1 73.5 17.5"
          stroke={primary}
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M14.5 66 A 40 40 0 0 0 39.2 88.2"
          stroke={secondary}
          strokeWidth="2.0"
          strokeLinecap="round"
          opacity="0.94"
        />
        <path
          d="M60.8 88.2 A 40 40 0 0 0 85.5 66"
          stroke={secondary}
          strokeWidth="2.0"
          strokeLinecap="round"
          opacity="0.94"
        />

        {/* Delicate compass ring */}
        <circle
          cx="50"
          cy="50"
          r="35"
          stroke={primary}
          strokeWidth="0.75"
          opacity="0.24"
          strokeDasharray="3.5 4.5"
          className={animated ? 'origin-center animate-[spin_28s_linear_infinite]' : ''}
        />

        {/* Aviation trail & jet */}
        <path
          d="M65.5 29.5 Q 74.5 23.5 81.2 19.2"
          stroke={secondary}
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.86"
        />
        <g transform="translate(83.2 17.5) rotate(-32) scale(0.95)">
          <path
            d="M7.5 0 L2.2 -1.2 L-1.8 -6.4 L-3.4 -5.8 L-1.1 -1.1 L-5.2 -0.9 L-6.8 -3 L-7.9 -2.5 L-6.8 0 L-7.9 2.5 L-6.8 3 L-5.2 0.9 L-1.1 1.1 L-3.4 5.8 L-1.8 6.4 L2.2 1.2 Z"
            fill={primary}
          />
        </g>

        {/* Rising Eastern Himalayan sun */}
        <circle cx="50" cy="39" r="14.5" fill={sunFill} opacity={isMonoLight || isMonoDark ? 0.28 : 0.96} />

        {/* Kanchenjunga massif */}
        <path d="M16.5 62 L32.5 39 L44.5 57.5 L42.5 62 Z" fill={primary} />
        <path d="M56 59 L69.5 41.5 L83.5 62 L58 62 Z" fill={primary} />
        <path d="M29.5 62 L50 26.5 L70.5 62 Z" fill={primary} />
        <path
          d="M50 26.5 L70.5 62 L52.2 62 L55.2 49.5 L49.5 42.5 Z"
          fill={shadowFill}
          opacity={isMonoLight || isMonoDark ? 0.26 : isLightBg ? 0.16 : 0.3}
        />
        {/* Sunlit snow crest facets */}
        <path
          d="M50 26.5 L44.2 38.5 L48.2 36.8 L50.6 41 L53.4 36.2 L56.4 37.8 Z"
          fill={snowFill}
          opacity="0.9"
        />
        <path d="M32.5 39 L28.4 45.6 L32 44.3 L34.2 47.4 L36.6 45.2 Z" fill={snowFill} opacity="0.72" />

        {/* Winding alpine road ribbon */}
        <path
          d="M22 65.5 C 34 61.5, 44 63.5, 51 59.5 C 57 56, 61.5 53, 66 51.5 C 62 55.2, 57.5 60.5, 49.5 65 C 40 70.2, 29.5 70.2, 18.5 69.2 Z"
          fill={roadFill}
          stroke={roadStroke}
          strokeWidth={roadStroke === 'none' ? 0 : 0.75}
          strokeOpacity="0.65"
        />
        <path
          d="M25.5 67.3 C 35.5 65.2, 43.8 64.6, 50.8 61.0 C 55.5 58.6, 59 56.2, 62 54.4"
          stroke={roadDash}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeDasharray="2.5 2.8"
          opacity="0.92"
        />
        <path d="M21 73.8 Q 50 77.6 79 73.8" stroke={secondary} strokeWidth="1.45" strokeLinecap="round" opacity="0.92" />

        {/* Bottom 4-point compass star */}
        <g transform="translate(50 88)">
          <circle cx="0" cy="0" r="6.8" stroke={primary} strokeWidth="1.4" />
          <path d="M0 -8.8 L1.8 -1.8 L8.8 0 L1.8 1.8 L0 8.8 L-1.8 1.8 L-8.8 0 L-1.8 -1.8 Z" fill={primary} />
          <path d="M0 -6.4 L1.4 -1.4 L0 0 L-1.4 -1.4 Z" fill={secondary} />
          <path
            d="M0 6.4 L-1.4 1.4 L0 0 L1.4 1.4 Z"
            fill={isMonoLight || isMonoDark ? primary : '#C85A32'}
          />
          <circle cx="0" cy="0" r="1.25" fill={isMonoDark ? '#FAF8F3' : '#0E1318'} />
        </g>
      </svg>
    </span>
  );
};

/**
 * Responsive MyTravelExpert Brand Lockup
 * Uses inline vector symbol + self-hosted Cormorant Garamond / Plus Jakarta Sans typography
 * for razor-sharp rendering across every DPI, zero network lag, and zero CLS.
 */
export const MteBrandLogo: React.FC<MteBrandLogoProps> = ({
  layout = 'horizontal',
  variant = 'dark-bg',
  symbolSize,
  showRegions = true,
  animated = false,
  className = ''
}) => {
  const isLightBg = variant === 'light-bg';
  const isMonoLight = variant === 'mono-light';
  const isMonoDark = variant === 'mono-dark';

  const wordColor = isMonoLight
    ? 'text-[#F4F0E8]'
    : isMonoDark || isLightBg
      ? 'text-[#162620]'
      : 'text-[#F4F0E8]';

  const expertColor = isMonoLight
    ? 'text-[#F4F0E8]'
    : isMonoDark
      ? 'text-[#162620]'
      : isLightBg
        ? 'text-[#C85A32]'
        : 'text-[#E5B976]';

  const subColor = isMonoLight
    ? 'text-[#F4F0E8]/80'
    : isMonoDark
      ? 'text-[#162620]/80'
      : isLightBg
        ? 'text-[#4E5A55]'
        : 'text-[#E9D7B7]/85';

  const defaultSize = layout === 'stacked' ? 68 : layout === 'compact' ? 32 : 40;
  const resolvedSize = symbolSize ?? defaultSize;

  if (layout === 'symbol') {
    return (
      <MteBrandSymbol
        size={resolvedSize}
        variant={variant}
        animated={animated}
        className={`mte-brand-mark ${className}`}
      />
    );
  }

  if (layout === 'stacked') {
    return (
      <div className={`mte-brand-mark inline-flex flex-col items-center text-center select-none ${className}`}>
        <MteBrandSymbol size={resolvedSize} variant={variant} animated={animated} />
        <div
          className={`mt-2.5 font-serif-display text-[26px] leading-none tracking-[0.01em] whitespace-nowrap ${wordColor}`}
        >
          <span className="italic font-semibold">My</span>
          <span className="font-semibold tracking-[0.02em]">Travel</span>
          <span className={`italic font-semibold ${expertColor}`}>Expert</span>
        </div>
        <div className="mt-2 flex items-center gap-2 w-full justify-center" aria-hidden="true">
          <span className={`h-px w-8 ${isLightBg || isMonoDark ? 'bg-[#B88B4A]/60' : 'bg-[#B88B4A]/65'}`} />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#C85A32]" />
          <span className={`h-px w-8 ${isLightBg || isMonoDark ? 'bg-[#B88B4A]/60' : 'bg-[#B88B4A]/65'}`} />
        </div>
        <span className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${subColor}`}>
          Travel • Explore • Experience
        </span>
        {showRegions && (
          <span className={`mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] opacity-75 ${subColor}`}>
            Sikkim · Darjeeling · Bhutan · Nepal · North East
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`mte-brand-mark inline-flex items-center gap-2 sm:gap-2.5 min-w-0 select-none ${className}`}>
      <MteBrandSymbol size={resolvedSize} variant={variant} animated={animated} />
      <div className="flex flex-col leading-none min-w-0">
        <span
          className={`font-serif-display ${
            layout === 'compact' ? 'text-[19px] sm:text-[22px]' : 'text-[20px] sm:text-[24px]'
          } leading-[1.02] whitespace-nowrap tracking-[0.01em] ${wordColor}`}
        >
          <span className="italic font-semibold">My</span>
          <span className="font-semibold tracking-[0.015em]">Travel</span>
          <span className={`italic font-semibold ${expertColor}`}>Expert</span>
        </span>
        {layout === 'horizontal' && showRegions && (
          <span
            className={`hidden 2xl:block text-[9.5px] font-medium tracking-[0.16em] uppercase mt-1 whitespace-nowrap ${subColor}`}
          >
            Sikkim · Darjeeling · Bhutan · Nepal · North East
          </span>
        )}
      </div>
    </div>
  );
};
