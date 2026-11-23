import React, { useState } from 'react';
import { ItineraryDayItem } from '../../../services/conciergeItineraryExtractor';
import { Utensils, Bed, ShieldCheck, ChevronDown, ChevronUp, ZoomIn, CheckCircle2 } from 'lucide-react';

interface ItineraryDayCardProps {
  day: ItineraryDayItem;
  isExpandedMode: boolean;
}

export const ItineraryDayCard: React.FC<ItineraryDayCardProps> = ({ day, isExpandedMode }) => {
  const [isSelfExpanded, setIsSelfExpanded] = useState(false);
  const isExpanded = isExpandedMode || isSelfExpanded;

  return (
    <div className="rounded-[18px] border border-[#162620]/[.08] bg-white/90 shadow-xs overflow-hidden transition-all duration-300 hover:border-[#B88B4A]/40 hover:shadow-[0_12px_32px_rgba(22,38,32,.09)]">
      {/* ------------------------------------------------------------- */}
      {/* 1. EXPANDED VIEW: Prominent 16:9 Hero Photograph & Deep Info  */}
      {/* ------------------------------------------------------------- */}
      {isExpanded ? (
        <div className="space-y-3 p-3 sm:p-3.5">
          {/* Large Hero Destination Photograph */}
          <div className="relative rounded-lg overflow-hidden aspect-[16/10] bg-slate-900 group">
            <img
              src={day.photoUrl}
              alt={day.photoAlt}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Day Number Badge */}
              <div className="absolute top-2 left-2 bg-[#10231d]/90 backdrop-blur-xs text-[#FAF8F3] text-[11px] font-bold font-mono-tech px-2.5 py-0.5 rounded-full border border-white/20 shadow-sm">
              Day {day.day}
            </div>

            {/* Archive Label */}
            <div className="absolute top-2 right-2 bg-[#10231d]/80 backdrop-blur-xs text-[#f0dbb3] text-[9px] font-mono-tech px-2 py-0.5 rounded-full border border-[#B88B4A]/35 flex items-center gap-1">
              <CheckCircle2 className="w-2.5 h-2.5 text-[#d6b77d]" />
              <span>Authentic Archive</span>
            </div>

            {/* Photo Caption Overlay */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2.5 pt-6 text-white text-[11px] font-mono-tech flex items-center justify-between">
              <span className="truncate max-w-[80%] font-medium">{day.photoCaption}</span>
              {day.altitude && (
                <span className="text-amber-300 text-[10px] shrink-0 font-semibold">{day.altitude}</span>
              )}
            </div>
          </div>

          {/* Title & Pacing Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-serif-display font-medium text-[15px] sm:text-base text-[#162620] leading-snug">
                {day.title}
              </h4>
              <p className="text-xs text-[#162620]/70 mt-0.5 leading-relaxed">
                {day.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSelfExpanded(!isSelfExpanded)}
              className="text-[#9a7946] hover:text-[#162620] p-2 shrink-0 cursor-pointer"
              aria-label="Toggle day detail"
              aria-expanded={isExpanded}
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>

          {/* Daily Highlights List */}
          {day.highlights && day.highlights.length > 0 && (
            <ul className="space-y-1.5 pl-3 border-l-2 border-[#B88B4A]/50 text-[12.5px] text-[#162620]/85">
              {day.highlights.map((h, i) => (
                <li key={`h-${day.day}-${i}`} className="leading-snug">
                  • {h}
                </li>
              ))}
            </ul>
          )}

          {/* Meals & Stays Chips */}
          <div className="pt-2 border-t border-[#162620]/10 space-y-1.5 text-[11.5px]">
            {day.meals && (
              <div className="flex items-start gap-1.5 text-[#162620]/80 bg-[#FAF8F3] p-2 rounded-lg border border-[#162620]/10">
                <Utensils className="w-3.5 h-3.5 text-[#D96B27] shrink-0 mt-0.5" />
                <div className="space-y-0.5 leading-tight">
                  <span className="font-semibold text-[#162620]">Meal Recommendations:</span>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[#162620]/70">
                    {day.meals.breakfast && <span>🍳 {day.meals.breakfast}</span>}
                    {day.meals.lunch && <span>🍱 {day.meals.lunch}</span>}
                    {day.meals.dinner && <span>🍲 {day.meals.dinner}</span>}
                  </div>
                </div>
              </div>
            )}

            {day.stay && (
              <div className="flex items-center justify-between text-[#0F2922]/85 bg-emerald-50/60 p-2 rounded-lg border border-emerald-600/20">
                <div className="flex items-center gap-1.5">
                  <Bed className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="font-medium text-[#0F2922]">
                    Stay: <strong>{day.stay.name}</strong>
                  </span>
                </div>
                {day.stay.isPartner && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold uppercase font-mono-tech">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    Verified Partner
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------- */
        /* 2. COMPACT VIEW: 84x84 Thumbnail (Left) + Highlights (Right) */
        /* ------------------------------------------------------------- */
        <div className="p-2.5 sm:p-3 flex items-start gap-3">
          {/* 84x84 Left Thumbnail */}
          <button
            type="button"
            onClick={() => setIsSelfExpanded(true)}
            className="relative w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-[14px] overflow-hidden shrink-0 bg-slate-900 cursor-pointer group shadow-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
            aria-label={`Expand Day ${day.day}: ${day.title}`}
          >
            <img
              src={day.photoUrl}
              alt={day.photoAlt}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            {/* Day Number Badge */}
            <span className="absolute top-1 left-1 bg-[#0F2922]/90 backdrop-blur-xs text-[#FBF9F4] text-[9.5px] font-bold font-mono-tech px-1.5 py-0.2 rounded-full border border-white/20">
              D{day.day}
            </span>

            {/* Hover Zoom Icon */}
            <span className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <ZoomIn className="w-4 h-4 drop-shadow" />
            </span>
          </button>

          {/* Right Text Column */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1.5 mb-1">
              <button
                type="button"
                onClick={() => setIsSelfExpanded(true)}
                className="text-left font-serif-display font-bold text-[13.5px] sm:text-[14.5px] text-[#162620] leading-snug truncate cursor-pointer hover:text-[#9a7946] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
              >
                Day {day.day}: {day.title.replace(/^Day\s*\d+\s*[:–—–-]\s*/i, '')}
              </button>
              <button
                type="button"
                onClick={() => setIsSelfExpanded(true)}
                className="text-[#9a7946] hover:text-[#162620] p-2 shrink-0 cursor-pointer"
                title="Expand day details"
                aria-expanded={isExpanded}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Bullet Highlights (Concise 1-2 lines) */}
            <p className="text-[12px] text-[#0F2922]/75 line-clamp-2 leading-relaxed mb-1.5">
              {day.highlights && day.highlights.length > 0 ? day.highlights.join(' • ') : day.summary}
            </p>

            {/* Footer Stay / Meal Badges */}
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-[#0F2922]/70 font-mono-tech">
              {day.stay && (
                <span className="inline-flex items-center gap-1 truncate max-w-[190px]">
                  <Bed className="w-3 h-3 text-[#0D7A6F]" />
                  {day.stay.name}
                </span>
              )}
              {day.meals?.lunch && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[#D96B27]">
                  <Utensils className="w-3 h-3" />
                  Meals Planned
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
