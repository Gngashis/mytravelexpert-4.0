import React from 'react';
import { Calendar, MapPin, Sparkles, Bed, ChevronDown, ChevronUp } from 'lucide-react';

interface ItineraryHeaderBadgeProps {
  title: string;
  durationLabel: string;
  routeSummary: string;
  nightsDistribution?: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export const ItineraryHeaderBadge: React.FC<ItineraryHeaderBadgeProps> = ({
  title,
  durationLabel,
  routeSummary,
  nightsDistribution,
  isExpanded,
  onToggleExpand
}) => {
  return (
    <div className="relative overflow-hidden rounded-b-[22px] border-b border-[#B88B4A]/25 bg-gradient-to-br from-[#10231d] via-[#18342a] to-[#0c1915] p-4 text-[#FAF8F3] shadow-md">
      {/* Top Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#B88B4A]/45 bg-[#B88B4A]/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#e4c894]">
            <Sparkles className="w-3 h-3 text-[#D96B27]" />
            Recommended Itinerary
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/8 px-2.5 py-0.5 text-[10.5px] font-mono-tech text-white/85">
            <Calendar className="w-3 h-3 text-[#d6b77d]" />
            {durationLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-mono-tech text-[#FAF8F3]/80 transition hover:border-[#B88B4A]/55 hover:bg-white/15 hover:text-white cursor-pointer"
        >
          <span>{isExpanded ? 'Compact View' : 'Full Photos'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Title */}
      <h3 className="mb-2 font-serif-display text-xl font-normal leading-tight tracking-[-.015em] text-[#FAF8F3] sm:text-2xl">
        {title}
      </h3>

      {/* Route & Stay Plan */}
      <div className="space-y-1 text-[12px] text-[#FAF8F3]/85">
        <div className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d6b77d]" />
          <span className="font-mono-tech leading-snug">
            <strong className="font-semibold text-white">Route:</strong> {routeSummary}
          </span>
        </div>

        {nightsDistribution && (
          <div className="flex items-start gap-1.5">
            <Bed className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d6b77d]" />
            <span className="font-mono-tech leading-snug">
              <strong className="text-white font-semibold">Hotel Stay Plan:</strong> {nightsDistribution}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
