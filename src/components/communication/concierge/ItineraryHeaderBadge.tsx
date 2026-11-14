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
    <div className="rounded-xl border border-[#0D7A6F]/20 bg-gradient-to-br from-[#0F2922] via-[#12382E] to-[#0A1F19] text-[#FBF9F4] p-3.5 shadow-md">
      {/* Top Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#0D7A6F]/40 text-emerald-300 border border-[#0D7A6F]/50">
            <Sparkles className="w-3 h-3 text-[#D96B27]" />
            Recommended Itinerary
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono-tech bg-sky-900/40 text-sky-200 border border-sky-500/30">
            <Calendar className="w-3 h-3 text-sky-400" />
            {durationLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono-tech text-[#FBF9F4]/80 hover:text-white bg-white/10 hover:bg-white/15 transition cursor-pointer"
        >
          <span>{isExpanded ? 'Compact View' : 'Full Photos'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Title */}
      <h3 className="font-serif-display font-bold text-base sm:text-lg text-[#FBF9F4] leading-snug tracking-tight mb-1.5">
        {title}
      </h3>

      {/* Route & Stay Plan */}
      <div className="space-y-1 text-[12px] text-[#FBF9F4]/85">
        <div className="flex items-start gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#D96B27] shrink-0 mt-0.5" />
          <span className="font-mono-tech leading-snug">
            <strong className="text-white font-semibold">Route:</strong> {routeSummary}
          </span>
        </div>

        {nightsDistribution && (
          <div className="flex items-start gap-1.5">
            <Bed className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span className="font-mono-tech leading-snug">
              <strong className="text-white font-semibold">Hotel Stay Plan:</strong> {nightsDistribution}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
