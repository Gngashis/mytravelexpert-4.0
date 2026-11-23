import React from 'react';
import { Compass, FileText, Mountain, ShieldCheck, MapPin, Radio } from 'lucide-react';

export const EditorialFieldDesk: React.FC = () => {
  const desks = [
    {
      desk: 'Bagdogra Operations Desk',
      location: 'Siliguri / Bagdogra Hub (IXB)',
      focus: 'Teesta valley corridor conditions, NH-10 road telemetry, airport chauffeur arrivals, and high-season transit logistics.',
      lead: 'Operations Desk'
    },
    {
      desk: 'Gangtok Regional Station',
      location: 'Development Area, Gangtok (5,500 ft)',
      focus: 'Sikkim Tourism PAP / RAP permit clearances, Nathula border crossing schedules, and North Sikkim snow advisories.',
      lead: 'Permit & Route Desk'
    },
    {
      desk: 'Darjeeling Heritage Bureau',
      location: 'Chowrasta Promenade (6,700 ft)',
      focus: 'First-flush Darjeeling tea garden harvest calendars, UNESCO Toy Train schedule integrity, and Kanchenjunga sunrise visibility reports.',
      lead: 'Culture & Tea Desk'
    },
    {
      desk: 'Dooars Forest Liaison',
      location: 'Lataguri & Jaldapara Gateways',
      focus: 'National park safari window timings, elephant corridor alerts, and monsoon riverbank sanctuary reopenings.',
      lead: 'Wildlife & Safari Desk'
    }
  ];

  return (
    <section className="rounded-3xl bg-[#162620] text-[#F4F0E8] p-6 sm:p-10 border border-white/10 space-y-8 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#C85A32] animate-pulse" />
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B88B4A] font-bold">
              FIELD RESEARCH &amp; VERIFICATION DESK
            </span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8] leading-tight">
            How Our Himalayan Dispatches Are Compiled
          </h2>
          <p className="text-xs sm:text-sm text-[#F4F0E8]/75 font-light mt-2 max-w-2xl leading-relaxed">
            Our editorial journal is not syndicated content. Every guide is compiled through direct daily radio telemetry and route updates from our regional desks across Sikkim, Darjeeling, and the Dooars.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-mono-tech text-[#B88B4A] shrink-0">
          <Radio className="w-3.5 h-3.5 text-[#C85A32]" />
          <span>LIVE SEASON 2026 TELEMETRY</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {desks.map((d) => (
          <div key={d.desk} className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-3">
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] font-bold block mb-1">
                {d.lead}
              </span>
              <h3 className="font-serif-display text-xl text-[#F4F0E8] leading-snug">{d.desk}</h3>
              <p className="font-mono-tech text-xs text-[#C85A32] flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />
                <span>{d.location}</span>
              </p>
              <p className="text-xs text-[#F4F0E8]/75 mt-2.5 leading-relaxed font-light">
                {d.focus}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center gap-1.5 text-[11px] font-mono-tech text-white/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Direct Operational Feed</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
