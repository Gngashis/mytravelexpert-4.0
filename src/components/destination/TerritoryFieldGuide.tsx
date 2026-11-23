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

const KNOWN_LANDMARK_GUIDANCE: Record<string, {
  category: 'viewpoint' | 'monastery' | 'nature' | 'heritage';
  altitudeLabel: string;
  bestHour: string;
  guidance: string;
}> = {
  'tiger hill': {
    category: 'viewpoint',
    altitudeLabel: '2,590 m (8,497 ft)',
    bestHour: 'Dawn 04:00 – 06:00',
    guidance: 'A pre-dawn departure is commonly used to reach the viewpoint for first light; confirm current access and road conditions locally. Windproof thermal layers are advised.'
  },
  'batasia': {
    category: 'heritage',
    altitudeLabel: '2,250 m (7,380 ft)',
    bestHour: 'Daily 05:00 – 18:00',
    guidance: 'UNESCO DHR loop around Gorkha War Memorial with direct Kanchenjunga panoramas. Check the current Darjeeling Himalayan Railway timetable before travel.'
  },
  'ghoom': {
    category: 'monastery',
    altitudeLabel: '2,258 m (7,407 ft)',
    bestHour: 'Daily 06:00 – 18:00',
    guidance: 'Historic Yiga Choeling monastery (Est. 1850) housing the 15-foot Maitreya Buddha. Modest attire requested during prayers.'
  },
  'himalayan mountaineering': {
    category: 'heritage',
    altitudeLabel: '2,042 m (6,700 ft)',
    bestHour: '08:30 – 16:30 (Thu Closed)',
    guidance: 'Everest expedition museum and Tenzing Norgay memorial. Combined admission covers Padmaja Naidu Himalayan Zoo.'
  },
  'tea': {
    category: 'heritage',
    altitudeLabel: '2,000 m (6,560 ft)',
    bestHour: 'Tue–Sat 08:00 – 16:30',
    guidance: 'High-altitude tea slopes and artisanal orthodox processing. Factory tours subject to seasonal plucking cycles.'
  },
  'toy train': {
    category: 'heritage',
    altitudeLabel: '2,042 m – 2,258 m',
    bestHour: 'Scheduled DHR Services',
    guidance: 'UNESCO World Heritage mountain railway joyrides between Darjeeling and Ghoom. Advance seat reservation recommended.'
  },
  'mall road': {
    category: 'heritage',
    altitudeLabel: '2,042 m (6,700 ft)',
    bestHour: 'Daylight & Evening',
    guidance: 'Vehicle-free Chowrasta promenade with heritage bakeries, bookshops, and evening mountain ridge views.'
  },
  'nathula': {
    category: 'viewpoint',
    altitudeLabel: '4,310 m (14,140 ft)',
    bestHour: 'Tue–Sun 08:30 – 13:30',
    guidance: 'Historic Indo-China border pass. Indian passport holders only with mandatory Protected Area Permit. Closed Mondays.'
  },
  'tsomgo': {
    category: 'nature',
    altitudeLabel: '3,780 m (12,400 ft)',
    bestHour: 'Morning 08:00 – 12:30',
    guidance: 'Sacred alpine glacial lake along Jawaharlal Nehru Road. Morning departure advised before afternoon mist and freezing winds.'
  },
  'rumtek': {
    category: 'monastery',
    altitudeLabel: '1,500 m (4,921 ft)',
    bestHour: 'Daily 06:00 – 18:00',
    guidance: 'Main seat of Karma Kagyu lineage in Sikkim. Golden Stupa and sacred relics. Government ID check at security post.'
  },
  'yumthang': {
    category: 'nature',
    altitudeLabel: '3,564 m (11,693 ft)',
    bestHour: 'Morning 07:00 – 11:30',
    guidance: 'Subalpine valley with hot springs and rhododendron sanctuaries. Flowering season peaks mid-April to late May.'
  },
  'zero point': {
    category: 'viewpoint',
    altitudeLabel: '4,663 m (15,300 ft)',
    bestHour: 'Morning Departure Only',
    guidance: 'End of civilian road near snowline. Subject to local supplemental permit, road snow clearance, and weather stability.'
  },
  'gurudongmar': {
    category: 'nature',
    altitudeLabel: '5,430 m (17,800 ft)',
    bestHour: 'Early Dawn 04:00 – 10:30',
    guidance: 'Sacred high glacial lake at extreme altitude. Local authorities set access and return windows; confirm same-day permit, road, weather, and departure requirements before travel.'
  },
  'taktsang': {
    category: 'monastery',
    altitudeLabel: '3,120 m (10,240 ft)',
    bestHour: 'Daily 08:00 – 16:00',
    guidance: 'Iconic cliffside Tiger\'s Nest sanctuary. 4–5 hour round-trip trail with 900m ascent from valley base. Modest attire mandatory.'
  },
  'punakha': {
    category: 'heritage',
    altitudeLabel: '1,250 m (4,100 ft)',
    bestHour: 'Daily 09:00 – 17:00',
    guidance: 'Majestic fortress at Pho Chhu and Mo Chhu confluence; winter residence of Bhutan\'s Central Monastic Body.'
  },
  'dochula': {
    category: 'viewpoint',
    altitudeLabel: '3,100 m (10,170 ft)',
    bestHour: 'Morning 07:00 – 10:30',
    guidance: 'Panoramic pass with 108 Druk Wangyal chortens offering clear sightlines across the snow-capped Eastern Himalayas.'
  },
  'kamakhya': {
    category: 'heritage',
    altitudeLabel: '150 m · Nilachal Hill',
    bestHour: 'Daily 05:30 – 13:00, 14:30 – 17:30',
    guidance: 'Ancient Shakti Peetha sanctuary atop Nilachal Hill overlooking the Brahmaputra. Modest attire observed.'
  },
  'kaziranga': {
    category: 'nature',
    altitudeLabel: '65 m · Floodplain Basin',
    bestHour: 'Safaris: 05:00–07:00 & 14:00–16:30',
    guidance: 'UNESCO World Heritage home of the Indian one-horned rhinoceros. Open Nov 1 – Apr 30; closed during monsoon flooding.'
  },
  'living root': {
    category: 'nature',
    altitudeLabel: '700 m – 1,400 m',
    bestHour: 'Daylight 07:00 – 16:00',
    guidance: 'Bio-engineering marvel crafted by Khasi indigenous communities from Ficus elastica roots. Sturdy footwear required.'
  },
  'nohkalikai': {
    category: 'nature',
    altitudeLabel: '1,220 m (4,000 ft)',
    bestHour: 'Daylight 08:30 – 16:30',
    guidance: 'India\'s tallest plunge waterfall (~340 m drop). Mid-morning viewing optimal before gorge mist gathers.'
  },
  'umiam': {
    category: 'nature',
    altitudeLabel: '1,000 m (3,280 ft)',
    bestHour: 'Daily 09:00 – 17:00',
    guidance: 'Scenic mountain reservoir surrounded by Khasi pine slopes. Regulated water sports and quiet perimeter trails.'
  },
  'tawang': {
    category: 'monastery',
    altitudeLabel: '3,048 m (10,000 ft)',
    bestHour: 'Daily 07:00 – 17:00',
    guidance: 'Historic Galden Namgey Lhatse founded 1681; prominent Tibetan Buddhist monastery. Morning assembly prayers at dawn.'
  },
  'sela pass': {
    category: 'viewpoint',
    altitudeLabel: '4,170 m (13,700 ft)',
    bestHour: 'Morning Transit 07:00 – 12:00',
    guidance: 'High-altitude motorable pass with sacred alpine lake. Early morning crossing advised before afternoon fog and ice.'
  },
  'buddha park': {
    category: 'heritage',
    altitudeLabel: '2,133 m (7,000 ft)',
    bestHour: 'Daily 09:00 – 18:00',
    guidance: 'Tathagata Tsal featuring the 130-foot consecrated statue of Shakyamuni Buddha framed by southern Sikkim ridges.'
  },
  'pemayangtse': {
    category: 'monastery',
    altitudeLabel: '2,088 m (6,850 ft)',
    bestHour: 'Daily 08:00 – 17:00',
    guidance: 'Historic Nyingma monastery founded 1705, housing the renowned seven-tiered wooden Sangdokpalri model.'
  },
  'rabdentse': {
    category: 'heritage',
    altitudeLabel: '2,150 m (7,053 ft)',
    bestHour: 'Daily 08:00 – 17:00',
    guidance: 'Archeological ruins of Sikkim\'s second royal capital with stone chortens and scenic Kanchenjunga view ridge.'
  },
  'khecheopalri': {
    category: 'nature',
    altitudeLabel: '1,829 m (6,000 ft)',
    bestHour: 'Daylight 06:00 – 18:00',
    guidance: 'Sacred wish-fulfilling lake revered by both Buddhists and Hindus. Silence and respectful circumambulation requested.'
  },
  'deolo': {
    category: 'viewpoint',
    altitudeLabel: '1,704 m (5,590 ft)',
    bestHour: 'Daily 06:00 – 18:00',
    guidance: 'Highest summit in Kalimpong town offering 360-degree vistas over Relli Valley, Teesta River, and snow peaks.'
  },
  'thambi': {
    category: 'viewpoint',
    altitudeLabel: '3,400 m (11,200 ft)',
    bestHour: 'Dawn 05:00 – 07:30',
    guidance: 'Famous vantage point overlooking the 32 hairpin loops of the historic Old Silk Route. Cold wind gear essential.'
  },
  'nathang': {
    category: 'nature',
    altitudeLabel: '4,100 m (13,500 ft)',
    bestHour: 'Daylight Transit 08:00 – 14:00',
    guidance: 'High-altitude Tibetan-style plateau settlement with sub-zero winter temperatures. Staging stop along the Silk Route.'
  },
  'kupup': {
    category: 'nature',
    altitudeLabel: '3,990 m (13,090 ft)',
    bestHour: 'Morning 08:30 – 12:30',
    guidance: 'High glacial Elephant Lake near Jelep La pass. Military clearance and restricted area permits required.'
  },
  'jaldapara': {
    category: 'nature',
    altitudeLabel: '120 m · Foothill Terai',
    bestHour: 'Safaris: 05:30–07:30 & 14:30–16:30',
    guidance: 'Sub-Himalayan grassland sanctuary home to the one-horned rhino. Season opens Oct 16 to Jun 15 (monsoon closure).'
  },
  'gorumara': {
    category: 'nature',
    altitudeLabel: '100 m · Dooars Plain',
    bestHour: 'Watchtowers: 06:00–07:30 & 14:00–15:30',
    guidance: 'Riverine forest and rhino watchtowers along the Murti River. Open Oct 16 to Jun 15 (closed during monsoon).'
  },
  'mirik lake': {
    category: 'nature',
    altitudeLabel: '1,495 m (4,905 ft)',
    bestHour: 'Daily 08:00 – 17:00',
    guidance: 'Sumendu Lake framed by cryptomeria pine hills and tea estates. 3.5 km perimeter walking trail and footbridge.'
  },
  'dow hill': {
    category: 'heritage',
    altitudeLabel: '1,458 m (4,783 ft)',
    bestHour: 'Daylight 08:00 – 16:30',
    guidance: 'Historic Kurseong pine ridge with colonial heritage institutions and viewpoints facing the southern plains.'
  },
  'buddha dordenma': {
    category: 'heritage',
    altitudeLabel: '2,500 m (8,200 ft)',
    bestHour: 'Daily 09:00 – 17:00',
    guidance: 'Colossal 169-foot bronze Shakyamuni Buddha statue overlooking Thimphu Valley from Kuenselphodrang ridge.'
  },
  'tashichho': {
    category: 'monastery',
    altitudeLabel: '2,320 m (7,610 ft)',
    bestHour: 'Mon–Fri 17:00–18:00, Sat–Sun 09:00–17:00',
    guidance: 'Fortress monastery housing the throne room of the King of Bhutan and the Central Monastic Body. Formal attire required.'
  }
};

const getVisitWindowLabel = (value: string): string => {
  const normalized = value.toLowerCase();
  if (/safari|watchtower/.test(normalized)) return 'Seasonal operator schedule';
  if (/scheduled dhr/.test(normalized)) return 'Check current service timetable';
  if (/early dawn|dawn/.test(normalized)) return 'Pre-dawn visit window';
  if (/morning/.test(normalized)) return 'Morning visit window';
  if (/daylight/.test(normalized)) return 'Daylight visit window';
  if (/\d{1,2}:\d{2}|daily|mon|tue|wed|thu|fri|sat|sun/.test(normalized)) {
    return 'Confirm current access hours';
  }
  return value;
};

export const TerritoryFieldGuide: React.FC<TerritoryFieldGuideProps> = ({
  destinationName,
  cityName,
  attractions
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'viewpoint' | 'monastery' | 'nature' | 'heritage'>('all');
  const [selectedLandmarks, setSelectedLandmarks] = useState<string[]>([]);

      // Use planning cues only; local schedules must be reconfirmed before travel.
  const richLandmarks: LandmarkData[] = useMemo(() => {
    return attractions.map((att) => {
      const lower = att.toLowerCase();

      // Check verified knowledge base first
      for (const [key, data] of Object.entries(KNOWN_LANDMARK_GUIDANCE)) {
        if (lower.includes(key)) {
          return {
            title: att,
            ...data
          };
        }
      }

      // Authentic generic fallback without invented precise numbers
      let category: 'viewpoint' | 'monastery' | 'nature' | 'heritage' = 'heritage';
      let altitudeLabel = 'Regional Terrain';
      let bestHour = 'Daylight Operational Hours';
      let guidance = 'Regional sightseeing waypoint. Departure timing coordinated by your dedicated private mountain chauffeur.';

      if (lower.includes('view') || lower.includes('pass') || lower.includes('peak') || lower.includes('hill') || lower.includes('crag')) {
        category = 'viewpoint';
        altitudeLabel = 'Elevated Ridge / Viewpoint';
        bestHour = 'Morning 06:00 – 10:00';
        guidance = 'Panoramic mountain viewpoint. Morning transit recommended for maximum clarity across Himalayan valleys.';
      } else if (lower.includes('monastery') || lower.includes('dzong') || lower.includes('gompa') || lower.includes('temple') || lower.includes('chorten') || lower.includes('church')) {
        category = 'monastery';
        altitudeLabel = 'Sacred Heritage Site';
        bestHour = 'Daily 08:00 – 16:30';
        guidance = 'Sacred monastic sanctuary. Quiet reflection and modest dress code observed during prayer services.';
      } else if (lower.includes('lake') || lower.includes('garden') || lower.includes('park') || lower.includes('valley') || lower.includes('wildlife') || lower.includes('falls') || lower.includes('sanctuary') || lower.includes('forest')) {
        category = 'nature';
        altitudeLabel = 'Valley / Forest Belt';
        bestHour = 'Daylight 08:30 – 16:00';
        guidance = 'Naturalist trail with gentle walking gradients. Sturdy walking shoes and seasonal layers advised.';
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
          <p className="text-xs text-[#66766F] max-w-2xl mt-2 leading-relaxed">
            Visit windows are planning cues, not guaranteed opening hours. Access can change with season, permits, weather, or local operations; confirm current arrangements before departure.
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
              className={`cc-tactile-press min-h-[40px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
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
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onClick={() => toggleLandmarkSelection(item.title)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleLandmarkSelection(item.title);
                }
              }}
              className={`group relative rounded-2xl p-6 border transition-all duration-300 cursor-pointer flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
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
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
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
                  <span>{getVisitWindowLabel(item.bestHour)}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
