export interface ThemeConfig {
  bgPrimary: string;
  bgDark: string;
  accentGold: string;
  accentVermilion: string;
  textPrimary: string;
  textMuted: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  baseFontSizePx: number;
  sectionSpacingScale: number;
  borderRadiusScale: number;
}

export interface EffectsConfig {
  animationsEnabled: boolean;
  animationSpeed: number;
  parallaxIntensity: number;
  revealEnabled: boolean;
  ambientCursorEnabled: boolean;
  elevationRibbonEnabled: boolean;
  tactileAudioDefault: boolean;
}

export interface NavExtraLink {
  id: string;
  label: string;
  path: string;
}

export interface NavigationConfig {
  ctaLabel: string;
  ctaPath: string;
  footerTagline: string;
  extraLinks: NavExtraLink[];
}

export interface SectionStyle {
  backgroundColor?: string;
  textColor?: string;
  paddingY?: string;
  hidden?: boolean;
}

export type CustomSectionTemplate = 'editorial-banner' | 'split-media' | 'cards-grid' | 'cta-band';

export interface CustomSection {
  id: string;
  template: CustomSectionTemplate;
  eyebrow: string;
  heading: string;
  body: string;
  image?: string;
  ctaLabel?: string;
  ctaPath?: string;
  backgroundColor?: string;
  textColor?: string;
  alignment?: 'left' | 'center' | 'right';
  cards?: Array<{ title: string; subtitle: string; badge?: string }>;
  insertAfter?: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  description: string;
  sections: CustomSection[];
}

export interface DomElementOverride {
  text?: string;
  href?: string;
  src?: string;
  poster?: string;
  alt?: string;
  style?: {
    color?: string;
    backgroundColor?: string;
    fontSize?: string;
    fontWeight?: string;
    textAlign?: string;
    padding?: string;
    borderRadius?: string;
    display?: string;
  };
}

export interface CmsConfig {
  version: number;
  theme: ThemeConfig;
  effects: EffectsConfig;
  navigation: NavigationConfig;
  homeSections: {
    order: string[];
    hidden: string[];
    styles: Record<string, SectionStyle>;
    customSections: CustomSection[];
  };
  customPages: CustomPage[];
  domOverrides: Record<string, Record<string, DomElementOverride>>;
}

export interface StagedUpload {
  repoPath: string; // e.g. public/uploads/hero-123.jpg
  publicUrl: string; // e.g. /uploads/hero-123.jpg
  base64Content: string;
  previewDataUrl: string;
}

export interface DataOverrides {
  packages?: any[];
  destinations?: any[];
  hotels?: any[];
  taxis?: any[];
  contact?: Record<string, any>;
}
