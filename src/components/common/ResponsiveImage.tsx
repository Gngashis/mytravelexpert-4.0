import React from 'react';

/**
 * Exact verified pre-generated responsive WebP variants under /images/himalayas/.
 * Only images listed here emit WebP <source> elements so zero 404 requests occur.
 */
const VERIFIED_HIMALAYAS_WEBP_WIDTHS: Record<string, readonly number[]> = {
  bhutan: [768, 1280],
  bhutan_dzong: [768, 1280],
  darjeeling: [768],
  darjeeling_kanchenjunga_view: [768, 1280],
  darjeeling_tea_garden_view: [768, 1280],
  darjeeling_train: [768, 1280],
  dooars: [768, 1280],
  gangtok: [768, 1280],
  gangtok_ridge: [768, 1280],
  gurudongmar_lake: [768, 1280],
  kalimpong: [768, 1280],
  kanchenjunga_sunrise: [768, 1280],
  kurseong: [768, 1280],
  lachen: [768, 1280],
  lachen_valley: [768, 1280],
  lachung: [768, 1280],
  mirik: [768, 1280],
  nathula: [768, 1280],
  pelling: [768, 1280],
  punakha: [768, 1280],
  ravangla: [768, 1280],
  sikkim: [768, 1280],
  suv_fleet: [768, 1280],
  zuluk: [768, 1280]
};

export function buildWebpSrcSet(src: string): string | null {
  const match = src.match(/^\/images\/himalayas\/([a-z0-9_]+)\.(?:jpe?g|png)$/i);
  if (!match) return null;
  const base = match[1].toLowerCase();
  const widths = VERIFIED_HIMALAYAS_WEBP_WIDTHS[base];
  if (!widths || widths.length === 0) return null;
  return widths.map((w) => `/images/himalayas/${base}-w${w}.webp ${w}w`).join(', ');
}

export interface ResponsiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  sizes?: string;
  pictureClassName?: string;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  loading = 'lazy',
  decoding = 'async',
  pictureClassName,
  className,
  ...rest
}) => {
  const webpSrcSet = buildWebpSrcSet(src);

  if (!webpSrcSet) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        className={className}
        {...rest}
      />
    );
  }

  return (
    <picture className={pictureClassName}>
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        className={className}
        {...rest}
      />
    </picture>
  );
};
