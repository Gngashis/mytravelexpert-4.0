import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight, Compass, Mail, ShieldCheck } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';
import { HimalayanHoloShader } from '../motion/HimalayanHoloShader';
import { HoloMaterialSurface } from '../motion/HoloMaterialSurface';

const CURATED_PROMPTS = [
  {
    eyebrow: 'PERMITS & HIGH PASSES',
    label: 'Plan 6N North Sikkim + Nathula Rules',
    prompt: 'Plan a 6N/7D North Sikkim itinerary covering Gangtok, Lachung, and Gurudongmar with Nathula Pass permit rules'
  },
  {
    eyebrow: 'CROSS-BORDER OVERLAND',
    label: 'Bhutan SDF & Paro–Punakha Route',
    prompt: 'Explain official Bhutan SDF rules and design a 5N/6D Phuentsholing, Thimphu, and Paro overland journey'
  },
  {
    eyebrow: 'HERITAGE & SLOW TRAVEL',
    label: 'Darjeeling Tea Estates & Toy Train',
    prompt: 'Create a 4N/5D Darjeeling heritage itinerary with Tiger Hill sunrise, Toy Train, and tea estate walks'
  },
  {
    eyebrow: 'OFFBEAT SILK ROUTE',
    label: 'Zuluk 32 Hairpins vs. West Sikkim',
    prompt: 'Compare the Old Silk Route Zuluk 32 hairpins with Pelling West Sikkim for a 5-day family trip'
  }
];

/**
 * Wave 8A Homepage Editorial AI Concierge Salon.
 * Provides high-craft homepage entry points into the existing Aria AI Concierge
 * without modifying the Concierge component itself.
 */
export const ConciergeInvitationBand: React.FC = () => {
  const launchConcierge = (prompt?: string) => {
    triggerTactileFeedback('confirm');
    window.dispatchEvent(
      new CustomEvent('mte-open-concierge', {
        detail: { tab: 'chat', prompt }
      })
    );
  };

  return (
    <section
      aria-label="Aria AI Himalayan Expedition Concierge"
      className="py-16 sm:py-24 bg-[#F4F0E8] cc-parchment-grain text-[#162620] border-b border-[#162620]/14"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <div className="relative rounded-[32px] bg-[#080C0E] text-[#FAF8F3] border border-[#B88B4A]/36 overflow-hidden p-7 sm:p-12 lg:p-14 shadow-[0_32px_100px_rgba(8,12,14,0.34)]">
          {/* Himalayan Holographic Shader Atmosphere */}
          <HimalayanHoloShader material="obsidian-aurora" opacity={0.62} />
          {/* Subtle Warm Alpenglow Wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 60% 70% at 92% 15%, rgba(200,90,50,0.18), rgba(184,139,74,0.08) 45%, transparent 72%)'
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left 6 cols: Editorial Invitation */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620] border border-[#B88B4A]/40 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E9D7B7]">
                <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>Aria AI · Permit-Aware Expedition Concierge</span>
              </div>

              <h2 className="font-serif-display text-3xl sm:text-5xl font-light text-[#FAF8F3] leading-[1.04] tracking-[-0.02em]">
                Shape your Himalayan route <em className="italic text-[#E9D7B7]">in conversation.</em>
              </h2>

              <p className="text-sm sm:text-base text-[#FAF8F3]/78 font-light leading-relaxed max-w-xl">
                Ask Aria about real driving times from Bagdogra (IXB), Monday closures at Nathula Pass, nationality-specific Bhutan SDF rules, or day-by-day pacing—then hand off seamlessly to our Mountain Desk Studio, written contact form, or human coordinators.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => launchConcierge()}
                  className="cc-btn-vermilion mte-clay-primary mte-clay-vermilion px-6 py-3 font-mono-tech text-xs uppercase cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open Aria Concierge</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <Link
                  to="/planner"
                  onClick={() => triggerTactileFeedback('light')}
                  className="mte-clay-primary mte-clay-cedar min-h-[46px] px-5 py-2.5 rounded-full bg-[#162620]/85 hover:bg-[#1E332B] border border-[#B88B4A]/35 font-mono-tech text-xs uppercase tracking-wider text-[#FAF8F3] inline-flex items-center gap-2 transition-colors"
                >
                  <Compass className="w-4 h-4 text-[#B88B4A]" />
                  <span>Itinerary Studio</span>
                </Link>

                <Link
                  to="/contact"
                  onClick={() => triggerTactileFeedback('light')}
                  className="mte-clay-primary mte-clay-obsidian min-h-[46px] px-4 py-2.5 rounded-full border border-[#FAF8F3]/20 hover:border-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider text-[#FAF8F3]/85 hover:text-[#FAF8F3] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#B88B4A]" />
                  <span>Written Desk</span>
                </Link>
              </div>

              <div className="pt-2 flex items-center gap-2 font-mono-tech text-[11px] text-[#FAF8F3]/55">
                <ShieldCheck className="w-4 h-4 text-[#B88B4A] shrink-0" />
                <span>Zero-price policy · Grounded in official permit data · Multi-channel desk handoff</span>
              </div>
            </div>

            {/* Right 6 cols: 4 Interactive Expedition Prompt Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CURATED_PROMPTS.map((item, idx) => (
                <HoloMaterialSurface
                  key={item.label}
                  material="antique-gold"
                  tilt={true}
                  className="rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => launchConcierge(item.prompt)}
                    className="mte-clay-card group text-left p-5 rounded-2xl bg-[#121C18]/90 hover:bg-[#162620] border border-[#FAF8F3]/12 hover:border-[#B88B4A]/60 transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[144px] w-full h-full"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                        0{idx + 1} · {item.eyebrow}
                      </span>
                      <span className="w-7 h-7 rounded-full border border-[#FAF8F3]/16 group-hover:bg-[#C85A32] group-hover:border-[#C85A32] flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#FAF8F3]" />
                      </span>
                    </div>
                    <p className="font-serif-display text-xl sm:text-2xl text-[#FAF8F3] leading-snug group-hover:text-[#E9D7B7] transition-colors">
                      {item.label}
                    </p>
                  </button>
                </HoloMaterialSurface>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
