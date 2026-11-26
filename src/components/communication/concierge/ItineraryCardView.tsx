import React, { useState, useRef } from 'react';
import { StructuredItineraryData } from '../../../services/conciergeItineraryExtractor';
import { ItineraryHeaderBadge } from './ItineraryHeaderBadge';
import { ItinerarySchematicMap } from './ItinerarySchematicMap';
import { ItineraryDayCard } from './ItineraryDayCard';
import { JourneyStudioView } from './JourneyStudioView';
import {
  MessageSquare,
  ArrowUpRight,
  AlertTriangle,
  Compass,
  FileText,
  Layers,
  ArrowDown
} from 'lucide-react';
import { openQuickEnquiry } from '../../booking/QuickEnquiryModal';

interface ItineraryCardViewProps {
  data: StructuredItineraryData;
  isLatestRevision?: boolean;
  hasNewerRevision?: boolean;
  onOpenStudio?: () => void;
  onWhatsAppQuote?: (customMessage: string) => void;
  onRequestQuote?: (details?: {
    title: string;
    routeSummary: string;
    durationLabel: string;
    activeDay?: { day: number; title: string };
  }) => void;
  onJumpToLatest?: () => void;
}

export const ItineraryCardView: React.FC<ItineraryCardViewProps> = ({
  data,
  isLatestRevision,
  hasNewerRevision,
  onOpenStudio,
  onWhatsAppQuote,
  onRequestQuote,
  onJumpToLatest
}) => {
  const [isFullExpanded, setIsFullExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState<'narrative' | 'studio'>('narrative');
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1);
  const dayCardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const handleSelectDay = (dayNum: number, shouldScroll = false) => {
    setSelectedDayNumber(dayNum);
    if (shouldScroll && dayCardRefs.current[dayNum]) {
      dayCardRefs.current[dayNum]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleWhatsAppClick = () => {
    const defaultMsg = `Hello MyTravelExpert! I am interested in the ${data.title} (${data.durationLabel}, Corridor: ${data.routeSummary}). Please share a customized quote, verified vehicle options, and permit guidance.`;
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

  const handleFormalQuoteClick = () => {
    const currentDayItem = data.days.find((d) => d.day === selectedDayNumber);
    if (onRequestQuote) {
      onRequestQuote({
        title: data.title,
        routeSummary: data.routeSummary,
        durationLabel: data.durationLabel,
        activeDay: currentDayItem ? { day: currentDayItem.day, title: currentDayItem.title } : undefined
      });
    } else {
      openQuickEnquiry({
        type: 'custom',
        title: data.title,
        defaultDestination: data.routeSummary,
        defaultDuration: data.durationLabel,
        notes: `Itinerary: ${data.title} (${data.durationLabel}). Route: ${data.routeSummary}. Selected Focus: Day ${selectedDayNumber}. Nights distribution: ${data.nightsDistribution || 'Custom'}.`
      });
    }
  };

  return (
    <div className="my-4 rounded-[24px] border border-[#0B0F0E]/14 bg-[#F8F7F4] shadow-[0_20px_50px_-16px_rgba(7,10,9,0.2)] overflow-hidden text-[#0B0F0E] font-sans atelier-msg-in">
      {/* 1. Photographic Expedition Dossier Header */}
      <ItineraryHeaderBadge
        title={data.title}
        durationLabel={data.durationLabel}
        routeSummary={data.routeSummary}
        nightsDistribution={data.nightsDistribution}
        isExpanded={isFullExpanded}
        onToggleExpand={() => setIsFullExpanded(!isFullExpanded)}
        activeMode={activeMode}
        onToggleMode={() => setActiveMode(activeMode === 'studio' ? 'narrative' : 'studio')}
        isLatestRevision={isLatestRevision}
        hasNewerRevision={hasNewerRevision}
      />

      {/* Earlier Revision Banner */}
      {hasNewerRevision && onJumpToLatest && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-[#070A09] text-[#F8F7F4] border border-[#C89B54]/40 text-xs ml-mono flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#F8F7F4]/82">An updated expedition revision is ready below.</span>
          <button
            type="button"
            onClick={onJumpToLatest}
            className="ml-touch-press inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C89B54] text-[#070A09] font-bold hover:bg-[#E2B974] transition cursor-pointer"
          >
            <span>Jump to Latest</span>
            <ArrowDown className="w-3 h-3" />
          </button>
        </div>
      )}

      {activeMode === 'studio' ? (
        <div className="min-h-[540px] atelier-panel-in">
          <JourneyStudioView
            data={data}
            initialDay={selectedDayNumber}
            onSelectDay={(dayNum) => setSelectedDayNumber(dayNum)}
            onOpenStudio={handleStudioClick}
            onWhatsAppQuote={onWhatsAppQuote}
            onRequestQuote={onRequestQuote}
            onCloseDetail={() => setActiveMode('narrative')}
          />
        </div>
      ) : (
        <div className="atelier-panel-in">
          {/* 2. Cartographic Elevation & Route Map */}
          <div className="px-4 pt-4">
            <ItinerarySchematicMap
              waypoints={data.waypoints}
              routeSummary={data.routeSummary}
              activeDayNumber={selectedDayNumber}
              onSelectWaypoint={(dayIdx) => handleSelectDay(dayIdx + 1, true)}
              onOpenStudio={handleStudioClick}
            />
          </div>

          {/* 3. High-Altitude Acclimatization Advisory */}
          {data.advisory && (
            <div className="mx-4 mt-3.5 p-4 rounded-2xl border border-[#C89B54]/35 bg-[#FFFFFF] text-[#0B0F0E] text-xs leading-relaxed shadow-2xs">
              <div className="flex items-center gap-2 font-semibold mb-1.5 text-[#8E672B] ml-mono uppercase tracking-[0.14em] text-[10.5px]">
                <AlertTriangle className="w-4 h-4 text-[#C89B54] shrink-0" />
                <span>High-Altitude Acclimatization Advisory</span>
              </div>
              <p className="text-[#0B0F0E]/82 leading-relaxed">{data.advisory}</p>
              {data.medicalNotice && (
                <p className="mt-2 text-[11.5px] italic text-[#0B0F0E]/68 border-t border-[#0B0F0E]/10 pt-2">
                  {data.medicalNotice}
                </p>
              )}
            </div>
          )}

          {/* 4. Connected Chapter Timeline */}
          <div className="p-4 sm:p-5 space-y-3 relative">
            <div className="flex items-center justify-between gap-2 ml-mono text-[10.5px] uppercase tracking-[0.15em] text-[#8A6A38] px-1">
              <span className="font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#C89B54]" />
                Day-Wise Narrative · Chapter {String(selectedDayNumber).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setActiveMode('studio')}
                className="text-[#070A09] hover:text-[#8E672B] font-semibold inline-flex items-center gap-1 cursor-pointer transition min-h-[44px] px-2 py-1"
              >
                <Compass className="w-3.5 h-3.5 text-[#C89B54]" />
                <span>Studio View →</span>
              </button>
            </div>

            <div className="relative pl-6 sm:pl-7 border-l border-[#C89B54]/45 ml-3 sm:ml-3.5 space-y-3.5 my-2">
              {data.days.map((day, idx) => {
                const isDayActive = selectedDayNumber === day.day;
                return (
                  <div
                    key={`day-card-${day.day}-${idx}`}
                    ref={(el) => {
                      dayCardRefs.current[day.day] = el;
                    }}
                    className="relative"
                  >
                    <span
                      title={`Expedition Day ${day.day}${isDayActive ? ' (Active Focus)' : ''}`}
                      aria-hidden="true"
                      className={`absolute -left-[34px] sm:-left-[38px] top-3.5 w-5 h-5 rounded-full ml-mono text-[9.5px] font-bold flex items-center justify-center border transition-all pointer-events-none ${
                        isDayActive
                          ? 'bg-[#C89B54] text-[#070A09] border-[#070A09] shadow-md ring-2 ring-[#C89B54]/35 scale-110'
                          : 'bg-[#070A09] text-[#E2B974] border-[#C89B54]/70'
                      }`}
                    >
                      {day.day}
                    </span>
                    <ItineraryDayCard
                      day={day}
                      isExpandedMode={isFullExpanded}
                      dayIndex={idx}
                      totalDays={data.days.length}
                      isLast={idx === data.days.length - 1}
                      isActive={isDayActive}
                      onSelect={() => handleSelectDay(day.day, false)}
                      onInspectDetails={() => {
                        handleSelectDay(day.day, false);
                        setActiveMode('studio');
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Atelier Action & Enquiry Transition Bar */}
          <div className="px-4 py-3.5 bg-[#FFFFFF] border-t border-[#0B0F0E]/10 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveMode('studio')}
                className="ml-touch-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#C89B54] hover:bg-[#E2B974] text-[#070A09] ml-mono text-[11px] uppercase tracking-[0.12em] font-bold transition cursor-pointer shadow-xs"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Journey Studio</span>
              </button>

              <button
                type="button"
                onClick={handleStudioClick}
                className="ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F8F7F4] hover:bg-[#070A09] text-[#0B0F0E] hover:text-[#F8F7F4] border border-[#0B0F0E]/14 ml-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
              >
                <span>Travel Studio</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#C89B54]" />
              </button>

              <button
                type="button"
                onClick={handleFormalQuoteClick}
                className="ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F8F7F4] hover:bg-[#EEEDE8] text-[#0B0F0E] border border-[#0B0F0E]/14 ml-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#8E672B]" />
                <span>Proposal</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppClick}
              className="ml-touch-press inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-[#070A09] hover:bg-[#C89B54] text-[#F8F7F4] hover:text-[#070A09] ml-mono text-[11px] uppercase tracking-[0.12em] font-bold transition cursor-pointer shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#E2B974]" />
              <span>WhatsApp Desk</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
