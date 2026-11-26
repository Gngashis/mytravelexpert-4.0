import React, { useState } from 'react';
import { ItineraryDayItem } from '../../../services/conciergeItineraryExtractor';
import {
  Utensils,
  Bed,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  CheckCircle2,
  Mountain,
  MapPin
} from 'lucide-react';

interface ItineraryDayCardProps {
  day: ItineraryDayItem;
  isExpandedMode: boolean;
  dayIndex?: number;
  totalDays?: number;
  isLast?: boolean;
  isActive?: boolean;
  onSelect?: () => void;
  onInspectDetails?: (day: ItineraryDayItem) => void;
}

export const ItineraryDayCard: React.FC<ItineraryDayCardProps> = ({
  day,
  isExpandedMode,
  isActive = false,
  onSelect,
  onInspectDetails
}) => {
  const [isSelfExpanded, setIsSelfExpanded] = useState(false);
  const isExpanded = isExpandedMode || isSelfExpanded;

  const openDetails = () => {
    setIsSelfExpanded(true);
    if (onSelect) onSelect();
    if (onInspectDetails) onInspectDetails(day);
  };
  const toggleDetails = () => {
    setIsSelfExpanded((prev) => !prev);
    if (onSelect) onSelect();
  };

  const handleThumbnailKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetails();
    }
  };

  return (
    <div
      onClick={() => {
        if (onSelect) onSelect();
      }}
      className={`rounded-2xl border transition-all duration-300 font-sans overflow-hidden ${
        isActive
          ? 'border-[#C89B54] bg-[#FFFFFF] shadow-md ring-1 ring-[#C89B54]/30'
          : 'border-[#0B0F0E]/12 bg-[#FFFFFF] shadow-2xs hover:border-[#C89B54]/60 hover:shadow-sm'
      }`}
    >
      {isExpanded ? (
        /* MAGAZINE-SPREAD EXPANDED CHAPTER */
        <div className="space-y-4 pb-4">
          <div className="relative aspect-[16/9] bg-[#070A09] overflow-hidden group">
            <img
              src={day.photoUrl}
              alt={day.photoAlt}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-104"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070A09]/92 via-[#070A09]/25 to-transparent pointer-events-none" />

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#070A09]/80 backdrop-blur-md border border-white/15 ml-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E2B974] font-bold">
                Chapter {String(day.day).padStart(2, '0')}
              </span>
              {day.altitude && (
                <span className="px-2.5 py-1 rounded-full bg-[#C89B54] text-[#070A09] ml-mono text-[10px] font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1">
                  <Mountain className="w-3 h-3" />
                  {day.altitude}
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-[#F8F7F4]">
              <div className="min-w-0">
                <span className="ml-mono text-[10px] uppercase tracking-[0.14em] text-[#F8F7F4]/70 block truncate">
                  {day.photoCaption}
                </span>
                <h4 className="ml-serif text-xl sm:text-2xl leading-snug text-[#F8F7F4] mt-0.5">
                  {day.title.replace(/^Day\s*\d+\s*[:–—–-]\s*/i, '')}
                </h4>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleDetails();
                }}
                className="w-10 h-10 rounded-full bg-[#070A09]/70 backdrop-blur-md border border-white/15 text-[#E2B974] hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Collapse day detail"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-4 sm:px-5 space-y-4">
            <p className="text-sm text-[#0B0F0E]/80 leading-relaxed font-light">
              {day.summary}
            </p>

            {day.highlights && day.highlights.length > 0 && (
              <ul className="space-y-1.5 text-xs sm:text-[13.5px] text-[#0B0F0E]/88 pt-2 border-t border-[#0B0F0E]/10">
                {day.highlights.map((h, i) => (
                  <li key={`h-${day.day}-${i}`} className="flex items-start gap-2.5 leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8E672B] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {day.stay && (
                <div className="p-3.5 rounded-xl bg-[#070A09] text-[#F8F7F4] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#E2B974] inline-flex items-center gap-1.5">
                      <Bed className="w-3 h-3" />
                      Overnight Sanctuary
                    </span>
                    {day.stay.isPartner && (
                      <span className="inline-flex items-center gap-1 ml-mono text-[9.5px] text-emerald-300">
                        <ShieldCheck className="w-3 h-3" />
                        Partner
                      </span>
                    )}
                  </div>
                  <div className="ml-serif text-base text-[#F8F7F4]">{day.stay.name}</div>
                  {day.stay.location && (
                    <div className="ml-mono text-[10.5px] text-[#F8F7F4]/65 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#C89B54]" />
                      <span>{day.stay.location}</span>
                    </div>
                  )}
                </div>
              )}

              {day.meals && (day.meals.breakfast || day.meals.lunch || day.meals.dinner) && (
                <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#0B0F0E]/10 space-y-1">
                  <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8A6A38] inline-flex items-center gap-1.5 font-semibold">
                    <Utensils className="w-3 h-3" />
                    Dining Pacing
                  </span>
                  <div className="text-xs text-[#0B0F0E]/80 space-y-0.5 leading-snug">
                    {day.meals.breakfast && <div>Breakfast: {day.meals.breakfast}</div>}
                    {day.meals.lunch && <div>Lunch: {day.meals.lunch}</div>}
                    {day.meals.dinner && <div>Dinner: {day.meals.dinner}</div>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* COMPACT EDITORIAL CHAPTER PLATE */
        <div className="p-3 sm:p-3.5 flex items-start gap-3.5">
          <div
            onClick={openDetails}
            onKeyDown={handleThumbnailKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Expand Day ${day.day}: ${day.title}`}
            className="relative w-[96px] h-[84px] sm:w-[112px] sm:h-[92px] rounded-xl overflow-hidden shrink-0 bg-[#070A09] cursor-pointer group"
          >
            <img
              src={day.photoUrl}
              alt={day.photoAlt}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute top-1.5 left-1.5 bg-[#070A09]/85 backdrop-blur-md text-[#E2B974] text-[10px] font-bold ml-mono px-2 py-0.5 rounded-full border border-white/15">
              D{day.day}
            </div>
            <div className="absolute inset-0 bg-[#070A09]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <ZoomIn className="w-4 h-4" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="ml-mono text-[10px] uppercase tracking-[0.14em] text-[#8A6A38] font-semibold block">
                  Day {String(day.day).padStart(2, '0')}
                </span>
                <h4
                  onClick={openDetails}
                  onKeyDown={handleThumbnailKeyDown}
                  role="button"
                  tabIndex={0}
                  aria-label={`Expand Day ${day.day}: ${day.title}`}
                  className="ml-serif text-lg sm:text-xl text-[#0B0F0E] leading-snug truncate cursor-pointer hover:text-[#8E672B] transition"
                >
                  {day.title.replace(/^Day\s*\d+\s*[:–—–-]\s*/i, '')}
                </h4>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openDetails();
                }}
                className="text-[#8E672B] hover:text-[#0B0F0E] min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 cursor-pointer rounded-full hover:bg-[#0B0F0E]/5 transition"
                aria-label="Expand day details"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#0B0F0E]/72 line-clamp-2 leading-relaxed mt-0.5 mb-2 font-light">
              {day.highlights && day.highlights.length > 0 ? day.highlights.join(' · ') : day.summary}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#0B0F0E]/75 ml-mono">
              {day.stay && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8F7F4] border border-[#0B0F0E]/10 truncate max-w-[190px]">
                  <Bed className="w-3 h-3 text-[#8E672B]" />
                  <span className="truncate">{day.stay.name}</span>
                </span>
              )}
              {day.altitude && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8F7F4] border border-[#0B0F0E]/10 text-[#8A6A38]">
                  <Mountain className="w-3 h-3" />
                  {day.altitude}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
