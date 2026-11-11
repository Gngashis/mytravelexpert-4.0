import React from 'react';
import { FunctionalTravelGlobe } from '../globe/FunctionalTravelGlobe';

/**
 * EasternHimalayasMap Component
 * Replaced schematic SVG relief illustration with the functional, interactive 3D Travel Globe (Aceternity UI inspired).
 * Preserves full compatibility with all existing imports in DestinationsPage, HomePage, and route meta.
 */
export const EasternHimalayasMap: React.FC<{ initialSlug?: string }> = ({ initialSlug }) => {
  return <FunctionalTravelGlobe initialSlug={initialSlug} />;
};

export default EasternHimalayasMap;
