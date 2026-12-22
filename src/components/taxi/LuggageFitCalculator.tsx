/**
 * MyTravelExpert — Interactive Luggage & Mountain Vehicle Fit Guide
 * Path: src/components/taxi/LuggageFitCalculator.tsx
 *
 * Helps travellers choose the right vehicle for Eastern Himalayan terrain
 * based on passenger count, luggage volume, and altitude requirements.
 */

import React, { useState } from 'react';
import { Car, Users, Briefcase, ShieldCheck, ArrowRight, Mountain, CheckCircle2 } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

interface VehicleRecommendation {
  name: string;
  category: string;
  maxPassengers: number;
  maxLargeBags: number;
  maxCabinBags: number;
  groundClearance: string;
  terrainSuitability: string;
  tagline: string;
  features: string[];
}

const FLEET_RECOMMENDATIONS: VehicleRecommendation[] = [
  {
    name: 'Compact Hatchback / Sedan (WagonR / Dzire)',
    category: '4-Seater City & Hill Cab',
    maxPassengers: 3,
    maxLargeBags: 2,
    maxCabinBags: 2,
    groundClearance: '170 mm',
    terrainSuitability: 'Darjeeling, Kurseong, Mirik, Kalimpong, Siliguri highway',
    tagline: 'Ideal for couples & solo travellers on paved hill routes',
    features: ['Fuel efficient', 'Comfortable AC', 'Nimble on narrow hill hairpin roads', 'Boot capacity 2 large bags']
  },
  {
    name: 'Toyota Innova / Crysta',
    category: '6-7 Seater Premium SUV',
    maxPassengers: 6,
    maxLargeBags: 4,
    maxCabinBags: 4,
    groundClearance: '178 mm',
    terrainSuitability: 'Gangtok, Darjeeling, Pelling, Ravangla & Royal Bhutan circuits',
    tagline: 'The gold standard for family hill comfort & luggage space',
    features: ['Captain seats available', 'Dual zone AC', 'Plush mountain suspension', 'Spacious roof rack for large suitcases']
  },
  {
    name: 'Mahindra Bolero / Scorpio / Xylo',
    category: 'High-Clearance Mountain MUV',
    maxPassengers: 7,
    maxLargeBags: 5,
    maxCabinBags: 4,
    groundClearance: '200+ mm',
    terrainSuitability: 'North Sikkim (Lachen, Lachung, Gurudongmar 17,800 ft), Zuluk 32 Hairpins',
    tagline: 'Mandatory high-altitude workhorse for gravel, snow & water crossings',
    features: ['High ground clearance', 'Heavy-duty steel leaf spring suspension', 'Secure metal roof luggage carrier', 'Permit-compliant for protected zones']
  },
  {
    name: 'Tempo Traveller / Force Urbania (12–17 Seater)',
    category: 'Group Mountain Coach',
    maxPassengers: 14,
    maxLargeBags: 12,
    maxCabinBags: 10,
    groundClearance: '190 mm',
    terrainSuitability: 'Full Eastern Himalayan & Bhutan circuits for family groups & retreats',
    tagline: 'Spacious high-roof luxury for group journeys and corporate retreats',
    features: ['Individual reclining seats', 'Dedicated rear luggage bay + roof carrier', 'Microphone & audio entertainment', 'Panoramic mountain view windows']
  }
];

export const LuggageFitCalculator: React.FC = () => {
  const [passengers, setPassengers] = useState<number>(3);
  const [largeBags, setLargeBags] = useState<number>(2);
  const [terrain, setTerrain] = useState<'standard' | 'rugged' | 'bhutan'>('standard');

  // Match optimal vehicle (accounts for BOTH passenger count AND large suitcase volume)
  const recommendedVehicle = React.useMemo(() => {
    if (passengers > 7 || largeBags > 5) {
      return FLEET_RECOMMENDATIONS[3]; // Tempo Traveller / Coach (up to 14 pax, 12 large bags)
    }
    if (terrain === 'rugged' || passengers >= 6 || largeBags === 5) {
      return FLEET_RECOMMENDATIONS[2]; // High-clearance Mountain MUV (up to 7 pax, 5 large bags)
    }
    if (passengers >= 4 || largeBags >= 3 || terrain === 'bhutan') {
      return FLEET_RECOMMENDATIONS[1]; // Innova Crysta (up to 6 pax, 4 large bags)
    }
    return FLEET_RECOMMENDATIONS[0]; // Compact 4-seater (up to 3 pax, 2 large bags)
  }, [passengers, largeBags, terrain]);

  return (
    <div className="rounded-3xl bg-[#162620] text-[#F4F0E8] p-6 sm:p-8 border border-[#B88B4A]/30 shadow-xl my-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/15">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider mb-2 font-bold">
            <Car className="w-3.5 h-3.5" /> Fleet Capacity &amp; Luggage Fit Guide
          </div>
          <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
            Find the Right Vehicle for Your Mountain Circuit
          </h2>
          <p className="text-sm text-[#F4F0E8]/80 mt-1 max-w-xl">
            Mountain roads require balancing passenger comfort, bag weight, and steep gradient clearance. Select your group size below for an instant recommendation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-1">
          <div>
            <label htmlFor="luggage-calc-passengers" className="block text-xs uppercase font-mono-tech text-[#B88B4A] tracking-wider mb-2">
              Number of Passengers: <span className="text-[#F4F0E8] font-bold text-sm ml-1">{passengers} Adults/Kids</span>
            </label>
            <input
              id="luggage-calc-passengers"
              aria-label="Number of passengers"
              type="range"
              min={1}
              max={14}
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full accent-[#C85A32] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              <span>1</span>
              <span>4 (Family)</span>
              <span>7 (MUV)</span>
              <span>14 (Coach)</span>
            </div>
          </div>

          <div>
            <label htmlFor="luggage-calc-bags" className="block text-xs uppercase font-mono-tech text-[#B88B4A] tracking-wider mb-2">
              Large Suitcases (Check-in 24&quot;+): <span className="text-[#F4F0E8] font-bold text-sm ml-1">{largeBags} Bags</span>
            </label>
            <input
              id="luggage-calc-bags"
              aria-label="Number of large suitcases"
              type="range"
              min={0}
              max={12}
              value={largeBags}
              onChange={(e) => setLargeBags(Number(e.target.value))}
              className="w-full accent-[#C85A32] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-tech text-[#F4F0E8]/60 mt-1">
              <span>0 (Light)</span>
              <span>4 (Standard)</span>
              <span>8</span>
              <span>12 (Heavy)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-mono-tech text-[#B88B4A] tracking-wider mb-2">
              Intended Mountain Route:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTerrain('standard')}
                className={`p-2.5 rounded-xl border text-xs font-mono-tech uppercase transition cursor-pointer text-center ${
                  terrain === 'standard'
                    ? 'bg-[#C85A32] text-white border-[#C85A32] font-bold'
                    : 'bg-white/10 text-[#F4F0E8]/80 border-white/15 hover:border-white/40'
                }`}
              >
                Paved (Darj/Gangtok)
              </button>
              <button
                type="button"
                onClick={() => setTerrain('rugged')}
                className={`p-2.5 rounded-xl border text-xs font-mono-tech uppercase transition cursor-pointer text-center ${
                  terrain === 'rugged'
                    ? 'bg-[#C85A32] text-white border-[#C85A32] font-bold'
                    : 'bg-white/10 text-[#F4F0E8]/80 border-white/15 hover:border-white/40'
                }`}
              >
                High Pass (N.Sikkim)
              </button>
              <button
                type="button"
                onClick={() => setTerrain('bhutan')}
                className={`p-2.5 rounded-xl border text-xs font-mono-tech uppercase transition cursor-pointer text-center ${
                  terrain === 'bhutan'
                    ? 'bg-[#C85A32] text-white border-[#C85A32] font-bold'
                    : 'bg-white/10 text-[#F4F0E8]/80 border-white/15 hover:border-white/40'
                }`}
              >
                Bhutan Cross-Border
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Recommendation Card */}
        <div className="lg:col-span-2 bg-[#FAF8F3] text-[#162620] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32] font-bold">
                OPTIMAL FLEET MATCH
              </span>
              <span className="px-3 py-1 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-xs font-semibold">
                {recommendedVehicle.category}
              </span>
            </div>

            <h4 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
              {recommendedVehicle.name}
            </h4>
            <p className="text-xs sm:text-sm text-[#4E5A55] font-light mt-1">
              {recommendedVehicle.tagline}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 p-4 rounded-xl bg-[#F4F0E8] border border-[#162620]/10 text-xs font-mono-tech">
              <div>
                <span className="text-[#4E5A55] block">PASSENGERS</span>
                <span className="font-bold text-[#162620] text-sm">Up to {recommendedVehicle.maxPassengers} Pax</span>
              </div>
              <div>
                <span className="text-[#4E5A55] block">LUGGAGE CAPACITY</span>
                <span className="font-bold text-[#162620] text-sm">{recommendedVehicle.maxLargeBags} Large + {recommendedVehicle.maxCabinBags} Cabin</span>
              </div>
              <div>
                <span className="text-[#4E5A55] block">GROUND CLEARANCE</span>
                <span className="font-bold text-[#162620] text-sm">{recommendedVehicle.groundClearance}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-[#162620]/85">
              <p className="font-mono-tech font-semibold text-[#162620]">Key Mountain Capabilities:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recommendedVehicle.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#162620]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-[#4E5A55]">
              <span className="font-mono-tech font-semibold text-[#162620]">Terrain Fit:</span> {recommendedVehicle.terrainSuitability}
            </div>

            <button
              type="button"
              onClick={() =>
                openQuickEnquiry({
                  type: 'taxi',
                  title: recommendedVehicle.name,
                  subtitle: `${recommendedVehicle.category} · ${passengers} Passengers · ${largeBags} Bags`,
                  priceLabel: 'Chauffeured Transfer'
                })
              }
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Quote This Vehicle</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
