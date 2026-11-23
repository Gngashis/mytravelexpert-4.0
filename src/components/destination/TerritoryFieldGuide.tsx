import React, { useState, useMemo } from 'react';
import {
  Compass,
  MapPin,
  Mountain,
  Sparkles,
  Camera,
  Sun,
  ShieldCheck,
  CheckCircle2,
  Plus
} from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface LandmarkData {
  title: string;
  category: 'viewpoint' | 'monastery' | 'nature' | 'heritage';
  altitudeLabel?: string;
  bestHour: string;
  guidance: string;
}

interface TerritoryFieldGuideProps {
  destinationName: string;
  cityName: string;
  attractions: string[];
}

export const TerritoryFieldGuide: React.FC<TerritoryFieldGuideProps> = ({
  destinationName,
  cityName,
  attractions
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'viewpoint' | 'monastery' | 'nature' | 'heritage'>('all');
  const [selectedLandmarks, setSelectedLandmarks] = useState<string[]>([]);

  // Generate rich metadata for each attraction
  const richLandmarks: LandmarkData[] = useMemo(() => {
    return attractions.map((att) => {
      const lower = att.toLowerCase();
      let category: 'viewpoint' | 'monastery' | 'nature' | 'heritage' = 'heritage';
      let altitudeLabel = 'Himalayan Ridge Belt';
      let bestHour = 'Morning 07:00 – 10:00';
      let guidance = 'Early departure recommended to avoid mountain fog. Verified private vehicle parking available.';

      if (lower.includes('tiger hill') || lower.includes('view') || lower.includes('pass') || lower.includes('nathula') || lower.includes('zero point')) {
        category = 'viewpoint';
        altitudeLabel = lower.includes('tiger hill') ? '2,590 M' : lower.includes('nathula') ? '4,310 M' : '2,150 M+';
        bestHour = 'Dawn 04:30 – 06:30';
        guidance = 'Pre-dawn departure essential for golden Kanchenjunga sunrise illumination. Carry windproof layers.';
      } else if (lower.includes('monastery') || lower.includes('dzong') || lower.includes('gompa') || lower.includes('temple') || lower.includes('chorten')) {
        category = 'monastery';
        altitudeLabel = 'Valley Sanctuary';
        bestHour = 'Morning 08:00 – 11:30';
        guidance = 'Quiet hours observed during morning prayers. Photography permitted in outer courtyard only.';
      } else if (lower.includes('lake') || lower.includes('garden') || lower.includes('park') || lower.includes('valley') || lower.includes('wildlife') || lower.includes('falls')) {
        category = 'nature';
        altitudeLabel = lower.includes('lake') ? 'Alpine Water Body' : 'Valley Flora';
        bestHour = 'Afternoon 13:00 – 16:00';
        guidance = 'Naturalist trail with gentle walking gradients. Sturdy walking shoes advised.';
      } else {
        category = 'heritage';
        altitudeLabel = 'Colonial Foothills';
        bestHour = 'Midday 10:00 – 14:00';
        guidance = 'Heritage architecture and artisanal tea heritage. Tea tasting sessions available with prior booking.';
      }

      return {
        title: att,
        category,
        altitudeLabel,
        bestHour,
        guidance
      };
    });
  }, [attractions]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return richLandmarks;
    return richLandmarks.filter((l) => l.category === selectedCategory);
  }, [richLandmarks, selectedCategory]);

  const toggleLandmarkSelection = (title: string) => {
    triggerTactileFeedback('light');
    setSelectedLandmarks((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const handleCustomQuoteWithLandmarks = () => {
    triggerTactileFeedback('confirm');
    openQuickEnquiry({
      type: 'destination',
      title: destinationName,
      subtitle: `${cityName} · Selected: ${selectedLandmarks.length > 0 ? selectedLandmarks.join(', ') : 'All Major Landmarks'}`,
      priceLabel: 'Bespoke Circuit Inquiry',
      defaultDestination: destinationName
    });
  };

  return (
    <div id="section-field-guide" className="scroll-mt-24 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#162620]/14">
        <div>
          <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-2">
            02 · FIELD DISPATCH &amp; LANDMARKS · {cityName.toUpperCase()}
          </span>
          <h2 className="font-serif-display text-3xl sm:text-5xl text-[#162620] leading-tight">
            Curated Territory Field Guide
          </h2>
          <p className="text-sm sm:text-base text-[#4E5A55] max-w-2xl mt-2 leading-relaxed font-light">
            Each landmark represents an authentic geological, monastic, or heritage waypoint. Select landmarks to compose your custom private circuit.
          </p>
        </div>

        {/* Selected Counter & CTA */}
        {selectedLandmarks.length > 0 && (
          <div className="flex items-center gap-3 bg-[#162620] text-[#F4F0E8] p-3 sm:p-4 rounded-2xl shadow-lg border border-[#B88B4A]/40 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <span className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A]">
                Selected Waypoints
              </span>
              <span className="font-mono-tech text-sm sm:text-base font-bold">
                {selectedLandmarks.length} Landmarks Chosen
              </span>
            </div>
            <button
              type="button"
              onClick={handleCustomQuoteWithLandmarks}
              className="cc-tactile-press px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer"
            >
              Request Quote
            </button>
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter landmarks by theme">
        {[
          { id: 'all', label: `All Landmarks (${richLandmarks.length})` },
          { id: 'viewpoint', label: 'Viewpoints & Passes' },
          { id: 'monastery', label: 'Monasteries & Sacred Dzongs' },
          { id: 'nature', label: 'Lakes & Alpine Flora' },
          { id: 'heritage', label: 'Tea Estates & Heritage' }
        ].map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                triggerTactileFeedback('light');
                setSelectedCategory(tab.id as any);
              }}
              className={`cc-tactile-press min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                isActive
                  ? 'bg-[#162620] text-[#F4F0E8] shadow-md border border-[#162620]'
                  : 'bg-[#FAF8F3] text-[#162620] border border-[#162620]/14 hover:border-[#B88B4A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Landmarks Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item, idx) => {
          const isSelected = selectedLandmarks.includes(item.title);
          return (
            <article
              key={item.title}
              onClick={() => toggleLandmarkSelection(item.title)}
              className={`group relative rounded-2xl p-6 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#162620] text-[#F4F0E8] border-[#B88B4A] shadow-xl ring-2 ring-[#B88B4A]/50 -translate-y-1'
                  : 'bg-[#FAF8F3] text-[#162620] border-[#162620]/14 hover:border-[#B88B4A] hover:bg-white hover:shadow-md'
              }`}
            >
              <div className="space-y-4">
                {/* Card Top: Numbering + Tag + Select Checkbox */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono-tech text-xs font-bold px-2.5 py-1 rounded-md ${
                        isSelected ? 'bg-[#C85A32] text-white' : 'bg-[#162620]/8 text-[#C85A32]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-mono-tech text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isSelected ? 'bg-white/10 text-[#B88B4A]' : 'bg-[#162620]/6 text-[#4E5A55]'
                      }`}
                    >
                      {item.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLandmarkSelection(item.title);
                    }}
                    aria-label={`Toggle inclusion of ${item.title}`}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#B88B4A] text-[#162620]'
                        : 'border border-[#162620]/25 text-[#162620]/50 group-hover:border-[#B88B4A] group-hover:text-[#B88B4A]'
                    }`}
                  >
                    {isSelected ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Title */}
                <h3
                  className={`font-serif-display text-2xl leading-tight ${
                    isSelected ? 'text-[#F4F0E8]' : 'text-[#162620]'
                  }`}
                >
                  {item.title}
                </h3>

                {/* Field Notes & Pacing */}
                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    isSelected ? 'text-[#F4F0E8]/80' : 'text-[#4E5A55]'
                  }`}
                >
                  {item.guidance}
                </p>
              </div>

              {/* Card Footer: Elevation + Best Hour Micro-Telemetry */}
              <div
                className={`mt-6 pt-4 border-t flex items-center justify-between gap-2 text-[11px] font-mono-tech ${
                  isSelected ? 'border-white/15 text-[#F4F0E8]/70' : 'border-[#162620]/10 text-[#4E5A55]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-[#B88B4A]" />
                  <span>{item.altitudeLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>{item.bestHour}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
