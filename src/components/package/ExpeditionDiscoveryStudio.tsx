import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Mountain,
  Compass,
  MapPin,
  ShieldCheck,
  Car,
  Layers,
  ArrowUpRight,
  X,
  Plus,
  Check,
  RotateCcw,
  Sparkles,
  Calendar,
  Clock,
  Utensils,
  ChevronRight,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import {
  PACKAGES,
  TourPackage
} from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

export type TerrainStratum =
  | 'all'
  | 'high-alpine'
  | 'cloudline-ridges'
  | 'royal-bhutan'
  | 'wildlife-foothills';

export type PaceFilter = 'all' | 'easy' | 'moderate' | 'hard';

interface StratumOption {
  id: TerrainStratum;
  label: string;
  badge: string;
  elevation: string;
  description: string;
}

const STRATA_OPTIONS: StratumOption[] = [
  {
    id: 'all',
    label: 'All 16 Horizons',
    badge: '16 Circuits',
    elevation: '126 M — 5,430 M',
    description: 'Complete Eastern Himalayan expedition catalogue across Sikkim, Darjeeling, Bhutan & Dooars terai.'
  },
  {
    id: 'high-alpine',
    label: 'High Alpine Passes',
    badge: '5 Circuits · > 3,000 M',
    elevation: '3,000 M — 5,430 M',
    description: 'Glacial lakes, sacred Tibetan plateaus, and 32 Silk Route hairpin curves across North & East Sikkim.'
  },
  {
    id: 'cloudline-ridges',
    label: 'Cloudline Tea Ridges',
    badge: '6 Circuits · 1,500–2,500 M',
    elevation: '1,500 M — 2,590 M',
    description: 'Historic colonial hill stations, Kanchenjunga dawn balconies, and misty tea estates.'
  },
  {
    id: 'royal-bhutan',
    label: 'Kingdom of Bhutan',
    badge: '3 Circuits · Dzongs & Passes',
    elevation: '1,250 M — 3,120 M',
    description: 'Vajrayana Buddhist heritage, Dochula 108 memorial chortens, and cliffside Tiger’s Nest monastery.'
  },
  {
    id: 'wildlife-foothills',
    label: 'Wildlife Corridors',
    badge: '2 Circuits · < 500 M',
    elevation: '90 M — 450 M',
    description: 'Dense sub-Himalayan sal forests, one-horned rhino sanctuaries, and Brahmaputra terai rivers.'
  }
];

export const getPackageTerrainStratum = (pkg: TourPackage): TerrainStratum => {
  const dest = pkg.destination.toLowerCase();
  const name = pkg.name.toLowerCase();
  const slug = pkg.slug.toLowerCase();

  if (dest.includes('bhutan') || name.includes('bhutan') || slug.includes('bhutan')) {
    return 'royal-bhutan';
  }
  if (dest.includes('dooars') || name.includes('dooars') || slug.includes('dooars')) {
    return 'wildlife-foothills';
  }
  if (
    dest.includes('lachen') ||
    dest.includes('lachung') ||
    name.includes('alpine') ||
    name.includes('nathan') ||
    name.includes('natu') ||
    name.includes('nathu') ||
    name.includes('zuluk') ||
    slug.includes('zuluk') ||
    slug.includes('lachen') ||
    slug.includes('lachung') ||
    slug.includes('nathu')
  ) {
    return 'high-alpine';
  }
  return 'cloudline-ridges';
};

export const getPackagePeakAltitude = (pkg: TourPackage): { label: string; meters: number } => {
  const slug = pkg.slug.toLowerCase();
  const name = pkg.name.toLowerCase();

  if (slug.includes('lachen') || name.includes('alpine odyssey') || name.includes('lachen')) {
    return { label: '5,430 M · Gurudongmar Lake', meters: 5430 };
  }
  if (slug.includes('nathu') || name.includes('nathu la')) {
    return { label: '4,310 M · Nathula Pass', meters: 4310 };
  }
  if (slug.includes('zuluk') || name.includes('silk route') || name.includes('zuluk')) {
    return { label: '3,810 M · Kupup / 2,865 M Zuluk', meters: 3810 };
  }
  if (slug.includes('bhutan') || name.includes('bhutan')) {
    return { label: '3,120 M · Paro Taktsang Tiger’s Nest', meters: 3120 };
  }
  if (slug.includes('darjeeling') || name.includes('tiger hill')) {
    return { label: '2,590 M · Tiger Hill Observatory', meters: 2590 };
  }
  if (slug.includes('pelling') || name.includes('pelling')) {
    return { label: '2,150 M · Pelling Skywalk Ridge', meters: 2150 };
  }
  if (slug.includes('kalimpong') || name.includes('kalimpong')) {
    return { label: '1,250 M · Deolo Hill Lookout', meters: 1250 };
  }
  if (slug.includes('gangtok') || name.includes('gangtok')) {
    return { label: '1,650 M · Enchey Monastery Ridge', meters: 1650 };
  }
  if (slug.includes('dooars') || name.includes('dooars')) {
    return { label: '126 M · Jaldapara Riverine Plain', meters: 126 };
  }
  return { label: '2,042 M · Eastern Ridge Transect', meters: 2042 };
};

export const getPackageTransitStandards = (pkg: TourPackage): {
  gateway: string;
  vehicle: string;
  permits: string;
} => {
  const stratum = getPackageTerrainStratum(pkg);
  const slug = pkg.slug.toLowerCase();

  if (stratum === 'royal-bhutan') {
    return {
      gateway: 'Bagdogra (IXB) → Phuentsholing Land Gate or Paro (PBH)',
      vehicle: 'Dedicated Tourist Chauffeur SUV / Coaster Coach',
      permits: 'Bhutan Entry Permit & SDF (Nu 1,200/day Indian nationals)'
    };
  }
  if (stratum === 'high-alpine') {
    return {
      gateway: 'Bagdogra (IXB) → Sevoke Corridor → Rangpo PAP Checkpoint',
      vehicle: 'Dedicated 4x4 Hill Vehicle (Bolero/Scorpio/Innova)',
      permits: 'Protected Area Permit (PAP) mandatory; original photo ID required'
    };
  }
  if (stratum === 'wildlife-foothills') {
    return {
      gateway: 'Bagdogra (IXB) / NJP Railway → Sevoke Road → Dooars Terai',
      vehicle: 'Dedicated AC Chauffeur Sedan / SUV + 4x4 Safari Gypsy',
      permits: 'Forest Department Safari Entry Gate Passes'
    };
  }
  return {
    gateway: 'Bagdogra (IXB) / NJP Railway → Matigara / NH110 Hill Cart Road',
    vehicle: 'Dedicated Hill Chauffeur SUV (Innova Crysta / Xylo / Ertiga)',
    permits: 'Standard Domestic Entry (No Protected Area Permit needed for Darjeeling)'
  };
};

interface ExpeditionDiscoveryStudioProps {
  selectedSlugs: string[];
  onTogglePackage: (slug: string) => void;
  onClearAll: () => void;
}

export const ExpeditionDiscoveryStudio: React.FC<ExpeditionDiscoveryStudioProps> = ({
  selectedSlugs,
  onTogglePackage,
  onClearAll
}) => {
  const [activeStratum, setActiveStratum] = useState<TerrainStratum>('all');
  const [activePace, setActivePace] = useState<PaceFilter>('all');
  const [showMatrixOnly, setShowMatrixOnly] = useState(false);

  const activeStratumMeta = useMemo(() => {
    return STRATA_OPTIONS.find((s) => s.id === activeStratum) || STRATA_OPTIONS[0];
  }, [activeStratum]);

  const filteredPackages = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      // Stratum filter
      if (activeStratum !== 'all') {
        const pkgStratum = getPackageTerrainStratum(pkg);
        if (pkgStratum !== activeStratum) return false;
      }
      // Pace filter
      if (activePace !== 'all') {
        const diff = (pkg.difficulty || '').toLowerCase();
        if (activePace === 'easy' && diff !== 'easy') return false;
        if (activePace === 'moderate' && diff !== 'moderate') return false;
        if (activePace === 'hard' && diff !== 'hard') return false;
      }
      return true;
    });
  }, [activeStratum, activePace]);

  const comparedPackages = useMemo(() => {
    return selectedSlugs
      .map((s) => PACKAGES.find((p) => p.slug.toLowerCase() === s.toLowerCase()))
      .filter(Boolean) as TourPackage[];
  }, [selectedSlugs]);

  const handleStratumChange = (id: TerrainStratum) => {
    triggerTactileFeedback('light');
    setActiveStratum(id);
  };

  const handlePaceChange = (pace: PaceFilter) => {
    triggerTactileFeedback('light');
    setActivePace(pace);
  };

  const resetFilters = () => {
    triggerTactileFeedback('light');
    setActiveStratum('all');
    setActivePace('all');
  };

  return (
    <section
      id="choose-your-expedition"
      aria-label="Choose Your Expedition Interactive Discovery Studio"
      className="mt-14 mb-20 rounded-[32px] bg-[#0E1318] text-[#F4F0E8] border border-[#B88B4A]/35 shadow-2xl overflow-hidden p-6 sm:p-10 lg:p-12 relative"
    >
      {/* Ambient Radial Lighting & Grain */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#B88B4A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-[#C85A32]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Stage */}
      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-[#162620]/90 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E9D7B7] font-semibold">
              TASK 2 · INTERACTIVE EXPEDITION DISCOVERY STUDIO
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#F4F0E8]/70">
            <span>Selected for Comparison:</span>
            <span
              className={`px-2.5 py-1 rounded-full font-bold ${
                selectedSlugs.length > 0
                  ? 'bg-[#B88B4A] text-white'
                  : 'bg-white/10 text-[#F4F0E8]/50'
              }`}
            >
              {selectedSlugs.length} / 3 Circuits
            </span>
            {selectedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  onClearAll();
                }}
                className="hover:text-[#C85A32] underline ml-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-light text-[#F4F0E8] leading-tight">
              Choose Your Expedition <em className="italic text-[#E9D7B7]">Horizon.</em>
            </h2>
            <p className="text-sm sm:text-base text-[#F4F0E8]/85 max-w-2xl leading-relaxed font-light">
              Explore authentic circuits across Sikkim, Darjeeling, Bhutan and the Dooars foothills.
              Filter by altitude strata, compare up to three journeys side-by-side, or configure a bespoke
              Himalayan crossing directly with our Bagdogra operations desk.
            </p>
          </div>

          <div className="lg:col-span-4 bg-[#162620]/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2.5">
            <div className="text-xs font-mono-tech space-y-1.5">
              <div className="flex items-center justify-between text-[#E9D7B7]">
                <span className="flex items-center gap-1.5">
                  <Mountain className="w-4 h-4 text-[#C85A32]" />
                  <span>Active Stratum:</span>
                </span>
                <strong className="text-right">{activeStratumMeta.elevation}</strong>
              </div>
              <p className="text-[11px] text-[#F4F0E8]/75 leading-snug font-light">
                {activeStratumMeta.description}
              </p>
            </div>

            {comparedPackages.length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('confirm');
                  setShowMatrixOnly((prev) => !prev);
                }}
                className="w-full mt-2 cc-tactile-press px-4 py-2 rounded-xl bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showMatrixOnly ? 'Show All Circuits' : `View ${comparedPackages.length}-Way Comparison Matrix`}</span>
              </button>
            )}
          </div>
        </div>

        {/* Stratum Filter Pills */}
        <div className="pt-2 flex flex-wrap gap-2.5" role="group" aria-label="Filter expeditions by terrain stratum">
          {STRATA_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleStratumChange(opt.id)}
              aria-pressed={activeStratum === opt.id}
              className={`cc-tactile-press min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold flex items-center gap-2 ${
                activeStratum === opt.id
                  ? 'bg-[#C85A32] text-[#FAF8F3] border border-[#C85A32] shadow-md'
                  : 'bg-[#162620]/90 border border-white/15 text-[#F4F0E8]/80 hover:border-[#B88B4A] hover:text-[#FAF8F3]'
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full ${
                  activeStratum === opt.id ? 'bg-black/30 text-white' : 'bg-white/10 text-white/70'
                }`}
              >
                {opt.badge.split(' · ')[0]}
              </span>
            </button>
          ))}
        </div>

        {/* Pace Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono-tech">
          <span className="text-[#B88B4A] uppercase tracking-wider font-semibold mr-1">
            Expedition Tempo:
          </span>
          {[
            { id: 'all', label: 'All Tempos' },
            { id: 'easy', label: 'Gentle & Leisure (Easy)' },
            { id: 'moderate', label: 'Ridge Transects (Moderate)' },
            { id: 'hard', label: 'Alpine / Demanding (Hard)' }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePaceChange(p.id as PaceFilter)}
              aria-pressed={activePace === p.id}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activePace === p.id
                  ? 'bg-[#B88B4A] text-white font-bold shadow-xs'
                  : 'bg-white/5 border border-white/10 text-[#F4F0E8]/70 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-3 WAY COMPARISON MATRIX VIEW */}
      {comparedPackages.length >= 2 && (
        <div
          id="circuit-comparison-matrix"
          className="relative z-10 mt-10 pt-10 border-t border-[#B88B4A]/30 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-bold block">
                EXPEDITION COMPARISON MATRIX · {comparedPackages.length} CIRCUITS
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] font-light">
                Side-by-Side <em className="italic text-[#E9D7B7]">Circuit Analysis</em>
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  onClearAll();
                }}
                className="cc-tactile-press px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#F4F0E8] transition-colors cursor-pointer"
              >
                Clear Selection
              </button>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-${
              comparedPackages.length === 2 ? '2' : '3'
            } gap-6`}
          >
            {comparedPackages.map((pkg) => {
              const peakAlt = getPackagePeakAltitude(pkg);
              const transit = getPackageTransitStandards(pkg);
              const isSelected = selectedSlugs.includes(pkg.slug);

              return (
                <div
                  key={`matrix-card-${pkg.slug}`}
                  className="rounded-2xl bg-[#162620] border border-[#B88B4A]/40 overflow-hidden shadow-xl flex flex-col justify-between"
                >
                  {/* Photo Header */}
                  <div className="relative h-48 bg-black overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-[#162620]/40 to-transparent" />

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0E1318]/90 border border-white/20 font-mono-tech text-xs font-bold text-[#E9D7B7]">
                        {pkg.duration}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs font-bold">
                        {pkg.difficulty}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        triggerTactileFeedback('confirm');
                        onTogglePackage(pkg.slug);
                      }}
                      aria-label={`Remove ${pkg.name} from comparison`}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-[#C85A32] text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-3 left-3 right-3">
                      <h4 className="font-serif-display text-xl text-[#F4F0E8] leading-tight font-medium">
                        {pkg.name}
                      </h4>
                    </div>
                  </div>

                  {/* Matrix Dossier Specifications */}
                  <div className="p-5 space-y-4 flex-1">
                    {/* Peak Altitude & Strata */}
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono-tech text-[#B88B4A] uppercase tracking-wider font-semibold">
                        <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
                        <span>Peak Altitude Transect</span>
                      </div>
                      <div className="text-sm font-mono-tech font-bold text-[#FAF8F3]">
                        {peakAlt.label}
                      </div>
                      <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden mt-1.5">
                        <div
                          className="bg-gradient-to-r from-[#B88B4A] to-[#C85A32] h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.max(15, (peakAlt.meters / 5500) * 100))}%`
                          }}
                        />
                      </div>
                    </div>

                    {/* Stage Overview */}
                    <div className="space-y-1.5">
                      <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                        Route Stages ({pkg.days.length} Days):
                      </span>
                      <div className="space-y-1">
                        {pkg.days.slice(0, 4).map((d) => (
                          <div
                            key={d.day}
                            className="text-xs font-mono-tech text-[#F4F0E8]/85 flex items-start gap-1.5"
                          >
                            <span className="text-[#C85A32] font-bold shrink-0">D{d.day}:</span>
                            <span className="truncate">{d.title}</span>
                          </div>
                        ))}
                        {pkg.days.length > 4 && (
                          <span className="text-[11px] font-mono-tech text-[#F4F0E8]/60 italic block pl-5">
                            + {pkg.days.length - 4} additional mountain stages...
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Gateway & Vehicle */}
                    <div className="space-y-2 pt-2 border-t border-white/10 text-xs font-mono-tech">
                      <div className="flex items-start gap-2 text-[#F4F0E8]/85">
                        <Car className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                        <span><strong>Vehicle:</strong> {transit.vehicle}</span>
                      </div>
                      <div className="flex items-start gap-2 text-[#F4F0E8]/85">
                        <Compass className="w-3.5 h-3.5 text-[#C85A32] shrink-0 mt-0.5" />
                        <span><strong>Corridor:</strong> {transit.gateway}</span>
                      </div>
                      <div className="flex items-start gap-2 text-[#E9D7B7]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                        <span><strong>Permits:</strong> {transit.permits}</span>
                      </div>
                    </div>

                    {/* Stays & Meals */}
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono-tech text-[#FAF8F3]">
                      <span className="flex items-center gap-1.5">
                        <Utensils className="w-3.5 h-3.5 text-[#B88B4A]" />
                        <span>MAP Plan (Breakfast &amp; Dinner)</span>
                      </span>
                      <span className="text-[#B88B4A] font-semibold">Included</span>
                    </div>
                  </div>

                  {/* Matrix Actions */}
                  <div className="p-4 bg-[#0E1318] border-t border-white/10 flex items-center justify-between gap-3">
                    <Link
                      to={`/packages/${pkg.slug}`}
                      className="cc-tactile-press text-xs font-mono-tech uppercase font-semibold text-[#B88B4A] hover:text-[#C85A32] transition-colors flex items-center gap-1"
                    >
                      <span>Full Itinerary</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        openQuickEnquiry({
                          type: 'package',
                          title: pkg.name,
                          subtitle: `${pkg.duration} · ${pkg.destination}`,
                          priceLabel: 'Bespoke Quotation',
                          defaultDestination: pkg.destination
                        })
                      }
                      className="cc-tactile-press px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-sm"
                    >
                      Custom Quote
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CIRCUIT CARDS CATALOG GRID (when not restricted to matrix view) */}
      {!showMatrixOnly && (
        <div className="relative z-10 mt-10">
          <div className="flex items-center justify-between mb-6">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-semibold">
              Available Circuits in {activeStratumMeta.label} ({filteredPackages.length})
            </span>
            <span className="font-mono-tech text-xs text-[#F4F0E8]/70">
              Click &quot;+ Compare&quot; to inspect side-by-side
            </span>
          </div>

          {filteredPackages.length === 0 ? (
            /* Visually engaging empty state */
            <div className="p-12 text-center rounded-3xl bg-[#162620]/90 border border-white/10 space-y-4 max-w-xl mx-auto my-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#B88B4A]/20 border border-[#B88B4A]/40 flex items-center justify-center text-[#E9D7B7]">
                <Compass className="w-7 h-7" />
              </div>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">
                No Matching Horizons Found in This Stratum
              </h3>
              <p className="text-sm text-[#F4F0E8]/80 font-light leading-relaxed">
                There are no canonical circuits matching the selected tempo and terrain stratum.
                Reset your filter criteria or configure a bespoke cross-border itinerary with our Bagdogra desk.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cc-tactile-press px-5 py-2.5 rounded-full bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
                >
                  Reset Stratum Filters
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openQuickEnquiry({
                      type: 'custom',
                      title: 'Bespoke Multi-Hub Himalayan Circuit',
                      subtitle: 'Custom Expedition Architecture',
                      priceLabel: 'Direct Desk Quotation',
                      defaultDestination: 'Sikkim & Darjeeling'
                    })
                  }
                  className="cc-tactile-press px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#FAF8F3] font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer"
                >
                  Request Bespoke Route
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredPackages.map((pkg) => {
                const peakAlt = getPackagePeakAltitude(pkg);
                const isSelected = selectedSlugs.includes(pkg.slug);

                return (
                  <div
                    key={`discovery-${pkg.slug}`}
                    className="group rounded-3xl bg-[#162620] border border-white/10 hover:border-[#B88B4A]/60 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    {/* Visual Card Header */}
                    <div className="relative h-56 bg-black overflow-hidden">
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-black/30 to-black/30 pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#0E1318]/85 backdrop-blur-md border border-white/20 font-mono-tech text-xs font-semibold text-[#E9D7B7]">
                          {pkg.duration}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            triggerTactileFeedback('confirm');
                            onTogglePackage(pkg.slug);
                          }}
                          aria-label={`${isSelected ? 'Remove' : 'Add'} ${pkg.name} to comparison`}
                          aria-pressed={isSelected}
                          className={`cc-tactile-press h-8 px-3 rounded-full flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-md ${
                            isSelected
                              ? 'bg-[#B88B4A] border border-[#B88B4A] text-white'
                              : 'bg-black/60 hover:bg-[#B88B4A] border border-white/20 text-white'
                          }`}
                        >
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{isSelected ? 'Comparing' : 'Compare'}</span>
                        </button>
                      </div>

                      {/* Bottom Altitude Pill */}
                      <div className="absolute bottom-3 left-3.5 flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#162620]/90 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[11px] text-[#FAF8F3] flex items-center gap-1.5">
                          <Mountain className="w-3 h-3 text-[#C85A32]" />
                          <span>{peakAlt.label}</span>
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 font-mono-tech text-xs text-[#B88B4A]">
                          <span>{pkg.destination}</span>
                          <span className="text-[#FAF8F3]/60">{pkg.difficulty}</span>
                        </div>

                        <h3 className="font-serif-display text-2xl text-[#F4F0E8] leading-snug font-medium group-hover:text-[#E9D7B7] transition-colors">
                          {pkg.name}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#F4F0E8]/80 line-clamp-2 leading-relaxed font-light">
                          {pkg.overview}
                        </p>
                      </div>

                      {/* Highlights Chips */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {pkg.highlights.slice(0, 3).map((h) => (
                          <span
                            key={h}
                            className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono-tech text-[#FAF8F3]/90 truncate max-w-[220px]"
                          >
                            {h}
                          </span>
                        ))}
                      </div>

                      {/* Card Action Row */}
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                        <Link
                          to={`/packages/${pkg.slug}`}
                          className="cc-tactile-press inline-flex items-center gap-1 text-xs font-mono-tech uppercase font-semibold text-[#B88B4A] hover:text-[#C85A32] transition-colors"
                        >
                          <span>Itinerary</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            openQuickEnquiry({
                              type: 'package',
                              title: pkg.name,
                              subtitle: `${pkg.duration} · ${pkg.destination}`,
                              priceLabel: 'Bespoke Quotation',
                              defaultDestination: pkg.destination
                            })
                          }
                          className="cc-tactile-press px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-sm"
                        >
                          Custom Quote
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Connected Multi-Hub Architecture Callout */}
      <div className="relative z-10 mt-14 p-6 sm:p-8 rounded-2xl bg-[#162620]/80 border border-[#B88B4A]/40 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono-tech text-[#E9D7B7] uppercase tracking-wider font-semibold">
            <Sparkles className="w-4 h-4 text-[#B88B4A]" />
            <span>Looking for a Tailored Multi-Territory Journey?</span>
          </div>
          <h4 className="font-serif-display text-xl sm:text-2xl text-[#F4F0E8] font-light">
            Combine Sikkim, Darjeeling &amp; Bhutan into One Seamless Arc
          </h4>
          <p className="text-xs sm:text-sm text-[#F4F0E8]/75 font-light max-w-xl">
            Our Bagdogra operations desk designs multi-hub itineraries coordinating cross-border
            transits, inner line permits, and dedicated chauffeured mountain vehicles.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openQuickEnquiry({
              type: 'custom',
              title: 'Custom Multi-Hub Himalayan Arc',
              subtitle: 'Tailored Multi-Territory Circuit',
              priceLabel: 'Bespoke Desk Quotation',
              defaultDestination: 'Sikkim & Darjeeling'
            })
          }
          className="cc-tactile-press px-6 py-3 rounded-full bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer shrink-0"
        >
          Plan Custom Journey
        </button>
      </div>
    </section>
  );
};

interface ExpeditionCompareDockProps {
  selectedSlugs: string[];
  onRemove: (slug: string) => void;
  onClearAll: () => void;
}

export const ExpeditionCompareDock: React.FC<ExpeditionCompareDockProps> = ({
  selectedSlugs,
  onRemove,
  onClearAll
}) => {
  if (selectedSlugs.length === 0) return null;

  const selectedPackages = selectedSlugs
    .map((s) => PACKAGES.find((p) => p.slug.toLowerCase() === s.toLowerCase()))
    .filter(Boolean) as TourPackage[];

  const handleScrollToMatrix = () => {
    triggerTactileFeedback('confirm');
    const el = document.getElementById('circuit-comparison-matrix') || document.getElementById('choose-your-expedition');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="Expedition comparison selection dock"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 max-w-xl mx-auto z-40 bg-[#0E1318]/95 backdrop-blur-xl border border-[#B88B4A]/50 rounded-full px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3 text-white animate-in slide-in-from-bottom-5 duration-200"
    >
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
        <span className="font-mono-tech text-xs uppercase tracking-wider text-[#E9D7B7] font-bold shrink-0 hidden sm:inline">
          Compare ({selectedPackages.length}/3):
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedPackages.map((pkg) => (
            <div
              key={`dock-${pkg.slug}`}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#162620] border border-white/15 text-xs font-mono-tech shrink-0"
            >
              <span className="truncate max-w-[110px] text-[#FAF8F3]">{pkg.name.split(' – ')[0].split(' - ')[0]}</span>
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  onRemove(pkg.slug);
                }}
                aria-label={`Remove ${pkg.name}`}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:text-[#C85A32] text-white/60 cursor-pointer ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleScrollToMatrix}
          className="cc-tactile-press px-4 py-1.5 rounded-full bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer shadow-sm flex items-center gap-1"
        >
          <span>Matrix</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback('light');
            onClearAll();
          }}
          aria-label="Clear all compared expeditions"
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
