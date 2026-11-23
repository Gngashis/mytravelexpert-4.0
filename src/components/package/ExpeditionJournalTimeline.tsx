import React, { useState } from 'react';
import {
  BedDouble,
  Clock,
  Compass,
  MapPin,
  Mountain,
  Sun,
  Utensils,
  ChevronDown,
  ChevronUp,
  Camera,
  Car,
  Sparkles
} from 'lucide-react';
import { PackageDay } from '../../data/businessData';
import { ElevationStop } from '../motion/ElevationRibbon';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface ExpeditionJournalTimelineProps {
  days: PackageDay[];
  elevationStops: ElevationStop[];
  destinationName: string;
}

export const ExpeditionJournalTimeline: React.FC<ExpeditionJournalTimelineProps> = ({
  days,
  elevationStops,
  destinationName
}) => {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [expandedDays, setExpandedDays] = useState<number[]>([0]); // First day expanded by default

  const toggleDayExpansion = (idx: number) => {
    triggerTactileFeedback('light');
    setExpandedDays((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSelectDay = (idx: number, dayNumber: number) => {
    triggerTactileFeedback('light');
    setActiveDayIdx(idx);
    if (!expandedDays.includes(idx)) {
      setExpandedDays((prev) => [...prev, idx]);
    }
    const el = document.getElementById(`day-stage-${dayNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div id="section-itinerary-journal" className="scroll-mt-24 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#162620]/14">
        <div>
          <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-2">
            02 · EXPEDITION JOURNAL &amp; DAILY STAGES
          </span>
          <h2 className="font-serif-display text-3xl sm:text-5xl text-[#162620] leading-tight">
            Day-by-Day Journey Schedule
          </h2>
          <p className="text-sm sm:text-base text-[#4E5A55] max-w-2xl mt-2 leading-relaxed font-light">
            Every day is structured with comfortable morning departures, scenic transit stops, authentic local meals, and restorative mountain sanctuary stays.
          </p>
        </div>

        {/* Day Quick Navigation Scrubber */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/14" role="tablist" aria-label="Expedition day stages">
          {days.map((d, dIdx) => {
            const isSelected = activeDayIdx === dIdx;
            return (
              <button
                key={`scrub-${d.day}-${dIdx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Jump to Day ${d.day}: ${d.title}`}
                onClick={() => handleSelectDay(dIdx, d.day)}
                className={`cc-tactile-press min-h-[36px] px-3 py-1.5 rounded-full font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
                  isSelected
                    ? 'bg-[#162620] text-[#F4F0E8] shadow-sm'
                    : 'text-[#162620] hover:text-[#C85A32] hover:bg-white'
                }`}
              >
                Day {String(d.day).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Stages List */}
      <div className="space-y-6">
        {days.map((day, idx) => {
          const isSelected = idx === activeDayIdx;
          const isExpanded = expandedDays.includes(idx);
          const stopElevation = elevationStops[idx]?.elevation || 'Ridge Level';
          const dayBody = day.description || day.details || '';

          return (
            <article
              id={`day-stage-${day.day}`}
              key={`stage-${day.day}-${idx}`}
              onClick={() => {
                if (activeDayIdx !== idx) {
                  setActiveDayIdx(idx);
                }
              }}
              className={`rounded-3xl border transition-all duration-300 overflow-hidden ${
                isSelected
                  ? 'bg-white border-[#B88B4A] shadow-xl ring-1 ring-[#B88B4A]/30'
                  : 'bg-[#FAF8F3] border-[#162620]/14 hover:bg-white hover:border-[#162620]/25'
              }`}
            >
              {/* Day Card Header Bar */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                aria-label={`Toggle schedule details for Day ${day.day}: ${day.title}`}
                onClick={() => toggleDayExpansion(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleDayExpansion(idx);
                  }
                }}
                className="p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none rounded-t-3xl"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-mono-tech font-bold transition-colors ${
                      isSelected
                        ? 'bg-[#C85A32] text-white shadow-md'
                        : 'bg-[#162620] text-[#F4F0E8]'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wider opacity-80 leading-none">Day</span>
                    <span className="text-base leading-none mt-0.5">{String(day.day).padStart(2, '0')}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A] font-semibold">
                        Stage {idx + 1} of {days.length}
                      </span>
                      <span className="text-[#162620]/30">·</span>
                      <span className="font-mono-tech text-[11px] text-[#4E5A55] flex items-center gap-1">
                        <Mountain className="w-3 h-3 text-[#B88B4A]" />
                        ~{stopElevation}
                      </span>
                    </div>
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620] leading-snug">
                      {day.title}
                    </h3>
                  </div>
                </div>

                {/* Right Metadata & Expand Toggle */}
                <div className="flex items-center gap-3">
                  {day.stay ? (
                    <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/12 text-xs font-mono-tech text-[#162620]">
                      <BedDouble className="w-3.5 h-3.5 text-[#B88B4A]" />
                      <span>Stay: {day.stay}</span>
                    </div>
                  ) : (
                    <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F3] border border-[#B88B4A]/30 text-xs font-mono-tech text-[#162620]">
                      <span>Onward Departure</span>
                    </div>
                  )}

                  <div
                    className="w-9 h-9 rounded-full bg-white border border-[#162620]/14 flex items-center justify-center text-[#162620] group-hover:border-[#B88B4A] transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Day Card Expanded Body */}
              {isExpanded && (
                <div className="px-6 pb-7 sm:px-7 sm:pb-8 pt-2 border-t border-[#162620]/10 space-y-6 animate-in fade-in duration-200">
                  {/* Narrative Schedule */}
                  <p className="text-base sm:text-lg text-[#4E5A55] leading-relaxed font-light">
                    {dayBody}
                  </p>

                  {/* Highlights Bulleted Grid */}
                  {day.bullets && day.bullets.length > 0 && (
                    <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#162620]/10">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-bold block mb-3">
                        Featured Sightseeing &amp; Experience Points
                      </span>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {day.bullets.map((b, bi) => (
                          <li key={bi} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#162620]/90">
                            <Sparkles className="w-3.5 h-3.5 text-[#C85A32] shrink-0 mt-1" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 3-Column Daily Pacing Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {/* Morning Transit / Sightseeing */}
                    <div className="p-4 rounded-xl bg-white border border-[#162620]/10 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#C85A32] font-bold">
                        <Sun className="w-3.5 h-3.5" />
                        <span>Morning Departure</span>
                      </div>
                      <p className="text-xs text-[#4E5A55] leading-relaxed">
                        Dedicated mountain vehicle pickup with driver briefing and route timing coordination.
                      </p>
                    </div>

                    {/* Meal Plan Inclusion */}
                    <div className="p-4 rounded-xl bg-white border border-[#162620]/10 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#B88B4A] font-bold">
                        <Utensils className="w-3.5 h-3.5" />
                        <span>Meal Coverage</span>
                      </div>
                      <p className="text-xs text-[#162620] font-medium leading-relaxed">
                        {day.meals ? `${day.meals} included at hotel / homestay.` : 'Meals as indicated per daily schedule.'}
                      </p>
                    </div>

                    {/* Overnight Sanctuary */}
                    <div className="p-4 rounded-xl bg-white border border-[#162620]/10 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#162620] font-bold">
                        <BedDouble className="w-3.5 h-3.5 text-[#B88B4A]" />
                        <span>Overnight Stay</span>
                      </div>
                      <p className="text-xs text-[#162620] font-semibold leading-relaxed">
                        {day.stay ? `Room Allocation: ${day.stay}` : 'Airport / Railway Transit'}
                      </p>
                    </div>
                  </div>

                  {/* Transit Stops Footer */}
                  {day.stops_text && (
                    <div className="flex items-center gap-2 pt-3 border-t border-[#162620]/10 text-xs font-mono-tech text-[#4E5A55]">
                      <MapPin className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                      <span>
                        <strong className="text-[#162620]">Route Corridors:</strong> {day.stops_text}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
