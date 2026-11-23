import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface RegionalCorridor {
  index: string;
  name: string;
  territory: string;
  altitude: string;
  gateway: string;
  story: string;
  permitTruth: string;
  image: string;
  destinationHref: string;
  packageHref: string;
}

const CORRIDORS: RegionalCorridor[] = [
  {
    index: '01',
    name: 'Darjeeling, Kurseong & Mirik',
    territory: 'West Bengal Tea Hills',
    altitude: '1,458 M — 2,590 M',
    gateway: '2.5 – 3 hrs from Bagdogra (IXB)',
    story:
      'First-flush tea slopes, heritage railway loops at Batasia, and Kanchenjunga dawn light from Tiger Hill—best experienced without rushing the afternoon mist.',
    permitTruth: 'No special entry permit required for Indian or foreign visitors in Darjeeling, Kurseong, Kalimpong, or Mirik.',
    image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    destinationHref: '/destinations/darjeeling-queen-of-the-himalayas',
    packageHref: '/packages/darjeeling-4n-5d'
  },
  {
    index: '02',
    name: 'Sikkim & The High North',
    territory: 'Gangtok · Lachung · Lachen · Pelling',
    altitude: '1,650 M — 5,430 M',
    gateway: '4.5 hrs to Gangtok from IXB / NJP',
    story:
      'Monasteries draped in prayer flags, rhododendron valleys in Yumthang, West Sikkim Kanchenjunga skywalks, and the high-altitude stillness of Gurudongmar Lake.',
    permitTruth:
      'Protected Area Permits (PAP) apply to North Sikkim, Tsomgo Lake, and Nathula Pass (Indian citizens only; Nathula closed on Mondays, subject to weather and Army clearance). Foreign nationals require a free Sikkim ILP.',
    image: '/images/himalayas/sikkim.jpg',
    destinationHref: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    packageHref: '/packages/gangtok-lachung-lachen'
  },
  {
    index: '03',
    name: 'Zuluk & The Old Silk Route',
    territory: 'East Sikkim High Corridor',
    altitude: '2,865 M — 4,000 M',
    gateway: '4.5 – 5 hrs via Rongli from IXB / NJP',
    story:
      'The historic 32-hairpin trade ascent through Lungthung, Thambi View Point, and Kupup Lake—a quieter, deeply atmospheric alternative to mainstream circuits.',
    permitTruth:
      'East Sikkim Silk Route permits are issued via Rongli SDPO with valid photo ID and passport photographs, coordinated in advance by our Bagdogra desk.',
    image: '/images/himalayas/zuluk.jpg',
    destinationHref: '/destinations/zuluk-silk-route-adventure-himalayan-views',
    packageHref: '/packages/zuluk-silk-route-3n-4d'
  },
  {
    index: '04',
    name: 'The Kingdom of Bhutan',
    territory: 'Phuentsholing · Thimphu · Paro · Punakha',
    altitude: '298 M — 3,120 M',
    gateway: '4 hrs overland to Phuentsholing from IXB',
    story:
      'Overland crossings from North Bengal into cypress-scented valleys, cliffside Paro Taktsang (Tiger’s Nest), Dochula’s 108 chortens, and riverside Punakha Dzong.',
    permitTruth:
      'Nationality-dependent official Sustainable Development Fee (SDF) and Entry Permit / Visa requirements apply under Royal Government of Bhutan rules and are guided prior to transit.',
    image: '/images/himalayas/bhutan.jpg',
    destinationHref: '/destinations/thimphu-paro-punakha',
    packageHref: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d'
  },
  {
    index: '05',
    name: 'Dooars & Northeast Frontiers',
    territory: 'Jaldapara · Gorumara · Assam · Meghalaya · Arunachal',
    altitude: '180 M — 3,000 M',
    gateway: '2 hrs to Dooars from IXB / NJP',
    story:
      'Emerald sal forests and one-horned rhino grasslands in the foothills, extending eastward into Meghalaya’s living root bridges, Assam’s river plains, and Arunachal’s alpine passes.',
    permitTruth:
      'Arunachal Pradesh requires an Inner Line Permit (ILP) for Indian citizens and PAP for foreign nationals; Dooars jungle safaris follow Forest Department slot rules.',
    image: '/images/himalayas/dooars.jpg',
    destinationHref: '/destinations/dooars-the-gateway-to-wildlife',
    packageHref: '/packages/dooars-tour-package-3n-4d'
  }
];

/**
 * Act III — Interactive Editorial Folio Index of the 5 Eastern Himalayan Corridors.
 * Replaces generic feature grids with tactile, expandable architectural rows.
 */
export const RegionalAtlasNarrative: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section
      aria-label="Five Corridors We Know By Heart"
      className="bg-[#080C0E] text-[#FAF8F3] py-20 sm:py-28 border-b border-[#B88B4A]/22"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#FAF8F3]/14">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#B88B4A]">
              Regional Fluency · Five Corridors
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#FAF8F3] mt-2 leading-[1.03]">
              The terrain we know <em className="italic text-[#E9D7B7]">by heart.</em>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#FAF8F3]/72 max-w-lg font-light leading-relaxed">
            Every region we operate in sits within direct overland reach of our Bagdogra (IXB) hub. Select a corridor to inspect its elevation, transit rhythm, and official permit reality.
          </p>
        </div>

        <div className="divide-y divide-[#FAF8F3]/14 border-b border-[#FAF8F3]/14">
          {CORRIDORS.map((corridor, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={corridor.index} className="py-5 sm:py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    triggerTactileFeedback('light');
                    setOpenIdx(isOpen ? -1 : idx);
                  }}
                  className="w-full text-left flex items-center justify-between gap-4 group cursor-pointer py-1"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 min-w-0">
                    <span className="font-mono-tech text-xs text-[#C85A32] font-semibold shrink-0">
                      {corridor.index}
                    </span>
                    <span
                      className={`font-serif-display text-2xl sm:text-4xl font-light transition-colors ${
                        isOpen ? 'text-[#E9D7B7]' : 'text-[#FAF8F3] group-hover:text-[#E9D7B7]'
                      }`}
                    >
                      {corridor.name}
                    </span>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FAF8F3]/52 hidden md:inline">
                      {corridor.territory}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden sm:inline font-mono-tech text-xs text-[#B88B4A]">
                      {corridor.altitude}
                    </span>
                    <span
                      className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                        isOpen
                          ? 'bg-[#C85A32] border-[#C85A32] text-[#FAF8F3]'
                          : 'border-[#FAF8F3]/22 text-[#FAF8F3]/75 group-hover:border-[#B88B4A]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </div>
                </button>

                <div className="hm-folio-panel" data-open={isOpen}>
                  <div>
                    <div className="pt-6 pb-3 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                      <div className="lg:col-span-5 relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#B88B4A]/30 bg-[#162620]">
                        <img
                          src={corridor.image}
                          alt={`${corridor.name} — ${corridor.territory}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/75 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 font-mono-tech text-[10px] uppercase tracking-wider text-[#E9D7B7]">
                          {corridor.gateway}
                        </span>
                      </div>

                      <div className="lg:col-span-7 space-y-5">
                        <p className="text-base sm:text-lg text-[#FAF8F3]/85 font-light leading-relaxed">
                          {corridor.story}
                        </p>

                        <div className="p-4 rounded-2xl bg-[#121D19] border border-[#B88B4A]/25 text-xs sm:text-sm text-[#FAF8F3]/78 leading-relaxed">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A] block mb-1">
                            Verified Permit &amp; Access Note
                          </span>
                          {corridor.permitTruth}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <Link
                            to={corridor.destinationHref}
                            onClick={() => triggerTactileFeedback('light')}
                            className="cc-btn-vermilion px-5 py-2.5 font-mono-tech text-xs uppercase"
                          >
                            <span>Territory Dossier</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            to={corridor.packageHref}
                            onClick={() => triggerTactileFeedback('light')}
                            className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#FAF8F3]/22 hover:border-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider text-[#FAF8F3] inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>View Signature Circuit</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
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
