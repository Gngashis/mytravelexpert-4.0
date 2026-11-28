import React, { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Compass, Globe as GlobeIcon } from 'lucide-react';
import { getImageMeta } from '../../seo/routeMeta';

const EasternHimalayasMap = React.lazy(() =>
  import('../motionsites/EasternHimalayasMap').then((m) => ({ default: m.EasternHimalayasMap }))
);
const HimalayanGatewayGlobe = React.lazy(() =>
  import('../motionsites/HimalayanGatewayGlobe').then((m) => ({
    default: m.HimalayanGatewayGlobe
  }))
);

interface AscentStage {
  id: string;
  elevation: string;
  bandLabel: string;
  title: string;
  narrative: string;
  gatewayNote: string;
  image: string;
  routePath: string;
  routeLabel: string;
  svgX: number;
  svgY: number;
}

const ASCENT_STAGES: AscentStage[] = [
  {
    id: 'gateway',
    elevation: '126 m',
    bandLabel: 'Stage 01 · Foothill Gateway',
    title: 'Bagdogra, NJP & the Dooars Sal Forests',
    narrative:
      'Every journey begins on the plains at Bagdogra Airport (IXB) and New Jalpaiguri (NJP), where our dedicated hill chauffeurs meet your arrival and guide the first ascent along the Teesta River corridor or east into the rhino sanctuaries of Dooars.',
    gatewayNote: 'Direct IXB / NJP Reception · 12 India & 5 Bhutan Fleet Vehicles',
    image: '/images/himalayas/dooars.jpg',
    routePath: '/destinations/dooars-the-gateway-to-wildlife',
    routeLabel: 'Explore Dooars Corridor',
    svgX: 34,
    svgY: 74
  },
  {
    id: 'ridges',
    elevation: '2,042 — 2,150 m',
    bandLabel: 'Stage 02 · Tea Ridges & Monasteries',
    title: 'Darjeeling, Kalimpong & Pelling',
    narrative:
      'Climb into misty cryptomeria pine forests, century-old tea gardens, and the UNESCO Darjeeling Himalayan Railway. From Tiger Hill and Pelling’s Pemayangtse ridge, Mount Kanchenjunga dominates the dawn horizon.',
    gatewayNote: 'Ideal Leisure Elevation · Contracted Partner Stays in Gangtok, Darjeeling & Pelling',
    image: '/images/himalayas/darjeeling_train.jpg',
    routePath: '/destinations/darjeeling-queen-of-the-himalayas',
    routeLabel: 'Explore Darjeeling & Pelling',
    svgX: 160,
    svgY: 44
  },
  {
    id: 'passes',
    elevation: '3,120 — 4,310 m',
    bandLabel: 'Stage 03 · High Passes & Kingdoms',
    title: 'Zuluk’s 32 Hairpins, North Sikkim & Bhutan',
    narrative:
      'Ascend the historic Old Silk Route switchbacks, glacial valleys of Lachung and Tsomgo, or cross Phuentsholing into the Kingdom of Bhutan toward Paro Taktsang—with local Inner Line Permits and Bhutan entry protocols handled by our desk.',
    gatewayNote: 'Permits Coordinated Locally · Paced Around Real Mountain Road Conditions',
    image: '/images/himalayas/zuluk.jpg',
    routePath: '/destinations/zuluk-silk-route-adventure-himalayan-views',
    routeLabel: 'Explore Zuluk & High Passes',
    svgX: 286,
    svgY: 16
  }
];

export const HimalayanAscentChapter: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [atlasMode, setAtlasMode] = useState<'none' | 'atlas' | 'globe'>('none');

  const stage = ASCENT_STAGES[activeIdx];
  const imgMeta = getImageMeta(stage.image);

  return (
    <section
      id="ascent-story"
      aria-label="Eastern Himalayan Vertical Ascent Story"
      className="scroll-mt-20 py-16 sm:py-24 lg:py-28 bg-[#070A09] text-[#F8F7F4] border-y border-[#F8F7F4]/12"
    >
      <div className="ml-container">
        {/* Top Row with Explicit Skip Control */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#F8F7F4]/14">
          <div className="max-w-2xl">
            <p className="ml-kicker-dark mb-2.5">
              Chapter III · Vertical Geography · 126 m to 4,310 m+
            </p>
            <h2 className="ml-serif text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.04] text-[#F8F7F4]">
              How the Eastern Himalayas unfold in altitude.
            </h2>
          </div>

          <a
            href="#stays"
            className="ml-mono text-xs uppercase tracking-[0.14em] text-[#F8F7F4]/70 hover:text-[#E2B974] inline-flex items-center gap-1.5 min-h-[44px] self-start md:self-auto transition-colors"
          >
            <span>Skip to Partner Stays</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Focused 3-Stage Interactive Ascent Theater (No Forced 6-Screen Scroll Lock) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mt-10">
          {/* Left 5 Columns: Interactive Elevation Selector + Narrative */}
          <div className="lg:col-span-5 space-y-6">
            {/* Compact Elevation Profile SVG */}
            <div className="p-4 rounded-xl bg-[#0E1412] border border-[#F8F7F4]/12">
              <div className="flex items-center justify-between ml-mono text-[11px] uppercase tracking-[0.14em] text-[#8FA8A1] mb-2">
                <span>Elevation Curve</span>
                <span className="text-[#E2B974] font-semibold">{stage.elevation}</span>
              </div>
              <svg
                viewBox="0 0 320 90"
                className="w-full h-20"
                role="img"
                aria-label={`Elevation curve highlighting ${stage.title} at ${stage.elevation}`}
              >
                <path
                  d="M12 78 C 70 76, 110 52, 160 44 C 215 35, 248 22, 308 14"
                  fill="none"
                  stroke="rgba(200,155,84,0.45)"
                  strokeWidth="2"
                />
                {ASCENT_STAGES.map((st, idx) => {
                  const isSelected = idx === activeIdx;
                  return (
                    <g
                      key={st.id}
                      onClick={() => setActiveIdx(idx)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={st.svgX}
                          cy={st.svgY}
                          r={13}
                          fill="rgba(226,185,116,0.22)"
                        />
                      )}
                      <circle
                        cx={st.svgX}
                        cy={st.svgY}
                        r={isSelected ? 7 : 5}
                        fill={isSelected ? '#E2B974' : '#0E1412'}
                        stroke={isSelected ? '#F8F7F4' : '#8FA8A1'}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Stage Buttons */}
            <div className="space-y-2.5" role="tablist" aria-label="Ascent elevation stages">
              {ASCENT_STAGES.map((st, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0E1412] border-[#E2B974] text-[#F8F7F4] shadow-lg'
                        : 'bg-transparent border-[#F8F7F4]/12 text-[#F8F7F4]/70 hover:border-[#8FA8A1]/50 hover:text-[#F8F7F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 ml-mono text-[11px] uppercase tracking-[0.12em]">
                      <span className={isSelected ? 'text-[#8FA8A1]' : 'text-[#F8F7F4]/55'}>
                        {st.bandLabel}
                      </span>
                      <span className={isSelected ? 'text-[#E2B974] font-semibold' : ''}>
                        {st.elevation}
                      </span>
                    </div>
                    <div className="ml-serif text-xl sm:text-2xl mt-1">{st.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Columns: Active Cinema Frame & Story Detail */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#F8F7F4]/14 bg-[#0E1412] shadow-2xl">
              <img
                key={stage.image}
                src={stage.image}
                alt={`${stage.title} — ${imgMeta.imageAlt}`}
                width={imgMeta.imageWidth}
                height={imgMeta.imageHeight}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover atelier-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070A09]/90 via-[#070A09]/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="ml-mono text-[11px] uppercase tracking-[0.16em] text-[#E2B974] block">
                    {stage.elevation}
                  </span>
                  <h3 className="ml-serif text-2xl sm:text-3xl text-[#F8F7F4]">{stage.title}</h3>
                </div>
                <Link
                  to={stage.routePath}
                  className="ml-btn-alpenglow text-xs py-2.5 px-4 min-h-[44px]"
                >
                  <span>{stage.routeLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <p className="text-[15.5px] sm:text-base text-[#F8F7F4]/82 leading-relaxed font-light">
              {stage.narrative}
            </p>
            <p className="ml-mono text-xs text-[#8FA8A1] uppercase tracking-[0.1em]">
              {stage.gatewayNote}
            </p>
          </div>
        </div>

        {/* On-Demand 3D Atlas & Feeder Corridor Radar (Lazy-Loaded — Zero Initial Paint Tax) */}
        <div
          id="himalayan-route-atlas"
          className="mt-14 pt-10 border-t border-[#F8F7F4]/14"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="ml-kicker-dark mb-1">Interactive 3D Cartography · Optional Module</p>
              <h3 className="ml-serif text-2xl sm:text-3xl text-[#F8F7F4]">
                Explore the 3D Himalayan Route Atlas &amp; Gateway Radar
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={atlasMode === 'atlas'}
                onClick={() => setAtlasMode((m) => (m === 'atlas' ? 'none' : 'atlas'))}
                className={`ml-btn-outline-dark ${
                  atlasMode === 'atlas' ? 'border-[#E2B974] bg-[#E2B974]/20 text-[#F8F7F4]' : ''
                }`}
              >
                <Compass className="w-4 h-4 text-[#E2B974]" />
                <span>{atlasMode === 'atlas' ? 'Hide 3D Route Atlas' : 'Launch 3D Route Atlas'}</span>
              </button>
              <button
                type="button"
                aria-pressed={atlasMode === 'globe'}
                onClick={() => setAtlasMode((m) => (m === 'globe' ? 'none' : 'globe'))}
                className={`ml-btn-outline-dark ${
                  atlasMode === 'globe' ? 'border-[#8FA8A1] bg-[#8FA8A1]/20 text-[#F8F7F4]' : ''
                }`}
              >
                <GlobeIcon className="w-4 h-4 text-[#8FA8A1]" />
                <span>{atlasMode === 'globe' ? 'Hide Corridor Radar' : 'Launch Corridor Radar'}</span>
              </button>
            </div>
          </div>

          {atlasMode !== 'none' && (
            <div className="mt-6 rounded-2xl overflow-hidden border border-[#F8F7F4]/15 bg-[#0E1412] p-3 sm:p-5 min-h-[460px]">
              <Suspense
                fallback={
                  <div className="h-[460px] flex flex-col items-center justify-center gap-3 ml-mono text-xs text-[#F8F7F4]/70">
                    <div className="w-7 h-7 rounded-full border-2 border-[#E2B974] border-t-transparent animate-spin" />
                    <span>Loading Eastern Himalayas 3D Telemetry…</span>
                  </div>
                }
              >
                {atlasMode === 'atlas' ? <EasternHimalayasMap /> : <HimalayanGatewayGlobe />}
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
