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
  Eye,
  CheckCircle2
} from 'lucide-react';
import { HotelProperty } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { isPlaceSaved, toggleSavedPlace } from '../../data/storage';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { getSanctuaryTelemetry } from './sanctuaryData';

interface SanctuaryCardProps {
  hotel: HotelProperty;
  isSelected?: boolean;
  onSelect?: () => void;
}

export const SanctuaryCard: React.FC<SanctuaryCardProps> = ({
  hotel,
  isSelected = false,
  onSelect
}) => {
  const [isSaved, setIsSaved] = useState(() => isPlaceSaved(`hotel-${hotel.slug}`));
  const [activePhoto, setActivePhoto] = useState<'exterior' | 'suite'>('exterior');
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
  };

  const handleQuoteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickEnquiry({
      type: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.state} · ${telemetry.altitudeDisplay}`,
      priceLabel: 'Partner Sanctuary Stay'
    });
  };

  return (
    <article
      onClick={onSelect}
      className={`group rounded-3xl overflow-hidden bg-[#FAF8F3] border transition-all duration-300 flex flex-col justify-between ${
        isSelected
          ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/30 shadow-xl'
          : 'border-[#162620]/14 hover:border-[#162620]/40 hover:shadow-xl'
      }`}
    >
      <div>
        {/* Photo Deck Viewport */}
        <div className="relative aspect-16/10 bg-[#162620] overflow-hidden">
          <img
            src={displayImg}
            alt={`${hotel.name} — ${hotel.image_caption}`}
            width={imgMeta.imageWidth}
            height={imgMeta.imageHeight}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-[#0E1318]/25 to-transparent pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-[#162620]/85 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-[11px] font-semibold tracking-wider flex items-center gap-1.5 shadow-sm">
              <Mountain className="w-3 h-3 text-[#B88B4A]" />
              <span>{telemetry.altitudeDisplay}</span>
            </span>

            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={handleBookmarkToggle}
                aria-label={isSaved ? `Remove ${hotel.name} from shortlist` : `Save ${hotel.name} to shortlist`}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-md ${
                  isSaved
                    ? 'bg-[#C85A32] text-white'
                    : 'bg-black/40 text-white/90 hover:bg-black/70'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Bottom Photo Overlay Info */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-[10px] font-bold uppercase tracking-wider mb-1">
                {telemetry.altitudeBandLabel}
              </span>
              <p className="font-mono-tech text-[11px] text-[#F4F0E8]/90 truncate max-w-[260px]">
                {telemetry.mountainVista}
              </p>
            </div>

            {/* Quick Perspective Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/60 backdrop-blur-md pointer-events-auto text-[10px] font-mono-tech text-white">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhoto('exterior');
                }}
                className={`px-2 py-0.5 rounded transition ${
                  activePhoto === 'exterior' ? 'bg-[#C85A32] text-white font-bold' : 'text-white/70 hover:text-white'
                }`}
              >
                Exterior
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhoto('suite');
                }}
                className={`px-2 py-0.5 rounded transition ${
                  activePhoto === 'suite' ? 'bg-[#C85A32] text-white font-bold' : 'text-white/70 hover:text-white'
                }`}
              >
                Suite
              </button>
            </div>
          </div>
        </div>

        {/* Card Editorial Details */}
        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 font-mono-tech text-xs text-[#4E5A55] mb-1">
              <span className="flex items-center gap-1 text-[#C85A32] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                {hotel.city}, {hotel.state}
              </span>
              <span className="text-[#B88B4A] font-medium">{hotel.category}</span>
            </div>

            <Link
              to={`/hotels/${hotel.slug}`}
              className="group-hover:text-[#C85A32] transition-colors"
            >
              <h3 className="font-serif-display text-2xl text-[#162620] leading-snug">
                {hotel.name}
              </h3>
            </Link>

            <p className="text-xs sm:text-sm text-[#4E5A55] mt-2 line-clamp-3 leading-relaxed font-light">
              {hotel.description}
            </p>
          </div>

          {/* Telemetry Snapshot Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs font-mono-tech">
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#162620]/8 text-[#162620]">
              <Flame className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
              <span className="truncate">{telemetry.heatingSystem.split('&')[0]}</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#162620]/8 text-[#162620]">
              <Zap className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
              <span className="truncate">{telemetry.powerBackup}</span>
            </div>
          </div>

          {/* Room Tiers */}
          {hotel.room_types && hotel.room_types.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs font-mono-tech text-[#4E5A55]">
              <BedDouble className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
              <span className="truncate">{hotel.room_types.join(' · ')}</span>
            </div>
          )}

          {/* Curated Amenity Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {hotel.amenities.slice(0, 3).map((am) => (
              <span
                key={am}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#162620]/10 text-[11px] font-mono-tech text-[#4E5A55]"
              >
                <CheckCircle2 className="w-3 h-3 text-[#B88B4A]" />
                <span>{am}</span>
              </span>
            ))}
            {hotel.amenities.length > 3 && (
              <span className="px-2 py-1 rounded-md bg-white/60 text-[11px] font-mono-tech text-[#4E5A55]">
                +{hotel.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="p-4 sm:p-5 bg-white border-t border-[#162620]/10 flex items-center justify-between gap-3">
        <Link
          to={`/hotels/${hotel.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase font-bold text-[#162620] hover:text-[#C85A32] transition-colors"
        >
          <span>Explore Sanctuary Dossier</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleQuoteClick}
          className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#162620] hover:bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1"
        >
          <span>Bespoke Quote</span>
        </button>
      </div>
    </article>
  );
};
