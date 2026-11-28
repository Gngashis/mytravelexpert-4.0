import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Compass } from 'lucide-react';
import { useGpuProfile } from '../../utils/gpuTier';
import { lockBodyScroll } from '../../utils/scrollLock';

interface Constellation {
  id: string;
  name: string;
  localNote: string;
  stars: Array<[number, number]>; // Normalized [0..1, 0..0.72]
  edges: Array<[number, number]>;
}

const CONSTELLATIONS: Constellation[] = [
  {
    id: 'orion',
    name: 'Orion (Kalpurush)',
    localNote: 'Prominent above Kanchenjunga ridges on clear December–February nights.',
    stars: [
      [0.24, 0.22], [0.32, 0.24], [0.27, 0.34], [0.29, 0.35],
      [0.31, 0.36], [0.23, 0.48], [0.34, 0.47]
    ],
    edges: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1], [5, 6]]
  },
  {
    id: 'ursa-major',
    name: 'Ursa Major (Saptarishi)',
    localNote: 'Circumpolar northern sky guide visible from Lachen & Gurudongmar valleys.',
    stars: [
      [0.54, 0.18], [0.60, 0.20], [0.65, 0.24], [0.69, 0.29],
      [0.75, 0.28], [0.76, 0.36], [0.68, 0.37]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia',
    localNote: 'Distinctive W-asterism cutting across the winter Milky Way band.',
    stars: [
      [0.40, 0.14], [0.43, 0.20], [0.46, 0.16], [0.49, 0.22], [0.52, 0.15]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
  }
];

interface HimalayanNightSkyModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationName: string;
  altitude?: string | null;
}

/**
 * Effect #064 — Interactive Constellation Systems (High-Altitude Himalayan Dark-Sky Observatory).
 * Clearly labeled as a simulated clear-window night sky experience.
 */
export const HimalayanNightSkyModal: React.FC<HimalayanNightSkyModalProps> = ({
  isOpen,
  onClose,
  locationName,
  altitude
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gpu = useGpuProfile();
  const [selectedId, setSelectedId] = useState<string>('orion');
  const [pan, setPan] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!isOpen) return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spectralPalette = ['#BFD8FF', '#F4F6FF', '#FFF4DA', '#FFE2B3', '#FFD0A6'];
    const starCount = Math.round(620 * gpu.particleScale);
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random(),
      y: Math.random() * 0.78,
      r: 0.45 + Math.random() * 1.45,
      color: spectralPalette[Math.floor(Math.random() * spectralPalette.length)],
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.8 + Math.random() * 2.2
    }));

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Deep Himalayan zenith gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#04070D');
      skyGrad.addColorStop(0.68, '#0A131E');
      skyGrad.addColorStop(1, '#13221D');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft Milky Way band
      ctx.save();
      ctx.translate(w * 0.5 + pan.x * 18, h * 0.32 + pan.y * 10);
      ctx.rotate(-0.42);
      const mwGrad = ctx.createLinearGradient(0, -90, 0, 90);
      mwGrad.addColorStop(0, 'rgba(184, 139, 74, 0)');
      mwGrad.addColorStop(0.5, 'rgba(205, 222, 240, 0.085)');
      mwGrad.addColorStop(1, 'rgba(184, 139, 74, 0)');
      ctx.fillStyle = mwGrad;
      ctx.fillRect(-w, -90, w * 2, 180);
      ctx.restore();

      // Background spectral stars
      for (const s of stars) {
        const sx = s.x * w + pan.x * 24;
        const sy = s.y * h + pan.y * 14;
        const alpha = gpu.reducedMotion
          ? 0.8
          : 0.55 + 0.45 * Math.sin(now * 0.001 * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Constellation lines & bright primary stars
      for (const c of CONSTELLATIONS) {
        const isActive = c.id === selectedId;
        ctx.strokeStyle = isActive ? 'rgba(233, 215, 183, 0.72)' : 'rgba(233, 215, 183, 0.22)';
        ctx.lineWidth = isActive ? 1.4 : 0.8;
        ctx.beginPath();
        for (const [a, b] of c.edges) {
          const [ax, ay] = c.stars[a];
          const [bx, by] = c.stars[b];
          ctx.moveTo(ax * w + pan.x * 30, ay * h + pan.y * 18);
          ctx.lineTo(bx * w + pan.x * 30, by * h + pan.y * 18);
        }
        ctx.stroke();

        for (const [sxNorm, syNorm] of c.stars) {
          const sx = sxNorm * w + pan.x * 30;
          const sy = syNorm * h + pan.y * 18;
          ctx.fillStyle = isActive ? '#FAF8F3' : '#CBD5E1';
          ctx.beginPath();
          ctx.arc(sx, sy, isActive ? 2.6 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Himalayan Mountain Ridge Silhouette
      ctx.fillStyle = '#070B0D';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.76);
      ctx.lineTo(w * 0.14, h * 0.68);
      ctx.lineTo(w * 0.28, h * 0.74);
      ctx.lineTo(w * 0.46, h * 0.58);
      ctx.lineTo(w * 0.61, h * 0.69);
      ctx.lineTo(w * 0.78, h * 0.62);
      ctx.lineTo(w * 0.92, h * 0.72);
      ctx.lineTo(w, h * 0.68);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      if (!gpu.reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen, selectedId, pan.x, pan.y, gpu.particleScale, gpu.reducedMotion]);

  if (!isOpen) return null;

  const activeConstellation = CONSTELLATIONS.find((c) => c.id === selectedId) || CONSTELLATIONS[0];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Simulated Himalayan Night Sky over ${locationName}`}
      className="fixed inset-0 z-[100] bg-[#04070D]/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl h-[80vh] rounded-3xl overflow-hidden border border-[#B88B4A]/35 bg-[#04070D] flex flex-col">
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => {
            if (gpu.reducedMotion || gpu.isTouch) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setPan({
              x: ((e.clientX - rect.left) / rect.width - 0.5) * -1,
              y: ((e.clientY - rect.top) / rect.height - 0.5) * -1
            });
          }}
          className="absolute inset-0 w-full h-full"
        />

        {/* Top Bar */}
        <div className="relative z-10 p-5 flex items-start justify-between gap-4">
          <div className="mte-spatial-glass rounded-2xl px-4 py-3">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A]">
              <Sparkles className="w-3.5 h-3.5" />
              High-Altitude Dark-Sky Observatory · {altitude || '3,000 M+'}
            </span>
            <h3 className="font-serif-display text-2xl text-[#FAF8F3] mt-0.5">
              Night Sky Over {locationName}
            </h3>
            <p className="font-mono-tech text-[10px] text-[#FAF8F3]/65 mt-0.5">
              Simulated clear-window celestial view (artistic astronomical illustration).
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close night sky observatory"
            className="w-11 h-11 rounded-full bg-[#080C0E]/80 hover:bg-[#C85A32] border border-[#FAF8F3]/20 text-[#FAF8F3] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Constellation Selector */}
        <div className="relative z-10 mt-auto p-5">
          <div className="mte-spatial-glass rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#B88B4A]">
                <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>Selected Constellation</span>
              </div>
              <p className="font-serif-display text-xl text-[#FAF8F3]">{activeConstellation.name}</p>
              <p className="text-xs text-[#FAF8F3]/78 mt-0.5">{activeConstellation.localNote}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CONSTELLATIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider cursor-pointer transition-all ${
                    c.id === selectedId
                      ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold'
                      : 'bg-[#FAF8F3]/10 text-[#FAF8F3]/80 hover:bg-[#FAF8F3]/20'
                  }`}
                >
                  {c.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
