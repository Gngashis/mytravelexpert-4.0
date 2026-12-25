/**
 * Business Communication & Integration Service for MyTravelExpert
 *
 * Implements:
 * 1. Direct WhatsApp integration with properly formatted customer enquiries.
 * 2. Business email integration for customer enquiries and booking requests.
 * 3. Reusable enquiry templates using verified business information.
 * 4. Zero package prices in customer-facing marketing & chatbot responses.
 * 5. Uses strictly verified business contact details (no invented emails/phones).
 */

import { COMPANY_INFO } from '../data/businessData';
import { SITE_DOMAIN } from '../config/site';

// Re-export verified business contact details for consistency across components
export const VERIFIED_BUSINESS_CONTACT = {
  tradingName: COMPANY_INFO.trading_name,
  displayName: COMPANY_INFO.display_name,
  tagline: COMPANY_INFO.tagline,
  corporateOffice: COMPANY_INFO.address,
  phonePrimary: COMPANY_INFO.phone_primary, // +918001247778
  phoneDisplay: COMPANY_INFO.phone_display, // +91 8001247778
  whatsappNumber: COMPANY_INFO.whatsapp,     // +91 8001247778
  whatsappBaseUrl: 'https://wa.me/918001247778',
  businessEmail: COMPANY_INFO.email,        // infomytravelexpert4306@gmail.com
  operatingHours: {
    monSat: COMPANY_INFO.operating_hours.mon_sat, // 8:00 AM - 8:00 PM
    sunday: COMPANY_INFO.operating_hours.sunday,   // Closed
  },
  gateways: [
    'Bagdogra Airport (IXB)',
    'New Jalpaiguri Railway Station (NJP)',
    'Paro International Airport (PBH)'
  ],
  responseTime: COMPANY_INFO.response_time
} as const;

export type CommunicationChannel = 'whatsapp' | 'email';

export interface PackageEnquiryData {
  packageName: string;
  destination: string;
  duration: string;
  travelDate?: string;
  adults: number;
  children?: number;
  stayTier?: string;
  pickupHub?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  specialRequests?: string;
}

export interface HotelEnquiryData {
  hotelName: string;
  roomType: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  specialRequests?: string;
}

export interface TaxiEnquiryData {
  pickupLocation: string;
  dropDestination: string;
  pickupDate: string;
  pickupTime: string;
  vehicleType?: string;
  passengers: number;
  luggageBags?: number;
  estDistanceKm?: number | string;
  estDurationHours?: number | string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  specialRequests?: string;
}

export interface PlannerEnquiryData {
  circuitTitle: string;
  selectedRegions: string[];
  preferredDuration: string;
  travelMonth?: string;
  adults: number;
  children?: number;
  stayPreference?: string;
  shortlistItems?: { title: string; category?: string }[];
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  specialRequests?: string;
}

export interface GeneralContactData {
  fullName: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface ShortlistExportData {
  items: { title: string; kind?: string; priceLabel?: string }[];
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface FormattedEnquiry {
  subject: string;
  bodyText: string;
  whatsappUrl: string;
  mailtoUrl: string;
}

/**
 * Strips raw price mentions from user inputs or marketing texts to enforce
 * strict policy: Customer-facing marketing and chatbot responses must not mention package prices.
 */
export function sanitizeNonPriceText(text: string): string {
  if (!text) return '';
  // Strip patterns like ₹10,000, Rs. 10000, INR 10000
  return text.replace(/(?:₹|rs\.?|inr)\s*[\d,]+/gi, '[Custom Quote]');
}

/**
 * 1. Package Enquiry Template Formatter
 */
export function formatPackageEnquiry(data: PackageEnquiryData): FormattedEnquiry {
  const subject = `[MyTravelExpert Tour Enquiry] ${data.packageName} (${data.duration}) - ${data.customerName || 'Traveller'}`;

  // WhatsApp formatted text (clean, markdown-style bullets for mobile WhatsApp)
  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Operations Desk!*`,
    `I would like to request an official itinerary and quotation for a Himalayan holiday:`,
    ``,
    `• *Tour Package:* ${data.packageName}`,
    `• *Circuit / Region:* ${data.destination}`,
    `• *Duration:* ${data.duration}`,
    `• *Preferred Travel Date:* ${data.travelDate || 'Flexible / Upcoming Season'}`,
    `• *Party Size:* ${data.adults} Adults${data.children && data.children > 0 ? `, ${data.children} Children` : ''}`,
    `• *Stay Category:* ${data.stayTier || 'Standard / Deluxe Partner Stays'}`,
    `• *Arrival Gateway:* ${data.pickupHub || 'Bagdogra Airport (IXB)'}`,
    data.customerName ? `• *Customer Name:* ${data.customerName}` : null,
    data.customerPhone ? `• *Phone / WhatsApp:* ${data.customerPhone}` : null,
    data.customerEmail ? `• *Email:* ${data.customerEmail}` : null,
    data.specialRequests ? `• *Special Requests:* ${sanitizeNonPriceText(data.specialRequests)}` : null,
    ``,
    `Please confirm seasonal permit requirements, room availability, and share your customized quotation.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  // Business Email body
  const emailLines = [
    `Dear MyTravelExpert Bagdogra Operations Desk,`,
    ``,
    `I am writing to request a customized quotation and availability for the following Himalayan tour package:`,
    ``,
    `TOUR DETAILS:`,
    `----------------------------------------------------`,
    `Package Name:        ${data.packageName}`,
    `Region / Circuit:    ${data.destination}`,
    `Duration:            ${data.duration}`,
    `Preferred Date:      ${data.travelDate || 'Flexible / Upcoming Season'}`,
    `Travellers:          ${data.adults} Adults${data.children && data.children > 0 ? `, ${data.children} Children` : ''}`,
    `Preferred Stay Tier: ${data.stayTier || 'Standard / Deluxe Partner Stays'}`,
    `Arrival Pickup Hub:  ${data.pickupHub || 'Bagdogra Airport (IXB)'}`,
    ``,
    `CUSTOMER CONTACT:`,
    `----------------------------------------------------`,
    `Full Name:           ${data.customerName || 'Not specified'}`,
    `Mobile / WhatsApp:   ${data.customerPhone || 'Not specified'}`,
    `Email:               ${data.customerEmail || 'Not specified'}`,
    data.specialRequests ? `Special Requests:    ${sanitizeNonPriceText(data.specialRequests)}` : `Special Requests:    None`,
    ``,
    `Kindly confirm permit processing (Sikkim ILP / Bhutan SDF / Nathula), vehicle deployment, and provide a tailored quotation.`,
    ``,
    `Warm regards,`,
    `${data.customerName || 'Prospective Traveller'}`,
    ``,
    `====================================================`,
    `MyTravelExpert — Bagdogra Operations Desk`,
    `Office: ${VERIFIED_BUSINESS_CONTACT.corporateOffice}`,
    `Phone / WhatsApp: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay}`,
    `Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`,
    `Operating Hours: ${VERIFIED_BUSINESS_CONTACT.operatingHours.monSat} (Sunday Closed)`,
    `Gateways: ${VERIFIED_BUSINESS_CONTACT.gateways.join(' · ')}`
  ];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * 2. Hotel Enquiry Template Formatter
 */
export function formatHotelEnquiry(data: HotelEnquiryData): FormattedEnquiry {
  const subject = `[MyTravelExpert Stay Enquiry] ${data.hotelName} (${data.roomType}) - ${data.customerName || 'Guest'}`;

  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Desk!*`,
    `I would like to enquire about stay availability and authentic photos/videos:`,
    ``,
    `• *Partner Property:* ${data.hotelName}`,
    `• *Location:* ${data.location}`,
    `• *Room Category:* ${data.roomType}`,
    `• *Check-in Date:* ${data.checkIn}`,
    `• *Check-out Date:* ${data.checkOut}`,
    `• *Guests:* ${data.guests} Guests`,
    `• *Rooms Required:* ${data.rooms} Room(s)`,
    data.customerName ? `• *Customer Name:* ${data.customerName}` : null,
    data.customerPhone ? `• *Phone / WhatsApp:* ${data.customerPhone}` : null,
    data.customerEmail ? `• *Email:* ${data.customerEmail}` : null,
    data.specialRequests ? `• *Special Requests:* ${sanitizeNonPriceText(data.specialRequests)}` : null,
    ``,
    `Please share live room availability, authentic bathroom/room inspection media, and meal-plan quotation.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  const emailLines = [
    `Dear MyTravelExpert Bagdogra Operations Desk,`,
    ``,
    `I would like to enquire about reservation availability and rates for the following partner stay:`,
    ``,
    `STAY DETAILS:`,
    `----------------------------------------------------`,
    `Property:         ${data.hotelName}`,
    `Location:         ${data.location}`,
    `Room Category:    ${data.roomType}`,
    `Check-In:         ${data.checkIn}`,
    `Check-Out:        ${data.checkOut}`,
    `Total Guests:     ${data.guests}`,
    `Rooms Required:   ${data.rooms}`,
    ``,
    `GUEST CONTACT:`,
    `----------------------------------------------------`,
    `Name:             ${data.customerName || 'Not specified'}`,
    `Phone / WhatsApp: ${data.customerPhone || 'Not specified'}`,
    `Email:            ${data.customerEmail || 'Not specified'}`,
    data.specialRequests ? `Special Requests: ${sanitizeNonPriceText(data.specialRequests)}` : `Special Requests: None`,
    ``,
    `Please confirm room availability, verify parking/heating/meal options, and send your official quotation.`,
    ``,
    `Warm regards,`,
    `${data.customerName || 'Guest'}`,
    ``,
    `====================================================`,
    `MyTravelExpert — Bagdogra Operations Desk`,
    `Phone: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay} | Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`
  ];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * 3. Mountain Taxi Enquiry Template Formatter
 */
export function formatTaxiEnquiry(data: TaxiEnquiryData): FormattedEnquiry {
  const subject = `[MyTravelExpert Taxi Enquiry] Transfer: ${data.pickupLocation} to ${data.dropDestination} - ${data.customerName || 'Passenger'}`;

  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Transport Dispatch!*`,
    `I would like to request a mountain vehicle transfer quotation:`,
    ``,
    `• *Pickup Hub:* ${data.pickupLocation}`,
    `• *Drop Destination:* ${data.dropDestination}`,
    `• *Pickup Date:* ${data.pickupDate}`,
    `• *Pickup Time:* ${data.pickupTime}`,
    data.vehicleType ? `• *Vehicle Class:* ${data.vehicleType}` : null,
    `• *Passengers:* ${data.passengers} Passenger(s)`,
    data.luggageBags !== undefined ? `• *Luggage Bags:* ${data.luggageBags} Bag(s)` : null,
    data.estDistanceKm ? `• *Est. Distance:* ~${data.estDistanceKm} km` : null,
    data.estDurationHours ? `• *Est. Duration:* ~${data.estDurationHours} hours` : null,
    data.customerName ? `• *Customer Name:* ${data.customerName}` : null,
    data.customerPhone ? `• *Phone / WhatsApp:* ${data.customerPhone}` : null,
    data.customerEmail ? `• *Email:* ${data.customerEmail}` : null,
    data.specialRequests ? `• *Notes / Flight Details:* ${sanitizeNonPriceText(data.specialRequests)}` : null,
    ``,
    `Please confirm vehicle availability, syndicate permit clearances, and official route quotation.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  const emailLines = [
    `Dear MyTravelExpert Bagdogra Transport Dispatch,`,
    ``,
    `I would like to request an official route quotation and vehicle booking for mountain transfer:`,
    ``,
    `ROUTE & DISPATCH DETAILS:`,
    `----------------------------------------------------`,
    `Pickup Location:     ${data.pickupLocation}`,
    `Drop Destination:    ${data.dropDestination}`,
    `Date of Travel:      ${data.pickupDate}`,
    `Reporting Time:      ${data.pickupTime}`,
    `Preferred Fleet:     ${data.vehicleType || 'Mountain SUV / MUV'}`,
    `Passengers:          ${data.passengers}`,
    `Luggage Bags:        ${data.luggageBags ?? 'Standard'}`,
    data.estDistanceKm ? `Estimated Distance:  ~${data.estDistanceKm} km` : null,
    data.estDurationHours ? `Estimated Drive:     ~${data.estDurationHours} hours` : null,
    ``,
    `PASSENGER CONTACT:`,
    `----------------------------------------------------`,
    `Name:                ${data.customerName || 'Not specified'}`,
    `Phone / WhatsApp:    ${data.customerPhone || 'Not specified'}`,
    `Email:               ${data.customerEmail || 'Not specified'}`,
    data.specialRequests ? `Flight/Train Notes:  ${sanitizeNonPriceText(data.specialRequests)}` : `Notes:                None`,
    ``,
    `Kindly confirm driver assignment, highway/permit clearance, and total fare.`,
    ``,
    `Warm regards,`,
    `${data.customerName || 'Passenger'}`,
    ``,
    `====================================================`,
    `MyTravelExpert — Bagdogra Operations Desk`,
    `Phone: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay} | Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`
  ].filter(Boolean) as string[];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * 4. Custom Planner Enquiry Template Formatter
 */
export function formatPlannerEnquiry(data: PlannerEnquiryData): FormattedEnquiry {
  const subject = `[MyTravelExpert Custom Planner] Bespoke Itinerary: ${data.circuitTitle} - ${data.customerName || 'Traveller'}`;

  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Desk!*`,
    `I have designed a custom Himalayan journey using your Trip Planner:`,
    ``,
    `• *Circuit Plan:* ${data.circuitTitle}`,
    `• *Selected Regions:* ${data.selectedRegions.join(', ')}`,
    `• *Duration:* ${data.preferredDuration}`,
    `• *Travel Month / Season:* ${data.travelMonth || 'Upcoming Season'}`,
    `• *Party Size:* ${data.adults} Adults${data.children && data.children > 0 ? `, ${data.children} Children` : ''}`,
    `• *Stay Category:* ${data.stayPreference || 'Standard / Deluxe'}`,
    data.customerName ? `• *Customer Name:* ${data.customerName}` : null,
    data.customerPhone ? `• *Phone / WhatsApp:* ${data.customerPhone}` : null,
    data.customerEmail ? `• *Email:* ${data.customerEmail}` : null,
    data.specialRequests ? `• *Notes / Preferences:* ${sanitizeNonPriceText(data.specialRequests)}` : null,
    data.shortlistItems && data.shortlistItems.length > 0
      ? `• *Saved Highlights:* ${data.shortlistItems.map((i) => i.title).join('; ')}`
      : null,
    ``,
    `Please review my circuit, advise on inner line permits, and send an official tailored itinerary & quote.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  const emailLines = [
    `Dear MyTravelExpert Bagdogra Operations Desk,`,
    ``,
    `I would like to request an official consultation and quotation for a custom Himalayan itinerary:`,
    ``,
    `ITINERARY OUTLINE:`,
    `----------------------------------------------------`,
    `Circuit Title:       ${data.circuitTitle}`,
    `Regions Included:    ${data.selectedRegions.join(', ')}`,
    `Duration:            ${data.preferredDuration}`,
    `Season / Month:      ${data.travelMonth || 'Upcoming Season'}`,
    `Party Size:          ${data.adults} Adults${data.children && data.children > 0 ? `, ${data.children} Children` : ''}`,
    `Preferred Stays:     ${data.stayPreference || 'Standard / Deluxe'}`,
    data.shortlistItems && data.shortlistItems.length > 0
      ? `Saved Items:         ${data.shortlistItems.map((i) => i.title).join(', ')}`
      : null,
    ``,
    `TRAVELLER DETAILS:`,
    `----------------------------------------------------`,
    `Name:                ${data.customerName || 'Not specified'}`,
    `Phone / WhatsApp:    ${data.customerPhone || 'Not specified'}`,
    `Email:               ${data.customerEmail || 'Not specified'}`,
    data.specialRequests ? `Special Requests:    ${sanitizeNonPriceText(data.specialRequests)}` : `Special Requests:    None`,
    ``,
    `Please review road viability, permits (Sikkim / Bhutan), and provide an itemized quote.`,
    ``,
    `Warm regards,`,
    `${data.customerName || 'Prospective Traveller'}`,
    ``,
    `====================================================`,
    `MyTravelExpert — Bagdogra Operations Desk`,
    `Phone: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay} | Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`
  ].filter(Boolean) as string[];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * 5. General Contact Enquiry Template Formatter
 */
export function formatGeneralContact(data: GeneralContactData): FormattedEnquiry {
  const subject = `[MyTravelExpert Contact Desk] ${data.subject || 'General Himalayan Enquiry'} - ${data.fullName}`;

  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Operations Desk!*`,
    `I have a general enquiry from your website contact desk:`,
    ``,
    `• *Name:* ${data.fullName}`,
    `• *Email:* ${data.email}`,
    data.phone ? `• *Phone / WhatsApp:* ${data.phone}` : null,
    data.subject ? `• *Subject:* ${data.subject}` : null,
    ``,
    `*Message:*`,
    sanitizeNonPriceText(data.message),
    ``,
    `Please get back to me at your earliest convenience.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  const emailLines = [
    `Dear MyTravelExpert Bagdogra Desk,`,
    ``,
    `A customer enquiry has been submitted through the website contact desk:`,
    ``,
    `SENDER DETAILS:`,
    `----------------------------------------------------`,
    `Name:    ${data.fullName}`,
    `Email:   ${data.email}`,
    `Phone:   ${data.phone || 'Not provided'}`,
    `Subject: ${data.subject || 'General Enquiry'}`,
    ``,
    `MESSAGE:`,
    `----------------------------------------------------`,
    sanitizeNonPriceText(data.message),
    ``,
    `====================================================`,
    `MyTravelExpert — Corporate Office & Desk`,
    `Address: ${VERIFIED_BUSINESS_CONTACT.corporateOffice}`,
    `Phone: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay} | Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`
  ];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * 6. Shortlist Export Template Formatter
 */
export function formatShortlistExport(data: ShortlistExportData): FormattedEnquiry {
  const subject = `[MyTravelExpert Shortlist] Saved Himalayan Places (${data.items.length} items) - ${data.customerName || 'Traveller'}`;

  const waLines = [
    `*Namaste MyTravelExpert Bagdogra Desk!*`,
    `Here is my saved shortlist of Himalayan places from ${SITE_DOMAIN}:`,
    ``,
    ...data.items.map((item, idx) => `${idx + 1}. *${item.title}*${item.kind ? ` (${item.kind})` : ''}`),
    ``,
    data.customerName ? `• *Traveller Name:* ${data.customerName}` : null,
    data.customerPhone ? `• *Phone / WhatsApp:* ${data.customerPhone}` : null,
    ``,
    `Please help me combine these saved items into a seamless itinerary with custom quotation and permit support.`
  ].filter(Boolean);

  const waText = waLines.join('\n');

  const emailLines = [
    `Dear MyTravelExpert Bagdogra Operations Desk,`,
    ``,
    `Please find below my saved shortlist of Himalayan destinations, packages, and stays:`,
    ``,
    `SAVED SHORTLIST:`,
    `----------------------------------------------------`,
    ...data.items.map((item, idx) => `${idx + 1}. ${item.title}${item.kind ? ` [${item.kind}]` : ''}`),
    ``,
    `TRAVELLER CONTACT:`,
    `----------------------------------------------------`,
    `Name:  ${data.customerName || 'Not specified'}`,
    `Phone: ${data.customerPhone || 'Not specified'}`,
    `Email: ${data.customerEmail || 'Not specified'}`,
    ``,
    `Please suggest how these destinations and experiences can be combined into a curated journey.`,
    ``,
    `Warm regards,`,
    `${data.customerName || 'Traveller'}`,
    ``,
    `====================================================`,
    `MyTravelExpert — Bagdogra Operations Desk`,
    `Phone: ${VERIFIED_BUSINESS_CONTACT.phoneDisplay} | Email: ${VERIFIED_BUSINESS_CONTACT.businessEmail}`
  ];

  const emailBody = emailLines.join('\n');

  return {
    subject,
    bodyText: emailBody,
    whatsappUrl: buildDirectWhatsAppUrl(waText),
    mailtoUrl: buildBusinessEmailMailto({ subject, body: emailBody })
  };
}

/**
 * Direct WhatsApp Link Builder
 * Strictly uses verified number 918001247778
 */
export function buildDirectWhatsAppUrl(message: string): string {
  const base = VERIFIED_BUSINESS_CONTACT.whatsappBaseUrl;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Direct Business Email Mailto Builder
 * Strictly uses verified business email infomytravelexpert4306@gmail.com
 */
export function buildBusinessEmailMailto(options: {
  subject: string;
  body: string;
  to?: string;
  cc?: string;
}): string {
  const to = options.to || VERIFIED_BUSINESS_CONTACT.businessEmail;
  const params: string[] = [];
  if (options.subject) params.push(`subject=${encodeURIComponent(options.subject)}`);
  if (options.body) params.push(`body=${encodeURIComponent(options.body)}`);
  if (options.cc) params.push(`cc=${encodeURIComponent(options.cc)}`);

  return `mailto:${to}${params.length > 0 ? `?${params.join('&')}` : ''}`;
}

/**
 * Safe browser clipboard copy helper
 */
export async function copyEnquiryToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
