import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  MessageSquare,
  CheckCircle2,
  Scale,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import { COMPANY_INFO, VERIFIED_POLICIES, buildWhatsAppUrl } from '../data/businessData';
import { submitEnquiry } from '../services/enquiryService';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';

const SERVICE_CHIPS = [
  'Himalayan Tour Package (16 Circuits)',
  'Partner Hotel Booking (Sikkim & Darjeeling)',
  'Bagdogra (IXB) / NJP Cab Transfer',
  'Cross-Border Bhutan Permit & Tour',
  'Custom Group / Family Expedition'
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
  const [submittedRecord, setSubmittedRecord] = useState<{ id: string; whatsappUrl: string; serverAccepted: boolean } | null>(null);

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
      phone: phone.trim() || 'Not provided',
      enquiryType: 'general',
      itemTitle: combinedSubject,
      specialRequests: `Services: ${selectedChips.join(' | ')} | Message: ${message.trim()}`,
      ...(hpField ? { honeypot: hpField } : {})
    } as Parameters<typeof submitEnquiry>[0])
      .then((res) => {
        setSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedRecord({
            id: res.leadId,
            whatsappUrl: res.whatsappUrl,
            serverAccepted: true
          });
        } else {
          setContactError(res.error || 'Server registration could not be confirmed. Please retry or contact our desk directly.');
        }
      })
      .catch(() => {
        setSubmitting(false);
        setContactError('Network error connecting to booking server. Please retry or connect via WhatsApp.');
      });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-24 pb-24 overflow-x-hidden max-w-full">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        <Breadcrumbs />
        
        {/* Split-Screen Enquiry Studio — Cloudline & Cedar */}
        <div className="rounded-[32px] bg-[#162620] text-[#FAF8F3] p-4 sm:p-6 border border-[#B88B4A]/30 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch shadow-2xl relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#B88B4A]/10 blur-3xl pointer-events-none" />

          {/* Left Framed Panel */}
          <div className="lg:col-span-5 relative min-h-[440px] rounded-[24px] overflow-hidden border border-white/15 flex flex-col justify-between p-6 sm:p-8 bg-[#0D1915]">
            <div className="absolute inset-0 z-0">
              <img
                src="/images/himalayas/kanchenjunga_sunrise.jpg"
                alt="Golden dawn light across the snow-covered Mount Kanchenjunga massif"
                width={1376}
                height={768}
                className="w-full h-full object-cover opacity-45 mix-blend-luminosity scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1915] via-[#0D1915]/60 to-[#0D1915]/40" />
            </div>

            <div className="relative z-10">
              <span className="px-3.5 py-1.5 rounded-full bg-[#B88B4A] text-[#162620] font-mono text-xs uppercase tracking-wider font-bold shadow-sm">
                BAGDOGRA (IXB) &amp; NJP OPERATIONS DESK
              </span>
            </div>

            <div className="relative z-10 space-y-4">
              <h1 className="font-serif text-3xl sm:text-5xl leading-[1.08] text-white">
                Contact MyTravelExpert — Bagdogra Travel Desk
              </h1>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {COMPANY_INFO.footer_promise} Operating from our Bagdogra office near IXB Airport and NJP Railway Station, we coordinate permits, hotel rooms, and mountain vehicles directly.
              </p>

              <div className="pt-3 border-t border-white/15 space-y-2.5 font-mono text-xs sm:text-sm text-white/90">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>{COMPANY_INFO.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-[#B88B4A] transition-colors">
                    {COMPANY_INFO.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#B88B4A] transition-colors">
                    {COMPANY_INFO.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#B88B4A] shrink-0" />
                  <span>
                    Mon–Sat: {COMPANY_INFO.operating_hours.mon_sat} IST · Sunday: {COMPANY_INFO.operating_hours.sunday}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Split-Screen Form Panel */}
          <div className="lg:col-span-7 bg-[#111F1A] rounded-[24px] p-6 sm:p-10 border border-white/10 flex flex-col justify-center relative z-10">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#B88B4A] block mb-2 font-bold">
              DIRECT TRAVEL DESK &amp; CUSTOM QUOTES
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white mb-6">Send Us a Message</h2>

            {submittedRecord ? (
              <div className="space-y-5 py-6">
                <div className="p-5 rounded-2xl bg-[#B88B4A]/15 border border-[#B88B4A]/35 space-y-2">
                  <div className="flex items-center gap-2 text-[#B88B4A] font-mono text-xs sm:text-sm uppercase font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    Enquiry received — Reference #{submittedRecord.id}
                  </div>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    Thank you, <strong>{fullName}</strong>. Your enquiry has been registered in our Bagdogra trip coordination log. Our operations team will review your requirements and respond promptly. You can also connect directly via WhatsApp for instant communication.
                  </p>
                </div>

                <a
                  href={submittedRecord.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[48px] py-4 px-6 rounded-full bg-[#B88B4A] text-[#162620] font-mono text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 hover:bg-[#c99a55] transition shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  Continue on WhatsApp ({COMPANY_INFO.phone})
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="w-full py-2 text-xs sm:text-sm font-mono text-white/70 hover:text-white cursor-pointer transition-colors"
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
                  <label className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-2">
                    Select Services You Need (Interactive Multi-Select Chips)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_CHIPS.map((chip) => {
                      const active = selectedChips.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleChip(chip)}
                          className={`min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-mono font-medium transition cursor-pointer ${
                            active
                              ? 'bg-[#B88B4A] text-[#162620] font-bold border border-[#B88B4A] shadow-xs'
                              : 'bg-white/5 text-white/80 border border-white/15 hover:bg-white/10'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label htmlFor="contact-form-name" className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="contact-form-name"
                      aria-label="Full Name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-form-email" className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="contact-form-email"
                      aria-label="Email Address"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-form-phone" className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      id="contact-form-phone"
                      aria-label="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-form-subject" className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-1.5">
                      Subject (Optional)
                    </label>
                    <input
                      type="text"
                      id="contact-form-subject"
                      aria-label="Subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., December Sikkim Family Tour"
                      className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-form-message" className="block font-mono text-xs sm:text-sm uppercase tracking-wider text-white/80 font-bold mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    id="contact-form-message"
                    aria-label="Message"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us your preferred travel dates, number of adults/children, and pickup point (IXB / NJP)..."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white text-base focus:outline-none focus:border-[#B88B4A] focus:ring-1 focus:ring-[#B88B4A] transition"
                  />
                </div>

                {contactError && (
                  <div role="alert" className="p-4 rounded-xl bg-red-900/30 border border-red-500/50 text-white text-xs sm:text-sm space-y-2.5">
                    <div className="font-bold text-red-400">Enquiry Registration Incomplete</div>
                    <p>{contactError}</p>
                    <a
                      href={buildWhatsAppUrl(`Hello MyTravelExpert! My name is ${fullName || "Traveller"}. ${message}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#B88B4A] hover:underline font-bold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Or message our Bagdogra Desk directly on WhatsApp ({COMPANY_INFO.phone}) →</span>
                    </a>
                  </div>
                )}
                <p className="text-xs text-white/65 leading-relaxed">
                  By sending this enquiry, you agree to our{" "}
                  <Link to="/privacy" className="text-[#B88B4A] underline">Privacy Policy</Link> and{" "}
                  <Link to="/terms" className="text-[#B88B4A] underline">Terms &amp; Cancellation Rules</Link>.
                  Enquiries are logged with our Bagdogra desk for bespoke quotation only; no payment is collected online.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] py-4 px-6 rounded-full bg-[#B88B4A] text-[#162620] hover:bg-[#c99a55] transition-all font-mono text-xs sm:text-sm uppercase tracking-wider font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{submitting ? 'Registering with Bagdogra Desk...' : 'Send Enquiry to Bagdogra Desk'}</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Operational Facts & Direct Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {COMPANY_INFO.published_stats.map((st) => (
            <div key={st.label} className="bg-white rounded-2xl p-6 border border-[#162620]/10 shadow-xs">
              <span className="font-mono text-3xl font-bold text-[#B88B4A]">{st.value}</span>
              <h3 className="font-serif text-xl text-[#162620] mt-1">{st.label}</h3>
              <p className="text-xs text-[#162620]/70 mt-1">{st.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/packages" className="p-5 rounded-2xl bg-white border border-[#162620]/10 hover:border-[#B88B4A] transition flex items-center justify-between group shadow-xs">
            <span className="font-serif text-lg text-[#162620] group-hover:text-[#B88B4A] transition-colors">Explore 16 Tour Packages</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
          <Link to="/destinations" className="p-5 rounded-2xl bg-white border border-[#162620]/10 hover:border-[#B88B4A] transition flex items-center justify-between group shadow-xs">
            <span className="font-serif text-lg text-[#162620] group-hover:text-[#B88B4A] transition-colors">15 Himalayan Destinations</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
          <Link to="/hotels" className="p-5 rounded-2xl bg-white border border-[#162620]/10 hover:border-[#B88B4A] transition flex items-center justify-between group shadow-xs">
            <span className="font-serif text-lg text-[#162620] group-hover:text-[#B88B4A] transition-colors">6 Partner Hotels &amp; Stays</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
          <Link to="/taxi" className="p-5 rounded-2xl bg-white border border-[#162620]/10 hover:border-[#B88B4A] transition flex items-center justify-between group shadow-xs">
            <span className="font-serif text-lg text-[#162620] group-hover:text-[#B88B4A] transition-colors">17 Mountain Taxis &amp; Cabs</span>
            <ArrowUpRight className="w-4 h-4 text-[#B88B4A]" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-24 overflow-x-hidden max-w-full">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        <Breadcrumbs />
        
        {/* Editorial Hero */}
        <div className="rounded-[32px] bg-[#162620] text-[#FAF8F3] p-8 sm:p-14 border border-[#B88B4A]/30 relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 z-0">
            <img
              src="/images/himalayas/kanchenjunga_sunrise.jpg"
              alt="Golden dawn light across the snow-covered Mount Kanchenjunga massif"
              width={1376}
              height={768}
              className="w-full h-full object-cover opacity-25 mix-blend-luminosity scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#162620] via-[#162620]/75 to-[#162620]/40" />
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#B88B4A]/10 blur-3xl pointer-events-none" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono text-xs sm:text-sm uppercase tracking-wider font-bold shadow-xs">
              OUR STORY &amp; FIELD OPERATIONS · BAGDOGRA HEADQUARTERS
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight text-white">
              About MyTravelExpert — Bagdogra (IXB) Himalayan Travel Desk
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
              Operating directly from our office near Bagdogra Airport (IXB) and New Jalpaiguri (NJP), MyTravelExpert coordinates mountain itineraries across Darjeeling, Sikkim, the Dooars foothills, Zuluk Old Silk Route, and Bhutan.
            </p>
          </div>
        </div>

        {/* 4 Pillars of Operations */}
        <div className="space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#162620]">How Our Bagdogra Desk Operates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#162620]/10 space-y-3 shadow-xs">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#B88B4A] font-bold block">01 · Direct Permits</span>
              <h3 className="font-serif text-2xl text-[#162620]">In-House Pass Coordination</h3>
              <p className="text-sm sm:text-base text-[#162620]/80 leading-relaxed">
                We assist with Inner Line Permits (ILP) and protected area clearances for Nathula Pass, Tsomgo Lake, Gurudongmar Lake, Zuluk, and Bhutan entry.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#162620]/10 space-y-3 shadow-xs">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#B88B4A] font-bold block">02 · Mountain Fleet</span>
              <h3 className="font-serif text-2xl text-[#162620]">17 Hill Vehicles</h3>
              <p className="text-sm sm:text-base text-[#162620]/80 leading-relaxed">
                Our fleet includes Toyota Innova Crysta, Fortuner, HiAce, Mahindra Xylo, and Tempo Travellers operated by hill-experienced mountain drivers.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#162620]/10 space-y-3 shadow-xs">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#B88B4A] font-bold block">03 · Partner Stays</span>
              <h3 className="font-serif text-2xl text-[#162620]">6 Partner Properties</h3>
              <p className="text-sm sm:text-base text-[#162620]/80 leading-relaxed">
                Partner hotels and mountain resorts across Gangtok, Darjeeling, Pelling, and Namchi with verified room amenities and EP/CP/MAP meal plans.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#162620]/10 space-y-3 shadow-xs">
              <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#B88B4A] font-bold block">04 · Clear Policies</span>
              <h3 className="font-serif text-2xl text-[#162620]">Published Refund Rules</h3>
              <p className="text-sm sm:text-base text-[#162620]/80 leading-relaxed">
                90% refund on tour packages cancelled 15+ days prior, and 100% full refund on taxi bookings cancelled 24+ hours before scheduled pickup.
              </p>
            </div>
          </div>
        </div>

        {/* Operational Facts & Bagdogra Hub Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#162620] text-[#FAF8F3] rounded-[28px] p-8 sm:p-12 border border-[#B88B4A]/30 shadow-xl">
          <div className="lg:col-span-7 space-y-4">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#B88B4A] font-bold">
              CORPORATE LOCATION &amp; OPERATIONS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              At the Crossroads of North Bengal, Sikkim &amp; Bhutan
            </h2>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed">
              Bagdogra is the primary gateway to the Eastern Himalayas. Located near Bagdogra Airport (IXB) and Siliguri / NJP Railway Station, our dispatch desk coordinates arrival pickups, seasonal weather advisories, and mountain road transfers across the region.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs sm:text-sm font-mono text-[#B88B4A] font-medium">
              <span>📍 {COMPANY_INFO.address}</span>
              <span>📞 {COMPANY_INFO.phone}</span>
              <span>✉️ {COMPANY_INFO.email}</span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {COMPANY_INFO.published_stats.map((st) => (
              <div key={st.label} className="bg-white/5 rounded-2xl p-5 border border-white/10">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#B88B4A]">{st.value}</span>
                <div className="font-serif text-base sm:text-lg text-white mt-1">{st.label}</div>
                <div className="text-xs sm:text-sm text-white/70 mt-0.5">{st.detail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl bg-white border border-[#162620]/10 shadow-xs">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl text-[#162620]">Ready to plan your Eastern Himalayan journey?</h3>
            <p className="text-sm text-[#162620]/75">Explore our 16 fixed itineraries or talk directly with our Bagdogra desk.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/packages"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#162620] text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold hover:bg-[#B88B4A] hover:text-[#162620] transition-colors inline-flex items-center"
            >
              Browse 16 Packages
            </Link>
            <Link
              to="/destinations"
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#162620]/20 text-[#162620] font-mono text-xs sm:text-sm uppercase tracking-wider font-medium hover:bg-[#162620] hover:text-white transition-colors inline-flex items-center"
            >
              15 Destinations
            </Link>
            <Link
              to="/contact"
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#162620]/20 text-[#162620] font-mono text-xs sm:text-sm uppercase tracking-wider font-medium hover:bg-[#162620] hover:text-white transition-colors inline-flex items-center"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-24">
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
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pt-28 pb-24">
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
            When you send a tour package, partner hotel, mountain taxi or general enquiry, we may receive your name, email address, phone number, travel dates, passenger counts, and permit documentation
            details required by state/border authorities in Sikkim, West Bengal, and Bhutan.
          </p>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">2. How We Use &amp; Share Your Data</h2>
          <p>
            We do not sell your personal information. Where needed to arrange a trip you have asked about, details may be shared with service providers such as partner hotels, drivers and the permit offices involved in your itinerary.
          </p>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#162620]">3. Security, Session Storage &amp; Your Privacy Rights</h2>
          <p>
            When you submit an enquiry form, your trip request is registered with our Bagdogra operations desk endpoint so a coordinator can follow up, and a formatted summary is prepared for optional WhatsApp or email continuation. Active AI Concierge conversations are temporarily stored in your browser&apos;s <code className="font-mono text-xs bg-[#FAF8F3] px-1.5 py-0.5 rounded">sessionStorage</code> so your trip context persists while you browse; it clears automatically when you reset the chat or close the browser tab. Please do not enter passport numbers, Aadhaar numbers, or payment credentials inside the AI chat box. To access, correct, or delete enquiry details you have submitted, contact our Bagdogra desk at{' '}
            <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#B88B4A] underline font-semibold">
              {COMPANY_INFO.email}
            </a>{' '}
            or call <strong>{COMPANY_INFO.phone}</strong>.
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
