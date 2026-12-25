import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowUpRight,
  Smartphone,
  Trash2,
  Compass,
  Camera,
  Headphones
} from 'lucide-react';
import {
  PACKAGES
} from '../data/businessData';
import { getSavedPlaces, toggleSavedPlace } from '../data/storage';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { TravelStudioItineraryBuilder } from '../components/studio/TravelStudioItineraryBuilder';
import { ResponsiveImage } from '../components/common/ResponsiveImage';

const AiTravelPhotoStudio = lazy(() =>
  import('../components/studio/AiTravelPhotoStudio').then((m) => ({ default: m.AiTravelPhotoStudio }))
);
const HimalayanAudioTour = lazy(() =>
  import('../components/studio/HimalayanAudioTour').then((m) => ({ default: m.HimalayanAudioTour }))
);
const RouteIntelligenceModule = lazy(() =>
  import('../components/interactive/RouteIntelligenceModule').then((m) => ({ default: m.RouteIntelligenceModule }))
);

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
  const [videosVisible, setVideosVisible] = useState(false);
  const videoShowcaseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = videoShowcaseRef.current;
    if (!el || videosVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVideosVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVideosVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [videosVisible]);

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
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-24 max-w-full overflow-x-clip">
      {/* SECTION 1: Cloudline & Cedar Luxury Atelier Hero */}
      <section className="relative min-h-0 pt-20 pb-9 px-4 sm:px-8 lg:min-h-[58vh] lg:pt-28 lg:pb-16 bg-[#162620] text-[#FAF8F3] overflow-hidden flex items-center">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <ResponsiveImage
            src="/images/himalayas/darjeeling_kanchenjunga_view.jpg"
            alt="Kanchenjunga mountain range over Darjeeling and Sikkim valleys"
            width={1376}
            height={768}
            sizes="100vw"
            pictureClassName="block w-full h-full"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#162620] from-25% via-[#162620]/90 via-60% to-[#162620] pointer-events-none" />
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#B88B4A]/10 blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <Breadcrumbs variant="dark" className="mb-4" />
          <div className="max-w-3xl space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B88B4A]/15 border border-[#B88B4A]/30 text-[#B88B4A] text-xs font-mono uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>EASTERN HIMALAYAN ITINERARY ATELIER</span>
            </div>
            <h1
              className="text-3xl sm:text-5xl lg:text-[54px] text-[#FAF8F3] leading-[1.08] tracking-tight font-serif"
            >
              Every Mountain Has a Story. <br />
              <em className="font-normal italic text-[#B88B4A]">Shape Yours Day by Day.</em>
            </h1>
            <p className="text-base sm:text-lg text-[#FAF8F3]/85 font-light max-w-2xl leading-relaxed">
              Design tailored circuits across Sikkim, Darjeeling, Bhutan, and the Northeast.
              Customize day-by-day activities, generate AI concept photos, and receive transparent itemized quotes from our Bagdogra desk.
            </p>
          </div>

          {/* Luxury Atelier Navigation Pill Switcher */}
          <div className="mt-6 grid w-full max-w-3xl grid-cols-2 gap-2 sm:mt-8 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              aria-pressed={activeTab === 'studio'}
              onClick={() => setActiveTab('studio')}
              className={`mte-clay-pill col-span-2 min-h-[46px] w-full min-w-0 px-3 py-2.5 sm:col-auto sm:w-auto sm:px-5 rounded-full font-mono text-[10px] sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A] ${
                activeTab === 'studio'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-md'
                  : 'bg-white/10 text-[#FAF8F3]/80 hover:bg-white/20 hover:text-white border border-white/10'
              }`}
            >
              <Compass className={`w-4 h-4 ${activeTab === 'studio' ? 'text-[#162620]' : 'text-[#B88B4A]'}`} />
              <span className="min-w-0 leading-tight">Travel Studio &amp; Itinerary Builder</span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'photo-studio'}
              onClick={() => setActiveTab('photo-studio')}
              className={`mte-clay-pill min-h-[46px] w-full min-w-0 px-3 py-2.5 sm:w-auto sm:px-5 rounded-full font-mono text-[10px] sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A] ${
                activeTab === 'photo-studio'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-md'
                  : 'bg-white/10 text-[#FAF8F3]/80 hover:bg-white/20 hover:text-white border border-white/10'
              }`}
            >
              <Camera className={`w-4 h-4 ${activeTab === 'photo-studio' ? 'text-[#162620]' : 'text-[#B88B4A]'}`} />
              <span className="min-w-0 leading-tight">AI Photo Studio</span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'audio-tour'}
              onClick={() => setActiveTab('audio-tour')}
              className={`mte-clay-pill min-h-[46px] w-full min-w-0 px-3 py-2.5 sm:w-auto sm:px-5 rounded-full font-mono text-[10px] sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A] ${
                activeTab === 'audio-tour'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-md'
                  : 'bg-white/10 text-[#FAF8F3]/80 hover:bg-white/20 hover:text-white border border-white/10'
              }`}
            >
              <Headphones className={`w-4 h-4 ${activeTab === 'audio-tour' ? 'text-[#162620]' : 'text-[#B88B4A]'}`} />
              <span className="min-w-0 leading-tight">AI Audio Storyteller</span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'matcher'}
              onClick={() => setActiveTab('matcher')}
              className={`mte-clay-pill min-h-[46px] w-full min-w-0 px-3 py-2.5 sm:w-auto sm:px-5 rounded-full font-mono text-[10px] sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A] ${
                activeTab === 'matcher'
                  ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-md scale-102'
                  : 'bg-white/10 text-[#FAF8F3]/80 hover:bg-white/20 hover:text-white border border-white/10'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${activeTab === 'matcher' ? 'text-[#162620]' : 'text-[#B88B4A]'}`} />
              <span className="min-w-0 leading-tight">Natural-Language Circuit Matcher</span>
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: Travel Studio & Itinerary Builder */}
      {activeTab === 'studio' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 animate-fade-in">
          <TravelStudioItineraryBuilder />
        </div>
      )}

      {/* TAB 2: AI Travel Photo Studio */}
      {activeTab === 'photo-studio' && (
        <div className="animate-fade-in pt-8">
          <Suspense fallback={null}>
            <AiTravelPhotoStudio />
          </Suspense>
        </div>
      )}

      {/* TAB 3: Himalayan AI Audio Storyteller (Gemini TTS) */}
      {activeTab === 'audio-tour' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 animate-fade-in">
          <Suspense fallback={null}>
            <HimalayanAudioTour />
          </Suspense>
        </div>
      )}

      {/* TAB 4: Natural-Language Package Matcher */}
      {activeTab === 'matcher' && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 animate-fade-in">
          <div className="bg-[#162620] rounded-[28px] p-6 sm:p-10 border border-[#B88B4A]/30 text-[#FAF8F3] space-y-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[#B88B4A]/5 blur-2xl pointer-events-none" />

            <div className="space-y-2 relative z-10">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#B88B4A] font-bold block">
                INTELLIGENT ROUTE DISCOVERY
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-white">
                Describe Your Ideal Himalayan Holiday
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                Enter your preferred places, pace, or travel party style to automatically discover closely matched master circuits from our verified portfolio.
              </p>
            </div>

            <div className="space-y-3 relative z-10">
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. 5-day Sikkim & Darjeeling family trip with Tsomgo Lake and Tiger Hill..."
                className="w-full px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(['All', 'Sikkim', 'Darjeeling', 'Bhutan', 'Dooars'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegionFilter(r)}
                    aria-pressed={regionFilter === r}
                    className={`mte-clay-pill min-h-[40px] px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-medium transition cursor-pointer ${
                      regionFilter === r
                        ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-sm'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    Region: {r}
                  </button>
                ))}
                {['Any', '2N/3D', '3N/4D', '4N/5D', '5N/6D', '6N/7D'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={durationFilter === d}
                    onClick={() => setDurationFilter(d)}
                    className={`mte-clay-pill min-h-[40px] px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-medium transition cursor-pointer ${
                      durationFilter === d
                        ? 'bg-[#C85A32] text-white font-bold shadow-sm'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Matched Packages List (Zero Customer Pricing) */}
            <div className="space-y-4 pt-4 border-t border-white/10 relative z-10">
              <h3 className="font-mono text-xs sm:text-sm text-[#B88B4A] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-[#C85A32]" />
                <span>Top Matching Himalayan Circuits ({matchedRecommendations.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {matchedRecommendations.map((pkg, idx) => (
                  <div
                    key={pkg.slug}
                    className="rounded-2xl bg-[#0D1915]/80 border border-white/15 p-6 flex flex-col justify-between space-y-4 hover:border-[#B88B4A] transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs font-semibold text-[#B88B4A]">
                        <span>MATCH #{idx + 1} · {pkg.duration}</span>
                        <span className="text-white/70">{pkg.destination}</span>
                      </div>
                      <h4 className="font-serif text-xl sm:text-2xl text-white mt-2 group-hover:text-[#B88B4A] transition-colors">{pkg.name}</h4>
                      <p className="text-sm text-white/80 line-clamp-3 mt-2 leading-relaxed">{pkg.overview}</p>
                      <span className="inline-block mt-3 font-mono text-xs text-[#B88B4A]/90">
                        Bespoke Himalayan Circuit tailored for your party
                      </span>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-xs sm:text-sm font-medium text-white/70">
                        Tailored Proposal
                      </span>
                      <Link
                        to={`/packages/${pkg.slug}`}
                        className="mte-clay-primary mte-clay-gold min-h-[44px] px-4 py-2 rounded-full bg-[#B88B4A] text-[#162620] font-mono text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center gap-1.5 hover:bg-[#c99a55] transition"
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

      {/* SECTION 3: Place-Saver Shortlist Engine · Persistent Local Bookmarks */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
        <div className="rounded-[28px] bg-[#F4F0E8] p-6 sm:p-12 border border-[#162620]/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-sm">
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#C85A32] block font-bold">
              PLACE-SAVER SHORTLIST ENGINE · PERSISTENT LOCAL BOOKMARKS
            </span>
            <h2
              className="text-3xl sm:text-5xl leading-[1.05] text-[#162620] font-serif"
            >
              Never Lose a Mountain Pass, Monastery, or Suite You Love.
            </h2>
            <p className="text-base sm:text-lg text-[#162620]/85 leading-relaxed">
              Bookmark any of our 15 destinations, 32 tour packages, 6 hotels, or 17 fleet vehicles while browsing.
              Export your entire saved shortlist to our Bagdogra travel desk in a single WhatsApp message.
            </p>

            {/* User's Live Saved Items */}
            <div className="bg-white rounded-2xl p-5 border border-[#162620]/10 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#162620] font-bold">
                  Your Saved Shortlist ({savedItems.length})
                </span>
                <Smartphone className="w-4 h-4 text-[#B88B4A]" />
              </div>

              {savedItems.length === 0 ? (
                <p className="text-sm text-[#162620]/75 py-4">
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
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/10"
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
                              className="font-medium text-sm text-[#162620] hover:text-[#C85A32] truncate block"
                            >
                              {item.title}
                            </Link>
                            <span className="font-mono text-xs text-[#162620]/75 block">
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
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#162620]/45 hover:text-[#C85A32] cursor-pointer"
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

          {/* Dual Phone Frames Showcase */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#162620] shadow-2xl border-[6px] border-[#0D1915] relative overflow-hidden">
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

              <div ref={videoShowcaseRef} className="contents">
              <video
                src={videosVisible ? '/media/place-saver/05_prompt_asset_hf_20260710_114906_ad7cee37-9e56-434f-99bc-92d5bdc4f9fe.mp4' : undefined}
                poster="/images/himalayas/kanchenjunga_sunrise-w768.webp"
                autoPlay={videosVisible}
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#162620]/90 via-transparent to-[#162620]/35 rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
                <h3
                  className="text-lg leading-tight text-white font-serif font-light"
                >
                  The place for all <br />
                  <em className="font-normal italic text-[#B88B4A]">your places</em>
                </h3>
              </div>
            </div>

            <div className="w-[260px] h-[520px] rounded-[48px] p-2.5 bg-[#162620] shadow-2xl border-[6px] border-[#0D1915] relative overflow-hidden hidden sm:block">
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
                src={videosVisible ? '/media/place-saver/07_prompt_asset_hf_20260710_115050_a1ba47d0-aedf-413c-9dea-14509599d3dd.mp4' : undefined}
                poster="/images/himalayas/darjeeling_train-w768.webp"
                autoPlay={videosVisible}
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover rounded-[38px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#162620]/90 via-transparent to-[#162620]/35 rounded-[38px] pointer-events-none" />

              <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
                <h3
                  className="text-lg leading-tight text-white font-serif font-light"
                >
                  Keep your sights <br />
                  <em className="font-normal italic text-[#B88B4A]">set on summits</em>
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SOURCE-BACKED ROUTE INTELLIGENCE MODULE (Transferred from 4300) */}
      <section id="route-intelligence" className="max-w-7xl mx-auto px-4 sm:px-8 mt-14 scroll-mt-24">
        <Suspense fallback={null}>
          <RouteIntelligenceModule />
        </Suspense>
      </section>
    </div>
  );
};

export default PlannerPage;
