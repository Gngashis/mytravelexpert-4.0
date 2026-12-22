import React from 'react';
import { MteBrandSymbol } from './MteBrandLogo';

interface HorizonSealProps {
  size?: number;
  className?: string;
  variant?: 'light' | 'dark' | 'brass';
  animated?: boolean;
}

/**
 * Legacy wrapper redirecting to the unified MyTravelExpert Himalayan Compass Emblem
 * so every existing import stays consistent with the new brand identity system.
 */
export const HorizonSeal: React.FC<HorizonSealProps> = ({
  size = 38,
  className = '',
  variant = 'light',
  animated = false
}) => {
  const mappedVariant = variant === 'brass' ? 'brass' : variant === 'dark' ? 'light-bg' : 'dark-bg';
  return (
    <MteBrandSymbol
      size={size}
      variant={mappedVariant}
      animated={animated}
      className={className}
    />
  );
};
