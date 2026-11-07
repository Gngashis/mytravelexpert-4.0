import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';

/**
 * Reused from MotionSites `wild-pill-hero` (#08):
 * Split typographic stage `HI · [Stadium Video Pill] · MA` that smoothly expands
 * into a full-bleed Himalayan wilderness portal when clicked.
 */
export const WildPillPortal: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  React.useEffect(() => {
    if (!expanded) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expanded]);

  return (
    <section id="wild-portal" className="relative bg-[#0B1118] text-[#F7F5F0] py-20 overflow-hidden border-y border-[#F7F5F0]/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-[0.22em] text-[#EAE5DC]/60 mb-8">
          <span>Interactive Expedition Portal · Click Capsule to Expand</span>
          <span>27.71°N · 88.55°E · NORTH SIKKIM & BHUTAN</span>
        </div>

        <div className="relative min-h-[520px] flex items-center justify-center">
          {/* Left Split Letters */}
          <div
            className={`font-serif-display text-6xl sm:text-8xl md:text-[136px] font-light tracking-tighter text-[#F7F5F0] select-none transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              expanded ? '-translate-x-[60vw] opacity-0' : 'translate-x-0 opacity-100 mr-4 sm:mr-8'
            }`}
          >
            WILD
          </div>

          {/* Center Expanding Stadium Capsule */}
          <div
            role={expanded ? undefined : 'button'}
            tabIndex={expanded ? undefined : 0}
            aria-expanded={expanded}
            aria-label={expanded ? undefined : 'Expand Himalayan wilderness expedition video capsule'}
            onClick={() => !expanded && setExpanded(true)}
            onKeyDown={(e) => {
              if (!expanded && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setExpanded(true);
              }
            }}
            className={`relative overflow-hidden transition-all duration-800 ease-[cubic-bezier(0.76,0,0.24,1)] shadow-2xl border border-[#C87D4B]/50 focus:outline-none focus:ring-2 focus:ring-[#00C4B4] ${
              expanded
                ? 'w-full h-[520px] rounded-3xl cursor-default'
                : 'w-32 sm:w-44 h-64 sm:h-80 rounded-full cursor-pointer hover:w-48 sm:hover:w-56 group'
            }`}
          >
            <video
              src="/media/wild-pill-hero/03_prompt_asset_175fbbcd-e50a-480c-bab2-ca16d4678322.mp4"
              poster="/media/wild-pill-hero/04_prompt_asset_726b168c-da47-4682-a255-cc3e02f89bae.jpg"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1118]/90 via-[#0B1118]/30 to-black/30" />

            {!expanded ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-3">
                <span className="w-11 h-11 rounded-full bg-[#C87D4B] text-[#0B1118] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </span>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F7F5F0] mt-3">
                  Enter Portal
                </span>
              </div>
            ) : (
              <div className="absolute inset-0 p-6 sm:p-12 flex flex-col justify-between animate-blur-word">
                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1.5 rounded-full liquid-glass font-mono-tech text-xs text-[#C87D4B]">
                    UNTAMED EASTERN HIMALAYAS · SIKKIM · DOOARS · BHUTAN
                  </span>
                  <button
                    type="button"
                    aria-label="Collapse expedition portal"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpanded(false);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#0B1118]/80 border border-[#F7F5F0]/25 text-xs font-mono-tech text-[#F7F5F0] hover:border-[#C87D4B] flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Collapse Portal</span>
                  </button>
                </div>

                <div className="max-w-2xl">
                  <h3 className="font-serif-display text-3xl sm:text-5xl text-[#F7F5F0] leading-tight">
                    From One-Horned Rhino Safaris in Dooars to 17,800 ft Gurudongmar Glacial Lake
                  </h3>
                  <p className="text-xs sm:text-sm text-[#EAE5DC]/85 mt-3 leading-relaxed">
                    Every journey starts with our Bagdogra (IXB) and NJP ground crew—pairing private mountain-ready SUVs with partner hotels and high-altitude homestays.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-6">
                    <Link
                      to="/packages/dooars-tour-package-3n-4d"
                      className="px-4 py-2.5 rounded-xl bg-[#C87D4B] text-[#0B1118] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <span>Dooars Wildlife 3N/4D (₹9,500)</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/packages/gangtok-lachung-lachen"
                      className="px-4 py-2.5 rounded-xl liquid-glass text-[#F7F5F0] font-medium text-xs uppercase tracking-wider flex items-center gap-1.5 hover:border-[#C87D4B]"
                    >
                      <span>North Sikkim 6N/7D (₹22,000)</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/packages/bhutan-phuentsholing-thimphu-paro-5n-6d"
                      className="px-4 py-2.5 rounded-xl liquid-glass text-[#F7F5F0] font-medium text-xs uppercase tracking-wider flex items-center gap-1.5 hover:border-[#C87D4B]"
                    >
                      <span>Bhutan Kingdom 5N/6D (₹27,500)</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Split Letters */}
          <div
            className={`font-serif-display text-6xl sm:text-8xl md:text-[136px] font-light tracking-tighter text-[#F7F5F0] select-none transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              expanded ? 'translate-x-[60vw] opacity-0' : 'translate-x-0 opacity-100 ml-4 sm:ml-8'
            }`}
          >
            PEAKS
          </div>
        </div>
      </div>
    </section>
  );
};
