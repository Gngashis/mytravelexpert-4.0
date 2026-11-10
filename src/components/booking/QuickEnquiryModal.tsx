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
  ArrowRight
} from 'lucide-react';
import { COMPANY_INFO, PACKAGES, DESTINATIONS, buildWhatsAppUrl, formatINR } from '../../data/businessData';

export interface QuickEnquiryPayload {
  type?: 'package' | 'destination' | 'hotel' | 'taxi' | 'custom';
  title?: string;
  subtitle?: string;
  priceLabel?: string;
  defaultDestination?: string;
  defaultDuration?: string;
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
  const [step, setStep] = useState<1 | 2>(1);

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
  const [submitted, setSubmitted] = useState(false);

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
      payload.title ? `• Selected Item: ${payload.title} (${payload.priceLabel || 'Published Tariff'})` : null,
      selectedPkg ? `• Tour Package: ${selectedPkg.name} (${selectedPkg.price_current})` : null,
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
      `Please confirm permit requirements, hotel availability, and total INR quote (+ applicable GST).`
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
    setSubmitted(true);
    const url = buildWhatsAppUrl(buildEnquirySummary());
    window.open(url, '_blank', 'noopener,noreferrer');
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
        {/* Top vibrant Himalayan header */}
        <div className="bg-gradient-to-r from-[#153D35] via-[#087F5B] to-[#00A99D] text-[#FFFDF7] px-5 sm:px-7 py-5 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF7]/15 text-[#F5B82E] font-mono-tech text-[10px] uppercase tracking-[0.2em] mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Bagdogra (IXB) Direct Trip Desk · Instant Enquiry
            </div>
            <h2 id="quick-enquiry-title" className="font-serif-display text-2xl sm:text-3xl leading-tight text-[#FFFDF7]">
              {payload.title ? `Book / Enquire: ${payload.title}` : 'Plan & Book Your Himalayan Journey'}
            </h2>
            <p id="quick-enquiry-desc" className="text-xs sm:text-sm text-[#FFFDF7]/85 mt-1">
              {payload.subtitle || 'Customise dates, travellers, and pickup hub — prepared for instant WhatsApp or call confirmation.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close booking modal"
            className="w-11 h-11 rounded-full bg-[#FFFDF7]/15 hover:bg-[#FFFDF7]/25 flex items-center justify-center text-[#FFFDF7] transition shrink-0 cursor-pointer"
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
        <div className="px-5 sm:px-7 pt-4 pb-2 flex items-center justify-between border-b border-[#153D35]/10 bg-[#FFFDF7]">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                step === 1
                  ? 'bg-[#00A99D] text-[#FFFDF7] shadow-sm'
                  : 'bg-[#E6F4EF] text-[#153D35] hover:bg-[#00A99D]/20'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#FFFDF7]/20 flex items-center justify-center font-mono-tech text-[11px]">1</span>
              Trip Parameters
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                step === 2
                  ? 'bg-[#FF704F] text-[#FFFDF7] shadow-sm'
                  : 'bg-[#E6F4EF] text-[#153D35] hover:bg-[#FF704F]/20'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#FFFDF7]/20 flex items-center justify-center font-mono-tech text-[11px]">2</span>
              Traveller Details & Confirm
            </button>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono-tech text-[#087F5B]">
            <ShieldCheck className="w-3.5 h-3.5" /> Zero Hidden Markups
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleDispatchWhatsApp} className="p-5 sm:p-7 overflow-y-auto space-y-5 flex-1">
          {step === 1 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quick-modal-dest" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Destination / Circuit
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#00A99D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="quick-modal-dest"
                      aria-label="Destination or Circuit"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35] focus:outline-none focus:border-[#00A99D]"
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
                  <label htmlFor="quick-modal-pkg" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Pin to a Published Package – optional
                  </label>
                  <select
                    id="quick-modal-pkg"
                    aria-label="Pin to a Published Package"
                    value={selectedPackageSlug}
                    onChange={(e) => setSelectedPackageSlug(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35] focus:outline-none focus:border-[#00A99D]"
                  >
                    <option value="">Custom / Tailor-Made Itinerary</option>
                    {PACKAGES.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} — {p.price_current}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="quick-modal-date" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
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
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-duration" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Duration
                  </label>
                  <select
                    id="quick-modal-duration"
                    aria-label="Duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35]"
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
                  <label htmlFor="quick-modal-hub" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Arrival Gateway Hub
                  </label>
                  <select
                    id="quick-modal-hub"
                    aria-label="Arrival Gateway Hub"
                    value={pickupHub}
                    onChange={(e) => setPickupHub(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35]"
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Adults (12+ yrs)
                  </label>
                  <div className="flex items-center justify-between rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono-tech text-sm font-bold text-[#153D35] flex items-center gap-1.5">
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Children
                  </label>
                  <div className="flex items-center justify-between rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      className="w-9 h-9 rounded-lg bg-[#FFFDF7] border border-[#153D35]/15 text-[#153D35] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono-tech text-sm font-bold text-[#153D35]">{children}</span>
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
                  <label htmlFor="quick-modal-stay" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
                    Stay Category
                  </label>
                  <select
                    id="quick-modal-stay"
                    aria-label="Stay Category"
                    value={hotelTier}
                    onChange={(e) => setHotelTier(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm font-medium text-[#153D35]"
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
                    <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#087F5B]">
                      Indicative Package Tariff ({adults} Adults)
                    </div>
                    <div className="text-lg font-bold text-[#153D35]">
                      {formatINR(selectedPkg.price_current_num * adults)}{' '}
                      <span className="text-xs font-normal text-[#153D35]/75">
                        ({selectedPkg.price_current} · + applicable GST per Terms §2)
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono-tech px-2.5 py-1 rounded-full bg-[#F5B82E]/30 text-[#153D35] font-semibold">
                    {selectedPkg.duration}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <a
                  href={`tel:${COMPANY_INFO.phone_primary}`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#087F5B] hover:text-[#00A99D]"
                >
                  <Phone className="w-4 h-4" /> Call Desk: {COMPANY_INFO.phone_display}
                </a>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-himalayan-coral px-6 py-3 text-xs sm:text-sm uppercase tracking-wider cursor-pointer"
                >
                  Continue to Traveller Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quick-modal-name" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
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
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-modal-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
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
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="quick-modal-email" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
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
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                />
              </div>

              {validationError && (
                <div role="alert" className="p-3 rounded-xl bg-[#FFF3EE] border border-[#FF704F] text-xs font-medium text-[#153D35]">
                  {validationError}
                </div>
              )}

              <div>
                <label htmlFor="quick-modal-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#153D35]/80 mb-1.5">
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm text-[#153D35]"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF8E7] border border-[#F5B82E]/50 text-xs text-[#153D35] leading-relaxed">
                <strong>Transparent Booking Process:</strong> Submitting prepares your structured itinerary request for direct confirmation with our Bagdogra operations desk via WhatsApp (<span className="font-mono-tech">{COMPANY_INFO.phone_display}</span>) or email. Per Terms &amp; Conditions §1–2, bookings are confirmed upon deposit/payment after permit &amp; room verification; applicable GST is added to final invoicing.
              </div>

              {submitted && (
                <div className="p-3.5 rounded-2xl bg-[#E6F4EF] border border-[#087F5B] text-xs text-[#153D35] flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#087F5B] shrink-0" />
                  <span>
                    Your enquiry summary has been prepared! If WhatsApp did not open automatically, click{' '}
                    <a
                      href={buildWhatsAppUrl(buildEnquirySummary())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-[#087F5B]"
                    >
                      Open WhatsApp Dispatch
                    </a>{' '}
                    or call {COMPANY_INFO.phone_display}.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#153D35]/20 text-xs font-semibold text-[#153D35] hover:bg-[#E6F4EF] cursor-pointer"
                >
                  ← Back to Trip Parameters
                </button>
                <button
                  type="submit"
                  className="btn-himalayan-coral px-6 py-3 text-xs sm:text-sm uppercase tracking-wider cursor-pointer"
                >
                  Send Enquiry via WhatsApp Desk <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
