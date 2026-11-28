import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, Sparkles } from 'lucide-react';
import { HOTELS, HotelProperty } from '../../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../../data/storage';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { HoloMaterialSurface } from '../motion/HoloMaterialSurface';

/**
 * F04 — Partner Stays Ledger.
 * Adapted from the reference project's two-pane hotel preview into the
 * Cloudline & Cedar hospitality section: an architectural ledger on the
 * left (hover / click / keyboard-focus selects a property) and a sticky
 * preview plate on the right. The Hotels page and all Sanctuary* cinematic
 * experiences are untouched.
 */
export const PartnerStaysLedger: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [, setBookmarkTick] = useState(0);

  const activeHotel = HOTELS[selectedIdx] || HOTELS[0];
  const activeImgMeta = getImageMeta(activeHotel.exterior_image);

  const handleBookmark = (e: React.MouseEvent, hotel: HotelProperty) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedPlace({
      id: `hotel-${hotel.slug}`,
      kind: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.state}`,
      priceLabel: 'Partner Stay',
      slugOrLink: `/hotels/${hotel.slug}`,
      image: hotel.exterior_image
    });
    setBookmarkTick((t) => t + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10 items-start">
      {/* Left 7 Columns: Architectural Ledger of Partner Sanctuaries */}
      <div className="lg:col-span-7 border-t border-[#F4F0E8]/16">
        {HOTELS.map((hotel, idx) => {
          const isSelected = idx === selectedIdx;
          const saved = isPlaceSaved(`hotel-${hotel.slug}`);
          const hotelLoc = `${hotel.city}, ${hotel.state}`;
          return (
            <div
              key={hotel.slug}
              onMouseEnter={() => setSelectedIdx(idx)}
              onFocus={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
              className={`py-5 px-3 sm:px-4 cursor-pointer rounded-2xl transition-colors duration-300 ${
                isSelected
                  ? 'bg-[#0E1318]/78 ring-1 ring-[#B88B4A]/40 shadow-lg'
                  : 'hover:bg-[#0E1318]/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B88B4A]">
                    {String(idx + 1).padStart(2, '0')} · {hotelLoc}
                  </div>
                  <h3 className="font-serif-display text-2xl sm:text-[1.75rem] text-[#F4F0E8] mt-0.5 leading-snug font-light">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="hover:text-[#E9D7B7] transition-colors"
                    >
                      {hotel.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#F4F0E8]/70 mt-1 line-clamp-1 font-light">
                    {hotel.amenities.slice(0, 3).join(' · ')}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleBookmark(e, hotel)}
                    aria-label={`Save ${hotel.name} to shortlist`}
                    aria-pressed={saved}
                    className={`mte-clay-pill w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                      saved
                        ? 'bg-[#C85A32] border-[#C85A32] text-[#FAF8F3]'
                        : 'border-[#F4F0E8]/25 text-[#F4F0E8]/80 hover:border-[#B88B4A] hover:text-[#E9D7B7]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickEnquiry({
                        type: 'hotel',
                        title: hotel.name,
                        subtitle: `${hotelLoc} · ${hotel.category}`,
                        priceLabel: 'Partner Stay Quotation',
                        defaultDestination: hotel.city
                      });
                    }}
                    className="mte-clay-primary mte-clay-ivory min-h-[44px] px-4 py-2 rounded-full bg-[#F4F0E8] hover:bg-[#B88B4A] text-[#162620] hover:text-[#0E1318] font-mono-tech text-xs uppercase tracking-[0.1em] inline-flex items-center gap-1.5 transition-colors cursor-pointer font-semibold"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Enquire</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right 5 Columns: Sticky Selected Sanctuary Preview Plate */}
      <HoloMaterialSurface
        material="champagne-pearl"
        tilt={false}
        className="lg:col-span-5 lg:sticky lg:top-28 rounded-3xl overflow-hidden bg-[#0E1318]/80 border border-[#B88B4A]/30 shadow-2xl"
      >
        <div className="relative aspect-[16/10] bg-[#0E1318] overflow-hidden">
          <img
            key={activeHotel.exterior_image}
            src={activeHotel.exterior_image || '/images/himalayas/sikkim.jpg'}
            alt={`${activeHotel.name} in ${activeHotel.city}, ${activeHotel.state} — ${activeImgMeta.imageAlt}`}
            width={activeImgMeta.imageWidth}
            height={activeImgMeta.imageHeight}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover animate-in fade-in duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/90 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <span className="mte-holo-badge">
              Sanctuary {String(selectedIdx + 1).padStart(2, '0')} / {String(HOTELS.length).padStart(2, '0')}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#B88B4A] text-[#0E1318] font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em]">
              {activeHotel.city}
            </span>
          </div>
          <div className="absolute bottom-3.5 left-4 right-4 text-[#F4F0E8]">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#E9D7B7] line-clamp-1">
              {activeHotel.category}
            </p>
            <h3 className="font-serif-display text-2xl sm:text-3xl leading-tight mt-0.5 font-light">
              {activeHotel.name}
            </h3>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="font-mono-tech text-[11px] text-[#E9D7B7]/85 leading-snug">
            {activeHotel.image_caption}
          </p>

          <p className="text-sm sm:text-[15px] text-[#F4F0E8]/78 leading-relaxed font-light">
            {activeHotel.description}
          </p>

          <div className="p-3.5 rounded-xl bg-[#162620] border border-[#F4F0E8]/12 font-mono-tech text-xs text-[#F4F0E8]/80">
            {activeHotel.room_types
              ? `Room Categories: ${activeHotel.room_types.join(', ')}`
              : 'Room categories and EP / CP / MAP meal plans confirmed directly by our Bagdogra desk.'}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <Link
              to={`/hotels/${activeHotel.slug}`}
              className="mte-clay-pill min-h-[44px] px-4 rounded-full border border-[#F4F0E8]/22 hover:border-[#B88B4A] text-xs font-mono-tech uppercase text-[#F4F0E8] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Full Property Details</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
            </Link>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#B88B4A] font-semibold">
              Custom Room Quote
            </span>
          </div>
        </div>
      </HoloMaterialSurface>
    </div>
  );
};
