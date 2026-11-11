import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Calculator,
  ArrowUpRight,
  MessageSquare,
  Smartphone,
  Trash2,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import {
  PACKAGES,
  HOTELS,
  TAXIS,
  COMPANY_INFO,
  formatINR,
  buildWhatsAppUrl
} from '../data/businessData';
import { getSavedPlaces, toggleSavedPlace } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';

const INSPIRATION_PROMPTS = [
  '5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill',
  'North Sikkim expedition to Lachung, Yumthang Valley, Lachen & Gurudongmar Lake',
  'Cross-border Bhutan 6N/7D cultural & Tiger’s Nest monastery journey',
  'Short 2N/3D Kurseong or Dooars wildlife & tea garden escape from Bagdogra (IXB)',
  'Old Silk Route Zuluk 32 hairpin bends & Kupup Lake high-altitude circuit'
];

export const PlannerPage: React.FC = () => {
  // Section 1: AI Trip Planner (#05) state
  const [promptText, setPromptText] = useState(INSPIRATION_PROMPTS[0]);
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars'>('All');
  const [durationFilter, setDurationFilter] = useState<string>('Any');

  // Section 2: Price Calculator (#10) state
  const [selectedPkgSlug, setSelectedPkgSlug] = useState<string>(PACKAGES[8].slug); // SIKKIM (GANGTOK-LACHUNG-PELLING) 5N-6D (₹18,000)
  const [travellerCount, setTravellerCount] = useState<number>(2);
  const [extraHotelSlug, setExtraHotelSlug] = useState<string>('none');
  const [extraHotelNights, setExtraHotelNights] = useState<number>(1);
  const [extraTaxiId, setExtraTaxiId] = useState<number>(0);
  const [, setTick] = useState(0);

  // Match published packages based on natural language prompt & pills
  const matchedRecommendations = useMemo(() => {
    const q = promptText.toLowerCase();
    const scored = PACKAGES.map((pkg) => {
      let score = 0;
      if (regionFilter !== 'All' && pkg.destination.toLowerCase().includes(regionFilter.toLowerCase())) {
        score += 5;
      }
      if (durationFilter !== 'Any' && pkg.duration === durationFilter) {
        score += 4;
      }
      const words = q.split(/\s+/).filter((w) => w.length > 2);
      const hay = `${pkg.name} ${pkg.destination} ${pkg.overview} ${pkg.highlights.join(' ')}`.toLowerCase();
      words.forEach((w) => {
        if (hay.includes(w)) score += 2;
      });
      return { pkg, score };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((s) => s.pkg);
  }, [promptText, regionFilter, durationFilter]);

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedPkgSlug) || PACKAGES[0];
  const selectedExtraHotel = HOTELS.find((h) => h.slug === extraHotelSlug) || null;
  const selectedExtraTaxi = TAXIS.find((t) => t.id === extraTaxiId) || null;

  // Clamped calculations preventing negative or out-of-bound configurations
  const safeTravellers = Math.max(1, Math.min(12, travellerCount || 1));
  const safeHotelNights = Math.max(1, Math.min(14, extraHotelNights || 1));

  // Regional Hub & High-Altitude Permit Restriction Guards
  const isBhutanPackage = selectedPkg.destination.toLowerCase().includes('bhutan');
  const isHighAltitudePackage = /lachen|lachung|zuluk|nathula|gurudongmar/i.test(
    `${selectedPkg.name} ${selectedPkg.destination} ${selectedPkg.overview}`
  );
  const isTaxiRegionalMismatch = Boolean(
    selectedExtraTaxi &&
    ((isBhutanPackage && selectedExtraTaxi.region === 'India') ||
     (!isBhutanPackage && selectedExtraTaxi.region === 'Bhutan'))
  );
  const isHighAltitudeSmallVehicleWarning = Boolean(
    selectedExtraTaxi &&
    isHighAltitudePackage &&
    selectedExtraTaxi.seats <= 4
  );

  const pkgSubtotal = selectedPkg.price_current_num * safeTravellers;
  const hotelSubtotal = selectedExtraHotel ? selectedExtraHotel.price_current_inr * safeHotelNights : 0;
  const taxiSubtotal = selectedExtraTaxi ? selectedExtraTaxi.base_fare_inr : 0;
  const grandTotalINR = pkgSubtotal + hotelSubtotal + taxiSubtotal;

  const savedItems = getSavedPlaces();

  const plannerWhatsAppUrl = buildWhatsAppUrl(
    `Hello MyTravelExpert! I built a custom itinerary estimate on your Trip Planner:
• Selected Package: ${selectedPkg.name} (${selectedPkg.duration}) — ${selectedPkg.price_current} × ${safeTravellers} Pax = ${formatINR(pkgSubtotal)} (Per-person base tariff based on standard party of 6; custom rates for couples/small groups)
• Pre/Post Stay Extension: ${selectedExtraHotel ? `${selectedExtraHotel.name} (${safeHotelNights}N = ${formatINR(hotelSubtotal)})` : 'None'}
• Extra Transfer Vehicle: ${selectedExtraTaxi ? `${selectedExtraTaxi.name} (Base ${formatINR(taxiSubtotal)}${isTaxiRegionalMismatch ? ' — Regional Quotation Required' : ''})` : 'Standard Package Vehicle Included'}
${isTaxiRegionalMismatch ? `• Note: Vehicle #${selectedExtraTaxi?.id} is stationed in ${selectedExtraTaxi?.region} while itinerary is in ${selectedPkg.destination}. Regional permit/transfer verification required.\n` : ''}${isHighAltitudeSmallVehicleWarning ? `• High-Altitude Permit Note: ${selectedExtraTaxi?.name} is for plains/hill-town transfers; high-clearance SUV (Innova/Crysta/Xylo/Sumo) required for North Sikkim/Nathula pass sectors.\n` : ''}• Indicative Combined Base Estimate: ${formatINR(grandTotalINR)} (Estimate only · + applicable GST per Terms §2)`
  );

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pb-24">
      {/* SECTION 1: MotionSites AI-Trip-Planner (#05) Liquid-Glass Hero */}
      <section className="relative min-h-[75vh] pt-28 pb-16 px-4 sm:px-8 bg-[#0F2922] text-[#FBF9F4] overflow-hidden flex items-center">
        <div className="absolute inset-0 z-0">
          <FadingVideo
            src="/media/ai-trip-planner/03_prompt_asset_769c564298c132f7919405cd9f17c1b1231f341d.769c5642.mp4"
            poster="/media/ai-trip-planner/01_preview_image_hf_20260724_023100_bb1ae266-812b-4801-9b5a-dbdff483018c.webp"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F2922]/85 via-[#0F2922]/60 to-[#0F2922]" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full space-y-8">
          <Breadcrumbs className="text-[#FBF9F4]/80 [&_a]:text-[#FBF9F4]/80 [&_span]:text-[#D96B27]" />
          <div className="max-w-3xl space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D96B27] block">
              HIMALAYAN ROUTE MATCHER &amp; COST CALCULATOR · RULES-BASED MATCHING AGAINST OUR 16 PACKAGES
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl leading-[0.95] tracking-tight">
              Describe Your Dream Himalayan Journey.
            </h1>
            <p className="text-sm sm:text-base text-[#FBF9F4]/80 leading-relaxed">
              Our planner matches your natural-language brief strictly against MyTravelExpert’s 16 published tour
              packages, 6 partner hotels, and 17 mountain vehicles—never inventing fake tariffs or algorithmic guesses.
            </p>
          </div>

          {/* Liquid-Glass Composer Card from ai-trip-planner (#05) */}
          <div className="liquid-glass-strong rounded-[28px] p-6 sm:p-8 border border-white/20 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#D96B27] mr-1">
                Quick Prompts:
              </span>
              {INSPIRATION_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setPromptText(chip)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-full text-xs transition cursor-pointer text-left flex items-center ${
                    promptText === chip
                      ? 'bg-[#D96B27] text-white font-medium'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="relative">
              <textarea
                rows={2}
                aria-label="Describe your dream Himalayan trip"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="Describe where you want to go (e.g., Gangtok, Lachung, Pelling, Darjeeling, Bhutan, Zuluk)..."
                className="w-full p-4 rounded-2xl bg-black/45 border border-white/15 text-white text-sm sm:text-base focus:outline-none focus:border-[#D96B27]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegionFilter(r)}
                    className={`min-h-[44px] px-4 py-2 rounded-full font-mono text-xs transition cursor-pointer flex items-center ${
                      regionFilter === r ? 'bg-white text-[#0F2922] font-bold' : 'bg-white/10 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    Region: {r}
                  </button>
                ))}
                {['Any', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationFilter(d)}
                    className={`min-h-[44px] px-4 py-2 rounded-full font-mono text-xs transition cursor-pointer flex items-center ${
                      durationFilter === d ? 'bg-[#D96B27] text-white font-bold' : 'bg-white/10 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <h2 className="font-mono text-xs text-[#D96B27] flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                Top 3 Matching Tour Packages
              </h2>
            </div>

            {/* Matched Packages */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
              {matchedRecommendations.map((pkg, idx) => (
                <div
                  key={pkg.slug}
                  className="rounded-2xl bg-black/50 border border-white/15 p-4 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#D96B27]">
                      <span>MATCH #0{idx + 1} · {pkg.duration}</span>
                      <span>{pkg.destination}</span>
                    </div>
                    <h3 className="font-serif text-xl text-white mt-1">{pkg.name}</h3>
                    <p className="text-xs text-white/70 line-clamp-2 mt-1">{pkg.overview}</p>
                    <span className="inline-block mt-2 font-mono text-[9.5px] text-white/50">
                      Tariff based on party of 6 · Custom rates for smaller groups
                    </span>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-lg font-bold text-white">{pkg.price_current}</span>
                      <span className="font-mono text-[10px] text-white/60"> / pax</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPkgSlug(pkg.slug);
                          document.getElementById('budget-calculator')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="min-h-[44px] px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white font-mono text-[11px] uppercase cursor-pointer flex items-center"
                      >
                        Load in Calc
                      </button>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="min-w-[44px] min-h-[44px] rounded-full bg-[#D96B27] text-white flex items-center justify-center hover:brightness-110 transition shrink-0"
                        aria-label={`Open ${pkg.name}`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: MotionSites Price-Calculator (#10) Interactive Budget Estimator */}
      <section id="budget-calculator" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
        <div className="mb-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D96B27] block mb-2 font-bold">
            REACTIVE BUDGET ESTIMATOR · PUBLISHED INR TARIFFS
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#14211D]">Interactive Expedition &amp; Stay Calculator</h2>
          <p className="text-xs sm:text-sm text-[#14211D]/70 mt-1 max-w-2xl">
            Live transparent computation based on published tariffs. Standard package rates assume a group of 6 travellers sharing vehicles; custom quotes are provided for couples and private families.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 7 Columns: Configurator Controls */}
          <div className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 border border-[#14211D]/10 space-y-6 shadow-sm">
            <div>
              <label htmlFor="planner-package-select" className="block font-mono text-xs uppercase tracking-wider text-[#14211D]/80 mb-2 font-bold">
                1. Select Published Tour Package (16 Available)
              </label>
              <select
                id="planner-package-select"
                value={selectedPkgSlug}
                onChange={(e) => setSelectedPkgSlug(e.target.value)}
                className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-sm font-medium text-[#14211D]"
              >
                {PACKAGES.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} ({p.duration}) — {p.price_current}/person (was {p.price_original})
                  </option>
                ))}
              </select>
              <span className="block font-mono text-[10px] text-[#0D7A6F] mt-1.5">
                ℹ️ All package tariffs are indicative per-person rates for a party of 6 sharing transport &amp; double rooms.
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="planner-travellers-range" className="font-mono text-xs uppercase tracking-wider text-[#14211D]/80 font-bold">
                  2. Number of Adult Travellers
                </label>
                <span className="font-mono text-sm font-bold text-[#D96B27]">
                  {travellerCount} {travellerCount === 1 ? 'Traveller' : 'Travellers'} (Max 6 per vehicle)
                </span>
              </div>
              <input
                id="planner-travellers-range"
                type="range"
                min={1}
                max={12}
                aria-label="Number of Adult Travellers"
                value={travellerCount}
                onChange={(e) => setTravellerCount(Number(e.target.value))}
                className="w-full accent-[#D96B27] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#14211D]/55 mt-1">
                <span>1 Pax</span>
                <span>2 Pax (Couple)</span>
                <span>4 Pax (Family)</span>
                <span>6 Pax (1 SUV Max)</span>
                <span>12 Pax (2 SUVs)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#14211D]/10">
              <div className="sm:col-span-2">
                <label htmlFor="planner-hotel-select" className="block font-mono text-xs uppercase tracking-wider text-[#14211D]/80 mb-2 font-bold">
                  3. Optional Extra Partner Hotel Stay (6 Properties)
                </label>
                <select
                  id="planner-hotel-select"
                  value={extraHotelSlug}
                  onChange={(e) => setExtraHotelSlug(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-xs text-[#14211D]"
                >
                  <option value="none">No extra nights (Standard package stay included)</option>
                  {HOTELS.map((h) => (
                    <option key={h.slug} value={h.slug}>
                      {h.name} ({h.city}) — {formatINR(h.price_current_inr)}/night
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="planner-hotel-nights-input" className="block font-mono text-xs uppercase tracking-wider text-[#14211D]/80 mb-2 font-bold">
                  Extra Nights
                </label>
                <input
                  id="planner-hotel-nights-input"
                  type="number"
                  min={1}
                  max={14}
                  aria-label="Extra Nights"
                  disabled={extraHotelSlug === 'none'}
                  value={extraHotelNights}
                  onChange={(e) => setExtraHotelNights(Math.max(1, Math.min(14, parseInt(e.target.value, 10) || 1)))}
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-xs font-mono disabled:opacity-50 text-[#14211D]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#14211D]/10">
              <label htmlFor="planner-taxi-select" className="block font-mono text-xs uppercase tracking-wider text-[#14211D]/80 mb-2 font-bold">
                4. Optional Dedicated Add-On Cab / Bike Transfer (17 Vehicles)
              </label>
              <select
                id="planner-taxi-select"
                value={extraTaxiId}
                onChange={(e) => setExtraTaxiId(Number(e.target.value))}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 text-xs text-[#14211D]"
              >
                <option value={0}>No extra transfer (IXB/NJP pickup &amp; sightseeing included in package)</option>
                {TAXIS.map((t) => (
                  <option key={t.id} value={t.id}>
                    #{t.id} {t.name} ({t.make} {t.year} · {t.hub} · {t.region}) — Base {formatINR(t.base_fare_inr)}
                  </option>
                ))}
              </select>

              {isTaxiRegionalMismatch && (
                <div className="mt-3 p-3.5 rounded-xl bg-[#D96B27]/10 border border-[#D96B27]/30 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#14211D]/80 leading-relaxed">
                    <span className="font-semibold text-[#D96B27] block">Regional Hub Restriction Notice</span>
                    Vehicle #{selectedExtraTaxi?.id} ({selectedExtraTaxi?.name}) is stationed in {selectedExtraTaxi?.region} ({selectedExtraTaxi?.hub}). Bhutanese vehicles cannot be dispatched on Indian domestic corridors (and vice versa). Please select a {isBhutanPackage ? 'Bhutan' : 'Domestic Indian'} fleet vehicle or request a unified cross-border permit quotation.
                  </div>
                </div>
              )}
              {isHighAltitudeSmallVehicleWarning && (
                <div className="mt-3 p-3.5 rounded-xl bg-[#FFF8E7] border border-[#F5B82E] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0D7A6F] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#14211D]/85 leading-relaxed">
                    <span className="font-semibold text-[#0D7A6F] block">High-Altitude Protected Area Permit Advisory</span>
                    {selectedExtraTaxi?.name} ({selectedExtraTaxi?.seats} Seats) is suitable for IXB/NJP airport transfers and town sightseeing, whereas high-altitude Protected Area passes (Nathula Pass, Gurudongmar Lake, Lachung/Yumthang, Zuluk loops) mandate high-clearance 6–7 seater SUVs/MUVs (Innova, Crysta, Fortuner, Xylo, Sumo).
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Live Itemized Breakdown Receipt */}
          <div className="lg:col-span-5 bg-[#0F2922] text-[#FBF9F4] rounded-[28px] p-6 sm:p-8 border border-white/10 flex flex-col justify-between space-y-6 shadow-md">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#D96B27] font-bold">
                  INDICATIVE ITEMIZED ESTIMATE (INR)
                </span>
                <Calculator className="w-4 h-4 text-[#D96B27]" />
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium text-white">{selectedPkg.name}</p>
                    <span className="font-mono text-[11px] text-white/60">
                      {selectedPkg.price_current} × {safeTravellers} Pax ({selectedPkg.duration})
                    </span>
                    <span className="block font-mono text-[9px] text-[#D96B27] mt-0.5">
                      (Per-person rate based on party of 6)
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-white">{formatINR(pkgSubtotal)}</span>
                </div>

                {selectedExtraHotel && (
                  <div className="flex items-start justify-between gap-2 text-xs pt-2 border-t border-white/10">
                    <div>
                      <p className="font-medium text-white">Extra Stay: {selectedExtraHotel.name}</p>
                      <span className="font-mono text-[11px] text-white/60">
                        {formatINR(selectedExtraHotel.price_current_inr)}/night × {safeHotelNights} Night(s)
                      </span>
                    </div>
                    <span className="font-mono text-sm font-bold text-white">{formatINR(hotelSubtotal)}</span>
                  </div>
                )}

                {selectedExtraTaxi && (
                  <div className="flex items-start justify-between gap-2 text-xs pt-2 border-t border-white/10">
                    <div>
                      <p className="font-medium text-white">Add-On Vehicle: {selectedExtraTaxi.name}</p>
                      <span className="font-mono text-[11px] text-white/60">
                        {selectedExtraTaxi.hub} Published Base Tariff ({selectedExtraTaxi.region})
                      </span>
                      {isTaxiRegionalMismatch && (
                        <span className="block text-[10px] text-[#E0A87A] font-mono mt-0.5">
                          ⚠️ Hub Mismatch: {selectedExtraTaxi.region} vehicle for {selectedPkg.destination} tour
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-sm font-bold text-white">{formatINR(taxiSubtotal)}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-white/60 block">
                    Estimated Combined Base
                  </span>
                  <span className="font-mono text-[10px] text-[#D96B27]">
                    + Applicable GST per Terms &amp; Conditions §2
                  </span>
                </div>
                <span className="font-mono text-3xl sm:text-4xl font-bold text-white">{formatINR(grandTotalINR)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={plannerWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#D96B27] text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Custom Estimate to WhatsApp ({COMPANY_INFO.phone})</span>
              </a>
              <Link
                to={`/packages/${selectedPkg.slug}`}
                className="w-full min-h-[44px] py-3 px-5 rounded-full bg-white/10 text-white font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-white/15 transition"
              >
                <span>Open Full {selectedPkg.duration} Itinerary &amp; Booking Form</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: MotionSites Place-Saver (#17) Dual iOS Frame Showcase + Saved Shortlist */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-20">
        <div className="rounded-[32px] bg-[#E2DBD0] p-6 sm:p-12 border border-[#14211D]/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-sm">
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D96B27] block font-bold">
              PLACE-SAVER SHORTLIST ENGINE · PERSISTENT LOCAL BOOKMARKS
            </span>
            <h2
              className="text-4xl sm:text-5xl leading-[0.95] text-[#14211D]"
              style={{ fontFamily: "'Instrument Serif', 'Cormorant Garamond', serif" }}
            >
              Never Lose a Mountain Pass, Monastery, or Suite You Love.
            </h2>
            <p className="text-sm text-[#14211D]/80 leading-relaxed">
              Bookmark any of our 12 destinations, 16 tour packages, 6 hotels, or 17 fleet vehicles while browsing.
              Export your entire saved shortlist to our Bagdogra travel desk in a single WhatsApp message.
            </p>

            {/* User's Live Saved Items */}
            <div className="bg-white rounded-2xl p-5 border border-[#14211D]/10 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[#14211D] font-bold">
                  Your Saved Shortlist ({savedItems.length})
                </span>
                <Smartphone className="w-4 h-4 text-[#D96B27]" />
              </div>

              {savedItems.length === 0 ? (
                <p className="text-xs text-[#14211D]/65 py-4">
                  No items bookmarked yet. Click the bookmark icon on any destination, package, hotel, or vehicle to
                  save it here.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedItems.map((item) => {
                    const imgMeta = getImageMeta(item.image);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            width={imgMeta.imageWidth}
                            height={imgMeta.imageHeight}
                            loading="lazy"
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={item.slugOrLink}
                              className="font-medium text-xs text-[#14211D] hover:text-[#D96B27] truncate block"
                            >
                              {item.title}
                            </Link>
                            <span className="font-mono text-[10px] text-[#14211D]/65 block">
                              {item.subtitle} · {item.priceLabel}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            toggleSavedPlace(item);
                            setTick((t) => t + 1);
                          }}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#14211D]/45 hover:text-[#C55E1F] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Dual iOS Phone Frames from Place-Saver (#17) */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            {/* Screen 1: The place for all your places */}
            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#14211D] shadow-2xl border-[6px] border-[#0F2922] relative overflow-hidden">
              {/* Dynamic Island */}
              <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-black rounded-full z-30 flex items-center justify-end pr-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e]" />
              </div>
              {/* Status Bar */}
              <div className="absolute top-4 left-5 right-5 z-20 flex items-center justify-between font-mono text-[9px] text-white/90">
                <span>11:11</span>
                <div className="flex items-center gap-1 text-[8px]">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              <video
                src="/media/place-saver/05_prompt_asset_hf_20260710_114906_ad7cee37-9e56-434f-99bc-92d5bdc4f9fe.mp4"
                poster="/images/himalayas/kanchenjunga_sunrise.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-transparent to-[#0F2922]/35 rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
                <h3
                  className="text-lg leading-tight text-white font-light"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    textShadow: '0 0 16px rgba(255,255,255,0.45)'
                  }}
                >
                  The place for all <br />
                  <em className="font-normal italic text-[#D96B27]">your places</em>
                </h3>
                <p className="text-[10px] text-white/65 mt-1 font-mono">
                  Save, Organize &amp; Share
                </p>
              </div>
            </div>

            {/* Screen 2: Direct Bagdogra Routing */}
            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#14211D] shadow-2xl border-[6px] border-[#0F2922] relative overflow-hidden sm:mt-10">
              {/* Dynamic Island */}
              <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-black rounded-full z-30 flex items-center justify-end pr-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e]" />
              </div>
              {/* Status Bar */}
              <div className="absolute top-4 left-5 right-5 z-20 flex items-center justify-between font-mono text-[9px] text-white/90">
                <span>11:11</span>
                <div className="flex items-center gap-1 text-[8px]">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              <video
                src="/media/place-saver/07_prompt_asset_hf_20260710_115050_a1ba47d0-aedf-413c-9dea-14509599d3dd.mp4"
                poster="/images/himalayas/kanchenjunga_sunrise.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/50 to-transparent rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20">
                <span className="font-mono text-[9px] uppercase tracking-widest text-[#0D7A6F] block font-bold">
                  BAGDOGRA DESK SHORTLIST · DIRECT SYNC
                </span>
                <h3
                  className="text-base text-white mt-0.5 leading-snug font-medium"
                  style={{ fontFamily: "'Instrument Serif', serif" }}
                >
                  Direct Bagdogra Routing
                </h3>
                <p className="text-[10px] text-white/70 mt-0.5">
                  Multi-stop permits, private hill cabs &amp; partner stays
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Destinations, Hotels, Taxi & Contact Links */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
        <div className="rounded-3xl bg-white border border-[#14211D]/10 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-sm">
          <Link to="/destinations" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono text-[10px] uppercase text-[#D96B27] font-bold">12 Destinations</span>
            <h3 className="font-serif text-xl text-[#14211D] mt-1">Explore Regional Hubs</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Read altitude, season, and sightseeing guides for Darjeeling, Sikkim, Dooars &amp; Bhutan.</p>
          </Link>
          <Link to="/hotels" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono text-[10px] uppercase text-[#D96B27] font-bold">6 Partner Stays</span>
            <h3 className="font-serif text-xl text-[#14211D] mt-1">Compare Mountain Hotels</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Inspect room categories and published nightly tariffs in Gangtok, Darjeeling, Pelling &amp; Namchi.</p>
          </Link>
          <Link to="/taxi" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono text-[10px] uppercase text-[#D96B27] font-bold">17 Fleet Vehicles</span>
            <h3 className="font-serif text-xl text-[#14211D] mt-1">Airport &amp; Pass Transfers</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Check highway distances and published base fares from Bagdogra (IXB) and NJP.</p>
          </Link>
          <Link to="/contact" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#14211D]/10 hover:border-[#D96B27] transition min-h-[44px]">
            <span className="font-mono text-[10px] uppercase text-[#D96B27] font-bold">Bagdogra Operations</span>
            <h3 className="font-serif text-xl text-[#14211D] mt-1">Request Custom Itinerary</h3>
            <p className="text-xs text-[#14211D]/75 mt-1">Contact our Bagdogra travel desk directly via WhatsApp or email for group quotes.</p>
          </Link>
        </div>
      </section>
    </div>
  );
};
