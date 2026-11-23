import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  MapPin,
  ArrowUpRight,
  BedDouble,
  Mountain,
  Flame,
  Zap,
  Utensils,
  CheckCircle2,
  Compass,
  Sparkles,
  Camera
} from 'lucide-react';
import { HotelProperty } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { isPlaceSaved, toggleSavedPlace } from '../../data/storage';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { getSanctuaryTelemetry } from './sanctuaryData';
import { SanctuaryGalleryModal } from './SanctuaryGalleryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface SanctuaryCardProps {
  hotel: HotelProperty;
  isSelected?: boolean;
  onSelect?: () => void;
  index?: number;
}

export const SanctuaryCard: React.FC<SanctuaryCardProps> = ({
  hotel,
  isSelected = false,
  onSelect,
  index = 0
}) => {
  const [isSaved, setIsSaved] = useState(() => isPlaceSaved(`hotel-${hotel.slug}`));
  const [activePhoto, setActivePhoto] = useState<'exterior' | 'suite'>('exterior');
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const telemetry = getSanctuaryTelemetry(hotel.slug);

  const displayImg = activePhoto === 'suite' ? hotel.suite_image : hotel.exterior_image;
  const imgMeta = getImageMeta(displayImg);

  const handleBookmarkToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedPlace({
      id: `hotel-${hotel.slug}`,
      kind: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.state}`,
      priceLabel: 'Partner Sanctuary Stay',
      slugOrLink: `/hotels/${hotel.slug}`,
      image: hotel.exterior_image
    });
    setIsSaved(isPlaceSaved(`hotel-${hotel.slug}`));
    triggerTactileFeedback('press');
  };

  const handleQuoteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    triggerTactileFeedback('press');
    openQuickEnquiry({
      type: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.state} · ${telemetry.altitudeDisplay}`,
      priceLabel: 'Partner Sanctuary Stay'
    });
  };

  const openGallery = (e: React.MouseEvent, photoType: 'exterior' | 'suite' = 'exterior') => {
    e.preventDefault();
    e.stopPropagation();
    setActivePhoto(photoType);
    setIsGalleryOpen(true);
    triggerTactileFeedback('press');
  };

  const displayIndex = String(index + 1).padStart(2, '0');

  return (
    <>
      <article
        onClick={onSelect}
        className={`group rounded-[28px] overflow-hidden bg-[#FAF8F3] border transition-all duration-500 flex flex-col justify-between cursor-pointer ${
          isSelected
            ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/40 shadow-2xl bg-[#FFFDF9]'
            : 'border-[#162620]/12 hover:border-[#B88B4A]/60 hover:shadow-2xl hover:-translate-y-1'
        }`}
      >
        <div>
          {/* Photo Deck Viewport */}
          <div className="relative aspect-16/10 bg-[#0E1318] overflow-hidden">
            <img
              src={displayImg}
              alt={`${hotel.name} — ${hotel.image_caption}`}
              width={imgMeta.imageWidth}
              height={imgMeta.imageHeight}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Multi-layered cinematic gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/95 via-[#080C0E]/30 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#080C0E]/40 via-transparent to-transparent pointer-events-none" />

            {/* Top Bar: Numeral Plate + Elevation + Gallery Action + Bookmark */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#B88B4A] font-mono-tech text-[10px] font-bold tracking-widest border border-white/10 shadow-sm">
                  NO. {displayIndex}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#162620]/80 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-[11px] font-medium tracking-wider flex items-center gap-1.5 border border-white/10 shadow-sm">
                  <Mountain className="w-3 h-3 text-[#B88B4A]" />
                  <span>{telemetry.altitudeDisplay}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={(e) => openGallery(e, activePhoto)}
                  aria-label={`Open gallery for ${hotel.name}`}
                  className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/60 text-white/90 border border-white/15 hover:bg-[#162620] hover:text-[#B88B4A] flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-md"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleBookmarkToggle}
                  aria-label={isSaved ? `Remove ${hotel.name} from shortlist` : `Save ${hotel.name} to shortlist`}
                  className={`min-w-[44px] min-h-[44px] w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-md border ${
                    isSaved
                      ? 'bg-[#C85A32] text-white border-[#C85A32]'
                      : 'bg-black/60 text-white/90 border-white/15 hover:bg-[#162620] hover:text-[#B88B4A]'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Bottom Photo Overlay Info */}
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto max-w-[65%]">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-[9px] font-bold uppercase tracking-wider mb-1 shadow-sm">
                  {telemetry.altitudeBandLabel}
                </span>
                <p className="font-mono-tech text-[11px] text-[#F4F0E8] truncate drop-shadow-sm font-medium">
                  {telemetry.mountainVista}
                </p>
              </div>

              {/* Tactile Perspective Switcher */}
              <div className="flex items-center p-1 rounded-xl bg-black/70 backdrop-blur-md pointer-events-auto text-[11px] font-mono-tech text-white border border-white/15 shadow-sm">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePhoto('exterior');
                    triggerTactileFeedback('switch');
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                    activePhoto === 'exterior'
                      ? 'bg-[#C85A32] text-white font-bold shadow-sm'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Horizon
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePhoto('suite');
                    triggerTactileFeedback('switch');
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                    activePhoto === 'suite'
                      ? 'bg-[#C85A32] text-white font-bold shadow-sm'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Suite
                </button>
              </div>
            </div>
          </div>

          {/* Card Editorial Body */}
          <div className="p-6 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 font-mono-tech text-xs text-[#4E5A55] mb-1.5">
                <span className="flex items-center gap-1.5 text-[#C85A32] font-semibold tracking-wide uppercase text-[11px]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {hotel.city}, {hotel.state}
                </span>
                <span className="text-[#B88B4A] font-semibold tracking-wider uppercase text-[10px] px-2 py-0.5 rounded bg-[#B88B4A]/10 border border-[#B88B4A]/20">
                  {hotel.category}
                </span>
              </div>

              <Link
                to={`/hotels/${hotel.slug}`}
                className="group-hover:text-[#C85A32] transition-colors block"
              >
                <h3 className="font-serif-display text-2xl sm:text-[26px] text-[#162620] leading-tight">
                  {hotel.name}
                </h3>
              </Link>

              <p className="text-xs sm:text-[13px] text-[#4E5A55] mt-2 line-clamp-3 leading-relaxed font-light">
                {hotel.description}
              </p>
            </div>

            {/* Qualified Operational Amenities Strip */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono-tech">
              <div className="flex items-start gap-1.5 p-2 rounded-xl bg-white border border-[#162620]/8 text-[#162620]">
                <Flame className="w-3.5 h-3.5 text-[#C85A32] shrink-0 mt-0.5" />
                <div className="leading-tight">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase">Seasonal Warmth</span>
                  <span className="text-[11px] truncate block">{telemetry.heatingSystem.split('&')[0]}</span>
                </div>
              </div>
              <div className="flex items-start gap-1.5 p-2 rounded-xl bg-white border border-[#162620]/8 text-[#162620]">
                <Zap className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                <div className="leading-tight">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase">Power Backup</span>
                  <span className="text-[11px] truncate block">Lighting &amp; Core Desk</span>
                </div>
              </div>
            </div>

            {/* Curated Amenity Badges */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {hotel.amenities.slice(0, 3).map((am) => (
                <span
                  key={am}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#162620]/8 text-[11px] font-mono-tech text-[#4E5A55]"
                >
                  <CheckCircle2 className="w-3 h-3 text-[#B88B4A] shrink-0" />
                  <span className="truncate max-w-[130px]">{am}</span>
                </span>
              ))}
              {hotel.amenities.length > 3 && (
                <span className="px-2 py-1 rounded-md bg-white/70 text-[11px] font-mono-tech text-[#8C7A6B] border border-transparent">
                  +{hotel.amenities.length - 3} more
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#162620]/8 flex items-center justify-between gap-3">
          <Link
            to={`/hotels/${hotel.slug}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-mono-tech uppercase font-bold text-[#162620] hover:text-[#C85A32] transition-colors"
          >
            <span>Monograph</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleQuoteClick}
            className="cc-tactile-press min-h-[44px] px-5 py-2 rounded-full bg-[#162620] hover:bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1"
          >
            <span>Bespoke Quote</span>
          </button>
        </div>
      </article>

      {/* Gallery Lightbox for Card Quick-View */}
      <SanctuaryGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        hotel={hotel}
        initialIndex={activePhoto === 'exterior' ? 0 : 1}
      />
    </>
  );
};
