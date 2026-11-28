import React, { useRef, useCallback } from 'react';

export type HoloMaterialPalette =
  | 'antique-gold'
  | 'champagne-pearl'
  | 'bronze-ridge'
  | 'obsidian-aurora';

interface HoloMaterialSurfaceProps {
  children: React.ReactNode;
  material?: HoloMaterialPalette;
  tilt?: boolean;
  maxTilt?: number;
  className?: string;
  as?: React.ElementType;
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent) => void;
}

const PALETTE_CLASSES: Record<HoloMaterialPalette, string> = {
  'antique-gold': 'mte-holo-gold',
  'champagne-pearl': 'mte-holo-champagne',
  'bronze-ridge': 'mte-holo-bronze',
  'obsidian-aurora': 'mte-holo-obsidian'
};

/**
 * HoloMaterialSurface — Zero-rerender Pointer & Touch Reactive Holographic Surface
 *
 * Directly updates CSS custom properties (--holo-x, --holo-y, --holo-angle, --holo-rx, --holo-ry, --holo-active)
 * on the DOM element during pointer interactions, delivering fluid 60fps specular
 * sheen, thin-film interference sweeps, and subtle 3D perspective tilts.
 */
export const HoloMaterialSurface: React.FC<HoloMaterialSurfaceProps> = ({
  children,
  material = 'antique-gold',
  tilt = false,
  maxTilt = 3.5,
  className = '',
  as: Component = 'div',
  style,
  onClick
}) => {
  const containerRef = useRef<HTMLElement | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      // Clamp between 0 and 1
      const cx = Math.max(0, Math.min(1, x));
      const cy = Math.max(0, Math.min(1, y));

      const angle = Math.round(Math.atan2(cy - 0.5, cx - 0.5) * (180 / Math.PI) + 180);

      el.style.setProperty('--holo-x', `${(cx * 100).toFixed(1)}%`);
      el.style.setProperty('--holo-y', `${(cy * 100).toFixed(1)}%`);
      el.style.setProperty('--holo-angle', `${angle}deg`);
      el.style.setProperty('--holo-active', '1');

      if (tilt) {
        const rx = ((0.5 - cy) * maxTilt * 2).toFixed(2);
        const ry = ((cx - 0.5) * maxTilt * 2).toFixed(2);
        el.style.setProperty('--holo-rx', `${rx}deg`);
        el.style.setProperty('--holo-ry', `${ry}deg`);
      }
    },
    [tilt, maxTilt]
  );

  const handlePointerLeave = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    el.style.setProperty('--holo-active', '0');
    if (tilt) {
      el.style.setProperty('--holo-rx', '0deg');
      el.style.setProperty('--holo-ry', '0deg');
    }
  }, [tilt]);

  const paletteClass = PALETTE_CLASSES[material] || PALETTE_CLASSES['antique-gold'];
  const tiltClass = tilt ? 'mte-holo-tilt' : '';

  return (
    <Component
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerMove}
      onClick={onClick}
      className={`mte-holo-surface ${paletteClass} ${tiltClass} ${className}`}
      style={style}
    >
      {children}
    </Component>
  );
};
