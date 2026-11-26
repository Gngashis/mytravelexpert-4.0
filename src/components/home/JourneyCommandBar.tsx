import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Map, Ruler } from 'lucide-react';

// Option lists mirror PackagesIndexPage so the command bar routes into the
// existing package-filter mechanism (URL query params on /packages).
const CORRIDOR_OPTIONS = ['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars', 'Zuluk'] as const;
const DURATION_OPTIONS = ['All', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D'] as const;

/**
 * F06 — Journey Planning Command Bar.
 * Sits directly below the Pass Aperture hero (as a sibling — never inside
 * the hero component). Corridor + duration selects feed the existing
 * /packages filter routing via query params when "Explore Circuits" is
 * pressed. Fully responsive: stacked fields on mobile, inline on desktop.
 */
export const JourneyCommandBar: React.FC = () => {
  const navigate = useNavigate();
  const [corridor, setCorridor] = useState<string>('All');
  const [duration, setDuration] = useState<string>('All');

  const handleExplore = () => {
    const params = new URLSearchParams();
    if (corridor !== 'All') params.set('region', corridor);
    if (duration !== 'All') params.set('duration', duration);
    const qs = params.toString();
    navigate(qs ? `/packages?${qs}` : '/packages');
  };

  const selectClass =
    'w-full min-h-[48px] appearance-none bg-[#F4F0E8]/6 border border-[#B88B4A]/35 rounded-full pl-11 pr-10 py-2.5 font-mono-tech text-xs sm:text-sm uppercase tracking-[0.14em] text-[#F4F0E8] cursor-pointer focus:outline-none focus:border-[#E9D7B7] hover:border-[#E9D7B7]/70 transition-colors';

  return (
    <section aria-label="Journey planning command bar" className="relative z-10 bg-[#F4F0E8] px-5 sm:px-10 pt-8 pb-2 sm:pt-10">
      <div className="max-w-[1440px] mx-auto">
        <div className="rounded-3xl bg-[#0E1318]/96 backdrop-blur-md border border-[#B88B4A]/35 shadow-2xl px-5 sm:px-8 py-5 sm:py-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5">
            <div className="flex items-center gap-3 lg:w-56 shrink-0">
              <span className="w-9 h-9 rounded-full bg-[#B88B4A]/18 border border-[#B88B4A]/45 flex items-center justify-center shrink-0">
                <Compass className="w-4.5 h-4.5 w-[18px] h-[18px] text-[#E9D7B7]" />
              </span>
              <div>
                <span className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#B88B4A]">
                  Journey Console
                </span>
                <span className="block font-serif-display text-lg text-[#F4F0E8] leading-tight font-light">
                  Plan a Circuit
                </span>
              </div>
            </div>

            <div className="relative flex-1">
              <Map className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B88B4A] pointer-events-none" />
              <label htmlFor="journey-corridor" className="sr-only">Corridor</label>
              <select
                id="journey-corridor"
                value={corridor}
                onChange={(e) => setCorridor(e.target.value)}
                className={selectClass}
              >
                {CORRIDOR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0E1318] text-[#F4F0E8]">
                    {opt === 'All' ? '01 · Corridor — All Regions' : `01 · Corridor — ${opt}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1">
              <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B88B4A] pointer-events-none" />
              <label htmlFor="journey-duration" className="sr-only">Duration</label>
              <select
                id="journey-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={selectClass}
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0E1318] text-[#F4F0E8]">
                    {opt === 'All' ? '02 · Duration — Any Length' : `02 · Duration — ${opt}`}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExplore}
              className="cc-btn-vermilion min-h-[48px] px-7 py-2.5 font-mono-tech text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>Explore Circuits</span>
              <Compass className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
