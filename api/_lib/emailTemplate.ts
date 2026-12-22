/**
 * MyTravelExpert — Transactional Lead Notification Email Template
 * Path: api/_lib/emailTemplate.ts
 *
 * Generates responsive, accessible HTML and plain-text emails for Resend:
 * - High-contrast Himalayan brand palette (#0F2922, #0D7A6F, #D96B27)
 * - Clear visual hierarchy with reference number badge
 * - Zero pricing invariant preserved
 * - Actionable links for immediate operations desk response
 */

import { escapeHtml } from './security.js';

export interface EmailTemplateData {
  referenceNumber: string;
  enquiryType: string;
  customerName: string;
  phone: string;
  email?: string;
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults?: number;
  children?: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
  receivedAt: string;
}

export function generateNotificationEmailHtml(data: EmailTemplateData): string {
  const phoneDigits = String(data.phone || '').replace(/\D/g, '');
  const waCustomerLink = phoneDigits ? `https://wa.me/${phoneDigits}` : null;
  const safeRef = escapeHtml(data.referenceNumber);
  const safeType = escapeHtml(String(data.enquiryType || 'general').toUpperCase());
  const safeName = escapeHtml(data.customerName);
  const safePhone = escapeHtml(data.phone || 'Not provided');
  const safeEmail = data.email ? escapeHtml(data.email) : '';
  const safeItem = escapeHtml(data.itemTitle || data.destination || 'Eastern Himalayas Custom Circuit');
  const safeDuration = escapeHtml(data.duration || 'Custom Duration');
  const safeDate = escapeHtml(data.travelDate || 'Flexible / To be confirmed');
  const safePickup = data.pickupHub ? escapeHtml(data.pickupHub) : '';
  const safeHotelTier = data.hotelTier ? escapeHtml(data.hotelTier) : '';
  const safeRequests = data.specialRequests ? escapeHtml(data.specialRequests) : '';
  const safeReceived = escapeHtml(data.receivedAt);
  const replyMailLink = data.email
    ? `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(`MyTravelExpert Enquiry ${data.referenceNumber}`)}`
    : null;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Himalayan Lead: ${safeRef}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F7F5F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #14211D;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F7F5F0; padding: 24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; border: 1px solid #E2DBD0; box-shadow: 0 10px 30px rgba(15, 41, 34, 0.08);">
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #0F2922; padding: 28px 32px; border-bottom: 3px solid #D96B27;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="font-family: 'JetBrains Mono', monospace, Courier; font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #D96B27; font-weight: 700; display: block; margin-bottom: 6px;">
                      BAGDOGRA OPERATIONS DESK · NEW LEAD
                    </span>
                    <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #FBF9F4; line-height: 1.2;">
                      Customer Travel Enquiry
                    </h1>
                  </td>
                  <td align="right" valign="top">
                    <span style="background-color: #0D7A6F; color: #FFFFFF; font-family: 'JetBrains Mono', monospace, Courier; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 12px; display: inline-block;">
                      ${safeRef}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Summary Highlights -->
          <tr>
            <td style="padding: 24px 32px 16px;">
              <div style="background-color: #F3FAF7; border-left: 4px solid #0D7A6F; padding: 14px 18px; border-radius: 8px; margin-bottom: 20px;">
                <p style="margin: 0; font-size: 15px; font-weight: 600; color: #0F2922;">
                  ${safeItem}
                </p>
                <p style="margin: 4px 0 0; font-size: 13px; color: #0D7A6F; font-family: 'JetBrains Mono', monospace, Courier;">
                  Type: ${safeType} · ${safeDuration}
                </p>
              </div>

              <!-- Customer Contact Details Table -->
              <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #0F2922; margin: 0 0 12px; font-weight: 700;">
                Guest Contact Coordinates
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 24px; font-size: 14px;">
                <tr>
                  <td style="padding: 8px 0; color: #667085; width: 140px;">Customer Name:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #14211D;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Phone / WhatsApp:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #0D7A6F;">
                    ${phoneDigits ? `<a href="tel:${escapeHtml(phoneDigits)}" style="color: #0D7A6F; text-decoration: none;">${safePhone}</a>` : safePhone}
                  </td>
                </tr>
                ${safeEmail ? `
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Email Address:</td>
                  <td style="padding: 8px 0; color: #14211D;">
                    <a href="mailto:${encodeURIComponent(data.email || '')}" style="color: #0D7A6F; text-decoration: none;">${safeEmail}</a>
                  </td>
                </tr>` : ''}
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Submission Time:</td>
                  <td style="padding: 8px 0; font-family: 'JetBrains Mono', monospace, Courier; font-size: 12px; color: #667085;">${safeReceived}</td>
                </tr>
              </table>

              <!-- Journey Parameters Table -->
              <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #0F2922; margin: 0 0 12px; font-weight: 700;">
                Itinerary & Booking Parameters
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 20px; font-size: 14px;">
                <tr>
                  <td style="padding: 8px 0; color: #667085; width: 140px;">Travel Date:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #14211D;">${safeDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Party Count:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #14211D;">${Number(data.adults) || 2} Adults${data.children ? `, ${Number(data.children)} Children` : ''}</td>
                </tr>
                ${safePickup ? `
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Pickup Hub:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #14211D;">${safePickup}</td>
                </tr>` : ''}
                ${safeHotelTier ? `
                <tr>
                  <td style="padding: 8px 0; color: #667085;">Stay Tier:</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #14211D;">${safeHotelTier}</td>
                </tr>` : ''}
              </table>

              <!-- Guest Notes -->
              ${safeRequests ? `
              <div style="background-color: #F8F7F4; border: 1px solid #E2DBD0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
                <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #667085; font-weight: 700; display: block; margin-bottom: 6px;">
                  Customer Notes & Special Requests:
                </span>
                <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #14211D; white-space: pre-wrap;">${safeRequests}</p>
              </div>` : ''}

              <!-- Immediate Action Buttons -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top: 16px;">
                <tr>
                  ${waCustomerLink ? `
                  <td align="center" style="padding-right: 8px;">
                    <a href="${waCustomerLink}" target="_blank" style="display: block; background-color: #0D7A6F; color: #FFFFFF; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 20px; border-radius: 30px; text-align: center;">
                      Chat with Customer on WhatsApp
                    </a>
                  </td>` : ''}
                  ${replyMailLink ? `
                  <td align="center" style="padding-left: 8px;">
                    <a href="${replyMailLink}" style="display: block; background-color: #0F2922; color: #FFFFFF; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 20px; border-radius: 30px; text-align: center;">
                      Reply by Email
                    </a>
                  </td>` : ''}
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8F7F4; padding: 20px 32px; border-top: 1px solid #E2DBD0; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #667085; line-height: 1.4;">
                <strong>MyTravelExpert Bagdogra Operations Desk</strong><br>
                Near Bagdogra Airport (IXB), Siliguri, Darjeeling District, West Bengal 734014<br>
                Helpline: +91 8001247778 · infomytravelexpert4306@gmail.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function generateNotificationEmailText(data: EmailTemplateData): string {
  return `================================================================
NEW HIMALAYAN TRAVEL ENQUIRY · BAGDOGRA OPERATIONS DESK
Reference: ${data.referenceNumber}
================================================================

Item / Circuit: ${data.itemTitle || data.destination || 'Eastern Himalayas Custom Circuit'}
Enquiry Type:   ${data.enquiryType.toUpperCase()}
Duration:       ${data.duration || 'Custom'}

CUSTOMER DETAILS:
- Name:         ${data.customerName}
- Phone:        ${data.phone}
${data.email ? `- Email:        ${data.email}\n` : ''}- Received:     ${data.receivedAt}

ITINERARY PARAMETERS:
- Travel Date:  ${data.travelDate || 'Flexible / To be confirmed'}
- Travellers:   ${data.adults || 2} Adults${data.children ? `, ${data.children} Children` : ''}
${data.pickupHub ? `- Pickup Hub:   ${data.pickupHub}\n` : ''}${data.hotelTier ? `- Stay Tier:    ${data.hotelTier}\n` : ''}
${data.specialRequests ? `CUSTOMER NOTES:\n${data.specialRequests}\n\n` : ''}
QUICK ACTIONS:
- WhatsApp Customer: https://wa.me/${data.phone.replace(/\D/g, '')}
${data.email ? `- Email Customer:    mailto:${data.email}\n` : ''}
================================================================
MyTravelExpert Bagdogra Operations Desk (+91 8001247778)
`;
}
