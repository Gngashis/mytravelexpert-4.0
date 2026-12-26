import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_INFO, VERIFIED_POLICIES, buildWhatsAppUrl } from '../data/businessData';
import { GBP_MAPS_URL, GBP_REVIEW_URL, GBP_RATING_VALUE, GBP_REVIEW_COUNT } from '../data/verifiedReviews';
import { SITE_DOMAIN } from '../config/site';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';

const ENQUIRY_STEPS = [
  {
    step: 'Step 1 — Submission & Validation',
    detail:
      'Your enquiry is validated for required contact and travel fields and assigned a unique reference ID in the format MTE-YYMMDD-XXXXXXXX.'
  },
  {
    step: 'Step 2 — Operations Desk Routing',
    detail:
      'The Bagdogra (IXB) operations desk receives the request record and prepares an optional WhatsApp continuation link with your prefilled trip details.'
  },
  {
    step: 'Step 3 — Availability & Route Check',
    detail:
      'Desk staff verify vehicle availability, room category inventory, seasonal road conditions, and Sikkim/Bhutan permit requirements for your dates.'
  },
  {
    step: 'Step 4 — Written Itemized Quote (Response Window: Within 4 Business Hours)',
    detail:
      'During operating hours (Mon–Sat, 8:00 AM – 8:00 PM IST), you receive a written itemized quotation within 4 business hours. Enquiries received on Sunday or after 8:00 PM IST are answered by 12:00 PM IST on the next working day.'
  }
] as const;

const QUOTE_INCLUDED = [
  'Reserved private hill vehicle (as specified in the written quote) for airport/station transfers and sightseeing per the agreed itinerary',
  'Hotel accommodation for the stated number of nights and room category',
  'Meal plan explicitly stated in the written quotation (such as breakfast and dinner where specified)',
  'Bagdogra Airport (IXB) / NJP Railway Station pickup and drop when included in the package',
  'Desk coordination for Sikkim Inner Line / Protected Area Permits and Bhutan entry documentation'
] as const;

const QUOTE_EXCLUDED = [
  'Airfare, railway tickets, and any transit outside the quoted pickup and drop points',
  'Personal expenses including laundry, telephone calls, tips, room heaters where billed separately, and bottled beverages',
  'Monument entry fees, camera charges, ropeway tickets, river rafting, toy train tickets, and local guide fees unless itemized',
  'Travel and medical insurance covering high-altitude illness, trip cancellation, or baggage loss',
  'Statutory GST, Bhutan Sustainable Development Fee (Nu 1,200/night for Indian nationals), or special permit fees unless explicitly listed in the written quotation'
] as const;

export const TrustPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20">
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-4">
          <Breadcrumbs variant="dark" />
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E2B974]">
            Operations &amp; Consumer Disclosure
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
            Operator Details, Booking Terms &amp; Consumer Trust
          </h1>
          <p className="text-sm sm:text-base text-[#FAF8F3]/85 max-w-3xl leading-relaxed">
            Factual operating disclosures for {SITE_DOMAIN} covering operator identity, enquiry handling, payment terms, cancellation schedules, quote boundaries, direct human support, and complaint resolution.
          </p>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-12 space-y-10">
        {/* 1. Who Operates the Site */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">1. Who Operates This Website</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-[#162620]/10 pt-4">
            <div>
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Operating Name</dt>
              <dd className="font-semibold text-[#162620] mt-1">{COMPANY_INFO.brand_name}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Established</dt>
              <dd className="font-semibold text-[#162620] mt-1">4 July 2019</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Registration &amp; Tax Invoices</dt>
              <dd className="text-sm text-[#4E5A55] mt-1">
                Business registration and billing details are provided in writing with every confirmed itinerary quotation and invoice.
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Registered Operations Address</dt>
              <dd className="text-[#162620] mt-1">{COMPANY_INFO.address}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Telephone / WhatsApp</dt>
              <dd className="mt-1">
                <a href={`tel:${COMPANY_INFO.phone_primary}`} className="font-semibold text-[#162620] hover:underline">
                  {COMPANY_INFO.phone_display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Official Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${COMPANY_INFO.email}`} className="font-semibold text-[#162620] hover:underline break-all">
                  {COMPANY_INFO.email}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono-tech text-xs uppercase text-[#4E5A55]">Desk Hours</dt>
              <dd className="text-[#4E5A55] mt-1">
                Monday to Saturday: {COMPANY_INFO.operating_hours.mon_sat} · Sunday: {COMPANY_INFO.operating_hours.sunday}
              </dd>
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-2 border-t border-[#162620]/10">
              <a
                href={GBP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[#162620] hover:text-[#C85A32] underline"
              >
                Verified Google Business Profile ({GBP_RATING_VALUE}★ · {GBP_REVIEW_COUNT} reviews)
              </a>
              <a
                href={GBP_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[#C85A32] hover:underline"
              >
                Leave a Google Review →
              </a>
            </div>
          </dl>
        </section>

        {/* 2. What Happens After an Enquiry */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">2. What Happens After You Submit an Enquiry</h2>
          <ol className="space-y-3 border-t border-[#162620]/10 pt-4">
            {ENQUIRY_STEPS.map((item) => (
              <li key={item.step} className="rounded-xl bg-[#FAF8F3] border border-[#162620]/10 p-4 space-y-1">
                <div className="text-sm font-semibold text-[#162620]">{item.step}</div>
                <p className="text-sm text-[#4E5A55] leading-relaxed">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. Booking and Payment Terms */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">3. Booking &amp; Payment Terms</h2>
          <ul className="space-y-2.5 text-sm text-[#4E5A55] border-t border-[#162620]/10 pt-4 list-disc pl-5">
            {VERIFIED_POLICIES.booking_and_payment.map((item) => (
              <li key={item} className="leading-relaxed">{item}</li>
            ))}
            <li className="leading-relaxed">
              No automated card checkout occurs on this website. Payment instructions are issued in writing only after you review and approve your itemized quotation.
            </li>
          </ul>
        </section>

        {/* 4. Cancellation and Refund Policy */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">4. Cancellation &amp; Refund Policy</h2>
          <div className="overflow-x-auto border-t border-[#162620]/10 pt-4">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3">Service</th>
                  <th className="p-3">Cancellation Window</th>
                  <th className="p-3">Refund Rule</th>
                </tr>
              </thead>
              <tbody>
                {VERIFIED_POLICIES.cancellation_table.map((row, idx) => (
                  <tr key={idx} className="border-t border-[#162620]/10">
                    <td className="p-3 font-semibold text-[#162620]">{row.product}</td>
                    <td className="p-3 text-[#4E5A55]">{row.window}</td>
                    <td className="p-3 font-mono-tech text-xs font-semibold text-[#162620]">{row.refund}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[#4E5A55] leading-relaxed">{VERIFIED_POLICIES.refund_timeline}</p>
          <p className="text-xs text-[#4E5A55]">{VERIFIED_POLICIES.governing_law}</p>
        </section>

        {/* 5. Included vs Excluded */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">5. What Is Included vs. Excluded in a Quote</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#162620]/10 pt-4 text-sm">
            <div className="space-y-2">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[#15803D] font-semibold">
                Typically Included (When Stated in Quote)
              </h3>
              <ul className="space-y-2 text-[#4E5A55] list-disc pl-5">
                {QUOTE_INCLUDED.map((item) => (
                  <li key={item} className="leading-relaxed">{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold">
                Typically Excluded (Unless Itemized)
              </h3>
              <ul className="space-y-2 text-[#4E5A55] list-disc pl-5">
                {QUOTE_EXCLUDED.map((item) => (
                  <li key={item} className="leading-relaxed">{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. Direct Human Contact via WhatsApp */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">6. Reach a Human Directly via WhatsApp</h2>
          <p className="text-sm text-[#4E5A55] leading-relaxed border-t border-[#162620]/10 pt-4">
            Every enquiry, itinerary review, and driver coordination request is handled by staff at the Bagdogra operations desk—not an automated booking bot. To speak directly with a human coordinator, message or call{' '}
            <span className="font-semibold text-[#162620]">{COMPANY_INFO.phone_display}</span> during desk hours (Mon–Sat, {COMPANY_INFO.operating_hours.mon_sat}).
          </p>
          <div>
            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert desk, I would like to speak with a coordinator regarding a booking or enquiry.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
            >
              Message {COMPANY_INFO.phone_display} on WhatsApp
            </a>
          </div>
        </section>

        {/* 7. Complaint Route & Resolution Window */}
        <section className="rounded-2xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-3xl text-[#162620]">7. Complaint Route &amp; Resolution Window</h2>
          <div className="space-y-3 text-sm text-[#4E5A55] border-t border-[#162620]/10 pt-4 leading-relaxed">
            <p>
              To report a service issue, billing discrepancy, vehicle delay, or refund dispute, email{' '}
              <a href={`mailto:${COMPANY_INFO.email}`} className="font-semibold text-[#162620] underline">
                {COMPANY_INFO.email}
              </a>{' '}
              or message{' '}
              <a href={`tel:${COMPANY_INFO.phone_primary}`} className="font-semibold text-[#162620] underline">
                {COMPANY_INFO.phone_display}
              </a>{' '}
              with your booking reference ID (<code>MTE-...</code>) and dates of travel.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-[#162620]">Acknowledgement Window:</strong> Written acknowledgement within 24 hours (or next working morning on Sundays).
              </li>
              <li>
                <strong className="text-[#162620]">Resolution Window:</strong> Formal investigation outcome, service adjustment, or approved refund decision within 7 business days. Approved refunds credit within 7–10 business days via the original payment method.
              </li>
            </ul>
          </div>
        </section>

        <div className="pt-2 flex flex-wrap gap-5 text-sm font-medium">
          <Link to="/terms" className="text-[#162620] hover:text-[#C85A32] underline">Terms &amp; Conditions</Link>
          <Link to="/privacy" className="text-[#162620] hover:text-[#C85A32] underline">Privacy Policy</Link>
          <Link to="/contact" className="text-[#162620] hover:text-[#C85A32] underline">Contact Desk</Link>
          <Link to="/about" className="text-[#162620] hover:text-[#C85A32] underline">About Us</Link>
        </div>
      </div>
    </div>
  );
};
