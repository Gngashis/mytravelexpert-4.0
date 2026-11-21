import React, { useState } from 'react';
import { Mountain, Wind, Thermometer, Compass, ShieldCheck, ChevronRight, Check } from 'lucide-react';
import { triggerTactileFeedback } from './TactileFeedback';

export interface ScrollElevationWaypoint {
  id: string;
  name: string;
  altitudeMeters: number;
  strata: string;
  tempCelsius: string;
  oxygenLevel: string;
  narrative: string;
  ecologicalNotes: string;
  permitClearance: string;
}

export const CANONICAL_ASCENT_WAYPOINTS: ScrollElevationWaypoint[] = [
  {
    id: 'bagdogra',
    name: 'Bagdogra Terai Foothills',
    altitudeMeters: 126,
    strata: 'Subtropical Gateway',
    tempCelsius: '28°C',
    oxygenLevel: '100%',
    narrative: 'Where the broad tea plains of North Bengal meet the sudden vertical rise of the Eastern Himalayas. Expedition logistics & vehicle dispatch desk.',
    ecologicalNotes: 'Dense Sal forest corridors, River Teesta sandbanks, wild elephant sanctuaries.',
    permitClearance: 'Transit Open (Domestic / International Entry)'
  },
  {
    id: 'kurseong',
    name: 'Kurseong & Margaret’s Hope',
    altitudeMeters: 1458,
    strata: 'White Orchid Mist',
    tempCelsius: '18°C',
    oxygenLevel: '85%',
    narrative: 'Ascending through dense cloud banks and historic Darjeeling Himalayan Railway loops. The scent of crushed pine needles and wet cedar bark.',
    ecologicalNotes: 'Dendrobium orchids, silver firs, red panda biosphere.',
    permitClearance: 'Unrestricted Scenic Corridor'
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling Heritage Ridge',
    altitudeMeters: 2042,
    strata: 'Tea-Mist Parchment',
    tempCelsius: '12°C',
    oxygenLevel: '79%',
    narrative: 'Panoramic colonial ridge where Tibetan prayer flags flutter over sacred Buddhist and Hindu shrines overlooking the Kanchenjunga range.',
    ecologicalNotes: 'Certified biodynamic Muscatel flush tea bushes, magnolia blooms, rhododendrons.',
    permitClearance: 'Standard ID'
  },
  {
    id: 'lachen',
    name: 'Lachen Alpine Conifer Gorge',
    altitudeMeters: 2750,
    strata: 'Alpine Cedar & Granite',
    tempCelsius: '5°C',
    oxygenLevel: '72%',
    narrative: 'Traditional wooden mountain homes on stilts beneath sheer granite monoliths where rushing glacial torrents thunder.',
    ecologicalNotes: 'Primula alpine blooms, Himalayan black bear habitat, musk deer corridors.',
    permitClearance: 'Protected Area Permit (PAP) Desk Check'
  },
  {
    id: 'gurudongmar',
    name: 'Gurudongmar Glacial Basin',
    altitudeMeters: 5430,
    strata: 'High-Pass Nocturnal Slate',
    tempCelsius: '-8°C',
    oxygenLevel: '52%',
    narrative: 'The extreme boundary of human habitability. A crystalline turquoise glacial mirror surrounded by sacred Tibetan frontier peaks.',
    ecologicalNotes: 'Blue sheep (Bharal), Tibetan wild ass (Kiang), high-altitude snow leopards.',
    permitClearance: 'Strict Military PAP (Indian Nationals Only)'
  }
];

interface ScrollStoryElevationProps {
  waypoints?: ScrollElevationWaypoint[];
  title?: string;
  eyebrow?: string;
  className?: string;
}

/**
 * Production Scroll Story Elevation & Vertical Ascent Component (Phase 3).
 * Visualizes the 126m -> 5,430m vertical journey with interactive telemetry,
 * real-time SVG elevation path mapping, and accessible keyboard controls.
 */
export const ScrollStoryElevation: React.FC<ScrollStoryElevationProps> = ({
  waypoints = CANONICAL_ASCENT_WAYPOINTS,
  title = 'Vertical Transect: Terai Plains to the Sacred Glacial Sanctuary',
  eyebrow = 'Himalayan Elevation Storytelling · 126 M → 5,430 M',
  className = ''
}) => {
  const [activeIdx, setActiveIdx] = useState(2);
  const current = waypoints[activeIdx] || waypoints[0];

  const maxM = Math.max(...waypoints.map((w) => w.altitudeMeters), 1);
  const minM = Math.min(...waypoints.map((w) => w.altitudeMeters), 0);

  const svgWidth = 880;
  const svgHeight = 160;
  const padX = 40;
  const padTop = 25;
  const padBottom = 35;

  const points = waypoints.map((w, i) => {
    const x = padX + (i / Math.max(1, waypoints.length - 1)) * (svgWidth - padX * 2);
    const normalizedH = (w.altitudeMeters - minM) / (maxM - minM);
    const y = svgHeight - padBottom - normalizedH * (svgHeight - padTop - padBottom);
    return { x, y, ...w };
  });

  const pathD = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${svgHeight - padBottom} L ${points[0].x} ${svgHeight - padBottom} Z`;

  return (
    <div className={`rounded-3xl bg-[#0E1318] border border-[#162620]/14 shadow-2xl p-6 sm:p-10 text-[#F4F0E8] ${className}`}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            <Mountain className="w-3.5 h-3.5 text-[#B88B4A]" />
            {eyebrow}
          </span>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#F4F0E8] mt-1">
            {title}
          </h3>
        </div>

        <div className="text-left sm:text-right">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-semibold">
            Stratum 0{activeIdx + 1}: {current.strata}
          </span>
          <p className="text-xs text-[#F4F0E8]/70 mt-0.5">Click any waypoint to inspect regional telemetry</p>
        </div>
      </div>

      {/* SVG Elevation Transect Graph */}
      <div className="my-6 w-full overflow-x-auto no-scrollbar">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[620px] h-auto"
          role="img"
          aria-label="Eastern Himalayan Elevation Profile"
        >
          <defs>
            <linearGradient id="storyElevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B88B4A" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#C85A32" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Baseline */}
          <line
            x1={padX}
            y1={svgHeight - padBottom}
            x2={svgWidth - padX}
            y2={svgHeight - padBottom}
            stroke="rgba(244, 240, 232, 0.12)"
            strokeWidth="1"
          />

          {/* Shaded Area & Curve */}
          <path d={areaD} fill="url(#storyElevGrad)" />
          <path d={pathD} fill="none" stroke="#B88B4A" strokeWidth="2.5" strokeLinecap="round" />

          {/* Interactive Waypoint Nodes */}
          {points.map((pt, i) => {
            const isActive = i === activeIdx;
            return (
              <g
                key={pt.id}
                onClick={() => {
                  triggerTactileFeedback('chime');
                  setActiveIdx(i);
                }}
                className="cursor-pointer group"
                role="button"
                tabIndex={0}
                aria-label={`${pt.name}: ${pt.altitudeMeters} meters`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerTactileFeedback('chime');
                    setActiveIdx(i);
                  }
                }}
              >
                {/* Vertical Marker Line */}
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={svgHeight - padBottom}
                  stroke={isActive ? '#C85A32' : 'rgba(244,240,232,0.15)'}
                  strokeDasharray="3 3"
                  strokeWidth={isActive ? '1.5' : '1'}
                />

                {/* Outer Ring */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 8 : 5}
                  fill={isActive ? '#C85A32' : '#0E1318'}
                  stroke={isActive ? '#FAF8F3' : '#B88B4A'}
                  strokeWidth="2"
                  className="transition-all group-hover:scale-125"
                />

                {/* Altitude Label Text */}
                <text
                  x={pt.x}
                  y={svgHeight - 12}
                  textAnchor="middle"
                  fill={isActive ? '#FAF8F3' : '#F4F0E8'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={isActive ? '700' : '400'}
                  opacity={isActive ? 1 : 0.65}
                >
                  {pt.altitudeMeters}m
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Waypoint Narrative & Telemetry Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-white/10 items-center">
        
        {/* Narrative (Left 7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#B88B4A]">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>WAYPOINT 0{activeIdx + 1} OF 0{waypoints.length}</span>
          </div>

          <h4 className="font-serif-display text-3xl font-light text-[#F4F0E8]">
            {current.name}
          </h4>

          <p className="text-sm text-[#F4F0E8]/85 font-light leading-relaxed">
            {current.narrative}
          </p>

          <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs font-mono-tech text-[#B88B4A]">
            <span className="text-[#F4F0E8]/60 uppercase">Living Flora &amp; Fauna: </span>
            {current.ecologicalNotes}
          </div>
        </div>

        {/* Telemetry Stats (Right 5 Cols) */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#162620]/80 border border-white/10 flex flex-col justify-between">
            <span className="font-mono-tech text-[10px] text-[#F4F0E8]/60 uppercase">Elevation</span>
            <div className="text-2xl font-mono-tech font-bold text-[#F4F0E8] mt-2">
              {current.altitudeMeters.toLocaleString()} <span className="text-xs text-[#B88B4A]">M</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#162620]/80 border border-white/10 flex flex-col justify-between">
            <span className="font-mono-tech text-[10px] text-[#F4F0E8]/60 uppercase">Stratum</span>
            <div className="text-sm font-medium text-[#FAF8F3] mt-2 truncate">
              {current.strata}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#162620]/80 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#C85A32] uppercase">
              <Thermometer className="w-3 h-3" /> Temp
            </div>
            <div className="text-xl font-mono-tech font-bold text-[#F4F0E8] mt-2">
              {current.tempCelsius}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#162620]/80 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#4FD1C5] uppercase">
              <Wind className="w-3 h-3" /> Oxygen Level
            </div>
            <div className="text-xl font-mono-tech font-bold text-[#F4F0E8] mt-2">
              {current.oxygenLevel}
            </div>
          </div>

          <div className="col-span-2 p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs font-mono-tech">
            <span className="text-[#F4F0E8]/60 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" /> Permit Status:
            </span>
            <span className="text-emerald-400 font-semibold">{current.permitClearance}</span>
          </div>
        </div>

      </div>

    </div>
  );
};
