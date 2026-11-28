import React, { useEffect, useRef, useState } from 'react';
import { CloudRain, Snowflake, Sun, Wind, Sparkles } from 'lucide-react';
import { useGpuProfile, useInViewport } from '../../utils/gpuTier';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

type SeasonKey = 'autumn' | 'winter' | 'spring' | 'monsoon';

interface SeasonPreset {
  id: SeasonKey;
  label: string;
  months: string;
  headline: string;
  detail: string;
  skyTop: string;
  skyBottom: string;
  particleColor: string;
  icon: React.ReactNode;
}

const PRESETS: SeasonPreset[] = [
  {
    id: 'autumn',
    label: 'Autumn Clear',
    months: 'Oct – Nov',
    headline: 'Crystal Kanchenjunga Visibility',
    detail: 'Crisp post-monsoon skies, golden sunrise alpenglow, and reliable high-pass road conditions.',
    skyTop: '#0E1A24',
    skyBottom: '#2B3A36',
    particleColor: 'rgba(233, 215, 183, 0.45)',
    icon: <Sun className="w-3.5 h-3.5" />
  },
  {
    id: 'winter',
    label: 'Winter Snow',
    months: 'Dec – Feb',
    headline: 'High-Pass Snowfall & Frost',
    detail: 'Sub-zero nights above 3,000 m, snow-dusted conifer ridges in North Sikkim & Zuluk, and clear dawn light.',
    skyTop: '#0A1018',
    skyBottom: '#1C2C38',
    particleColor: 'rgba(244, 248, 252, 0.8)',
    icon: <Snowflake className="w-3.5 h-3.5" />
  },
  {
    id: 'spring',
    label: 'Spring Mist',
    months: 'Mar – May',
    headline: 'Rhododendron Bloom & Cloudline',
    detail: 'Warm mountain valleys, Yumthang alpine wildflowers, and gentle morning tea-ridge mist.',
    skyTop: '#11221D',
    skyBottom: '#2E4036',
    particleColor: 'rgba(242, 222, 208, 0.5)',
    icon: <Wind className="w-3.5 h-3.5" />
  },
  {
    id: 'monsoon',
    label: 'Monsoon Rain',
    months: 'Jun – Sep',
    headline: 'Emerald Valleys & Foothill Rain',
    detail: 'Lush waterfalls and deep cedar green; extra NH10 transit buffer recommended from Bagdogra (IXB).',
    skyTop: '#0B1416',
    skyBottom: '#1A2D2B',
    particleColor: 'rgba(196, 224, 232, 0.55)',
    icon: <CloudRain className="w-3.5 h-3.5" />
  }
];

interface HimalayanWeatherPreviewProps {
  cityName: string;
  onOpenNightSky?: () => void;
  showNightSkyOption?: boolean;
}

/**
 * Effect #040 — Real-Time Weather Simulation (Illustrative Seasonal Atmosphere Preview).
 * Adaptive Canvas2D simulation with offscreen suspension and reduced-motion fallback.
 */
export const HimalayanWeatherPreview: React.FC<HimalayanWeatherPreviewProps> = ({
  cityName,
  onOpenNightSky,
  showNightSkyOption = false
}) => {
  const [season, setSeason] = useState<SeasonKey>('winter');
  const boxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gpu = useGpuProfile();
  const inView = useInViewport(boxRef, '150px 0px');

  const preset = PRESETS.find((p) => p.id === season) || PRESETS[0];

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

    const baseCount = season === 'monsoon' ? 110 : season === 'winter' ? 85 : 36;
    const count = Math.max(16, Math.round(baseCount * gpu.particleScale));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.clientWidth,
      y: Math.random() * canvas.clientHeight,
      r: season === 'winter' ? 1.2 + Math.random() * 2.4 : 1 + Math.random() * 2,
      speed: season === 'monsoon' ? 6 + Math.random() * 5 : season === 'winter' ? 0.7 + Math.random() * 1.4 : 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    }));

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (season === 'monsoon') {
        ctx.strokeStyle = preset.particleColor;
        ctx.lineWidth = 1.1;
        for (const p of particles) {
          p.x -= p.speed * 0.28;
          p.y += p.speed;
          if (p.y > h + 12) {
            p.y = -12;
            p.x = Math.random() * (w + 60);
          }
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + 13);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = preset.particleColor;
        for (const p of particles) {
          const drift = Math.sin(now * 0.0014 + p.phase) * (season === 'winter' ? 0.55 : 0.35);
          p.x += drift + (season === 'spring' ? 0.45 : 0.1);
          p.y += season === 'autumn' ? -p.speed * 0.4 : p.speed;
          if (p.y > h + 8) p.y = -8;
          if (p.y < -8) p.y = h + 8;
          if (p.x > w + 8) p.x = -8;
          if (p.x < -8) p.x = w + 8;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [season, preset.particleColor, gpu.particleScale, gpu.reducedMotion, inView]);

  return (
    <div
      ref={boxRef}
      className="relative rounded-2xl overflow-hidden border border-[#B88B4A]/30 text-[#FAF8F3] p-5 sm:p-6"
      style={{
        background: `linear-gradient(155deg, ${preset.skyTop} 0%, ${preset.skyBottom} 100%)`
      }}
    >
      {!gpu.reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}
      <div aria-hidden="true" className="mte-mist-layer opacity-70" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E9D7B7]">
            <span>Illustrative Seasonal Atmosphere · {cityName}</span>
            <span className="text-[#FAF8F3]/40">·</span>
            <span className="text-[#B88B4A]">{preset.months}</span>
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#FAF8F3]">
            {preset.headline}
          </h3>
          <p className="text-xs sm:text-sm text-[#FAF8F3]/80 font-light leading-relaxed">
            {preset.detail}
          </p>
          <p className="font-mono-tech text-[10px] text-[#FAF8F3]/55">
            Simulated seasonal mood preview — not a live meteorological forecast.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => {
            const active = p.id === season;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  setSeason(p.id);
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-full font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-sm'
                    : 'bg-[#080C0E]/55 text-[#FAF8F3]/80 border border-[#FAF8F3]/18 hover:border-[#B88B4A]'
                }`}
              >
                {p.icon}
                <span>{p.label}</span>
              </button>
            );
          })}

          {showNightSkyOption && onOpenNightSky && (
            <button
              type="button"
              onClick={() => {
                triggerTactileFeedback('light');
                onOpenNightSky();
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#162620]/85 hover:bg-[#1E332B] border border-[#B88B4A]/45 text-[#E9D7B7] font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Night Sky</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
