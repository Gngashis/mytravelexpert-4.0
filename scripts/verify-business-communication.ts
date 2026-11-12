import {
  VERIFIED_BUSINESS_CONTACT,
  formatPackageEnquiry,
  formatHotelEnquiry,
  formatTaxiEnquiry,
  formatPlannerEnquiry,
  formatGeneralContact,
  formatShortlistExport,
  buildDirectWhatsAppUrl,
  buildBusinessEmailMailto,
  sanitizeNonPriceText
} from '../src/services/businessCommunication';
import {
  containsDisallowedPriceMention,
  sanitizeChatbotResponse,
  validateEnquiryRequest
} from '../src/api/communicationContracts';

let failures = 0;
function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAIL: ${msg}`);
    failures++;
  } else {
    console.log(`✅ PASS: ${msg}`);
  }
}

console.log('--- TEST SUITE: Business Communication & Integration ---');

// 1. Contact Integrity Tests
assert(VERIFIED_BUSINESS_CONTACT.phoneDisplay === '+91 8001247778', 'Verified phone display is +91 8001247778');
assert(VERIFIED_BUSINESS_CONTACT.businessEmail === 'infomytravelexpert4306@gmail.com', 'Verified business email is infomytravelexpert4306@gmail.com');
assert(VERIFIED_BUSINESS_CONTACT.whatsappBaseUrl === 'https://wa.me/918001247778', 'WhatsApp base URL is https://wa.me/918001247778');

// 2. Package Enquiry Template Tests
const pkgEnq = formatPackageEnquiry({
  packageName: 'Sikkim Grand Circuit',
  destination: 'Gangtok, Lachen, Lachung, Pelling',
  duration: '5N/6D',
  travelDate: '2026-11-25',
  adults: 2,
  children: 1,
  stayTier: 'Deluxe Partner Stays',
  pickupHub: 'Bagdogra Airport (IXB)',
  customerName: 'Aarav Sharma',
  customerPhone: '+91 9876543210',
  customerEmail: 'aarav@example.com',
  specialRequests: 'Vegetarian meals and permit for Nathula Pass'
});

assert(pkgEnq.whatsappUrl.startsWith('https://wa.me/918001247778?text='), 'Package WhatsApp URL starts with correct base');
assert(pkgEnq.mailtoUrl.startsWith('mailto:infomytravelexpert4306@gmail.com?'), 'Package mailto starts with correct business email');
assert(pkgEnq.bodyText.includes('Sikkim Grand Circuit'), 'Email body contains package name');
assert(!pkgEnq.bodyText.includes('₹') && !pkgEnq.bodyText.includes('INR'), 'No package price mentioned in enquiry template');
assert(!containsDisallowedPriceMention(pkgEnq.bodyText), 'Policy check: package enquiry body has zero price violations');

// 3. Hotel Enquiry Template Tests
const hotelEnq = formatHotelEnquiry({
  hotelName: 'Hotel Kava Suites',
  roomType: 'Deluxe Mountain View',
  location: 'Namchi, South Sikkim',
  checkIn: '2026-12-01',
  checkOut: '2026-12-04',
  guests: 3,
  rooms: 1,
  customerName: 'Priya Sen',
  customerPhone: '+91 9876543211',
  specialRequests: 'Upper floor with Kanchenjunga view'
});
assert(hotelEnq.whatsappUrl.includes('Hotel%20Kava%20Suites'), 'Hotel WhatsApp URL includes hotel name');
assert(hotelEnq.bodyText.includes('Namchi, South Sikkim'), 'Hotel email body includes location');

// 4. Mountain Taxi Enquiry Template Tests
const taxiEnq = formatTaxiEnquiry({
  pickupLocation: 'Bagdogra Airport (IXB)',
  dropDestination: 'Gangtok MG Marg',
  pickupDate: '2026-11-20',
  pickupTime: '11:30 AM',
  vehicleType: 'Toyota Innova',
  passengers: 4,
  luggageBags: 3,
  estDistanceKm: 125,
  estDurationHours: 4.5,
  customerName: 'Vikram Mehta',
  customerPhone: '+91 9876543212'
});
assert(taxiEnq.whatsappUrl.includes('Bagdogra%20Airport'), 'Taxi WhatsApp URL includes pickup');
assert(taxiEnq.bodyText.includes('Toyota Innova'), 'Taxi email body includes vehicle class');

// 5. Policy Constraint: Disallowed Price Mentions in Marketing & Chatbot
assert(containsDisallowedPriceMention('Package starts at ₹7,500 per person'), 'Disallowed price mention detector caught ₹7,500');
assert(containsDisallowedPriceMention('The price is 15000 INR'), 'Disallowed price mention detector caught 15000 INR');
assert(!containsDisallowedPriceMention('We offer tailored quotations based on permit clearances and party size'), 'Valid non-price text passes check');

const sanitizedReply = sanitizeChatbotResponse('The price of Sikkim tour is ₹10,500');
assert(!sanitizedReply.includes('₹10,500'), 'Sanitized chatbot response replaced price leak');
assert(sanitizedReply.includes('Bagdogra operations desk'), 'Sanitized chatbot response refers to Bagdogra desk');
assert(sanitizedReply.includes(VERIFIED_BUSINESS_CONTACT.phoneDisplay), 'Sanitized chatbot response contains verified desk phone');

// 6. API Request Validation
const validReq = validateEnquiryRequest({
  category: 'package',
  customer: {
    name: 'Rohan Gupta',
    phone: '9876543210',
    email: 'rohan@example.com'
  },
  details: {
    titleOrItem: 'Darjeeling Explorer'
  }
});
assert(validReq.valid === true, 'Valid enquiry request accepted by validator');

const invalidReq = validateEnquiryRequest({
  category: 'package',
  customer: {
    name: '',
    phone: '123'
  },
  details: {}
});
assert(invalidReq.valid === false && invalidReq.errors.length > 0, 'Invalid enquiry request rejected with descriptive errors');

console.log('-------------------------------------------------------');
if (failures === 0) {
  console.log('🎉 ALL BUSINESS COMMUNICATION TESTS PASSED (0 failures)!');
  process.exit(0);
} else {
  console.error(`💥 ${failures} TEST(S) FAILED!`);
  process.exit(1);
}
