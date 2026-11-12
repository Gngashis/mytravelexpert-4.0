export type SubmissionType = 'package_booking' | 'hotel_booking' | 'taxi_booking' | 'general_contact' | 'vip_newsletter';

export interface BookingSubmission {
  id: string;
  type: SubmissionType;
  createdAt: string;
  status: 'New Enquiry' | 'Confirmed via WhatsApp' | 'Reviewed';
  customerName: string;
  email: string;
  phone: string;
  subjectOrItem: string;
  amountLabel?: string;
  details: Record<string, string | number>;
}

export interface SavedPlaceItem {
  id: string;
  kind: 'destination' | 'package' | 'hotel' | 'taxi';
  title: string;
  subtitle: string;
  priceLabel: string;
  slugOrLink: string;
  image: string;
  savedAt: string;
}

const BOOKINGS_KEY = 'mte_bookings_v4';
const SAVED_KEY = 'mte_saved_items_v4';

function sanitizeCustomerLabel(label?: string): string {
  if (!label) return 'Bespoke Quote';
  if (/₹|rs\.?\s*\d|inr|\/pax|\/night/i.test(label)) {
    return 'Bespoke Quote';
  }
  return label;
}

export function getSubmissions(): BookingSubmission[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as BookingSubmission[];
    return parsed.map((item) => ({
      ...item,
      amountLabel: item.amountLabel ? sanitizeCustomerLabel(item.amountLabel) : undefined
    }));
  } catch {
    return [];
  }
}

export function saveSubmission(
  input: Omit<BookingSubmission, 'id' | 'createdAt' | 'status'>
): BookingSubmission {
  const current = getSubmissions();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const newEntry: BookingSubmission = {
    ...input,
    amountLabel: input.amountLabel ? sanitizeCustomerLabel(input.amountLabel) : undefined,
    id: `DRAFT-${randomNum}`,
    createdAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
    status: 'New Enquiry'
  };
  const updated = [newEntry, ...current];
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('mte-storage-updated'));
  } catch {
    // ignore storage quota errors
  }
  return newEntry;
}

export function updateSubmissionStatus(id: string, status: BookingSubmission['status']): BookingSubmission[] {
  const current = getSubmissions().map((item) => (item.id === id ? { ...item, status } : item));
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('mte-storage-updated'));
  } catch {
    // ignore
  }
  return current;
}

export function getSavedPlaces(): SavedPlaceItem[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedPlaceItem[];
    return parsed.map((item) => ({
      ...item,
      priceLabel: sanitizeCustomerLabel(item.priceLabel)
    }));
  } catch {
    return [];
  }
}

export function toggleSavedPlace(item: Omit<SavedPlaceItem, 'savedAt'>): { saved: boolean; items: SavedPlaceItem[] } {
  const current = getSavedPlaces();
  const exists = current.some((x) => x.id === item.id);
  let next: SavedPlaceItem[];
  const sanitizedItem = {
    ...item,
    priceLabel: sanitizeCustomerLabel(item.priceLabel)
  };
  if (exists) {
    next = current.filter((x) => x.id !== item.id);
  } else {
    next = [{ ...sanitizedItem, savedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }, ...current];
  }
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('mte-saved-updated'));
  } catch {
    // ignore
  }
  return { saved: !exists, items: next };
}

export function isPlaceSaved(id: string): boolean {
  return getSavedPlaces().some((x) => x.id === id);
}
