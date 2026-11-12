/**
 * Communication & Integration API Contracts
 * Coordinated cross-agent contract for MyTravelExpert
 *
 * Owned by Antigravity (Coordination & Communication Interface)
 * In coordination with OpenCode (Backend/API Serverless) & Qoder (Architecture)
 *
 * Strict Compliance:
 * 1. Customer-facing marketing and chatbot responses MUST NOT mention package prices.
 * 2. Uses verified business contact details only (no invented emails or WhatsApp numbers).
 * 3. Does not use live payment credentials or deploy production.
 */

import { VERIFIED_BUSINESS_CONTACT } from '../services/businessCommunication';

export type EnquiryCategory = 'package' | 'hotel' | 'taxi' | 'planner' | 'general_contact' | 'shortlist';

export interface CustomerContactInfo {
  name: string;
  phone: string;
  email: string;
}

export interface EnquiryApiRequest {
  id?: string;
  category: EnquiryCategory;
  customer: CustomerContactInfo;
  details: {
    titleOrItem: string;
    destination?: string;
    duration?: string;
    travelDates?: {
      startDate?: string;
      endDate?: string;
      flexible?: boolean;
    };
    party?: {
      adults: number;
      children?: number;
      rooms?: number;
    };
    logistics?: {
      pickupHub?: string;
      dropDestination?: string;
      vehicleClass?: string;
    };
    specialRequests?: string;
  };
  preferredChannel: 'whatsapp' | 'email' | 'web';
  sourceUrl?: string;
  clientTimestamp: string;
}

export interface EnquiryApiResponse {
  success: boolean;
  enquiryId: string;
  status: 'received' | 'queued_for_desk' | 'validation_error';
  message: string;
  dispatchUrls: {
    whatsapp: string;
    mailto: string;
  };
  verifiedContact: {
    deskPhone: string;
    deskEmail: string;
    deskOffice: string;
    operatingHours: string;
  };
  errors?: string[];
}

export interface ChatbotMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface ChatbotApiRequest {
  sessionId: string;
  messages: ChatbotMessage[];
  userQuery: string;
  context?: {
    currentPage?: string;
    selectedPackage?: string;
    selectedDestination?: string;
  };
}

export interface ChatbotApiResponse {
  replyMessage: string;
  suggestedActions?: {
    label: string;
    type: 'open_whatsapp' | 'open_email' | 'navigate' | 'open_enquiry';
    target: string;
  }[];
  escalationAvailable: boolean;
  deskContact: {
    whatsappLink: string;
    emailMailto: string;
    phone: string;
  };
}

/**
 * Compliance Guardrail:
 * Checks if a marketing or chatbot string improperly mentions package prices.
 * Returns true if disallowed price mention is detected.
 */
export function containsDisallowedPriceMention(text: string): boolean {
  if (!text) return false;
  // Patterns like ₹10,000, Rs 5000, INR 7,500, "starts at 10000", "price is 15000"
  const pricePattern = /(?:₹|rs\.?|inr)\s*\d+|(?:price|cost|tariff|rate|starting at)\s*(?:is|of|from|:)?\s*(?:₹|rs\.?|inr)?\s*\d+/i;
  return pricePattern.test(text);
}

/**
 * Validates incoming enquiry payload structure
 */
export function validateEnquiryRequest(body: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Request body must be a valid JSON object.'] };
  }

  const req = body as Partial<EnquiryApiRequest>;

  if (!req.category) {
    errors.push('Missing required field: category.');
  }

  if (!req.customer || typeof req.customer !== 'object') {
    errors.push('Missing required field: customer object.');
  } else {
    if (!req.customer.name || req.customer.name.trim().length === 0) {
      errors.push('Customer name is required.');
    }
    const phoneClean = (req.customer.phone || '').replace(/\D/g, '');
    if (phoneClean.length < 10 || phoneClean.length > 15) {
      errors.push('Valid 10-15 digit phone or WhatsApp number is required.');
    }
    if (req.customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.customer.email.trim())) {
      errors.push('Customer email format is invalid.');
    }
  }

  if (!req.details || typeof req.details !== 'object') {
    errors.push('Missing required field: details object.');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Safe Chatbot Response Sanitize & Guardrail
 * Ensures chatbot replies strictly adhere to:
 * "Customer-facing marketing and chatbot responses must not mention package prices."
 */
export function sanitizeChatbotResponse(rawResponse: string): string {
  if (!containsDisallowedPriceMention(rawResponse)) {
    return rawResponse;
  }

  // If a raw response leaked package pricing, replace with compliant policy statement
  return (
    'All tour package and taxi quotations at MyTravelExpert are customized transparently by our ' +
    'Bagdogra operations desk based on your specific travel dates, group size, vehicle preference, ' +
    'and seasonal permit verification. We do not provide automated package prices in chat. ' +
    `Please connect directly with our desk on WhatsApp (${VERIFIED_BUSINESS_CONTACT.phoneDisplay}) ` +
    `or email (${VERIFIED_BUSINESS_CONTACT.businessEmail}) for an official itemized quotation.`
  );
}
