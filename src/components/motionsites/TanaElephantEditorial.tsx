import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

// ─────────────────────────────────────────────────────────────────────────────
// 3-Layer Parallax Depth Stage for Dooars Wildlife Corridor
// Uses an Indian/Asian elephant (`Elephas maximus indicus`) cutout in the
// Dooars sal forest & Murti riverbed (Layer 3 over Layer 2 over Layer 1).
// ─────────────────────────────────────────────────────────────────────────────

const RADIAL_TICKS = Array.from({ length: 48 }, (_, i) => i * 7.5);

export const TanaElephantEditorial: React.FC = () => {
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 18, y: ny * 10 });
  };

  return (
    <section
      id="dooars-wildlife"
      className="relative bg-[#EFF8F4] text-[#153D35] overflow-hidden border-y border-[#00A99D]/25"
    >
      {/* Fixed SVG fractalNoise paper grain overlay (opacity 0.045, mix-blend-mode: multiply) */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.045] mix-blend-multiply z-20"
        aria-hidden="true"
      >
        <filter id="tana-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#tana-paper-grain)" />
      </svg>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 1 — LAYERED HERO STAGE (2688 : 1520, 3-Layer Depth Sandwich)
          Layer 1 (z-1): Dooars Murti River & Sal Forest Backdrop
          Layer 2 (z-2): Giant "DOOARS" Serif Title
          Layer 3 (z-3): Foreground Indian/Asian Elephant (`Elephas maximus indicus`) Cutout
         ═══════════════════════════════════════════════════════════════════════ */}
      <div
        className="tana-stage-frame select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      >
        {/* Layer 1 (z-index: 1): Full-bleed Dooars forest & river photograph */}
        <img
          src="/images/himalayas/dooars.jpg"
          alt="Dooars Sal Forest, Tea Gardens and Murti River Corridor"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover z-1 scale-102"
          style={{
            transform: `scale(1.03) translate3d(${-parallax.x * 0.35}px, ${-parallax.y * 0.35}px, 0)`,
            transition: 'transform 260ms ease-out'
          }}
        />
        <div className="absolute inset-0 z-1 bg-gradient-to-t from-[#0B2621]/75 via-[#0B2621]/15 to-[#0B2621]/45" />

        {/* Layer 2 (z-index: 2): Giant Display Title Behind Foreground Asian Elephant */}
        <div
          className="absolute inset-x-0 top-[18%] sm:top-[20%] z-2 flex justify-center pointer-events-none"
          aria-hidden="true"
          style={{
            transform: `translate3d(${parallax.x * 0.25}px, ${parallax.y * 0.2}px, 0)`,
            transition: 'transform 220ms ease-out'
          }}
        >
          <h2
            className="font-serif-display font-bold uppercase text-[#FFFDF7] drop-shadow-[0_8px_32px_rgba(7,28,24,0.85)] tracking-[-0.025em] leading-[0.82] text-center whitespace-nowrap"
            style={{ fontSize: 'clamp(3.8rem, 17.5vw, 16.8rem)' }}
          >
            DOOARS
          </h2>
        </div>

        {/* Layer 3 (z-index: 3): Foreground Authentic Indian / Asian Elephant (Elephas maximus indicus) Photographic Cutout */}
        <div
          className="tana-cutout-layer flex flex-col items-center justify-center pointer-events-none select-none"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            transition: 'transform 180ms ease-out'
          }}
        >
          <img
            src="/images/wildlife/elephas_maximus_cutout.webp"
            alt="Authentic Indian Asian Elephant (Elephas maximus indicus) in Gorumara & Jaldapara National Park, Dooars"
            className="w-full h-auto object-contain drop-shadow-[0_20px_40px_rgba(5,20,16,0.85)] filter contrast-[1.03]"
            draggable={false}
          />
          {/* Subtle riverbed ground shadow to anchor the elephant into the terrain */}
          <div className="w-[85%] h-5 -mt-3 rounded-[100%] bg-[#0B2621]/60 blur-md" />
        </div>

        {/* Layer 4 (z-index: 4): Top 3-Column Header & Bottom Scroll Cue */}
        <div className="absolute inset-x-0 top-0 z-4 px-4 sm:px-10 pt-4 sm:pt-7 flex items-start justify-between text-[#FFFDF7]">
          <div className="hidden sm:flex items-center gap-4 text-xs font-mono-tech uppercase tracking-[0.12em]">
            <span className="px-2.5 py-1 rounded-full bg-[#0B2621]/70 border border-[#00A99D]/40 text-[#00C4B4]">
              Gorumara
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#0B2621]/70 border border-[#00A99D]/40 text-[#00C4B4]">
              Jaldapara
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#0B2621]/70 border border-[#00A99D]/40 text-[#00C4B4]">
              Buxa Tiger Reserve
            </span>
          </div>

          <div className="text-center mx-auto sm:mx-0 px-3 py-1 rounded-xl bg-[#0B2621]/70 backdrop-blur-md border border-[#FFFDF7]/15">
            <div className="font-serif-display font-bold text-xs sm:text-sm tracking-[0.22em] uppercase text-[#F5B82E]">
              ASIAN ELEPHANT SANCTUARY
            </div>
            <div className="text-[9px] font-mono-tech tracking-[0.22em] uppercase text-[#FFFDF7]/85 mt-0.5">
              ELEPHAS MAXIMUS INDICUS · NORTH BENGAL DOOARS
            </div>
          </div>

          <Link
            to="/packages/dooars-tour-package-3n-4d"
            className="px-3.5 py-1.5 rounded-full bg-[#FF704F] text-[#FFFDF7] text-xs font-mono-tech font-bold tracking-[0.06em] hover:brightness-110 transition flex items-center gap-1 shadow-lg"
          >
            <span>3N/4D Safari — ₹9,500</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="hidden sm:flex absolute inset-x-0 bottom-4 z-4 justify-center pointer-events-none">
          <div className="px-4 py-1.5 rounded-full bg-[#0B2621]/80 backdrop-blur-md border border-[#00A99D]/40 flex items-center gap-2 text-[#FFFDF7] text-xs font-mono-tech">
            <span className="w-2 h-2 rounded-full bg-[#00C4B4] animate-ping" />
            <span>Jaldapara · Gorumara · Chilapata Forest · Murti &amp; Jayanti Rivers</span>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 2 — EDITORIAL STATEMENT WITH INLINE ROUND PHOTO PILLS
         ═══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 px-5 sm:px-10 pt-16 sm:pt-24 pb-14 sm:pb-20 max-w-[1140px] mx-auto text-center">
        <p
          className="font-serif-display font-bold uppercase text-[#153D35] tracking-[-0.015em] leading-[1.08]"
          style={{ fontSize: 'clamp(1.75rem, 4.1vw, 3.85rem)' }}
        >
          TWO HOURS EAST OF BAGDOGRA{' '}
          <span className="inline-block align-middle overflow-hidden rounded-full w-[2.35em] h-[0.86em] -translate-y-[0.07em] mx-[0.08em] border-2 border-[#00A99D] shadow-[0_6px_18px_rgba(8,127,91,0.25)]">
            <img
              src="/images/wildlife/asian_elephant_dooars_jaldapara.jpg"
              alt="Dooars Elephant Herd Brook Crossing"
              className="w-full h-full object-cover"
            />
          </span>{' '}
          LIES THE EMERALD GATEWAY TO BHUTAN — WHERE INDIAN ASIAN ELEPHANTS AND ONE-HORNED{' '}
          <span className="inline-block align-middle overflow-hidden rounded-full w-[1.95em] h-[0.86em] -translate-y-[0.07em] mx-[0.08em] border-2 border-[#FF704F] shadow-[0_6px_18px_rgba(255,112,79,0.25)]">
            <img
              src="/images/wildlife/asian_elephant_water_portrait.jpg"
              alt="Sub-Himalayan Asian Elephant"
              className="w-full h-full object-cover"
            />
          </span>{' '}
          RHINOCEROS ROAM SAL FORESTS, TEA ESTATES, AND GLACIAL RIVERBANKS.
        </p>

        {/* 66x66px Double-Ring Circular Emblem */}
        <div className="mt-10 mb-3.5 inline-flex items-center justify-center w-[66px] h-[66px] rounded-full border-2 border-[#00A99D] bg-[#FFFDF7] shadow-md">
          <div className="w-[46px] h-[46px] rounded-full border border-dashed border-[#087F5B] flex items-center justify-center text-[#087F5B]">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6h-3.5C14.1 6 13 7.1 13 8.5V9H8.5C6 9 4 11 4 13.5V19h3v-4h2v4h3v-4h2.5v4h3v-6.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5V16h1.5v-3.5C22 8.9 20.8 6 19 6z" />
            </svg>
          </div>
        </div>

        <p className="max-w-[520px] mx-auto text-[14.5px] leading-[1.6] text-[#153D35]/85">
          Our verified 3N/4D Dooars Tour Package pairs morning jungle safaris in Gorumara &amp; Jaldapara National Parks with riverside stays at Lataguri and excursions to Chilapata Forest &amp; Buxa–Jayanti.
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 3 — 3-COLUMN QUICK FACTS + ROTATING 48-TICK BADGE + 2:3 PORTRAIT
         ═══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 max-w-[1180px] mx-auto px-5 sm:px-10 pt-4 pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_1.12fr_0.96fr] gap-10 lg:gap-14 items-start">
          {/* Column 1 — Heading, Rotating 48-Tick Radial Play Badge & Narrative Copy */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-8">
              <h3
                className="font-serif-display font-bold uppercase text-[#153D35] leading-[0.94] tracking-[-0.01em]"
                style={{ fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)' }}
              >
                DOOARS
                <br />
                SAFARI FACTS
              </h3>

              {/* 84x84px Rotating 48-Tick Radial Play Badge (.spin-16s) */}
              <Link
                to="/destinations/dooars-the-gateway-to-wildlife"
                aria-label="Explore Dooars Destination Guide"
                className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center group"
              >
                <svg
                  className="w-full h-full spin-16s text-[#087F5B]"
                  viewBox="0 0 84 84"
                  fill="none"
                >
                  {RADIAL_TICKS.map((deg, idx) => (
                    <line
                      key={deg}
                      x1="42"
                      y1={idx % 2 === 0 ? '2' : '5'}
                      x2="42"
                      y2="12"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      transform={`rotate(${deg} 42 42)`}
                    />
                  ))}
                </svg>
                <span className="absolute w-10 h-10 rounded-full bg-[#FF704F] text-[#FFFDF7] flex items-center justify-center group-hover:bg-[#00A99D] transition-colors shadow-md">
                  <svg className="w-3.5 h-3.5 translate-x-[1px]" viewBox="0 0 12 14" fill="currentColor">
                    <path d="M1 1.5L10.5 7L1 12.5V1.5Z" />
                  </svg>
                </span>
              </Link>
            </div>

            <div className="space-y-4 text-[14.5px] leading-[1.62] text-[#153D35]/85 max-w-[360px]">
              <p>
                Stretching across the Himalayan foothills from the Teesta to the Sankosh River, the Dooars forms the biological bridge between North Bengal and the Kingdom of Bhutan.
              </p>
              <p>
                Departing from Bagdogra Airport (IXB) or NJP Railway Station, guests explore Gorumara National Park, Jaldapara Rhino &amp; Asian Elephant Reserve, Chilapata Forest, and Buxa–Jainti along the Bhutan border.
              </p>
            </div>
          </div>

          {/* Column 2 — Hairline Key-Value Facts Table (Strictly aligned with packages.json) */}
          <div className="lg:mt-[72px]">
            <div className="border-t-2 border-[#00A99D]/30 bg-[#FFFDF7] rounded-2xl p-4 shadow-sm">
              {[
                { label: 'CORRIDOR', value: 'Lataguri · Murti · Jaldapara · Buxa–Jainti' },
                { label: 'DURATION', value: '3 Nights / 4 Days (Ex-IXB / NJP)' },
                { label: 'PUBLISHED TARIFF', value: '₹9,500 / person (Was ₹11,000)' },
                { label: 'KEY WILDLIFE', value: 'Indian Asian Elephant, One-Horned Rhino, Gaur' }
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[1fr_1.3fr] items-baseline py-3 border-b border-[#00A99D]/20 last:border-b-0 gap-3"
                >
                  <span className="text-[11px] font-mono-tech font-bold tracking-[0.12em] uppercase text-[#087F5B]">
                    {row.label}
                  </span>
                  <span className="text-[14px] font-semibold text-[#153D35]">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openQuickEnquiry({
                    type: 'package',
                    title: 'DOOARS TOUR PACKAGE – 3N/4D',
                    subtitle: 'Lataguri · Gorumara · Jaldapara · Chilapata · Buxa–Jainti',
                    priceLabel: '₹9,500 /pax',
                    defaultDestination: 'Dooars Wildlife (Gorumara & Jaldapara)',
                    defaultDuration: '4 Days / 3 Nights'
                  })
                }
                className="btn-himalayan-coral px-5 py-2.5 text-xs font-mono-tech uppercase tracking-[0.14em] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Book 3N/4D Safari (₹9,500)</span>
              </button>
              <Link
                to="/packages/dooars-tour-package-3n-4d"
                className="btn-himalayan-teal px-5 py-2.5 text-xs font-mono-tech uppercase tracking-[0.14em]"
              >
                <span>Day-by-Day Itinerary</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Column 3 — Tall Portrait Card (aspect-ratio: 2 / 3) */}
          <div className="w-full aspect-2/3 overflow-hidden rounded-2xl bg-[#153D35] group relative shadow-xl border-2 border-[#00A99D]/35">
            <img
              src="/images/wildlife/asian_elephant_forest_tusker.jpg"
              alt="Authentic Asian Tusker (Elephas maximus indicus) in Dooars Sal Forest"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2621]/90 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2.5 rounded-xl bg-[#FFFDF7]/95 backdrop-blur-sm flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.12em] text-[#153D35] font-bold">
              <span>26.71°N · 88.76°E</span>
              <span className="text-[#087F5B]">JALDAPARA &amp; GORUMARA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
