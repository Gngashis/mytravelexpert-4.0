import React from 'react';
import { Sparkles } from 'lucide-react';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface CinematicPageMastheadProps {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  image: string;
  imageAlt: string;
  telemetry?: string;
  conciergePrompt?: string;
  children?: React.ReactNode;
}

/**
 * Unified obsidian-slate full-bleed photographic masthead for internal routes.
 * Exposes `data-header-theme="dark"` so AtlasNavbar automatically transitions
 * from translucent obsidian over the hero to frosted parchment on scroll.
 */
export const CinematicPageMasthead: React.FC<CinematicPageMastheadProps> = ({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  telemetry,
  conciergePrompt,
  children
}) => {
  return (
    <section
      data-header-theme="dark"
      className="relative w-full bg-[#080C0E] text-[#FAF8F3] pt-28 sm:pt-32 pb-14 sm:pb-18 overflow-hidden border-b border-[#B88B4A]/25"
    >
      {/* Full-bleed atmospheric photography */}
      <img
        src={image}
        alt={imageAlt}
        loading="eager"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#080C0E]/82 via-[#080C0E]/58 to-[#080C0E]/96 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 78% 28%, rgba(184,139,74,0.18), transparent 72%)'
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Breadcrumbs variant="dark" />
          <div className="flex items-center gap-2.5">
            {telemetry && (
              <span className="px-3.5 py-1.5 rounded-full bg-[#080C0E]/72 backdrop-blur-md border border-[#B88B4A]/35 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E9D7B7]">
                {telemetry}
              </span>
            )}
            {conciergePrompt && (
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  window.dispatchEvent(
                    new CustomEvent('mte-open-concierge', {
                      detail: { tab: 'chat', prompt: conciergePrompt }
                    })
                  );
                }}
                className="cc-tactile-press min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#162620]/85 hover:bg-[#C85A32] border border-[#B88B4A]/45 text-[#FAF8F3] font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E9D7B7]" />
                <span>Ask Aria AI</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <span className="font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#E9D7B7] font-semibold block">
              {eyebrow}
            </span>
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#FAF8F3] mt-2.5 leading-[1.03] tracking-[-0.02em]">
              {title}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-[#FAF8F3]/80 mt-4 max-w-2xl font-light leading-relaxed">
              {description}
            </p>
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </div>
    </section>
  );
};
