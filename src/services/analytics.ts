/**
 * MyTravelExpert — Privacy-Preserving Lightweight Analytics Utility
 * Path: src/services/analytics.ts
 *
 * Tracks conversion funnels, regional interest, and enquiry completions.
 * Invariants:
 * - Strictly zero personal data (No names, phones, or email logging)
 * - Zero external third-party tracker scripts required
 * - Dispatches standard custom DOM events for plug-and-play integration
 *   with Plausible, Umami, Cloudflare Web Analytics, or Google Tag Manager
 */

export type MTEEventType =
  | 'page_view'
  | 'destination_view'
  | 'package_view'
  | 'hotel_view'
  | 'taxi_view'
  | 'enquiry_open'
  | 'enquiry_draft_saved'
  | 'enquiry_submit'
  | 'whatsapp_click'
  | 'audio_tour_listen'
  | 'concierge_chat_open'
  | 'shortlist_add'
  | 'shortlist_export';

export interface MTEEventProperties {
  path?: string;
  destination?: string;
  package_slug?: string;
  hotel_slug?: string;
  vehicle_type?: string;
  enquiry_type?: string;
  item?: string;
  server_accepted?: boolean;
  persona?: string;
  [key: string]: unknown;
}

/**
 * Track an analytics event
 */
export function trackEvent(eventType: MTEEventType, props: MTEEventProperties = {}): void {
  if (typeof window === 'undefined') return;

  const eventPayload = {
    event: eventType,
    timestamp: new Date().toISOString(),
    path: props.path || window.location.pathname,
    ...props
  };

  // 1. Dispatch DOM CustomEvent for tag managers or embedded listeners
  try {
    window.dispatchEvent(new CustomEvent('mte:analytics', { detail: eventPayload }));
  } catch {}

  // 2. Integration hook for Plausible Analytics if present
  const win = window as any;
  if (typeof win.plausible === 'function') {
    try {
      win.plausible(eventType, { props: eventPayload });
    } catch {}
  }

  // 3. Integration hook for Cloudflare Web Analytics / Vercel Analytics if present
  if (typeof win.va === 'function') {
    try {
      win.va('event', { name: eventType, data: eventPayload });
    } catch {}
  }

  // 4. Development mode console diagnostic
  if (process.env.NODE_ENV === 'development') {
    console.debug(`[MTE_ANALYTICS] ${eventType}`, eventPayload);
  }
}
