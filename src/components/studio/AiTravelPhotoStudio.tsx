import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Download,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  Bookmark,
  Trash2,
  Eye,
  Columns,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  ArrowUpRight
} from 'lucide-react';
import { DESTINATIONS } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import {
  STUDIO_STYLES,
  STUDIO_COMPOSITIONS,
  STUDIO_ASPECT_RATIOS,
  AspectRatioOption,
  CompositionOption,
  GeneratedConceptResult,
  OptimizedImageBundle,
  SavedAiConceptItem,
  requestAiTravelConcept,
  optimizeAndWatermarkConceptImage,
  getSavedAiConcepts,
  saveAiConceptToGallery,
  removeAiConceptFromGallery
} from '../../services/aiPhotoStudio';

const SCENE_SUGGESTION_CHIPS = [
  'Golden alpenglow over snow peaks with prayer flags in the foreground',
  'Misty morning tea garden slopes with heritage mountain train on stone viaduct',
  'High-altitude glacial lake reflecting stars and crisp mountain ridges',
  'Monastery silhouette perched above deep pine valley and river confluence'
];

export const AiTravelPhotoStudio: React.FC = () => {
  const [selectedDestSlug, setSelectedDestSlug] = useState<string>(DESTINATIONS[0].slug);
  const [selectedStyleId, setSelectedStyleId] = useState<string>(STUDIO_STYLES[0].id);
  const [selectedComposition, setSelectedComposition] = useState<CompositionOption>('wide-panorama');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatioOption>('16:9');
  const [customPrompt, setCustomPrompt] = useState<string>(SCENE_SUGGESTION_CHIPS[0]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStage, setLoadingStage] = useState<string>('Initializing topographic layers…');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<GeneratedConceptResult | null>(null);
  const [optimizedBundle, setOptimizedBundle] = useState<OptimizedImageBundle | null>(null);
  const [comparisonMode, setComparisonMode] = useState<'concept-only' | 'side-by-side'>('concept-only');
  const [savedConcepts, setSavedConcepts] = useState<SavedAiConceptItem[]>([]);
  const [justSavedToast, setJustSavedToast] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const selectedDestination =
    DESTINATIONS.find((d) => d.slug === selectedDestSlug) || DESTINATIONS[0];
  const selectedStyle =
    STUDIO_STYLES.find((s) => s.id === selectedStyleId) || STUDIO_STYLES[0];
  const selectedRatioMeta =
    STUDIO_ASPECT_RATIOS.find((r) => r.id === selectedAspectRatio) || STUDIO_ASPECT_RATIOS[0];

  useEffect(() => {
    setSavedConcepts(getSavedAiConcepts());
    const onSync = () => setSavedConcepts(getSavedAiConcepts());
    window.addEventListener('mte-ai-concepts-updated', onSync);
    return () => window.removeEventListener('mte-ai-concepts-updated', onSync);
  }, []);

  const handleGenerate = async (overrideSeed?: number, overridePrompt?: string) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStage(`Mapping ${selectedDestination.city} elevation & landmarks…`);

    const stageTimer = window.setTimeout(() => {
      setLoadingStage(`Applying ${selectedStyle.label} atmospheric palette & watermark…`);
    }, 180);

    try {
      const promptToUse = overridePrompt !== undefined ? overridePrompt : customPrompt;
      const result = await requestAiTravelConcept({
        destinationSlug: selectedDestSlug,
        styleId: selectedStyleId,
        aspectRatio: selectedAspectRatio,
        composition: selectedComposition,
        customPrompt: promptToUse,
        seed: overrideSeed,
        signal: controller.signal
      });

      const optimized = await optimizeAndWatermarkConceptImage(result, 0.86);
      setGeneratedResult(result);
      setOptimizedBundle(optimized);
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return;
      }
      setErrorMessage(
        err?.message || 'Unable to generate AI travel concept artwork. Please verify your parameters and try again.'
      );
    } finally {
      window.clearTimeout(stageTimer);
      setIsLoading(false);
    }
  };

  // Generate an initial concept on first mount so the studio has an immediate preview ready
  useEffect(() => {
    handleGenerate(430701);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleSaveToConceptGallery = () => {
    if (!generatedResult || !optimizedBundle) return;
    const item: SavedAiConceptItem = {
      id: generatedResult.id,
      createdAt: new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit'
      }),
      destinationSlug: generatedResult.destination.slug,
      destinationName: generatedResult.destination.name,
      region: generatedResult.destination.region,
      altitude: generatedResult.destination.altitude,
      styleId: generatedResult.style.id,
      styleLabel: generatedResult.style.label,
      composition: generatedResult.composition,
      aspectRatio: generatedResult.aspectRatio,
      synthesizedPrompt: generatedResult.synthesizedPrompt,
      previewDataUrl: optimizedBundle.webpDataUrl,
      authenticReferencePhoto: generatedResult.destination.authenticReferencePhoto,
      webpSizeBytes: optimizedBundle.webpSizeBytes,
      seed: generatedResult.seed
    };
    const updated = saveAiConceptToGallery(item);
    setSavedConcepts(updated);
    setJustSavedToast(true);
    window.setTimeout(() => setJustSavedToast(false), 2400);
  };

  const handleDownloadImage = (format: 'webp' | 'svg') => {
    if (!generatedResult) return;
    const slugClean = generatedResult.destination.slug.slice(0, 28);
    const filename = `mte-ai-concept-${slugClean}-${generatedResult.style.id}-${generatedResult.seed}.${format}`;
    const dataUrl =
      format === 'webp' && optimizedBundle ? optimizedBundle.webpDataUrl : generatedResult.svgDataUrl;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatKB = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const refImgMeta = getImageMeta(
    generatedResult?.destination.authenticReferencePhoto || selectedDestination.image
  );

  return (
    <section
      id="ai-photo-studio"
      aria-labelledby="ai-photo-studio-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-20"
    >
      {/* Authenticity & Separation Disclosure Header */}
      <div className="rounded-[32px] bg-[#0B2621] text-[#FFFDF7] p-6 sm:p-10 border-2 border-[#00A99D]/35 shadow-xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#FFFDF7]/15">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#D96B27] text-white font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                AI TRAVEL CONCEPT ART STUDIO · ILLUSTRATIVE ONLY
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#00C4B4] font-mono text-[10px] uppercase tracking-wider">
                Strictly Separated From Verified Photographs
              </span>
            </div>
            <h2
              id="ai-photo-studio-heading"
              className="font-serif text-3xl sm:text-5xl text-[#FFFDF7] leading-tight"
            >
              Visualize Himalayan Moods, Seasons &amp; Art Styles
            </h2>
            <p className="text-sm sm:text-base text-[#FFFDF7]/85 leading-relaxed">
              Generate destination-specific travel concept illustrations across all 15 Eastern Himalayan, Bhutan &amp; Northeast hubs.
              Every generated visual carries a permanent <strong>AI-Generated Concept Art</strong> disclosure badge and is
              quarantined from our authentic partner hotel, vehicle, and destination photograph galleries.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#0F2922] border border-[#00A99D]/40 max-w-sm space-y-1.5 shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-wider text-[#F5B82E] font-bold">
              <ShieldCheck className="w-4 h-4 text-[#00C4B4] shrink-0" />
              <span>Zero-Fabrication Guarantee</span>
            </div>
            <p className="text-xs sm:text-sm text-[#FFFDF7]/80 leading-relaxed">
              We never present AI art as real hotel rooms, guest photos, or attraction documentation. Compare any concept
              side-by-side with our verified reference photography below.
            </p>
          </div>
        </div>

        {/* Main Studio Grid: Left 5 Cols Controls, Right 7 Cols Preview & Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Columns: Destination, Style, Composition, Aspect Ratio & Prompt Controls */}
          <div className="lg:col-span-5 bg-[#0F2922] rounded-3xl p-5 sm:p-6 border border-white/12 space-y-5">
            {/* 1. Destination Selector */}
            <div>
              <label
                htmlFor="studio-destination-select"
                className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-[#00C4B4] mb-2 font-bold"
              >
                1. Destination Hub (15 Verified Locations)
              </label>
              <select
                id="studio-destination-select"
                value={selectedDestSlug}
                onChange={(e) => setSelectedDestSlug(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#0B221C] border border-white/20 text-sm sm:text-base text-[#FFFDF7] font-medium focus:outline-none focus:border-[#D96B27]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.state_region} · {d.altitude || 'Himalayan Belt'})
                  </option>
                ))}
              </select>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#FFFDF7]/70">
                <span>Coords: {selectedDestination.coordinates.label}</span>
                <span>Best Season: {selectedDestination.best_time || 'Mar–Jun, Oct–Dec'}</span>
              </div>
            </div>

            {/* 2. Visual Style Selector */}
            <div>
              <span className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-[#00C4B4] mb-2 font-bold">
                2. Visual Aesthetic &amp; Palette ({STUDIO_STYLES.length} Styles)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STUDIO_STYLES.map((st) => {
                  const active = st.id === selectedStyleId;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStyleId(st.id)}
                      aria-pressed={active}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2.5 min-h-[48px] ${
                        active
                          ? 'bg-[#D96B27]/20 border-[#D96B27] text-white shadow-sm'
                          : 'bg-[#0B221C]/70 border-white/10 text-white/75 hover:border-white/25'
                      }`}
                    >
                      <span className="flex items-center -space-x-1 shrink-0">
                        {st.swatch.map((hex, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs sm:text-sm font-semibold truncate">{st.label}</span>
                        <span className="block text-xs text-white/65 truncate">{st.tagline}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Composition Framing */}
            <div>
              <span className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-[#00C4B4] mb-2 font-bold">
                3. Camera Framing &amp; Composition
              </span>
              <div className="grid grid-cols-2 gap-2">
                {STUDIO_COMPOSITIONS.map((comp) => {
                  const active = comp.id === selectedComposition;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setSelectedComposition(comp.id)}
                      aria-pressed={active}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer min-h-[48px] ${
                        active
                          ? 'bg-[#00A99D]/25 border-[#00C4B4] text-white'
                          : 'bg-[#0B221C]/70 border-white/10 text-white/75 hover:border-white/25'
                      }`}
                    >
                      <span className="block text-xs sm:text-sm font-semibold">{comp.label}</span>
                      <span className="block text-xs text-white/65 line-clamp-1">{comp.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Aspect Ratio Selector */}
            <div>
              <span className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-[#00C4B4] mb-2 font-bold">
                4. Aspect Ratio &amp; Output Dimensions
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STUDIO_ASPECT_RATIOS.map((ratio) => {
                  const active = ratio.id === selectedAspectRatio;
                  return (
                    <button
                      key={ratio.id}
                      type="button"
                      onClick={() => setSelectedAspectRatio(ratio.id)}
                      aria-pressed={active}
                      className={`px-2.5 py-2 rounded-xl border text-center transition cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-white text-[#0F2922] border-white font-bold'
                          : 'bg-[#0B221C]/70 border-white/10 text-white/75 hover:border-white/25'
                      }`}
                    >
                      <span className="block font-mono text-xs sm:text-sm">{ratio.id}</span>
                      <span className="block font-mono text-[10px] sm:text-xs opacity-70">{ratio.dimensionsLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Custom Scene Atmosphere Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="studio-custom-prompt"
                  className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#00C4B4] font-bold"
                >
                  5. Scene Atmosphere Note (Optional)
                </label>
                <span className="font-mono text-xs text-white/60">{customPrompt.length}/360</span>
              </div>
              <textarea
                id="studio-custom-prompt"
                rows={2}
                maxLength={360}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Describe lighting, weather, or regional motifs (e.g., rhododendron blooms, prayer flags, golden sunrise)..."
                className="w-full p-3 rounded-xl bg-[#0B221C] border border-white/20 text-sm sm:text-base text-white focus:outline-none focus:border-[#D96B27]"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SCENE_SUGGESTION_CHIPS.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCustomPrompt(chip)}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white/80 cursor-pointer transition text-left flex items-center"
                  >
                    + {chip.slice(0, 42)}…
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Generate Button */}
            <div className="pt-2 flex items-center gap-2.5">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleGenerate()}
                className="flex-1 min-h-[48px] py-3 px-5 rounded-full bg-[#D96B27] hover:bg-[#e57a35] disabled:opacity-60 text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? 'Synthesizing Concept…' : 'Generate AI Travel Concept'}</span>
              </button>
            </div>
          </div>

          {/* Right 7 Columns: Live Preview Stage, Loading/Error States, Side-by-Side Comparison & Export */}
          <div className="lg:col-span-7 space-y-5">
            {/* View Mode Toggle Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F2922] p-3.5 rounded-2xl border border-white/12">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComparisonMode('concept-only')}
                  aria-pressed={comparisonMode === 'concept-only'}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-xl font-mono text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition ${
                    comparisonMode === 'concept-only'
                      ? 'bg-[#D96B27] text-white font-bold'
                      : 'bg-white/8 text-white/75 hover:bg-white/15'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>AI Concept Art</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComparisonMode('side-by-side')}
                  aria-pressed={comparisonMode === 'side-by-side'}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-xl font-mono text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition ${
                    comparisonMode === 'side-by-side'
                      ? 'bg-[#00A99D] text-white font-bold'
                      : 'bg-white/8 text-white/75 hover:bg-white/15'
                  }`}
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span>Compare vs. Verified Real Photo</span>
                </button>
              </div>

              {generatedResult && optimizedBundle && (
                <div className="flex items-center gap-2 font-mono text-xs text-[#00C4B4] font-medium">
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    WebP: {formatKB(optimizedBundle.webpSizeBytes)} · {generatedResult.dimensions.width}×
                    {generatedResult.dimensions.height}
                  </span>
                </div>
              )}
            </div>

            {/* Error State Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="p-5 rounded-2xl bg-[#3B1812] border-2 border-[#FF704F] text-[#FFFDF7] space-y-3"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#FF704F] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#FF704F] font-bold block">
                      Generation Stopped · Guardrail or Validation Notice
                    </span>
                    <p className="text-xs sm:text-sm text-[#FFFDF7]/90 leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomPrompt(SCENE_SUGGESTION_CHIPS[0]);
                      handleGenerate(undefined, SCENE_SUGGESTION_CHIPS[0]);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FF704F] text-white font-mono text-xs uppercase tracking-wider font-bold cursor-pointer"
                  >
                    Reset Prompt &amp; Generate Safe Concept
                  </button>
                  <Link
                    to="/hotels"
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <span>Browse Verified Partner Hotel Photos</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Preview Stage */}
            <div className="relative rounded-3xl overflow-hidden bg-[#071714] border-2 border-[#00A99D]/30 min-h-[380px] flex flex-col justify-between">
              {/* Loading Overlay */}
              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute inset-0 z-30 bg-[#0B2621]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#D96B27]/20 border border-[#D96B27] flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-[#D96B27] animate-pulse" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#F5B82E] font-bold">
                      AI Travel Concept Engine Active
                    </p>
                    <p className="font-serif text-2xl text-white">{loadingStage}</p>
                    <p className="text-xs text-white/65">
                      Synthesizing {selectedDestination.name} in {selectedStyle.label} ({selectedRatioMeta.dimensionsLabel})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      abortControllerRef.current?.abort();
                      setIsLoading(false);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono uppercase tracking-wider text-white cursor-pointer"
                  >
                    Cancel Request
                  </button>
                </div>
              )}

              {/* Image Viewport */}
              {generatedResult && (
                <div
                  className={
                    comparisonMode === 'side-by-side'
                      ? 'grid grid-cols-1 md:grid-cols-2 gap-4 p-4'
                      : 'p-4 flex items-center justify-center'
                  }
                >
                  {/* Column 1: AI-Generated Concept Artwork */}
                  <div className="relative rounded-2xl overflow-hidden border border-[#D96B27]/50 bg-[#0B221C] w-full">
                    <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
                      <span className="px-3 py-1 rounded-full bg-[#0F2922]/95 border border-[#D96B27] text-[#F5B82E] font-mono text-xs font-bold uppercase tracking-wider shadow">
                        AI-GENERATED CONCEPT ART · ILLUSTRATIVE ONLY
                      </span>
                    </div>
                    <img
                      src={optimizedBundle?.webpDataUrl || generatedResult.svgDataUrl}
                      alt={`AI-generated concept illustration of ${generatedResult.destination.name} in ${generatedResult.style.label} style — illustrative only, not an authentic photograph`}
                      width={generatedResult.dimensions.width}
                      height={generatedResult.dimensions.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto max-h-[520px] object-contain mx-auto block"
                    />
                  </div>

                  {/* Column 2: Verified Authentic Reference Photo (when in side-by-side mode) */}
                  {comparisonMode === 'side-by-side' && (
                    <div className="relative rounded-2xl overflow-hidden border border-[#00C4B4]/60 bg-[#0B221C] w-full flex flex-col justify-between">
                      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
                        <span className="px-3 py-1 rounded-full bg-[#087F5B] border border-[#00C4B4] text-white font-mono text-xs font-bold uppercase tracking-wider shadow flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          VERIFIED REAL PHOTOGRAPH · {generatedResult.destination.shortName.toUpperCase()}
                        </span>
                      </div>
                      <img
                        src={generatedResult.destination.authenticReferencePhoto}
                        alt={refImgMeta.imageAlt}
                        width={refImgMeta.imageWidth}
                        height={refImgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full max-h-[440px] object-cover block"
                      />
                      <div className="p-3.5 bg-[#0F2922] border-t border-white/10 flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <div>
                          <span className="font-mono text-xs text-[#00C4B4] uppercase block font-semibold">
                            Published Destination Reference
                          </span>
                          <span className="text-white/85 text-xs sm:text-sm">{refImgMeta.imageAlt}</span>
                        </div>
                        <Link
                          to={`/destinations/${generatedResult.destination.slug}`}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase font-medium shrink-0 inline-flex items-center"
                        >
                          Field Guide →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Telemetry & Action Bar */}
              {generatedResult && (
                <div className="p-4 sm:p-5 bg-[#0F2922] border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#F5B82E] font-medium">
                      <span>ID: {generatedResult.id}</span>
                      <span>·</span>
                      <span>{generatedResult.destination.region}</span>
                      <span>·</span>
                      <span>{generatedResult.destination.altitude}</span>
                      <span>·</span>
                      <span>Style: {generatedResult.style.label}</span>
                    </div>
                    <p className="text-xs text-white/75 line-clamp-1">{generatedResult.disclaimer}</p>
                  </div>

                  {/* Save & Download Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleSaveToConceptGallery}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#F5B82E]" />
                      <span>{justSavedToast ? 'Saved to Concept Board!' : 'Save Concept'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadImage('webp')}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#00A99D] hover:bg-[#00C4B4] text-[#0B2621] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        Download WebP ({optimizedBundle ? formatKB(optimizedBundle.webpSizeBytes) : 'Optimized'})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadImage('svg')}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated AI Concept Board (Strictly Isolated from Verified Place-Saver Shortlist) */}
            <div className="rounded-2xl bg-[#0F2922] p-5 border border-white/12 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#D96B27]" />
                  <h3 className="font-mono text-xs uppercase tracking-wider text-white font-bold">
                    Saved AI Concept Moodboard ({savedConcepts.length}/15)
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-[#00C4B4] uppercase">
                  Isolated Storage (`mte_ai_concepts_v1`) · Never Mixed With Real Photos
                </span>
              </div>

              {savedConcepts.length === 0 ? (
                <p className="text-xs text-white/60 py-2">
                  No AI travel concepts saved yet. Click &ldquo;Save Concept&rdquo; above to pin mood illustrations here for
                  personal trip inspiration.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                  {savedConcepts.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-[#0B221C] border border-white/12 overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative h-28 bg-black/40">
                        <img
                          src={item.previewDataUrl}
                          alt={`Saved AI concept for ${item.destinationName}`}
                          width={320}
                          height={180}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0F2922]/90 border border-[#D96B27]/60 font-mono text-[9px] text-[#F5B82E] uppercase font-bold">
                          AI Concept · {item.aspectRatio}
                        </span>
                      </div>
                      <div className="p-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.destinationName}</p>
                          <span className="font-mono text-[10px] text-white/60 block truncate">
                            {item.styleLabel} · {formatKB(item.webpSizeBytes)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDestSlug(item.destinationSlug);
                              setSelectedStyleId(item.styleId);
                              setSelectedComposition(item.composition);
                              setSelectedAspectRatio(item.aspectRatio);
                              handleGenerate(item.seed);
                            }}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white cursor-pointer"
                            title="Reload this concept"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => setSavedConcepts(removeAiConceptFromGallery(item.id))}
                            className="p-1.5 rounded text-white/50 hover:text-[#FF704F] cursor-pointer"
                            aria-label={`Remove saved concept ${item.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
