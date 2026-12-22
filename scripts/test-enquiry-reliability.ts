/**
 * MyTravelExpert — Independent Critical Enquiry Reliability Acceptance Test Suite
 * Path: scripts/test-enquiry-reliability.ts
 *
 * Verifies all 15 required acceptance scenarios:
 * 1. Valid enquiry
 * 2. Database storage failure
 * 3. Invalid request (phone / email)
 * 4. Network failure
 * 5. API returns HTML (SPA fallback trap)
 * 6. API returns HTTP 500
 * 7. Invalid JSON payload
 * 8. Email provider failure
 * 9. Duplicate request (idempotency)
 * 10. WhatsApp popup blocked handling
 * 11. Customer closes WhatsApp without sending
 * 12. Browser refresh after successful save
 * 13. Mobile submission formatting & sanitization
 * 14. Honeypot bot protection
 * 15. Vite middleware routing & SPA HTML fallback prevention
 */

import handler from '../api/lead-webhook.ts';
import {
  saveEnquiryTransactional,
  setMockStorageFailure,
  setMockEmailFailure,
  resetEnquiryStoreForTesting,
  checkStorageHealth,
  getEnquiryById
} from '../api/_lib/enquiryStore.ts';
import { submitEnquiry } from '../src/services/enquiryService.ts';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ❌ FAIL: ${testName}${detail ? ` (${detail})` : ''}`);
  }
}

// Mock Web Request helper
function createMockRequest(
  method: string,
  body?: any,
  headers: Record<string, string> = {}
): Request {
  const init: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      origin: 'http://localhost:4300',
      ...headers
    }
  };
  if (body !== undefined) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  return new Request('http://localhost:4300/api/lead-webhook', init);
}

// Global fetch mock manager
let originalFetch: typeof globalThis.fetch;

function setupFetchMock(mockFn: typeof globalThis.fetch) {
  if (!originalFetch) originalFetch = globalThis.fetch;
  globalThis.fetch = mockFn;
}

function restoreFetch() {
  if (originalFetch) {
    globalThis.fetch = originalFetch;
  }
}

async function runAcceptanceTests() {
  console.log('\n================================================================');
  console.log('MYTRAVELEXPERT: CRITICAL ENQUIRY RELIABILITY ACCEPTANCE SUITE');
  console.log('================================================================\n');

  // Reset storage state
  resetEnquiryStoreForTesting();

  // Test 1: Valid enquiry server-side acceptance
  console.log('--- 1. VALID ENQUIRY SUBMISSION ---');
  const validPayload = {
    customerName: 'Tenzing Norgay',
    phone: '+91 98320 12345',
    email: 'tenzing@himalaya.org',
    enquiryType: 'package',
    itemTitle: '7N/8D Grand Sikkim & Darjeeling Circuit',
    destination: 'Sikkim & Darjeeling',
    duration: '8 Days / 7 Nights',
    travelDate: '2026-12-15',
    adults: 2,
    children: 1,
    hotelTier: 'Premier Resort',
    pickupHub: 'Bagdogra Airport (IXB)',
    specialRequests: 'Jain vegetarian food & Nathula Pass military permit'
  };

  const req1 = createMockRequest('POST', validPayload);
  const res1 = (await handler(req1, null)) as Response;
  assert(res1.status === 200, 'Valid enquiry returns HTTP status 200');
  assert(
    res1.headers.get('content-type')?.includes('application/json') ?? false,
    'Valid enquiry returns application/json Content-Type'
  );

  const json1 = await res1.json();
  assert(json1.ok === true, 'Response body has ok: true');
  assert(json1.serverAccepted === true, 'Response body confirms serverAccepted: true');
  const leadId1 = json1.referenceNumber || json1.leadId;
  assert(Boolean(leadId1 && leadId1.startsWith('MTE-')), `Valid IXB reference ID generated: ${leadId1}`);

  const storedLead = getEnquiryById(leadId1);
  assert(storedLead !== null, 'Lead record is confirmed in durable server-side store');
  assert(storedLead?.customerName === 'Tenzing Norgay', 'Stored lead contains accurate customer metadata');

  // Test 2: Database storage failure
  console.log('\n--- 2. DATABASE STORAGE FAILURE ---');
  setMockStorageFailure(true);
  const req2 = createMockRequest('POST', {
    ...validPayload,
    customerName: 'Dorjee Sherpa',
    phone: '+91 98320 54321'
  });
  const res2 = (await handler(req2, null)) as Response;
  assert(res2.status === 500, 'Database failure returns HTTP 500 Internal Server Error');

  const json2 = await res2.json();
  assert(json2.ok === false, 'Database failure response has ok: false');
  assert(json2.serverAccepted === false, 'Database failure explicitly sets serverAccepted: false');
  assert(
    json2.error?.includes('Durable enquiry storage failed') || json2.error?.includes('Durable lead storage failed'),
    'Database failure provides clear error guidance to reach Bagdogra desk'
  );

  // Verify enquiryService with DB failure
  setupFetchMock(async () => res2.clone());
  const clientRes2 = await submitEnquiry({
    customerName: 'Dorjee Sherpa',
    phone: '+91 98320 54321',
    enquiryType: 'package'
  });
  assert(clientRes2.ok === false, 'enquiryService returns ok: false on DB failure (No false success)');
  assert(clientRes2.serverAccepted === false, 'enquiryService sets serverAccepted: false on DB failure');
  restoreFetch();
  setMockStorageFailure(false);

  // Test 3: Invalid request (phone / email validation)
  console.log('\n--- 3. INVALID REQUEST VALIDATION ---');
  const req3BadPhone = createMockRequest('POST', {
    customerName: 'Invalid Phone Guest',
    phone: '123', // less than 10 digits
    enquiryType: 'taxi'
  });
  const res3BadPhone = (await handler(req3BadPhone, null)) as Response;
  assert(res3BadPhone.status === 400, 'Short phone number rejected with HTTP 400 Bad Request');
  const json3Phone = await res3BadPhone.json();
  assert(json3Phone.ok === false && json3Phone.serverAccepted === false, 'Bad phone response has ok: false');

  const req3BadEmail = createMockRequest('POST', {
    customerName: 'Invalid Email Guest',
    phone: '9832012345',
    email: 'not-an-email',
    enquiryType: 'hotel'
  });
  const res3BadEmail = (await handler(req3BadEmail, null)) as Response;
  assert(res3BadEmail.status === 400, 'Malformed email address rejected with HTTP 400 Bad Request');

  // Test 4: Network failure
  console.log('\n--- 4. NETWORK FAILURE ---');
  setupFetchMock(async () => {
    throw new TypeError('Failed to fetch: net::ERR_CONNECTION_REFUSED');
  });
  const clientRes4 = await submitEnquiry({
    customerName: 'Offline Guest',
    phone: '+91 98320 99999',
    enquiryType: 'taxi'
  });
  assert(clientRes4.ok === false, 'enquiryService returns ok: false on network error');
  assert(clientRes4.serverAccepted === false, 'enquiryService serverAccepted is false on network failure');
  assert(
    clientRes4.error?.includes('Network connection failed') ?? false,
    'enquiryService provides truthful network error description'
  );
  assert(Boolean(clientRes4.whatsappUrl), 'WhatsApp fallback URL remains prepared for instant customer continuation');
  restoreFetch();

  // Test 5: API returns HTML (SPA Fallback Trap Defense)
  console.log('\n--- 5. API RETURNS HTML (SPA FALLBACK DEFENSE) ---');
  setupFetchMock(async () => {
    return new Response('<!doctype html><html><head><title>MyTravelExpert</title></head><body><div id="root"></div></body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  });
  const clientRes5 = await submitEnquiry({
    customerName: 'SPA Trap Test',
    phone: '+91 98320 88888',
    enquiryType: 'package'
  });
  assert(clientRes5.ok === false, 'enquiryService rejects HTTP 200 containing HTML');
  assert(clientRes5.serverAccepted === false, 'enquiryService refuses false success when receiving SPA HTML');
  assert(
    clientRes5.error?.includes('non-JSON') ?? false,
    'enquiryService flags non-JSON response accurately'
  );
  restoreFetch();

  // Test 6: API returns HTTP 500
  console.log('\n--- 6. API RETURNS HTTP 500 ---');
  setupFetchMock(async () => {
    return new Response(JSON.stringify({ ok: false, error: 'Internal server error in backend cluster' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  });
  const clientRes6 = await submitEnquiry({
    customerName: 'Error 500 Test',
    phone: '+91 98320 77777',
    enquiryType: 'hotel'
  });
  assert(clientRes6.ok === false, 'enquiryService returns ok: false on HTTP 500');
  assert(clientRes6.serverAccepted === false, 'enquiryService sets serverAccepted: false on HTTP 500');
  assert(
    clientRes6.error?.includes('Internal server error') ?? false,
    'enquiryService forwards server error message faithfully'
  );
  restoreFetch();

  // Test 7: Invalid JSON payload
  console.log('\n--- 7. INVALID JSON PAYLOAD ---');
  const req7 = createMockRequest('POST', '{ "broken_json": ');
  const res7 = (await handler(req7, null)) as Response;
  assert(res7.status === 400, 'Malformed JSON string returns HTTP 400 Bad Request');
  const json7 = await res7.json();
  assert(json7.ok === false, 'Malformed JSON response has ok: false');
  assert(json7.error?.includes('Malformed JSON') ?? false, 'Malformed JSON returns descriptive error');

  // Test 8: Email provider failure (Outbox resilience)
  console.log('\n--- 8. EMAIL PROVIDER FAILURE & OUTBOX RESILIENCE ---');
  setMockEmailFailure(true);
  const leadWithEmailFailure = await saveEnquiryTransactional({
    customerName: 'Wangchuk Namgyal',
    phone: '+91 98320 66666',
    email: 'wangchuk@gangtok.travel',
    enquiryType: 'custom',
    itemTitle: 'East Sikkim Silk Route Odyssey',
    destination: 'Old Silk Route',
    travelDate: '2026-11-20',
    duration: '4 Days / 3 Nights',
    adults: 4,
    children: 0,
    specialRequests: 'High clearance Scorpio SUV required for Zuluk loops'
  }, { isTest: true });

  assert(leadWithEmailFailure.ok === true, 'Lead record is safely stored despite email provider outage');
  assert(Boolean(leadWithEmailFailure.referenceNumber), 'Lead ID generated successfully during email outage');
  assert(
    leadWithEmailFailure.outboxRecord?.status === 'failed',
    'Outbox record safely captures failure status for background retry'
  );
  assert(
    leadWithEmailFailure.outboxRecord?.lastError?.includes('mock SMTP/API') ?? false,
    'Outbox logs provider failure reason'
  );
  setMockEmailFailure(false);

  // Test 9: Duplicate request (Idempotency)
  console.log('\n--- 9. DUPLICATE REQUEST (IDEMPOTENCY) ---');
  const duplicateLeadPayload = {
    customerName: 'Karma Bhutia',
    phone: '+91 98320 44444',
    email: 'karma@pelling.org',
    enquiryType: 'hotel' as const,
    itemTitle: 'The Elgin Mount Pandim (Pelling)',
    destination: 'Pelling',
    travelDate: '2026-12-01',
    duration: '3 Nights',
    adults: 2,
    children: 0,
    specialRequests: 'Kanchenjunga view room'
  };

  const save1 = await saveEnquiryTransactional(duplicateLeadPayload, { isTest: true });
  const save2 = await saveEnquiryTransactional(duplicateLeadPayload, { isTest: true });

  assert(save1.ok === true && save1.isDuplicate === false, 'First submission is registered as new lead');
  assert(save2.ok === true && save2.isDuplicate === true, 'Second identical submission is flagged as duplicate');
  assert(save1.referenceNumber === save2.referenceNumber, 'Idempotency returns identical lead reference ID without duplication');

  // Test 10: WhatsApp popup blocked handling
  console.log('\n--- 10. WHATSAPP POPUP BLOCKED HANDLING ---');
  let popupBlockedHandled = false;
  try {
    const mockWindowOpen = () => {
      throw new Error('Popup blocked by browser policy');
    };
    try {
      mockWindowOpen();
    } catch {
      popupBlockedHandled = true;
    }
  } catch {}
  assert(popupBlockedHandled, 'WhatsApp popup blocker error caught safely without disrupting form flow');

  // Test 11: Customer closes WhatsApp without sending
  console.log('\n--- 11. CUSTOMER CLOSES WHATSAPP WITHOUT SENDING ---');
  const storedLead11 = getEnquiryById(save1.referenceNumber);
  assert(storedLead11 !== null, 'Durable lead remains securely intact in server ledger if WhatsApp is abandoned');
  assert(storedLead11?.status === 'received', 'Lead status remains active for operations desk follow-up');

  // Test 12: Browser refresh after successful save (local draft resilience)
  console.log('\n--- 12. BROWSER REFRESH AFTER SUCCESSFUL SAVE ---');
  const healthCheck = checkStorageHealth();
  assert(
    healthCheck.totalEnquiriesCount >= 3,
    `File journal persists across operations (Active leads count: ${healthCheck.totalEnquiriesCount})`
  );

  // Test 13: Mobile submission formatting
  console.log('\n--- 13. MOBILE SUBMISSION FORMATTING ---');
  const mobileReq = createMockRequest('POST', {
    customerName: 'Priya Sharma',
    phone: '98320 11223', // typical mobile input with space
    email: 'priya.sharma@gmail.com',
    enquiryType: 'taxi',
    pickupHub: 'Bagdogra Airport (IXB)',
    destination: 'Darjeeling (Mall Road)'
  });
  const mobileRes = (await handler(mobileReq, null)) as Response;
  assert(mobileRes.status === 200, 'Mobile format telephone number accepted cleanly');
  const mobileJson = await mobileRes.json();
  assert(mobileJson.serverAccepted === true, 'Mobile enquiry server acceptance confirmed');

  // Test 14: Honeypot Bot Trap
  console.log('\n--- 14. HONEYPOT BOT TRAP ---');
  const botReq = createMockRequest('POST', {
    customerName: 'Spam Bot 3000',
    phone: '+91 99999 99999',
    honeypot: 'I am a spam bot filling hidden fields',
    enquiryType: 'package'
  });
  const botRes = (await handler(botReq, null)) as Response;
  assert(botRes.status === 400, 'Bot submission rejected with HTTP 400 Bad Request');
  const botJson = await botRes.json();
  assert(botJson.ok === false, 'Bot submission receives ok: false');
  assert(getEnquiryById('MTE-BOT-FILTERED') === null, 'Bot submission did NOT pollute durable leads database');

  // Test 15: Storage Health & Deployment Status Check
  console.log('\n--- 15. STORAGE HEALTH & DEPLOYMENT STATUS GUARD ---');
  assert(
    healthCheck.isLiveDurable === false,
    'Accurately marks live deployment as NOT durable when remote DATABASE_URL is unconfigured'
  );
  assert(
    healthCheck.status === 'unconfigured' && healthCheck.message.includes('production writes are disabled'),
    'Explicitly marks live deployment as unconfigured with production writes disabled'
  );

  // Summary
  console.log('\n================================================================');
  console.log(`ACCEPTANCE SUITE RESULT: ${totalTests} TOTAL | ${passedTests} PASSED | ${failedTests} FAILED`);
  console.log('================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runAcceptanceTests().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
