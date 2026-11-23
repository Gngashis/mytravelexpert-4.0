import React, { useId } from 'react';
import { Compass, ExternalLink } from 'lucide-react';

interface Waypoint {
  name: string;
  lat: number;
  lng: number;
  dayIndex: number;
}

interface ItinerarySchematicMapProps {
  waypoints: Waypoint[];
  routeSummary?: string;
  onOpenStudio?: () => void;
}

export const ItinerarySchematicMap: React.FC<ItinerarySchematicMapProps> = ({
  waypoints,
  routeSummary,
  onOpenStudio
}) => {
  const mapId = useId().replace(/:/g, '');
  const glowId = `${mapId}-route-glow`;
  const gradientId = `${mapId}-route-gradient`;
  if (!waypoints || waypoints.length === 0) return null;

  // Deduplicate consecutive identical waypoints
  const uniquePoints: Waypoint[] = [];
  waypoints.forEach((p) => {
    if (uniquePoints.length === 0 || uniquePoints[uniquePoints.length - 1].name !== p.name) {
      uniquePoints.push(p);
    }
  });

  // Calculate bounding box for geographic projection
  const lats = uniquePoints.map((p) => p.lat);
  const lngs = uniquePoints.map((p) => p.lng);
  const minLat = Math.min(...lats, 26.6);
  const maxLat = Math.max(...lats, 27.5);
  const minLng = Math.min(...lngs, 88.1);
  const maxLng = Math.max(...lngs, 88.9);

  const padX = 40;
  const padY = 28;
  const width = 380;
  const height = 135;

  const project = (lat: number, lng: number) => {
    const latSpan = maxLat - minLat || 0.8;
    const lngSpan = maxLng - minLng || 0.8;
    const x = padX + ((lng - minLng) / lngSpan) * (width - padX * 2);
    // Invert latitude so North is up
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

  // Build SVG path d string
  const pathData = projectedPoints.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    // Curve slightly between waypoints
    const prev = projectedPoints[idx - 1];
    const midX = (prev.x + pt.x) / 2;
    const midY = (prev.y + pt.y) / 2 - 8;
    return `${acc} Q ${midX} ${midY} ${pt.x} ${pt.y}`;
  }, '');

  return (
    <div className="my-3 overflow-hidden rounded-[18px] border border-[#B88B4A]/25 bg-[#10231d] text-[#FAF8F3] shadow-inner">
      {/* Top Banner */}
      <div className="flex items-center justify-between border-b border-[#B88B4A]/20 bg-[#0b1915] px-3 py-1.5 text-[10px] font-mono-tech">
        <div className="flex items-center gap-1.5 text-[#e5ca98]">
          <Compass className="w-3.5 h-3.5 text-[#d6b77d]" />
          <span className="font-bold tracking-wider uppercase">Journey Route Schematic</span>
        </div>
        <span className="text-[#FBF9F4]/60 text-[9px]">Indicative · not turn-by-turn</span>
      </div>

      {/* SVG Map Canvas */}
      <div className="relative bg-gradient-to-b from-[#10231d] to-[#0b1915] p-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[145px] block select-none"
          role="img"
          aria-label={`Indicative route schematic: ${routeSummary || uniquePoints.map((point) => point.name).join(' to ')}`}
        >
          <defs>
            {/* Glow Filter */}
            <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            {/* Linear Gradient for Route Polyline */}
            <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B88B4A" />
              <stop offset="50%" stopColor="#E8C98D" />
              <stop offset="100%" stopColor="#C85A32" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines (Subtle Elevation Contour Feel) */}
          <line x1="20" y1="35" x2="360" y2="35" stroke="#B88B4A" strokeOpacity="0.15" strokeDasharray="3 3" />
          <line x1="20" y1="70" x2="360" y2="70" stroke="#B88B4A" strokeOpacity="0.15" strokeDasharray="3 3" />
          <line x1="20" y1="105" x2="360" y2="105" stroke="#B88B4A" strokeOpacity="0.15" strokeDasharray="3 3" />

          {/* Route Path (Animated / Glowing) */}
          <path
            d={pathData}
            fill="none"
            stroke="#000"
            strokeWidth="4"
            strokeOpacity="0.5"
          />
          <path
            d={pathData}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.5"
            filter={`url(#${glowId})`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Waypoint Nodes & Numbered Pins (ChatGPT-style) */}
          {projectedPoints.map((pt) => {
            const isFirst = pt.pinNumber === 1;
            const isLast = pt.pinNumber === projectedPoints.length;
            const pinColor = isFirst ? '#B88B4A' : isLast ? '#C85A32' : '#20362e';

            return (
              <g key={`pin-${pt.pinNumber}`} className="cursor-pointer">
                {/* Pulsing ring for gateway/hub */}
                {(isFirst || isLast) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="12"
                    fill={pinColor}
                    fillOpacity="0.25"
                    className="animate-ping"
                  />
                )}

                {/* Pin Shadow */}
                <ellipse cx={pt.x} cy={pt.y + 4} rx="6" ry="2.5" fill="#000" fillOpacity="0.6" />

                {/* Numbered Pin Badge */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="8.5"
                  fill={pinColor}
                  stroke="#FBF9F4"
                  strokeWidth="1.5"
                />
                <text
                  x={pt.x}
                  y={pt.y + 3}
                  textAnchor="middle"
                  fill="#FBF9F4"
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  {pt.pinNumber}
                </text>

                {/* Waypoint Label */}
                <text
                  x={pt.x}
                  y={pt.y > 70 ? pt.y - 12 : pt.y + 18}
                  textAnchor="middle"
                  fill="#FBF9F4"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="sans-serif"
                  className="drop-shadow"
                >
                  {pt.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Bar with Route & Travel Studio Handoff */}
      <div className="flex items-center justify-between border-t border-[#B88B4A]/20 bg-[#0b1915] px-3 py-1.5 text-[10px]">
        <div className="max-w-[70%] truncate font-mono-tech text-[#FAF8F3]/75">
          {routeSummary || 'Himalayan Ridge Highway Corridor'}
        </div>
        {onOpenStudio ? (
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1 text-[#d6b77d] hover:text-white font-semibold cursor-pointer transition text-[10.5px]"
          >
            <span>Interactive Map in Studio</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        ) : (
          <a
            href="/planner"
            className="inline-flex items-center gap-1 text-[#d6b77d] hover:text-white font-semibold transition text-[10.5px]"
          >
            <span>Interactive Map</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};
