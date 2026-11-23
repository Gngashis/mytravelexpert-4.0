import React from "react";
import { ResponsivePicture, ResponsivePictureProps } from "./ResponsivePicture";

export type CinematicHeroProps = {
  alt: string;
  fallbackSrc?: string;
  baseSrc?: string;
  widths?: number[];
  avifSrcSet?: string;
  webpSrcSet?: string;
  jpgSrcSet?: string;
  sizes?: string;
  height?: number | string;
  lcp?: boolean;
  overlayIntensity?: number; // 0-1
  vignette?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function CinematicHero({
  alt,
  fallbackSrc,
  baseSrc,
  widths = [768, 1280],
  avifSrcSet,
  webpSrcSet,
  jpgSrcSet,
  sizes = "100vw",
  height = "min(82vh, 960px)",
  lcp = false,
  overlayIntensity = 0.55,
  vignette = true,
  children,
  className = "",
  style,
}: CinematicHeroProps) {
  const overlayAlpha = Math.max(0, Math.min(1, overlayIntensity));
  const resolvedFallback = fallbackSrc || baseSrc || "";

  return (
    <section
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        position: "relative",
        width: "100%",
        height,
        overflow: "clip",
        ...style,
      }}
      aria-label={alt}
    >
      <ResponsivePicture
        alt={alt}
        fallbackSrc={resolvedFallback}
        baseSrc={baseSrc}
        widths={widths}
        avifSrcSet={avifSrcSet}
        webpSrcSet={webpSrcSet}
        jpgSrcSet={jpgSrcSet}
        sizes={sizes}
        className="w-full h-full object-cover object-center select-none pointer-events-none"
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        loading={lcp ? "eager" : "lazy"}
        fetchPriority={lcp ? "high" : undefined}
      />

      {/* Cedar & Cloudline atmospheric cinematic depth overlays */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            `linear-gradient(180deg, rgba(12, 16, 14, ${overlayAlpha * 0.08}) 0%, rgba(12, 16, 14, ${overlayAlpha * 0.22}) 20%, rgba(9, 12, 11, ${overlayAlpha * 0.5}) 65%, rgba(7, 8, 8, ${overlayAlpha * 0.85}) 100%), ` +
            `radial-gradient(100% 60% at 50% 0%, rgba(236, 201, 137, ${overlayAlpha * 0.09}) 0%, rgba(236, 201, 137, 0) 70%), ` +
            `radial-gradient(120% 70% at 50% 110%, rgba(46, 28, 18, ${overlayAlpha * 0.4}) 0%, rgba(46, 28, 18, 0) 70%)`,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      {vignette ? (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 70% at 50% 30%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Content slot */}
      {children ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            alignItems: "end",
            padding: "min(5vw, 48px)",
            color: "#F4F0E8",
            zIndex: 10,
          }}
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}

export default CinematicHero;
