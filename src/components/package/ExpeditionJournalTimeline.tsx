import React, { useState, useMemo } from 'react';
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
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { PackageDay } from '../../data/businessData';
import { ElevationStop } from '../motion/ElevationRibbon';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface ExpeditionJournalTimelineProps {
  days: PackageDay[];
  elevationStops: ElevationStop[];
  destinationName: string;
}

const getStageLandscapePhoto = (title: string, destinationName: string): { url: string; caption: string } => {
  const t = title.toLowerCase();
  const d = destinationName.toLowerCase();

  if (t.includes('tiger hill')) {
    return { url: '/images/himalayas/kanchenjunga_sunrise.jpg', caption: 'Tiger Hill (2,590 m) — Dawn illumination over Kanchenjunga' };
  }
  if (t.includes('darjeeling') || d.includes('darjeeling')) {
    return { url: '/images/himalayas/darjeeling_tea_garden_view.jpg', caption: 'Darjeeling Highlands (2,042 m) — Tea slopes & cedar ridges' };
  }
  if (t.includes('gurudongmar') || t.includes('lachen')) {
    return { url: '/images/himalayas/lachen.jpg', caption: 'Lachen & Gurudongmar Sanctuary — Trans-Himalayan glacial corridor' };
  }
  if (t.includes('yumthang') || t.includes('zero point') || t.includes('lachung')) {
    return { url: '/images/himalayas/lachung.jpg', caption: 'Lachung Valley (2,700 m) — Conifer river gorge & alpine meadow base' };
  }
  if (t.includes('tsomgo') || t.includes('nathula') || t.includes('gangtok') || d.includes('gangtok') || d.includes('sikkim')) {
    return { url: '/images/himalayas/gangtok.jpg', caption: 'Gangtok & East Sikkim (1,650 m) — Monastic sanctuaries & ridge lookouts' };
  }
  if (t.includes('pelling') || t.includes('kanchenjunga')) {
    return { url: '/images/himalayas/pelling.jpg', caption: 'Pelling Ridge (2,150 m) — Direct panoramic balcony facing Kanchenjunga' };
  }
  if (t.includes('zuluk') || t.includes('silk route')) {
    return { url: '/images/himalayas/zuluk.jpg', caption: 'Zuluk & Silk Route (2,865 m) — 32 hairpin loops ascending eastern ridges' };
  }
  if (t.includes('punakha')) {
    return { url: '/images/himalayas/punakha.jpg', caption: 'Punakha Dzong (1,250 m) — Monastic palace at sacred river confluence' };
  }
  if (t.includes('bhutan') || t.includes('paro') || t.includes('thimphu') || d.includes('bhutan')) {
    return { url: '/images/himalayas/bhutan.jpg', caption: 'Paro Taktsang & Kingdom of Bhutan — Cliffside monastic sanctuaries' };
  }
  if (t.includes('dooars') || t.includes('jaldapara') || t.includes('gorumara') || d.includes('dooars')) {
    return { url: '/images/wildlife/asian_elephant_dooars_jaldapara.jpg', caption: 'Dooars Terai Wildlife Belt (120 m) — Sub-Himalayan biological corridor' };
  }

  return { url: '/images/himalayas/sikkim.jpg', caption: `${destinationName} Expedition Corridor — Alpine ridges & transit valleys` };
};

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

  const handleExpandAll = () => {
    triggerTactileFeedback('light');
    setExpandedDays(days.map((_, i) => i));
  };

  const handleCollapseAll = () => {
    triggerTactileFeedback('light');
    setExpandedDays([]);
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

  // Calculate altitude deltas between consecutive stages
  const stageAltitudeDeltas = useMemo(() => {
    return days.map((_, idx) => {
      const currentMeters = elevationStops[idx]?.meters || 0;
      if (idx === 0) {
        return { delta: 0, text: 'Base Stage' };
      }
      const prevMeters = elevationStops[idx - 1]?.meters || 0;
      const diff = currentMeters - prevMeters;
      if (Math.abs(diff) < 50) {
        return { delta: diff, text: 'Level Ridge' };
      }
      if (diff > 0) {
        return { delta: diff, text: `Ascent: +${diff.toLocaleString()} m` };
      }
      return { delta: diff, text: `Descent: ${diff.toLocaleString()} m` };
    });
  }, [days, elevationStops]);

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

        {/* Global Expand/Collapse & Scrubber Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono-tech">
            <button
              type="button"
              onClick={handleExpandAll}
              className="cc-tactile-press px-3 py-1.5 rounded-lg bg-white border border-[#162620]/14 hover:border-[#B88B4A] text-[#162620] transition-colors cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              className="cc-tactile-press px-3 py-1.5 rounded-lg bg-white border border-[#162620]/14 hover:border-[#B88B4A] text-[#4E5A55] transition-colors cursor-pointer"
            >
              Collapse
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#FAF8F3] border border-[#162620]/14"
            role="tablist"
            aria-label="Expedition day stages"
          >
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
                  className={`cc-tactile-press min-h-[34px] px-3 py-1 rounded-full font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
                    isSelected
                      ? 'bg-[#162620] text-[#F4F0E8] shadow-sm'
                      : 'text-[#162620] hover:text-[#C85A32] hover:bg-white'
                  }`}
                >
                  D{d.day}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Daily Stages List */}
      <div className="space-y-6">
        {days.map((day, idx) => {
          const isSelected = idx === activeDayIdx;
          const isExpanded = expandedDays.includes(idx);
          const stopElevation = elevationStops[idx]?.elevation || 'Ridge Level';
          const altitudeDelta = stageAltitudeDeltas[idx];
          const dayBody = day.description || day.details || '';
          const stageLandscape = getStageLandscapePhoto(day.title, destinationName);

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
                  ? 'bg-white border-[#B88B4A] shadow-xl ring-2 ring-[#B88B4A]/40'
                  : 'bg-[#FAF8F3] border-[#162620]/14 hover:bg-white hover:border-[#162620]/25 shadow-xs'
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
                className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none"
              >
                <div className="flex items-start sm:items-center gap-4">
                  {/* Stage Day Circle with Active Stage Focus */}
                  <div
                    className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-mono-tech transition-all ${
                      isSelected
                        ? 'bg-[#162620] text-[#F4F0E8] shadow-md ring-2 ring-[#C85A32]'
                        : 'bg-[#162620]/8 text-[#162620] group-hover:bg-[#C85A32] group-hover:text-white'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wider font-semibold">Day</span>
                    <span className="text-lg font-bold leading-none">{String(day.day).padStart(2, '0')}</span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-bold">
                        STAGE 0{day.day}
                      </span>
                      <span className="text-[#162620]/30">·</span>
                      <span className="font-mono-tech text-xs text-[#B88B4A] font-semibold flex items-center gap-1">
                        <Mountain className="w-3.5 h-3.5" />
                        <span>{stopElevation}</span>
                      </span>

                      {/* Altitude Delta Chip */}
                      {idx > 0 && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono-tech text-[10px] uppercase font-semibold ${
                            altitudeDelta.delta > 0
                              ? 'bg-[#B88B4A]/15 text-[#B88B4A]'
                              : altitudeDelta.delta < 0
                              ? 'bg-[#C85A32]/15 text-[#C85A32]'
                              : 'bg-black/5 text-[#4E5A55]'
                          }`}
                        >
                          {altitudeDelta.delta > 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : altitudeDelta.delta < 0 ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : (
                            <Minus className="w-3 h-3" />
                          )}
                          <span>{altitudeDelta.text}</span>
                        </span>
                      )}

                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-[#162620] text-[#E9D7B7] font-mono-tech text-[10px] uppercase tracking-wider font-bold">
                          Focused
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif-display text-xl sm:text-2xl text-[#162620] leading-snug group-hover:text-[#C85A32] transition-colors">
                      {day.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                  {day.stay ? (
                    <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#162620]/10 text-xs font-mono-tech text-[#4E5A55]">
                      <BedDouble className="w-3.5 h-3.5 text-[#B88B4A]" />
                      <span className="truncate max-w-[140px]">{day.stay}</span>
                    </div>
                  ) : (
                    <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F3] border border-[#B88B4A]/30 text-xs font-mono-tech text-[#162620]">
                      <span>Onward Departure</span>
                    </div>
                  )}

                  <div className="w-9 h-9 rounded-full bg-white border border-[#162620]/14 flex items-center justify-center text-[#162620] group-hover:border-[#B88B4A] transition-colors">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Day Card Expanded Body */}
              {isExpanded && (
                <div className="px-6 pb-7 sm:px-7 sm:pb-8 pt-2 border-t border-[#162620]/10 space-y-6 animate-in fade-in duration-200">
                  {/* Landscape Photography & Route Context Card (Wave 11 Feature) */}
                  <div className="relative rounded-2xl overflow-hidden bg-[#0E1318] border border-[#B88B4A]/30 text-white shadow-md">
                    <div className="relative h-44 sm:h-52 bg-black overflow-hidden group/stageimg">
                      <img
                        src={stageLandscape.url}
                        alt={stageLandscape.caption}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/stageimg:scale-105 opacity-80"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-transparent to-black/30 pointer-events-none" />

                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#162620]/90 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7] font-semibold">
                          STAGE 0{day.day} VANTAGE · {stopElevation}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                        <p className="text-xs sm:text-sm font-serif-display text-white drop-shadow-md line-clamp-1">
                          {stageLandscape.caption}
                        </p>
                        <a
                          href="#section-elevation-ribbon"
                          onClick={() => triggerTactileFeedback('light')}
                          className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-[11px] font-mono-tech text-white transition-colors shrink-0"
                        >
                          <Mountain className="w-3 h-3 text-[#B88B4A]" />
                          <span>Elevation Curve</span>
                        </a>
                      </div>
                    </div>
                  </div>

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

                  {/* Stage Traverser Navigation */}
                  <div className="pt-3 border-t border-[#162620]/10 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleSelectDay(idx - 1, days[idx - 1].day)}
                      className="cc-tactile-press px-3.5 py-1.5 rounded-xl bg-white border border-[#162620]/14 hover:border-[#B88B4A] disabled:opacity-30 disabled:pointer-events-none text-xs font-mono-tech text-[#162620] flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Day {idx > 0 ? days[idx - 1].day : 1}</span>
                    </button>

                    <span className="font-mono-tech text-[11px] text-[#4E5A55]">
                      Stage {day.day} of {days.length}
                    </span>

                    <button
                      type="button"
                      disabled={idx === days.length - 1}
                      onClick={() => handleSelectDay(idx + 1, days[idx + 1].day)}
                      className="cc-tactile-press px-3.5 py-1.5 rounded-xl bg-[#162620] hover:bg-[#C85A32] disabled:opacity-30 disabled:pointer-events-none text-xs font-mono-tech text-[#FAF8F3] flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Day {idx < days.length - 1 ? days[idx + 1].day : days.length}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
