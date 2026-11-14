/**
 * MyTravelExpert — Official Eastern Himalayan & Bhutan Permit Regulations
 * Path: src/data/verifiedPermits.ts
 *
 * Sourced directly from official government authorities:
 * - Home Department, Government of Sikkim (sikkimtourism.gov.in / sikkim.gov.in)
 * - Ministry of Home Affairs, Bureau of Immigration (indianfrro.gov.in)
 * - Department of Tourism, Royal Government of Bhutan (bhutan.travel / immi.gov.bt)
 *
 * Current as of November 2026.
 */

export interface PermitRule {
  territory: 'Sikkim' | 'Bhutan' | 'Arunachal Pradesh' | 'Meghalaya';
  zone: string;
  applicantType: 'Indian National' | 'Foreign National' | 'All';
  permitRequired: boolean;
  permitName: string;
  allowedAreas: string[];
  restrictedAreas: string[];
  validIdDocuments: string[];
  invalidIdDocuments: string[];
  scheduleNotes: string;
  processingTime: string;
  deskAssistance: string;
}

export const OFFICIAL_PERMIT_RULES: PermitRule[] = [
  {
    territory: 'Sikkim',
    zone: 'East Sikkim & North Sikkim Protected Areas',
    applicantType: 'Indian National',
    permitRequired: true,
    permitName: 'Protected Area Permit (PAP)',
    allowedAreas: ['Nathula Pass', 'Tsomgo (Changu) Lake', 'Baba Mandir', 'Lachen', 'Lachung', 'Yumthang Valley', 'Zero Point', 'Gurudongmar Lake', 'Zuluk Old Silk Route'],
    restrictedAreas: ['Restricted military forward posts beyond Zero Point & Baba Mandir'],
    validIdDocuments: ['Voter ID Card (EPIC)', 'Valid Indian Passport', 'Driving License', 'Central/State Government Employee Photo ID'],
    invalidIdDocuments: ['Aadhaar Card (Not accepted for PAP border processing by military checkpoints)', 'PAN Card', 'Student ID Card'],
    scheduleNotes: 'Nathula Pass is closed on Mondays for road maintenance and border protocol. Open Tuesday through Sunday.',
    processingTime: '24 hours prior to travel date via Bagdogra desk with 2 passport photos and verified ID copy.',
    deskAssistance: 'MyTravelExpert Bagdogra Ground Desk processes all PAP applications directly through Sikkim Police & Tourism Department.'
  },
  {
    territory: 'Sikkim',
    zone: 'All Sikkim (Entry & Trekking)',
    applicantType: 'Foreign National',
    permitRequired: true,
    permitName: 'Restricted Area Permit (RAP) / Formerly ILP',
    allowedAreas: ['Gangtok', 'Rumtek', 'Phodong', 'Pelling', 'Yuksam', 'Tashiding', 'Tsomgo Lake (in groups of 2+ through registered travel agent)'],
    restrictedAreas: ['Nathula Pass (Strictly closed to all foreign nationals)', 'Gurudongmar Lake (Strictly closed to foreign nationals; Yumthang allowed with PAP)'],
    validIdDocuments: ['Original Passport with valid Indian Visa or OCI Card', 'Two passport-sized photographs'],
    invalidIdDocuments: ['National ID cards without passport', 'Photocopies without original'],
    scheduleNotes: 'RAP is issued free of charge at border checkpoints (Melli, Rangpo) or online via Su-Swagatam (indianfrro.gov.in). Valid for 30 days.',
    processingTime: 'Instant at Rangpo/Melli checkpost with Bagdogra guide escort, or 48h online.',
    deskAssistance: 'Complete registration assistance at Rangpo Foreigners Registration Office (FRO) included with all private transfers.'
  },
  {
    territory: 'Bhutan',
    zone: 'Kingdom of Bhutan (Western & Central Dzongkhags)',
    applicantType: 'Indian National',
    permitRequired: true,
    permitName: 'Bhutan Entry Permit & Sustainable Development Fee (SDF)',
    allowedAreas: ['Phuentsholing', 'Thimphu', 'Paro', 'Punakha', 'Wangdue', 'Haa Valley', 'Dochula Pass'],
    restrictedAreas: ['Protected sacred alpine peaks and high-altitude border passes'],
    validIdDocuments: ['Valid Indian Passport (minimum 6 months validity)', 'Original Voter ID Card (Election Commission of India)', 'Birth Certificate in English for children under 18'],
    invalidIdDocuments: ['Aadhaar Card', 'Driving License', 'PAN Card', 'Ration Card'],
    scheduleNotes: 'Sustainable Development Fee (SDF) of INR/Nu 1,200 per night per adult is payable. Children 6–12 receive 50% discount (Nu 600); children under 6 are exempt. 24-hour waiver in Phuentsholing.',
    processingTime: 'Processed online in advance (3–5 working days) or at Phuentsholing pedestrian terminal immigration.',
    deskAssistance: 'Bagdogra desk arranges complete advance online permit clearance, hotel e-vouchers, and licensed Bhutanese guide.'
  },
  {
    territory: 'Bhutan',
    zone: 'Kingdom of Bhutan',
    applicantType: 'Foreign National',
    permitRequired: true,
    permitName: 'Tourist Visa & Sustainable Development Fee (SDF)',
    allowedAreas: ['Thimphu', 'Paro', 'Punakha', 'Phobjikha', 'Bumthang'],
    restrictedAreas: ['Off-trail climbing peaks'],
    validIdDocuments: ['Original Passport with minimum 6 months validity'],
    invalidIdDocuments: ['National ID cards'],
    scheduleNotes: 'SDF of USD 100 per person per night (valid through Dec 2029) + USD 40 visa processing fee. Must be accompanied by a licensed tour guide.',
    processingTime: '5–7 working days online prior to arrival.',
    deskAssistance: 'Authorized cross-border coordination with verified Bhutanese destination partners.'
  }
];

export const IXB_ARRIVAL_GUIDANCE = {
  airport: 'Bagdogra International Airport (IXB)',
  railwayHub: 'New Jalpaiguri Junction (NJP)',
  recommendedBufferMinutes: 90,
  monsoonBufferMinutes: 120,
  mountainTravelWindow: 'Best departure window from Bagdogra to Darjeeling / Gangtok is between 8:00 AM and 2:00 PM to avoid evening fog on Rohini & Teesta gorges.',
  deskLocation: 'Bhujiapani, M.E.S. Colony, Bagdogra (3.5 km from terminal)',
  deskPhone: '+91 8001247778'
};
