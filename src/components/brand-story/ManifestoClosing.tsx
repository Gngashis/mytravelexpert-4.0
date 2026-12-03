import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Compass,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Calendar
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface SeasonPath {
  id: string;
  label: string;
  window: string;
  atmosphere: string;
  image: string;
  imageAlt: string;
  glow: string;
  conciergePrompt: string;
  enquirySubtitle: string;
  territory: {
    name: string;
    detail: string;
    href: string;
  };
  circuit: {
    name: string;
    detail: string;
    href: string;
  };
}

const SEASON_PATHS: SeasonPath[] = [
  {
    id: 'spring',
    label: 'First-Flush Spring',
    window: 'Mar — May',
    atmosphere: 'Rhododendron blooms across North Sikkim valleys, crisp Tiger Hill dawns, and clear overland passes.',
    image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    imageAlt: 'Kanchenjunga peaks illuminated in spring dawn above Darjeeling',
    glow: 'radial-gradient(ellipse 68% 60% at 50% 25%, rgba(200,90,50,0.20), rgba(184,139,74,0.10) 48%, transparent 74%)',
    conciergePrompt: 'Design a spring (March–May) Darjeeling and North Sikkim rhododendron journey from Bagdogra',
    enquirySubtitle: 'Spring (Mar–May) Darjeeling & Sikkim corridor from Bagdogra (IXB)',
    territory: {
      name: 'Darjeeling · Queen of the Himalayas',
      detail: '2,042 M · Tea estates & UNESCO rail loops',
      href: '/destinations/darjeeling-queen-of-the-himalayas'
    },
    circuit: {
      name: 'Darjeeling Heritage Circuit (4N / 5D)',
      detail: 'Private Bagdogra dispatch · Bespoke quote',
      href: '/packages/darjeeling-4n-5d'
    }
  },
  {
    id: 'autumn',
    label: 'Post-Monsoon Clarity',
    window: 'Oct — Dec',
    atmosphere: 'Post-rain visibility across Kanchenjunga ridges, golden pine valleys in Bhutan, and serene monastery trails.',
    image: '/images/himalayas/bhutan_dzong.jpg',
    imageAlt: 'Bhutanese dzong framed by clear autumn Himalayan skies',
    glow: 'radial-gradient(ellipse 68% 60% at 50% 25%, rgba(184,139,74,0.22), rgba(200,90,50,0.08) 48%, transparent 74%)',
    conciergePrompt: 'Plan an autumn (Oct–Dec) Royal Bhutan overland journey via Phuentsholing with SDF guidance',
    enquirySubtitle: 'Autumn (Oct–Dec) Bhutan & Himalayan clarity corridor from Bagdogra (IXB)',
    territory: {
      name: 'Thimphu, Paro & Punakha',
      detail: '2,334–3,120 M · Official Bhutan SDF guidance',
      href: '/destinations/thimphu-paro-punakha'
    },
    circuit: {
      name: 'Bhutan Overland Circuit (5N / 6D)',
      detail: 'Phuentsholing to Paro · Bespoke quote',
      href: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d'
    }
  },
  {
    id: 'winter',
    label: 'High-Pass Silence',
    window: 'Dec — Feb',
    atmosphere: 'Snow-dusted Old Silk Route switchbacks above Zuluk, quiet monasteries, and crystalline winter sunrises.',
    image: '/images/himalayas/nathula.jpg',
    imageAlt: 'Snow-covered Eastern Himalayan pass along the East Sikkim corridor',
    glow: 'radial-gradient(ellipse 68% 60% at 50% 25%, rgba(164,198,214,0.22), rgba(184,139,74,0.08) 48%, transparent 74%)',
    conciergePrompt: 'Help me plan a winter Zuluk Old Silk Route and East Sikkim itinerary with permit timings',
    enquirySubtitle: 'Winter (Dec–Feb) Zuluk Old Silk Route & East Sikkim from Bagdogra (IXB)',
    territory: {
      name: 'Zuluk & The Old Silk Route',
      detail: '2,865–4,000 M · 32 hairpins & Rongli permits',
      href: '/destinations/zuluk-silk-route-adventure-himalayan-views'
    },
    circuit: {
      name: 'Zuluk Silk Route Expedition (3N / 4D)',
      detail: 'High-clearance SUV · Bespoke quote',
      href: '/packages/zuluk-silk-route-3n-4d'
    }
  },
  {
    id: 'foothills',
    label: 'Emerald Foothills',
    window: 'Oct — Apr',
    atmosphere: 'Morning fog over Jaldapara and Gorumara sal forests, river crossings, and unhurried wildlife mornings.',
    image: '/images/himalayas/dooars.jpg',
    imageAlt: 'Emerald sal forest and river valley in the Dooars foothills',
    glow: 'radial-gradient(ellipse 68% 60% at 50% 25%, rgba(92,148,110,0.22), rgba(184,139,74,0.08) 48%, transparent 74%)',
    conciergePrompt: 'Plan a relaxed Dooars forest lodge and wildlife journey starting from Bagdogra',
    enquirySubtitle: 'Dooars & Foothills (Oct–Apr) wildlife & forest corridor from Bagdogra (IXB)',
    territory: {
      name: 'Dooars · Gateway to Wildlife',
      detail: '180–450 M · 2 hrs from Bagdogra (IXB)',
      href: '/destinations/dooars-the-gateway-to-wildlife'
    },
    circuit: {
      name: 'Dooars Forest & River Circuit (3N / 4D)',
      detail: 'Gorumara & Jaldapara · Bespoke quote',
      href: '/packages/dooars-tour-package-3n-4d'
    }
  }
];

/**
 * Act V — Wave 11 Interactive Closing Experience.
 * Bridges the Himalayan Brand Story directly into seasonal destination discovery
 * and multi-channel journey planning with tactile desktop & mobile compositions.
 */
export const ManifestoClosing: React.FC = () => {
  const [activeSeasonIdx, setActiveSeasonIdx] = useState(0);
  const season = SEASON_PATHS[activeSeasonIdx];

  return (
    <section
      aria-label="Begin Your Himalayan Journey"
      className="hm-grain relative py-20 sm:py-28 lg:py-32 bg-[#080C0E] text-[#FAF8F3] overflow-hidden"
    >
      {/* Cross-Fading Twilight Seasonal Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {SEASON_PATHS.map((item, idx) => (
          <img
            key={item.id}
            src={item.image}
            alt={item.imageAlt}
            loading="lazy"
            decoding="async"
            className={`hm-plate-img absolute inset-0 w-full h-full object-cover ${
              idx === activeSeasonIdx ? 'opacity-34 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080C0E] via-[#080C0E]/78 to-[#080C0E]/92"
        />
        <div
          aria-hidden="true"
          className="hm-ambient-wash absolute inset-0 pointer-events-none"
          style={{ background: season.glow }}
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-10">
        {/* Editorial Closing Header */}
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620]/90 border border-[#B88B4A]/40 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#E9D7B7]">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>The Invitation · Begin Your Crossing</span>
          </span>

          <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-light text-[#FAF8F3] leading-[1.03] tracking-[-0.02em]">
            Tell us the season you dream of.{' '}
            <em className="italic text-[#E9D7B7]">We will shape the altitude.</em>
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-[#FAF8F3]/78 max-w-2xl mx-auto font-light leading-relaxed">
            Choose a Himalayan travel window below to preview its atmosphere, territory dossier, and signature circuit—or speak directly with our Bagdogra operations desk.
          </p>
        </div>

        {/* Interactive Season Selector Rail */}
        <div
          role="tablist"
          aria-label="Choose a Himalayan Travel Season"
          className="mt-9 sm:mt-11 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {SEASON_PATHS.map((item, idx) => {
            const isSelected = idx === activeSeasonIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  triggerTactileFeedback('light');
                  setActiveSeasonIdx(idx);
                }}
                className={`cc-tactile-press min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-lg ring-1 ring-[#E9D7B7]/45'
                    : 'bg-[#121D19]/90 text-[#FAF8F3]/78 border border-[#FAF8F3]/16 hover:border-[#B88B4A] hover:text-[#FAF8F3]'
                }`}
              >
                <Calendar className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FAF8F3]' : 'text-[#B88B4A]'}`} />
                <span>{item.label}</span>
                <span className="opacity-75">· {item.window}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Seasonal Discovery & Planning Stage */}
        <div className="hm-reticle mt-6 rounded-[28px] bg-[#0E1518]/84 backdrop-blur-md border border-[#B88B4A]/34 p-5 sm:p-8 lg:p-10 shadow-[0_32px_100px_rgba(0,0,0,0.58)] space-y-7">
          {/* Selected Season Narrative + Verified Discovery Bridge Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2.5 text-left">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#B88B4A] block">
                {season.window} · Seasonal Atmosphere
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-light text-[#FAF8F3] leading-tight">
                {season.label}
              </h3>
              <p className="text-sm text-[#FAF8F3]/78 font-light leading-relaxed">
                {season.atmosphere}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Link
                to={season.territory.href}
                onClick={() => triggerTactileFeedback('light')}
                className="hm-bridge-card group p-4 sm:p-5 rounded-2xl bg-[#121D19]/92 border border-[#FAF8F3]/14 hover:border-[#B88B4A] flex flex-col justify-between gap-3 text-left"
              >
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />
                    Territory Dossier
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#E9D7B7] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div>
                  <span className="font-serif-display text-xl text-[#FAF8F3] group-hover:text-[#E9D7B7] transition-colors block leading-snug">
                    {season.territory.name}
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#FAF8F3]/62 block mt-1">
                    {season.territory.detail}
                  </span>
                </div>
              </Link>

              <Link
                to={season.circuit.href}
                onClick={() => triggerTactileFeedback('light')}
                className="hm-bridge-card group p-4 sm:p-5 rounded-2xl bg-[#121D19]/92 border border-[#FAF8F3]/14 hover:border-[#B88B4A] flex flex-col justify-between gap-3 text-left"
              >
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
                    Signature Circuit
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#E9D7B7] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div>
                  <span className="font-serif-display text-xl text-[#FAF8F3] group-hover:text-[#E9D7B7] transition-colors block leading-snug">
                    {season.circuit.name}
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#FAF8F3]/62 block mt-1">
                    {season.circuit.detail}
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Multi-Channel Action Dock — Responsive Desktop Row & Tailored Mobile Grid */}
          <div className="pt-6 border-t border-[#FAF8F3]/12 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                triggerTactileFeedback('confirm');
                openQuickEnquiry({
                  type: 'custom',
                  title: `${season.label} Himalayan Journey`,
                  subtitle: season.enquirySubtitle,
                  priceLabel: 'Bespoke Quotation'
                });
              }}
              className="cc-btn-vermilion w-full sm:w-auto px-6 py-3.5 font-mono-tech text-xs uppercase justify-center cursor-pointer shadow-xl"
            >
              <Sparkles className="w-4 h-4" />
              <span>Plan This Journey</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  window.dispatchEvent(
                    new CustomEvent('mte-open-concierge', {
                      detail: {
                        tab: 'chat',
                        prompt: season.conciergePrompt
                      }
                    })
                  );
                }}
                className="min-h-[46px] px-4 sm:px-5 py-2.5 rounded-full bg-[#162620]/95 hover:bg-[#1E332B] border border-[#B88B4A]/45 text-[#E9D7B7] font-mono-tech text-[11px] sm:text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
                <span>Ask Aria AI</span>
              </button>

              <Link
                to="/planner"
                onClick={() => triggerTactileFeedback('light')}
                className="min-h-[46px] px-4 sm:px-5 py-2.5 rounded-full bg-[#080C0E]/80 hover:bg-[#162620] border border-[#FAF8F3]/22 hover:border-[#B88B4A] text-[#FAF8F3] font-mono-tech text-[11px] sm:text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                <span>Trip Studio</span>
              </Link>

              <Link
                to="/contact"
                onClick={() => triggerTactileFeedback('light')}
                className="min-h-[46px] px-4 sm:px-5 py-2.5 rounded-full border border-[#FAF8F3]/20 hover:border-[#B88B4A] text-[#FAF8F3]/90 hover:text-[#FAF8F3] font-mono-tech text-[11px] sm:text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                <span>Written Desk</span>
              </Link>

              <a
                href={buildWhatsAppUrl(
                  `Hello MyTravelExpert! I just read your Himalayan Manifesto and would like to plan a ${season.label} (${season.window}) journey.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 sm:px-5 py-2.5 rounded-full border border-[#FAF8F3]/20 hover:border-[#B88B4A] text-[#FAF8F3]/85 hover:text-[#FAF8F3] font-mono-tech text-[11px] sm:text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
