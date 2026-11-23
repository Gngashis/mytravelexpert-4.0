import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mountain,
  Flame,
  Zap,
  Utensils,
  MapPin,
  Check,
  ShieldCheck,
  ArrowUpRight,
  ChevronDown
} from 'lucide-react';
import { HOTELS } from '../../data/businessData';
import { SANCTUARY_TELEMETRY, SanctuaryTelemetry } from './sanctuaryData';

export const SanctuarySpecsMatrix: React.FC = () => {
  const [selectedAltitudeFilter, setSelectedAltitudeFilter] = useState<string>('all');

  const filteredHotels = HOTELS.filter((h) => {
    if (selectedAltitudeFilter === 'all') return true;
    const telem = SANCTUARY_TELEMETRY[h.canonical_slug] || SANCTUARY_TELEMETRY[h.slug];
    return telem?.altitudeBand === selectedAltitudeFilter;
  });

  return (
    <section className="w-full max-w-full overflow-hidden rounded-3xl bg-[#162620] text-[#F4F0E8] p-6 sm:p-10 border border-white/10 space-y-8 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B88B4A] font-bold block mb-2">
            HIMALAYAN HOSPITALITY PROVISIONS &amp; ELEVATION CONTEXT
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8] leading-tight">
            Sanctuary Specifications &amp; Infrastructure Matrix
          </h2>
          <p className="text-xs sm:text-sm text-[#F4F0E8]/75 font-light mt-2 max-w-2xl leading-relaxed">
            Every Himalayan elevation involves specific physical infrastructure. Partner-reported provisions for seasonal heating, generator backup, and mountain outlooks are reconfirmed by our Bagdogra desk per reservation.
          </p>
        </div>

        {/* Altitude Band Filter */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Altitudes' },
            { id: 'glacial-ridge', label: 'Glacial Ridges (6,500+ ft)' },
            { id: 'capital-ridge', label: 'Capital Ridges (5,200–5,500 ft)' },
            { id: 'sacred-valley', label: 'Sacred Valleys (4,300 ft)' }
          ].map((band) => (
            <button
              key={band.id}
              type="button"
              onClick={() => setSelectedAltitudeFilter(band.id)}
              className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold flex items-center justify-center ${
                selectedAltitudeFilter === band.id
                  ? 'bg-[#C85A32] text-white shadow-sm'
                  : 'bg-white/10 text-[#F4F0E8]/80 hover:bg-white/20'
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Matrix Grid / Table */}
      <div className="w-full max-w-full overflow-x-auto overscroll-x-contain pb-2">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#B88B4A]">
              <th className="py-4 pr-6 font-semibold">Sanctuary &amp; Region</th>
              <th className="py-4 px-4 font-semibold">Elevation Band</th>
              <th className="py-4 px-4 font-semibold">Mountain Vista</th>
              <th className="py-4 px-4 font-semibold">Seasonal Heating</th>
              <th className="py-4 px-4 font-semibold">Power Backup</th>
              <th className="py-4 px-4 font-semibold">Culinary Tradition</th>
              <th className="py-4 pl-4 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-xs sm:text-sm">
            {filteredHotels.map((hotel) => {
              const telem: SanctuaryTelemetry =
                SANCTUARY_TELEMETRY[hotel.canonical_slug] ||
                SANCTUARY_TELEMETRY[hotel.slug] ||
                SANCTUARY_TELEMETRY['kingston-gangtok'];

              return (
                <tr key={hotel.slug} className="hover:bg-white/5 transition-colors">
                  {/* Name & City */}
                  <td className="py-5 pr-6">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="font-serif-display text-lg sm:text-xl text-[#F4F0E8] hover:text-[#B88B4A] transition-colors block leading-snug"
                    >
                      {hotel.name}
                    </Link>
                    <span className="font-mono-tech text-xs text-[#F4F0E8]/60 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-[#C85A32]" />
                      {hotel.city}, {hotel.state} · {hotel.category}
                    </span>
                  </td>

                  {/* Elevation */}
                  <td className="py-5 px-4 font-mono-tech">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-white/10 text-[#F4F0E8] text-xs font-semibold">
                      {telem.altitudeDisplay}
                    </span>
                    <span className="block text-[11px] text-[#B88B4A] mt-1">{telem.altitudeBandLabel}</span>
                  </td>

                  {/* Mountain Vista */}
                  <td className="py-5 px-4 max-w-[200px]">
                    <span className="text-xs text-[#F4F0E8]/90 leading-relaxed block">
                      {telem.mountainVista}
                    </span>
                  </td>

                  {/* Heating Standard */}
                  <td className="py-5 px-4 max-w-[180px]">
                    <span className="flex items-start gap-1.5 text-xs text-[#F4F0E8]/90">
                      <Flame className="w-3.5 h-3.5 text-[#C85A32] shrink-0 mt-0.5" />
                      <span>{telem.heatingSystem}</span>
                    </span>
                  </td>

                  {/* Power Redundancy */}
                  <td className="py-5 px-4 max-w-[170px]">
                    <span className="flex items-start gap-1.5 text-xs text-[#F4F0E8]/90">
                      <Zap className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                      <span>{telem.powerBackup}</span>
                    </span>
                  </td>

                  {/* Cuisine */}
                  <td className="py-5 px-4 max-w-[190px]">
                    <span className="flex items-start gap-1.5 text-xs text-[#F4F0E8]/90">
                      <Utensils className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                      <span>{telem.culinaryTradition}</span>
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-5 pl-4 text-right">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-semibold transition-all whitespace-nowrap"
                    >
                      <span>Dossier</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech text-[#F4F0E8]/70">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#B88B4A] shrink-0" />
          <span>Partner disclosures documented; heating schedules and power backup limitations reconfirmed prior to booking.</span>
        </div>
        <span className="text-[#B88B4A]">Bagdogra Operations Desk Coordination · 2026 Season</span>
      </div>
    </section>
  );
};
