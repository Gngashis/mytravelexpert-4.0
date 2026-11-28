import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Car, Compass, Mountain, ShieldCheck } from 'lucide-react';
import { TAXIS } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { HoloMaterialSurface } from '../motion/HoloMaterialSurface';

const FLEET_CATEGORIES = ['All', '4 Seater Cabs', '6 Seater Cabs', '8+ Seater Cabs'] as const;

/**
 * F05 — Mountain Fleet Showcase.
 * Adapted from the reference project's vehicle inspector into the primary
 * homepage fleet section: a sticky dispatch plate on the left that live-
 * mirrors the hovered / focused vehicle, and a category-filtered
 * specification ledger on the right. Rows render instantly — no delayed
 * scroll-reveal. The Taxi page (with the Luggage Fit Calculator) is
 * untouched.
 */
export const MountainFleetShowcase: React.FC = () => {
  const [category, setCategory] = useState<(typeof FLEET_CATEGORIES)[number]>('All');
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const fleetImgMeta = getImageMeta('/images/himalayas/suv_fleet.jpg');

  const filtered = TAXIS.filter((t) => (category === 'All' ? true : t.category_tag === category));
  const previewVehicles = filtered.slice(0, 6);
  const activeVehicle =
    previewVehicles.find((v) => v.id === hoveredId) || previewVehicles[0] || TAXIS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mt-12 items-start">
      {/* Left 5 Columns: Sticky Fleet Dispatch Plate + Luggage Advisory */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
        <div className="relative rounded-3xl overflow-hidden border border-[#162620]/16 aspect-[4/3] shadow-xl bg-[#0E1318]">
          <img
            src="/images/himalayas/suv_fleet.jpg"
            alt={fleetImgMeta.imageAlt || 'High-clearance mountain SUVs for Eastern Himalayan highways'}
            width={fleetImgMeta.imageWidth}
            height={fleetImgMeta.imageHeight}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/92 via-[#0E1318]/25 to-transparent pointer-events-none" />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-[#0E1318]/80 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#E9D7B7]">
              IXB · NJP · Gangtok · Thimphu
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#B88B4A] text-[#0E1318] font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em]">
              {TAXIS.length} Vehicles
            </span>
          </div>
          {activeVehicle && (
            <div className="absolute bottom-4 left-4 right-4 text-[#F4F0E8]" aria-live="polite">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                Inspecting · {activeVehicle.region || 'India'} · {activeVehicle.hub}
              </div>
              <div className="font-serif-display text-2xl sm:text-3xl leading-tight mt-0.5 font-light">
                {activeVehicle.name}
              </div>
              <div className="font-mono-tech text-[11px] text-[#F4F0E8]/80 mt-1">
                {activeVehicle.seats} Guests · {activeVehicle.bags} Bags · {activeVehicle.category_tag}
              </div>
            </div>
          )}
        </div>

        {/* Luggage & Gradient Advisory Card */}
        <HoloMaterialSurface
          material="bronze-ridge"
          tilt={false}
          className="p-6 sm:p-7 rounded-3xl bg-[#0E1318] text-[#F4F0E8] border border-[#B88B4A]/30 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="mte-holo-badge">
              Luggage &amp; Gradient Advisory
            </span>
            <Mountain className="w-4 h-4 text-[#E9D7B7] shrink-0" />
          </div>
          <p className="text-sm text-[#F4F0E8]/80 leading-relaxed font-light">
            Unsure whether your suitcases fit an Innova Crysta, Xylo, or Tempo Traveller on
            steep North Sikkim and Zuluk hairpins? Verify exact trunk &amp; rooftop clearances
            before dispatch.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link to="/taxi" className="cc-btn-vermilion mte-clay-primary mte-clay-vermilion text-xs py-2.5 px-5 inline-flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" />
              <span>All {TAXIS.length} Vehicles &amp; Fit Tool</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F4F0E8]/75">
              <ShieldCheck className="w-4 h-4 text-[#B88B4A] shrink-0" />
              100% Refund · 24+ Hrs Prior
            </span>
          </div>
        </HoloMaterialSurface>
      </div>

      {/* Right 7 Columns: Category Filter Bar + Fleet Specification Ledger */}
      <div className="lg:col-span-7 space-y-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {FLEET_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(cat);
                  setHoveredId(null);
                }}
                className={`mte-clay-pill min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-[0.12em] whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#162620] border-[#B88B4A] text-[#F4F0E8] font-semibold shadow-sm'
                    : 'bg-[#FAF8F3] border-[#162620]/16 text-[#162620]/80 hover:border-[#B88B4A] hover:text-[#162620]'
                }`}
              >
                {cat === 'All' ? `All ${TAXIS.length} Vehicles` : cat}
              </button>
            );
          })}
        </div>

        {/* Fleet Specification Ledger — rendered immediately, no scroll-reveal */}
        <div className="border-t border-[#162620]/16 divide-y divide-[#162620]/12">
          {previewVehicles.map((taxi, idx) => {
            const isHighlighted = activeVehicle?.id === taxi.id;
            return (
              <article
                key={taxi.id}
                onMouseEnter={() => setHoveredId(taxi.id)}
                onFocus={() => setHoveredId(taxi.id)}
                className={`group py-5 sm:py-6 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isHighlighted
                    ? 'bg-[#FAF8F3] shadow-md ring-1 ring-[#B88B4A]/40'
                    : 'hover:bg-[#FAF8F3]/80'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B88B4A]">
                    <span className="font-bold text-[#162620]/45">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{taxi.region || 'India'} · {taxi.hub}</span>
                    <span className="text-[#162620]/30">•</span>
                    <span className="text-[#162620]/75">{taxi.category_tag}</span>
                  </div>

                  <h3 className="font-serif-display text-2xl sm:text-[1.85rem] text-[#162620] group-hover:text-[#C85A32] transition-colors leading-snug font-light">
                    {taxi.name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#4E5A55] font-light">
                    <span className="font-mono-tech text-xs font-medium text-[#162620]/85">
                      {taxi.seats} Passengers · {taxi.bags} Bags
                    </span>
                    <span className="hidden sm:inline text-[#162620]/30">|</span>
                    <span className="line-clamp-1">{taxi.features.slice(0, 3).join(' · ')}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#162620]/12">
                  <span className="sm:hidden font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#B88B4A]">
                    Chauffeured Quote
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'taxi',
                        title: `${taxi.name} (${taxi.hub})`,
                        subtitle: `${taxi.seats} Passengers · ${taxi.bags} Bags · ${taxi.category_tag}`,
                        priceLabel: 'Chauffeured Mountain Cab'
                      })
                    }
                    className="mte-clay-primary mte-clay-cedar min-h-[44px] px-4 py-2 rounded-full bg-[#162620] hover:bg-[#B88B4A] text-[#F4F0E8] hover:text-[#0E1318] font-mono-tech text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>Book Cab</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pt-2 text-center lg:text-left">
          <Link to="/taxi" className="cc-btn-cedar mte-clay-primary mte-clay-cedar px-7 py-3.5 font-mono-tech text-xs uppercase inline-flex items-center gap-2">
            <span>Explore All {TAXIS.length} Vehicles &amp; Luggage Fit Calculator</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
        </div>
      </div>
    </div>
  );
};
