import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Compass,
  MapPin,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Mountain,
  Navigation,
  Sparkles,
  Layers
} from 'lucide-react';
import { DESTINATIONS, PACKAGES, formatINR } from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

// ─────────────────────────────────────────────────────────────────────────────
// Topographic & Geographic Atlas of the Eastern Himalayas:
// - Shaded relief elevation bands (90m Foothills -> 2,600m Tea Ridges -> 4,000m Alpine -> 8,586m Snow Peaks)
// - Multi-ring topographic elevation contours + named Himalayan summits & passes
// - Major river systems (Teesta, Rangeet, Lachung/Lachen Chhu, Murti/Jaldhaka, Torsa/Amo Chhu, Paro Chhu)
// - All 12 MyTravelExpert destination markers + Bagdogra (IXB) / NJP Gateway
// - Interactive Zoom In / Zoom Out / Reset View controls & region filter tabs
// - Clear cartographic legend distinguishing illustrative circuit corridors from highway routes
// ─────────────────────────────────────────────────────────────────────────────

const VIBRANT_STORY_THEMES = [
  { bg: '#0D7A6F', text: '#FBF9F4', accent: '#D96B27' }, // Glacial Teal
  { bg: '#14211D', text: '#FBF9F4', accent: '#0D7A6F' }, // Charcoal Slate
  { bg: '#D96B27', text: '#FBF9F4', accent: '#FBF9F4' }, // Sunrise Copper
  { bg: '#0D7A6F', text: '#FBF9F4', accent: '#D96B27' }, // Himalayan Teal
  { bg: '#D96B27', text: '#0F2922', accent: '#0F2922' }, // Golden Accent
  { bg: '#0F2922', text: '#FBF9F4', accent: '#D96B27' }  // Monastery Pine
];

// Geographic bounds of our Eastern Himalayan map:
// Lon: 88.00°E (Singalila / Nepal border) to 89.85°E (Thimphu / Punakha Bhutan)
// Lat: 26.55°N (Bagdogra / Siliguri / Dooars) to 27.95°N (Gurudongmar / Lachen / North Sikkim)
function projectGeoToSvg(lon: number, lat: number): { x: number; y: number } {
  const minLon = 88.02;
  const maxLon = 89.82;
  const minLat = 26.56;
  const maxLat = 27.92;
  const width = 760;
  const height = 520;
  const padX = 52;
  const padY = 46;

  const nx = (lon - minLon) / (maxLon - minLon);
  const ny = (lat - minLat) / (maxLat - minLat);

  const x = padX + nx * (width - padX * 2);
  const y = height - padY - ny * (height - padY * 2);
  return {
    x: Math.round(Math.max(36, Math.min(width - 36, x))),
    y: Math.round(Math.max(36, Math.min(height - 36, y)))
  };
}

const NAMED_SUMMITS_AND_PASSES = [
  { name: 'Mt. Kangchenjunga', elev: '8,586 m', lon: 88.1475, lat: 27.7025 },
  { name: 'Gurudongmar Lake', elev: '5,430 m', lon: 88.7097, lat: 28.0258 },
  { name: 'Zero Point (Yumesamdong)', elev: '4,663 m', lon: 88.695, lat: 27.845 },
  { name: 'Nathula Pass', elev: '4,310 m', lon: 88.8308, lat: 27.3861 },
  { name: 'Tiger’s Nest (Taktsang)', elev: '3,120 m', lon: 89.3633, lat: 27.4919 },
  { name: 'Dochula Pass', elev: '3,100 m', lon: 89.7495, lat: 27.4928 }
];

export const EasternHimalayasMap: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Bengal & Hills' | 'Bhutan'>('All');
  const [activeSlug, setActiveSlug] = useState<string>(DESTINATIONS[0].slug);
  const [storyTrackOpen, setStoryTrackOpen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showRivers, setShowRivers] = useState<boolean>(true);
  const [showCorridors, setShowCorridors] = useState<boolean>(true);

  const masterVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);

  const visibleDestinations = DESTINATIONS.filter((d) => {
    if (regionFilter === 'All') return true;
    if (regionFilter === 'Sikkim') return d.state_region.toLowerCase().includes('sikkim');
    if (regionFilter === 'Bengal & Hills') return d.state_region.toLowerCase().includes('bengal');
    if (regionFilter === 'Bhutan') return d.country.toLowerCase().includes('bhutan') || d.state_region.toLowerCase().includes('bhutan');
    return true;
  });

  const activeDest =
    DESTINATIONS.find((d) => d.slug === activeSlug) || visibleDestinations[0] || DESTINATIONS[0];
  const activeIndex = DESTINATIONS.findIndex((d) => d.slug === activeDest.slug);
  const activePt = projectGeoToSvg(activeDest.coordinates.lon, activeDest.coordinates.lat);
  const ixbPt = projectGeoToSvg(88.3286, 26.6812); // Bagdogra (IXB) / NJP Gateway

  // Find packages linked to the active destination
  const linkedPackages = PACKAGES.filter((pkg) => {
    const destNameLower = activeDest.name.toLowerCase();
    const cityLower = activeDest.city.toLowerCase();
    return (
      activeDest.packages.some((pName) => pName.toLowerCase() === pkg.name.toLowerCase()) ||
      pkg.destination.toLowerCase().includes(cityLower.split(',')[0].trim()) ||
      pkg.overview.toLowerCase().includes(cityLower.split(',')[0].trim()) ||
      destNameLower.includes(pkg.destination.split('–')[0].split('-')[0].trim().toLowerCase())
    );
  }).slice(0, 4);

  // 60fps rAF <canvas> video slicer from halden-stories (#04)
  useEffect(() => {
    let rafId: number;
    const video = masterVideoRef.current;

    const renderTiles = () => {
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const cols = 2;
        const rows = 3;
        const cellW = vw / cols;
        const cellH = vh / rows;

        canvasRefs.current.slice(0, 6).forEach((canvas, idx) => {
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          ctx.drawImage(
            video,
            col * cellW,
            row * cellH,
            cellW,
            cellH,
            0,
            0,
            canvas.width,
            canvas.height
          );
        });
      }
      rafId = requestAnimationFrame(renderTiles);
    };

    rafId = requestAnimationFrame(renderTiles);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(2.1, +(z + 0.3).toFixed(2)));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.3).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRegionFilter('All');
  };

  return (
    <section
      id="himalayas-interactive-map"
      data-testid="himalayan-map"
      className="py-16 sm:py-24 bg-[#FBF9F4] text-[#14211D] border-y border-[#0D7A6F]/25 overflow-hidden max-w-full"
    >
      {/* Hidden shared master video from halden-stories (#04) */}
      <video
        ref={masterVideoRef}
        src="/media/halden-stories/04_prompt_asset_efc53bc3-598a-4b28-b2a1-e72355301bac.mp4"
        autoPlay
        muted
        loop
        playsInline
        crossOrigin="anonymous"
        className="hidden"
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Top Topographic Atlas Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#0D7A6F]/25">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0D7A6F] text-[#FBF9F4] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </span>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#0D7A6F] font-bold">
                TOPOGRAPHIC &amp; HYDROLOGIC ATLAS · ALL 12 VERIFIED HIMALAYAN DESTINATIONS
              </span>
            </div>
            <h2 className="font-serif-display text-4xl sm:text-6xl text-[#14211D] mt-2 leading-[0.95]">
              Eastern Himalayas Terrain, Rivers &amp; Corridors
            </h2>
            <p className="text-sm text-[#14211D]/80 mt-2 max-w-2xl font-light">
              Interactive elevation relief spanning <strong className="text-[#0D7A6F]">Bagdogra (IXB) / NJP (126 m)</strong> through the tea ridges of <strong className="text-[#0D7A6F]">Darjeeling &amp; Kalimpong</strong>, the glacial valleys of <strong className="text-[#0D7A6F]">Sikkim (up to 5,430 m)</strong>, and the dzong valleys of <strong className="text-[#0D7A6F]">Bhutan</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(['All', 'Sikkim', 'Bengal & Hills', 'Bhutan'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionFilter(tab)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition cursor-pointer ${
                  regionFilter === tab
                    ? 'bg-[#14211D] text-[#FBF9F4] font-bold shadow-sm'
                    : 'bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/30 hover:bg-[#F3EFE6]'
                }`}
              >
                {tab === 'All' ? 'All 12 Hubs' : tab}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setStoryTrackOpen((prev) => !prev)}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#D96B27] text-[#FBF9F4] hover:brightness-110 transition font-mono-tech uppercase tracking-wider text-xs font-bold cursor-pointer"
            >
              {storyTrackOpen ? '‹ Back to Terrain Atlas' : 'Corridor Story Deck →'}
            </button>
          </div>
        </div>

        {/* Main Interactive Topographic Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-8">
          {/* Left 7 Columns: Rich Topographic Relief SVG Map with Zoom/Reset & Layer Controls */}
          <div className="lg:col-span-7 bg-[#0F2922] text-[#FBF9F4] rounded-3xl p-4 sm:p-6 border-2 border-[#0D7A6F]/40 shadow-2xl max-w-full overflow-hidden">
            {/* Map Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#FBF9F4]/15">
              <div className="flex items-center gap-2 font-mono-tech text-[11px]">
                <span className="px-2.5 py-1 rounded-md bg-[#0D7A6F]/25 border border-[#0D7A6F]/40 text-[#0D7A6F] font-bold">
                  ACTIVE: {activeDest.name.split('–')[0].split('-')[0].trim()}
                </span>
                <span className="hidden sm:inline text-[#D96B27]">{activeDest.coordinates.label}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRivers((r) => !r)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg font-mono-tech text-xs uppercase border transition cursor-pointer ${
                    showRivers
                      ? 'bg-[#0D7A6F]/30 border-[#0D7A6F] text-[#FBF9F4]'
                      : 'bg-transparent border-[#FBF9F4]/20 text-[#FBF9F4]/60'
                  }`}
                >
                  Rivers
                </button>
                <button
                  type="button"
                  onClick={() => setShowCorridors((c) => !c)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg font-mono-tech text-xs uppercase border transition cursor-pointer ${
                    showCorridors
                      ? 'bg-[#D96B27]/25 border-[#D96B27] text-[#D96B27]'
                      : 'bg-transparent border-[#FBF9F4]/20 text-[#FBF9F4]/60'
                  }`}
                >
                  Routes
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom in topographic map"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#0D7A6F] text-[#FBF9F4] flex items-center justify-center transition cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom out topographic map"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#0D7A6F] text-[#FBF9F4] flex items-center justify-center transition cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset map view"
                  className="px-3 min-h-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-xs uppercase flex items-center gap-1 transition cursor-pointer"
                  title="Reset View"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>

            {/* Interactive SVG Topographic Viewport */}
            <div className="relative aspect-[760/520] w-full max-w-full rounded-2xl bg-[#0F2922] border border-[#0D7A6F]/35 overflow-hidden">
              <svg
                viewBox="0 0 760 520"
                className="w-full h-full select-none overflow-hidden"
                style={{ overflow: 'hidden' }}
                overflow="hidden"
                role="img"
                aria-label="Topographic relief map of the Eastern Himalayas showing all 12 destinations, Bagdogra IXB gateway, rivers, mountain ridges, and tour corridors"
              >
                <defs>
                  {/* Hypsometric terrain gradients */}
                  <linearGradient id="terrainBase" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1B4D48" />
                    <stop offset="32%" stopColor="#133E35" />
                    <stop offset="68%" stopColor="#0E3128" />
                    <stop offset="100%" stopColor="#09211B" />
                  </linearGradient>
                  <radialGradient id="alpineSnowGlow" cx="30%" cy="15%" r="55%">
                    <stop offset="0%" stopColor="#E2F8F5" stopOpacity="0.32" />
                    <stop offset="45%" stopColor="#00A99D" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#071C18" stopOpacity="0" />
                  </radialGradient>
                  <pattern id="topoGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                    <path
                      d="M 60 0 L 0 0 0 60"
                      fill="none"
                      stroke="rgba(255,253,247,0.05)"
                      strokeWidth="1"
                    />
                  </pattern>
                  <path
                    id="active-pin-ring"
                    d="M 0,0 m -23,0 a 23,23 0 1,1 46,0 a 23,23 0 1,1 -46,0"
                  />
                </defs>

                <g
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: `${activePt.x}px ${activePt.y}px`,
                    transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
                  }}
                >
                  {/* 1. Base Hypsometric Terrain & Grid */}
                  <rect width="760" height="520" fill="url(#terrainBase)" />
                  <rect width="760" height="520" fill="url(#alpineSnowGlow)" />
                  <rect width="760" height="520" fill="url(#topoGrid)" />

                  {/* 2. Elevation Zone Relief Polygons (Glacial North -> Alpine Middle -> Tea Hills -> Sub-Himalayan Dooars) */}
                  {/* High Himalaya Perpetual Snow & Glacial Belt (4,000m - 8,586m) */}
                  <path
                    d="M 0 0 L 760 0 L 760 150 Q 610 175, 460 140 Q 310 110, 180 155 Q 80 185, 0 145 Z"
                    fill="#96E6D8"
                    fillOpacity="0.12"
                  />
                  {/* Temperate Cloud Forest & Rhododendron Belt (2,200m - 4,000m) */}
                  <path
                    d="M 0 145 Q 120 185, 250 150 Q 410 120, 560 165 Q 670 190, 760 155 L 760 315 Q 580 340, 410 310 Q 230 285, 95 330 L 0 320 Z"
                    fill="#00A99D"
                    fillOpacity="0.11"
                  />
                  {/* Sub-Himalayan Dooars Sal Forest & Tea Plains (90m - 1,200m) */}
                  <path
                    d="M 0 365 Q 190 340, 390 365 T 760 355 L 760 520 L 0 520 Z"
                    fill="#087F5B"
                    fillOpacity="0.18"
                  />

                  {/* 3. Multi-Ring Topographic Contour Lines */}
                  <g fill="none" stroke="#96E6D8" strokeOpacity="0.18" strokeWidth="1.1">
                    <path d="M 20 75 Q 145 40, 265 72 T 515 68 T 740 85" strokeDasharray="6 4" />
                    <path d="M 15 115 Q 160 82, 290 112 T 545 108 T 745 125" />
                    <path d="M 20 165 Q 175 135, 310 168 T 575 155 T 740 172" />
                    <path d="M 15 215 Q 190 185, 330 218 T 595 205 T 745 220" strokeDasharray="4 4" />
                    <path d="M 25 270 Q 200 242, 345 275 T 615 262 T 740 278" />
                    <path d="M 20 330 Q 210 305, 360 335 T 635 322 T 745 340" />
                    <path d="M 30 395 Q 225 375, 385 402 T 655 390 T 740 408" strokeDasharray="3 5" />
                    {/* Concentric summit contour rings around Kangchenjunga & North Sikkim */}
                    <ellipse cx="95" cy="98" rx="58" ry="28" stroke="#FFFDF7" strokeOpacity="0.28" />
                    <ellipse cx="95" cy="98" rx="34" ry="16" stroke="#FFFDF7" strokeOpacity="0.4" />
                    <ellipse cx="265" cy="66" rx="68" ry="26" stroke="#FFFDF7" strokeOpacity="0.24" />
                    <ellipse cx="595" cy="145" rx="72" ry="32" stroke="#FFFDF7" strokeOpacity="0.22" />
                  </g>

                  {/* 4. Shaded Mountain Ridge Crests */}
                  <g stroke="#FFFDF7" strokeOpacity="0.32" strokeWidth="1.8" fill="none">
                    {/* Singalila & Kangchenjunga Ridge */}
                    <path d="M 48 195 L 72 150 L 95 98 L 128 132 L 152 115" />
                    {/* Dongkya / Chola / Nathula Range */}
                    <path d="M 265 66 L 295 105 L 332 148 L 358 192 L 342 238" />
                    {/* Black Mountains / Dochula Bhutan Ridge */}
                    <path d="M 525 135 L 575 168 L 628 148 L 675 182" />
                  </g>

                  {/* 5. Major Himalayan River Systems (Teesta, Rangeet, Jaldhaka, Murti, Torsa, Paro Chhu) */}
                  {showRivers && (
                    <g fill="none" strokeLinecap="round">
                      {/* Teesta River (from Gurudongmar/Lachen/Lachung south through Gangtok/Kalimpong to Plains) */}
                      <path
                        d="M 248 58 C 242 115, 255 165, 240 225 C 228 280, 215 335, 206 392 C 198 445, 202 485, 210 512"
                        stroke="#00C4B4"
                        strokeWidth="3"
                        strokeOpacity="0.72"
                      />
                      {/* Lachung Chhu tributary */}
                      <path
                        d="M 292 98 C 280 135, 265 162, 246 185"
                        stroke="#00C4B4"
                        strokeWidth="2"
                        strokeOpacity="0.6"
                      />
                      {/* Rangeet River (West Sikkim / Pelling / Darjeeling confluence with Teesta at Melli) */}
                      <path
                        d="M 135 190 C 145 235, 165 275, 218 308"
                        stroke="#00C4B4"
                        strokeWidth="2.2"
                        strokeOpacity="0.65"
                      />
                      {/* Jaldhaka & Murti Rivers (Zuluk foothills -> Dooars Gorumara) */}
                      <path
                        d="M 335 235 C 338 305, 325 375, 318 485"
                        stroke="#00C4B4"
                        strokeWidth="2.2"
                        strokeOpacity="0.58"
                      />
                      {/* Torsa / Amo Chhu (Chumbi -> Phuentsholing -> Jaldapara Dooars) */}
                      <path
                        d="M 435 175 C 442 265, 438 355, 425 488"
                        stroke="#00C4B4"
                        strokeWidth="2.4"
                        strokeOpacity="0.6"
                      />
                      {/* Paro Chhu & Wang Chhu (Western Bhutan) */}
                      <path
                        d="M 555 155 C 572 225, 585 305, 578 445"
                        stroke="#00C4B4"
                        strokeWidth="2.2"
                        strokeOpacity="0.58"
                      />
                      {/* River Labels */}
                      <g fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#96E6D8" opacity="0.85">
                        <text x="216" y="352">TEESTA RIVER</text>
                        <text x="122" y="262">RANGEET R.</text>
                        <text x="332" y="388">MURTI / JALDHAKA</text>
                        <text x="442" y="340">AMO CHHU / TORSA</text>
                        <text x="585" y="295">WANG CHHU</text>
                      </g>
                    </g>
                  )}

                  {/* 6. Highway Routes (Solid) vs Illustrative Tour Corridors (Dashed) */}
                  {showCorridors && (
                    <g fill="none">
                      {/* Primary Highway Trunk Corridors from Bagdogra (IXB) / NJP */}
                      {DESTINATIONS.map((d) => {
                        const pt = projectGeoToSvg(d.coordinates.lon, d.coordinates.lat);
                        const isSelected = d.slug === activeDest.slug;
                        return (
                          <path
                            key={`route-${d.slug}`}
                            d={`M ${ixbPt.x} ${ixbPt.y} Q ${(ixbPt.x + pt.x) / 2} ${Math.min(ixbPt.y, pt.y) + 25}, ${pt.x} ${pt.y}`}
                            stroke={isSelected ? '#FF704F' : '#F5B82E'}
                            strokeWidth={isSelected ? '2.6' : '1.3'}
                            strokeOpacity={isSelected ? '0.95' : '0.32'}
                            strokeDasharray={isSelected ? 'none' : '5 4'}
                          />
                        );
                      })}
                    </g>
                  )}

                  {/* 7. Named Himalayan Summits & High Passes (Triangles) */}
                  {NAMED_SUMMITS_AND_PASSES.map((pk) => {
                    const pt = projectGeoToSvg(pk.lon, pk.lat);
                    return (
                      <g key={pk.name} transform={`translate(${pt.x}, ${pt.y})`}>
                        <polygon points="0,-6 5.5,4 -5.5,4" fill="#FFFDF7" stroke="#0B2621" strokeWidth="1" />
                        <text
                          x="8"
                          y="2"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="8"
                          fill="#FFFDF7"
                          opacity="0.82"
                        >
                          ▲ {pk.name} ({pk.elev})
                        </text>
                      </g>
                    );
                  })}

                  {/* 8. Bagdogra Airport (IXB) / NJP Primary Gateway Hub Node */}
                  <g transform={`translate(${ixbPt.x}, ${ixbPt.y})`}>
                    <circle r="9" fill="#F5B82E" fillOpacity="0.28" />
                    <circle r="5.5" fill="#F5B82E" stroke="#0B2621" strokeWidth="1.8" />
                    <text
                      x="10"
                      y="14"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#F5B82E"
                    >
                      ✈ BAGDOGRA (IXB) / NJP GATEWAY
                    </text>
                  </g>

                  {/* 9. Spinning Circular Text Ring ("DISCOVER STORIES ·") around Active Destination Pin */}
                  <g transform={`translate(${activePt.x}, ${activePt.y})`}>
                    <g className="spin-16s">
                      <text
                        fill="#FF704F"
                        fontSize="6.2"
                        fontFamily="JetBrains Mono, monospace"
                        letterSpacing="1.5px"
                        fontWeight="700"
                      >
                        <textPath href="#active-pin-ring">
                          DISCOVER STORIES · HIMALAYAN HUB ·
                        </textPath>
                      </text>
                    </g>
                  </g>

                  {/* 10. All 12 Verified Destination Markers */}
                  {DESTINATIONS.map((dest, idx) => {
                    const pt = projectGeoToSvg(dest.coordinates.lon, dest.coordinates.lat);
                    const isSelected = dest.slug === activeDest.slug;
                    const isVisibleInFilter = visibleDestinations.some((v) => v.slug === dest.slug);
                    const shortName = dest.name.split('–')[0].split('-')[0].trim().slice(0, 15);
                    // Offset label slightly for nearby pins to prevent text collision
                    const labelOffsetY = idx % 2 === 0 ? -10 : 15;

                    return (
                      <g
                        key={dest.slug}
                        role="button"
                        tabIndex={0}
                        aria-label={`Select destination ${dest.name}, altitude ${dest.altitude || 'Himalayan region'}`}
                        aria-pressed={isSelected}
                        className="cursor-pointer focus:outline-none"
                        opacity={isVisibleInFilter ? 1 : 0.28}
                        onMouseEnter={() => setActiveSlug(dest.slug)}
                        onClick={() => setActiveSlug(dest.slug)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveSlug(dest.slug);
                          }
                        }}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 9.5 : 6.2}
                          fill={isSelected ? '#D96B27' : '#0D7A6F'}
                          stroke="#FBF9F4"
                          strokeWidth={isSelected ? '2.5' : '1.6'}
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 3}
                          textAnchor="middle"
                          fill="#FBF9F4"
                          fontSize="7.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="800"
                        >
                          {idx + 1}
                        </text>
                        <rect
                          x={pt.x + 10}
                          y={pt.y + labelOffsetY - 9}
                          width={shortName.length * 5.8 + 14}
                          height="14"
                          rx="4"
                          fill={isSelected ? '#D96B27' : '#0F2922'}
                          fillOpacity="0.88"
                        />
                        <text
                          x={pt.x + 16}
                          y={pt.y + labelOffsetY + 1}
                          fill="#FBF9F4"
                          fontSize="8.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight={isSelected ? '700' : '500'}
                        >
                          {shortName}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Elevation Hypsometric Scale Bar */}
              <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-[#0F2922]/90 backdrop-blur-md border border-[#FBF9F4]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FBF9F4]/85">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-2 rounded-xs bg-[#D96B27] inline-block" /> Selected Corridor
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 border-b border-dashed border-[#D96B27] inline-block" /> Illustrative Circuit
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-[#0D7A6F] inline-block" /> River Course
                  </span>
                </div>
                <span className="text-[#0D7A6F]">Elevation: 90m (Dooars) → 8,586m (Kangchenjunga)</span>
              </div>
            </div>

            {/* All 12 Destination Quick-Select Chips with Halden Vertical Ruler Indicator */}
            <div className="mt-5 pt-4 border-t border-[#FBF9F4]/15">
              <div className="flex items-center justify-between mb-2.5 font-mono-tech text-[10px] uppercase tracking-wider">
                <span className="text-[#0D7A6F]">SELECT ANY OF OUR 12 HIMALAYAN TERRITORIES</span>
                <span className="text-[#D96B27]">
                  #{activeIndex + 1} of 12 · {activeDest.package_count > 0 ? `${activeDest.package_count} Fixed Tours` : 'Custom Multi-Stop Hub'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {DESTINATIONS.map((dest, idx) => {
                  const isSelected = dest.slug === activeDest.slug;
                  return (
                    <button
                      key={dest.slug}
                      type="button"
                      onClick={() => setActiveSlug(dest.slug)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-left font-mono-tech text-[11px] flex items-center justify-between gap-1.5 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#D96B27] text-[#FBF9F4] font-bold shadow-md'
                          : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#0D7A6F]/30 border border-[#FBF9F4]/10'
                      }`}
                    >
                      <span className="truncate">
                        {String(idx + 1).padStart(2, '0')}. {dest.name.split('–')[0].split('-')[0].trim()}
                      </span>
                      <span className="text-[9.5px] opacity-85 shrink-0">
                        {dest.package_count > 0 ? `${dest.package_count}P` : 'Guide'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Selected Territory Telemetry Card + Connected Tour Packages OR Story Deck */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {!storyTrackOpen ? (
              <>
                {/* Detailed Destination Telemetry & Tour Linking Panel */}
                <div className="rounded-3xl bg-[#FBF9F4] text-[#14211D] border-2 border-[#0D7A6F]/35 shadow-xl overflow-hidden">
                  <div className="relative h-52 overflow-hidden bg-[#14211D]">
                    <img
                      src={activeDest.image}
                      alt={activeDest.name}
                      className="w-full h-full object-cover"
                    />
                    {/* Live 60fps <canvas> atmospheric blend from Halden Stories */}
                    <canvas
                      ref={(el) => {
                        canvasRefs.current[0] = el;
                      }}
                      width={360}
                      height={200}
                      className="absolute inset-0 w-full h-full object-cover mix-blend-soft-light opacity-35 pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/35 to-transparent" />

                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider border border-[#0D7A6F]/40">
                        {activeDest.country} · {activeDest.state_region}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-[10px] font-bold">
                        {activeDest.altitude || 'Eastern Himalayas'}
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-4 right-4 text-[#FBF9F4]">
                      <div className="font-mono-tech text-[10px] text-[#D96B27]">
                        {activeDest.coordinates.label} · Best Season: {activeDest.best_time || 'Mar–Jun & Oct–Dec'}
                      </div>
                      <h3 className="font-serif-display text-2xl sm:text-3xl leading-tight mt-0.5">
                        {activeDest.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs sm:text-sm text-[#14211D]/85 leading-relaxed font-light">
                      {activeDest.overview}
                    </p>

                    <div>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0D7A6F] font-bold block mb-2">
                        Key Landmarks &amp; Checkpoints:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeDest.attractions.slice(0, 6).map((attr) => (
                          <span
                            key={attr}
                            className="px-2.5 py-1 rounded-lg bg-[#F3EFE6] text-[#14211D] text-[11px] font-medium"
                          >
                            {attr}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Linked Tour Packages for this Destination */}
                    <div className="pt-3 border-t border-[#0D7A6F]/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0D7A6F] font-bold">
                          Linked Tour Packages ({linkedPackages.length}):
                        </span>
                        <Link
                          to="/packages"
                          className="font-mono-tech text-[10px] text-[#D96B27] font-bold hover:underline min-h-[30px] flex items-center"
                        >
                          View All 16 →
                        </Link>
                      </div>

                      <div className="space-y-2">
                        {linkedPackages.map((pkg) => (
                          <Link
                            key={pkg.slug}
                            to={`/packages/${pkg.slug}`}
                            className="p-2.5 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE5DC] border border-[#0D7A6F]/25 flex items-center justify-between gap-2 transition min-h-[44px]"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#14211D] truncate">{pkg.name}</div>
                              <div className="text-[10px] font-mono-tech text-[#14211D]/70">
                                {pkg.duration} · {pkg.days.length - 1} Nights Stay
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-[#0D7A6F] text-[#FBF9F4] font-mono-tech text-[11px] font-bold shrink-0">
                              {pkg.price_current}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          openQuickEnquiry({
                            type: 'destination',
                            title: activeDest.name,
                            subtitle: `${activeDest.state_region} · ${activeDest.altitude || 'Himalayan Hub'}`,
                            priceLabel: activeDest.starting_price_inr
                              ? `From ${formatINR(activeDest.starting_price_inr)}`
                              : 'Custom Quote',
                            defaultDestination: activeDest.name
                          })
                        }
                        className="btn-himalayan-coral min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" /> Enquire This Hub
                      </button>
                      <Link
                        to={`/destinations/${activeDest.slug}`}
                        className="btn-himalayan-teal min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider"
                      >
                        <span>Full Hub Guide</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* STATE B: Halden-Stories Sliding Colour Story Cards Deck */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold">
                    HALDEN FIELD-NOTES STORY DECK ({visibleDestinations.length} HUBS)
                  </span>
                  <button
                    type="button"
                    onClick={() => setStoryTrackOpen(false)}
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#14211D] text-[#FBF9F4] font-mono-tech text-xs uppercase cursor-pointer"
                  >
                    ‹ Back to Telemetry Card
                  </button>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
                  {visibleDestinations.map((dest, idx) => {
                    const theme = VIBRANT_STORY_THEMES[idx % VIBRANT_STORY_THEMES.length];
                    return (
                      <div
                        key={dest.slug}
                        style={{ backgroundColor: theme.bg, color: theme.text }}
                        className="w-[295px] sm:w-[320px] shrink-0 rounded-2xl p-5 flex flex-col justify-between snap-start shadow-xl"
                      >
                        <div>
                          <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] opacity-90">
                            <span>
                              0{idx + 1} · {dest.state_region}
                            </span>
                            <span>{dest.altitude || 'Himalayan Hub'}</span>
                          </div>

                          <div className="mt-3 aspect-3/2 w-full rounded-xl overflow-hidden bg-black/20">
                            <img
                              src={dest.image}
                              alt={dest.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                          </div>

                          <h3 className="font-serif-display text-2xl leading-[1.05] mt-4">
                            {dest.name}
                          </h3>
                          <p className="text-xs leading-relaxed opacity-90 mt-2 line-clamp-3">
                            {dest.overview}
                          </p>
                        </div>

                        <div className="mt-5 pt-3.5 border-t border-current/20 flex items-center justify-between">
                          <span className="font-mono-tech text-xs font-bold">
                            {dest.starting_price_inr
                              ? `From ${formatINR(dest.starting_price_inr)}`
                              : `${dest.package_count} Tours`}
                          </span>
                          <Link
                            to={`/destinations/${dest.slug}`}
                            className="min-h-[44px] px-3.5 py-2 rounded-full bg-white/20 hover:bg-white/30 text-xs font-mono-tech uppercase tracking-wider flex items-center gap-1 transition-colors"
                          >
                            <span>Read Guide</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
