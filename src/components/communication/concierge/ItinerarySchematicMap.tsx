import React from 'react';
import { Compass, ArrowUpRight } from 'lucide-react';

interface Waypoint {
  name: string;
  lat: number;
  lng: number;
  dayIndex: number;
}

interface ItinerarySchematicMapProps {
  waypoints: Waypoint[];
  routeSummary?: string;
  activeDayNumber?: number;
  onSelectWaypoint?: (dayIndex: number) => void;
  onOpenStudio?: () => void;
}

export const ItinerarySchematicMap: React.FC<ItinerarySchematicMapProps> = ({
  waypoints,
  routeSummary,
  activeDayNumber,
  onSelectWaypoint,
  onOpenStudio
}) => {
  if (!waypoints || waypoints.length === 0) return null;

  // Deduplicate consecutive identical waypoints
  const uniquePoints: Waypoint[] = [];
  waypoints.forEach((p) => {
    if (uniquePoints.length === 0 || uniquePoints[uniquePoints.length - 1].name !== p.name) {
      uniquePoints.push(p);
    }
  });

  const lats = uniquePoints.map((p) => p.lat);
  const lngs = uniquePoints.map((p) => p.lng);
  const minLat = Math.min(...lats, 26.6);
  const maxLat = Math.max(...lats, 27.5);
  const minLng = Math.min(...lngs, 88.1);
  const maxLng = Math.max(...lngs, 88.9);

  const padX = 46;
  const padY = 32;
  const width = 420;
  const height = 158;

  const project = (lat: number, lng: number) => {
    const latSpan = maxLat - minLat || 0.8;
    const lngSpan = maxLng - minLng || 0.8;
    const x = padX + ((lng - minLng) / lngSpan) * (width - padX * 2);
    const y = height - (padY + ((lat - minLat) / latSpan) * (height - padY * 2));
    return { x: Math.round(x), y: Math.round(y) };
  };

  const projectedPoints = uniquePoints.map((p, idx) => {
    const coords = project(p.lat, p.lng);
    return {
      ...p,
      x: coords.x,
      y: coords.y,
      pinNumber: idx + 1
    };
  });

  const buildPath = (pts: typeof projectedPoints) =>
    pts.reduce((acc, pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[idx - 1];
      const midX = (prev.x + pt.x) / 2;
      const midY = (prev.y + pt.y) / 2 - 10;
      return `${acc} Q ${midX} ${midY} ${pt.x} ${pt.y}`;
    }, '');

  const fullPathData = buildPath(projectedPoints);

  // Active route progression path up to the selected day
  const activeIdx =
    activeDayNumber !== undefined
      ? projectedPoints.findIndex((pt) => pt.dayIndex + 1 === activeDayNumber)
      : -1;
  const activePathPoints =
    activeIdx >= 0 ? projectedPoints.slice(0, activeIdx + 1) : projectedPoints.slice(0, 1);
  const activePathData = activePathPoints.length > 1 ? buildPath(activePathPoints) : '';

  return (
    <div className="rounded-2xl border border-white/12 bg-[#070A09] text-[#F8F7F4] overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* Top Cartographic Header */}
      <div className="px-4 py-2.5 bg-[#0B100E] border-b border-white/10 flex items-center justify-between gap-2 ml-mono text-[10px] uppercase tracking-[0.16em]">
        <div className="flex items-center gap-2 text-[#E2B974]">
          <Compass className="w-3.5 h-3.5 text-[#C89B54]" />
          <span className="font-semibold">Cartographic Route &amp; Elevation</span>
        </div>
        <span className="text-[#F8F7F4]/50 hidden sm:inline">Tap waypoint to inspect chapter</span>
      </div>

      {/* SVG Topographic Canvas */}
      <div className="relative px-2 py-1.5 bg-gradient-to-b from-[#070A09] via-[#0C1210] to-[#070A09]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[164px] block select-none"
          aria-label="Schematic Route Overview"
        >
          <defs>
            <filter id="atelierRouteGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id="atelierBrassGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8FA8A1" />
              <stop offset="45%" stopColor="#C89B54" />
              <stop offset="100%" stopColor="#E2B974" />
            </linearGradient>
          </defs>

          {/* Subtle Topographic Elevation Contours */}
          <path
            d="M 16 38 Q 140 28 240 42 T 404 34"
            fill="none"
            stroke="#C89B54"
            strokeOpacity="0.11"
            strokeDasharray="3 4"
          />
          <path
            d="M 16 80 Q 160 70 260 84 T 404 76"
            fill="none"
            stroke="#C89B54"
            strokeOpacity="0.11"
            strokeDasharray="3 4"
          />
          <path
            d="M 16 122 Q 150 116 250 126 T 404 118"
            fill="none"
            stroke="#8FA8A1"
            strokeOpacity="0.12"
            strokeDasharray="3 4"
          />

          {/* Elevation Tier Annotations */}
          <text x="406" y="31" fill="#E2B974" fillOpacity="0.42" fontSize="7.5" fontFamily="monospace" textAnchor="end">
            HIGHLAND PASSES
          </text>
          <text x="406" y="131" fill="#8FA8A1" fillOpacity="0.42" fontSize="7.5" fontFamily="monospace" textAnchor="end">
            FOOTHILL GATEWAY
          </text>

          {/* Base Dashed Corridor Track */}
          <path
            d={fullPathData}
            fill="none"
            stroke="#F8F7F4"
            strokeWidth="1.75"
            strokeOpacity="0.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Luminous Brass Route Line */}
          <path
            d={fullPathData}
            fill="none"
            stroke="url(#atelierBrassGrad)"
            strokeWidth="2.2"
            strokeOpacity="0.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Highlighted Active Progression Segment */}
          {activePathData && (
            <path
              d={activePathData}
              fill="none"
              stroke="#E2B974"
              strokeWidth="3"
              filter="url(#atelierRouteGlow)"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="atelier-route-draw"
            />
          )}

          {/* Waypoint Nodes */}
          {projectedPoints.map((pt) => {
            const isFirst = pt.pinNumber === 1;
            const isActive =
              activeDayNumber !== undefined &&
              (pt.dayIndex + 1 === activeDayNumber || (uniquePoints.length === 1 && activeDayNumber === 1));
            const isVisited = activeDayNumber !== undefined && pt.dayIndex + 1 < activeDayNumber;

            return (
              <g
                key={`pin-${pt.pinNumber}`}
                className="cursor-pointer transition-opacity hover:opacity-100"
                onClick={() => {
                  if (onSelectWaypoint) {
                    onSelectWaypoint(pt.dayIndex);
                  } else if (onOpenStudio) {
                    onOpenStudio();
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Waypoint ${pt.pinNumber}: ${pt.name}${isActive ? ' (Selected Active Day)' : ''}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (onSelectWaypoint) onSelectWaypoint(pt.dayIndex);
                    else if (onOpenStudio) onOpenStudio();
                  }
                }}
              >
                {isActive && (
                  <>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="17"
                      fill="#C89B54"
                      fillOpacity="0.22"
                      className="atelier-pulse-ring"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="12.5"
                      fill="none"
                      stroke="#E2B974"
                      strokeWidth="1.25"
                      strokeDasharray="2 2"
                    />
                  </>
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 9.5 : 8}
                  fill={isActive ? '#C89B54' : isVisited ? '#1A2622' : isFirst ? '#0F1A17' : '#0B100E'}
                  stroke={isActive ? '#F8F7F4' : isVisited ? '#E2B974' : '#C89B54'}
                  strokeWidth={isActive ? 1.8 : 1.25}
                />

                <text
                  x={pt.x}
                  y={pt.y + 3}
                  textAnchor="middle"
                  fill={isActive ? '#070A09' : '#F8F7F4'}
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {pt.pinNumber}
                </text>

                <text
                  x={pt.x}
                  y={pt.y > 82 ? pt.y - (isActive ? 16 : 13) : pt.y + (isActive ? 22 : 19)}
                  textAnchor="middle"
                  fill={isActive ? '#E2B974' : '#F8F7F4'}
                  fillOpacity={isActive ? 1 : 0.82}
                  fontSize={isActive ? '10.5' : '9.5'}
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="sans-serif"
                  className="select-none"
                >
                  {pt.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Corridor Telemetry Strip */}
      <div className="px-4 py-2 bg-[#0B100E] border-t border-white/10 flex items-center justify-between gap-2 text-[10.5px] ml-mono">
        <span className="truncate text-[#F8F7F4]/72 max-w-[62%]">
          {routeSummary || 'Himalayan Ridge Highway Corridor'}
        </span>
        {onOpenStudio ? (
          <button
            type="button"
            onClick={onOpenStudio}
            aria-label="Open interactive map in Travel Studio"
            className="inline-flex items-center gap-1 text-[#E2B974] hover:text-[#F8F7F4] font-semibold cursor-pointer transition min-h-[44px] px-2.5 rounded-full hover:bg-white/8 shrink-0"
          >
            <span>Travel Studio Map</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <a
            href="/planner"
            className="inline-flex items-center gap-1 text-[#E2B974] hover:text-[#F8F7F4] font-semibold transition shrink-0 min-h-[44px] px-2.5 rounded-full hover:bg-white/8"
          >
            <span>Travel Studio Map</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};
