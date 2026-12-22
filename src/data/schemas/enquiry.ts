export const ENQUIRY_TYPES = ['package', 'hotel', 'taxi', 'custom', 'general', 'concierge'] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

/** Public request contract. Honeypots and idempotency tokens are never persisted as customer data. */
export interface EnquirySubmissionPayload {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType?: EnquiryType;
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults?: number;
  children?: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
  honeypot?: string;
  website?: string;
  botField?: string;
  idempotencyKey?: string;
}

export interface ValidatedEnquirySubmission {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: EnquiryType;
  itemTitle: string;
  destination: string;
  travelDate: string;
  duration: string;
  adults: number;
  children: number;
  hotelTier: string;
  pickupHub: string;
  specialRequests: string;
  idempotencyKey?: string;
}

export type EnquiryValidationResult =
  | { ok: true; value: ValidatedEnquirySubmission }
  | { ok: false; status: 400; code: 'invalid_payload' | 'spam'; error: string };

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function optionalText(
  payload: Record<string, unknown>,
  field: string,
  maxLength: number
): string | null {
  const value = payload[field];
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string' || value.length > maxLength * 4) return null;
  return cleanText(value, maxLength);
}

function invalid(error: string): EnquiryValidationResult {
  return { ok: false, status: 400, code: 'invalid_payload', error };
}

/** Runtime validator shared by the endpoint and frontend payload typing. */
export function validateEnquirySubmission(input: unknown): EnquiryValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return invalid('Please submit an enquiry form with the expected fields.');
  }

  const payload = input as Record<string, unknown>;
  for (const field of ['honeypot', 'website', 'botField']) {
    const value = payload[field];
    if (value !== undefined && value !== null && typeof value !== 'string') {
      return invalid('The hidden verification field is invalid.');
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      return { ok: false, status: 400, code: 'spam', error: 'Bot submission rejected by spam defense.' };
    }
  }

  const customerName = cleanText(payload.customerName, 100);
  if (customerName.length < 2) return invalid('Please provide your full name (minimum 2 characters).');

  const enquiryType = payload.enquiryType === undefined || payload.enquiryType === ''
    ? 'general'
    : payload.enquiryType;
  if (typeof enquiryType !== 'string' || !ENQUIRY_TYPES.includes(enquiryType as EnquiryType)) {
    return invalid('Please select a valid enquiry type.');
  }

  if (payload.email !== undefined && payload.email !== null && typeof payload.email !== 'string') {
    return invalid('Please provide a valid email address.');
  }
  const email = typeof payload.email === 'string' ? cleanText(payload.email, 120).toLowerCase() : '';
  if (email && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
    return invalid('Please provide a valid email address.');
  }

  const rawPhone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const phoneDigits = rawPhone.replace(/\D/g, '');
  const allowOptionalPhone = enquiryType === 'general' && Boolean(email) && rawPhone === '';
  if (!allowOptionalPhone && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
    return invalid('Please provide a valid 10 to 15 digit phone number.');
  }
  const phone = allowOptionalPhone ? '' : rawPhone.startsWith('+') ? `+${phoneDigits}` : phoneDigits;

  const itemTitle = optionalText(payload, 'itemTitle', 150);
  const destination = optionalText(payload, 'destination', 100);
  const travelDate = optionalText(payload, 'travelDate', 50);
  const duration = optionalText(payload, 'duration', 50);
  const hotelTier = optionalText(payload, 'hotelTier', 50);
  const pickupHub = optionalText(payload, 'pickupHub', 60);
  const specialRequests = optionalText(payload, 'specialRequests', 2000);
  if ([itemTitle, destination, travelDate, duration, hotelTier, pickupHub, specialRequests].includes(null)) {
    return invalid('One or more enquiry details are invalid or too long.');
  }

  const adults = payload.adults === undefined ? 2 : payload.adults;
  const children = payload.children === undefined ? 0 : payload.children;
  if (!Number.isInteger(adults) || (adults as number) < 1 || (adults as number) > 20) {
    return invalid('Please provide a whole number of adults between 1 and 20.');
  }
  if (!Number.isInteger(children) || (children as number) < 0 || (children as number) > 20) {
    return invalid('Please provide a whole number of children between 0 and 20.');
  }
  if ((adults as number) + (children as number) > 25) {
    return invalid('The total traveller count cannot exceed 25.');
  }

  let idempotencyKey: string | undefined;
  if (payload.idempotencyKey !== undefined && payload.idempotencyKey !== '') {
    if (
      typeof payload.idempotencyKey !== 'string' ||
      payload.idempotencyKey.length < 16 ||
      payload.idempotencyKey.length > 128 ||
      !/^[A-Za-z0-9_-]+$/.test(payload.idempotencyKey)
    ) {
      return invalid('The submission reference is invalid. Please refresh the form and try again.');
    }
    idempotencyKey = payload.idempotencyKey;
  }

  return {
    ok: true,
    value: {
      customerName,
      phone,
      ...(email ? { email } : {}),
      enquiryType: enquiryType as EnquiryType,
      itemTitle: itemTitle || '',
      destination: destination || '',
      travelDate: travelDate || 'Flexible',
      duration: duration || '',
      adults: adults as number,
      children: children as number,
      hotelTier: hotelTier || 'Deluxe Partner',
      pickupHub: pickupHub || 'Bagdogra Airport (IXB)',
      specialRequests: specialRequests || '',
      ...(idempotencyKey ? { idempotencyKey } : {})
    }
  };
}
