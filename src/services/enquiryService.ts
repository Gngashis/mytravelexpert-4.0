/**
 * MyTravelExpert — Centralized Customer Enquiry Service
 * Path: src/services/enquiryService.ts
 *
 * Resolves the "Local-Only Draft Trap":
 * 1. Synchronously preserves offline backup in localStorage
 * 2. Asynchronously posts lead payload to /api/lead-webhook
 * 3. Prepares WhatsApp deep-link for instant operator handoff
 * 4. Dispatches privacy-safe analytics event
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
  error?: string;
}

/**
 * Submit an enquiry through the resilient 2-tier pipeline
 */
export async function submitEnquiry(data: EnquirySubmissionData): Promise<EnquiryResult> {
  // 1. Immediate local draft backup
  let localRecord: BookingSubmission | null = null;
  try {
    localRecord = saveSubmission({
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

  // 2. Prepare WhatsApp dispatch text
  const messageLines = [
    `🏔️ *Himalayan Travel Enquiry — MyTravelExpert*`,
    `📋 *Reference:* ${localRecord?.id || 'MTE-DIRECT'}`,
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
  let finalLeadId = localRecord?.id || `MTE-${Date.now()}`;

  try {
    const res = await fetch('/api/lead-webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      const json = await res.json();
      if (json.ok) {
        serverAccepted = true;
        if (json.leadId) finalLeadId = json.leadId;
      }
    }
  } catch (netErr) {
    // Graceful network degradation: User is still covered by WhatsApp & local storage
    console.info('[LEAD_WEBHOOK_OFFLINE_OR_PENDING]', netErr);
  }

  // 4. Track conversion event
  try {
    trackEvent('enquiry_submit', {
      enquiry_type: data.enquiryType,
      item: data.itemTitle || data.destination,
      server_accepted: serverAccepted
    });
  } catch {}

  return {
    ok: true,
    leadId: finalLeadId,
    whatsappUrl,
    serverAccepted
  };
}
