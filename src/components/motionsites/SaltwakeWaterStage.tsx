import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Waves } from 'lucide-react';

/**
 * Reused directly from MotionSites `saltwake-pirate-hero` (#16) extracted code blocks
 * (`source_code/snippet_7.txt` harmonic sine-wave SVG generator & `snippet_8.txt` 64x36 canvas shade):
 * Adapted to showcase MyTravelExpert's verified Sacred Lakes & River Valleys:
 * 01. Tsomgo Glacial Lake (12,400 ft, Sikkim)
 * 02. Sumendu / Mirik Lake (4,905 ft, Darjeeling)
 * 03. Murti & Teesta River Valleys (Dooars & Kalimpong)
 */
const WATER_CHAPTERS = [
  {
    id: '01',
    title: 'Tsomgo & Khecheopalri Sacred Lakes',
    subtitle: 'Sikkim Glacial & Wish-Fulfilling Alpine Waters',
    altitude: '12,400 ft (3,780 m) · East & West Sikkim',
    packageSlug: 'gangtok-tsomgo-lake-tour',
    packageLabel: 'SIKKIM (NATHULA) 3N-4D — ₹10,500 /pax',
    description:
      'Experience the crystal-clear waters of Tsomgo Lake along the Nathula Pass highway and the tranquil forest sanctuary of Khecheopalri Lake near Pelling.'
  },
  {
    id: '02',
    title: 'Sumendu (Mirik) Lake & Pine Promenade',
    subtitle: 'Boating, Footbridge & Tea Estate Reflections',
    altitude: '4,905 ft (1,495 m) · Darjeeling District',
    packageSlug: 'kalimpong-darjeeling-mirik',
    packageLabel: 'DARJEELING(via Kalimpong) 4N-5D — ₹12,500 /pax',
    description:
      'Cross the 80-foot arching footbridge over Mirik Lake surrounded by Cryptomeria japonica pine groves, horse-riding trails, and rolling Darjeeling tea gardens.'
  },
  {
    id: '03',
    title: 'Murti, Jayanti & Teesta River Corridors',
    subtitle: 'Himalayan Foothill Rivers & Wildlife Banks',
    altitude: 'Foothills to 4,500 ft · Dooars & Kalimpong',
    packageSlug: 'dooars-tour-package-3n-4d',
    packageLabel: 'DOOARS TOUR PACKAGE – 3N/4D — ₹9,500 /pax',
    description:
      'Unwind beside the pebble-strewn banks of the Murti and Jayanti rivers bordering Gorumara and Buxa Tiger Reserve, or trace the emerald Teesta River to Kalimpong.'
  }
];

export const SaltwakeWaterStage: React.FC = () => {
  const [activeChapter, setActiveChapter] = useState(0);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const vesselRef = useRef<HTMLDivElement | null>(null);
  const shadeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Harmonic Sine-Wave SVG Generator + 64x36 Dappled Foliage Shadow Canvas from saltwake-pirate-hero (#16)
  useEffect(() => {
    let rafId: number;
    const start = performance.now();

    const waveConfigs = [
      { baseY: 85, amp1: 10, freq1: 0.006, speed1: 0.0012, amp2: 5, freq2: 0.014, speed2: 0.002 },
      { baseY: 110, amp1: 14, freq1: 0.005, speed1: -0.0015, amp2: 6, freq2: 0.012, speed2: 0.0018 },
      { baseY: 135, amp1: 16, freq1: 0.007, speed1: 0.0018, amp2: 8, freq2: 0.015, speed2: -0.0022 },
      { baseY: 162, amp1: 12, freq1: 0.008, speed1: -0.002, amp2: 6, freq2: 0.018, speed2: 0.0026 },
      { baseY: 188, amp1: 9, freq1: 0.009, speed1: 0.0024, amp2: 4, freq2: 0.02, speed2: -0.003 }
    ];

    const animate = (now: number) => {
      const t = now - start;
      const width = 1440;
      const step = 36;

      waveConfigs.forEach((cfg, idx) => {
        const pathEl = pathRefs.current[idx];
        if (!pathEl) return;
        let d = `M 0 240`;
        for (let x = 0; x <= width; x += step) {
          const y =
            cfg.baseY +
            Math.sin(x * cfg.freq1 + t * cfg.speed1) * cfg.amp1 +
            Math.cos(x * cfg.freq2 + t * cfg.speed2) * cfg.amp2;
          d += ` L ${x} ${y.toFixed(1)}`;
        }
        d += ` L ${width} 240 Z`;
        pathEl.setAttribute('d', d);
      });

      // Coupled Vessel Buoyancy on Wave 2
      if (vesselRef.current) {
        const centerX = 720;
        const cfg = waveConfigs[2];
        const waveY =
          Math.sin(centerX * cfg.freq1 + t * cfg.speed1) * cfg.amp1 +
          Math.cos(centerX * cfg.freq2 + t * cfg.speed2) * cfg.amp2;
        const pitch = Math.cos(centerX * cfg.freq1 + t * cfg.speed1) * 3.2;
        vesselRef.current.style.transform = `translate3d(0, ${waveY * 0.55}px, 0) rotate(${pitch}deg)`;
      }

      // 64x36 Dappled Pine/Forest Shade Canvas (snippet_8.txt)
      const canvas = shadeCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 64, 36);
          ctx.fillStyle = 'rgba(11, 17, 24, 0.06)';
          for (let i = 0; i < 5; i++) {
            const sway = Math.sin(t * 0.001 + i) * 6;
            ctx.beginPath();
            ctx.ellipse(10 + i * 13 + sway, 6, 12, 4, (i * 0.3) + sway * 0.02, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const current = WATER_CHAPTERS[activeChapter];

  return (
    <section id="glacial-lakes" className="relative bg-[#F7F5F0] text-[#0B1118] pt-16 overflow-hidden border-t border-[#0B1118]/10">
      {/* Procedural 64x36 Dappled Pine Shadow Canvas */}
      <canvas
        ref={shadeCanvasRef}
        width={64}
        height={36}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-65"
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#C87D4B] flex items-center gap-2">
              <Waves className="w-4 h-4" />
              <span>Sacred Glacial Lakes & Foothill Rivers · Procedural Wave Stage</span>
            </span>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#0B1118] mt-1">
              Alpine Waters of Sikkim, Mirik & Dooars
            </h2>
          </div>

          {/* 3 Chapter Selector Pills */}
          <div role="tablist" aria-label="Sacred Lakes and Rivers chapters" className="flex flex-wrap gap-2">
            {WATER_CHAPTERS.map((chap, idx) => (
              <button
                key={chap.id}
                id={`water-tab-${chap.id}`}
                role="tab"
                aria-selected={activeChapter === idx}
                aria-controls={`water-panel-${chap.id}`}
                onClick={() => setActiveChapter(idx)}
                className={`px-4 py-2.5 rounded-xl font-mono-tech text-xs transition-all cursor-pointer ${
                  activeChapter === idx
                    ? 'bg-[#0B1118] text-[#F7F5F0] shadow-md'
                    : 'bg-[#EAE5DC] text-[#0B1118]/75 hover:bg-[#0B1118]/10'
                }`}
              >
                {chap.id} · {chap.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Active Chapter Card */}
        <div
          role="tabpanel"
          id={`water-panel-${current.id}`}
          aria-labelledby={`water-tab-${current.id}`}
          className="mt-8 p-6 sm:p-8 rounded-2xl cream-glass-hud border border-[#0B1118]/12 max-w-3xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs text-[#C87D4B]">
            <span>CHAPTER {current.id} — {current.subtitle.toUpperCase()}</span>
            <span>{current.altitude}</span>
          </div>
          <h3 className="font-serif-display text-2xl sm:text-4xl text-[#0B1118] mt-2">
            {current.title}
          </h3>
          <p className="text-sm text-[#0B1118]/75 mt-2 leading-relaxed">{current.description}</p>
          <div className="mt-5 pt-4 border-t border-[#0B1118]/10 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#0B1118]">
              {current.packageLabel}
            </span>
            <Link
              to={`/packages/${current.packageSlug}`}
              className="px-4 py-2 rounded-lg bg-[#C87D4B] text-[#0B1118] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <span>View Package Itinerary</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 5-Layer Procedural Harmonic Sine-Wave SVG Stage (from saltwake-pirate-hero #16) */}
      <div className="relative h-56 sm:h-64 w-full mt-4">
        {/* Floating Vessel / Lakeside Pavilion Silhouette */}
        <div
          ref={vesselRef}
          className="absolute left-1/2 -translate-x-1/2 bottom-16 z-20 pointer-events-none flex flex-col items-center"
        >
          <div className="px-3 py-1 rounded-full bg-[#0B1118] text-[#F7F5F0] font-mono-tech text-[10px] tracking-wider shadow-lg mb-2">
            {current.altitude}
          </div>
          {/* Custom local illustration (replaces the demo pirate-ship asset): a simple floating lantern marker */}
          <svg viewBox="0 0 64 80" className="w-12 sm:w-14 h-16 drop-shadow-xl" aria-hidden="true">
            <line x1="32" y1="2" x2="32" y2="14" stroke="#0B1118" strokeWidth="2" />
            <path d="M18 18h28l4 30H14z" fill="#C87D4B" stroke="#0B1118" strokeWidth="2" />
            <rect x="24" y="24" width="16" height="18" rx="3" fill="#F7F5F0" opacity="0.85" />
            <path d="M10 56c6 6 12 6 22 0s16-6 22 0v8H10z" fill="#0B1118" opacity="0.8" />
          </svg>
        </div>

        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <path
            ref={(el) => { pathRefs.current[0] = el; }}
            fill="rgba(45, 90, 76, 0.22)"
          />
          <path
            ref={(el) => { pathRefs.current[1] = el; }}
            fill="rgba(45, 90, 76, 0.38)"
          />
          <path
            ref={(el) => { pathRefs.current[2] = el; }}
            fill="rgba(200, 125, 75, 0.32)"
          />
          <path
            ref={(el) => { pathRefs.current[3] = el; }}
            fill="rgba(11, 17, 24, 0.72)"
          />
          <path
            ref={(el) => { pathRefs.current[4] = el; }}
            fill="#0B1118"
          />
        </svg>
      </div>
    </section>
  );
};
