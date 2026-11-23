import React, { useState } from 'react';
import {
  Calendar,
  CloudRain,
  Sun,
  Snowflake,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Shirt,
  Wind
} from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface SeasonalAcclimatizationMatrixProps {
  destinationName: string;
  cityName: string;
  altitude?: string | null;
  stateRegion: string;
  country: string;
}

export const SeasonalAcclimatizationMatrix: React.FC<SeasonalAcclimatizationMatrixProps> = ({
  destinationName,
  cityName,
  altitude,
  stateRegion,
  country
}) => {
  const [activeTab, setActiveTab] = useState<'seasons' | 'acclimatization' | 'packing'>('seasons');

  const isHighAltitude =
    (altitude && (altitude.includes('5,') || altitude.includes('4,') || altitude.includes('3,'))) ||
    cityName.toLowerCase().includes('lachen') ||
    cityName.toLowerCase().includes('lachung') ||
    cityName.toLowerCase().includes('zuluk');

  const isBhutan = country === 'Bhutan' || stateRegion === 'Bhutan';

  const months = [
    { m: 'Jan', status: 'Frost', temp: '2° – 10°C', rating: 'Winter Snow & Crystal Peaks' },
    { m: 'Feb', status: 'Frost', temp: '4° – 12°C', rating: 'Crisp Light & Snow Vistas' },
    { m: 'Mar', status: 'Prime', temp: '8° – 18°C', rating: 'Rhododendron Bloom Begins' },
    { m: 'Apr', status: 'Peak', temp: '11° – 21°C', rating: 'Peak Alpine Wildflowers' },
    { m: 'May', status: 'Prime', temp: '14° – 22°C', rating: 'Pleasant Summer Ridge Climate' },
    { m: 'Jun', status: 'Rain', temp: '16° – 22°C', rating: 'Monsoon Mist & Emerald Valleys' },
    { m: 'Jul', status: 'Monsoon', temp: '16° – 21°C', rating: 'Heavy Rainfall (NH10 Buffer Advised)' },
    { m: 'Aug', status: 'Monsoon', temp: '16° – 22°C', rating: 'Lush Forest Rivers & Waterfalls' },
    { m: 'Sep', status: 'Prime', temp: '14° – 20°C', rating: 'Post-Monsoon Air Clears' },
    { m: 'Oct', status: 'Peak', temp: '10° – 18°C', rating: 'Unbroken Kanchenjunga Vistas' },
    { m: 'Nov', status: 'Peak', temp: '6° – 15°C', rating: 'Golden Autumn Dawn Light' },
    { m: 'Dec', status: 'Frost', temp: '3° – 12°C', rating: 'Crisp Star Skies & High Frost' }
  ];

  return (
    <div id="section-seasons" className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-[#FAF8F3] border border-[#162620]/14 space-y-8 shadow-sm">
      {/* Header with Switcher Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#162620]/12">
        <div>
          <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#B88B4A] font-semibold block mb-1">
            03 · EXPEDITION TELEMETRY &amp; METEOROLOGY
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
            Microclimates &amp; Acclimatization Advisory
          </h2>
          <p className="text-xs sm:text-sm text-[#4E5A55] mt-1 font-light max-w-xl">
            High-altitude Himalayan microclimates require deliberate scheduling. Verified Bagdogra desk guidance for {cityName}.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-full bg-[#162620]/8 border border-[#162620]/12">
          {[
            { id: 'seasons', label: '12-Month Window' },
            { id: 'acclimatization', label: 'Altitude Protocol' },
            { id: 'packing', label: 'Field Gear' }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  setActiveTab(tab.id as any);
                }}
                className={`cc-tactile-press px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#162620] text-[#F4F0E8] shadow-sm'
                    : 'text-[#162620] hover:text-[#C85A32]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: 12-Month Window Matrix */}
      {activeTab === 'seasons' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {months.map((item) => {
              const isPeak = item.status === 'Peak';
              const isPrime = item.status === 'Prime';
              const isRain = item.status === 'Rain' || item.status === 'Monsoon';
              return (
                <div
                  key={item.m}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all ${
                    isPeak
                      ? 'bg-[#162620] text-[#F4F0E8] border-[#B88B4A] shadow-md'
                      : isPrime
                      ? 'bg-white text-[#162620] border-[#B88B4A]/40'
                      : isRain
                      ? 'bg-amber-50/50 text-[#162620] border-amber-200'
                      : 'bg-white/80 text-[#162620] border-[#162620]/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-sm font-bold">{item.m}</span>
                    <span
                      className={`text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded-full ${
                        isPeak
                          ? 'bg-[#B88B4A] text-[#162620] font-bold'
                          : isPrime
                          ? 'bg-[#162620]/8 text-[#162620] font-semibold'
                          : isRain
                          ? 'bg-amber-200 text-amber-900 font-semibold'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-3">
                    <span className="font-mono-tech text-xs opacity-75 block">{item.temp}</span>
                    <span className="text-[11px] leading-tight block mt-1 font-medium line-clamp-2">
                      {item.rating}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#162620]/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-tech text-[#4E5A55]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#162620] border border-[#B88B4A]" />
              <span><strong>Peak Window:</strong> October–November (Unbroken Kanchenjunga Vistas) &amp; April–May (Rhododendron Blossom)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span><strong>Monsoon Notice:</strong> July–August carries NH10 landslides; 90-minute Bagdogra airport buffer mandatory.</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Altitude Acclimatization Protocol */}
      {activeTab === 'acclimatization' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-[#162620]/12 space-y-4">
            <div className="flex items-center gap-2.5 text-[#C85A32]">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h3 className="font-serif-display text-xl text-[#162620]">
                {isHighAltitude ? 'High-Pass Acclimatization Protocol (> 3,000 M)' : 'Himalayan Ridge Elevation Guidance'}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
              {isHighAltitude
                ? `Ascending into ${cityName}'s high glacial valleys requires deliberate biological pacing. Our Bagdogra desk coordinates mandatory overnight staging at intermediate elevations (1,650m – 2,700m) before pass entry.`
                : `At an elevation of ~${altitude || '2,000 M'}, ${cityName} offers crisp mountain air with minimal altitude sickness risk for healthy travelers. Mild shortness of breath on steep walks is normal.`}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#162620]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                <span>Hydration target: 3–4 liters of warm water or ginger-honey tea daily.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                <span>Avoid alcohol and heavy smoking on the first 24 hours of ascent.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                <span>Our private chauffeur vehicles carry first-aid kits and emergency descent protocols.</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#162620]/12 space-y-4">
            <div className="flex items-center gap-2.5 text-[#162620]">
              <ShieldCheck className="w-5 h-5 text-[#B88B4A] shrink-0" />
              <h3 className="font-serif-display text-xl">
                {isBhutan ? 'Bhutan Cross-Border Protocols' : 'Official Ground Permit Rules'}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
              {isBhutan
                ? 'Travel into the Kingdom of Bhutan requires official entry permits, a licensed Bhutanese tour guide, and payment of the Sustainable Development Fee (SDF: Nu 1,200 per night for Indian passport holders).'
                : 'Protected Area Permits (PAP) for restricted corridors (Nathula Pass, Tsomgo, Gurudongmar, Zuluk Silk Route) are coordinated exclusively with official military clearance desks.'}
            </p>
            <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/10 text-xs font-mono-tech text-[#162620] space-y-1">
              <span className="text-[#C85A32] font-bold block uppercase tracking-wider">Permit Processing:</span>
              <p>Submitted 24–48 hours prior via registered desk. Voter ID or Passport required (Aadhaar not accepted by military posts).</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Field Packing & Photography Checklist */}
      {activeTab === 'packing' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-[#162620]/10 space-y-3">
            <div className="flex items-center gap-2 text-[#C85A32]">
              <Shirt className="w-4 h-4" />
              <h4 className="font-mono-tech text-xs uppercase tracking-wider font-bold text-[#162620]">Layering System</h4>
            </div>
            <ul className="space-y-1.5 text-xs text-[#4E5A55] leading-relaxed">
              <li>• Base thermal layer (merino wool or synthetic)</li>
              <li>• Fleece mid-layer for morning ridge walks</li>
              <li>• Windproof / waterproof shell jacket</li>
              <li>• Woolen cap, neck gaiter &amp; insulated gloves</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#162620]/10 space-y-3">
            <div className="flex items-center gap-2 text-[#B88B4A]">
              <Camera className="w-4 h-4" />
              <h4 className="font-mono-tech text-xs uppercase tracking-wider font-bold text-[#162620]">Photography Gear</h4>
            </div>
            <ul className="space-y-1.5 text-xs text-[#4E5A55] leading-relaxed">
              <li>• Extra batteries (cold temperatures drain batteries quickly)</li>
              <li>• Circular Polarizer (CPL) for high-contrast mountain skies</li>
              <li>• Sturdy travel tripod for Tiger Hill dawn</li>
              <li>• Lens blower &amp; microfiber cloths for trail dust</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#162620]/10 space-y-3">
            <div className="flex items-center gap-2 text-[#162620]">
              <Wind className="w-4 h-4 text-[#B88B4A]" />
              <h4 className="font-mono-tech text-xs uppercase tracking-wider font-bold text-[#162620]">Essential Documents</h4>
            </div>
            <ul className="space-y-1.5 text-xs text-[#4E5A55] leading-relaxed">
              <li>• Original Voter ID Card or Passport (Originals mandatory)</li>
              <li>• 4–6 physical passport-sized photographs</li>
              <li>• Cash for hill stops (ATMs in high passes are limited)</li>
              <li>• Personal medication &amp; prescription copies</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
