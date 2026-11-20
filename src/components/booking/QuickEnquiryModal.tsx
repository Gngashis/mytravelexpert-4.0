import React, { useEffect, useState, useRef } from 'react';
import {
  X,
  Calendar,
  Users,
  MapPin,
  Phone,
  User,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Car,
  Building2,
  Compass,
  ArrowRight,
  Copy,
  Check,
  Mail,
  PhoneCall,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';
import { COMPANY_INFO, PACKAGES, DESTINATIONS, buildWhatsAppUrl, formatINR } from '../../data/businessData';
import { saveSubmission } from '../../data/storage';
import { submitEnquiry } from '../../services/enquiryService';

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
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draftId, setDraftId] = useState('');
  const [copied, setCopied] = useState(false);

  const [destination, setDestination] = useState('Sikkim & Darjeeling');
  const [selectedPackageSlug, setSelectedPackageSlug] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [duration, setDuration] = useState('5 Days / 4 Nights');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [hotelTier, setHotelTier] = useState<'Standard' | 'Deluxe Partner' | 'Premier Resort'>('Deluxe Partner');
  const [pickupHub, setPickupHub] = useState<'Bagdogra Airport (IXB)' | 'NJP Railway Station' | 'Paro Airport (PBH)' | 'Siliguri'>('Bagdogra Airport (IXB)');

  const [travellerName, setTravellerName] = useState('');
  const [travellerPhone, setTravellerPhone] = useState('');
  const [travellerEmail, setTravellerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const [submitted, setSubmitted] = useState(false);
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
        if (found) setSelectedPackageSlug(found.slug);
      } else {
        setSelectedPackageSlug('');
      }
      if (detail.notes) setSpecialRequests(detail.notes);
      setSubmitted(false);
      setStep(1);
      setIsOpen(true);
    };

    window.addEventListener('mte:open-enquiry', handleOpen);
    return () => {
      window.removeEventListener('mte:open-enquiry', handleOpen);
    };
  }, []);

  // Body scroll lock & focus trap & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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

    // Initial focus into modal
    const focusTimer = setTimeout(() => {
      if (modalRef.current) {
        const firstInput = modalRef.current.querySelector<HTMLElement>('input, select, textarea, button');
        firstInput?.focus();
      }
    }, 40);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen, step]);

  if (!isOpen) return null;

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedPackageSlug);

  const buildEnquirySummary = () => {
    const lines = [
      `Namaste MyTravelExpert Bagdogra Desk!`,
      `I would like to request a confirmed Himalayan travel quote:`,
      payload.title ? `• Selected Item: ${payload.title}` : null,
      selectedPkg ? `• Tour Package: ${selectedPkg.name} (${selectedPkg.duration})` : null,
      `• Region / Circuit: ${destination}`,
      `• Duration: ${duration}`,
      `• Preferred Travel Date: ${travelDate || 'Flexible / Upcoming Season'}`,
      `• Travellers: ${adults} Adults${children > 0 ? `, ${children} Children` : ''}`,
      `• Preferred Stay Tier: ${hotelTier}`,
      `• Arrival Pickup Hub: ${pickupHub}`,
      travellerName ? `• Name: ${travellerName}` : null,
      travellerPhone ? `• Phone / WhatsApp: ${travellerPhone}` : null,
      travellerEmail ? `• Email: ${travellerEmail}` : null,
      specialRequests ? `• Notes / Custom Requests: ${specialRequests}` : null,
      `Please confirm permit requirements, hotel availability, and custom itinerary quotation.`
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleDispatchWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneDigits = travellerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setValidationError('Please enter a valid 10 to 15 digit mobile or WhatsApp number.');
      return;
    }
    if (travellerEmail.trim() && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(travellerEmail.trim())) {
      setValidationError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }
    setValidationError('');
    setSubmissionError('');
    setIsSubmitting(true);

    submitEnquiry({
      customerName: travellerName || 'Himalayan Traveller',
      phone: travellerPhone,
      email: travellerEmail,
      enquiryType: payload.type === 'taxi' ? 'taxi' : payload.type === 'hotel' ? 'hotel' : 'package',
      itemTitle: payload.title || destination,
      destination,
      duration,
      travelDate: travelDate || 'Flexible',
      adults,
      children,
      hotelTier,
      pickupHub,
      specialRequests
    }).then((res) => {
      setIsSubmitting(false);
      if (res.ok && res.serverAccepted) {
        setDraftId(res.leadId);
        setSubmitted(true);
        setStep(3);
        try {
          window.open(res.whatsappUrl, '_blank', 'noopener,noreferrer');
        } catch {
          // Popup blocked or not supported; user is on Step 3 with direct links & copy
        }
      } else {
        setSubmissionError(res.error || 'Server registration could not be confirmed. Please retry or connect with our desk directly.');
      }
    }).catch((err) => {
      setIsSubmitting(false);
      setSubmissionError('Network error connecting to booking server. Please retry or contact our Bagdogra desk directly.');
    });
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-[#0B2621]/80 backdrop-blur-md animate-fadeIn"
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
        className="relative w-full max-w-2xl rounded-3xl bg-[#FFFDF7] text-[#153D35] border-2 border-[#00A99D]/30 shadow-[0_32px_90px_rgba(7,28,24,0.65)] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Top Cloudline & Cedar header */}
        <div className="bg-[#162620] text-[#F4F0E8] px-5 sm:px-7 py-5 flex items-start justify-between gap-4 border-b border-[#B88B4A]/35">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1318]/65 border border-[#B88B4A]/35 text-[#B88B4A] font-mono-tech text-[10px] uppercase tracking-[0.2em] mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Bagdogra (IXB) Mountain Desk · Bespoke Quotation
            </div>
            <h2 id="quick-enquiry-title" className="font-serif-display text-2xl sm:text-3xl font-light leading-tight text-[#F4F0E8]">
              {payload.title ? `Enquire: ${payload.title}` : 'Plan Your Himalayan Journey'}
            </h2>
            <p id="quick-enquiry-desc" className="text-xs sm:text-sm text-[#F4F0E8]/80 mt-1">
              {payload.subtitle || 'Customise dates, travellers, and pickup hub — prepared for direct Bagdogra desk confirmation.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close booking modal"
            className="w-11 h-11 rounded-full bg-[#F4F0E8]/10 hover:bg-[#F4F0E8]/20 border border-[#F4F0E8]/15 flex items-center justify-center text-[#F4F0E8] transition shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected context banner if opened from a specific card */}
        {payload.title && (
          <div className="bg-[#E6F4EF] border-b border-[#00A99D]/25 px-5 sm:px-7 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#153D35]">
              {payload.type === 'taxi' ? (
                <Car className="w-4 h-4 text-[#087F5B]" />
              ) : payload.type === 'hotel' ? (
                <Building2 className="w-4 h-4 text-[#087F5B]" />
              ) : (
                <Compass className="w-4 h-4 text-[#087F5B]" />
              )}
              <span className="font-semibold">{payload.title}</span>
            </div>
            {payload.priceLabel && (
              <span className="px-3 py-1 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-xs font-semibold">
                {payload.priceLabel}
              </span>
            )}
          </div>
        )}

        {/* Step Indicator */}
        <div className="px-5 sm:px-7 pt-4 pb-2 flex items-center justify-between border-b border-[#0F2922]/10 bg-[#FBF9F4]">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                step === 1
                  ? 'bg-[#0D7A6F] text-[#FBF9F4] shadow-sm'
                  : 'bg-[#F3EFE6] text-[#0F2922] hover:bg-[#0D7A6F]/20'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#FBF9F4]/20 flex items-center justify-center font-mono-tech text-xs font-bold">1</span>
              Trip Parameters
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                step === 2
                  ? 'bg-[#D96B27] text-[#FBF9F4] shadow-sm'
                  : 'bg-[#F3EFE6] text-[#0F2922] hover:bg-[#D96B27]/20'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#FBF9F4]/20 flex items-center justify-center font-mono-tech text-xs font-bold">2</span>
              Traveller Details
            </button>
            {submitted && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                  step === 3
                    ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm'
                    : 'bg-[#F3EFE6] text-[#0F2922] hover:bg-[#0F2922]/20'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-[#D96B27] text-[#FBF9F4] flex items-center justify-center font-mono-tech text-xs font-bold">3</span>
                Dispatch &amp; Confirm
              </button>
            )}
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono-tech text-[#0D7A6F] font-bold">
            <ShieldCheck className="w-4 h-4 text-[#0D7A6F]" /> Zero Hidden Markups
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleDispatchWhatsApp} className="p-5 sm:p-7 overflow-y-auto space-y-5 flex-1">
          {step === 1 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quick-modal-dest" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Destination / Circuit
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="quick-modal-dest"
                      aria-label="Destination or Circuit"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base font-medium text-[#153D35] focus:outline-none focus:border-[#00A99D]"
                    >
                      <option value="Sikkim & Darjeeling">Sikkim & Darjeeling Grand Circuit</option>
                      <option value="North Sikkim (Lachung & Lachen)">North Sikkim (Lachung, Yumthang & Gurudongmar)</option>
                      <option value="Bhutan (Phuentsholing, Thimphu & Paro)">Bhutan Overland / Paro Kingdom</option>
                      <option value="Darjeeling, Kalimpong & Kurseong">Darjeeling, Kalimpong, Kurseong & Mirik</option>
                      <option value="Zuluk & Old Silk Route">Zuluk & Old Silk Route (East Sikkim)</option>
                      <option value="Dooars Wildlife (Gorumara & Jaldapara)">Dooars Wildlife Safari Circuit</option>
                      {DESTINATIONS.map((d) => (
                        <option key={d.slug} value={d.name}>
                          {d.name} ({d.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-pkg" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Pin to a Published Package – optional
                  </label>
                  <select
                    id="quick-modal-pkg"
                    aria-label="Pin to a Published Package"
                    value={selectedPackageSlug}
                    onChange={(e) => setSelectedPackageSlug(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base font-medium text-[#153D35] focus:outline-none focus:border-[#00A99D]"
                  >
                    <option value="">Custom / Tailor-Made Itinerary</option>
                    {PACKAGES.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.duration})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="quick-modal-date" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Preferred Travel Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      id="quick-modal-date"
                      aria-label="Preferred Travel Date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full min-h-[46px] pl-10 pr-3 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-duration" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Duration
                  </label>
                  <select
                    id="quick-modal-duration"
                    aria-label="Duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base font-medium text-[#153D35]"
                  >
                    <option value="3 Days / 2 Nights">3 Days / 2 Nights</option>
                    <option value="4 Days / 3 Nights">4 Days / 3 Nights</option>
                    <option value="5 Days / 4 Nights">5 Days / 4 Nights</option>
                    <option value="6 Days / 5 Nights">6 Days / 5 Nights</option>
                    <option value="7 Days / 6 Nights">7 Days / 6 Nights</option>
                    <option value="8+ Days Custom Expedition">8+ Days Custom</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="quick-modal-hub" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Arrival Gateway Hub
                  </label>
                  <select
                    id="quick-modal-hub"
                    aria-label="Arrival Gateway Hub"
                    value={pickupHub}
                    onChange={(e) => setPickupHub(e.target.value as any)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base font-medium text-[#153D35]"
                  >
                    <option value="Bagdogra Airport (IXB)">Bagdogra Airport (IXB)</option>
                    <option value="NJP Railway Station">NJP Railway Station</option>
                    <option value="Paro Airport (PBH)">Paro Airport (PBH)</option>
                    <option value="Siliguri">Siliguri Town</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Adults (12+ yrs)
                  </label>
                  <div className="flex items-center justify-between rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 px-2 py-1 min-h-[46px]">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono-tech text-base font-bold text-[#153D35] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#00A99D]" /> {adults}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdults(Math.min(24, adults + 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Children
                  </label>
                  <div className="flex items-center justify-between rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 px-2 py-1 min-h-[46px]">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono-tech text-base font-bold text-[#153D35]">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren(Math.min(12, children + 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-stay" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Stay Category
                  </label>
                  <select
                    id="quick-modal-stay"
                    aria-label="Stay Category"
                    value={hotelTier}
                    onChange={(e) => setHotelTier(e.target.value as any)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base font-medium text-[#153D35]"
                  >
                    <option value="Standard">Standard Mountain Stay</option>
                    <option value="Deluxe Partner">Deluxe Partner Hotel</option>
                    <option value="Premier Resort">Premier Resort / Heritage</option>
                  </select>
                </div>
              </div>

              {selectedPkg && (
                <div className="p-4 rounded-2xl bg-[#E6F4EF] border border-[#00A99D]/30 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono-tech uppercase tracking-wider text-[#087F5B] font-semibold">
                      Selected Circuit ({adults} Adults{children > 0 ? `, ${children} Children` : ''})
                    </div>
                    <div className="text-base sm:text-lg font-bold text-[#153D35]">
                      {selectedPkg.name}
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-mono-tech px-3 py-1 rounded-full bg-[#0D7A6F]/20 text-[#087F5B] font-bold">
                    {selectedPkg.duration}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <a
                  href={`tel:${COMPANY_INFO.phone_primary}`}
                  className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-[#087F5B] hover:text-[#00A99D]"
                >
                  <Phone className="w-4 h-4" /> Call Desk: {COMPANY_INFO.phone_display}
                </a>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-himalayan-coral px-6 py-3 text-sm sm:text-base uppercase tracking-wider cursor-pointer font-bold"
                >
                  Continue to Traveller Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : step === 2 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quick-modal-name" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      id="quick-modal-name"
                      aria-label="Your Full Name"
                      required
                      placeholder="e.g. Aarav Sen"
                      value={travellerName}
                      onChange={(e) => setTravellerName(e.target.value)}
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-phone" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                    WhatsApp / Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      id="quick-modal-phone"
                      aria-label="WhatsApp or Mobile Number"
                      required
                      pattern="^[+]?[0-9\s\-()]{10,18}$"
                      title="Enter a 10 to 15 digit phone number"
                      placeholder="+91 98XXXXXXXX"
                      value={travellerPhone}
                      onChange={(e) => {
                        setTravellerPhone(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="quick-modal-email" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                  Email Address (Optional — for PDF Itinerary Quote)
                </label>
                <input
                  type="email"
                  id="quick-modal-email"
                  aria-label="Email Address"
                  pattern="^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$"
                  title="Enter a valid email address (e.g. name@domain.com)"
                  placeholder="you@example.com"
                  value={travellerEmail}
                  onChange={(e) => {
                    setTravellerEmail(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                />
              </div>

              {validationError && (
                <div role="alert" className="p-3.5 rounded-xl bg-[#FFF3EE] border border-[#FF704F] text-sm font-medium text-[#153D35]">
                  {validationError}
                </div>
              )}

              <div>
                <label htmlFor="quick-modal-notes" className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#153D35] mb-1.5">
                  Special Requests / Permit or Room Notes
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    rows={3}
                    id="quick-modal-notes"
                    aria-label="Special Requests or Permit Notes"
                    placeholder="Mention Nathula / Gurudongmar permit needs, child ages, senior citizen preferences, or specific vehicle requests..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3EFE6] border border-[#D96B27]/40 text-xs sm:text-sm text-[#0F2922] leading-relaxed">
                <strong>Transparent Booking Process:</strong> Submitting formats your itinerary request for direct confirmation with our Bagdogra operations desk via WhatsApp (<span className="font-mono-tech font-semibold">{COMPANY_INFO.phone_display}</span>), direct call, or email. Per Terms &amp; Conditions §1–2, bookings are confirmed upon deposit/payment after permit &amp; room verification; applicable GST is added to final invoicing.
              </div>

              {submissionError && (
                <div className="p-4 rounded-2xl bg-[#FFF1F0] border-2 border-[#D9383A] text-[#14211D] space-y-2 animate-fadeIn" role="alert">
                  <div className="flex items-center gap-2 text-[#D9383A] font-mono-tech text-xs uppercase font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    Enquiry Registration Incomplete
                  </div>
                  <p className="text-xs sm:text-sm text-[#14211D] leading-relaxed">
                    {submissionError}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-full bg-[#D9383A] text-white font-mono-tech text-xs uppercase tracking-wider font-bold hover:brightness-110 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? 'Retrying...' : 'Retry Registration'}
                    </button>
                    <a
                      href={buildWhatsAppUrl(buildEnquirySummary())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full bg-[#0D7A6F] text-white font-mono-tech text-xs uppercase tracking-wider font-bold hover:brightness-110 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Connect via WhatsApp ({COMPANY_INFO.phone_display})
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#0F2922]/20 text-xs sm:text-sm font-semibold text-[#0F2922] hover:bg-[#F3EFE6] cursor-pointer"
                >
                  ← Back to Trip Parameters
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-himalayan-coral px-6 py-3 text-sm sm:text-base uppercase tracking-wider cursor-pointer font-bold disabled:opacity-50"
                >
                  {isSubmitting ? 'Registering with Bagdogra Desk...' : 'Stage & Dispatch Request'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-5 py-2">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F3EFE6] border border-[#0D7A6F]/30 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-[#0F2922] text-[#00A99D] font-mono-tech text-xs font-bold">
                    Bagdogra Ledger Ref: #{draftId || 'READY'}
                  </span>
                  <span className="font-mono-tech text-xs text-[#0D7A6F] font-semibold">
                    Bagdogra Travel Desk · Verified
                  </span>
                </div>
                <h3 className="font-serif-display text-xl sm:text-2xl text-[#0F2922]">
                  Enquiry received — Reference #{draftId || 'READY'}
                </h3>
                <p className="text-sm sm:text-base text-[#14211D] leading-relaxed">
                  Your enquiry has been durably recorded in our Bagdogra operations ledger (Ref: <strong>#{draftId}</strong>). Our trip coordinator will review hotel room allocations, vehicle permits, and seasonal logistics, then connect directly with you.
                </p>
              </div>

              {/* Formatted Summary Box */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0F2922] font-bold">
                    Compiled Itinerary Summary
                  </span>
                  <span className="text-xs text-[#0D7A6F] font-mono-tech font-semibold">
                    Ready to send or copy
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#0F2922] text-[#FBF9F4] font-mono-tech text-xs sm:text-sm leading-relaxed max-h-44 overflow-y-auto whitespace-pre-wrap select-all border border-[#0D7A6F]/40 shadow-inner">
                  {buildEnquirySummary()}
                </div>
              </div>

              {/* Delivery Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl(buildEnquirySummary())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-himalayan-coral min-h-[48px] px-5 py-3 text-sm sm:text-base uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer font-bold"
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
                    setTimeout(() => setCopied(false), 3000);
                  }}
                  className="min-h-[48px] px-5 py-3 rounded-full bg-[#F3EFE6] border-2 border-[#0F2922]/20 hover:border-[#0D7A6F] text-[#0F2922] font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#0D7A6F]" />
                      <span className="text-[#0D7A6F]">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#D96B27]" />
                      <span>Copy Text to Clipboard</span>
                    </>
                  )}
                </button>

                <a
                  href={`tel:${COMPANY_INFO.phone}`}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#FBF9F4] border border-[#0F2922]/20 hover:border-[#0D7A6F] text-[#0F2922] font-mono-tech text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-[#0D7A6F]" />
                  <span>Call Desk: {COMPANY_INFO.phone_display}</span>
                </a>

                <a
                  href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent('Himalayan Tour Enquiry - ' + destination)}&body=${encodeURIComponent(buildEnquirySummary())}`}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#FBF9F4] border border-[#0F2922]/20 hover:border-[#0D7A6F] text-[#0F2922] font-mono-tech text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#D96B27]" />
                  <span>Email Dispatch Desk</span>
                </a>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#0F2922]/10">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-[#0F2922]/70 hover:text-[#0F2922] underline cursor-pointer"
                >
                  ← Edit Traveller Details
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[44px] px-6 py-2 rounded-full bg-[#0F2922] text-[#FBF9F4] text-xs font-semibold hover:bg-[#0F2922]/90 cursor-pointer"
                >
                  Done / Close
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
