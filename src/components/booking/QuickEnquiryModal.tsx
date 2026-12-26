import React, { useEffect, useState, useRef } from 'react';
import {
  X,
  MessageSquare,
  ShieldCheck,
  Copy,
  Check,
  Mail,
  PhoneCall,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';
import { COMPANY_INFO, PACKAGES, DESTINATIONS, buildWhatsAppUrl } from '../../data/businessData';
import { submitEnquiry } from '../../services/enquiryService';
import { trackEvent } from '../../services/analytics';
import { lockBodyScroll } from '../../utils/scrollLock';

export interface QuickEnquiryPayload {
  type?: 'package' | 'destination' | 'hotel' | 'taxi' | 'custom';
  title?: string;
  subtitle?: string;
  priceLabel?: string;
  defaultDestination?: string;
  defaultDuration?: string;
  packageSlug?: string;
  notes?: string;
}

export function openQuickEnquiry(payload: QuickEnquiryPayload = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mte:open-enquiry', { detail: payload }));
  }
}

export const QuickEnquiryModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [payload, setPayload] = useState<QuickEnquiryPayload>({});
  const [draftId, setDraftId] = useState('');
  const [copied, setCopied] = useState(false);

  const [destination, setDestination] = useState('Sikkim & Darjeeling');
  const [selectedPackageSlug, setSelectedPackageSlug] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [duration, setDuration] = useState('5 Days / 4 Nights');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [pickupHub, setPickupHub] = useState('Bagdogra Airport (IXB)');

  const [travellerName, setTravellerName] = useState('');
  const [travellerPhone, setTravellerPhone] = useState('');
  const [travellerEmail, setTravellerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const closeModal = () => {
    setIsOpen(false);
    lastActiveElementRef.current?.focus();
  };

  useEffect(() => {
    const handleOpen = (evt: Event) => {
      lastActiveElementRef.current = document.activeElement as HTMLElement | null;
      const customEvt = evt as CustomEvent<QuickEnquiryPayload>;
      const detail = customEvt.detail || {};
      setPayload(detail);
      if (detail.defaultDestination) setDestination(detail.defaultDestination);
      if (detail.defaultDuration) setDuration(detail.defaultDuration);
      if (detail.packageSlug) {
        setSelectedPackageSlug(detail.packageSlug);
      } else if (detail.title) {
        const found = PACKAGES.find(
          (p) => p.name.toLowerCase() === detail.title?.toLowerCase() || p.slug === detail.title
        );
        setSelectedPackageSlug(found ? found.slug : '');
      } else {
        setSelectedPackageSlug('');
      }
      if (detail.notes) setSpecialRequests(detail.notes);
      if (adults < 1 || adults > 20 || children < 0 || children > 20 || adults + children > 25) {
      setValidationError('Please keep party size within 1–20 adults and 25 total travellers (for larger groups, WhatsApp our desk directly).');
      return;
    }

    setValidationError('');
      setSubmissionError('');
      setSubmitted(false);
      setIsOpen(true);
      trackEvent('enquiry_open', {
        enquiry_type: detail.type || 'custom',
        destination: detail.defaultDestination || 'Sikkim & Darjeeling',
        package_slug: detail.packageSlug || undefined
      });
    };

    window.addEventListener('mte:open-enquiry', handleOpen);
    return () => window.removeEventListener('mte:open-enquiry', handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const unlockScroll = lockBodyScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      modalRef.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    }, 40);

    return () => {
      unlockScroll();
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, submitted]);

  if (!isOpen) return null;

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedPackageSlug);

  const buildEnquirySummary = () =>
    [
      'Namaste MyTravelExpert Desk!',
      'I would like to request a travel quote:',
      payload.title ? `• Selected Item: ${payload.title}` : null,
      selectedPkg ? `• Tour Package: ${selectedPkg.name} (${selectedPkg.duration})` : null,
      `• Destination / Region: ${destination}`,
      `• Duration: ${duration}`,
      `• Preferred Travel Date: ${travelDate || 'Flexible'}`,
      `• Travellers: ${adults} Adults${children > 0 ? `, ${children} Children` : ''}`,
      `• Pickup Hub: ${pickupHub}`,
      travellerName ? `• Name: ${travellerName}` : null,
      travellerPhone ? `• Phone / WhatsApp: ${travellerPhone}` : null,
      travellerEmail ? `• Email: ${travellerEmail}` : null,
      specialRequests ? `• Notes: ${specialRequests}` : null
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneDigits = travellerPhone.replace(/\D/g, '');
    if (!travellerName.trim()) {
      setValidationError('Please enter your name.');
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setValidationError('Please enter a valid 10 to 15 digit mobile or WhatsApp number.');
      return;
    }
    if (
      travellerEmail.trim() &&
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(travellerEmail.trim())
    ) {
      setValidationError('Please enter a valid email address (e.g. name@domain.com).');
      return;
    }

    if (adults < 1 || adults > 20 || children < 0 || children > 20 || adults + children > 25) {
      setValidationError('Please keep party size within 1–20 adults and 25 total travellers (for larger groups, WhatsApp our desk directly).');
      return;
    }

    setValidationError('');
    setSubmissionError('');
    setIsSubmitting(true);

    submitEnquiry({
      customerName: travellerName.trim(),
      phone: travellerPhone.trim(),
      email: travellerEmail.trim(),
      enquiryType: payload.type === 'taxi' ? 'taxi' : payload.type === 'hotel' ? 'hotel' : 'package',
      itemTitle: payload.title || destination,
      destination,
      duration,
      travelDate: travelDate || 'Flexible',
      adults,
      children,
      pickupHub,
      specialRequests
    })
      .then((res) => {
        setIsSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setDraftId(res.leadId);
          setWhatsappUrl(res.whatsappUrl || buildWhatsAppUrl(buildEnquirySummary()));
          setSubmitted(true);
          try {
            window.open(res.whatsappUrl || buildWhatsAppUrl(buildEnquirySummary()), '_blank', 'noopener,noreferrer');
          } catch {
            // Popup blocked; confirmation screen provides direct WhatsApp button
          }
        } else {
          setSubmissionError(
            res.error || 'Could not confirm enquiry with desk server. Please retry or use WhatsApp directly.'
          );
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setSubmissionError('Network error connecting to booking server. Please retry or contact us via WhatsApp.');
      });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[#070A09]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enquiry-title"
      aria-describedby="quick-enquiry-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-xl rounded-3xl bg-[#FAF8F3] text-[#162620] border border-[#162620]/15 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-[#162620] text-[#FAF8F3] px-5 sm:px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E9D7B7] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Bagdogra Operations Desk · Custom Trip Quote
            </span>
            <h2 id="quick-enquiry-title" className="font-serif-display text-2xl sm:text-3xl font-light text-white leading-tight">
              {payload.title ? `Enquire: ${payload.title}` : 'Plan Your Trip'}
            </h2>
            <p id="quick-enquiry-desc" className="text-xs sm:text-sm text-[#FAF8F3]/80 mt-0.5">
              {payload.subtitle || 'Share your travel details and get a clear written quote on WhatsApp or email.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close enquiry modal"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmitEnquiry} className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {submitted ? (
            <div className="space-y-4 py-1">
              <div className="p-4 rounded-2xl bg-white border border-[#B88B4A]/40 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                  Enquiry Logged · Reference #{draftId || 'READY'}
                </div>
                <p className="text-sm text-[#4E5A55] leading-relaxed">
                  Thank you, <strong className="text-[#162620]">{travellerName}</strong>. Our local team has received your enquiry and will respond promptly.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#162620] text-[#F4F0E8] text-xs font-mono-tech leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap select-all">
                {buildEnquirySummary()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl || buildWhatsAppUrl(buildEnquirySummary())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Continue on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(buildEnquirySummary());
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2500);
                  }}
                  className="min-h-[46px] px-4 py-2.5 rounded-full bg-white border border-[#162620]/20 text-sm font-semibold text-[#162620] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4 text-[#C85A32]" />}
                  <span>{copied ? 'Copied!' : 'Copy Details'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#162620]/10 text-xs">
                <div className="flex items-center gap-4">
                  <a href={`tel:${COMPANY_INFO.phone_primary}`} className="inline-flex items-center gap-1 font-medium text-[#162620] hover:text-[#C85A32]">
                    <PhoneCall className="w-3.5 h-3.5" /> {COMPANY_INFO.phone_display}
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent('Travel Enquiry - ' + destination)}&body=${encodeURIComponent(buildEnquirySummary())}`}
                    className="inline-flex items-center gap-1 font-medium text-[#162620] hover:text-[#C85A32]"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-full bg-[#162620] text-white font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="quick-modal-name" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Your Full Name *
                  </label>
                  <input
                    id="quick-modal-name"
                    type="text"
                    required
                    placeholder="e.g. Aarav Sen"
                    value={travellerName}
                    onChange={(e) => setTravellerName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>
                <div>
                  <label htmlFor="quick-modal-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    id="quick-modal-phone"
                    type="tel"
                    required
                    placeholder="+91 98XXXXXXXX"
                    value={travellerPhone}
                    onChange={(e) => {
                      setTravellerPhone(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="quick-modal-dest" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Destination / Region
                  </label>
                  <select
                    id="quick-modal-dest"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  >
                    <option value="Sikkim & Darjeeling">Sikkim &amp; Darjeeling</option>
                    <option value="North Sikkim (Lachung & Lachen)">North Sikkim (Lachung &amp; Lachen)</option>
                    <option value="Bhutan (Phuentsholing, Thimphu & Paro)">Bhutan Cultural Tour</option>
                    <option value="Meghalaya - The Abode of Clouds">Meghalaya (Shillong &amp; Cherrapunji)</option>
                    {DESTINATIONS.map((d) => (
                      <option key={d.slug} value={d.name}>
                        {d.name.split(' - ')[0]} ({d.state_region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quick-modal-email" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    id="quick-modal-email"
                    type="email"
                    placeholder="you@example.com"
                    value={travellerEmail}
                    onChange={(e) => {
                      setTravellerEmail(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="quick-modal-date" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Travel Date
                  </label>
                  <input
                    id="quick-modal-date"
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="quick-modal-duration" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Duration
                  </label>
                  <select
                    id="quick-modal-duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620]"
                  >
                    <option value="3 Days / 2 Nights">2N / 3D</option>
                    <option value="4 Days / 3 Nights">3N / 4D</option>
                    <option value="5 Days / 4 Nights">4N / 5D</option>
                    <option value="6 Days / 5 Nights">5N / 6D</option>
                    <option value="7 Days / 6 Nights">6N / 7D</option>
                    <option value="8+ Days Custom">8+ Days</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="quick-modal-adults" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Adults
                  </label>
                  <input
                    id="quick-modal-adults"
                    type="number"
                    min={1}
                    max={30}
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620]"
                  />
                </div>
                <div>
                  <label htmlFor="quick-modal-children" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                    Children
                  </label>
                  <input
                    id="quick-modal-children"
                    type="number"
                    min={0}
                    max={20}
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="quick-modal-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#162620] mb-1">
                  Hotel Tier, Pickup Hub &amp; Special Notes (Optional)
                </label>
                <textarea
                  id="quick-modal-notes"
                  rows={2}
                  placeholder="Mention pickup airport/station (Bagdogra / NJP / Guwahati), permit questions, or hotel preferences..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#162620]/15 text-sm text-[#162620] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              {validationError && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {validationError}
                </div>
              )}

              {submissionError && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="w-4 h-4" /> {submissionError}
                  </div>
                  <a
                    href={buildWhatsAppUrl(buildEnquirySummary())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] underline"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Message directly on WhatsApp ({COMPANY_INFO.phone_display})
                  </a>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 min-h-[46px] px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Sending...' : 'Send Quote Request & Open WhatsApp'}
                </button>
                <a
                  href={`tel:${COMPANY_INFO.phone_primary}`}
                  className="min-h-[46px] px-5 py-2.5 rounded-full bg-white border border-[#162620]/20 hover:border-[#B88B4A] text-[#162620] text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
                >
                  <PhoneCall className="w-4 h-4 text-[#C85A32]" />
                  <span>Call Desk</span>
                </a>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
