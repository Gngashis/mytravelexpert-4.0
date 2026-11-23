import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Maximize2,
  Minimize2,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  Compass,
  Mountain,
  ShieldCheck,
  Sun,
  ZoomIn,
  ZoomOut,
  Sliders,
  Sparkles
} from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface PhotoItem {
  id: string;
  url: string;
  caption: string;
  vantagePoint: string;
  elevation: string;
  optimalLight: string;
  territoryContext: string;
  aperture?: string;
  shutter?: string;
  azimuth?: string;
  filter?: string;
}

interface DestinationExpeditionGalleryProps {
  destinationName: string;
  destinationSlug: string;
  stateRegion: string;
  country: string;
}

export const DestinationExpeditionGallery: React.FC<DestinationExpeditionGalleryProps> = ({
  destinationName,
  destinationSlug,
  stateRegion,
  country
}) => {
  // Curated photographic records based on authentic Eastern Himalayan geography
  const galleryPhotos: PhotoItem[] = useMemo(() => {
    const s = destinationSlug.toLowerCase();
    const isBhutan = country === 'Bhutan' || stateRegion === 'Bhutan' || s.includes('bhutan') || s.includes('paro') || s.includes('thimphu') || s.includes('punakha');
    const isDooars = s.includes('dooars') || s.includes('jaldapara') || s.includes('gorumara');
    const isZuluk = s.includes('zuluk');
    const isPelling = s.includes('pelling');
    const isNorthSikkim = s.includes('lachen') || s.includes('lachung');
    const isGangtok = s.includes('gangtok');
    const isDarjeeling = s.includes('darjeeling') || s.includes('kurseong') || s.includes('mirik');
    const isKalimpong = s.includes('kalimpong');

    if (isBhutan) {
      return [
        {
          id: 'bhutan-01',
          url: '/images/himalayas/bhutan.jpg',
          caption: 'Paro Taktsang (Tiger’s Nest) cliffside sanctuary overlooking the upper Paro Valley',
          vantagePoint: 'Upper Ridge Path, Paro',
          elevation: '3,120 m (10,236 ft)',
          optimalLight: 'Morning 08:30 – 11:00',
          territoryContext: 'Sacred Himalayan Cliff Sanctuary'
        },
        {
          id: 'bhutan-02',
          url: '/images/himalayas/punakha.jpg',
          caption: 'Punakha Dzong at the sacred confluence of the Pho Chhu and Mo Chhu rivers',
          vantagePoint: 'River Confluence Bridge, Punakha',
          elevation: '1,250 m (4,101 ft)',
          optimalLight: 'Golden Hour 15:30 – 17:00',
          territoryContext: 'Subtropical Valley Monastic Palace'
        },
        {
          id: 'bhutan-03',
          url: '/images/himalayas/bhutan_dzong.jpg',
          caption: 'Tashichho Dzong courtyard and traditional whitewashed fortress timberwork',
          vantagePoint: 'Wangchu Riverbank, Thimphu',
          elevation: '2,320 m (7,611 ft)',
          optimalLight: 'Twilight Illumination 17:30',
          territoryContext: 'Capital Seat of Spiritual Administration'
        },
        {
          id: 'bhutan-04',
          url: '/images/himalayas/kanchenjunga_sunrise.jpg',
          caption: 'Dochula Pass panoramic view of the snow-capped Eastern Himalayan crest',
          vantagePoint: '108 Memorial Chortens, Dochula',
          elevation: '3,100 m (10,170 ft)',
          optimalLight: 'Dawn 06:00 – 08:00',
          territoryContext: 'Trans-Himalayan Alpine Highway'
        }
      ];
    }

    if (isDooars) {
      return [
        {
          id: 'dooars-01',
          url: '/images/wildlife/asian_elephant_dooars_jaldapara.jpg',
          caption: 'Asian elephant family traversing the tall elephant-grass wetlands of Jaldapara',
          vantagePoint: 'Hollong Watchtower Basin',
          elevation: '120 m (394 ft)',
          optimalLight: 'Early Safari 05:30 – 07:30',
          territoryContext: 'Foothill Terai Floodplain'
        },
        {
          id: 'dooars-02',
          url: '/images/himalayas/dooars.jpg',
          caption: 'Dense riverine sal and teak canopies skirting the Murti and Torsa riverbeds',
          vantagePoint: 'Gorumara Forest Fringe',
          elevation: '95 m (312 ft)',
          optimalLight: 'Morning Mist 06:30 – 09:00',
          territoryContext: 'Eastern Himalayan Biological Corridor'
        },
        {
          id: 'dooars-03',
          url: '/images/wildlife/asian_elephant_forest_tusker.jpg',
          caption: 'Solitary tusker emerging along an ancient migratory corridor through Buxa Tiger Reserve',
          vantagePoint: 'Jayanti Riverbed Corridor',
          elevation: '150 m (492 ft)',
          optimalLight: 'Late Afternoon 15:00 – 16:30',
          territoryContext: 'Indo-Bhutan Forest Boundary'
        }
      ];
    }

    if (isZuluk) {
      return [
        {
          id: 'zuluk-01',
          url: '/images/himalayas/zuluk.jpg',
          caption: 'The legendary 32 hairpin loops of the Old Silk Route carved into the East Sikkim ridge',
          vantagePoint: 'Thambi Viewpoint Balcony',
          elevation: '3,400 m (11,154 ft)',
          optimalLight: 'Sunrise 05:00 – 07:00',
          territoryContext: 'Ancient Trans-Himalayan Trade Vector'
        },
        {
          id: 'zuluk-02',
          url: '/images/himalayas/himalayan_ridge_sunrise.jpg',
          caption: 'Kanchenjunga massif floating above cloud inversions seen from Lungthung ridge',
          vantagePoint: 'Lungthung High Ridge',
          elevation: '3,780 m (12,400 ft)',
          optimalLight: 'First Alpenglow 05:15',
          territoryContext: 'Alpine Ridge Observatory'
        },
        {
          id: 'zuluk-03',
          url: '/images/himalayas/sikkim.jpg',
          caption: 'Rugged rhododendron tundra and rocky scree slopes leading to Kupup Elephant Lake',
          vantagePoint: 'Kupup Pass Approach',
          elevation: '4,000 m (13,123 ft)',
          optimalLight: 'Morning 08:00 – 11:30',
          territoryContext: 'High Plateau Pass Corridor'
        }
      ];
    }

    if (isNorthSikkim) {
      return [
        {
          id: 'nsikkim-01',
          url: '/images/himalayas/lachung.jpg',
          caption: 'Alpine pine valley of Lachung framed by snow-covered granite spires and tumbling waterfalls',
          vantagePoint: 'Katao Valley Roadside',
          elevation: '2,700 m (8,858 ft)',
          optimalLight: 'Morning Light 07:00 – 10:00',
          territoryContext: 'Yumthang Alpine Sanctuary Gateway'
        },
        {
          id: 'nsikkim-02',
          url: '/images/himalayas/lachen.jpg',
          caption: 'Traditional wooden houses and Lachen Chu river gorge in North Sikkim',
          vantagePoint: 'Lachen Upper Village',
          elevation: '2,750 m (9,022 ft)',
          optimalLight: 'Afternoon 14:00 – 16:00',
          territoryContext: 'Gurudongmar High Expedition Staging Base'
        },
        {
          id: 'nsikkim-03',
          url: '/images/himalayas/sikkim.jpg',
          caption: 'The immense glacial moraines and frozen crests flanking Zero Point and Yumesamdong',
          vantagePoint: 'Zero Point Military Perimeter',
          elevation: '4,663 m (15,300 ft)',
          optimalLight: 'Midday 10:00 – 12:30',
          territoryContext: 'Tibetan Plateau Alpine Boundary'
        }
      ];
    }

    if (isPelling) {
      return [
        {
          id: 'pelling-01',
          url: '/images/himalayas/pelling.jpg',
          caption: 'Unobstructed frontal perspective of Kanchenjunga (8,586 m) and Kabru peaks from West Sikkim',
          vantagePoint: 'Upper Pelling Ridge',
          elevation: '2,150 m (7,053 ft)',
          optimalLight: 'Dawn Alpenglow 05:00 – 06:30',
          territoryContext: 'Direct Kanchenjunga Balcony'
        },
        {
          id: 'pelling-02',
          url: '/images/himalayas/kanchenjunga_sunrise.jpg',
          caption: 'First solar flare igniting the five sacred snow peaks of Mt. Kanchenjunga',
          vantagePoint: 'Pemayangtse Monastery Grounds',
          elevation: '2,085 m (6,840 ft)',
          optimalLight: 'First Dawn 05:20',
          territoryContext: 'Sacred Royal Monastic Sanctuary'
        },
        {
          id: 'pelling-03',
          url: '/images/himalayas/sikkim.jpg',
          caption: 'Forest paths winding between cardinal chortens and ancient cedar groves in Rabdentse Ruins',
          vantagePoint: 'Rabdentse Second Capital Site',
          elevation: '1,980 m (6,496 ft)',
          optimalLight: 'Afternoon Light 14:00 – 16:30',
          territoryContext: 'Historical Kingdom Archaeology'
        }
      ];
    }

    if (isDarjeeling || isKalimpong) {
      return [
        {
          id: 'darj-01',
          url: '/images/himalayas/darjeeling_tea_garden_view.jpg',
          caption: 'Emerald tea terraces cascading into the mist-shrouded valleys beneath the snow peaks',
          vantagePoint: 'Happy Valley Tea Estate Slopes',
          elevation: '2,042 m (6,700 ft)',
          optimalLight: 'Morning Mist 07:00 – 10:00',
          territoryContext: 'Historic Himalayan Tea Terroir'
        },
        {
          id: 'darj-02',
          url: '/images/himalayas/kanchenjunga_sunrise.jpg',
          caption: 'Golden dawn illumination over Kanchenjunga, Lhotse, and Everest ridgelines',
          vantagePoint: 'Tiger Hill Summit Pavilion',
          elevation: '2,590 m (8,497 ft)',
          optimalLight: 'Pre-Dawn Departure for 05:15 Sunrise',
          territoryContext: 'Eastern Himalayan Sunrise Observatory'
        },
        {
          id: 'darj-03',
          url: '/images/himalayas/darjeeling_train.jpg',
          caption: 'UNESCO World Heritage steam locomotive negotiating the double loop at Batasia',
          vantagePoint: 'Batasia Loop War Memorial Garden',
          elevation: '2,250 m (7,382 ft)',
          optimalLight: 'Morning 09:30 – 12:00',
          territoryContext: 'Victorian Mountain Engineering Marvel'
        },
        {
          id: 'darj-04',
          url: '/images/himalayas/darjeeling_tea.jpg',
          caption: 'Tender two-leaves-and-a-bud Camellia sinensis flushes harvested in high-elevation gardens',
          vantagePoint: 'Makaibari Organic Terraces',
          elevation: '1,450 m (4,757 ft)',
          optimalLight: 'Plucking Daylight 08:00 – 14:00',
          territoryContext: 'Single-Origin Tea Cultivation'
        }
      ];
    }

    // Default Sikkim / Himalayan fallback
    return [
      {
        id: 'sikkim-01',
        url: '/images/himalayas/sikkim.jpg',
        caption: 'Panoramic view across the mist-wrapped valleys and rhododendron forests of Sikkim',
        vantagePoint: 'Tashi Viewpoint Ridge',
        elevation: '1,650 m (5,413 ft)',
        optimalLight: 'Morning Light 06:00 – 09:00',
        territoryContext: 'Eastern Himalayan Ridge Corridor'
      },
      {
        id: 'sikkim-02',
        url: '/images/himalayas/kanchenjunga_sunrise.jpg',
        caption: 'Alpenglow crest over Mt. Kanchenjunga (8,586 m) guarding the sacred borderlands',
        vantagePoint: 'High Himalayan Ridge',
        elevation: '2,150 m (7,053 ft)',
        optimalLight: 'First Dawn 05:20',
        territoryContext: 'World’s Third-Highest Mountain'
      },
      {
        id: 'sikkim-03',
        url: '/images/himalayas/ravangla.jpg',
        caption: 'Buddha Park of Ravangla against the backdrop of the Maenam wildlife ridge',
        vantagePoint: 'Tathagata Tsal Central Plaza',
        elevation: '2,133 m (7,000 ft)',
        optimalLight: 'Afternoon 14:00 – 16:30',
        territoryContext: 'Spiritual Peace Sanctuary'
      }
    ];
  }, [destinationSlug, stateRegion, country]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tiltStyle, setTiltStyle] = useState<{ transform: string; glareStyle: React.CSSProperties }>({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
    glareStyle: { opacity: 0 }
  });

  const mainFrameRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener('change', updateMotion);
    return () => mq.removeEventListener('change', updateMotion);
  }, []);

  const activePhoto = galleryPhotos[activeIndex] || galleryPhotos[0];

  // Default authentic optical telemetry parameters
  const opticalTelemetry = useMemo(() => {
    const p = activePhoto;
    return {
      focalLength: p.aperture || (p.elevation.includes('5,430') || p.elevation.includes('4,663') ? '24mm ƒ/2.8 Ultra-Wide' : '35mm ƒ/2.0 Field Prime'),
      shutterSpeed: p.shutter || (p.optimalLight.toLowerCase().includes('dawn') ? '1/250s · ISO 200' : '1/640s · ISO 100'),
      solarAzimuth: p.azimuth || (p.optimalLight.toLowerCase().includes('dawn') ? 'Azimuth 088° E · First Solar Ray' : 'Azimuth 145° SE · High Alpine Contrast'),
      opticalFilter: p.filter || (p.elevation.includes('m') && parseInt(p.elevation) > 2500 ? 'Circular Polarizer · 1.5 EV Density' : 'Multi-Coated UV Protective Filter')
    };
  }, [activePhoto]);

  const selectPlate = useCallback((index: number) => {
    if (index === activeIndex) return;
    triggerTactileFeedback('confirm');
    setIsTransitioning(true);
    setActiveIndex(index);
    const timer = setTimeout(() => setIsTransitioning(false), 300);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  const handleNext = useCallback(() => {
    triggerTactileFeedback('light');
    selectPlate((activeIndex + 1) % galleryPhotos.length);
  }, [activeIndex, galleryPhotos.length, selectPlate]);

  const handlePrev = useCallback(() => {
    triggerTactileFeedback('light');
    selectPlate((activeIndex - 1 + galleryPhotos.length) % galleryPhotos.length);
  }, [activeIndex, galleryPhotos.length, selectPlate]);

  // Touch swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent, isModal = false) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartXRef.current;
    const diffY = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Horizontal swipe threshold
    if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (isModal && diffY > 75) {
      // Downward swipe to dismiss in modal
      triggerTactileFeedback('confirm');
      setLightboxOpen(false);
      setLightboxZoom(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key >= '1' && e.key <= String(Math.min(9, galleryPhotos.length))) {
        e.preventDefault();
        selectPlate(parseInt(e.key, 10) - 1);
      } else if (e.key === 'Escape' && lightboxOpen) {
        e.preventDefault();
        setLightboxOpen(false);
        setLightboxZoom(false);
      } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setLightboxOpen((prev) => !prev);
        setLightboxZoom(false);
      } else if ((e.key === 'z' || e.key === 'Z') && lightboxOpen) {
        e.preventDefault();
        setLightboxZoom((z) => !z);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryPhotos.length, handleNext, handlePrev, lightboxOpen, selectPlate]);

  // Subtle 3D cursor tilt on main photographic plate
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !mainFrameRef.current) return;
    const rect = mainFrameRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0 to 1
    const y = (e.clientY - rect.top) / rect.height; // 0 to 1

    const rotX = (0.5 - y) * 5; // -2.5 to +2.5 deg
    const rotY = (x - 0.5) * 5; // -2.5 to +2.5 deg

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.008, 1.008, 1.008)`,
      glareStyle: {
        opacity: 0.18,
        background: `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255, 255, 255, 0.4) 0%, transparent 65%)`
      }
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      glareStyle: { opacity: 0 }
    });
  };

  return (
    <div className="space-y-8" id="expedition-gallery-root">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#162620]/14">
        <div>
          <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] font-semibold block mb-1">
            03 · PHOTOGRAPHIC EXPEDITION ARCHIVE
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
            Vantage Points &amp; Light Studies
          </h2>
          <p className="text-sm sm:text-base text-[#4E5A55] max-w-2xl mt-2 leading-relaxed font-light">
            Authentic terrain compositions captured across distinct daylight phases in {destinationName}. Verified altitude vantage points, simulated optical parameters, and archival light studies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F3] border border-[#162620]/12 text-xs font-mono-tech text-[#4E5A55]">
            <span className="text-[#C85A32] font-bold">Hotkeys:</span>
            <span>[← / →] Plates</span>
            <span className="text-black/20">·</span>
            <span>[1-{galleryPhotos.length}] Direct</span>
            <span className="text-black/20">·</span>
            <span>[F] Light Table</span>
          </div>

          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-semibold bg-[#FAF8F3] px-3.5 py-2 rounded-xl border border-[#162620]/10">
            {galleryPhotos.length} Documented Plates
          </span>
        </div>
      </div>

      {/* Main Photographic Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Frame (8 Columns) with Interactive 3D Depth & Optical HUD */}
        <div
          ref={mainFrameRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={(e) => handleTouchEnd(e, false)}
          style={{
            transform: tiltStyle.transform,
            transition: 'transform 0.25s ease-out'
          }}
          className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-[#0E1318] border border-[#162620]/20 shadow-2xl group min-h-[440px] sm:min-h-[540px] flex flex-col justify-between select-none"
        >
          {/* Active Image with Optical Transition */}
          <img
            key={activePhoto.id}
            src={activePhoto.url}
            alt={activePhoto.caption}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] ${
              isTransitioning ? 'opacity-70 scale-95' : 'opacity-100 scale-100'
            }`}
            loading="lazy"
          />

          {/* Dynamic Interactive Sheen / Glare Overlay */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={tiltStyle.glareStyle}
          />

          {/* Deep Cinematic Contrast Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/95 via-transparent to-black/35 pointer-events-none" />

          {/* Top Stage Controls & Optical Telemetry Pill */}
          <div className="relative z-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#0E1318]/85 backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-xs uppercase tracking-widest text-[#E9D7B7] font-semibold">
                PLATE 0{activeIndex + 1} OF 0{galleryPhotos.length} · {activePhoto.territoryContext}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#162620]/80 backdrop-blur-md border border-white/10 font-mono-tech text-[11px] text-[#F4F0E8]/80">
                <Sliders className="w-3 h-3 text-[#B88B4A]" />
                <span>{opticalTelemetry.focalLength}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerTactileFeedback('confirm');
                  setLightboxOpen(true);
                }}
                aria-label="Inspect high-resolution photographic plate in light table"
                className="cc-tactile-press px-3.5 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-[#B88B4A] flex items-center gap-2 text-xs font-mono-tech uppercase transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Light Table</span>
              </button>
            </div>
          </div>

          {/* Bottom Telemetry & Caption Dossier */}
          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            {/* 4-Cell Telemetry Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-[#0E1318]/85 backdrop-blur-md border border-white/10 text-xs font-mono-tech text-[#F4F0E8]">
                <div className="flex items-center gap-1.5 text-[#B88B4A] mb-0.5">
                  <Mountain className="w-3.5 h-3.5" />
                  <span className="uppercase text-[10px] tracking-wider">Elevation</span>
                </div>
                <span className="font-semibold block truncate">{activePhoto.elevation}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#0E1318]/85 backdrop-blur-md border border-white/10 text-xs font-mono-tech text-[#F4F0E8]">
                <div className="flex items-center gap-1.5 text-[#C85A32] mb-0.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span className="uppercase text-[10px] tracking-wider">Position</span>
                </div>
                <span className="font-semibold truncate block">{activePhoto.vantagePoint}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#0E1318]/85 backdrop-blur-md border border-white/10 text-xs font-mono-tech text-[#F4F0E8]">
                <div className="flex items-center gap-1.5 text-[#E9D7B7] mb-0.5">
                  <Camera className="w-3.5 h-3.5" />
                  <span className="uppercase text-[10px] tracking-wider">Lighting</span>
                </div>
                <span className="font-semibold block truncate">{activePhoto.optimalLight}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#0E1318]/85 backdrop-blur-md border border-white/10 text-xs font-mono-tech text-[#F4F0E8]">
                <div className="flex items-center gap-1.5 text-[#B88B4A] mb-0.5">
                  <Sun className="w-3.5 h-3.5" />
                  <span className="uppercase text-[10px] tracking-wider">Exposure</span>
                </div>
                <span className="font-semibold block truncate">{opticalTelemetry.shutterSpeed}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-[#F4F0E8] font-light leading-relaxed drop-shadow-sm font-serif-display">
              "{activePhoto.caption}"
            </p>

            {/* Stepper Controls & Swipe Prompt */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="font-mono-tech text-xs text-[#F4F0E8]/70 flex items-center gap-2">
                <span>Archival Lens Study · {destinationName}</span>
                <span className="hidden sm:inline text-white/30">·</span>
                <span className="hidden sm:inline text-[11px] text-[#B88B4A]">{opticalTelemetry.solarAzimuth}</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photograph"
                  className="cc-tactile-press w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/15"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photograph"
                  className="cc-tactile-press w-9 h-9 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white flex items-center justify-center transition-colors cursor-pointer shadow-md"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnail Selector Strip (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#4E5A55] font-semibold block">
                Select Field Plate
              </span>
              <span className="font-mono-tech text-[10px] text-[#4E5A55]">
                {galleryPhotos.length} Plates
              </span>
            </div>

            {galleryPhotos.map((photo, pIdx) => {
              const isSelected = pIdx === activeIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => selectPlate(pIdx)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#162620] text-[#F4F0E8] border-[#B88B4A] shadow-md ring-1 ring-[#B88B4A]/40'
                      : 'bg-[#FAF8F3] text-[#162620] border-[#162620]/12 hover:border-[#B88B4A]/60'
                  }`}
                >
                  <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-black">
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-[#B88B4A]/25 border-2 border-[#B88B4A]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[11px] font-mono-tech mb-1">
                      <span className={isSelected ? 'text-[#B88B4A] font-bold' : 'text-[#C85A32] font-semibold'}>
                        Plate 0{pIdx + 1}
                      </span>
                      <span className={isSelected ? 'text-[#F4F0E8]/70' : 'text-[#4E5A55]'}>
                        {photo.elevation.split(' ')[0]} m
                      </span>
                    </div>
                    <p className="text-xs font-medium truncate leading-tight">
                      {photo.vantagePoint}
                    </p>
                    <p className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-[#F4F0E8]/60' : 'text-[#4E5A55]'}`}>
                      {photo.optimalLight}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Archival Note & Optical Protocol */}
          <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#162620]/10 text-xs font-mono-tech text-[#4E5A55] space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-[#162620] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>Camera Operations &amp; Optics Protocol</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              High mountain altitudes require battery insulation against freezing temperatures and {opticalTelemetry.opticalFilter} to mitigate snow glare.
            </p>
          </div>
        </div>
      </div>

      {/* Lightbox / Light Table Modal with Zoom, Filmstrip & Gestures */}
      {lightboxOpen && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="High-resolution photographic light table"
          onTouchStart={handleTouchStart}
          onTouchEnd={(e) => handleTouchEnd(e, true)}
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between text-white max-w-6xl mx-auto w-full gap-4">
            <div className="space-y-0.5 min-w-0">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] block truncate">
                Plate 0{activeIndex + 1} OF 0{galleryPhotos.length} · {activePhoto.vantagePoint} ({activePhoto.elevation})
              </span>
              <p className="text-xs sm:text-sm text-white/80 font-serif-display truncate">
                {activePhoto.caption}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Zoom Toggle */}
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => !z)}
                aria-label={lightboxZoom ? 'Reset zoom to fit' : 'Zoom in to photographic details'}
                className="cc-tactile-press px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 text-xs font-mono-tech cursor-pointer border border-white/20"
              >
                {lightboxZoom ? <ZoomOut className="w-3.5 h-3.5 text-[#B88B4A]" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{lightboxZoom ? '100% Fit' : '150% Loupe'}</span>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoom(false);
                }}
                aria-label="Close photograph inspector"
                className="cc-tactile-press w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Centered Image Stage */}
          <div className="relative flex-1 flex items-center justify-center py-4 max-h-[68vh] overflow-hidden">
            <img
              src={activePhoto.url}
              alt={activePhoto.caption}
              className={`max-h-full max-w-full object-contain rounded-2xl shadow-2xl transition-all duration-300 ${
                lightboxZoom ? 'scale-150 cursor-grab active:cursor-grabbing' : 'scale-100'
              }`}
            />
          </div>

          {/* Bottom Filmstrip & Controls */}
          <div className="max-w-4xl mx-auto w-full space-y-3">
            {/* Filmstrip Strip */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar py-1">
              {galleryPhotos.map((photo, pIdx) => {
                const isSelected = pIdx === activeIndex;
                return (
                  <button
                    key={`modal-thumb-${photo.id}`}
                    type="button"
                    onClick={() => selectPlate(pIdx)}
                    className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                      isSelected ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/50 scale-105' : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>

            {/* Stepper & Hotkey Indicators */}
            <div className="flex items-center justify-between text-white border-t border-white/10 pt-3 text-xs font-mono-tech">
              <button
                type="button"
                onClick={handlePrev}
                className="cc-tactile-press px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 flex items-center gap-2 uppercase cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous Plate</span>
              </button>

              <div className="flex items-center gap-2 text-[#E9D7B7]">
                <span>{activeIndex + 1} / {galleryPhotos.length}</span>
                <span className="hidden sm:inline text-white/30">·</span>
                <span className="hidden sm:inline text-[11px] text-white/60">[Swipe or Arrows to navigate]</span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="cc-tactile-press px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] flex items-center gap-2 uppercase cursor-pointer"
              >
                <span className="hidden sm:inline">Next Plate</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
