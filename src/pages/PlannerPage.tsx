import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowUpRight,
  MessageSquare,
  Smartphone,
  Trash2,
  Compass,
  Camera,
  Headphones
} from 'lucide-react';
import {
  PACKAGES,
  COMPANY_INFO,
  buildWhatsAppUrl
} from '../data/businessData';
import { getSavedPlaces, toggleSavedPlace } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { TravelStudioItineraryBuilder } from '../components/studio/TravelStudioItineraryBuilder';
import { AiTravelPhotoStudio } from '../components/studio/AiTravelPhotoStudio';
import { HimalayanAudioTour } from '../components/studio/HimalayanAudioTour';

const INSPIRATION_PROMPTS = [
  '5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill',
  'North Sikkim expedition to Lachung, Yumthang Valley, Lachen & Gurudongmar Lake',
  'Cross-border Bhutan 6N/7D cultural & Tiger’s Nest monastery journey',
  'Short 2N/3D Kurseong or Dooars wildlife & tea garden escape from Bagdogra (IXB)',
  'Old Silk Route Zuluk 32 hairpin bends & Kupup Lake high-altitude circuit'
];

export const PlannerPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'studio' | 'photo-studio' | 'audio-tour' | 'matcher'>('studio');
  const [promptText, setPromptText] = useState(INSPIRATION_PROMPTS[0]);
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars'>('All');
  const [durationFilter, setDurationFilter] = useState<string>('Any');
  const [, setTick] = useState(0);

  // Match published packages based on natural language prompt & pills
  const matchedRecommendations = useMemo(() => {
    const q = promptText.toLowerCase();
    const scored = PACKAGES.map((pkg) => {
      let score = 0;
      if (regionFilter !== 'All' && pkg.destination.toLowerCase().includes(regionFilter.toLowerCase())) {
        score += 5;
      }
      if (durationFilter !== 'Any' && pkg.duration === durationFilter) {
        score += 4;
      }
      const words = q.split(/\s+/).filter((w) => w.length > 2);
      const hay = `${pkg.name} ${pkg.destination} ${pkg.overview} ${pkg.highlights.join(' ')}`.toLowerCase();
      words.forEach((w) => {
        if (hay.includes(w)) score += 2;
      });
      return { pkg, score };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((s) => s.pkg);
  }, [promptText, regionFilter, durationFilter]);

  const savedItems = getSavedPlaces();

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pb-24">
      {/* SECTION 1: MotionSites AI-Trip-Planner (#05) Liquid-Glass Hero */}
      <section className="relative min-h-[62vh] pt-28 pb-16 px-4 sm:px-8 bg-[#0F2922] text-[#FBF9F4] overflow-hidden flex items-center">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/images/himalayas/darjeeling_kanchenjunga_view.jpg"
            alt="Kanchenjunga mountain range over Darjeeling and Sikkim valleys"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity scale-105"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F2922] from-32% via-[#0F2922]/92 via-64% to-[#0F2922]/96 pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <Breadcrumbs variant="dark" className="mb-4" />
          <div className="max-w-3xl space-y-4">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#D96B27] font-bold block">
              EASTERN HIMALAYAN EXPEDITION &amp; ITINERARY DESIGN
            </span>
            <h1
              className="text-3xl sm:text-5xl lg:text-[52px] text-[#FBF9F4] leading-[1.06]"
              style={{ fontFamily: "'Instrument Serif', 'Cormorant Garamond', serif" }}
            >
              Every Mountain Has a Story. <br />
              <em className="font-normal italic text-[#D96B27]">Shape Yours Day by Day.</em>
            </h1>
            <p className="text-base sm:text-lg text-[#FBF9F4]/90 font-light max-w-2xl leading-relaxed">
              Design tailored circuits across Sikkim, Darjeeling, Bhutan, and the Northeast.
              Customize day-by-day activities, generate AI concept photos, and receive transparent itemized quotes from our Bagdogra desk.
            </p>
          </div>

          {/* Navigation Pill Switcher */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className={`min-h-[46px] px-5 py-2.5 rounded-full font-mono text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'studio'
                  ? 'bg-[#0D7A6F] text-white font-bold shadow-lg scale-105'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <Compass className="w-4 h-4 text-[#F5B82E]" />
              <span>Travel Studio &amp; Itinerary Builder</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('photo-studio')}
              className={`min-h-[46px] px-5 py-2.5 rounded-full font-mono text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'photo-studio'
                  ? 'bg-[#0D7A6F] text-white font-bold shadow-lg scale-105'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <Camera className="w-4 h-4 text-[#00C4B4]" />
              <span>AI Photo Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audio-tour')}
              className={`min-h-[44px] px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'audio-tour'
                  ? 'bg-[#0D7A6F] text-white font-bold shadow-lg scale-105'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <Headphones className="w-4 h-4 text-emerald-400" />
              <span>AI Audio Storyteller</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matcher')}
              className={`min-h-[46px] px-5 py-2.5 rounded-full font-mono text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'matcher'
                  ? 'bg-[#0D7A6F] text-white font-bold shadow-lg scale-105'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#D96B27]" />
              <span>Natural-Language Package Matcher</span>
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: Travel Studio & Itinerary Builder */}
      {activeTab === 'studio' && (
        <div className="animate-fade-in">
          <TravelStudioItineraryBuilder />
        </div>
      )}

      {/* TAB 2: AI Travel Photo Studio */}
      {activeTab === 'photo-studio' && (
        <div className="animate-fade-in pt-8">
          <AiTravelPhotoStudio />
        </div>
      )}

      {/* TAB 3: Himalayan AI Audio Storyteller (Powered by Gemini 3.8 Flash TTS) */}
      {activeTab === 'audio-tour' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 animate-fade-in">
          <HimalayanAudioTour />
        </div>
      )}

      {/* TAB 4: Natural-Language Package Matcher */}
      {activeTab === 'matcher' && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 animate-fade-in">
          <div className="bg-[#0F2922] rounded-[32px] p-6 sm:p-10 border border-white/15 text-[#FBF9F4] space-y-6">
            <div className="space-y-2">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#D96B27] font-bold">
                Natural-Language Circuit Search
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-white">
                Describe Your Ideal Himalayan Holiday
              </h2>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. 5-day Sikkim & Darjeeling family trip with Tsomgo Lake and Tiger Hill..."
                className="w-full px-4 py-3.5 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-white/60 text-base focus:outline-none focus:border-[#0D7A6F]"
              />

              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegionFilter(r)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-medium transition cursor-pointer ${
                      regionFilter === r ? 'bg-[#0D7A6F] text-white font-bold' : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    Region: {r}
                  </button>
                ))}
                {['Any', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationFilter(d)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-medium transition cursor-pointer ${
                      durationFilter === d ? 'bg-[#D96B27] text-white font-bold' : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Matched Packages List (Zero Customer Pricing) */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h3 className="font-mono text-xs sm:text-sm text-[#D96B27] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4" />
                <span>Top Matching Himalayan Circuits ({matchedRecommendations.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {matchedRecommendations.map((pkg, idx) => (
                  <div
                    key={pkg.slug}
                    className="rounded-2xl bg-black/40 border border-white/15 p-5 flex flex-col justify-between space-y-4 hover:border-[#0D7A6F] transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs font-semibold text-[#D96B27]">
                        <span>MATCH #0{idx + 1} · {pkg.duration}</span>
                        <span>{pkg.destination}</span>
                      </div>
                      <h4 className="font-serif text-xl sm:text-2xl text-white mt-1">{pkg.name}</h4>
                      <p className="text-sm text-white/85 line-clamp-3 mt-2 leading-relaxed">{pkg.overview}</p>
                      <span className="inline-block mt-3 font-mono text-xs text-[#00C4B4]">
                        Bespoke Himalayan Circuit tailored for your party
                      </span>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-xs sm:text-sm font-bold text-[#F5B82E]">
                        Custom Tour
                      </span>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="min-h-[44px] px-4 py-2 rounded-full bg-[#0D7A6F] text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center gap-1.5 hover:brightness-110 transition"
                      >
                        <span>View Circuit</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: MotionSites Place-Saver (#17) Dual iOS Frame Showcase + Saved Shortlist */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-20">
        <div className="rounded-[32px] bg-[#E2DBD0] p-6 sm:p-12 border border-[#14211D]/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-sm">
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#D96B27] block font-bold">
              PLACE-SAVER SHORTLIST ENGINE · PERSISTENT LOCAL BOOKMARKS
            </span>
            <h2
              className="text-4xl sm:text-5xl leading-[0.95] text-[#14211D]"
              style={{ fontFamily: "'Instrument Serif', 'Cormorant Garamond', serif" }}
            >
              Never Lose a Mountain Pass, Monastery, or Suite You Love.
            </h2>
            <p className="text-base sm:text-lg text-[#14211D]/85 leading-relaxed">
              Bookmark any of our 15 destinations, 16 tour packages, 6 hotels, or 17 fleet vehicles while browsing.
              Export your entire saved shortlist to our Bagdogra travel desk in a single WhatsApp message.
            </p>

            {/* User's Live Saved Items */}
            <div className="bg-white rounded-2xl p-5 border border-[#14211D]/10 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold">
                  Your Saved Shortlist ({savedItems.length})
                </span>
                <Smartphone className="w-4 h-4 text-[#D96B27]" />
              </div>

              {savedItems.length === 0 ? (
                <p className="text-sm text-[#14211D]/75 py-4">
                  No items bookmarked yet. Click the bookmark icon on any destination, package, hotel, or vehicle to
                  save it here.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedItems.map((item) => {
                    const imgMeta = getImageMeta(item.image);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FBF9F4] border border-[#14211D]/10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            width={imgMeta.imageWidth}
                            height={imgMeta.imageHeight}
                            loading="lazy"
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={item.slugOrLink}
                              className="font-medium text-sm text-[#14211D] hover:text-[#D96B27] truncate block"
                            >
                              {item.title}
                            </Link>
                            <span className="font-mono text-xs text-[#14211D]/75 block">
                              {item.subtitle} · {item.priceLabel}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            toggleSavedPlace(item);
                            setTick((t) => t + 1);
                          }}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#14211D]/45 hover:text-[#C55E1F] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Dual iOS Phone Frames from Place-Saver (#17) */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#14211D] shadow-2xl border-[6px] border-[#0F2922] relative overflow-hidden">
              <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-black rounded-full z-30 flex items-center justify-end pr-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e]" />
              </div>
              <div className="absolute top-4 left-5 right-5 z-20 flex items-center justify-between font-mono text-[9px] text-white/90">
                <span>11:11</span>
                <div className="flex items-center gap-1 text-[8px]">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              <video
                src="/media/place-saver/05_prompt_asset_hf_20260710_114906_ad7cee37-9e56-434f-99bc-92d5bdc4f9fe.mp4"
                poster="/images/himalayas/kanchenjunga_sunrise.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-transparent to-[#0F2922]/35 rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
                <h3
                  className="text-lg leading-tight text-white font-light"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    textShadow: '0 0 16px rgba(255,255,255,0.45)'
                  }}
                >
                  The place for all <br />
                  <em className="font-normal italic text-[#D96B27]">your places</em>
                </h3>
              </div>
            </div>

            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#14211D] shadow-2xl border-[6px] border-[#0F2922] relative overflow-hidden hidden sm:block">
              <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-black rounded-full z-30 flex items-center justify-end pr-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e]" />
              </div>
              <div className="absolute top-4 left-5 right-5 z-20 flex items-center justify-between font-mono text-[9px] text-white/90">
                <span>11:11</span>
                <div className="flex items-center gap-1 text-[8px]">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              <video
                src="/media/place-saver/07_prompt_asset_hf_20260710_115050_a1ba47d0-aedf-413c-9dea-14509599d3dd.mp4"
                poster="/images/himalayas/darjeeling_train.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/90 via-transparent to-[#0F2922]/35 rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
                <h3
                  className="text-lg leading-tight text-white font-light"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    textShadow: '0 0 16px rgba(255,255,255,0.45)'
                  }}
                >
                  Keep your sights <br />
                  <em className="font-normal italic text-[#D96B27]">set on summits</em>
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PlannerPage;
