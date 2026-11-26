import React from 'react';
import { Calendar, MapPin, Sparkles, Bed, ChevronDown, ChevronUp, Compass } from 'lucide-react';

interface ItineraryHeaderBadgeProps {
  title: string;
  durationLabel: string;
  routeSummary: string;
  nightsDistribution?: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  activeMode?: 'narrative' | 'studio';
  onToggleMode?: () => void;
  isLatestRevision?: boolean;
  hasNewerRevision?: boolean;
}

function resolveCorridorCover(routeSummary: string, title: string): string {
  const hay = `${routeSummary} ${title}`.toLowerCase();
  if (hay.includes('bhutan') || hay.includes('paro') || hay.includes('thimphu') || hay.includes('punakha')) {
    return '/images/himalayas/bhutan.jpg';
  }
  if (hay.includes('zuluk') || hay.includes('silk route')) {
    return '/images/himalayas/zuluk.jpg';
  }
  if (hay.includes('lachen') || hay.includes('lachung') || hay.includes('gurudongmar') || hay.includes('north sikkim')) {
    return '/images/himalayas/sikkim.jpg';
  }
  if (hay.includes('dooars') || hay.includes('gorumara') || hay.includes('jaldapara')) {
    return '/images/himalayas/dooars.jpg';
  }
  return '/images/himalayas/darjeeling_kanchenjunga_view.jpg';
}

export const ItineraryHeaderBadge: React.FC<ItineraryHeaderBadgeProps> = ({
  title,
  durationLabel,
  routeSummary,
  nightsDistribution,
  isExpanded,
  onToggleExpand,
  activeMode = 'narrative',
  onToggleMode,
  isLatestRevision,
  hasNewerRevision
}) => {
  const coverImage = resolveCorridorCover(routeSummary, title);

  return (
    <div className="relative bg-[#070A09] text-[#F8F7F4] p-5 sm:p-6 overflow-hidden border-b border-white/10">
      {/* Photographic Expedition Cover Backdrop */}
      <img
        src={coverImage}
        alt={`${title} expedition corridor`}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-40 atelier-ken-burns pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#070A09] via-[#070A09]/70 to-[#070A09]/45 pointer-events-none"
      />

      {/* Top Metadata & Mode Switcher */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full ml-mono text-[10px] uppercase tracking-[0.16em] bg-[#C89B54] text-[#070A09] font-bold">
            <Sparkles className="w-3 h-3" />
            Private Dossier
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full ml-mono text-[10.5px] bg-[#070A09]/70 backdrop-blur-md text-[#F8F7F4] border border-white/15">
            <Calendar className="w-3 h-3 text-[#E2B974]" />
            {durationLabel}
          </span>
          {isLatestRevision && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ml-mono text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active
            </span>
          )}
          {hasNewerRevision && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ml-mono text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30">
              Earlier Version
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleMode && (
            <button
              type="button"
              onClick={onToggleMode}
              className={`ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[44px] rounded-full ml-mono text-[11px] uppercase tracking-[0.12em] transition cursor-pointer border ${
                activeMode === 'studio'
                  ? 'bg-[#F8F7F4] text-[#070A09] font-bold border-[#F8F7F4]'
                  : 'bg-[#070A09]/70 backdrop-blur-md hover:bg-[#C89B54] text-[#E2B974] hover:text-[#070A09] border-[#C89B54]/50 font-semibold'
              }`}
              aria-label={activeMode === 'studio' ? 'Switch to narrative timeline' : 'Open interactive Journey Studio'}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{activeMode === 'studio' ? 'Narrative' : 'Journey Studio'}</span>
            </button>
          )}

          {activeMode === 'narrative' && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="ml-touch-press inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[44px] rounded-full ml-mono text-[11px] uppercase tracking-[0.12em] text-[#F8F7F4] bg-[#070A09]/65 backdrop-blur-md hover:bg-white/15 transition cursor-pointer border border-white/18"
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Switch to compact overview' : 'Switch to cinematic storyboard'}
            >
              <span>{isExpanded ? 'Compact' : 'Storyboard'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#E2B974]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#E2B974]" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Sculptural Expedition Title */}
      <div className="relative z-10 mb-4">
        <h3 className="ml-serif text-2xl sm:text-3xl text-[#F8F7F4] leading-[1.06] font-normal">
          {title}
        </h3>
      </div>

      {/* Corridor & Overnight Sanctuaries Bar */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3.5 border-t border-white/14 text-xs">
        <div className="flex items-start gap-2">
          <MapPin className="w-3.5 h-3.5 text-[#E2B974] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#E2B974] block">Corridor</span>
            <span className="text-[#F8F7F4]/90 leading-snug block">{routeSummary}</span>
          </div>
        </div>

        {nightsDistribution && (
          <div className="flex items-start gap-2">
            <Bed className="w-3.5 h-3.5 text-[#C89B54] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#C89B54] block">Overnight Sanctuaries</span>
              <span className="text-[#F8F7F4]/90 leading-snug block">{nightsDistribution}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
