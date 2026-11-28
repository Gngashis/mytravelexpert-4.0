import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mountain, Sparkles, Compass } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';
import { useGpuProfile, useInViewport } from '../../utils/gpuTier';

interface AltitudeStratum {
  id: string;
  code: string;
  altitudeLabel: string;
  meters: string;
  zone: string;
  title: string;
  subtitle: string;
  atmosphere: string;
  glow: string;
  particleColor: string;
  particleMode: 'mist' | 'dawn' | 'incense' | 'snow';
  image: string;
  href: string;
  packageHref: string;
  conciergePrompt: string;
}

const STRATA: AltitudeStratum[] = [
  {
    id: 'foothills',
    code: 'STRATUM 01',
    altitudeLabel: '180 M — 450 M',
    meters: '180 M',
    zone: 'Emerald Foothills · Dooars',
    title: 'Riverine Sal Forests & Rhino Mist',
    subtitle: 'Jaldapara · Gorumara · Murti Riverbank',
    atmosphere:
      'Dawn fog lifting over elephant grass, slow tea-river crossings, and private forest lodges two hours east of Bagdogra.',
    glow: 'rgba(116, 168, 124, 0.24)',
    particleColor: 'rgba(218, 236, 220, 0.42)',
    particleMode: 'mist',
    image: '/images/himalayas/dooars.jpg',
    href: '/destinations/dooars-the-gateway-to-wildlife',
    packageHref: '/packages/dooars-tour-package-3n-4d',
    conciergePrompt: 'Plan a 3N/4D Dooars wildlife and river lodge itinerary from Bagdogra'
  },
  {
    id: 'tea-ridges',
    code: 'STRATUM 02',
    altitudeLabel: '1,450 M — 2,590 M',
    meters: '2,042 M',
    zone: 'Cloudline Tea Belt · Darjeeling',
    title: 'First-Flush Slopes & Heritage Steam',
    subtitle: 'Tiger Hill · Batasia Loop · Kurseong · Mirik',
    atmosphere:
      'Golden alpenglow across Kanchenjunga before 5:30 AM, heritage estate verandas, and the UNESCO mountain railway winding through cedar mist.',
    glow: 'rgba(212, 163, 89, 0.28)',
    particleColor: 'rgba(233, 215, 183, 0.48)',
    particleMode: 'dawn',
    image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    href: '/destinations/darjeeling-queen-of-the-himalayas',
    packageHref: '/packages/darjeeling-4n-5d',
    conciergePrompt: 'Design a Darjeeling tea estate and Tiger Hill sunrise 4N/5D itinerary'
  },
  {
    id: 'monastic-valleys',
    code: 'STRATUM 03',
    altitudeLabel: '2,200 M — 3,120 M',
    meters: '2,334 M',
    zone: 'Monastic Kingdom · Royal Bhutan',
    title: 'Whitewashed Dzongs & Pine Sanctuaries',
    subtitle: 'Paro Taktsang · Thimphu · Punakha · Dochula',
    atmosphere:
      'Overland crossings from Phuentsholing into tranquil cypress valleys, riverside fortresses, and seamless official SDF & entry permit preparation.',
    glow: 'rgba(200, 90, 50, 0.24)',
    particleColor: 'rgba(244, 224, 196, 0.42)',
    particleMode: 'incense',
    image: '/images/himalayas/punakha.jpg',
    href: '/destinations/thimphu-paro-punakha',
    packageHref: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d',
    conciergePrompt: 'Explain Bhutan SDF rules and a 5N/6D Phuentsholing, Thimphu & Paro overland route'
  },
  {
    id: 'glacial-line',
    code: 'STRATUM 04',
    altitudeLabel: '3,800 M — 5,430 M',
    meters: '5,430 M',
    zone: 'High Glacial Passes · North Sikkim',
    title: 'Sacred Lakes Above the Timberline',
    subtitle: 'Gurudongmar · Yumthang · Lachung · Zuluk',
    atmosphere:
      'Where rhododendron valleys yield to wind-carved snowfields and mirror-still high-altitude lakes—executed with acclimatized pacing and Army/PAP permits.',
    glow: 'rgba(164, 198, 214, 0.28)',
    particleColor: 'rgba(244, 248, 252, 0.65)',
    particleMode: 'snow',
    image: '/images/himalayas/lachen.jpg',
    href: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    packageHref: '/packages/gangtok-lachung-lachen',
    conciergePrompt: 'Plan a 6N/7D North Sikkim circuit covering Gangtok, Lachung, and Gurudongmar with permits'
  }
];

/**
 * Experience B — Living Himalayan Atmosphere:
 * Combines #041 Multi-Layer Parallax + #046 Volumetric Dawn God Rays +
 * #013 Adaptive Environmental Particles + #074 Circular Aperture Match-Cut.
 */
export const HimalayanAtmosphereBand: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(1);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gpu = useGpuProfile();
  const inView = useInViewport(sectionRef, '200px 0px');
  const current = STRATA[activeIdx];

  // #013 Adaptive environmental mist/dawn/snow particles (pauses offscreen & under reduced-motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gpu.reducedMotion || !inView) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.max(18, Math.round(52 * gpu.particleScale));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.clientWidth,
      y: Math.random() * canvas.clientHeight,
      r: current.particleMode === 'snow' ? 1.1 + Math.random() * 2.1 : 1.0 + Math.random() * 2.6,
      vx: current.particleMode === 'snow' ? -0.25 + Math.random() * 0.5 : 0.15 + Math.random() * 0.35,
      vy: current.particleMode === 'snow' ? 0.35 + Math.random() * 0.75 : -0.18 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2
    }));

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = current.particleColor;

      for (const p of particles) {
        const sway = Math.sin(now * 0.0012 + p.phase) * 0.35;
        p.x += p.vx + sway;
        p.y += p.vy;
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;
        if (p.y > h + 10) p.y = -10;
        if (p.y < -10) p.y = h + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [current.particleColor, current.particleMode, gpu.particleScale, gpu.reducedMotion, inView]);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gpu.reducedMotion || gpu.isTouch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Four Himalayan Altitude Strata"
      className="relative py-20 sm:py-28 bg-[#080C0E] text-[#FAF8F3] overflow-hidden border-y border-[#B88B4A]/22"
    >
      {/* Dynamic Atmospheric Glow Shifting by Selected Stratum */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 72% 45%, ${current.glow}, transparent 72%)`
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#FAF8F3]/12">
          <div>
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#E9D7B7]">
              <Mountain className="w-3.5 h-3.5 text-[#C85A32]" />
              Vertical Geography · 180 M to 5,430 M
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#FAF8F3] mt-2.5 leading-[1.02] tracking-[-0.02em]">
              Four Altitudes, <em className="italic text-[#E9D7B7]">Four Worlds.</em>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#FAF8F3]/74 max-w-lg font-light leading-relaxed">
            Few mountain corridors on Earth climb from subtropical rhino grasslands to 5,430-meter glacial lakes within a single expedition. Select an elevation band to preview its terrain and light.
          </p>
        </div>

        {/* Interactive Split Composition */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 5 cols: Vertical Elevation Selector Rail */}
          <div
            role="tablist"
            aria-label="Himalayan Elevation Strata"
            className="lg:col-span-5 flex flex-col divide-y divide-[#FAF8F3]/10 border-y border-[#FAF8F3]/10"
          >
            {STRATA.map((s, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerTactileFeedback('light');
                    setActiveIdx(idx);
                  }}
                  className={`group text-left py-5 px-4 sm:px-5 transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                    active
                      ? 'bg-[#121D19] border-l-2 border-l-[#C85A32]'
                      : 'hover:bg-[#FAF8F3]/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 font-mono-tech text-[10px] uppercase tracking-[0.2em]">
                      <span className={active ? 'text-[#C85A32] font-semibold' : 'text-[#B88B4A]/75'}>
                        {s.code}
                      </span>
                      <span className="text-[#FAF8F3]/35">·</span>
                      <span className="text-[#FAF8F3]/65 truncate">{s.zone}</span>
                    </div>
                    <p
                      className={`font-serif-display text-2xl sm:text-[26px] mt-1 leading-tight transition-colors ${
                        active ? 'text-[#FAF8F3]' : 'text-[#FAF8F3]/75 group-hover:text-[#FAF8F3]'
                      }`}
                    >
                      {s.title}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono-tech text-xs sm:text-sm font-semibold block ${
                        active ? 'text-[#E9D7B7]' : 'text-[#FAF8F3]/50'
                      }`}
                    >
                      {s.meters}
                    </span>
                    <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#FAF8F3]/40">
                      ELEV
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 7 cols: Full-Bleed Multi-Layer Parallax + Volumetric Dawn Rays + Mist Particles */}
          <div
            onMouseMove={handleStageMove}
            onMouseLeave={() => setPointer({ x: 0, y: 0 })}
            className="lg:col-span-7 relative rounded-3xl overflow-hidden min-h-[420px] sm:min-h-[490px] border border-[#B88B4A]/32 bg-[#0E1318] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
          >
            {/* Layer 1 (#041 Parallax + #074 Circular Aperture Match-Cut) */}
            <img
              key={current.image}
              src={current.image}
              alt={`${current.title} — ${current.subtitle}`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover mte-aperture-matchcut"
              style={{
                transform: gpu.reducedMotion
                  ? 'scale(1.03)'
                  : `scale(1.07) translate3d(${(-pointer.x * 12).toFixed(1)}px, ${(-pointer.y * 8).toFixed(1)}px, 0)`,
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            />

            {/* Layer 2 (#046 Volumetric Dawn God Rays + Atmospheric Mist) */}
            <div aria-hidden="true" className="mte-dawn-rays" />
            <div
              aria-hidden="true"
              className="mte-mist-layer"
              style={{
                transform: gpu.reducedMotion
                  ? undefined
                  : `translate3d(${(pointer.x * 8).toFixed(1)}px, ${(pointer.y * 5).toFixed(1)}px, 0)`
              }}
            />

            {/* Layer 3 (#013 Adaptive Environmental Particles) */}
            {!gpu.reducedMotion && (
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/95 via-[#080C0E]/32 to-[#080C0E]/25 pointer-events-none" />

            {/* Subtle Architectural Reticle Corners */}
            <div aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t border-l border-[#E9D7B7]/45" />
            <div aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t border-r border-[#E9D7B7]/45" />

            {/* Layer 4: Floating Telemetry Bar (Inverse micro-parallax) */}
            <div
              className="absolute top-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2"
              style={{
                transform: gpu.reducedMotion
                  ? undefined
                  : `translate3d(${(pointer.x * 4).toFixed(1)}px, ${(pointer.y * 3).toFixed(1)}px, 0)`,
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              <span className="px-3.5 py-1.5 rounded-full bg-[#080C0E]/78 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                {current.altitudeLabel} · {current.zone}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#162620]/88 border border-[#FAF8F3]/15 font-mono-tech text-[10px] uppercase tracking-wider text-[#FAF8F3]/85">
                {current.subtitle}
              </span>
            </div>

            {/* Bottom Editorial Caption & Actions */}
            <div className="absolute bottom-6 left-6 right-6 space-y-5">
              <div>
                <h3 className="font-serif-display text-3xl sm:text-4xl font-light text-[#FAF8F3] leading-tight">
                  {current.title}
                </h3>
                <p className="text-sm sm:text-base text-[#FAF8F3]/82 mt-2 max-w-xl font-light leading-relaxed">
                  {current.atmosphere}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={current.packageHref}
                  onClick={() => triggerTactileFeedback('confirm')}
                  className="cc-btn-vermilion px-5 py-2.5 font-mono-tech text-xs uppercase"
                >
                  <span>Explore Circuit</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={current.href}
                  onClick={() => triggerTactileFeedback('light')}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#080C0E]/75 hover:bg-[#162620] border border-[#FAF8F3]/22 hover:border-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider text-[#FAF8F3] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />
                  <span>Territory Dossier</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    triggerTactileFeedback('light');
                    window.dispatchEvent(
                      new CustomEvent('mte-open-concierge', {
                        detail: { tab: 'chat', prompt: current.conciergePrompt }
                      })
                    );
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#162620]/85 hover:bg-[#1E332B] border border-[#B88B4A]/40 font-mono-tech text-xs uppercase tracking-wider text-[#E9D7B7] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>Ask Aria</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
