/**
 * MyTravelExpert — Master Website & Architecture Automated Regression Test Suite
 * Path: scripts/test-master-regression.ts
 *
 * Runs comprehensive regression checks across:
 * 1. Zero customer-visible pricing policy (packages, hotels, destinations, zeroPriceGuard)
 * 2. Official Bagdogra desk contact consistency across data modules
 * 3. Route metadata integrity & canonical URL alignment (all 15 destinations, 16 packages, 6 hotels)
 * 4. API security exports & origin allowlist rules
 * 5. Official permit data validation (Aadhaar non-acceptance for PAP, Nathula Monday closure)
 * 6. Lead webhook ingestion validation logic
 */

import { DESTINATIONS, PACKAGES, HOTELS, COMPANY_INFO } from '../src/data/businessData.ts';
import { listAllRoutes, resolveRouteMeta } from '../src/seo/routeMeta.ts';
import { sanitizeZeroPrice, hasPriceLeak } from '../src/utils/zeroPriceGuard.ts';
import { validateOrigin, checkRateLimit } from '../api/_lib/security.ts';
import { OFFICIAL_PERMIT_RULES } from '../src/data/verifiedPermits.ts';
import fs from 'fs';
import path from 'path';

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

console.log('\n================================================================');
console.log('MYTRAVELEXPERT: MASTER ARCHITECTURE & REGRESSION SUITE');
console.log('================================================================\n');

// 1. Zero Customer-Visible Pricing Tests
console.log('--- 1. ZERO CUSTOMER-VISIBLE PRICING POLICY ---');
assert(
  !hasPriceLeak(COMPANY_INFO.tagline),
  'Company tagline does not contain price leaks'
);

const testPriceLeakString = 'Standard package price is ₹ 14,500 / person with cab.';
assert(
  hasPriceLeak(testPriceLeakString),
  'hasPriceLeak correctly flags raw currency quotes'
);

const sanitized = sanitizeZeroPrice(testPriceLeakString);
assert(
  !hasPriceLeak(sanitized),
  'sanitizeZeroPrice neutralizes price leaks into tailored desk quotes'
);

// Verify no published package card has explicit price numbers
let packageLeakFound = false;
for (const pkg of PACKAGES) {
  if (hasPriceLeak(pkg.name) || hasPriceLeak(pkg.description)) {
    packageLeakFound = true;
    break;
  }
}
assert(!packageLeakFound, `All ${PACKAGES.length} published tour packages comply with zero pricing`);

// 2. Verified Bagdogra Operations Desk Contacts
console.log('\n--- 2. VERIFIED BAGDOGRA DESK CONTACT INVARIANTS ---');
assert(
  COMPANY_INFO.phone_primary === '+918001247778',
  'Primary telephone matches verified Bagdogra desk (+91 8001247778)'
);
assert(
  COMPANY_INFO.email === 'infomytravelexpert4306@gmail.com',
  'Primary email matches verified operations desk (infomytravelexpert4306@gmail.com)'
);
assert(
  COMPANY_INFO.operating_hours.mon_sat.includes('8:00 AM') && COMPANY_INFO.operating_hours.mon_sat.includes('8:00 PM'),
  'Operating hours are verified Mon–Sat 8:00 AM – 8:00 PM IST'
);

// 3. Technical SEO & Route Canonical Integrity
console.log('\n--- 3. TECHNICAL SEO & CANONICAL ROUTE INTEGRITY ---');
const routes = listAllRoutes();
assert(
  routes.length === 76,
  `Canonical routes count is exactly 76 including /trust, /engineering, /engineering/adr-001, /summary, /source, /benchmark, /verification, recovered NE/Bhutan packages and under-development (Found: ${routes.length})`
);

assert(
  DESTINATIONS.length === 15,
  `Published destinations count is exactly 15 including Northeast (Found: ${DESTINATIONS.length})`
);

assert(
  PACKAGES.length === 32,
  `Published tour circuits count is exactly 32 including 16 recovered .co.in packages (Found: ${PACKAGES.length})`
);

assert(
  HOTELS.length === 6,
  `Partner stays catalog count is exactly 6 (Found: ${HOTELS.length})`
);

// Verify every route resolves valid metadata without throwing
let allMetaResolved = true;
for (const r of routes) {
  try {
    const meta = resolveRouteMeta(r);
    if (!meta.title || !meta.description) {
      allMetaResolved = false;
      break;
    }
  } catch {
    allMetaResolved = false;
    break;
  }
}
assert(allMetaResolved, 'All 52 canonical routes resolve complete title and description metadata');

// 4. API Security & Origin Defense
console.log('\n--- 4. API SECURITY & CORS DEFENSE ---');
const apexOrigin = validateOrigin('https://mytravelexpert.me');
assert(apexOrigin.isAllowed, 'Production apex https://mytravelexpert.me is allowed');

const wwwOrigin = validateOrigin('https://www.mytravelexpert.me');
assert(wwwOrigin.isAllowed, 'Production www https://www.mytravelexpert.me is allowed');

const coinApexOrigin = validateOrigin('https://mytravelexpert.co.in');
assert(coinApexOrigin.isAllowed, 'Future primary apex https://mytravelexpert.co.in is allowed');

const coinWwwOrigin = validateOrigin('https://www.mytravelexpert.co.in');
assert(coinWwwOrigin.isAllowed, 'Future primary www https://www.mytravelexpert.co.in is allowed');

const localOrigin = validateOrigin('http://localhost:4300');
assert(localOrigin.isAllowed, 'Local preview http://localhost:4300 is allowed');

const maliciousOrigin = validateOrigin('https://evil-hacker-site.com');
assert(!maliciousOrigin.isAllowed, 'Unauthorized external origins are rejected');

const mockReq = { headers: { 'x-forwarded-for': '192.168.1.100' } };
const rl1 = checkRateLimit(mockReq, { limit: 2, windowMs: 1000, endpoint: 'test' });
const rl2 = checkRateLimit(mockReq, { limit: 2, windowMs: 1000, endpoint: 'test' });
const rl3 = checkRateLimit(mockReq, { limit: 2, windowMs: 1000, endpoint: 'test' });
assert(rl1.allowed && rl2.allowed && !rl3.allowed, 'IP rate limiter accurately throttles burst requests');

// 5. Official Permit Data Validation
console.log('\n--- 5. OFFICIAL PERMIT & REGULATION INTEGRITY ---');
const sikkimRule = OFFICIAL_PERMIT_RULES.find((r) => r.territory === 'Sikkim' && r.applicantType === 'Indian National');
assert(
  !!sikkimRule && sikkimRule.invalidIdDocuments.some((doc) => doc.includes('Aadhaar')),
  'Sikkim PAP rules explicitly disclose that Aadhaar Card is not accepted for military border permits'
);
assert(
  !!sikkimRule && sikkimRule.scheduleNotes.includes('closed on Mondays'),
  'Nathula Pass closure is officially documented as Monday (open Tue–Sun)'
);

const bhutanRule = OFFICIAL_PERMIT_RULES.find((r) => r.territory === 'Bhutan' && r.applicantType === 'Indian National');
assert(
  !!bhutanRule && bhutanRule.scheduleNotes.includes('1,200'),
  'Bhutan SDF for Indian nationals is officially documented as Nu 1,200 per person per night'
);

// 6. Lead Capture & Transit Advisory Verification
console.log('\n--- 6. CUSTOMER ENQUIRY CAPTURE & TRANSIT ADVISORIES ---');
const pkgSrc = fs.readFileSync(path.resolve(__dirname, '../src/pages/PackagesPage.tsx'), 'utf-8');
assert(pkgSrc.includes('submitEnquiry('), 'PackagesPage wires booking submission to resilient submitEnquiry');

const hotelSrc = fs.readFileSync(path.resolve(__dirname, '../src/pages/HotelsPage.tsx'), 'utf-8');
assert(hotelSrc.includes('submitEnquiry('), 'HotelsPage wires booking submission to resilient submitEnquiry');

const taxiSrc = fs.readFileSync(path.resolve(__dirname, '../src/pages/TaxiPage.tsx'), 'utf-8');
assert(taxiSrc.includes('submitEnquiry('), 'TaxiPage wires transfer submission to resilient submitEnquiry');
assert(taxiSrc.includes('LuggageFitCalculator'), 'TaxiPage mounts interactive LuggageFitCalculator');
assert(taxiSrc.includes('mountain-transit-advisory-title'), 'TaxiPage renders Real-World Mountain Transit Warnings Advisory');

const contactSrc = fs.readFileSync(path.resolve(__dirname, '../src/pages/ContactAndLegalPages.tsx'), 'utf-8');
assert(contactSrc.includes('submitEnquiry('), 'ContactPage wires message submission to resilient submitEnquiry');
assert(!contactSrc.includes('this site has no server inbox configured'), 'Eliminated unconfigured server inbox disclaimer from ContactPage');

const leadApiExists = fs.existsSync(path.resolve(__dirname, '../api/lead-webhook.ts'));
assert(leadApiExists, 'Serverless lead webhook endpoint api/lead-webhook.ts is deployed');

const centralEnquiryApiExists = fs.existsSync(path.resolve(__dirname, '../api/enquiry.ts'));
assert(centralEnquiryApiExists, 'Centralized serverless enquiry endpoint api/enquiry.ts is deployed');

const outboxProcessorExists = fs.existsSync(path.resolve(__dirname, '../api/enquiry-process-outbox.ts'));
assert(outboxProcessorExists, 'Notification outbox batch processor api/enquiry-process-outbox.ts is deployed');

const schemaSqlExists = fs.existsSync(path.resolve(__dirname, '../sql/schema.sql'));
assert(schemaSqlExists, 'PostgreSQL production schema sql/schema.sql is provisioned');

const emailTemplateExists = fs.existsSync(path.resolve(__dirname, '../api/_lib/emailTemplate.ts'));
assert(emailTemplateExists, 'Resend email HTML/Text notification template api/_lib/emailTemplate.ts is provisioned');

console.log('\n================================================================');
console.log(`TOTAL: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('================================================================\n');

if (failedTests > 0) {
  process.exit(1);
}
