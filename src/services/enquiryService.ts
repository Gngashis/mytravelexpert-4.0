/**
 * MyTravelExpert — Centralized Customer Enquiry Service
 * Path: src/services/enquiryService.ts
 *
 * Implements Truthful Enquiry Status Guarantee:
 * 1. Synchronously preserves offline draft backup in localStorage (never presented as confirmed server registration)
 * 2. Asynchronously posts lead payload to /api/lead-webhook
 * 3. Enforces strict content-type and JSON parsing (rejects SPA HTML responses)
 * 4. Demands confirmed durable server-side acceptance before returning ok: true
 * 5. Prepares WhatsApp deep-link for direct Bagdogra operations continuation
 * 6. Dispatches privacy-safe analytics event
 */

import { saveSubmission, BookingSubmission } from '../data/storage';
import { buildWhatsAppUrl } from '../data/businessData';
import { trackEvent } from './analytics';

export interface EnquirySubmissionData {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: 'package' | 'hotel' | 'taxi' | 'custom' | 'general';
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults?: number;
  children?: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
}

export interface EnquiryResult {
  ok: boolean;
  leadId: string;
  whatsappUrl: string;
  serverAccepted: boolean;
  isDuplicate?: boolean;
  error?: string;
}

/**
 * Submit an enquiry with guaranteed truthful server-side status
 */
export async function submitEnquiry(data: EnquirySubmissionData): Promise<EnquiryResult> {
  // 1. Immediate local draft backup (safeguards form inputs against accidental tab closure)
  let localDraft: BookingSubmission | null = null;
  try {
    localDraft = saveSubmission({
      type:
        data.enquiryType === 'taxi'
          ? 'taxi_booking'
          : data.enquiryType === 'hotel'
          ? 'hotel_booking'
          : 'package_booking',
      customerName: data.customerName || 'Himalayan Guest',
      email: data.email || '',
      phone: data.phone,
      subjectOrItem: data.itemTitle || data.destination || 'Eastern Himalayas Enquiry',
      amountLabel: 'Quote on Request',
      details: {
        destination: data.destination || '',
        duration: data.duration || '',
        travelDate: data.travelDate || 'Flexible',
        adults: data.adults || 2,
        children: data.children || 0,
        hotelTier: data.hotelTier || 'Deluxe Partner',
        pickupHub: data.pickupHub || 'Bagdogra Airport (IXB)',
        specialRequests: data.specialRequests || ''
      }
    });
  } catch (storageErr) {
    console.warn('[ENQUIRY_LOCAL_BACKUP_WARN]', storageErr);
  }

  const fallbackDraftId = localDraft?.id || `DRAFT-${Date.now()}`;

  // 2. Prepare WhatsApp dispatch text
  const messageLines = [
    `🏔️ *Himalayan Travel Enquiry — MyTravelExpert*`,
    `📋 *Reference:* ${localDraft?.id || 'MTE-DIRECT'}`,
    `👤 *Guest Name:* ${data.customerName}`,
    `📞 *Phone / WA:* ${data.phone}`,
    data.email ? `✉️ *Email:* ${data.email}` : null,
    `📍 *Destination / Tour:* ${data.itemTitle || data.destination || 'Custom Circuit'}`,
    data.travelDate ? `📅 *Preferred Date:* ${data.travelDate}` : null,
    data.duration ? `⏱️ *Duration:* ${data.duration}` : null,
    `👥 *Travellers:* ${data.adults || 2} Adults${data.children ? `, ${data.children} Children` : ''}`,
    data.hotelTier ? `🏨 *Stay Tier:* ${data.hotelTier}` : null,
    data.pickupHub ? `🚗 *Pickup Hub:* ${data.pickupHub}` : null,
    data.specialRequests ? `📝 *Notes:* ${data.specialRequests}` : null,
    ``,
    `Please check availability and share a tailored quote from the Bagdogra desk.`
  ].filter(Boolean) as string[];

  const whatsappUrl = buildWhatsAppUrl(messageLines.join('\n'));

  // 3. Post to /api/lead-webhook server endpoint
  let serverAccepted = false;
  let finalLeadId = fallbackDraftId;
  let isDuplicate = false;
  let submissionError: string | undefined;

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;

    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(data),
      signal: controller ? controller.signal : undefined
    });

    if (timeoutId) clearTimeout(timeoutId);

    // Validate Content-Type: Reject HTML responses (such as SPA 404/index fallback)
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (!isJson) {
      submissionError = 'Server returned unexpected non-JSON content. Endpoint may not be properly mounted.';
      console.error('[ENQUIRY_NON_JSON_RESPONSE]', { status: res.status, contentType });
    } else if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      submissionError = errJson?.error || `Server responded with HTTP error ${res.status}.`;
    } else {
      const json = await res.json().catch(() => null);
      const leadRef = json?.referenceNumber || json?.leadId;
      if (json && json.ok && json.serverAccepted && leadRef) {
        serverAccepted = true;
        finalLeadId = leadRef;
        isDuplicate = Boolean(json.duplicate);
      } else {
        submissionError = json?.error || 'Server did not confirm durable lead acceptance.';
      }
    }
  } catch (netErr: any) {
    submissionError =
      netErr?.name === 'AbortError'
        ? 'Request timed out connecting to the booking server. Please retry or contact our desk via WhatsApp.'
        : 'Network connection failed. Please check your internet connection or reach our Bagdogra desk directly via WhatsApp.';
    console.info('[LEAD_WEBHOOK_NETWORK_FAILURE]', netErr?.message);
  }

  // 4. Track conversion event
  try {
    trackEvent('enquiry_submit', {
      enquiry_type: data.enquiryType,
      item: data.itemTitle || data.destination,
      server_accepted: serverAccepted,
      has_error: Boolean(submissionError)
    });
  } catch {}

  // 5. Return Truthful Result: ok MUST be true ONLY when confirmed serverAccepted
  if (!serverAccepted) {
    return {
      ok: false,
      leadId: finalLeadId,
      whatsappUrl,
      serverAccepted: false,
      error: submissionError || 'Unable to confirm enquiry registration with our Bagdogra desk.'
    };
  }

  return {
    ok: true,
    leadId: finalLeadId,
    whatsappUrl,
    serverAccepted: true,
    isDuplicate
  };
}
