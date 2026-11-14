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

  // Match optimal vehicle
  const recommendedVehicle = React.useMemo(() => {
    if (passengers > 7) {
      return FLEET_RECOMMENDATIONS[3]; // Tempo Traveller
    }
    if (terrain === 'rugged' || passengers >= 6) {
      return FLEET_RECOMMENDATIONS[2]; // Bolero / Scorpio
    }
    if (passengers >= 4 || largeBags >= 3 || terrain === 'bhutan') {
      return FLEET_RECOMMENDATIONS[1]; // Innova Crysta
    }
    return FLEET_RECOMMENDATIONS[0]; // Compact 4-seater
  }, [passengers, largeBags, terrain]);

  return (
    <div className="rounded-3xl bg-[#0F2922] text-[#FBF9F4] p-6 sm:p-8 border border-[#0D7A6F]/30 shadow-2xl my-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#FBF9F4]/15">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D7A6F]/20 text-[#D96B27] font-mono-tech text-xs uppercase tracking-wider mb-2 font-bold">
            <Car className="w-3.5 h-3.5" /> Fleet Capacity &amp; Luggage Fit Guide
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl text-[#FBF9F4]">
            Find the Right Vehicle for Your Mountain Circuit
          </h3>
          <p className="text-sm text-[#FBF9F4]/80 mt-1 max-w-xl">
            Mountain roads require balancing passenger comfort, bag weight, and steep gradient clearance. Select your group size below for an instant recommendation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-1">
          <div>
            <label className="block text-xs uppercase font-mono-tech tracking-wider text-[#D96B27] mb-2 font-bold">
              1. Passenger Count: <span className="text-[#FBF9F4] text-sm">{passengers} Travellers</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 4, 6, 8, 12].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPassengers(num)}
                  className={`min-h-[40px] flex-1 rounded-lg font-mono-tech text-xs font-bold transition-all cursor-pointer ${
                    passengers === num
                      ? 'bg-[#D96B27] text-[#0F2922] shadow-md'
                      : 'bg-[#FBF9F4]/10 text-[#FBF9F4] hover:bg-[#FBF9F4]/20'
                  }`}
                >
                  {num}{num === 12 ? '+' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-mono-tech tracking-wider text-[#D96B27] mb-2 font-bold">
              2. Large Luggage / Suitcases: <span className="text-[#FBF9F4] text-sm">{largeBags} Bags</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setLargeBags(num)}
                  className={`min-h-[40px] flex-1 rounded-lg font-mono-tech text-xs font-bold transition-all cursor-pointer ${
                    largeBags === num
                      ? 'bg-[#D96B27] text-[#0F2922] shadow-md'
                      : 'bg-[#FBF9F4]/10 text-[#FBF9F4] hover:bg-[#FBF9F4]/20'
                  }`}
                >
                  {num}{num === 6 ? '+' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-mono-tech tracking-wider text-[#D96B27] mb-2 font-bold">
              3. Circuit Terrain
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTerrain('standard')}
                className={`p-2 rounded-lg text-[11px] font-mono-tech uppercase font-bold text-center transition-all cursor-pointer ${
                  terrain === 'standard'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4]'
                    : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#FBF9F4]/20'
                }`}
              >
                Paved Hills (Darjeeling)
              </button>
              <button
                type="button"
                onClick={() => setTerrain('rugged')}
                className={`p-2 rounded-lg text-[11px] font-mono-tech uppercase font-bold text-center transition-all cursor-pointer ${
                  terrain === 'rugged'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4]'
                    : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#FBF9F4]/20'
                }`}
              >
                North Sikkim (Gurudongmar)
              </button>
              <button
                type="button"
                onClick={() => setTerrain('bhutan')}
                className={`p-2 rounded-lg text-[11px] font-mono-tech uppercase font-bold text-center transition-all cursor-pointer ${
                  terrain === 'bhutan'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4]'
                    : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#FBF9F4]/20'
                }`}
              >
                Royal Bhutan (Overland)
              </button>
            </div>
          </div>
        </div>

        {/* Recommended Vehicle Card */}
        <div className="lg:col-span-2 rounded-2xl bg-[#0A1D18] p-5 sm:p-7 border border-[#0D7A6F]/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-[#D96B27]/20 border border-[#D96B27]/40 text-[#D96B27] font-mono-tech text-xs font-bold uppercase tracking-wider">
                Recommended Match
              </span>
              <span className="text-xs font-mono-tech text-[#FBF9F4]/70">
                Ground Clearance: {recommendedVehicle.groundClearance}
              </span>
            </div>

            <h4 className="font-serif-display text-xl sm:text-2xl text-[#FBF9F4] font-bold">
              {recommendedVehicle.name}
            </h4>
            <p className="text-xs sm:text-sm text-[#D96B27] font-medium mt-0.5">
              {recommendedVehicle.tagline}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 p-3.5 rounded-xl bg-[#0F2922]/80 border border-[#FBF9F4]/10 text-xs font-mono-tech">
              <div>
                <span className="text-[#FBF9F4]/60 block text-[10px] uppercase">Passenger Seats</span>
                <span className="text-base font-bold text-[#FBF9F4]">{recommendedVehicle.maxPassengers} Seats</span>
              </div>
              <div>
                <span className="text-[#FBF9F4]/60 block text-[10px] uppercase">Luggage Capacity</span>
                <span className="text-base font-bold text-[#FBF9F4]">{recommendedVehicle.maxLargeBags} Large + {recommendedVehicle.maxCabinBags} Cabin</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[#FBF9F4]/60 block text-[10px] uppercase">Terrain Suitability</span>
                <span className="text-xs font-semibold text-[#0D7A6F] block truncate">{recommendedVehicle.terrainSuitability}</span>
              </div>
            </div>

            <div className="space-y-1.5 mb-5">
              {recommendedVehicle.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-[#FBF9F4]/85">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#FBF9F4]/10">
            <span className="text-xs font-mono-tech text-[#FBF9F4]/70">
              * Rates verified without hidden mountain surcharges.
            </span>
            <button
              type="button"
              onClick={() => {
                openQuickEnquiry({
                  type: 'taxi',
                  title: `Mountain Cab Hire: ${recommendedVehicle.name}`,
                  notes: `Recommended vehicle for ${passengers} passengers & ${largeBags} suitcases (${terrain} terrain).`
                });
              }}
              className="btn-himalayan-coral min-h-[44px] px-5 py-2.5 text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>Enquire for This Vehicle</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
