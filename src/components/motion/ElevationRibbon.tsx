import React, { useState } from 'react';
import { Mountain } from 'lucide-react';
import { triggerTactileFeedback } from './TactileFeedback';

export interface ElevationStop {
  label: string;
  elevation: string;
  meters: number;
  note: string;
}

const DEFAULT_STOPS: ElevationStop[] = [
  { label: 'Bagdogra (IXB)', elevation: '126 m', meters: 126, note: 'Gateway airport & operations desk pickup' },
  { label: 'Gangtok', elevation: '1,650 m', meters: 1650, note: 'Sikkim capital & permit hub' },
  { label: 'Darjeeling', elevation: '2,042 m', meters: 2042, note: 'Heritage tea ridges & Tiger Hill' },
  { label: 'Lachung', elevation: '2,700 m', meters: 2700, note: 'North Sikkim alpine river valley' },
  { label: 'Paro Taktsang', elevation: '3,120 m', meters: 3120, note: 'Cliffside monastery in Royal Bhutan' },
  { label: 'Nathu La', elevation: '4,310 m', meters: 4310, note: 'Historic Indo-China Silk Route pass' },
  { label: 'Gurudongmar', elevation: '5,430 m', meters: 5430, note: 'Sacred glacial lake of North Sikkim' }
];

interface ElevationRibbonProps {
  stops?: ElevationStop[];
  title?: string;
  eyebrow?: string;
}

/**
 * Interactive SVG Himalayan Elevation Ribbon (Antigravity 1 Prototype E + Antigravity 2 Spec).
 * Zero heavy GPU overhead, full keyboard accessibility, instant reduced-motion clarity.
 */
export const ElevationRibbon: React.FC<ElevationRibbonProps> = ({
  stops = DEFAULT_STOPS,
  title = 'Vertical Ascent Across the Eastern Himalayas',
  eyebrow = 'Altitude Telemetry · 126 M → 5,430 M'
}) => {
  const [activeIdx, setActiveIdx] = useState(2);
  const maxM = Math.max(...stops.map((s) => s.meters), 1);

  const width = 920;
  const height = 190;
  const padX = 54;
  const padTop = 34;
  const padBottom = 32;

  const points = stops.map((s, i) => {
    const x = padX + (i / Math.max(1, stops.length - 1)) * (width - padX * 2);
    const y = height - padBottom - (s.meters / maxM) * (height - padTop - padBottom);
    return { x, y, ...s };
  });

  const pathD = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;
  const current = points[activeIdx] || points[0];

  return (
    <div className="rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 p-5 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#162620]/12">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            <Mountain className="w-3.5 h-3.5" />
            {eyebrow}
          </span>
          <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620] mt-1">{title}</h3>
        </div>
        <div className="text-left sm:text-right">
          <div className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#B88B4A] font-semibold">
            {current.label} · {current.elevation}
          </div>
          <p className="text-xs sm:text-sm text-[#4E5A55] mt-0.5">{current.note}</p>
        </div>
      </div>

      <div className="mt-5 w-full overflow-x-auto no-scrollbar">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[640px] h-auto"
          role="img"
          aria-label="Eastern Himalayan elevation profile from Bagdogra to Gurudongmar Lake"
        >
          <defs>
            <linearGradient id="ccElevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B88B4A" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#B88B4A" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <line
            x1={padX}
            y1={height - padBottom}
            x2={width - padX}
            y2={height - padBottom}
            stroke="rgba(22,38,32,0.16)"
            strokeWidth="1"
          />

          <path d={areaD} fill="url(#ccElevFill)" />
          <path d={pathD} fill="none" stroke="#162620" strokeWidth="2.2" strokeLinecap="round" />

          {points.map((pt, i) => {
            const isActive = i === activeIdx;
            return (
              <g
                key={pt.label}
                onClick={() => {
                  triggerTactileFeedback('chime');
                  setActiveIdx(i);
                }}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${pt.label}: ${pt.elevation}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerTactileFeedback('chime');
                    setActiveIdx(i);
                  }
                }}
              >
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={height - padBottom}
                  stroke={isActive ? '#C85A32' : 'rgba(22,38,32,0.12)'}
                  strokeDasharray="3 3"
                  strokeWidth={isActive ? '1.5' : '1'}
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 7 : 4.5}
                  fill={isActive ? '#C85A32' : '#FAF8F3'}
                  stroke={isActive ? '#162620' : '#B88B4A'}
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fill={isActive ? '#162620' : '#4E5A55'}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={isActive ? '600' : '400'}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
