import React, { useState } from 'react';
import { StructuredItineraryData } from '../../../services/conciergeItineraryExtractor';
import { ItineraryHeaderBadge } from './ItineraryHeaderBadge';
import { ItinerarySchematicMap } from './ItinerarySchematicMap';
import { ItineraryDayCard } from './ItineraryDayCard';
import { MessageSquare, ExternalLink, AlertTriangle, ShieldCheck, PhoneCall } from 'lucide-react';

interface ItineraryCardViewProps {
  data: StructuredItineraryData;
  onOpenStudio?: () => void;
  onWhatsAppQuote?: (customMessage: string) => void;
}

export const ItineraryCardView: React.FC<ItineraryCardViewProps> = ({
  data,
  onOpenStudio,
  onWhatsAppQuote
}) => {
  const [isFullExpanded, setIsFullExpanded] = useState(false);

  const handleWhatsAppClick = () => {
    const defaultMsg = `Hello MyTravelExpert! I am interested in the ${data.title} (${data.durationLabel}, Route: ${data.routeSummary}). Please share a customized quote and vehicle options.`;
    if (onWhatsAppQuote) {
      onWhatsAppQuote(defaultMsg);
    } else {
      const url = `https://wa.me/918001247778?text=${encodeURIComponent(defaultMsg)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleStudioClick = () => {
    if (onOpenStudio) {
      onOpenStudio();
    } else {
      window.location.href = `/planner?destination=${encodeURIComponent(data.routeSummary)}&days=${data.daysCount}`;
    }
  };

  return (
    <div className="my-3 rounded-2xl border border-[#0D7A6F]/25 bg-[#FBF9F4] shadow-md overflow-hidden text-[#0F2922] font-sans">
      {/* 1. Header with Badges, Title, Route & Toggle */}
      <ItineraryHeaderBadge
        title={data.title}
        durationLabel={data.durationLabel}
        routeSummary={data.routeSummary}
        nightsDistribution={data.nightsDistribution}
        isExpanded={isFullExpanded}
        onToggleExpand={() => setIsFullExpanded(!isFullExpanded)}
      />

      {/* 2. Responsive SVG Route & Elevation Map */}
      <div className="px-3">
        <ItinerarySchematicMap
          waypoints={data.waypoints}
          routeSummary={data.routeSummary}
          onOpenStudio={handleStudioClick}
        />
      </div>

      {/* 3. Clinical Altitude / Senior Safety Notice (If Present) */}
      {data.advisory && (
        <div className="mx-3 my-2 p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-900 text-[11.5px] leading-relaxed">
          <div className="flex items-center gap-1.5 font-bold mb-1 text-amber-950 font-mono-tech">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Senior High-Altitude Safety Advisory</span>
          </div>
          <p className="text-amber-900/90">{data.advisory}</p>
          {data.medicalNotice && (
            <p className="mt-1 text-[10.5px] italic text-amber-800/80 border-t border-amber-500/20 pt-1">
              {data.medicalNotice}
            </p>
          )}
        </div>
      )}

      {/* 4. Day-by-Day Cards List */}
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono-tech text-[#0F2922]/70 px-1 mb-1">
          <span className="font-bold uppercase tracking-wider text-[#0D7A6F]">
            Day-Wise Visual Itinerary
          </span>
          <span>{data.days.length} Days Planned</span>
        </div>

        {data.days.map((day) => (
          <ItineraryDayCard
            key={`day-card-${day.day}`}
            day={day}
            isExpandedMode={isFullExpanded}
          />
        ))}
      </div>

      {/* 5. Sticky/Anchored Action Toolbar */}
      <div className="p-3 bg-white border-t border-[#0F2922]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStudioClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D7A6F]/10 hover:bg-[#0D7A6F]/20 text-[#0D7A6F] text-xs font-semibold transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in Travel Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullExpanded(!isFullExpanded)}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-[#0F2922]/80 text-xs font-mono-tech transition cursor-pointer"
          >
            {isFullExpanded ? 'Collapse Photos' : 'Expand All Photos'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleWhatsAppClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0D7A6F] hover:bg-[#095950] text-white text-xs font-bold transition shadow-xs cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-emerald-200" />
          <span>Enquire on WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
