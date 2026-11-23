import React from "react";

export type ResponsivePictureProps = {
  alt: string;
  fallbackSrc?: string;
  baseSrc?: string;
  widths?: number[];
  avifSrcSet?: string;
  webpSrcSet?: string;
  jpgSrcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  className?: string;
  pictureClassName?: string;
  style?: React.CSSProperties;
  pictureStyle?: React.CSSProperties;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
};

/**
 * Automatically builds standard AVIF and WebP srcset strings for a given base image path.
 * e.g. getResponsiveSrcSets('/images/himalayas/kanchenjunga_sunrise.jpg', [768, 1280])
 */
export function getResponsiveSrcSets(baseSrc: string, widths = [768, 1280]) {
  const lastDot = baseSrc.lastIndexOf(".");
  if (lastDot === -1) return { avifSrcSet: undefined, webpSrcSet: undefined };
  const basePath = baseSrc.slice(0, lastDot);
  return {
    avifSrcSet: widths.map((w) => `${basePath}-w${w}.avif ${w}w`).join(", "),
    webpSrcSet: widths.map((w) => `${basePath}-w${w}.webp ${w}w`).join(", ")
  };
}

export function ResponsivePicture({
  alt,
  fallbackSrc,
  baseSrc,
  widths = [768, 1280],
  avifSrcSet,
  webpSrcSet,
  jpgSrcSet,
  sizes = "(max-width: 768px) 100vw, 1280px",
  width,
  height,
  className,
  pictureClassName,
  style,
  pictureStyle = { display: "contents" },
  loading = "lazy",
  fetchPriority,
  decoding = "async",
}: ResponsivePictureProps) {
  // If baseSrc is provided and explicit srcSets are omitted, auto-derive them
  const resolvedFallback = fallbackSrc || baseSrc || "";
  let resolvedAvif = avifSrcSet;
  let resolvedWebp = webpSrcSet;

  if (baseSrc && !resolvedAvif && !resolvedWebp) {
    const derived = getResponsiveSrcSets(baseSrc, widths);
    resolvedAvif = derived.avifSrcSet;
    resolvedWebp = derived.webpSrcSet;
  }

  return (
    <picture className={pictureClassName} style={pictureStyle}>
      {resolvedAvif ? <source type="image/avif" srcSet={resolvedAvif} sizes={sizes} /> : null}
      {resolvedWebp ? <source type="image/webp" srcSet={resolvedWebp} sizes={sizes} /> : null}
      {jpgSrcSet ? <source type="image/jpeg" srcSet={jpgSrcSet} sizes={sizes} /> : null}
      <img
        src={resolvedFallback}
        alt={alt}
        width={width}
        height={height}
        className={className}
        style={style}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={decoding}
      />
    </picture>
  );
}

export default ResponsivePicture;
