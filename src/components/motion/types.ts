import React from 'react';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MOTION ENGINE TYPE DEFINITIONS
 * Production-ready, theme-agnostic interfaces for MyTravelExpert
 * ─────────────────────────────────────────────────────────────────────────────
 */

export interface SpringOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  cssBezier?: string;
}

export const DEFAULT_SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const DEFAULT_SNAP_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

// ─── Destination Transition Engine ───────────────────────────────────────────

export interface DestinationItem {
  id: string;
  name: string;
  subtitle: string;
  elevation?: string;
  coordinates?: string;
  badge?: string;
  imageSrc?: string; // High-resolution photograph (e.g. /images/himalayas/darjeeling.jpg)
  imageAlt?: string;
  svgScene?: React.ReactNode; // Optional procedural fallback or demonstration SVG
  accentColor?: string; // CSS hex/rgb color for highlights
  metadata?: Record<string, string>;
}

export interface DestinationTransitionEngineProps {
  destinations: DestinationItem[];
  initialIndex?: number;
  onDestinationChange?: (index: number, destination: DestinationItem) => void;
  className?: string;
  aspectRatio?: string; // Default: '16/9' or 'aspect-[16/9]'
  showControls?: boolean;
  enableDirectSceneClick?: boolean;
  theme?: 'dark' | 'light' | 'cinematic';
}

// ─── Premium Navigation Motion Engine ────────────────────────────────────────

export interface NavSubmenuItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  href?: string;
  onClick?: () => void;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  submenu?: NavSubmenuItem[];
  badge?: string;
}

export interface TactileNavThemeClasses {
  container?: string;
  dock?: string;
  indicator?: string;
  item?: string;
  itemActive?: string;
  submenu?: string;
  submenuItem?: string;
  ctaButton?: string;
}

export interface TactileNavEngineProps {
  items: NavItemConfig[];
  activeId?: string;
  onItemSelect?: (item: NavItemConfig) => void;
  logo?: React.ReactNode;
  ctaLabel?: string;
  onCtaClick?: () => void;
  themeClasses?: TactileNavThemeClasses;
  mobileBreakpointPx?: number; // Default: 640px
  className?: string;
}

// ─── Atmospheric Scroll Engine ───────────────────────────────────────────────

export interface ScrollChapter {
  id: string;
  label: string;
  title: string;
  subtitle?: string;
  telemetryValue?: number | string;
  telemetryUnit?: string;
  skyColors?: string[]; // 4 to 6 gradient hex colors from zenith to horizon
  starsOpacity?: number; // 0.0 to 1.0
  alpenglowOpacity?: number; // 0.0 to 1.0
  layerDepths?: Record<string, number>; // Parallax multipliers per named layer
  customBackground?: React.ReactNode;
}

export interface AtmosphericScrollEngineProps {
  chapters: ScrollChapter[];
  containerHeightVh?: number; // Default: 400vh (configurable duration)
  showTelemetry?: boolean;
  showChapterNav?: boolean;
  onChapterChange?: (chapterIndex: number, chapter: ScrollChapter) => void;
  className?: string;
}
