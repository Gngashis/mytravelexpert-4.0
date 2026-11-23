import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Mountain,
  Compass,
  MapPin,
  ShieldCheck,
  Sun,
  Car,
  Layers,
  ArrowUpRight,
  X,
  Plus,
  Check,
  RotateCcw,
  Camera,
  Sparkles,
  Calendar,
  AlertCircle
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  DestinationItem,
  TourPackage
} from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface DestinationComparatorStudioProps {
  selectedSlugs: string[];
  onToggleDestination: (slug: string) => void;
  onClearAll: () => void;
  onSelectSampleComparison?: (slugs: string[]) => void;
}

const parseAltitudeMeters = (alt?: string | null): number => {
  if (!alt) return 0;
  const match = alt.match(/(\d[\d,]*)\s*m/i) || alt.match(/(\d[\d,]*)\s*ft/i);
  if (!match) return 0;
  const num = parseInt(match[1].replace(/,/g, ''), 10);
  return alt.toLowerCase().includes('ft') ? Math.round(num * 0.3048) : num;
};

const getTransitVector = (slug: string): { corridor: string; duration: string } => {
  const s = slug.toLowerCase();
  if (s.includes('darjeeling')) return { corridor: 'Via NH110, Matigara & Kurseong Tea Ridges', duration: '~2.75–3.0 hrs from IXB' };
  if (s.includes('gangtok')) return { corridor: 'Via NH10, Sevoke, Teesta & Rangpo PAP Checkpoint', duration: '~4.0–4.5 hrs from IXB' };
  if (s.includes('lachen') || s.includes('gurudongmar')) return { corridor: 'Gangtok Overnight Halt → Chungthang Confluence → Lachen', duration: '~6.5 hrs + High 4x4' };
  if (s.includes('lachung')) return { corridor: 'Gangtok Overnight Halt → Chungthang → Yumthang Road', duration: '~6.0 hrs from Gangtok' };
  if (s.includes('pelling')) return { corridor: 'Via Jorethang, Legship & Rangeet River Valley', duration: '~4.5–5.0 hrs from IXB' };
  if (s.includes('zuluk')) return { corridor: 'Via Rongli SDPO Permit Checkpoint & Silk Route Hairpins', duration: '~4.0 hrs from IXB' };
  if (s.includes('kalimpong')) return { corridor: 'Via Teesta Bazar & Peshok Tea Gardens', duration: '~2.5 hrs from IXB' };
  if (s.includes('bhutan') || s.includes('thimphu') || s.includes('paro') || s.includes('punakha')) {
    return { corridor: 'Via Phuentsholing Land Gate / Chukha Mountain Highway', duration: '~8.0–8.5 hrs overland from IXB' };
  }
  if (s.includes('dooars')) return { corridor: 'Via Sevoke, Malbazar & Gorumara Forest Corridor', duration: '~2.0 hrs from IXB' };
  return { corridor: 'Via Bagdogra / NJP Chauffeur Hill Corridor', duration: '~3.0 hrs from IXB' };
};

const getPermitRegulation = (dest: DestinationItem): { title: string; note: string; strict: boolean } => {
  const s = dest.slug.toLowerCase();
  if (dest.country === 'Bhutan' || dest.state_region === 'Bhutan' || s.includes('bhutan')) {
    return {
      title: 'Bhutan Entry Permit & Daily SDF',
      note: 'Indian Nationals: Nu 1,200/night SDF. Biometric permit issued at Phuentsholing land gate or Paro (PBH).',
      strict: true
    };
  }
  if (s.includes('lachen') || s.includes('lachung') || s.includes('zuluk')) {
    return {
      title: 'Protected Area Permit (PAP Required)',
      note: 'Indian Nationals only for border sectors (Gurudongmar / Zero Point / Nathula). Military desk clearance coordinated at Bagdogra.',
      strict: true
    };
  }
  if (dest.state_region === 'Sikkim') {
    return {
      title: 'Standard Sikkim Transit (RAP for Foreign Nationals)',
      note: 'Indian citizens require regular photo ID (Voter ID/Passport). Foreign nationals require RAP obtainable at Rangpo.',
      strict: false
    };
  }
  return {
    title: 'Standard Indian Transit Corridor',
    note: 'No special border permits required for domestic travellers. Dedicated vehicle dispatch directly from IXB.',
    strict: false
  };
};

export const DestinationComparatorStudio: React.FC<DestinationComparatorStudioProps> = ({
  selectedSlugs,
  onToggleDestination,
  onClearAll,
  onSelectSampleComparison
}) => {
  const selectedDestinations = useMemo(() => {
    return selectedSlugs
      .map((slug) => DESTINATIONS.find((d) => d.slug.toLowerCase() === slug.toLowerCase()))
      .filter(Boolean) as DestinationItem[];
  }, [selectedSlugs]);

  // Connected Tour Packages matching any of the selected destinations
  const connectedPackages = useMemo(() => {
    if (selectedDestinations.length === 0) return [];

    const matched = PACKAGES.filter((pkg) => {
      return selectedDestinations.some((dest) => {
        const destNameLower = dest.name.toLowerCase();
        const destCityLower = dest.city.toLowerCase();
        const pkgDestLower = pkg.destination.toLowerCase();
        const pkgNameLower = pkg.name.toLowerCase();
        const pkgOvLower = pkg.overview.toLowerCase();

        return (
          pkgDestLower.includes(destCityLower) ||
          pkgDestLower.includes(dest.state_region.toLowerCase()) ||
          pkgNameLower.includes(destCityLower) ||
          pkgOvLower.includes(destCityLower) ||
          (dest.package_slugs && dest.package_slugs.includes(pkg.slug)) ||
          (dest.packages && dest.packages.some((raw) => pkg.name.toLowerCase().includes(raw.toLowerCase())))
        );
      });
    });

    // Deduplicate packages
    const seen = new Set<string>();
    return matched.filter((p) => {
      if (seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    }).slice(0, 6); // Top 6 curated circuits
  }, [selectedDestinations]);

  // Altitude comparison data
  const altitudeMetrics = useMemo(() => {
    if (selectedDestinations.length === 0) return null;
    const altitudes = selectedDestinations.map((d) => ({
      slug: d.slug,
      name: d.name.split(' - ')[0].split(' – ')[0],
      meters: parseAltitudeMeters(d.altitude),
      altitudeStr: d.altitude || 'Corridor'
    }));

    const maxAlt = Math.max(...altitudes.map((a) => a.meters), 100);
    const minAlt = Math.min(...altitudes.map((a) => a.meters));
    const altDiff = maxAlt - minAlt;

    return { altitudes, maxAlt, minAlt, altDiff };
  }, [selectedDestinations]);

  const handleOpenBespokeEnquiry = () => {
    const hubNames = selectedDestinations.map((d) => d.city).join(' · ');
    openQuickEnquiry({
      type: 'destination',
      title: `Multi-Territory Expedition: ${hubNames}`,
      subtitle: `${selectedDestinations.length} Himalayan Hubs · Custom Ground Itinerary`,
      priceLabel: 'Bespoke Private Chauffeur Quotation',
      defaultDestination: selectedDestinations.map((d) => d.name).join(', ')
    });
  };

  return (
    <section
      id="destination-comparator"
      className="scroll-mt-24 py-16 bg-[#0E1318] text-[#F4F0E8] rounded-3xl border border-[#B88B4A]/30 shadow-2xl overflow-hidden relative"
      aria-label="Interactive Himalayan Destination Comparator Studio"
    >
      {/* Subtle Alpenglow Top Ribbon */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B88B4A] via-[#C85A32] to-[#B88B4A]" />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-10">
        {/* Comparator Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620]/90 border border-[#B88B4A]/40 text-[#E9D7B7] font-mono-tech text-xs uppercase tracking-[0.2em] font-semibold mb-3">
              <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>TERRITORY COMPARATOR STUDIO · 01</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4F0E8] leading-tight font-light">
              Compare Himalayan Destinations
            </h2>
            <p className="text-sm sm:text-base text-[#F4F0E8]/75 max-w-2xl mt-2 leading-relaxed font-light">
              Evaluate topography, Protected Area Permit protocols, Bagdogra transit corridors, and discover connecting expedition packages across up to three Eastern Himalayan hubs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedDestinations.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  onClearAll();
                }}
                className="cc-tactile-press px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FAF8F3] font-mono-tech text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer border border-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>Reset Selection</span>
              </button>
            )}

            <div className="px-4 py-2 rounded-xl bg-[#162620] border border-[#B88B4A]/40 text-xs font-mono-tech text-[#E9D7B7]">
              <span>Active Selection: <strong>{selectedDestinations.length} / 3 Hubs</strong></span>
            </div>
          </div>
        </div>

        {/* Empty / Zero Selection Invitation State */}
        {selectedDestinations.length === 0 ? (
          <div className="py-12 px-6 sm:px-12 rounded-3xl bg-[#162620]/60 border border-white/10 text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-[#B88B4A]/15 border border-[#B88B4A]/40 flex items-center justify-center mx-auto text-[#B88B4A]">
              <Mountain className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FAF8F3]">
                Select Up to Three Hubs to Compare
              </h3>
              <p className="text-sm text-[#F4F0E8]/70 leading-relaxed font-light">
                Click the <strong>+ Compare</strong> button on any destination card in the catalog above to inspect elevation profiles side-by-side, check permit clearance standards, and discover connecting tour packages.
              </p>
            </div>

            {/* Quick Sample Comparisons */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] mr-1 block sm:inline">
                Suggested Comparisons:
              </span>
              {[
                { label: 'Sikkim Alpine vs Bengal Ridge', slugs: ['gangtok-nathula-lachung-lachen-pelling-zuluk', 'darjeeling-queen-of-the-himalayas'] },
                { label: 'Glacial Roof vs Monastic Kingdom', slugs: ['lachen', 'thimphu-paro-punakha'] },
                { label: 'Sub-Himalayan Terai vs High Ridge', slugs: ['dooars-the-gateway-to-wildlife', 'pelling-kanchenjunga-viewpoint'] }
              ].map((sample, idx) => (
                <button
                  key={`sample-${idx}`}
                  type="button"
                  onClick={() => {
                    triggerTactileFeedback('confirm');
                    if (onSelectSampleComparison) {
                      onSelectSampleComparison(sample.slugs);
                    } else {
                      sample.slugs.forEach((s) => onToggleDestination(s));
                    }
                  }}
                  className="cc-tactile-press px-4 py-2 rounded-full bg-white/10 hover:bg-[#B88B4A] hover:text-white text-xs font-mono-tech transition-all cursor-pointer border border-white/15"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* 3-Column Comparative Dossier Stage */}
            <div className={`grid grid-cols-1 ${selectedDestinations.length === 1 ? 'md:grid-cols-1 max-w-2xl mx-auto' : selectedDestinations.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6 items-stretch`}>
              {selectedDestinations.map((dest, idx) => {
                const transit = getTransitVector(dest.slug);
                const permit = getPermitRegulation(dest);
                const altMeters = parseAltitudeMeters(dest.altitude);
                const altPct = Math.min(100, Math.max(10, Math.round((altMeters / 5500) * 100)));

                return (
                  <div
                    key={`comp-card-${dest.slug}`}
                    className="relative rounded-3xl bg-[#162620] border border-[#B88B4A]/30 overflow-hidden flex flex-col justify-between shadow-xl transition-all duration-300 hover:border-[#B88B4A]"
                  >
                    <div>
                      {/* Photographic Card Header */}
                      <div className="relative h-56 bg-black overflow-hidden group/thumb">
                        <img
                          src={dest.image}
                          alt={dest.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover/thumb:scale-105 opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-transparent to-black/40 pointer-events-none" />

                        {/* Top Badges */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                          <span className="px-3 py-1 rounded-full bg-[#0E1318]/90 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[11px] uppercase tracking-wider text-[#E9D7B7] font-semibold">
                            HUB 0{idx + 1} · {dest.state_region}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              triggerTactileFeedback('light');
                              onToggleDestination(dest.slug);
                            }}
                            aria-label={`Remove ${dest.name} from comparison`}
                            className="cc-tactile-press w-8 h-8 rounded-full bg-black/60 hover:bg-[#C85A32] text-white flex items-center justify-center transition-colors cursor-pointer border border-white/20"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Altitude Badge in Image */}
                        <div className="absolute bottom-3 left-3.5 flex items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-[#162620]/90 backdrop-blur-md border border-white/10 font-mono-tech text-xs text-[#FAF8F3] font-bold">
                            {dest.altitude || 'Regional Terrain'}
                          </span>
                        </div>
                      </div>

                      {/* Card Content Matrix */}
                      <div className="p-6 space-y-6">
                        {/* Title & Overview */}
                        <div className="space-y-1.5">
                          <h3 className="font-serif-display text-2xl text-[#FAF8F3] leading-snug">
                            {dest.name}
                          </h3>
                          <p className="text-xs text-[#F4F0E8]/75 line-clamp-3 leading-relaxed font-light">
                            {dest.overview}
                          </p>
                        </div>

                        {/* Visual Elevation Gauge */}
                        <div className="p-4 rounded-2xl bg-[#0E1318] border border-white/10 space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono-tech">
                            <span className="text-[#B88B4A] uppercase tracking-wider flex items-center gap-1 font-semibold">
                              <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
                              <span>Elevation Transect</span>
                            </span>
                            <span className="text-[#FAF8F3] font-bold">{altMeters > 0 ? `${altMeters.toLocaleString()} M` : 'Plains'}</span>
                          </div>

                          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#B88B4A] to-[#C85A32] rounded-full transition-all duration-500"
                              style={{ width: `${altPct}%` }}
                            />
                          </div>

                          <span className="block text-[10px] font-mono-tech text-[#F4F0E8]/60">
                            {altMeters > 4000 ? 'Trans-Himalayan Glacial Pass' : altMeters > 2000 ? 'High Alpine Ridge Sanctuary' : altMeters > 1000 ? 'Mid-Himalayan Valley & Dzong' : 'Sub-Himalayan Terai Floodplain'}
                          </span>
                        </div>

                        {/* Transit Corridor Vector */}
                        <div className="space-y-1">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                            Transit Vector from Bagdogra (IXB):
                          </span>
                          <div className="p-3 rounded-xl bg-[#0E1318]/70 border border-white/10 text-xs font-mono-tech text-[#F4F0E8]">
                            <div className="flex items-center gap-1.5 text-[#E9D7B7] font-semibold mb-0.5">
                              <Car className="w-3.5 h-3.5 text-[#C85A32]" />
                              <span>{transit.duration}</span>
                            </div>
                            <span className="text-[11px] text-[#F4F0E8]/70 block leading-tight">{transit.corridor}</span>
                          </div>
                        </div>

                        {/* Regulatory Permit Clearance */}
                        <div className="space-y-1">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                            Regulatory Permit Classification:
                          </span>
                          <div className={`p-3 rounded-xl border text-xs font-mono-tech ${permit.strict ? 'bg-[#C85A32]/10 border-[#C85A32]/40 text-[#FAF8F3]' : 'bg-[#0E1318]/70 border-white/10 text-[#F4F0E8]'}`}>
                            <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                              <ShieldCheck className={`w-3.5 h-3.5 ${permit.strict ? 'text-[#C85A32]' : 'text-[#B88B4A]'}`} />
                              <span>{permit.title}</span>
                            </div>
                            <span className="text-[11px] text-[#F4F0E8]/75 block leading-tight">{permit.note}</span>
                          </div>
                        </div>

                        {/* Optimal Visiting Window */}
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0E1318]/70 border border-white/10 text-xs font-mono-tech">
                          <Sun className="w-4 h-4 text-[#B88B4A] shrink-0" />
                          <div>
                            <span className="text-[10px] uppercase text-[#F4F0E8]/60 block">Optimal Window:</span>
                            <span className="text-[#FAF8F3] font-semibold">{dest.best_time || 'Autumn & Spring'}</span>
                          </div>
                        </div>

                        {/* Signature Landmarks */}
                        <div className="space-y-1.5">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-semibold block">
                            Key Vantage Waypoints:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {dest.attractions.slice(0, 4).map((att) => (
                              <span
                                key={`comp-att-${att}`}
                                className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[11px] font-mono-tech text-[#FAF8F3]"
                              >
                                {att}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="p-6 pt-0 border-t border-white/10 mt-6 flex items-center justify-between gap-3">
                      <Link
                        to={`/destinations/${dest.slug}#section-gallery`}
                        className="cc-tactile-press text-xs font-mono-tech text-[#B88B4A] hover:text-[#C85A32] flex items-center gap-1 transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Vantage Studies</span>
                      </Link>

                      <Link
                        to={`/destinations/${dest.slug}`}
                        className="cc-tactile-press px-4 py-2 rounded-xl bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold flex items-center gap-1 transition-colors shadow-sm"
                      >
                        <span>Full Dossier</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}

              {/* Placeholder Card if 1 or 2 selected */}
              {selectedDestinations.length < 3 && (
                <div className="rounded-3xl border-2 border-dashed border-white/15 p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#B88B4A]">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 max-w-xs">
                    <h4 className="font-serif-display text-xl text-[#FAF8F3]">
                      Add {selectedDestinations.length === 1 ? 'Second' : 'Third'} Destination
                    </h4>
                    <p className="text-xs text-[#F4F0E8]/60 leading-relaxed font-light">
                      Choose another hub from the catalog above to view simultaneous altitude and transit comparisons.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Altitude Transect Comparison Summary Visual */}
            {altitudeMetrics && selectedDestinations.length >= 2 && (
              <div className="p-6 sm:p-8 rounded-3xl bg-[#162620] border border-[#B88B4A]/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#E9D7B7]">
                    <Mountain className="w-4 h-4 text-[#C85A32]" />
                    <span>Topographical Stratum Comparison</span>
                  </div>
                  <span className="font-mono-tech text-xs text-[#F4F0E8]/70">
                    Maximum Ascent Differential: <strong className="text-[#E9D7B7]">+{altitudeMetrics.altDiff.toLocaleString()} M</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {altitudeMetrics.altitudes.map((alt) => (
                    <div key={`gauge-${alt.slug}`} className="p-4 rounded-2xl bg-[#0E1318] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono-tech">
                        <span className="text-[#FAF8F3] font-semibold">{alt.name}</span>
                        <span className="text-[#B88B4A] font-bold">{alt.meters.toLocaleString()} M</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#B88B4A] to-[#C85A32] rounded-full"
                          style={{ width: `${Math.min(100, Math.max(10, Math.round((alt.meters / 5500) * 100)))}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono-tech text-[#F4F0E8]/60 block truncate">{alt.altitudeStr}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TASK 3: Connected Expedition Circuits Bridge */}
            <div className="space-y-6 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold block mb-1">
                    02 · CONNECTED EXPEDITION CIRCUITS
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FAF8F3]">
                    Published Journeys Routing Through Selected Hubs
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F4F0E8]/70 mt-1 max-w-xl font-light">
                    These verified tour packages connect directly to the destination territories in your active selection.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenBespokeEnquiry}
                  className="cc-tactile-press px-5 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer shrink-0"
                >
                  Custom Multi-Hub Quote
                </button>
              </div>

              {connectedPackages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {connectedPackages.map((pkg) => (
                    <div
                      key={`connected-${pkg.slug}`}
                      className="rounded-2xl bg-[#162620] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#B88B4A] transition-all group"
                    >
                      <div>
                        <div className="relative h-44 bg-black overflow-hidden">
                          <img
                            src={pkg.image}
                            alt={pkg.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-transparent to-black/30" />
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-mono-tech text-[#F4F0E8]">
                            {pkg.duration} · {pkg.group_size}
                          </span>
                          <span className="absolute bottom-2.5 left-3 text-[11px] font-mono-tech text-[#E9D7B7]">
                            {pkg.destination}
                          </span>
                        </div>

                        <div className="p-5 space-y-2">
                          <h4 className="font-serif-display text-lg text-[#FAF8F3] leading-snug group-hover:text-[#B88B4A] transition-colors line-clamp-1">
                            {pkg.name}
                          </h4>
                          <p className="text-xs text-[#F4F0E8]/75 line-clamp-2 leading-relaxed font-light">
                            {pkg.overview}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 pt-0 border-t border-white/10 flex items-center justify-between text-xs font-mono-tech">
                        <span className="text-[#F4F0E8]/60">Dedicated Mountain Cab</span>
                        <Link
                          to={`/packages/${pkg.slug}`}
                          className="text-[#B88B4A] hover:text-[#C85A32] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span>Inspect Itinerary</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-[#162620] border border-white/10 text-center space-y-3">
                  <p className="text-sm text-[#F4F0E8]/80 font-light">
                    No single catalog circuit spans this exact combination. Our Bagdogra operations desk designs custom multi-district private chauffeur expeditions connecting these exact hubs.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenBespokeEnquiry}
                    className="cc-tactile-press px-5 py-2.5 rounded-full bg-[#B88B4A] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Request Custom Multi-Hub Quotation
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

interface DestinationCompareDockProps {
  selectedSlugs: string[];
  onRemove: (slug: string) => void;
  onClearAll: () => void;
}

export const DestinationCompareDock: React.FC<DestinationCompareDockProps> = ({
  selectedSlugs,
  onRemove,
  onClearAll
}) => {
  if (selectedSlugs.length === 0) return null;

  const selectedDests = selectedSlugs
    .map((s) => DESTINATIONS.find((d) => d.slug.toLowerCase() === s.toLowerCase()))
    .filter(Boolean) as DestinationItem[];

  const handleScrollToComparator = () => {
    triggerTactileFeedback('confirm');
    const el = document.getElementById('destination-comparator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="Destination comparison selection dock"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 max-w-xl mx-auto z-40 bg-[#0E1318]/95 backdrop-blur-xl border border-[#B88B4A]/50 rounded-full px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3 text-white animate-in slide-in-from-bottom-5 duration-200"
    >
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
        <span className="font-mono-tech text-xs uppercase tracking-wider text-[#E9D7B7] font-bold shrink-0 hidden sm:inline">
          Compare ({selectedDests.length}/3):
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedDests.map((d) => (
            <div
              key={`dock-${d.slug}`}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#162620] border border-white/15 text-xs font-mono-tech shrink-0"
            >
              <span className="truncate max-w-[100px] text-[#FAF8F3]">{d.city}</span>
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  onRemove(d.slug);
                }}
                aria-label={`Remove ${d.city}`}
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
          onClick={handleScrollToComparator}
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
          aria-label="Clear all compared destinations"
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};

