import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Sparkles } from 'lucide-react';
import { ParallaxPlate, MagneticWrap, VelocityReveal, triggerHaptic } from '../motion/MonasteryMotion';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

export const KanchenjungaManifestoBand: React.FC = () => {
  return (
    <section
      aria-label="Eastern Himalayan Editorial Manifesto"
      className="relative w-full min-h-[72vh] sm:min-h-[80vh] bg-[#070A09] text-[#F8F7F4] overflow-hidden flex items-center border-b border-[#B88B4A]/20"
    >
      {/* Full-Bleed GPU-Composited Parallax Panorama */}
      <ParallaxPlate
        src="/images/himalayas/kanchenjunga_sunrise.jpg"
        alt="Alpenglow across the Kanchenjunga massif at dawn"
        width={1376}
        height={768}
        intensity={28}
        className="absolute inset-0 w-full h-full"
        imgClassName="opacity-55"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070A09]/85 via-[#070A09]/40 to-[#070A09]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,155,84,0.12)_0%,transparent_62%)]"
        />
      </ParallaxPlate>

      {/* Centered Museum Manifesto Composition */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 w-full py-20 sm:py-28">
        <VelocityReveal>
          <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8">
            <div className="inline-flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#E2B974]">
              <span className="w-8 h-px bg-[#C89B54]" />
              <span>27.7025° N · 88.1475° E · The Eastern Himalayan Ethos</span>
              <span className="w-8 h-px bg-[#C89B54]" />
            </div>

            <h2 className="font-serif-display text-4xl sm:text-6xl lg:text-[4.65rem] leading-[0.98] text-[#F8F7F4] font-light">
              High passes reward those who travel with{' '}
              <em className="italic text-[#E2B974]">local rhythm,</em> never haste.
            </h2>

            <p className="text-base sm:text-lg text-[#F8F7F4]/80 font-light leading-relaxed max-w-2xl mx-auto">
              Every circuit is dispatched directly from our Bagdogra (IXB) operations desk—pairing
              acclimatised overnight sanctuaries with mountain-bred drivers, real permit windows,
              and unhurried dawns beneath Mount Kanchenjunga.
            </p>

            {/* Three Quiet Altitude Coordinates */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-2xl mx-auto pt-3 border-y border-white/12 py-4 sm:py-5">
              <div>
                <span className="font-mono-tech text-lg sm:text-2xl font-bold text-[#E2B974] block">126 m</span>
                <span className="font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#F8F7F4]/72">
                  Bagdogra IXB
                </span>
              </div>
              <div className="sm:border-x border-white/12 px-2">
                <span className="font-mono-tech text-lg sm:text-2xl font-bold text-[#F8F7F4] block">2,042 m</span>
                <span className="font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#F8F7F4]/72">
                  Darjeeling
                </span>
              </div>
              <div>
                <span className="font-mono-tech text-lg sm:text-2xl font-bold text-[#E2B974] block">5,425 m</span>
                <span className="font-mono-tech text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#F8F7F4]/72">
                  Gurudongmar
                </span>
              </div>
            </div>

            {/* Dual Editorial Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 pt-2">
              <MagneticWrap className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    openQuickEnquiry({
                      type: 'custom',
                      title: 'Private Eastern Himalayan Expedition',
                      subtitle: 'Direct Bagdogra (IXB) desk route design & custom quotation',
                      priceLabel: 'Custom Desk Quotation'
                    });
                  }}
                  className="cc-btn-vermilion mte-clay-primary mte-clay-vermilion text-xs w-full sm:w-auto cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Commission a Private Route</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </MagneticWrap>

              <MagneticWrap strength={0.16} className="w-full sm:w-auto">
                <Link
                  to="/planner#route-intelligence"
                  className="mte-clay-primary mte-clay-obsidian min-h-[46px] px-6 py-3 rounded-full border border-[#FAF8F3]/25 hover:border-[#B88B4A] font-mono-tech text-xs uppercase tracking-wider text-[#FAF8F3] inline-flex items-center justify-center gap-2 transition-colors w-full sm:w-auto"
                >
                  <Compass className="w-4 h-4 text-[#E2B974]" />
                  <span>Explore Route Intelligence</span>
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </VelocityReveal>
      </div>
    </section>
  );
};
