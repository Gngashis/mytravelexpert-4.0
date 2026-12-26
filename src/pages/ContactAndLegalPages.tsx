import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  Scale,
  Lock,
  ArrowRight
} from 'lucide-react';
import { COMPANY_INFO, VERIFIED_POLICIES, buildWhatsAppUrl } from '../data/businessData';
import { submitEnquiry } from '../services/enquiryService';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';

const SERVICE_CHIPS = [
  'Tour Package Enquiry',
  'Meghalaya / North East Custom Trip',
  'Hotel Stay Inquiry',
  'Bagdogra (IXB) / NJP Cab Transfer',
  'Bhutan / Sikkim Permit Help'
];

export const ContactPage: React.FC = () => {
  const [selectedChips, setSelectedChips] = useState<string[]>([SERVICE_CHIPS[0]]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [hpField, setHpField] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [contactError, setContactError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{ id: string; whatsappUrl: string } | null>(null);

  const toggleChip = (chip: string) => {
    setSelectedChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setContactError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }
    if (phone.trim()) {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        setContactError('Please enter a valid 10 to 15 digit phone number, or leave it blank.');
        return;
      }
    }
    setSubmitting(true);
    setContactError('');

    const combinedSubject = subject || selectedChips.join(', ') || 'General Travel Enquiry';

    submitEnquiry({
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType: 'general',
      itemTitle: combinedSubject,
      specialRequests: `Services: ${selectedChips.join(' | ')} | Message: ${message.trim()}`,
      ...(hpField ? { honeypot: hpField } : {})
    } as Parameters<typeof submitEnquiry>[0])
      .then((res) => {
        setSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedRecord({ id: res.leadId, whatsappUrl: res.whatsappUrl });
        } else {
          setContactError(res.error || 'Could not confirm enquiry with desk server. Please retry or use WhatsApp directly.');
        }
      })
      .catch(() => {
        setSubmitting(false);
        setContactError('Network error connecting to booking server. Please retry or message us on WhatsApp.');
      });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20">
      {/* Header Banner */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-4">
          <Breadcrumbs variant="dark" />
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              Bagdogra Operations Desk
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
              Contact MyTravelExpert
            </h1>
            <p className="text-sm sm:text-base text-[#FAF8F3]/85 leading-relaxed">
              Reach our local team directly by WhatsApp, phone, or the message form below. Operating near Bagdogra Airport (IXB) and NJP Station.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Columns: Clear Contact Info */}
          <div className="lg:col-span-5 rounded-3xl bg-[#162620] text-[#FAF8F3] p-6 sm:p-8 space-y-6 shadow-md">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-white">
                Bagdogra Travel Desk
              </h2>
              <p className="text-sm text-[#FAF8F3]/80 mt-2 leading-relaxed">
                {COMPANY_INFO.footer_promise}
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#FAF8F3]/90 pt-4 border-t border-white/15">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#E9D7B7] shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#E9D7B7] shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone_primary}`} className="font-semibold hover:text-[#E9D7B7]">
                  {COMPANY_INFO.phone_display}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#E9D7B7] shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#E9D7B7] break-all">
                  {COMPANY_INFO.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#E9D7B7] shrink-0 mt-0.5" />
                <span>
                  Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} · Sunday: {COMPANY_INFO.operating_hours.sunday}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15 space-y-2.5">
              <a
                href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to speak with your travel desk.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp Now</span>
              </a>
              <a
                href={`tel:${COMPANY_INFO.phone_primary}`}
                className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E9D7B7]" />
                <span>Call {COMPANY_INFO.phone_display}</span>
              </a>
            </div>
          </div>

          {/* Right 7 Columns: Clean Light Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#162620]/12 p-6 sm:p-8 shadow-xs">
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620] mb-1">
              Send Us a Message
            </h2>
            <p className="text-sm text-[#4E5A55] mb-6">
              Share your destination, travel dates, and group size for a custom quotation.
            </p>

            {submittedRecord ? (
              <div className="space-y-4 py-4">
                <div className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#B88B4A]/40 space-y-2">
                  <div className="flex items-center gap-2 text-[#15803D] text-xs uppercase font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    Enquiry Received — Reference #{submittedRecord.id}
                  </div>
                  <p className="text-sm sm:text-base text-[#4E5A55] leading-relaxed">
                    Thank you, <strong className="text-[#162620]">{fullName}</strong>. Our Bagdogra team has logged your enquiry and will respond shortly.
                  </p>
                </div>

                <a
                  href={submittedRecord.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Continue on WhatsApp ({COMPANY_INFO.phone_display})</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="w-full py-2 text-xs font-medium text-[#4E5A55] hover:text-[#162620] cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="hp_field"
                  id="contact-hp-field"
                  value={hpField}
                  onChange={(e) => setHpField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-2">
                    How can we help?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_CHIPS.map((chip) => {
                      const active = selectedChips.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleChip(chip)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                            active
                              ? 'bg-[#162620] text-white'
                              : 'bg-[#FAF8F3] text-[#162620] border border-[#162620]/15 hover:border-[#B88B4A]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label htmlFor="contact-form-name" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="contact-form-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-form-email" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="contact-form-email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-form-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      id="contact-form-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-form-subject" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                      Destination / Subject (Optional)
                    </label>
                    <input
                      type="text"
                      id="contact-form-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Meghalaya or Sikkim Family Tour"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-form-message" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Message &amp; Trip Details *
                  </label>
                  <textarea
                    rows={4}
                    id="contact-form-message"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred travel dates, number of guests, and pickup location..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>

                {contactError && (
                  <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1.5">
                    <p className="font-semibold">{contactError}</p>
                    <a
                      href={buildWhatsAppUrl(`Hello MyTravelExpert! My name is ${fullName || 'Traveller'}. ${message}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Or message directly on WhatsApp →
                    </a>
                  </div>
                )}

                <p className="text-xs text-[#4E5A55]">
                  By submitting, you agree to our{' '}
                  <Link to="/privacy" className="text-[#C85A32] underline">Privacy Policy</Link> and{' '}
                  <Link to="/terms" className="text-[#C85A32] underline">Terms &amp; Cancellation Rules</Link>.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] py-3 px-6 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <span>{submitting ? 'Sending Enquiry...' : 'Send Enquiry to Bagdogra Desk'}</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20">
      {/* Clean Welcoming About Hero */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-16 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-5">
          <Breadcrumbs variant="dark" />
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              About Us · Local Travel Specialists Since Bagdogra (IXB)
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
              Friendly Local Travel Experts for Sikkim, Darjeeling, Bhutan &amp; North East India
            </h1>
            <p className="text-base sm:text-lg text-[#FAF8F3]/85 leading-relaxed">
              Operating directly from Bagdogra near IXB Airport and New Jalpaiguri (NJP), MyTravelExpert plans comfortable custom tour packages, partner stays, hill cabs, and official border permits without guesswork.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-12 space-y-14">
        {/* Who We Are & Published Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif-display text-3xl text-[#162620]">Why Guests Choose Our Local Team</h2>
            <p className="text-base text-[#4E5A55] leading-relaxed">
              Every mountain route we organize passes through familiar local corridors near Bagdogra Airport (IXB) and New Jalpaiguri (NJP), as well as Guwahati (GAU) for North East India trips. Instead of acting as an impersonal portal, our operations office coordinates airport pickups, verified hill drivers, room categories, and restricted area permits directly.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm sm:text-base text-[#162620]">
              {COMPANY_INFO.regions_covered.map((reg) => (
                <li key={reg} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                  <span>{reg}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COMPANY_INFO.published_stats.map((st) => (
              <div key={st.label} className="rounded-2xl bg-white border border-[#162620]/12 p-6 shadow-xs">
                <div className="font-serif-display text-4xl font-medium text-[#C85A32]">{st.value}</div>
                <div className="text-sm font-semibold text-[#162620] mt-1">{st.label}</div>
                <p className="text-xs text-[#4E5A55] mt-1 leading-relaxed">{st.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Links & Office Info */}
        <div className="rounded-3xl bg-[#162620] text-[#FAF8F3] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-serif-display text-3xl text-white">Plan Your Trip With Clear Written Quotes</h2>
            <p className="text-sm sm:text-base text-[#FAF8F3]/80 leading-relaxed">
              Office: {COMPANY_INFO.address} · Open Mon–Sat, {COMPANY_INFO.operating_hours.mon_sat} (Sunday Closed).
            </p>
            <p className="text-xs text-[#FAF8F3]/75">
              Cancellation terms: 90% package refund 15+ days prior · 50% at 7–14 days · 100% cab refund 24+ hours prior.{' '}
              <Link to="/terms" className="text-[#E9D7B7] underline">Read full Terms</Link>
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
            <a
              href={buildWhatsAppUrl('Hello MyTravelExpert! I would like to discuss a custom mountain holiday.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Desk</span>
            </a>
            <button
              type="button"
              onClick={() => openQuickEnquiry({ type: 'custom', title: 'Custom Himalayan Trip Quote' })}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold cursor-pointer"
            >
              Request Quote
            </button>
          </div>
        </div>

        {/* Quick Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Explore 15 Destinations', to: '/destinations' },
            { label: 'Browse 32 Tour Packages', to: '/packages' },
            { label: 'Partner Hotels (6 Stays)', to: '/hotels' },
            { label: 'Contact Bagdogra Desk', to: '/contact' }
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="p-5 rounded-2xl bg-white border border-[#162620]/12 hover:border-[#B88B4A] transition flex items-center justify-between text-base font-medium text-[#162620]"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-4 h-4 text-[#C85A32]" />
            </Link>
          ))}
        </div>

        {/* Company & Platform Timeline */}
        <section className="rounded-3xl bg-white border border-[#162620]/12 p-6 sm:p-8 space-y-4">
          <p className="text-sm text-[#162620] leading-relaxed">
            MyTravelExpert has operated from Bagdogra since 4 July 2019. The domain was registered on 17 December 2025 and the platform was rebuilt from scratch in 2026; the current site replaced the previous WordPress installation in December 2026.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#162620]/12">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8] text-[#162620] text-xs uppercase font-mono-tech">
                  <th className="p-3">Date</th>
                  <th className="p-3">Milestone</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3 font-mono-tech text-xs font-semibold text-[#C85A32]">4 July 2019</td>
                  <td className="p-3 text-[#4E5A55]">Business founded and opened</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3 font-mono-tech text-xs font-semibold text-[#C85A32]">Dec 2025 – 2026</td>
                  <td className="p-3 text-[#4E5A55]">
                    Domain registered, first website. Previous WordPress site (archived:{' '}
                    <a
                      href="https://web.archive.org/web/20260414144644/https://mytravelexpert.co.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C85A32] underline"
                    >
                      https://web.archive.org/web/20260414144644/https://mytravelexpert.co.in/
                    </a>
                    )
                  </td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3 font-mono-tech text-xs font-semibold text-[#C85A32]">Jun–Dec 2026</td>
                  <td className="p-3 text-[#4E5A55]">v4.0 platform built</td>
                </tr>
                <tr className="border-t border-[#162620]/10">
                  <td className="p-3 font-mono-tech text-xs font-semibold text-[#C85A32]">25 Dec 2026</td>
                  <td className="p-3 text-[#4E5A55]">Platform live at this domain</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Domain Disambiguation */}
        <section className="rounded-3xl bg-[#F4F0E8] border border-[#162620]/12 p-6 sm:p-8 text-sm text-[#4E5A55] leading-relaxed">
          <p>
            mytravelexpert.co.in was previously a WordPress site; the current platform replaced it in December 2026. This business is unrelated to mytravelexpert.club, travelexpert.ch, yourtravelexperts.co.uk, or any subscription or investment product trading under a similar name.
          </p>
        </section>

        {/* Lead Engineer & Systems Architect */}
        <section className="rounded-3xl bg-white border border-[#162620]/12 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
          <div className="shrink-0">
            <div
              role="img"
              aria-label="Ashis Gurung initials monogram"
              className="w-16 h-16 rounded-full bg-[#162620] text-[#E2B974] border border-[#B88B4A]/50 flex items-center justify-center font-serif-display text-2xl font-medium"
            >
              AG
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <h2 className="font-serif-display text-2xl text-[#162620]">Ashis Gurung</h2>
              <p className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55]">
                Lead Engineer &amp; Systems Architect
              </p>
            </div>
            <p className="text-sm text-[#4E5A55] leading-relaxed">
              This platform is manually programmed. Every component, schema node, security control and build step was specified, written, reviewed and integrated by the developer. Coding agents were driven as an editor would be driven — the architecture, data model, prerender pipeline and interface decisions are the developer&apos;s own. It is not a template, not a no-code build and not generated output.
            </p>
            <div className="flex flex-wrap gap-4 text-sm font-medium">
              <Link to="/engineering" className="text-[#C85A32] hover:underline">
                Engineering Dossier (/engineering)
              </Link>
              <a
                href="https://github.com/Gngashis/mytravelexpert-4.0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#162620] hover:text-[#C85A32] underline"
              >
                Source Repository (GitHub)
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
        <Breadcrumbs />
        <div className="bg-[#162620] text-[#FAF8F3] rounded-[28px] p-8 border border-[#B88B4A]/30 shadow-xl">
          <span className="font-mono text-xs sm:text-sm uppercase tracking-widest text-[#B88B4A] flex items-center gap-2 font-bold">
            <Scale className="w-4 h-4" /> LEGAL &amp; BOOKING TERMS
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl mt-2 leading-[1.15]">Terms &amp; Conditions</h1>
          <p className="font-mono text-xs sm:text-sm text-white/70 mt-2">
            Published Date: {VERIFIED_POLICIES.last_updated} · Governing Jurisdiction: Siliguri, West Bengal
          </p>
        </div>

        <div className="bg-white rounded-[28px] p-6 sm:p-9 border border-[#162620]/10 space-y-6 shadow-sm">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">1. Booking &amp; Payment Policy</h2>
          <ul className="space-y-2.5">
            {VERIFIED_POLICIES.booking_and_payment.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm sm:text-base text-[#162620]/85 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h2 className="font-serif text-2xl sm:text-3xl pt-4 border-t border-[#162620]/10 text-[#162620]">
            2. Cancellation &amp; Refund Schedule
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="border-b border-[#162620]/15 font-mono text-xs uppercase text-[#162620]/70 font-bold">
                  <th className="py-3 pr-4">Service Category</th>
                  <th className="py-3 pr-4">Cancellation Window</th>
                  <th className="py-3">Applicable Refund</th>
                </tr>
              </thead>
              <tbody>
                {VERIFIED_POLICIES.cancellation_table.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#162620]/8">
                    <td className="py-3.5 pr-4 font-medium">{row.product}</td>
                    <td className="py-3.5 pr-4 text-[#162620]/75">{row.window}</td>
                    <td className="py-3.5 font-mono font-semibold text-[#162620]">{row.refund}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[#162620]/80 bg-[#FAF8F3] p-4 rounded-xl leading-relaxed border border-[#162620]/10">{VERIFIED_POLICIES.refund_timeline}</p>

          <h2 className="font-serif text-2xl sm:text-3xl pt-4 border-t border-[#162620]/10 text-[#162620]">
            3. Travel Insurance &amp; High-Altitude Responsibilities
          </h2>
          <p className="text-sm sm:text-base text-[#162620]/85 leading-relaxed">{VERIFIED_POLICIES.travel_insurance}</p>
          <ul className="space-y-2">
            {VERIFIED_POLICIES.customer_responsibilities.map((resp) => (
              <li key={resp} className="flex items-start gap-2.5 text-sm sm:text-base text-[#162620]/85 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                <span>{resp}</span>
              </li>
            ))}
          </ul>

          <h2 className="font-serif text-2xl sm:text-3xl pt-4 border-t border-[#162620]/10 text-[#162620]">4. Governing Law &amp; Jurisdiction</h2>
          <p className="text-sm sm:text-base text-[#162620]/85 leading-relaxed">{VERIFIED_POLICIES.governing_law}</p>

          <div className="pt-4 border-t border-[#162620]/10 flex flex-wrap gap-4 font-mono text-xs sm:text-sm uppercase">
            <Link to="/packages" className="text-[#B88B4A] font-bold hover:underline">Browse Tour Packages →</Link>
            <Link to="/taxi" className="text-[#B88B4A] font-bold hover:underline">Mountain Taxi Fleet →</Link>
            <Link to="/privacy" className="text-[#B88B4A] font-bold hover:underline">Privacy Policy →</Link>
            <Link to="/contact" className="text-[#B88B4A] font-bold hover:underline">Contact Bagdogra Desk →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
        <Breadcrumbs />
        <div className="bg-[#162620] text-[#FAF8F3] rounded-[28px] p-8 border border-[#B88B4A]/30 shadow-xl">
          <span className="font-mono text-xs sm:text-sm uppercase tracking-widest text-[#B88B4A] flex items-center gap-2 font-bold">
            <Lock className="w-4 h-4" /> PRIVACY POLICY
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl mt-2 leading-[1.15]">Privacy Policy</h1>
          <p className="font-mono text-xs sm:text-sm text-white/70 mt-2">
            Last Updated: {VERIFIED_POLICIES.last_updated} · MyTravelExpert (Bagdogra, Darjeeling)
          </p>
        </div>

        <div className="bg-white rounded-[28px] p-6 sm:p-9 border border-[#162620]/10 space-y-5 text-base text-[#162620]/85 leading-relaxed shadow-sm">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">1. Information We Collect</h2>
          <p>
            When you send a tour package, partner hotel, mountain taxi or general enquiry, we may receive your name, email address, phone number, travel dates, passenger counts, and permit documentation details required by state/border authorities in Sikkim, West Bengal, and Bhutan.
          </p>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">1A. AI Travel Concierge &amp; Browser Local Storage</h2>
          <p>
            When you converse with our optional Aria AI Travel Concierge, your travel preferences and prompts are processed via third-party AI inference providers (such as Groq, OpenRouter, or Google Gemini) solely to generate itinerary guidance. Our server automatically redacts phone numbers and email addresses before forwarding messages to external AI models. To preserve convenience across page loads, the site stores non-sensitive trip drafts, itinerary studio plans, shortlists, and Aria chat history locally in your browser&apos;s <code>localStorage</code>, which you can clear at any time via your browser settings.
          </p>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">2. How We Use &amp; Share Your Data</h2>
          <p>
            We do not sell your personal information. Where needed to arrange a trip you have asked about, details may be shared with service providers such as partner hotels, drivers and the permit offices involved in your itinerary.
          </p>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">3. Security, Session Storage, Grievance Desk &amp; Your Privacy Rights</h2>
          <p>
            When you submit an enquiry form, your trip request is registered with our Bagdogra operations desk endpoint so a coordinator can follow up, and a formatted summary is prepared for optional WhatsApp or email continuation. We do not store raw debit/credit card numbers or UPI PINs. Please do not enter passport numbers, Aadhaar numbers, or payment credentials inside free-text boxes.
          </p>
          <p>
            <strong>Contact &amp; Privacy Grievance Desk:</strong> To access, correct, or delete enquiry details you have submitted, contact our Bagdogra desk at{' '}
            <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#B88B4A] underline font-semibold">
              {COMPANY_INFO.email}
            </a>{' '}
            or call <strong>{COMPANY_INFO.phone}</strong> (Mon–Sat, 8:00 AM – 8:00 PM IST).
          </p>

          <div className="pt-4 border-t border-[#162620]/10 flex flex-wrap gap-4 font-mono text-xs sm:text-sm uppercase">
            <Link to="/contact" className="text-[#B88B4A] font-bold hover:underline">
              Contact Bagdogra Desk →
            </Link>
            <Link to="/terms" className="text-[#B88B4A] font-bold hover:underline">
              Terms &amp; Conditions →
            </Link>
            <Link to="/packages" className="text-[#B88B4A] font-bold hover:underline">
              Tour Packages →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
