/**
 * MyTravelExpert — Legacy Lead Webhook Alias
 * Route: /api/lead-webhook
 *
 * Preserved for backward compatibility. Delegates to the centralized
 * enquiry handler (/api/enquiry).
 */

import enquiryHandler from './enquiry.js';

export default async function handler(req: any, res?: any) {
  return enquiryHandler(req, res);
}
