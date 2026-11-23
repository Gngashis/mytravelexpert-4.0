import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Mountain,
  Clock,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Share2,
  BookOpen,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  FileText,
  Layers
} from 'lucide-react';
import { MAGAZINE_ARTICLES, MagazineArticle } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface StoryPreviewDetail {
  slug: string;
  territoryTag: string;
  fieldCoordinates: string;
  elevationTransect: string;
  narrativeExcerpt: string;
  acclimatizationNotice: string;
  keyWaypoints: string[];
  chapters: string[];
}

const STORY_PREVIEW_DETAILS: Record<string, StoryPreviewDetail> = {
  'sikkim-travel-guide-2026-land-of-gods': {
    slug: 'sikkim-travel-guide-2026-land-of-gods',
    territoryTag: 'Central & West Sikkim Sacred Corridor',
    fieldCoordinates: 'LAT 27.5330° N · LONG 88.5122° E',
    elevationTransect: '1,676 m (Gangtok) ➔ 2,195 m (Pelling) ➔ 4,310 m (Nathu La)',
    narrativeExcerpt:
      'Where glacial melt from Mount Kanchenjunga descends through terraced cardamom valleys and prayer flags whisper across ancient monastery ridges. A definitive operational field manual for the modern traveler.',
    acclimatizationNotice: 'Gradual ascent recommended over 48 hours before crossing military border corridors.',
    keyWaypoints: ['Rumtek Monastery Ridge', 'Pemayangtse Sanctuary', 'Rabdentse Ruins', 'Tsomgo Glacial Lake'],
    chapters: ['01 · Sacred Monasteries', '02 · Permit Logistics', '03 · Transit Corridors']
  },
  'silk-route-sikkim-zuluk-high-altitude-guide': {
    slug: 'silk-route-sikkim-zuluk-high-altitude-guide',
    territoryTag: 'East Sikkim Ancient Trade Transect',
    fieldCoordinates: 'LAT 27.2144° N · LONG 88.7847° E',
    elevationTransect: '2,865 m (Zuluk) ➔ 3,414 m (Thambi Viewpoint) ➔ 3,962 m (Kupup Lake)',
    narrativeExcerpt:
      'Thirty-two engineered hairpin curves clinging to near-vertical gneiss ridges. Once traversed by Tibetan yak caravans carrying wool and salt, today the road offers dawn vistas of the Kanchenjunga massif.',
    acclimatizationNotice: 'Severe altitude gain over short road distance. Winter travel requires verified snow chains.',
    keyWaypoints: ['Zuluk Loop Transect', 'Thambi Sunrise Ridge', 'Elephant Lake Kupup', 'Old Baba Mandir'],
    chapters: ['01 · The 32 Hairpins', '02 · Caravan History', '03 · Winter Road Protocol']
  },
  'darjeeling-tea-heritage-colonial-charm': {
    slug: 'darjeeling-tea-heritage-colonial-charm',
    territoryTag: 'Lower Himalayan Tea Ridges',
    fieldCoordinates: 'LAT 27.0410° N · LONG 88.2663° E',
    elevationTransect: '1,458 m (Kurseong) ➔ 2,042 m (Darjeeling) ➔ 2,590 m (Tiger Hill)',
    narrativeExcerpt:
      'Steam-whistles echoing across misty valleys where the Himalayan Railway negotiates Batasia Loop. Hand-plucked first-flush muscatel leaves dry under colonial teak rafters while sunrise paints the eastern snows.',
    acclimatizationNotice: 'Mild alpine altitude with high humidity. Ideal starting gateway before ascending into Sikkim.',
    keyWaypoints: ['Tiger Hill Dawn Panorama', 'Batasia Railway Loop', 'Happy Valley Tea Estate', 'HMI Mountaineering Museum'],
    chapters: ['01 · Steam & Narrow Gauge', '02 · First-Flush Science', '03 · Colonial Architecture']
  },
  'north-sikkim-lacheng-yumthang-zero-point-expedition': {
    slug: 'north-sikkim-lacheng-yumthang-zero-point-expedition',
    territoryTag: 'High Alpine Glacial Wilderness',
    fieldCoordinates: 'LAT 27.9868° N · LONG 88.7094° E',
    elevationTransect: '2,692 m (Lachen) ➔ 3,564 m (Yumthang) ➔ 5,430 m (Gurudongmar Lake)',
    narrativeExcerpt:
      'Beyond the timberline where oxygen thins and the turquoise ice of Gurudongmar remains perpetually frozen. A rigorous expedition across the rugged volcanic plateaus of the Indo-Tibetan frontier.',
    acclimatizationNotice: 'Strict medical precautions mandatory. Oxygen saturation checked at Lachen basecamp before departure.',
    keyWaypoints: ['Gurudongmar Sacred Lake', 'Yumthang Valley of Flowers', 'Zero Point (Yumesamdong)', 'Hot Springs of Chungthang'],
    chapters: ['01 · Crossing the Timberline', '02 · Glacial Hydrology', '03 · Military Checkpoints']
  }
};

export const ImmersiveStoryAtlas: React.FC = () => {
  const [activeSlug, setActiveSlug] = useState<string>(MAGAZINE_ARTICLES[0].slug);

  const activeArticle =
    MAGAZINE_ARTICLES.find((a) => a.slug === activeSlug) || MAGAZINE_ARTICLES[0];
  const preview =
    STORY_PREVIEW_DETAILS[activeArticle.slug] || STORY_PREVIEW_DETAILS['sikkim-travel-guide-2026-land-of-gods'];

  const imgMeta = getImageMeta(activeArticle.image);

  return (
    <div className="bg-[#162620] text-[#F4F0E8] rounded-[32px] p-6 sm:p-10 border border-white/10 shadow-2xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/12">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B88B4A]" />
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B88B4A] font-semibold">
              PHOTO-LED DISPATCH DISCOVERY
            </span>
          </div>
          <h3 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8]">
            The Himalayan <em className="italic text-[#E9D7B7]">Story Atlas</em>
          </h3>
          <p className="text-sm text-[#F4F0E8]/75 max-w-2xl font-light leading-relaxed">
            Curated field monographs authored by regional expedition leaders. Explore comprehensive route previews, terrain elevation contours, and verified permit protocols before embarking.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono-tech text-[#E9D7B7] bg-white/5 px-4 py-2 rounded-full border border-white/10 self-start md:self-auto">
          <BookOpen className="w-4 h-4 text-[#B88B4A]" />
          <span>4 Verified Field Monographs</span>
        </div>
      </div>

      {/* Story Selector Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {MAGAZINE_ARTICLES.map((art, idx) => {
          const isSelected = art.slug === activeSlug;
          const artMeta = getImageMeta(art.image);
          return (
            <button
              key={art.slug}
              type="button"
              onClick={() => {
                setActiveSlug(art.slug);
                triggerTactileFeedback('switch');
              }}
              className={`cc-tactile-press group relative h-28 sm:h-36 rounded-2xl overflow-hidden border text-left p-3.5 flex flex-col justify-between transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/50 shadow-xl'
                  : 'border-white/15 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={art.image}
                alt={art.title}
                width={artMeta.imageWidth}
                height={artMeta.imageHeight}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div
                className={`absolute inset-0 transition-colors ${
                  isSelected ? 'bg-black/60' : 'bg-black/75 group-hover:bg-black/60'
                }`}
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-black/60 text-[#B88B4A] border border-white/10 font-bold">
                  NO. 0{idx + 1}
                </span>
                <span className="font-mono-tech text-[10px] text-white/80 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#B88B4A]" />
                  {art.read_time}
                </span>
              </div>

              <div className="relative z-10">
                <p className="font-serif-display text-sm sm:text-base text-white leading-tight line-clamp-2 drop-shadow">
                  {art.title.split(':')[0]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Story Extended Presentation Panel */}
      <div className="rounded-[28px] bg-white/5 border border-white/10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Atmospheric Photographic Aperture */}
        <div className="lg:col-span-5 space-y-4">
          <div className="group relative h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              width={imgMeta.imageWidth}
              height={imgMeta.imageHeight}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold shadow-md">
                {activeArticle.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#E9D7B7] font-mono-tech text-xs border border-white/10">
                {preview.territoryTag}
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 pointer-events-none space-y-1">
              <span className="font-mono-tech text-[11px] text-[#B88B4A] uppercase tracking-wider block">
                {preview.fieldCoordinates}
              </span>
              <h4 className="font-serif-display text-2xl text-white leading-tight drop-shadow-md">
                {activeArticle.title}
              </h4>
            </div>
          </div>

          {/* Elevation Transect Ribbon */}
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 font-mono-tech text-xs space-y-1">
            <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-bold block">
              Elevation Transect
            </span>
            <p className="text-[#F4F0E8] font-light text-[11px]">
              {preview.elevationTransect}
            </p>
          </div>
        </div>

        {/* Right: Narrative Excerpt & Expedition Waypoints */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between h-full">
          <div className="space-y-4">
            {/* Meta Strip */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech text-[#E9D7B7] pb-3 border-b border-white/10">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#B88B4A]" />
                {activeArticle.read_time}
              </span>
              <span>·</span>
              <span>{activeArticle.words} words</span>
              <span>·</span>
              <span className="text-[#F4F0E8]/70">Compiled by Bagdogra Operations Desk</span>
            </div>

            {/* Narrative Excerpt */}
            <div className="space-y-2">
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-semibold">
                Field Dispatch Excerpt
              </span>
              <p className="font-serif-display text-lg sm:text-xl text-[#F4F0E8] leading-relaxed italic font-light">
                &ldquo;{preview.narrativeExcerpt}&rdquo;
              </p>
            </div>

            {/* Acclimatization Notice */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 font-mono-tech text-xs space-y-1">
              <span className="text-[#C85A32] uppercase text-[10px] tracking-wider font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Operational Field Protocol
              </span>
              <p className="text-[#F4F0E8]/85 text-[11px] font-light leading-relaxed">
                {preview.acclimatizationNotice}
              </p>
            </div>

            {/* Key Expedition Waypoints */}
            <div className="space-y-2">
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-semibold block">
                Expedition Waypoints Documented
              </span>
              <div className="flex flex-wrap gap-2">
                {preview.keyWaypoints.map((wp, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono-tech text-[#F4F0E8]"
                  >
                    {wp}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-white/10">
            <Link
              to={`/magazine/${activeArticle.slug}`}
              className="w-full sm:flex-1 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#b04b25] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-lg text-center"
            >
              <span>Begin Full Field Monograph</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => {
                openQuickEnquiry({
                  type: 'custom',
                  title: `Editorial Route Inquiry: ${activeArticle.title}`,
                  subtitle: `The Himalayan Story Atlas · Route Inquiry`,
                  notes: `Interest in field monograph: ${activeArticle.title}`
                });
                triggerTactileFeedback('press');
              }}
              className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#E9D7B7] transition-all cursor-pointer text-center"
            >
              Consult Desk on Route
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
