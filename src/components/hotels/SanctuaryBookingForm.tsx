import React, { useState, useEffect } from 'react';
import { CheckCircle2, MessageSquare, Sparkles, ShieldCheck, Calendar, Users, Home } from 'lucide-react';
import { HOTELS, HotelProperty, buildWhatsAppUrl } from '../../data/businessData';
import { submitEnquiry } from '../../services/enquiryService';

interface SanctuaryBookingFormProps {
  activeHotel: HotelProperty;
  onSelectHotel?: (hotelSlug: string) => void;
  selectedRoomType?: string;
  onSelectRoomType?: (roomType: string) => void;
  isCompact?: boolean;
  className?: string;
}

export const SanctuaryBookingForm: React.FC<SanctuaryBookingFormProps> = ({
  activeHotel,
  onSelectHotel,
  selectedRoomType,
  onSelectRoomType,
  isCompact = false,
  className = ''
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2 Guests');
  const [rooms, setRooms] = useState('1 Room');
  const [roomType, setRoomType] = useState(selectedRoomType || activeHotel.room_types?.[0] || 'Deluxe Room');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hotelBookingError, setHotelBookingError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState<{ id: string; whatsappUrl: string; serverAccepted: boolean } | null>(null);

  useEffect(() => {
    if (selectedRoomType) {
      setRoomType(selectedRoomType);
    } else if (activeHotel.room_types && activeHotel.room_types.length > 0) {
      setRoomType(activeHotel.room_types[0]);
    }
  }, [activeHotel, selectedRoomType]);

  const nightsCount = (() => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn).getTime();
    const d2 = new Date(checkOut).getTime();
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  })();

  const todayIso = new Date().toISOString().slice(0, 10);

  const fallbackWhatsappUrl = buildWhatsAppUrl(
    `Hello MyTravelExpert! I would like to request a room tariff for ${activeHotel.name} (${activeHotel.city}).\n• Name: ${fullName.trim() || 'Guest'}\n• Phone: ${phone.trim() || 'Not provided'}\n• Check-In: ${checkIn || 'Flexible'} | Check-Out: ${checkOut || 'Flexible'}\n• Rooms/Guests: ${rooms}, ${guests} (${roomType})\n${specialRequests.trim() ? `• Notes: ${specialRequests.trim()}` : ''}`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !checkIn || !checkOut) {
      setHotelBookingError('Please complete all required contact and date fields.');
      return;
    }
    if (checkIn < todayIso) {
      setHotelBookingError('Check-in date cannot be in the past.');
      return;
    }
    if (checkOut <= checkIn) {
      setHotelBookingError('Check-out date must be after check-in date.');
      return;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setHotelBookingError('Please enter a valid email address.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setHotelBookingError('Please enter a valid 10 to 15 digit phone/WhatsApp number.');
      return;
    }

    setIsSubmitting(true);
    setHotelBookingError('');

    submitEnquiry({
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType: 'hotel',
      itemTitle: `${activeHotel.name} (${activeHotel.city}, ${activeHotel.state})`,
      destination: activeHotel.city,
      duration: `${nightsCount} Night(s)`,
      travelDate: checkIn,
      hotelTier: roomType || activeHotel.category,
      specialRequests: `Check-out: ${checkOut} | Rooms: ${rooms} | Guests: ${guests} | Room Plan: ${roomType} | ${specialRequests || 'Standard bespoke booking'}`
    })
      .then((res) => {
        setIsSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedBooking({
            id: res.leadId,
            whatsappUrl: res.whatsappUrl,
            serverAccepted: true
          });
        } else {
          setHotelBookingError(res.error || 'Server registration could not be confirmed. Please retry or contact our desk directly.');
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setHotelBookingError('Network error connecting to booking server. Please retry or WhatsApp our desk directly.');
      });
  };

  return (
    <div className={`rounded-3xl bg-[#FAF8F3] border border-[#162620]/14 p-6 sm:p-8 shadow-sm ${className}`}>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-[#C85A32] animate-pulse" />
          <span className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32] font-semibold">
            Direct Desk Reservation · Zero Platform Markup
          </span>
        </div>
        <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620] leading-snug">
          Reserve {activeHotel.name}
        </h3>
        <p className="text-xs text-[#4E5A55] mt-1.5 leading-relaxed">
          This sends a reservation enquiry, not a confirmed booking. Our Bagdogra Operations Desk will reconfirm room availability, seasonal heating, power backup, and other requested facilities with the property for your dates.
        </p>
      </div>

      {submittedBooking ? (
        <div className="p-6 rounded-2xl bg-white border border-[#162620]/14 space-y-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 rounded-full bg-[#162620] text-[#B88B4A] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#162620]/10 text-[#162620] font-mono-tech text-[11px] font-bold uppercase tracking-wider">
              Enquiry Staged
            </span>
            <h4 className="font-serif-display text-2xl text-[#162620] mt-1">Reservation Request Registered</h4>
            <p className="font-mono-tech text-xs text-[#C85A32] mt-1 font-semibold">Desk Dossier Reference: {submittedBooking.id}</p>
            <p className="text-xs text-[#4E5A55] mt-2 leading-relaxed">
              Our Bagdogra operations coordinator is verifying room allocation and mountain-facing inventory at {activeHotel.name} for {checkIn} to {checkOut}.
            </p>
          </div>
          <a
            href={submittedBooking.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#162620] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
            <span>Confirm Live on WhatsApp Desk</span>
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Property Selector (if enabled or multi-property mode) */}
          {onSelectHotel && (
            <div>
              <label htmlFor="booking-property-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Select Sanctuary Property
              </label>
              <select
                id="booking-property-select"
                value={activeHotel.slug}
                onChange={(e) => onSelectHotel(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50 cursor-pointer"
              >
                {HOTELS.map((h) => (
                  <option key={h.slug} value={h.slug}>
                    {h.name} — {h.city} ({h.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Dates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="booking-check-in-date" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Check-In Date *
              </label>
              <div className="relative">
                <input
                  id="booking-check-in-date"
                  type="date"
                  min={todayIso}
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                />
              </div>
            </div>
            <div>
              <label htmlFor="booking-check-out-date" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Check-Out Date *
              </label>
              <div className="relative">
                <input
                  id="booking-check-out-date"
                  type="date"
                  required
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
                />
              </div>
            </div>
          </div>

          {/* Guests & Rooms */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="booking-guests-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Travelers
              </label>
              <select
                id="booking-guests-select"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech text-[#162620] cursor-pointer"
              >
                <option value="1 Guest">1 Solo Guest</option>
                <option value="2 Guests">2 Guests (Couple/Duo)</option>
                <option value="3 Guests">3 Guests</option>
                <option value="4+ Guests">4+ Family / Group</option>
              </select>
            </div>
            <div>
              <label htmlFor="booking-rooms-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Room Count
              </label>
              <select
                id="booking-rooms-select"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech text-[#162620] cursor-pointer"
              >
                <option value="1 Room">1 Room</option>
                <option value="2 Rooms">2 Rooms</option>
                <option value="3+ Rooms">3+ Rooms</option>
              </select>
            </div>
          </div>

          {/* Room Tier Selection if available */}
          {activeHotel.room_types && activeHotel.room_types.length > 0 && (
            <div>
              <label htmlFor="booking-room-type-select" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Room Tier &amp; View Preference
              </label>
              <select
                id="booking-room-type-select"
                value={roomType}
                onChange={(e) => {
                  setRoomType(e.target.value);
                  if (onSelectRoomType) onSelectRoomType(e.target.value);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-xs font-mono-tech text-[#162620] cursor-pointer"
              >
                {activeHotel.room_types.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Contact Details */}
          <div>
            <label htmlFor="booking-full-name-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
              Guest Name *
            </label>
            <input
              id="booking-full-name-input"
              type="text"
              required
              placeholder="e.g. Vikramaditya Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="booking-email-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Email Address *
              </label>
              <input
                id="booking-email-input"
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
              />
            </div>
            <div>
              <label htmlFor="booking-phone-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
                Phone (WhatsApp) *
              </label>
              <input
                id="booking-phone-input"
                type="tel"
                required
                placeholder="+91 98XXX XXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#162620]/14 text-sm text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
              />
            </div>
          </div>

          {/* Meal Plan & Special Requests */}
          <div>
            <label htmlFor="booking-special-requests-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold mb-1">
              Meal Plan &amp; Sanctuary Preferences
            </label>
            <textarea
              id="booking-special-requests-input"
              rows={2}
              placeholder="e.g. MAP (Breakfast + Dinner), High floor facing Kanchenjunga, Room heater verification, Chauffeur accommodation..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full p-3 rounded-xl bg-white border border-[#162620]/14 text-xs text-[#162620] placeholder:text-[#4E5A55]/50 focus:outline-none focus:ring-2 focus:ring-[#B88B4A]/50"
            />
          </div>

          {hotelBookingError && (
            <div role="alert" className="rounded-xl bg-[#C85A32]/10 border border-[#C85A32]/30 p-3.5 space-y-2.5">
              <p className="text-xs text-[#9E3D1C] font-mono-tech font-semibold">{hotelBookingError}</p>
              <a
                href={fallbackWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send This Hotel Request Directly on WhatsApp</span>
              </a>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[50px] py-3.5 px-6 rounded-xl bg-[#162620] hover:bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-widest font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-[#B88B4A]" />
              <span>{isSubmitting ? 'Consulting Bagdogra Operations Desk...' : 'Request Bespoke Sanctuary Tariff'}</span>
            </button>
            <p className="text-center font-mono-tech text-[11px] text-[#4E5A55] mt-2">
              Zero booking fees · 100% Transparent partner allocation · Bespoke quotation
            </p>
          </div>
        </form>
      )}
    </div>
  );
};
