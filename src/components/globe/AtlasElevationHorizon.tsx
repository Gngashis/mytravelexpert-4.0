import React from 'react';
import { Mountain, Plane, Compass } from 'lucide-react';
import { DestinationItem } from '../../data/businessData';
import { BAGDOGRA_GATEWAY, FEEDER_AIRPORTS } from './globeData';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface AtlasElevationHorizonProps {
  activeDest: DestinationItem;
  visibleDestinations: DestinationItem[];
  onSelect: (slug: string) => void;
}

const parseMeters = (alt?: string | null): number => {
  if (!alt) return 1800;
  const mMatch = alt.match(/(\d[\d,]*)\s*m/i);
  if (mMatch) return parseInt(mMatch[1].replace(/,/g, ''), 10);
  const ftMatch = alt.match(/(\d[\d,]*)\s*ft/i);
  if (ftMatch) return Math.round(parseInt(ftMatch[1].replace(/,/g, ''), 10) * 0.3048);
  return 1800;
};

/**
 * Interactive Orbital-to-Summit Elevation Horizon & Native-Touch Mobile Story Rail.
 * Renders a verified ascent contour from Bagdogra (IXB, 126 m) to the selected territory,
 * plus a swipe-native horizontal photographic card rail on mobile viewports.
 */
export const AtlasElevationHorizon: React.FC<AtlasElevationHorizonProps> = ({
  activeDest,
  visibleDestinations,
  onSelect
}) => {
  const peakMeters = Math.max(180, Math.min(5500, parseMeters(activeDest.altitude)));
  const normalizedPeak = Math.min(1, peakMeters / 5500);
  const summitY = Math.round(62 - normalizedPeak * 46);

  return (
    <div className="space-y-4">
      {/* Orbital-to-Summit Elevation Horizon Profile */}
      <div className="rounded-2xl bg-[#0E1318] border border-[#B88B4A]/28 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E9D7B7]">
            <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>Ascent Profile · {BAGDOGRA_GATEWAY.shortName} (126 M) → {activeDest.name.split('–')[0].split('-')[0].trim()}</span>
          </div>
          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A]">
            {activeDest.altitude || 'Eastern Himalayan Corridor'}
          </span>
        </div>

        {/* Sculpted Topographical SVG Horizon */}
        <div className="relative h-[74px] w-full overflow-hidden rounded-xl bg-[#080C0E] border border-[#FAF8F3]/10">
          <svg
            viewBox="0 0 600 74"
            preserveAspectRatio="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="la-horizon-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B88B4A" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#080C0E" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {/* Reference altitude grid lines */}
            <line x1="0" y1="22" x2="600" y2="22" stroke="rgba(250,248,243,0.06)" strokeDasharray="3 4" />
            <line x1="0" y1="48" x2="600" y2="48" stroke="rgba(250,248,243,0.06)" strokeDasharray="3 4" />

            {/* Smooth ascent contour from Bagdogra foothills to active destination */}
            <path
              d={`M 0 64 C 130 62, 220 ${Math.round((64 + summitY) / 2)}, 360 ${summitY + 6} S 510 ${summitY}, 600 ${summitY + 4} L 600 74 L 0 74 Z`}
              fill="url(#la-horizon-fill)"
            />
            <path
              d={`M 0 64 C 130 62, 220 ${Math.round((64 + summitY) / 2)}, 360 ${summitY + 6} S 510 ${summitY}, 600 ${summitY + 4}`}
              fill="none"
              stroke="#E9D7B7"
              strokeWidth="1.6"
            />
            {/* IXB Origin Node */}
            <circle cx="14" cy="63" r="3.5" fill="#B88B4A" />
            {/* Active Summit Node */}
            <circle cx="520" cy={summitY + 1} r="4.5" fill="#C85A32" stroke="#FAF8F3" strokeWidth="1.4" />
          </svg>

          <div className="absolute bottom-1.5 left-3 font-mono-tech text-[9.5px] uppercase tracking-wider text-[#FAF8F3]/65">
            IXB · 126 M
          </div>
          <div className="absolute bottom-1.5 right-3 font-mono-tech text-[9.5px] uppercase tracking-wider text-[#E9D7B7]">
            {activeDest.coordinates.label}
          </div>
        </div>

        {/* Feeder Flight Strip */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <span className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#B88B4A] shrink-0">
            <Plane className="w-3 h-3" /> Feeders to IXB:
          </span>
          {FEEDER_AIRPORTS.slice(0, 5).map((f) => (
            <span
              key={f.code}
              className="px-2.5 py-1 rounded-full bg-[#121C18] border border-[#FAF8F3]/10 font-mono-tech text-[9.5px] text-[#FAF8F3]/78 whitespace-nowrap shrink-0"
            >
              <strong className="text-[#E9D7B7]">{f.code}</strong> · {f.flight}
            </span>
          ))}
        </div>
      </div>

      {/* Native-Touch Mobile Horizontal Photographic Territory Rail (< md) */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            Swipe Territories ({visibleDestinations.length})
          </span>
          <span className="text-[#FAF8F3]/50">Tap to Focus Globe</span>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
          {visibleDestinations.map((dest) => {
            const isSelected = dest.slug === activeDest.slug;
            return (
              <button
                key={dest.slug}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('click');
                  onSelect(dest.slug);
                }}
                aria-pressed={isSelected}
                className={`snap-start shrink-0 w-[184px] rounded-2xl overflow-hidden text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#C85A32] ring-2 ring-[#C85A32]/50 bg-[#162620]'
                    : 'border-[#FAF8F3]/14 bg-[#0E1318]'
                }`}
              >
                <div className="relative h-24 overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/90 via-transparent to-transparent" />
                  <span className="absolute bottom-1.5 left-2 font-mono-tech text-[9px] uppercase tracking-wider text-[#E9D7B7]">
                    {dest.altitude || dest.state_region}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="font-serif-display text-base text-[#FAF8F3] leading-tight truncate">
                    {dest.name.split('–')[0].split('-')[0].trim()}
                  </p>
                  <p className="font-mono-tech text-[9.5px] text-[#FAF8F3]/60 mt-0.5 truncate">
                    {dest.state_region} · {dest.package_count > 0 ? `${dest.package_count} Circuits` : 'Bespoke'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
