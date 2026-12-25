import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  Edit3,
  MapPin,
  MessageCircle,
  Sparkles,
  Users
} from 'lucide-react';
import { DESTINATIONS, buildWhatsAppUrl } from '../../data/businessData';

type BookingMode = 'packages' | 'cabs';
type CabServiceType = 'Airport / Railway Transfer' | 'Local Sightseeing' | 'Point-to-Point / Custom Journey';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+975', label: 'BT (+975)' },
  { code: '+977', label: 'NP (+977)' },
  { code: '+880', label: 'BD (+880)' },
  { code: '+1', label: 'US/CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+971', label: 'UAE (+971)' }
] as const;

const DURATION_OPTIONS = [
  'Flexible / Undecided',
  '2N / 3D',
  '3N / 4D',
  '4N / 5D',
  '5N / 6D',
  '6N / 7D',
  '7N+ Custom'
] as const;

const CAB_HUB_SUGGESTIONS = [
  'Bagdogra Airport (IXB)',
  'NJP Railway Station',
  'Siliguri',
  'Darjeeling',
  'Gangtok',
  'Pelling',
  'Phuentsholing (Bhutan Gate)',
  'Guwahati Airport (GAU)'
] as const;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const HeroBookingBox: React.FC = () => {
  const [mode, setMode] = useState<BookingMode>('packages');

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState('2');

  // Tour Package fields
  const destinationOptions = useMemo(() => {
    const names = DESTINATIONS.map((d) => d.name.split(' - ')[0].split(' – ')[0].trim());
    return ['Darjeeling & Sikkim (Combined)', ...Array.from(new Set(names))];
  }, []);
  const [destination, setDestination] = useState('Darjeeling & Sikkim (Combined)');
  const [duration, setDuration] = useState('4N / 5D');

  // Private Cab fields
  const [cabService, setCabService] = useState<CabServiceType>('Airport / Railway Transfer');
  const [pickup, setPickup] = useState('Bagdogra Airport (IXB)');
  const [dropoff, setDropoff] = useState('Gangtok');

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewOpen, setReviewOpen] = useState(false);

  const todayIso = useMemo(() => getTodayIso(), []);

  const normalizePhoneForDialCode = (rawInput: string, dialCode: string): string => {
    const trimmed = rawInput.trim();
    const dialDigits = dialCode.replace(/\D/g, '');
    const stripped = trimmed.replace(new RegExp(`^\\+?${dialDigits}[\\s-]*`), '');
    return stripped.trim();
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    const cleanName = fullName.trim();
    const normalizedPhone = normalizePhoneForDialCode(whatsappNumber, countryCode);
    const digits = normalizedPhone.replace(/\D/g, '');

    if (!cleanName || cleanName.length < 2) {
      next.fullName = 'Please enter your full name.';
    } else if (cleanName.length > 80) {
      next.fullName = 'Please keep your name under 80 characters.';
    }
    if (!digits || digits.length < 7 || digits.length > 14) {
      next.whatsappNumber = 'Enter a valid WhatsApp number (7–14 digits).';
    }
    if (!travelDate) {
      next.travelDate = 'Please select your preferred travel date.';
    } else if (travelDate < todayIso) {
      next.travelDate = 'Travel date cannot be in the past.';
    }

    const pax = Number(travellers);
    if (!Number.isFinite(pax) || !Number.isInteger(pax) || pax < 1 || pax > 40) {
      next.travellers = 'Enter a whole number between 1 and 40 travellers.';
    }

    if (mode === 'packages') {
      if (!destination.trim()) {
        next.destination = 'Please choose a destination.';
      }
    } else {
      if (!pickup.trim()) {
        next.pickup = 'Please enter a pickup location.';
      }
      if (!dropoff.trim()) {
        next.dropoff = 'Please enter a drop-off location.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const formattedMessage = useMemo(() => {
    const normalizedPhone = normalizePhoneForDialCode(whatsappNumber, countryCode);
    const cleanPhone = `${countryCode} ${normalizedPhone}`;
    if (mode === 'packages') {
      return [
        'Hello MyTravelExpert! I would like to enquire about a Tour Package.',
        '',
        `• Service: Tour Package Enquiry`,
        `• Name: ${fullName.trim()}`,
        `• WhatsApp: ${cleanPhone}`,
        `• Destination: ${destination}`,
        `• Preferred Date: ${travelDate}`,
        `• Duration: ${duration}`,
        `• Travellers: ${travellers}`,
        '',
        'Please share availability and a tailored itinerary quote.'
      ].join('\n');
    }
    return [
      'Hello MyTravelExpert! I would like to enquire about a Private Cab.',
      '',
      `• Service: Private Cab (${cabService})`,
      `• Name: ${fullName.trim()}`,
      `• WhatsApp: ${cleanPhone}`,
      `• Pickup: ${pickup.trim()}`,
      `• Drop-off: ${dropoff.trim()}`,
      `• Travel Date: ${travelDate}`,
      `• Passengers: ${travellers}`,
      '',
      'Please share vehicle availability and transfer quote.'
    ].join('\n');
  }, [mode, fullName, countryCode, whatsappNumber, destination, travelDate, duration, travellers, cabService, pickup, dropoff]);

  const whatsappUrl = useMemo(() => buildWhatsAppUrl(formattedMessage), [formattedMessage]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setReviewOpen(true);
    }
  };

  const handleAskAria = () => {
    // Pass only non-personal trip preferences when the user explicitly clicks Ask Aria
    const prompt =
      mode === 'packages'
        ? `Plan a ${duration === 'Flexible / Undecided' ? 'tailor-made' : duration} itinerary for ${destination}${travellers ? ` for ${travellers} traveller(s)` : ''}${travelDate ? ` starting around ${travelDate}` : ''}.`
        : `Suggest a comfortable private cab transfer and sightseeing plan from ${pickup.trim() || 'Bagdogra Airport (IXB)'} to ${dropoff.trim() || 'Gangtok'}${travellers ? ` for ${travellers} passenger(s)` : ''}${travelDate ? ` on ${travelDate}` : ''}.`;

    window.dispatchEvent(
      new CustomEvent('mte-open-concierge', {
        detail: { tab: 'chat', prompt }
      })
    );
  };

  return (
    <aside
      aria-label="Plan Your Perfect Escape — Trip Enquiry & Private Cab Booking"
      className="w-full rounded-[26px] bg-[#0B1210]/84 backdrop-blur-xl border border-[#E2B974]/30 shadow-[0_28px_80px_-18px_rgba(0,0,0,0.75)] p-5 sm:p-6 text-[#F8F7F4]"
    >
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E2B974]">
            Instant Enquiry Desk
          </span>
          <span className="text-[10px] font-medium text-emerald-300/90 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            WhatsApp Verified
          </span>
        </div>
        <h2 className="font-serif-display text-2xl sm:text-[28px] font-light text-[#FAF8F3] leading-tight">
          Plan Your Perfect <em className="italic text-[#E9D7B7]">Escape</em>
        </h2>
        <p className="text-xs sm:text-[13px] text-[#F8F7F4]/72 mt-1">
          Tailor-made journeys. Local expertise. Unforgettable experiences.
        </p>
      </div>

      {/* Mode Switcher */}
      {!reviewOpen && (
        <div
          role="tablist"
          aria-label="Enquiry service mode"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#070A09]/70 border border-white/10 mb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'packages'}
            onClick={() => {
              setMode('packages');
              setErrors({});
            }}
            className={`min-h-[42px] rounded-lg px-3 py-2 text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === 'packages'
                ? 'bg-[#C85A32] text-white shadow-sm'
                : 'text-[#F8F7F4]/75 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Tour Packages</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cabs'}
            onClick={() => {
              setMode('cabs');
              setErrors({});
            }}
            className={`min-h-[42px] rounded-lg px-3 py-2 text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === 'cabs'
                ? 'bg-[#C85A32] text-white shadow-sm'
                : 'text-[#F8F7F4]/75 hover:text-white hover:bg-white/5'
            }`}
          >
            <Car className="w-4 h-4 shrink-0" />
            <span>Private Cabs</span>
          </button>
        </div>
      )}

      {/* Review Step (Customer confirms before opening WhatsApp) */}
      {reviewOpen ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#121C18]/90 border border-[#E2B974]/35 p-4 space-y-2.5 text-xs sm:text-[13px]">
            <div className="flex items-center gap-2 text-[#E9D7B7] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Review your enquiry before sending</span>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 pt-1 text-[#F8F7F4]/88">
              <dt className="text-[#F8F7F4]/55">Service</dt>
              <dd className="font-medium min-w-0 break-words">{mode === 'packages' ? 'Tour Package' : `Private Cab (${cabService})`}</dd>
              <dt className="text-[#F8F7F4]/55">Name</dt>
              <dd className="min-w-0 break-words">{fullName.trim()}</dd>
              <dt className="text-[#F8F7F4]/55">WhatsApp</dt>
              <dd className="min-w-0 break-words">{countryCode} {normalizePhoneForDialCode(whatsappNumber, countryCode)}</dd>
              {mode === 'packages' ? (
                <>
                  <dt className="text-[#F8F7F4]/55">Destination</dt>
                  <dd className="min-w-0 break-words">{destination}</dd>
                  <dt className="text-[#F8F7F4]/55">Duration</dt>
                  <dd className="min-w-0 break-words">{duration}</dd>
                </>
              ) : (
                <>
                  <dt className="text-[#F8F7F4]/55">Pickup</dt>
                  <dd className="min-w-0 break-words">{pickup.trim()}</dd>
                  <dt className="text-[#F8F7F4]/55">Drop-off</dt>
                  <dd className="min-w-0 break-words">{dropoff.trim()}</dd>
                </>
              )}
              <dt className="text-[#F8F7F4]/55">Date</dt>
              <dd className="min-w-0 break-words">{travelDate}</dd>
              <dt className="text-[#F8F7F4]/55">{mode === 'packages' ? 'Travellers' : 'Passengers'}</dt>
              <dd className="min-w-0 break-words">{travellers}</dd>
            </dl>
            <p className="text-[11px] text-[#F8F7F4]/55 pt-2 border-t border-white/10">
              This is an enquiry request, not a confirmed reservation. Our Bagdogra desk will confirm availability and share a written quote.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setReviewOpen(false)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-[13px] font-medium text-[#F8F7F4] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Details</span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-xs sm:text-[13px] font-semibold text-white inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>
          </div>
        </div>
      ) : (
        /* Form */
        <form onSubmit={handleReviewSubmit} noValidate className="space-y-3">
          {/* Name */}
          <div>
            <label htmlFor="mte-hero-name" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
              Full Name *
            </label>
            <input
              id="mte-hero-name"
              type="text"
              maxLength={80}
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
              }}
              placeholder="e.g. Rahul Sharma"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4] placeholder:text-[#F8F7F4]/35"
            />
            {errors.fullName && <p role="alert" className="text-[11px] text-[#FCA5A5] mt-1">{errors.fullName}</p>}
          </div>

          {/* WhatsApp Number with country code */}
          <div>
            <label htmlFor="mte-hero-phone" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
              WhatsApp Number *
            </label>
            <div className="flex gap-2">
              <select
                id="hero-booking-country-code"
                name="countryCode"
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-[106px] shrink-0 min-h-[42px] px-2 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-xs text-[#F8F7F4]"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#0B1210] text-[#F8F7F4]">
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                id="mte-hero-phone"
                type="tel"
                inputMode="tel"
                maxLength={22}
                autoComplete="tel-national"
                aria-invalid={Boolean(errors.whatsappNumber)}
                value={whatsappNumber}
                onChange={(e) => {
                  setWhatsappNumber(e.target.value);
                  if (errors.whatsappNumber) setErrors((p) => ({ ...p, whatsappNumber: '' }));
                }}
                placeholder="98765 43210"
                className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4] placeholder:text-[#F8F7F4]/35"
              />
            </div>
            {errors.whatsappNumber && <p role="alert" className="text-[11px] text-[#FCA5A5] mt-1">{errors.whatsappNumber}</p>}
          </div>

          {/* Conditional Fields */}
          {mode === 'packages' ? (
            <>
              <div>
                <label htmlFor="mte-hero-dest" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                  Preferred Destination *
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#E2B974]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="mte-hero-dest"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full min-h-[42px] pl-8 pr-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4]"
                  >
                    {destinationOptions.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0B1210] text-[#F8F7F4]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="mte-hero-date" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Travel Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-[#E2B974]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="mte-hero-date"
                      type="date"
                      min={todayIso}
                      value={travelDate}
                      onChange={(e) => {
                        setTravelDate(e.target.value);
                        if (errors.travelDate) setErrors((p) => ({ ...p, travelDate: '' }));
                      }}
                      className="w-full min-h-[42px] pl-8 pr-2 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-xs sm:text-sm text-[#F8F7F4] [color-scheme:dark]"
                    />
                  </div>
                  {errors.travelDate && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.travelDate}</p>}
                </div>

                <div>
                  <label htmlFor="mte-hero-pax" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Travellers *
                  </label>
                  <div className="relative">
                    <Users className="w-3.5 h-3.5 text-[#E2B974]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="mte-hero-pax"
                      type="number"
                      min={1}
                      max={40}
                      value={travellers}
                      onChange={(e) => {
                        setTravellers(e.target.value);
                        if (errors.travellers) setErrors((p) => ({ ...p, travellers: '' }));
                      }}
                      className="w-full min-h-[42px] pl-8 pr-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4]"
                    />
                  </div>
                  {errors.travellers && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.travellers}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="mte-hero-duration" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                  Trip Duration (Optional)
                </label>
                <select
                  id="mte-hero-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4]"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B1210] text-[#F8F7F4]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="mte-hero-cab-type" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                  Service Type
                </label>
                <select
                  id="mte-hero-cab-type"
                  value={cabService}
                  onChange={(e) => setCabService(e.target.value as CabServiceType)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4]"
                >
                  <option value="Airport / Railway Transfer" className="bg-[#0B1210]">
                    Airport / Railway Transfer
                  </option>
                  <option value="Local Sightseeing" className="bg-[#0B1210]">
                    Local Sightseeing
                  </option>
                  <option value="Point-to-Point / Custom Journey" className="bg-[#0B1210]">
                    Point-to-Point / Custom Journey
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="mte-hero-pickup" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Pickup Location *
                  </label>
                  <input
                    id="mte-hero-pickup"
                    type="text"
                    list="mte-cab-hubs"
                    value={pickup}
                    onChange={(e) => {
                      setPickup(e.target.value);
                      if (errors.pickup) setErrors((p) => ({ ...p, pickup: '' }));
                    }}
                    placeholder="Bagdogra Airport (IXB)"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4] placeholder:text-[#F8F7F4]/35"
                  />
                  {errors.pickup && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.pickup}</p>}
                </div>
                <div>
                  <label htmlFor="mte-hero-dropoff" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Drop-off Location *
                  </label>
                  <input
                    id="mte-hero-dropoff"
                    type="text"
                    list="mte-cab-hubs"
                    value={dropoff}
                    onChange={(e) => {
                      setDropoff(e.target.value);
                      if (errors.dropoff) setErrors((p) => ({ ...p, dropoff: '' }));
                    }}
                    placeholder="Gangtok / Darjeeling"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4] placeholder:text-[#F8F7F4]/35"
                  />
                  {errors.dropoff && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.dropoff}</p>}
                </div>
              </div>

              <datalist id="mte-cab-hubs">
                {CAB_HUB_SUGGESTIONS.map((hub) => (
                  <option key={hub} value={hub} />
                ))}
              </datalist>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="mte-hero-cab-date" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Travel Date *
                  </label>
                  <input
                    id="mte-hero-cab-date"
                    type="date"
                    min={todayIso}
                    value={travelDate}
                    onChange={(e) => {
                      setTravelDate(e.target.value);
                      if (errors.travelDate) setErrors((p) => ({ ...p, travelDate: '' }));
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-xs sm:text-sm text-[#F8F7F4] [color-scheme:dark]"
                  />
                  {errors.travelDate && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.travelDate}</p>}
                </div>
                <div>
                  <label htmlFor="mte-hero-cab-pax" className="block text-[11px] font-medium text-[#E9D7B7]/90 mb-1">
                    Passengers *
                  </label>
                  <input
                    id="mte-hero-cab-pax"
                    type="number"
                    min={1}
                    max={40}
                    value={travellers}
                    onChange={(e) => {
                      setTravellers(e.target.value);
                      if (errors.travellers) setErrors((p) => ({ ...p, travellers: '' }));
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#070A09]/75 border border-white/15 focus:border-[#E2B974] focus:outline-none text-sm text-[#F8F7F4]"
                  />
                  {errors.travellers && <p className="text-[11px] text-[#FCA5A5] mt-1">{errors.travellers}</p>}
                </div>
              </div>
            </>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full min-h-[46px] mt-1 px-5 py-3 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{mode === 'packages' ? 'Review & Request Tour Quote' : 'Review & Request Cab Quote'}</span>
          </button>

          <p className="text-[10.5px] text-center text-[#F8F7F4]/55 leading-snug">
            No automated booking · You review details before opening WhatsApp
          </p>
        </form>
      )}

      {/* Aria AI Concierge tasteful handoff */}
      <div className="mt-3.5 pt-3 border-t border-white/10 text-center">
        <button
          type="button"
          onClick={handleAskAria}
          className="inline-flex items-center gap-1.5 text-[11.5px] text-[#E9D7B7]/90 hover:text-[#E2B974] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C89B54] shrink-0" />
          <span>Need help planning your journey? Ask Aria, your AI travel concierge.</span>
        </button>
      </div>
    </aside>
  );
};
