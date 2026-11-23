import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, MapPin, Minus, Mountain, Plus } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface RegionalCorridor {
  index: string;
  shortLabel: string;
  name: string;
  territory: string;
  altitude: string;
  peakMeters: number;
  gateway: string;
  story: string;
  permitTruth: string;
  image: string;
  glow: string;
  destinationHref: string;
  packageHref: string;
}

const CORRIDORS: RegionalCorridor[] = [
  {
    index: '01',
    shortLabel: 'Darjeeling',
    name: 'Darjeeling, Kurseong & Mirik',
    territory: 'West Bengal Tea Hills',
    altitude: '1,458 M — 2,590 M',
    peakMeters: 2590,
    gateway: '2.5 – 3 hrs from Bagdogra (IXB)',
    story:
      'First-flush tea slopes, heritage railway loops at Batasia, and Kanchenjunga dawn light from Tiger Hill—best experienced without rushing the afternoon mist.',
    permitTruth: 'No special entry permit required for Indian or foreign visitors in Darjeeling, Kurseong, Kalimpong, or Mirik.',
    image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    glow: 'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(184,139,74,0.16), transparent 72%)',
    destinationHref: '/destinations/darjeeling-queen-of-the-himalayas',
    packageHref: '/packages/darjeeling-4n-5d'
  },
  {
    index: '02',
    shortLabel: 'High Sikkim',
    name: 'Sikkim & The High North',
    territory: 'Gangtok · Lachung · Lachen · Pelling',
    altitude: '1,650 M — 5,430 M',
    peakMeters: 5430,
    gateway: '4.5 hrs to Gangtok from IXB / NJP',
    story:
      'Monasteries draped in prayer flags, rhododendron valleys in Yumthang, West Sikkim Kanchenjunga skywalks, and the high-altitude stillness of Gurudongmar Lake.',
    permitTruth:
      'Protected Area Permits (PAP) apply to North Sikkim, Tsomgo Lake, and Nathula Pass (Indian citizens only; Nathula closed on Mondays, subject to weather and Army clearance). Foreign nationals require a free Sikkim ILP.',
    image: '/images/himalayas/sikkim.jpg',
    glow: 'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(164,198,214,0.18), transparent 72%)',
    destinationHref: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    packageHref: '/packages/gangtok-lachung-lachen'
  },
  {
    index: '03',
    shortLabel: 'Old Silk Route',
    name: 'Zuluk & The Old Silk Route',
    territory: 'East Sikkim High Corridor',
    altitude: '2,865 M — 4,000 M',
    peakMeters: 4000,
    gateway: '4.5 – 5 hrs via Rongli from IXB / NJP',
    story:
      'The historic 32-hairpin trade ascent through Lungthung, Thambi View Point, and Kupup Lake—a quieter, deeply atmospheric alternative to mainstream circuits.',
    permitTruth:
      'East Sikkim Silk Route permits are issued via Rongli SDPO with valid photo ID and passport photographs, coordinated in advance by our Bagdogra desk.',
    image: '/images/himalayas/zuluk.jpg',
    glow: 'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(214,152,82,0.16), transparent 72%)',
    destinationHref: '/destinations/zuluk-silk-route-adventure-himalayan-views',
    packageHref: '/packages/zuluk-silk-route-3n-4d'
  },
  {
    index: '04',
    shortLabel: 'Royal Bhutan',
    name: 'The Kingdom of Bhutan',
    territory: 'Phuentsholing · Thimphu · Paro · Punakha',
    altitude: '298 M — 3,120 M',
    peakMeters: 3120,
    gateway: '4 hrs overland to Phuentsholing from IXB',
    story:
      'Overland crossings from North Bengal into cypress-scented valleys, cliffside Paro Taktsang (Tiger\'s Nest), Dochula\'s 108 chortens, and riverside Punakha Dzong.',
    permitTruth:
      'Nationality-dependent official Sustainable Development Fee (SDF) and Entry Permit / Visa requirements apply under Royal Government of Bhutan rules and are guided prior to transit.',
    image: '/images/himalayas/bhutan.jpg',
    glow: 'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(200,90,50,0.16), transparent 72%)',
    destinationHref: '/destinations/thimphu-paro-punakha',
    packageHref: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d'
  },
  {
    index: '05',
    shortLabel: 'Dooars & NE',
    name: 'Dooars & Northeast Frontiers',
    territory: 'Jaldapara · Gorumara · Assam · Meghalaya · Arunachal',
    altitude: '180 M — 3,000 M',
    peakMeters: 3000,
    gateway: '2 hrs to Dooars from IXB / NJP',
    story:
      'Emerald sal forests and one-horned rhino grasslands in the foothills, extending eastward into Meghalaya\'s living root bridges, Assam\'s river plains, and Arunachal\'s alpine passes.',
    permitTruth:
      'Arunachal Pradesh requires an Inner Line Permit (ILP) for Indian citizens and PAP for foreign nationals; Dooars jungle safaris follow Forest Department slot rules.',
    image: '/images/himalayas/dooars.jpg',
    glow: 'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(92,148,110,0.18), transparent 72%)',
    destinationHref: '/destinations/dooars-the-gateway-to-wildlife',
    packageHref: '/packages/dooars-tour-package-3n-4d'
  }
];

/**
 * Act III — Wave 11 Spatial Corridor Folio.
 * Features synchronized ambient regional wash, sculpted SVG ascent contour from IXB (126 M),
 * mobile quick-select corridor strip, and expandable architectural rows.
 */
export const RegionalAtlasNarrative: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);
  const activeCorridor = CORRIDORS[openIdx >= 0 ? openIdx : 0];

  return (
    <section
      aria-label="Five Corridors We Know By Heart"
      className="relative bg-[#080C0E] text-[#FAF8F3] py-20 sm:py-28 border-b border-[#B88B4A]/22 overflow-hidden"
    >
      {/* Synchronized Regional Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="hm-ambient-wash absolute inset-0 pointer-events-none"
        style={{ background: activeCorridor.glow }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-[#FAF8F3]/14">
          <div>
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#B88B4A]">
              <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
              Regional Fluency · Five Corridors
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#FAF8F3] mt-2 leading-[1.03]">
              The terrain we know <em className="italic text-[#E9D7B7]">by heart.</em>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#FAF8F3]/74 max-w-lg font-light leading-relaxed">
            Every region we operate in sits within direct overland reach of our Bagdogra (IXB) hub. Select a corridor to inspect its ascent profile, transit rhythm, and official permit reality.
          </p>
        </div>

        {/* Mobile Quick-Corridor Selector Strip (< md) */}
        <div className="md:hidden mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CORRIDORS.map((corridor, idx) => {
            const isSelected = openIdx === idx;
            return (
              <button
                key={corridor.index}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  setOpenIdx(idx);
                }}
                aria-pressed={isSelected}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-mono-tech text-[10.5px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-md'
                    : 'bg-[#121D19] text-[#FAF8F3]/75 border border-[#FAF8F3]/14'
                }`}
              >
                {corridor.index} · {corridor.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="mt-4 md:mt-0 divide-y divide-[#FAF8F3]/14 border-b border-[#FAF8F3]/14">
          {CORRIDORS.map((corridor, idx) => {
            const isOpen = openIdx === idx;
            const normPeak = Math.min(1, corridor.peakMeters / 5600);
            const summitY = Math.round(52 - normPeak * 38);

            return (
              <div key={corridor.index} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => {
                    triggerTactileFeedback('light');
                    setOpenIdx(isOpen ? -1 : idx);
                  }}
                  aria-expanded={isOpen}
                  aria-controls={`corridor-panel-${corridor.index}`}
                  className="w-full text-left flex items-center justify-between gap-4 group cursor-pointer py-1"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6 min-w-0">
                    <span className="font-mono-tech text-xs text-[#C85A32] font-semibold shrink-0">
                      {corridor.index}
                    </span>
                    <span className="font-serif-display text-2xl sm:text-3xl lg:text-4xl font-light text-[#FAF8F3] group-hover:text-[#E9D7B7] transition-colors truncate">
                      {corridor.name}
                    </span>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FAF8F3]/52 hidden lg:inline truncate">
                      {corridor.territory}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B88B4A] hidden sm:inline">
                      {corridor.altitude}
                    </span>
                    <span className="inline-flex items-center justify-center w-9 h-9 min-w-[40px] min-h-[40px] rounded-full bg-[#080C0E]/75 hover:bg-[#C85A32] border border-[#FAF8F3]/18 text-[#FAF8F3] text-sm transition-colors cursor-pointer">
                      {isOpen ? <Minus className="w-4.5 h-4.5" /> : <Plus className="w-4.5 h-4.5" />}
                    </span>
                  </div>
                </button>
                <div
                  id={`corridor-panel-${corridor.index}`}
                  role="region"
                  aria-label={`${corridor.name} details`}
                  className="hm-folio-panel"
                  data-open={isOpen}
                >
                  <div>
                    <div className="pt-6 pb-3 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                      <div className="lg:col-span-5 space-y-3">
                        <div className="hm-reticle relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#B88B4A]/32 bg-[#162620] shadow-xl">
                          <img
                            src={corridor.image}
                            alt={`${corridor.name} — ${corridor.territory}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/82 via-transparent to-transparent" />
                          <span className="absolute bottom-3 left-3.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7]">
                            {corridor.gateway}
                          </span>
                        </div>

                        {/* Sculpted SVG Elevation Ascent Contour from IXB (126 M) */}
                        <div className="rounded-xl bg-[#0E1518] border border-[#FAF8F3]/12 px-3.5 py-2.5">
                          <div className="flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#FAF8F3]/68 mb-1.5">
                            <span className="inline-flex items-center gap-1.5">
                              <Mountain className="w-3 h-3 text-[#C85A32]" />
                              IXB (126 M) → Peak Ascent
                            </span>
                            <span className="text-[#E9D7B7]">{corridor.altitude}</span>
                          </div>
                          <svg
                            viewBox="0 0 360 58"
                            preserveAspectRatio="none"
                            className="w-full h-[46px]"
                            aria-hidden="true"
                          >
                            <defs>
                              <linearGradient id={`hm-elev-${corridor.index}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#B88B4A" stopOpacity="0.34" />
                                <stop offset="100%" stopColor="#080C0E" stopOpacity="0.02" />
                              </linearGradient>
                            </defs>
                            <line x1="0" y1="20" x2="360" y2="20" stroke="rgba(250,248,243,0.06)" strokeDasharray="3 4" />
                            <path
                              d={`M 0 50 C 80 48, 130 ${Math.round((50 + summitY) / 2)}, 225 ${summitY + 5} S 310 ${summitY}, 360 ${summitY + 3} L 360 58 L 0 58 Z`}
                              fill={`url(#hm-elev-${corridor.index})`}
                            />
                            <path
                              d={`M 0 50 C 80 48, 130 ${Math.round((50 + summitY) / 2)}, 225 ${summitY + 5} S 310 ${summitY}, 360 ${summitY + 3}`}
                              fill="none"
                              stroke="#E9D7B7"
                              strokeWidth="1.4"
                            />
                            <circle cx="8" cy="49" r="3" fill="#B88B4A" />
                            <circle cx="318" cy={summitY + 1} r="3.8" fill="#C85A32" stroke="#FAF8F3" strokeWidth="1.2" />
                          </svg>
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-5">
                        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#B88B4A]">
                          {corridor.territory}
                        </div>

                        <p className="text-base sm:text-lg text-[#FAF8F3]/86 font-light leading-relaxed">
                          {corridor.story}
                        </p>

                        <div className="p-4 rounded-2xl bg-[#121D19] border border-[#B88B4A]/28 text-xs sm:text-sm text-[#FAF8F3]/80 leading-relaxed">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A] block mb-1">
                            Verified Permit & Access Note
                          </span>
                          {corridor.permitTruth}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                          <Link
                            to={corridor.destinationHref}
                            onClick={() => triggerTactileFeedback('light')}
                            className="hm-bridge-card inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#080C0E]/75 hover:bg-[#C85A32] border border-[#FAF8F3]/18 text-[#FAF8F3] font-mono-tech text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            <MapPin className="w-4 h-4 text-[#B88B4A] shrink-0" />
                            <span>Explore Territory</span>
                          </Link>
                          <Link
                            to={corridor.packageHref}
                            onClick={() => triggerTactileFeedback('light')}
                            className="hm-bridge-card inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#162620]/90 hover:bg-[#1E332B] border border-[#B88B4A]/40 text-[#FAF8F3] font-mono-tech text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            <Compass className="w-4 h-4 text-[#C85A32] shrink-0" />
                            <span>View Circuit</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};