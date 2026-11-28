import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Mountain,
  MapPin,
  Sparkles,
  Maximize2,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import { HotelProperty } from '../../data/businessData';
import { getSanctuaryTelemetry } from './sanctuaryData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';
import { lockBodyScroll } from '../../utils/scrollLock';

export interface GalleryPhoto {
  url: string;
  title: string;
  category: 'Horizon Exterior' | 'Suite Interior' | 'Mountain Panorama' | 'Territory Setting';
  caption: string;
  altitudeTag: string;
}

interface SanctuaryGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  hotel: HotelProperty;
  initialIndex?: number;
}

export const SanctuaryGalleryModal: React.FC<SanctuaryGalleryModalProps> = ({
  isOpen,
  onClose,
  hotel,
  initialIndex = 0
}) => {
  const telemetry = getSanctuaryTelemetry(hotel.slug);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [panPos, setPanPos] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Curate 4 high-resolution perspectives per sanctuary
  const photos: GalleryPhoto[] = React.useMemo(() => {
    let panoramaUrl = '/images/himalayas/kanchenjunga_sunrise.jpg';
    let settingUrl = '/images/himalayas/sikkim.jpg';

    const cityLower = hotel.city.toLowerCase();
    if (cityLower.includes('darjeeling')) {
      panoramaUrl = '/images/himalayas/darjeeling_tea_garden_view.jpg';
      settingUrl = '/images/himalayas/darjeeling_kanchenjunga_view.jpg';
    } else if (cityLower.includes('pelling')) {
      panoramaUrl = '/images/himalayas/pelling.jpg';
      settingUrl = '/images/himalayas/kanchenjunga_sunrise.jpg';
    } else if (cityLower.includes('namchi')) {
      panoramaUrl = '/images/himalayas/ravangla.jpg';
      settingUrl = '/images/himalayas/sikkim.jpg';
    } else {
      panoramaUrl = '/images/himalayas/gangtok.jpg';
      settingUrl = '/images/himalayas/kanchenjunga_sunrise.jpg';
    }

    return [
      {
        url: hotel.exterior_image,
        title: 'Architectural Grounds & Facade',
        category: 'Horizon Exterior',
        caption: hotel.image_caption || `Exterior architectural frontage of ${hotel.name} in ${hotel.city}, ${hotel.state}.`,
        altitudeTag: telemetry.altitudeDisplay
      },
      {
        url: hotel.suite_image,
        title: 'Living Suite & Mountain Balcony',
        category: 'Suite Interior',
        caption: `Signature room and living suite interior ambiance featuring regional timber accents and heating amenities.`,
        altitudeTag: telemetry.altitudeDisplay
      },
      {
        url: panoramaUrl,
        title: 'Kanchenjunga & Valley Horizon',
        category: 'Mountain Panorama',
        caption: `Expansive Eastern Himalayan ridge and valley vista visible from ${hotel.name}'s orientation.`,
        altitudeTag: telemetry.mountainVista
      },
      {
        url: settingUrl,
        title: 'Himalayan Ridge & Regional Setting',
        category: 'Territory Setting',
        caption: `Surrounding Himalayan enclave and basecamp corridor within ${hotel.city}, ${hotel.state}.`,
        altitudeTag: telemetry.altitudeBandLabel
      }
    ];
  }, [hotel, telemetry]);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsZoomed(false);
    setPanPos({ x: 0, y: 0 });
  }, [initialIndex, isOpen]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev + 1) % photos.length);
        setIsZoomed(false);
        triggerTactileFeedback('switch');
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
        setIsZoomed(false);
        triggerTactileFeedback('switch');
      }
    },
    [isOpen, photos.length, onClose]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Prevent background scroll when modal is open (nesting-safe shared lock)
  useEffect(() => {
    if (!isOpen) return;
    const unlockScroll = lockBodyScroll();
    return () => {
      unlockScroll();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentPhoto = photos[currentIndex] || photos[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
    setIsZoomed(false);
    triggerTactileFeedback('switch');
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
    setIsZoomed(false);
    triggerTactileFeedback('switch');
  };

  const toggleZoom = () => {
    setIsZoomed((z) => !z);
    setPanPos({ x: 0, y: 0 });
    triggerTactileFeedback('press');
  };

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - (touchStartY.current || 0);

    // Only swipe if horizontal move exceeds vertical move
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    setPanPos({ x: -xRel * 100, y: -yRel * 100 });
  };

  return createPortal((
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${hotel.name} Photographic Gallery`}
      className="fixed inset-0 z-[100] bg-[#080C0E]/95 backdrop-blur-2xl flex flex-col justify-between text-[#F4F0E8] overflow-hidden animate-in fade-in duration-300"
    >
      {/* Top Header Bar */}
      <div className="p-4 sm:p-6 flex items-center justify-between border-b border-white/10 z-20 bg-[#080C0E]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-bold shadow-sm">
            SANCTUARY GALLERY
          </span>
          <div className="hidden sm:block">
            <h3 className="font-serif-display text-xl text-[#F4F0E8] leading-tight">
              {hotel.name}
            </h3>
            <span className="font-mono-tech text-xs text-[#E9D7B7]/80">
              {hotel.city}, {hotel.state} · {telemetry.altitudeDisplay}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono-tech text-xs">
          <span className="text-[#E9D7B7] bg-white/10 px-3 py-1 rounded-full hidden md:inline-block">
            {currentIndex + 1} / {photos.length}
          </span>

          <button
            type="button"
            onClick={toggleZoom}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[#F4F0E8] transition-all cursor-pointer flex items-center gap-1.5"
            aria-label={isZoomed ? 'Reset zoom' : 'Zoom in on architectural details'}
          >
            {isZoomed ? <ZoomOut className="w-4 h-4 text-[#B88B4A]" /> : <ZoomIn className="w-4 h-4 text-[#B88B4A]" />}
            <span className="hidden sm:inline">{isZoomed ? 'Reset (1x)' : 'Inspect (1.4x)'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-[#C85A32] text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
            aria-label="Close fullscreen gallery"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Center Aperture */}
      <div
        className="relative flex-1 flex items-center justify-center px-4 sm:px-16 overflow-hidden cursor-grab active:cursor-grabbing select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseMove={handleMouseMove}
      >
        {/* Navigation Arrow Left */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous photograph"
          className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/60 hover:bg-[#C85A32] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-xl hover:scale-105 cc-tactile-press"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* High-Resolution Photo Display with #037 Cinematic Depth-of-Field Bokeh Backdrop */}
        <div className="relative max-w-6xl max-h-[70vh] w-full h-full flex items-center justify-center rounded-2xl overflow-hidden shadow-2xl border border-[#B88B4A]/25">
          {/* Optical Depth-of-Field Ambient Bokeh Layer */}
          <img
            src={currentPhoto.url}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 saturate-125 pointer-events-none transition-opacity duration-500"
          />
          <img
            key={currentPhoto.url}
            src={currentPhoto.url}
            alt={`${hotel.name} — ${currentPhoto.title}`}
            style={{
              transform: isZoomed
                ? `scale(1.4) translate(${panPos.x}px, ${panPos.y}px)`
                : 'scale(1) translate(0px, 0px)',
              transition: isZoomed ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out'
            }}
            className="relative z-10 max-w-full max-h-[70vh] object-contain rounded-2xl filter drop-shadow-[0_24px_56px_rgba(0,0,0,0.75)] mte-aperture-matchcut"
          />

          {/* Perspective Pill Badge */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[#E9D7B7] font-mono-tech text-xs uppercase tracking-wider font-semibold border border-white/10 shadow-lg">
              {currentPhoto.category}
            </span>
          </div>
        </div>

        {/* Navigation Arrow Right */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next photograph"
          className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/60 hover:bg-[#C85A32] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-xl hover:scale-105 cc-tactile-press"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom Scrubber & Metadata Bar */}
      <div className="p-4 sm:p-6 border-t border-white/10 bg-[#080C0E]/90 backdrop-blur-md space-y-4 z-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[#B88B4A]">
              <span>VIEW {String(currentIndex + 1).padStart(2, '0')} // {currentPhoto.title}</span>
              <span>·</span>
              <span className="text-white/70">{currentPhoto.altitudeTag}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#F4F0E8]/85 leading-relaxed font-light">
              {currentPhoto.caption}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                openQuickEnquiry({
                  type: 'hotel',
                  title: hotel.name,
                  subtitle: `${hotel.city}, ${hotel.state} · ${telemetry.altitudeDisplay}`,
                  priceLabel: 'Partner Sanctuary Stay'
                });
              }}
              className="cc-tactile-press min-h-[44px] px-6 py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Enquire for This Sanctuary</span>
            </button>
          </div>
        </div>

        {/* Thumbnail Ribbon */}
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-3 overflow-x-auto py-1">
          {photos.map((p, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={p.url + idx}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsZoomed(false);
                  triggerTactileFeedback('switch');
                }}
                className={`relative w-20 sm:w-28 h-14 sm:h-18 rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer border ${
                  isActive
                    ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/50 scale-105 shadow-lg'
                    : 'border-white/20 opacity-60 hover:opacity-100 hover:scale-100'
                }`}
                aria-label={`Switch to ${p.title}`}
              >
                <img src={p.url} alt="" className="w-full h-full object-cover" />
                <span className="absolute bottom-1 right-1 text-[9px] font-mono-tech bg-black/70 px-1 rounded text-white">
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  ), document.body);
};
