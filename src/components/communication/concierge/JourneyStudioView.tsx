import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StructuredItineraryData,
  ItineraryDayItem
} from '../../../services/conciergeItineraryExtractor';
import { ItinerarySchematicMap } from './ItinerarySchematicMap';
import {
  Compass,
  MapPin,
  Mountain,
  ShieldCheck,
  Bed,
  Utensils,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Layers,
  MessageSquare,
  FileText,
  ArrowUpRight
} from 'lucide-react';
import { openQuickEnquiry } from '../../booking/QuickEnquiryModal';

interface JourneyStudioViewProps {
  data: StructuredItineraryData;
  initialDay?: number;
  onSelectDay?: (dayNumber: number) => void;
  onOpenStudio?: () => void;
  onWhatsAppQuote?: (customMessage: string) => void;
  onRequestQuote?: (details?: {
    title: string;
    routeSummary: string;
    durationLabel: string;
    activeDay?: { day: number; title: string };
  }) => void;
  onCloseDetail?: () => void;
  isDualPaneCompanion?: boolean;
}

export const JourneyStudioView: React.FC<JourneyStudioViewProps> = ({
  data,
  initialDay = 1,
  onSelectDay,
  onOpenStudio,
  onWhatsAppQuote,
  onRequestQuote,
  onCloseDetail
}) => {
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(initialDay);
  const [viewMode, setViewMode] = useState<'dayDetail' | 'allDays'>('dayDetail');
  const touchStartXRef = useRef<number | null>(null);

  const totalDays = data.days.length;
  const currentDayIndex = Math.max(0, Math.min(selectedDayNumber - 1, totalDays - 1));
  const activeDay: ItineraryDayItem = data.days[currentDayIndex] || data.days[0];

  const handleSelectDay = useCallback(
    (dayNum: number) => {
      setSelectedDayNumber(dayNum);
      if (onSelectDay) onSelectDay(dayNum);
    },
    [onSelectDay]
  );

  useEffect(() => {
    if (initialDay >= 1 && initialDay <= totalDays) {
      setSelectedDayNumber(initialDay);
    }
  }, [initialDay, totalDays]);

  const goToPreviousDay = useCallback(() => {
    const prev = selectedDayNumber > 1 ? selectedDayNumber - 1 : totalDays;
    handleSelectDay(prev);
  }, [selectedDayNumber, totalDays, handleSelectDay]);

  const goToNextDay = useCallback(() => {
    const next = selectedDayNumber < totalDays ? selectedDayNumber + 1 : 1;
    handleSelectDay(next);
  }, [selectedDayNumber, totalDays, handleSelectDay]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        goToPreviousDay();
      } else if (e.key === 'ArrowRight') {
        goToNextDay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPreviousDay, goToNextDay]);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) goToNextDay();
      else goToPreviousDay();
    }
    touchStartXRef.current = null;
  };

  const handleWhatsAppClick = () => {
    const defaultMsg = `Hello MyTravelExpert! I am exploring Day ${activeDay.day} (${activeDay.title}) of the ${data.title} (${data.durationLabel}). Could you share vehicle and hotel options for this route?`;
    if (onWhatsAppQuote) {
      onWhatsAppQuote(defaultMsg);
    } else {
      const url = `https://wa.me/918001247778?text=${encodeURIComponent(defaultMsg)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleFormalQuote = () => {
    if (onRequestQuote) {
      onRequestQuote({
        title: data.title,
        routeSummary: data.routeSummary,
        durationLabel: data.durationLabel,
        activeDay: { day: activeDay.day, title: activeDay.title }
      });
    } else {
      openQuickEnquiry({
        type: 'custom',
        title: data.title,
        defaultDestination: data.routeSummary,
        defaultDuration: data.durationLabel,
        notes: `Selected focus: Day ${activeDay.day} (${activeDay.title}). Full circuit: ${data.title}.`
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F7F4] text-[#0B0F0E] font-sans overflow-hidden">
      {/* 1. ARCHITECTURAL OBSIDIAN STUDIO HEADER */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#070A09] text-[#F8F7F4] border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white/6 border border-[#C89B54]/55 flex items-center justify-center text-[#E2B974] shrink-0">
              <Compass className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="ml-mono text-[9.5px] uppercase tracking-[0.2em] text-[#E2B974] block leading-tight">
                Private Journey Studio
              </span>
              <h3 className="ml-serif text-lg sm:text-xl text-[#F8F7F4] truncate leading-snug">
                {data.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onCloseDetail && (
              <button
                type="button"
                onClick={onCloseDetail}
                className="ml-touch-press inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-full bg-white/8 hover:bg-white/15 text-[#F8F7F4] ml-mono text-[10.5px] uppercase tracking-[0.12em] transition cursor-pointer"
                title="Return to full conversation"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#E2B974]" />
                <span className="hidden sm:inline">Chat</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'dayDetail' ? 'allDays' : 'dayDetail'))}
              className="ml-touch-press inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-full bg-[#C89B54]/18 hover:bg-[#C89B54] border border-[#C89B54]/45 text-[#E2B974] hover:text-[#070A09] ml-mono text-[10.5px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
              aria-label={viewMode === 'dayDetail' ? 'Show all days timeline' : 'Focus day detail'}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{viewMode === 'dayDetail' ? 'All Chapters' : 'Day Focus'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-2.5 pt-2.5 border-t border-white/10 ml-mono text-[10.5px] text-[#F8F7F4]/72">
          <span className="inline-flex items-center gap-1 text-[#E2B974]">
            <MapPin className="w-3 h-3" />
            {data.routeSummary}
          </span>
          <span className="text-white/30">·</span>
          <span>{data.durationLabel}</span>
          {data.nightsDistribution && (
            <>
              <span className="text-white/30">·</span>
              <span className="text-[#8FA8A1]">{data.nightsDistribution}</span>
            </>
          )}
        </div>
      </div>

      {/* 2. INTERACTIVE CHAPTER SCRUBBER RIBBON */}
      <div className="px-4 py-2.5 bg-[#0B100E] border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="ml-mono text-[10px] uppercase tracking-[0.18em] text-[#E2B974]/90">
            Chapter {String(activeDay.day).padStart(2, '0')} of {String(totalDays).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goToPreviousDay}
              aria-label="Navigate to previous expedition day"
              className="w-8 h-8 rounded-full text-[#F8F7F4]/75 hover:text-[#F8F7F4] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToNextDay}
              aria-label="Navigate to next expedition day"
              className="w-8 h-8 rounded-full text-[#F8F7F4]/75 hover:text-[#F8F7F4] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          {data.days.map((d) => {
            const isSelected = d.day === selectedDayNumber;
            return (
              <button
                key={`studio-day-pill-${d.day}`}
                type="button"
                onClick={() => {
                  handleSelectDay(d.day);
                  if (viewMode !== 'dayDetail') setViewMode('dayDetail');
                }}
                aria-pressed={isSelected}
                aria-label={`Select Day ${d.day}: ${d.title}`}
                className={`ml-touch-press flex items-center gap-2 px-3 py-1.5 min-h-[44px] rounded-full ml-mono text-[11px] transition-all cursor-pointer shrink-0 border ${
                  isSelected
                    ? 'bg-[#C89B54] text-[#070A09] font-bold border-[#E2B974] shadow-sm'
                    : 'bg-white/5 text-[#F8F7F4]/72 hover:text-[#F8F7F4] hover:bg-white/10 border-white/12'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isSelected ? 'bg-[#070A09] text-[#E2B974]' : 'bg-white/10 text-[#E2B974]'
                  }`}
                >
                  {d.day}
                </span>
                <span className="truncate max-w-[118px]">
                  {d.destinationName || d.title.replace(/^Day\s*\d+\s*[:–—-]\s*/i, '').split(',')[0] || `Day ${d.day}`}
                </span>
                {d.altitude && (
                  <span
                    className={`text-[9.5px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? 'bg-[#070A09]/15 text-[#070A09]' : 'bg-white/8 text-[#E2B974]'
                    }`}
                  >
                    {d.altitude}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. SCROLLABLE STUDIO STAGE */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {/* Synchronized Cartographic Route & Elevation Map */}
        <ItinerarySchematicMap
          waypoints={data.waypoints}
          routeSummary={data.routeSummary}
          activeDayNumber={selectedDayNumber}
          onSelectWaypoint={(dayIdx) => {
            handleSelectDay(dayIdx + 1);
            setViewMode('dayDetail');
          }}
          onOpenStudio={onOpenStudio}
        />

        {viewMode === 'dayDetail' ? (
          <div key={`day-detail-${activeDay.day}`} className="space-y-4 atelier-panel-in">
            {/* Full-Bleed Photographic Chapter Plate (Swipeable on Mobile) */}
            <div
              onTouchStart={handleHeroTouchStart}
              onTouchEnd={handleHeroTouchEnd}
              className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-[#070A09] shadow-lg border border-[#0B0F0E]/14 group"
            >
              <img
                src={activeDay.photoUrl}
                alt={activeDay.photoAlt}
                className="w-full h-full object-cover atelier-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070A09]/92 via-[#070A09]/25 to-[#070A09]/20 pointer-events-none" />

              <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#070A09]/80 backdrop-blur-md border border-white/15 ml-mono text-[10px] uppercase tracking-[0.16em] text-[#E2B974] font-bold">
                  Chapter {String(activeDay.day).padStart(2, '0')} · {activeDay.destinationName || 'Himalayan Ridge'}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#070A09]/75 backdrop-blur-md border border-white/15 ml-mono text-[9.5px] text-[#F8F7F4]/85 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#E2B974]" />
                  <span>Archive Plate</span>
                </span>
              </div>

              <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3 text-[#F8F7F4]">
                <div className="min-w-0">
                  <span className="ml-mono text-[10px] uppercase tracking-[0.14em] text-[#F8F7F4]/68 block truncate">
                    {activeDay.photoCaption}
                  </span>
                  <h4 className="ml-serif text-2xl sm:text-[26px] text-[#F8F7F4] leading-tight mt-0.5">
                    {activeDay.title.replace(/^Day\s*\d+\s*[:–—-]\s*/i, '')}
                  </h4>
                </div>
                {activeDay.altitude && (
                  <span className="shrink-0 px-3 py-1 rounded-full bg-[#C89B54] text-[#070A09] ml-mono text-[10.5px] font-bold inline-flex items-center gap-1 shadow-sm">
                    <Mountain className="w-3.5 h-3.5" />
                    {activeDay.altitude}
                  </span>
                )}
              </div>
            </div>

            {/* Editorial Narrative Dossier */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#0B0F0E]/10 shadow-2xs space-y-3">
              <p className="text-sm sm:text-[15px] text-[#0B0F0E]/85 leading-[1.72] font-light">
                {activeDay.summary}
              </p>

              {activeDay.highlights && activeDay.highlights.length > 0 && (
                <div className="pt-3 border-t border-[#0B0F0E]/10 space-y-2">
                  <div className="ml-mono text-[10px] uppercase tracking-[0.18em] text-[#8A6A38] font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C89B54]" />
                    <span>Curated Mountain Highlights</span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-[13.5px] text-[#0B0F0E]/88">
                    {activeDay.highlights.map((h, i) => (
                      <li key={`highlight-${activeDay.day}-${i}`} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C89B54] shrink-0 mt-2" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Sanctuary & Dining Spread */}
            {(activeDay.stay || activeDay.meals) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeDay.stay && (
                  <div className="p-4 rounded-2xl bg-[#070A09] text-[#F8F7F4] border border-[#C89B54]/28 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ml-mono text-[9.5px] uppercase tracking-[0.18em] text-[#E2B974] inline-flex items-center gap-1.5">
                        <Bed className="w-3.5 h-3.5" />
                        Overnight Sanctuary
                      </span>
                      {activeDay.stay.isPartner && (
                        <span className="inline-flex items-center gap-1 ml-mono text-[9.5px] text-emerald-300">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="ml-serif text-lg text-[#F8F7F4] leading-snug">
                      {activeDay.stay.name}
                    </div>
                    {activeDay.stay.location && (
                      <div className="ml-mono text-[10.5px] text-[#F8F7F4]/65 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#C89B54]" />
                        <span>{activeDay.stay.location}</span>
                      </div>
                    )}
                  </div>
                )}

                {activeDay.meals && (
                  <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#0B0F0E]/10 space-y-1.5">
                    <span className="ml-mono text-[9.5px] uppercase tracking-[0.18em] text-[#8A6A38] font-semibold inline-flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-[#C89B54]" />
                      Dining Pacing
                    </span>
                    <div className="space-y-1 text-xs text-[#0B0F0E]/82 leading-relaxed">
                      {activeDay.meals.breakfast && (
                        <div>
                          <strong className="text-[#070A09]">Breakfast:</strong> {activeDay.meals.breakfast}
                        </div>
                      )}
                      {activeDay.meals.lunch && (
                        <div>
                          <strong className="text-[#070A09]">Lunch:</strong> {activeDay.meals.lunch}
                        </div>
                      )}
                      {activeDay.meals.dinner && (
                        <div>
                          <strong className="text-[#070A09]">Dinner:</strong> {activeDay.meals.dinner}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Chapter Stepper */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={goToPreviousDay}
                className="ml-touch-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#FFFFFF] hover:bg-[#070A09] text-[#0B0F0E] hover:text-[#F8F7F4] border border-[#0B0F0E]/12 ml-mono text-[11px] uppercase tracking-[0.12em] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#C89B54]" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('allDays')}
                className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#8A6A38] hover:text-[#070A09] font-semibold cursor-pointer min-h-[44px] px-3 inline-flex items-center"
              >
                All {totalDays} Chapters
              </button>

              <button
                type="button"
                onClick={goToNextDay}
                className="ml-touch-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#FFFFFF] hover:bg-[#070A09] text-[#0B0F0E] hover:text-[#F8F7F4] border border-[#0B0F0E]/12 ml-mono text-[11px] uppercase tracking-[0.12em] transition cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 text-[#C89B54]" />
              </button>
            </div>
          </div>
        ) : (
          /* ALL-CHAPTERS PHOTOGRAPHIC OVERVIEW */
          <div className="space-y-3.5 atelier-panel-in">
            <div className="flex items-center justify-between ml-mono text-[10.5px] uppercase tracking-[0.16em] text-[#8A6A38] px-1">
              <span className="font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#C89B54]" />
                Complete Expedition Sequence
              </span>
              <span>{totalDays} Days</span>
            </div>

            <div className="relative pl-6 border-l border-[#C89B54]/45 ml-3 space-y-3">
              {data.days.map((day, idx) => {
                const isSelected = day.day === selectedDayNumber;
                return (
                  <button
                    key={`all-days-${day.day}-${idx}`}
                    type="button"
                    onClick={() => {
                      handleSelectDay(day.day);
                      setViewMode('dayDetail');
                    }}
                    className={`w-full text-left relative p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#C89B54] shadow-md ring-1 ring-[#C89B54]/30'
                        : 'bg-[#FFFFFF]/85 border-[#0B0F0E]/10 hover:border-[#C89B54]/60'
                    }`}
                  >
                    <span
                      className={`absolute -left-[34px] w-5 h-5 rounded-full ml-mono text-[9.5px] font-bold flex items-center justify-center border ${
                        isSelected
                          ? 'bg-[#C89B54] text-[#070A09] border-[#070A09]'
                          : 'bg-[#070A09] text-[#E2B974] border-[#C89B54]/70'
                      }`}
                    >
                      {day.day}
                    </span>

                    <img
                      src={day.photoUrl}
                      alt={day.photoAlt}
                      loading="lazy"
                      className="w-16 h-14 rounded-xl object-cover shrink-0 bg-[#070A09]"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="ml-mono text-[10px] uppercase tracking-[0.14em] text-[#8A6A38] font-semibold truncate">
                          Chapter {String(day.day).padStart(2, '0')} · {day.destinationName || 'Himalayan Ridge'}
                        </span>
                        {day.altitude && (
                          <span className="ml-mono text-[9.5px] px-2 py-0.5 rounded-full bg-[#F8F7F4] border border-[#0B0F0E]/10 text-[#8A6A38] shrink-0">
                            {day.altitude}
                          </span>
                        )}
                      </div>
                      <div className="ml-serif text-lg text-[#070A09] truncate leading-snug">
                        {day.title.replace(/^Day\s*\d+\s*[:–—-]\s*/i, '')}
                      </div>
                      <p className="text-xs text-[#0B0F0E]/72 line-clamp-1 font-light mt-0.5">
                        {day.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. ANCHORED STUDIO ENQUIRY FOOTER */}
      <div className="px-4 py-3 bg-[#FFFFFF] border-t border-[#0B0F0E]/10 shrink-0 flex flex-wrap items-center justify-between gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-wrap items-center gap-2">
          {onOpenStudio && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F8F7F4] hover:bg-[#070A09] text-[#0B0F0E] hover:text-[#F8F7F4] border border-[#0B0F0E]/14 ml-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
            >
              <span>Travel Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C89B54]" />
            </button>
          )}

          <button
            type="button"
            onClick={handleFormalQuote}
            className="ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F8F7F4] hover:bg-[#EEEDE8] text-[#0B0F0E] border border-[#0B0F0E]/14 ml-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#8E672B]" />
            <span>Proposal</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleWhatsAppClick}
          className="ml-touch-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#070A09] hover:bg-[#C89B54] text-[#F8F7F4] hover:text-[#070A09] ml-mono text-[11px] uppercase tracking-[0.12em] font-bold transition cursor-pointer shadow-xs"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#E2B974]" />
          <span>WhatsApp Desk</span>
        </button>
      </div>
    </div>
  );
};
