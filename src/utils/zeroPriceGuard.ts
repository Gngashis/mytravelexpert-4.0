/**
 * MyTravelExpert — Centralized Zero-Price Guard & Sanitizer
 * Path: src/utils/zeroPriceGuard.ts
 *
 * Enforces the strict zero customer-visible pricing invariant across:
 * - Itinerary builders
 * - AI response streams
 * - Package cards
 * - Booking previews
 */

export const ZERO_PRICE_NOTICE = 'Custom quote confirmed by Bagdogra Desk (+91 8001247778)';

/**
 * Clean any accidental price leaks from displayed text
 */
export function sanitizeZeroPrice(text: string): string {
  if (!text) return '';

  return text
    // Strip ₹ / INR / Rs. followed by numbers
    .replace(/(?:₹|INR|Rs\.?|USD|\$|Nu\.?)\s*[\d,]+(?:\.\d+)?(?:\s*\/\s*(?:night|person|day|head|cab|vehicle))?/gi, '[Tailored quote upon enquiry]')
    // Strip explicit price sentences
    .replace(/(?:price|fare|rate|cost|package\s*rate)\s*(?:is|starts?\s*at|from)?\s*[\d,]+(?:\s*(?:inr|rs|usd))?/gi, 'Contact Bagdogra desk for custom itinerary pricing')
    // Strip numeric ranges like 15000-25000
    .replace(/\b\d{3,6}\s*(?:-|to)\s*\d{3,6}\s*(?:₹|INR|Rs|USD)?\b/gi, '[Tailored quote]');
}

/**
 * Returns true if the string contains a suspected customer-visible price leak
 */
export function hasPriceLeak(text: string): boolean {
  if (!text) return false;
  const priceRegex = /(?:₹|INR|Rs\.?|USD|\$|Nu\.?)\s*[\d,]+(?:\.\d+)?|\b\d{3,6}\s*(?:inr|rs|usd)\b/i;
  return priceRegex.test(text);
}
