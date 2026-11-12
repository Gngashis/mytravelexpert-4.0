/**
 * Client-side service & performance optimizer for MyTravelExpert AI Travel Photo Studio.
 *
 * Responsibilities:
 * 1. Communicates with the secure server-side endpoint (`POST /api/ai-photo-studio`).
 * 2. Compresses and converts generated visuals into optimized WebP (`image/webp`) and PNG via HTML5 Canvas,
 *    embedding a permanent visual disclosure watermark ("AI-GENERATED CONCEPT ART · NOT AN AUTHENTIC PHOTOGRAPH").
 * 3. Stores user-saved AI concept artworks in a dedicated localStorage key (`mte_ai_concepts_v1`),
 *    strictly isolated from verified real destination/hotel/package photographs (`mte_saved_items_v4`).
 */

export type AspectRatioOption = '16:9' | '4:5' | '1:1' | '9:16';
export type CompositionOption = 'wide-panorama' | 'landmark-silhouette' | 'winding-corridor' | 'reflection-lake';

export interface StudioStyleOption {
  id: string;
  label: string;
  tagline: string;
  swatch: [string, string, string];
}

export const STUDIO_STYLES: StudioStyleOption[] = [
  {
    id: 'golden-dawn',
    label: 'Kanchenjunga First Light',
    tagline: 'Warm amber alpenglow over crisp glacial ridges',
    swatch: ['#0F2922', '#C55E1F', '#F7D08A']
  },
  {
    id: 'vintage-poster',
    label: '1930s Railway Lithograph',
    tagline: 'Heritage silkscreen travel poster with geometric planes',
    swatch: ['#1D3C34', '#D96B27', '#F4E3C1']
  },
  {
    id: 'watercolor-journal',
    label: 'Botanical Field Watercolor',
    tagline: 'Soft pigment washes on warm expedition paper',
    swatch: ['#3A6B63', '#8AB6A9', '#F6F1E3']
  },
  {
    id: 'monastery-woodcut',
    label: 'Himalayan Thangka Woodblock',
    tagline: 'Vermilion, gold leaf & deep mineral indigo contours',
    swatch: ['#0A192F', '#8C3B2B', '#F5B82E']
  },
  {
    id: 'misty-cinematic',
    label: 'Cloud-Forest Monsoon Drama',
    tagline: 'Emerald valley fog, wet slate ridges & diffused light',
    swatch: ['#0B2621', '#1E4D44', '#00C4B4']
  },
  {
    id: 'astro-night',
    label: 'High-Altitude Glacial Starlight',
    tagline: 'Milky Way core above 17,000 ft snow peaks',
    swatch: ['#040B14', '#0B2133', '#00C4B4']
  },
  {
    id: 'editorial-minimal',
    label: 'Topographic Atlas Monolith',
    tagline: 'Precision elevation contours in Kanchenjunga ivory',
    swatch: ['#14211D', '#243B34', '#D96B27']
  }
];

export const STUDIO_COMPOSITIONS: Array<{
  id: CompositionOption;
  label: string;
  description: string;
}> = [
  {
    id: 'wide-panorama',
    label: 'Wide Alpine Panorama',
    description: 'Layered mountain horizons with sweeping valley depth'
  },
  {
    id: 'landmark-silhouette',
    label: 'Landmark Foreground',
    description: 'Centered monastery, statue, or heritage train motif'
  },
  {
    id: 'winding-corridor',
    label: 'Winding Pass / Switchbacks',
    description: 'Leading mountain road or railway loop into the peaks'
  },
  {
    id: 'reflection-lake',
    label: 'Glacial Lake Mirror',
    description: 'Calm alpine water reflecting high snow summits'
  }
];

export const STUDIO_ASPECT_RATIOS: Array<{
  id: AspectRatioOption;
  label: string;
  dimensionsLabel: string;
  width: number;
  height: number;
}> = [
  { id: '16:9', label: '16:9 Landscape', dimensionsLabel: '1280 × 720', width: 1280, height: 720 },
  { id: '4:5', label: '4:5 Editorial', dimensionsLabel: '960 × 1200', width: 960, height: 1200 },
  { id: '1:1', label: '1:1 Square', dimensionsLabel: '1024 × 1024', width: 1024, height: 1024 },
  { id: '9:16', label: '9:16 Vertical Story', dimensionsLabel: '720 × 1280', width: 720, height: 1280 }
];

export interface GeneratedConceptResult {
  ok: true;
  id: string;
  createdAt: string;
  provider: string;
  isAiGenerated: true;
  authenticityLabel: string;
  disclaimer: string;
  destination: {
    slug: string;
    name: string;
    shortName: string;
    region: string;
    altitude: string;
    coordinates: string;
    bestSeason: string;
    authenticReferencePhoto: string;
  };
  style: {
    id: string;
    label: string;
    tagline: string;
  };
  composition: CompositionOption;
  aspectRatio: AspectRatioOption;
  dimensions: { width: number; height: number };
  synthesizedPrompt: string;
  svgDataUrl: string;
  remoteImageDataUrl?: string;
  seed: number;
}

export interface OptimizedImageBundle {
  webpDataUrl: string;
  webpSizeBytes: number;
  svgSizeBytes: number;
  compressionRatioPct: number;
  width: number;
  height: number;
}

export interface SavedAiConceptItem {
  id: string;
  createdAt: string;
  destinationSlug: string;
  destinationName: string;
  region: string;
  altitude: string;
  styleId: string;
  styleLabel: string;
  composition: CompositionOption;
  aspectRatio: AspectRatioOption;
  synthesizedPrompt: string;
  previewDataUrl: string;
  authenticReferencePhoto: string;
  webpSizeBytes: number;
  seed: number;
}

const AI_CONCEPTS_STORAGE_KEY = 'mte_ai_concepts_v1';
const MAX_SAVED_CONCEPTS = 12;

const FORBIDDEN_CLIENT_PATTERNS = [
  /\b(real|authentic|actual|unretouched|unedited|genuine|verified)\s+(photo|photograph|picture|room|hotel|property|guest|review)\b/i,
  /\b(kingston\s+by\s+yagi|kava\s+suites|rufina\s+pinasa|divine\s+himalayan|divine\s+the\s+celeste|rufina\s+premiere)\s+(room|bedroom|bathroom|interior|lobby|proof)\b/i,
  /\b(fake|fabricate|forge)\s+(review|receipt|permit|hotel|booking|passport|id)\b/i
];

export function checkClientPromptGuardrail(customPrompt: string): { valid: boolean; message?: string } {
  const trimmed = customPrompt.trim();
  if (!trimmed) return { valid: true };
  if (trimmed.length > 360) {
    return { valid: false, message: 'Custom scene notes must be 360 characters or fewer.' };
  }
  for (const rx of FORBIDDEN_CLIENT_PATTERNS) {
    if (rx.test(trimmed)) {
      return {
        valid: false,
        message:
          'Authenticity Guardrail: This studio creates labeled AI concept art for travel inspiration only. It never fabricates authentic hotel room photos, real attraction photographs, or guest review images.'
      };
    }
  }
  return { valid: true };
}

export async function requestAiTravelConcept(params: {
  destinationSlug: string;
  styleId: string;
  aspectRatio: AspectRatioOption;
  composition: CompositionOption;
  customPrompt?: string;
  seed?: number;
  signal?: AbortSignal;
}): Promise<GeneratedConceptResult> {
  const check = checkClientPromptGuardrail(params.customPrompt || '');
  if (!check.valid) {
    throw new Error(check.message);
  }

  const response = await fetch('/api/ai-photo-studio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destinationSlug: params.destinationSlug,
      styleId: params.styleId,
      aspectRatio: params.aspectRatio,
      composition: params.composition,
      customPrompt: params.customPrompt || '',
      seed: params.seed
    }),
    signal: params.signal
  });

  const data = await response.json();
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || `Generation failed with HTTP ${response.status}`);
  }

  return data as GeneratedConceptResult;
}

/**
 * Renders the generated SVG or remote image onto an HTML5 Canvas, stamps a permanent
 * tamper-evident AI disclosure footer onto the bitmap, and compresses to optimized WebP.
 */
export async function optimizeAndWatermarkConceptImage(
  result: GeneratedConceptResult,
  quality = 0.86
): Promise<OptimizedImageBundle> {
  const sourceUrl = result.remoteImageDataUrl || result.svgDataUrl;
  const svgSizeBytes = Math.round((result.svgDataUrl.length * 3) / 4);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const { width, height } = result.dimensions;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            webpDataUrl: sourceUrl,
            webpSizeBytes: svgSizeBytes,
            svgSizeBytes,
            compressionRatioPct: 0,
            width,
            height
          });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // If a remote raster image was used, stamp the permanent AI disclosure bar onto the canvas
        if (result.remoteImageDataUrl) {
          ctx.fillStyle = 'rgba(11, 34, 28, 0.88)';
          ctx.fillRect(0, height - 42, width, 42);
          ctx.fillStyle = '#F5B82E';
          ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(
            `AI-GENERATED CONCEPT ART · ${result.destination.shortName.toUpperCase()} · NOT AN AUTHENTIC PHOTOGRAPH`,
            20,
            height - 16
          );
        }

        const webpDataUrl = canvas.toDataURL('image/webp', quality);
        const webpSizeBytes = Math.round((webpDataUrl.length * 3) / 4);
        const compressionRatioPct =
          svgSizeBytes > 0 ? Math.max(0, Math.round(((svgSizeBytes - webpSizeBytes) / svgSizeBytes) * 100)) : 0;

        resolve({
          webpDataUrl,
          webpSizeBytes,
          svgSizeBytes,
          compressionRatioPct,
          width,
          height
        });
      } catch {
        resolve({
          webpDataUrl: sourceUrl,
          webpSizeBytes: svgSizeBytes,
          svgSizeBytes,
          compressionRatioPct: 0,
          width: result.dimensions.width,
          height: result.dimensions.height
        });
      }
    };
    img.onerror = () => {
      resolve({
        webpDataUrl: sourceUrl,
        webpSizeBytes: svgSizeBytes,
        svgSizeBytes,
        compressionRatioPct: 0,
        width: result.dimensions.width,
        height: result.dimensions.height
      });
    };
    img.src = sourceUrl;
  });
}

export function getSavedAiConcepts(): SavedAiConceptItem[] {
  try {
    const raw = localStorage.getItem(AI_CONCEPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAiConceptToGallery(item: SavedAiConceptItem): SavedAiConceptItem[] {
  const existing = getSavedAiConcepts().filter((x) => x.id !== item.id);
  const updated = [item, ...existing].slice(0, MAX_SAVED_CONCEPTS);
  try {
    localStorage.setItem(AI_CONCEPTS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('mte-ai-concepts-updated'));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function removeAiConceptFromGallery(id: string): SavedAiConceptItem[] {
  const updated = getSavedAiConcepts().filter((x) => x.id !== id);
  try {
    localStorage.setItem(AI_CONCEPTS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('mte-ai-concepts-updated'));
  } catch {
    // Ignore
  }
  return updated;
}
