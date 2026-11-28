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
import { HimalayanWeatherPreview } from './HimalayanWeatherPreview';
import { HimalayanNightSkyModal } from './HimalayanNightSkyModal';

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
  const [nightSkyOpen, setNightSkyOpen] = useState(false);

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
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-full bg-[#162620]/8 border border-[#162620]/12" role="tablist" aria-label="Microclimate and altitude tabs">
          {[
            { id: 'seasons', label: '12-Month Window' },
            { id: 'acclimatization', label: 'Altitude Advisory' },
            { id: 'packing', label: 'Field Gear' }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  triggerTactileFeedback('light');
                  setActiveTab(tab.id as any);
                }}
                className={`cc-tactile-press px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none ${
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

      {/* Tab 1: 12-Month Window Matrix + #040 Weather Preview & #064 Night Sky */}
      {activeTab === 'seasons' && (
        <div className="space-y-6">
          <HimalayanWeatherPreview
            cityName={cityName}
            showNightSkyOption={true}
            onOpenNightSky={() => setNightSkyOpen(true)}
          />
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
              <span><strong>Peak Window:</strong> October–November (Clear Ridge Views) &amp; April–May (Rhododendron Blossom)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span><strong>Monsoon Notice:</strong> July–August experiences heavy rainfall along foothills; extra airport buffer times recommended.</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Altitude Advisory & Logistics Protocol */}
      {activeTab === 'acclimatization' && (
        <div className="space-y-6">
          {/* Non-Medical Guidance Notice */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/25 text-amber-950 text-xs leading-relaxed flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[11px] font-mono-tech uppercase tracking-wider text-amber-900 mb-0.5">
                General Wellness &amp; Logistical Advice (Not Medical Advice)
              </strong>
              <span>
                This advisory outlines general mountain logistics and common Himalayan travel recommendations. It does not constitute medical advice and cannot guarantee prevention of Acute Mountain Sickness (AMS). AMS can affect anyone regardless of age, fitness, or previous experience. Travelers with cardiovascular, respiratory, hypertensive, or other pre-existing conditions should consult a certified physician before planning visits exceeding 2,500 m (8,200 ft).
              </span>
            </div>
          </div>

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
                  ? `Ascending into high glacial corridors (${cityName} and beyond 3,000 m) involves lower atmospheric pressure and decreased oxygen availability. Our itineraries schedule intermediate overnight staging (e.g. Gangtok at ~1,650 m or Lachen at ~2,750 m) to assist gradual physiological adjustment before visiting high pass destinations.`
                  : `Elevations in the ridge belt (~${altitude || '2,000 m'} in ${cityName}) are generally well-tolerated by most travelers, though brisk walking on steep uphill gradients may cause noticeable exertion and elevated breathing.`}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#162620]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>Maintain steady fluid intake (3–4 liters of warm water, clear broths, or tea daily) to counteract dry mountain air.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>Pace walking deliberately; avoid heavy alcohol, sedatives, and severe physical exhaustion during initial ascent stages.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>Recognize early AMS indicators (persistent headache, nausea, dizziness). Never ascend to higher altitudes while experiencing active symptoms.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>Immediate descent is the definitive primary safety protocol if symptoms persist. Vehicles carry basic first-aid supplies and drivers are briefed on descent routes toward local primary health centres (PHCs) or military aid posts.</span>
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

      <HimalayanNightSkyModal
        isOpen={nightSkyOpen}
        onClose={() => setNightSkyOpen(false)}
        locationName={cityName}
        altitude={altitude}
      />
    </div>
  );
};
