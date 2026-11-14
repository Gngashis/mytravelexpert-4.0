import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// High-Altitude Trail Telemetry & Elevation Profile Dashboard
// Displays points of interest, trail photo cards, SVG elevation profile,
// seasonal climate baseline, and route specifications.
// ─────────────────────────────────────────────────────────────────────────────

interface TrailCorridor {
  id: string;
  shortLabel: string;
  displayTitle: string;
  regionSubtitle: string;
  summitLabel: string;
  timberlineNote: string;
  temp: string;
  weatherSummary: string;
  wind: string;
  snowOrVisLabel: string;
  snowOrVisValue: string;
  difficultyTitle: string;
  difficultySub: string;
  difficultyCode: string;
  distance: string;
  duration: string;
  trailType: string;
  packageSlug: string;
  packagePrice: string;
  photoCard: string;
  points: [number, number][];
}

const CORRIDORS: TrailCorridor[] = [
  {
    id: 'lauberhorn-zuluk',
    shortLabel: 'Zuluk Silk Route',
    displayTitle: 'ZULUK SILK ROUTE',
    regionSubtitle: 'EAST SIKKIM · THAMBI VIEW POINT TO NATHANG VALLEY (14,140 FT)',
    summitLabel: '4,310 m',
    timberlineNote: '44% ABOVE TIMBERLINE',
    temp: '9°C',
    weatherSummary: 'Crisp High-Pass Visibility',
    wind: '14 km/h',
    snowOrVisLabel: 'HAIRPINS',
    snowOrVisValue: '32 Loops',
    difficultyTitle: 'Moderate',
    difficultySub: 'High-Altitude Switchback Drive',
    difficultyCode: 'M',
    distance: '142 km',
    duration: '4N / 5D',
    trailType: 'Historic Caravan Corridor · Protected Permit Zone',
    packageSlug: 'zuluk-namchi-darjeeling',
    packagePrice: 'Bespoke Tour',
    photoCard: '/media/lauberhorn-ridge/05_prompt_asset_8097efdf-745f-4a23-8b33-0bed6ee16bc7.jpg',
    points: [
      [10, 72],
      [42, 66],
      [76, 54],
      [112, 46],
      [148, 32],
      [188, 18],
      [226, 26],
      [264, 38],
      [308, 49]
    ]
  },
  {
    id: 'north-sikkim',
    shortLabel: 'North Sikkim · Lachen',
    displayTitle: 'GURUDONGMAR RIDGE',
    regionSubtitle: 'NORTH SIKKIM · LACHEN (2,750M) TO GURUDONGMAR & ZERO POINT (17,800 FT)',
    summitLabel: '5,430 m',
    timberlineNote: '58% ALPINE GLACIAL ZONE',
    temp: '2°C',
    weatherSummary: 'Clear Glacial Morning',
    wind: '19 km/h',
    snowOrVisLabel: 'SNOWPACK',
    snowOrVisValue: '45 cm',
    difficultyTitle: 'High-Altitude',
    difficultySub: 'Acclimatization Halt at Lachen',
    difficultyCode: 'H',
    distance: '196 km',
    duration: '6N / 7D',
    trailType: 'Glacial Plateau & Rhododendron Sanctuary Loop',
    packageSlug: 'gangtok-lachung-lachen',
    packagePrice: 'Bespoke Tour',
    photoCard: '/images/himalayas/lachen.jpg',
    points: [
      [10, 74],
      [42, 62],
      [76, 48],
      [112, 36],
      [148, 24],
      [188, 14],
      [226, 22],
      [264, 34],
      [308, 52]
    ]
  },
  {
    id: 'darjeeling-ridge',
    shortLabel: 'Darjeeling · Tiger Hill',
    displayTitle: 'TIGER HILL RIDGE',
    regionSubtitle: 'DARJEELING HILLS · BATASIA LOOP TO TIGER HILL SUMMIT (2,590 M)',
    summitLabel: '2,590 m',
    timberlineNote: 'KANCHENJUNGA DAWN HORIZON',
    temp: '14°C',
    weatherSummary: 'Golden Sunrise Window',
    wind: '8 km/h',
    snowOrVisLabel: 'HERITAGE',
    snowOrVisValue: 'DHR 1881',
    difficultyTitle: 'Easy / Leisure',
    difficultySub: 'Family & Heritage Tea Circuit',
    difficultyCode: 'E',
    distance: '94 km',
    duration: '4N / 5D',
    trailType: 'Tea Estate Ridge & UNESCO Toy Train Corridor',
    packageSlug: 'darjeeling-4n-5d',
    packagePrice: 'Bespoke Tour',
    photoCard: '/images/himalayas/darjeeling_train.jpg',
    points: [
      [10, 68],
      [42, 58],
      [76, 52],
      [112, 44],
      [148, 36],
      [188, 26],
      [226, 34],
      [264, 42],
      [308, 56]
    ]
  },
  {
    id: 'paro-taktsang',
    shortLabel: 'Bhutan · Taktsang',
    displayTitle: 'TAKTSANG MONASTERY',
    regionSubtitle: 'KINGDOM OF BHUTAN · PARO VALLEY TO TIGER’S NEST CLIFFSIDE (3,120 M)',
    summitLabel: '3,120 m',
    timberlineNote: '900M ABOVE PARO VALLEY FLOOR',
    temp: '15°C',
    weatherSummary: 'Pine Mist & Clear Ridge',
    wind: '9 km/h',
    snowOrVisLabel: 'PASS ELEV.',
    snowOrVisValue: '3,100 m',
    difficultyTitle: 'Moderate Trek',
    difficultySub: '4–5 Hr Guided Monastery Ascent',
    difficultyCode: 'M',
    distance: '165 km',
    duration: '5N / 6D',
    trailType: 'Sacred Cliff Monastery & Himalayan Fortress Trail',
    packageSlug: 'bhutan-phuentsholing-thimphu-paro-5n-6d',
    packagePrice: 'Bespoke Tour',
    photoCard: '/images/himalayas/bhutan.jpg',
    points: [
      [10, 72],
      [42, 60],
      [76, 48],
      [112, 38],
      [148, 28],
      [188, 19],
      [226, 29],
      [264, 44],
      [308, 60]
    ]
  }
];

type AltitudeTab = 'SLOPES' | 'ALTITUDE' | 'SEASONS' | 'TYPES';

export const LauberhornTrailDashboard: React.FC<{ defaultCorridorIdx?: number }> = ({
  defaultCorridorIdx = 0
}) => {
  const [corridorIdx, setCorridorIdx] = useState(defaultCorridorIdx);
  const [activeTab, setActiveTab] = useState<AltitudeTab>('ALTITUDE');

  const corridor = CORRIDORS[corridorIdx] || CORRIDORS[0];
  const polylinePoints = corridor.points.map(([x, y]) => `${x},${y}`).join(' ');
  const areaPoints = `10,82 ${polylinePoints} 308,82`;
  const peakPoint = corridor.points[5];

  return (
    <section id="lauberhorn-trail" className="relative w-full min-h-[620px] lg:h-[900px] bg-[#1F1F1D] overflow-hidden select-none border-y border-[#1F1F1D]/15">
      {/* Full-bleed Background: Authentic Himalayan High-Altitude Ridge Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[url('/images/himalayas/kanchenjunga_sunrise.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1F1F1D]/60 via-[#1F1F1D]/30 to-[#1F1F1D]/80" />
      </div>

      {/* Main 1440x900 HUD Frame */}
      <div className="relative z-10 max-w-[1440px] mx-auto h-full min-h-[620px] lg:min-h-[900px] px-4 sm:px-7 py-6 flex flex-col justify-between">
        {/* Top Bar: Monogram Badge + Centered Corridor Selector Pill Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-[6px] bg-[#1F1F1D] text-white font-serif-display font-bold text-sm flex items-center justify-center shadow">
              M
            </span>
            <span className="text-xs font-mono-tech uppercase tracking-[0.2em] text-white drop-shadow">
              HIMALAYAN EXPEDITION TELEMETRY &amp; ELEVATION
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F0E9]/90 backdrop-blur-md p-1.5 rounded-[10px] shadow-md">
            {CORRIDORS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCorridorIdx(idx)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-[7px] text-xs font-semibold transition-all cursor-pointer ${
                  corridorIdx === idx
                    ? 'bg-[#1F1F1D] text-white shadow-sm'
                    : 'text-[#6B675E] hover:text-[#1F1F1D]'
                }`}
              >
                {c.shortLabel}
              </button>
            ))}
          </div>

          <Link
            to={`/packages/${corridor.packageSlug}`}
            className="min-h-[38px] px-4 py-2 rounded-[8px] bg-[#F4F0E9]/95 text-[#1F1F1D] text-xs sm:text-sm font-mono-tech uppercase tracking-[0.12em] font-semibold hover:bg-[#C87D4B] hover:text-[#0B1118] transition-colors flex items-center gap-1.5 shadow-md"
          >
            <span>Plan This Journey</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Centerpiece Display Title over the Mountain Ridge Horizon */}
        <div className="my-auto py-8 text-center pointer-events-none">
          <p className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.25em] text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] mb-2 font-medium">
            {corridor.regionSubtitle}
          </p>
          <h2
            className="font-serif-display uppercase text-white tracking-[0.08em] leading-none drop-shadow-[0_2px_24px_rgba(0,0,0,0.32)]"
            style={{ fontSize: 'clamp(2.5rem, 6.2vw, 5.5rem)' }}
          >
            {corridor.displayTitle}
          </h2>
        </div>

        {/* Bottom Floating Cream-Glass HUD Widgets (Exact Lauberhorn Ridge Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
          {/* Bottom-Left Widget Cluster: Card A (::POINTS OF INTEREST) + Card B (Photo Card) */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            {/* Card A — ::POINTS OF INTEREST (Topographic Contour Map) */}
            <div className="cream-glass-hud p-3.5 h-[205px] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.08em] uppercase text-[#7A756C]">
                  ::POINTS OF INTEREST
                </span>
                <span className="font-mono-tech text-[9px] text-[#1F1F1D] font-semibold">
                  {corridor.summitLabel}
                </span>
              </div>

              <div className="relative flex-1 mt-2 rounded-[8px] bg-[#F2EFE8] border border-[#E2DDD2] overflow-hidden">
                {/* 16 Wavy Topographic Contour Lines in #c9c5bc + Winding Trail Line */}
                <svg className="w-full h-full" viewBox="0 0 200 140" fill="none">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((lineIdx) => {
                    const y = 8 + lineIdx * 8.5;
                    return (
                      <path
                        key={lineIdx}
                        d={`M -10 ${y} Q 45 ${y - 12}, 95 ${y + 4} T 210 ${y - 6}`}
                        stroke="#c9c5bc"
                        strokeWidth="0.7"
                        fill="none"
                      />
                    );
                  })}
                  <path
                    d="M 24 114 C 58 98, 72 62, 112 58 C 142 55, 154 34, 168 28"
                    stroke="#9a958b"
                    strokeWidth="1.4"
                    strokeDasharray="3 2"
                    fill="none"
                  />
                </svg>

                {/* Pin 1 (Left-Center Waypoint #7C6CF2) */}
                <div
                  className="absolute left-[28%] top-[52%] -translate-x-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-[#7C6CF2] text-white flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
                  title="Base Camp & Permit Checkpost"
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                </div>

                {/* Pin 2 (Upper-Right Summit #F59E0B) */}
                <div
                  className="absolute left-[76%] top-[24%] -translate-x-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-[#F59E0B] text-white flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
                  title={`Summit Vantage (${corridor.summitLabel})`}
                >
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                    <path d="M1 10L5 3L7.5 7L9 5L11 10H1Z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Card B — Trail Photo Card (padding: 6px, 8px inner radius, 32x32 frosted glass expand button) */}
            <Link
              to={`/packages/${corridor.packageSlug}`}
              className="cream-glass-hud p-1.5 h-[185px] relative group block overflow-hidden"
            >
              <img
                src={corridor.photoCard}
                alt={corridor.shortLabel}
                className="w-full h-full object-cover rounded-[8px] group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 right-3 w-8 h-8 rounded-[8px] bg-white/80 backdrop-blur-md flex items-center justify-center text-[#1F1F1D] shadow-sm group-hover:bg-[#1F1F1D] group-hover:text-white transition-colors">
                ↗
              </span>
              <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[10px] font-mono-tech text-white">
                {corridor.shortLabel}
              </span>
            </Link>
          </div>

          {/* Bottom-Center Widget: Card C — ::ALTITUDE (Elevation Profile + 4-Tab Bar) */}
          <div className="lg:col-span-5 cream-glass-hud p-3.5 h-[195px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.08em] uppercase text-[#7A756C]">
                ::{activeTab}
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.06em] uppercase text-[#7A756C]">
                {corridor.timberlineNote}
              </span>
            </div>

            {activeTab === 'ALTITUDE' || activeTab === 'SLOPES' ? (
              <div className="relative h-[92px] w-full my-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 320 86">
                  <defs>
                    <linearGradient id="lauberhorn-elev-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(232, 162, 78, 0.34)" />
                      <stop offset="100%" stopColor="rgba(232, 162, 78, 0.02)" />
                    </linearGradient>
                  </defs>
                  {/* 12 Vertical Dashed Grid Lines */}
                  {Array.from({ length: 12 }, (_, i) => {
                    const x = 10 + i * 27;
                    return (
                      <line
                        key={i}
                        x1={x}
                        y1={6}
                        x2={x}
                        y2={82}
                        stroke="#CBC6BC"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                      />
                    );
                  })}
                  <polygon points={areaPoints} fill="url(#lauberhorn-elev-grad)" />
                  <polyline
                    points={polylinePoints}
                    fill="none"
                    stroke="#2A2926"
                    strokeWidth="1.6"
                  />
                  {/* Highlighted Summit Marker & Callout Pill */}
                  <line
                    x1={peakPoint[0]}
                    y1={peakPoint[1]}
                    x2={peakPoint[0]}
                    y2={82}
                    stroke="#E86F2C"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle
                    cx={peakPoint[0]}
                    cy={peakPoint[1]}
                    r="4"
                    fill="#E86F2C"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </svg>
                <div
                  className="absolute px-2 py-0.5 rounded-full bg-[#1F1F1D] text-white font-mono-tech text-[10px]"
                  style={{
                    left: `${(peakPoint[0] / 320) * 100}%`,
                    top: '0px',
                    transform: 'translateX(-50%)'
                  }}
                >
                  {corridor.summitLabel}
                </div>
              </div>
            ) : activeTab === 'SEASONS' ? (
              <div className="my-auto grid grid-cols-3 gap-2 text-left">
                <div className="lauberhorn-inner-panel">
                  <div className="font-mono-tech text-[9px] text-[#7A756C]">MAR – JUN</div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">Rhododendron Bloom</div>
                </div>
                <div className="lauberhorn-inner-panel">
                  <div className="font-mono-tech text-[9px] text-[#7A756C]">SEP – NOV</div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">Crystal Peak Views</div>
                </div>
                <div className="lauberhorn-inner-panel">
                  <div className="font-mono-tech text-[9px] text-[#7A756C]">DEC – FEB</div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">High-Pass Snow</div>
                </div>
              </div>
            ) : (
              <div className="my-auto lauberhorn-inner-panel flex items-center justify-between">
                <div>
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                    VERIFIED CIRCUIT SPECIFICATION
                  </div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">
                    {corridor.trailType}
                  </div>
                </div>
                <Link
                  to={`/packages/${corridor.packageSlug}`}
                  className="px-3 py-1.5 rounded bg-[#1F1F1D] text-white font-mono-tech text-[10px] uppercase shrink-0"
                >
                  Book →
                </Link>
              </div>
            )}

            {/* Bottom Segmented Tab Bar (#EAE6DE) */}
            <div className="grid grid-cols-4 gap-1 bg-[#EAE6DE] p-[3px] rounded-[6px]">
              {(['SLOPES', 'ALTITUDE', 'SEASONS', 'TYPES'] as AltitudeTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`py-1 rounded-[4px] font-mono-tech text-[10px] tracking-[0.06em] uppercase transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#FFFFFF] text-[#1F1F1D] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                      : 'text-[#6B675E] hover:text-[#1F1F1D]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Right-Side Widget Stack: Card D (::WEATHER) + Card E (::TRAIL INFO) */}
          <div className="lg:col-span-3 flex flex-col gap-3.5">
            {/* Card D — ::SEASONAL CLIMATE (Indicative Seasonal Historical Gauge) */}
            <div className="cream-glass-hud p-3.5">
              <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.08em] uppercase text-[#7A756C]">
                <span>::SEASONAL CLIMATE</span>
                <span className="text-[9px] text-[#A68A56]">INDICATIVE</span>
              </div>
              <div className="relative flex flex-col items-center justify-center pt-1 pb-2">
                <svg className="w-[166px] h-[86px]" viewBox="0 0 170 92" fill="none">
                  <defs>
                    <linearGradient id="lauberhorn-weather-arc" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#E7E1D3" />
                      <stop offset="55%" stopColor="#F3D078" />
                      <stop offset="100%" stopColor="#F6B12A" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 16 80 A 69 69 0 0 1 154 80"
                    stroke="url(#lauberhorn-weather-arc)"
                    strokeWidth="11"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="144" cy="48" r="5" fill="#F6B12A" stroke="#FFFFFF" strokeWidth="2" />
                </svg>
                <div className="-mt-11 text-center">
                  <div className="font-serif-display text-3xl text-[#1F1F1D] leading-none">
                    {corridor.temp}
                  </div>
                  <div className="text-[11px] text-[#7A756C] mt-0.5">{corridor.weatherSummary}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#DDD8CE] grid grid-cols-2 divide-x divide-[#DDD8CE] text-center">
                <div className="px-2">
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">WIND</div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">{corridor.wind}</div>
                </div>
                <div className="px-2">
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                    {corridor.snowOrVisLabel}
                  </div>
                  <div className="text-xs font-semibold text-[#1F1F1D] mt-0.5">
                    {corridor.snowOrVisValue}
                  </div>
                </div>
              </div>
            </div>

            {/* Card E — ::TRAIL INFO (3 Stacked #EAE6DE Inner Panels) */}
            <div className="cream-glass-hud p-3.5 space-y-2">
              <div className="font-mono-tech text-[10px] tracking-[0.08em] uppercase text-[#7A756C]">
                ::TRAIL INFO
              </div>

              {/* Inner Block 1 — Difficulty Level */}
              <div className="lauberhorn-inner-panel flex items-center justify-between">
                <div>
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                    DIFFICULTY LEVEL
                  </div>
                  <div className="text-sm font-semibold text-[#1F1F1D] leading-tight mt-0.5">
                    {corridor.difficultyTitle}
                  </div>
                  <div className="text-[11px] text-[#7A756C]">{corridor.difficultySub}</div>
                </div>
                <div className="w-10 h-10 rounded-full border-[1.5px] border-[#C8C3B8] flex items-center justify-center font-serif-display text-base font-semibold text-[#1F1F1D] shrink-0">
                  {corridor.difficultyCode}
                </div>
              </div>

              {/* Inner Block 2 — Trail Distance & Avg Duration */}
              <div className="lauberhorn-inner-panel grid grid-cols-2 divide-x divide-[#D5D0C5]">
                <div className="pr-2">
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                    ROUTE DISTANCE
                  </div>
                  <div className="font-serif-display text-xl text-[#1F1F1D] leading-tight mt-0.5">
                    {corridor.distance}
                  </div>
                </div>
                <div className="pl-3">
                  <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                    DURATION
                  </div>
                  <div className="font-serif-display text-xl text-[#1F1F1D] leading-tight mt-0.5">
                    {corridor.duration}
                  </div>
                </div>
              </div>

              {/* Inner Block 3 — Trail Type */}
              <div className="lauberhorn-inner-panel">
                <div className="font-mono-tech text-[9px] uppercase text-[#7A756C]">
                  CORRIDOR SPECIFICATION
                </div>
                <div className="text-xs font-medium text-[#1F1F1D] mt-0.5">
                  {corridor.trailType}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
