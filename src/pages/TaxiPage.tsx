import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  Wind,
  ShieldCheck,
  MessageSquare,
  Bookmark,
  Navigation,
  Info,
  Car,
  Bike,
  Bus,
  ArrowUpRight,
  AlertTriangle,
  Compass,
  Clock
} from 'lucide-react';
import { TAXIS, COMPANY_INFO, buildWhatsAppUrl } from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace } from '../data/storage';
import { submitEnquiry } from '../services/enquiryService';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { LuggageFitCalculator } from '../components/taxi/LuggageFitCalculator';

const PUBLISHED_HUBS = [
  'Bagdogra Airport (IXB)',
  'NJP Railway Station',
  'Siliguri (Junction / City)',
  'Darjeeling (Chowrasta / Mall Road)',
  'Gangtok (MG Marg / Bus Stand)',
  'Kalimpong (Town)',
  'Pelling (Upper / Lower)',
  'Tsomgo Lake / Baba Mandir',
  'Rumtek Monastery',
  'Phuentsholing (Bhutan Border)',
  'Thimphu / Paro (Bhutan Inland)',
  'Custom Destination (Specify in Notes)'
];

type HubKey =
  | 'ixb'
  | 'njp'
  | 'siliguri'
  | 'darjeeling'
  | 'gangtok'
  | 'kalimpong'
  | 'pelling'
  | 'tsomgo'
  | 'rumtek'
  | 'phuentsholing'
  | 'thimphu'
  | 'custom';

function normalizeHubKey(label: string): HubKey {
  const l = label.toLowerCase();
  if (l.includes('bagdogra') || l.includes('ixb')) return 'ixb';
  if (l.includes('njp')) return 'njp';
  if (l.includes('siliguri')) return 'siliguri';
  if (l.includes('darjeeling')) return 'darjeeling';
  if (l.includes('gangtok')) return 'gangtok';
  if (l.includes('kalimpong')) return 'kalimpong';
  if (l.includes('pelling')) return 'pelling';
  if (l.includes('tsomgo') || l.includes('baba')) return 'tsomgo';
  if (l.includes('rumtek')) return 'rumtek';
  if (l.includes('phuentsholing')) return 'phuentsholing';
  if (l.includes('thimphu') || l.includes('paro')) return 'thimphu';
  return 'custom';
}

interface RoutePairInfo {
  isBhutan: boolean;
  label: string;
  notes: string;
  distanceKm: number | null;
  estimatedDriveHours: number | null;
}

/**
 * Symmetric highway road distance matrix between all 11 published regional hubs.
 * Symmetric lookup: distance(a, b) === distance(b, a).
 */
const HIGHWAY_DISTANCES_KM: Record<HubKey, Partial<Record<HubKey, { km: number; hours: number }>>> = {
  ixb: {
    ixb: { km: 15, hours: 0.5 },
    njp: { km: 18, hours: 0.75 },
    siliguri: { km: 14, hours: 0.5 },
    darjeeling: { km: 68, hours: 2.75 },
    gangtok: { km: 124, hours: 4.5 },
    kalimpong: { km: 74, hours: 2.5 },
    pelling: { km: 135, hours: 4.75 },
    tsomgo: { km: 164, hours: 6.0 },
    rumtek: { km: 138, hours: 4.75 },
    phuentsholing: { km: 160, hours: 4.0 },
    thimphu: { km: 325, hours: 9.5 }
  },
  njp: {
    njp: { km: 10, hours: 0.5 },
    siliguri: { km: 6, hours: 0.3 },
    darjeeling: { km: 72, hours: 3.0 },
    gangtok: { km: 120, hours: 4.25 },
    kalimpong: { km: 70, hours: 2.5 },
    pelling: { km: 132, hours: 4.75 },
    tsomgo: { km: 160, hours: 6.0 },
    rumtek: { km: 134, hours: 4.75 },
    phuentsholing: { km: 155, hours: 3.75 },
    thimphu: { km: 320, hours: 9.25 }
  },
  siliguri: {
    siliguri: { km: 15, hours: 0.5 },
    darjeeling: { km: 64, hours: 2.5 },
    gangtok: { km: 118, hours: 4.0 },
    kalimpong: { km: 65, hours: 2.25 },
    pelling: { km: 128, hours: 4.5 },
    tsomgo: { km: 158, hours: 5.75 },
    rumtek: { km: 132, hours: 4.5 },
    phuentsholing: { km: 150, hours: 3.5 },
    thimphu: { km: 315, hours: 9.0 }
  },
  darjeeling: {
    darjeeling: { km: 15, hours: 0.5 },
    gangtok: { km: 98, hours: 3.5 },
    kalimpong: { km: 52, hours: 2.0 },
    pelling: { km: 72, hours: 3.25 },
    tsomgo: { km: 138, hours: 5.25 },
    rumtek: { km: 92, hours: 3.5 },
    phuentsholing: { km: 170, hours: 4.75 },
    thimphu: { km: 335, hours: 10.0 }
  },
  gangtok: {
    gangtok: { km: 15, hours: 0.5 },
    kalimpong: { km: 76, hours: 2.5 },
    pelling: { km: 115, hours: 4.25 },
    tsomgo: { km: 40, hours: 1.75 },
    rumtek: { km: 24, hours: 1.0 },
    phuentsholing: { km: 210, hours: 6.0 },
    thimphu: { km: 375, hours: 11.0 }
  },
  kalimpong: {
    kalimpong: { km: 15, hours: 0.5 },
    pelling: { km: 90, hours: 3.5 },
    tsomgo: { km: 116, hours: 4.25 },
    rumtek: { km: 70, hours: 2.5 },
    phuentsholing: { km: 155, hours: 4.0 },
    thimphu: { km: 320, hours: 9.5 }
  },
  pelling: {
    pelling: { km: 15, hours: 0.5 },
    tsomgo: { km: 155, hours: 5.5 },
    rumtek: { km: 120, hours: 4.5 },
    phuentsholing: { km: 225, hours: 6.5 },
    thimphu: { km: 390, hours: 11.5 }
  },
  tsomgo: {
    tsomgo: { km: 15, hours: 0.5 },
    rumtek: { km: 55, hours: 2.25 },
    phuentsholing: { km: 250, hours: 7.25 },
    thimphu: { km: 415, hours: 12.5 }
  },
  rumtek: {
    rumtek: { km: 15, hours: 0.5 },
    phuentsholing: { km: 220, hours: 6.25 },
    thimphu: { km: 385, hours: 11.5 }
  },
  phuentsholing: {
    phuentsholing: { km: 15, hours: 0.5 },
    thimphu: { km: 165, hours: 5.5 }
  },
  thimphu: {
    thimphu: { km: 15, hours: 0.5 }
  },
  custom: {}
};

function resolveRoutePair(pickup: string, drop: string): RoutePairInfo {
  const k1 = normalizeHubKey(pickup);
  const k2 = normalizeHubKey(drop);
  const isBhutan = k1 === 'phuentsholing' || k1 === 'thimphu' || k2 === 'phuentsholing' || k2 === 'thimphu';
  const label = `${pickup.split(' (')[0]} → ${drop.split(' (')[0]}`;
  const lookup = HIGHWAY_DISTANCES_KM[k1]?.[k2] ?? HIGHWAY_DISTANCES_KM[k2]?.[k1] ?? null;

  if (k1 === 'custom' || k2 === 'custom' || !lookup) {
    return {
      isBhutan,
      label: 'Custom route',
      notes: 'Custom route: distance and itinerary quote confirmed directly by our Bagdogra desk on WhatsApp.',
      distanceKm: null,
      estimatedDriveHours: null
    };
  }

  const distanceKm = lookup.km;
  const estimatedDriveHours = lookup.hours;

  if (k1 === k2) {
    return {
      isBhutan,
      label: `${label} (Local Town Sightseeing)`,
      notes: `Intra-hub sightseeing in ${pickup.split(' (')[0]}. Multi-point itineraries and local deployment quoted on WhatsApp.`,
      distanceKm,
      estimatedDriveHours
    };
  }

  return {
    isBhutan,
    label,
    notes: `Highway route distance is approximately ~${distanceKm} km (est. drive ~${estimatedDriveHours} hrs). Our desk confirms dedicated chauffeur dispatch and quotation.`,
    distanceKm,
    estimatedDriveHours
  };
}

function getVehicleCategoryMeta(v: (typeof TAXIS)[0]) {
  if (v.seats <= 2) {
    return {
      icon: Bike,
      badgeText: 'Mountain 2-Wheeler',
      badgeColor: 'bg-[#FF704F]/20 text-[#FF704F] border-[#FF704F]/40',
      terrainTag: 'Solo Scenic Touring & Silk Route Loops',
      cardGradient: 'from-[#2B1B17] via-[#38231C] to-[#1F130F]',
      bookmarkImg: '/images/himalayas/zuluk.jpg'
    };
  }
  if (v.seats >= 10) {
    return {
      icon: Bus,
      badgeText: 'Group Coach / Van',
      badgeColor: 'bg-[#00C4B4]/20 text-[#00C4B4] border-[#00C4B4]/40',
      terrainTag: 'Multi-Passenger Inter-State Corridor',
      cardGradient: 'from-[#0A1F1C] via-[#0E2E2A] to-[#08211E]',
      bookmarkImg: '/images/himalayas/suv_fleet.jpg'
    };
  }
  const nameL = v.name.toLowerCase();
  if (nameL.includes('fortuner') || nameL.includes('sumo')) {
    return {
      icon: ShieldCheck,
      badgeText: 'High-Altitude 4WD SUV',
      badgeColor: 'bg-[#F5B82E]/20 text-[#F5B82E] border-[#F5B82E]/40',
      terrainTag: 'Nathula / Zero Point High-Pass Ready',
      cardGradient: 'from-[#14231E] via-[#1B3029] to-[#0F1E19]',
      bookmarkImg: '/images/himalayas/suv_fleet.jpg'
    };
  }
  if (nameL.includes('innova') || nameL.includes('xylo') || nameL.includes('rumion')) {
    return {
      icon: Car,
      badgeText: 'Executive Mountain MUV',
      badgeColor: 'bg-[#00A99D]/20 text-[#00C4B4] border-[#00A99D]/40',
      terrainTag: 'Family Hill Station Highway Cruiser',
      cardGradient: 'from-[#0B2621] via-[#153D35] to-[#087F5B]',
      bookmarkImg: '/images/himalayas/suv_fleet.jpg'
    };
  }
  return {
    icon: Car,
    badgeText: 'Mountain Hatchback / Crossover',
    badgeColor: 'bg-[#C87D4B]/20 text-[#F5B82E] border-[#C87D4B]/40',
    terrainTag: 'Bagdogra & Hill Town Transfers',
    cardGradient: 'from-[#15232A] via-[#1D323C] to-[#111F26]',
    bookmarkImg: '/images/himalayas/darjeeling.jpg'
  };
}

export const TaxiPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Taxis');
  const [selectedHub, setSelectedHub] = useState<string>('All Hubs');
  const [selectedVehicleId, setSelectedVehicleId] = useState<number>(TAXIS[2]?.id || TAXIS[0].id);
  const [, setTick] = useState(0);

  // Taxi Booking Form & Live Fare Calculator state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pickupLocation, setPickupLocation] = useState('Bagdogra Airport (IXB)');
  const [dropDestination, setDropDestination] = useState('Gangtok (MG Marg / Bus Stand)');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('10:30');
  const [passengers, setPassengers] = useState(4);
  const [luggageBags, setLuggageBags] = useState(2);
  const [estDurationHours, setEstDurationHours] = useState(8);
  const [routeNotes, setRouteNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taxiBookingError, setTaxiBookingError] = useState('');
  const [submittedTaxiBooking, setSubmittedTaxiBooking] = useState<{ id: string; whatsappUrl: string; serverAccepted: boolean } | null>(null);

  const categories = ['All Taxis', '4 Seater Cabs', '6 Seater Cabs', '8+ Seater Cabs', '2-Wheeler'];
  const hubs = ['All Hubs', 'BAGDOGRA (IXB)', 'Siliguri', 'Darjeeling', 'Gangtok', 'Thimphu'];

  const indiaFleetCount = useMemo(() => TAXIS.filter((v) => v.region === 'India').length, []);
  const bhutanFleetCount = useMemo(() => TAXIS.filter((v) => v.region === 'Bhutan').length, []);

  const filteredTaxis = useMemo(() => {
    return TAXIS.filter((v) => {
      const catMatch = selectedCategory === 'All Taxis' || v.category_tag === selectedCategory;
      const hubMatch = selectedHub === 'All Hubs' || v.hub.toLowerCase().includes(selectedHub.toLowerCase());
      return catMatch && hubMatch;
    });
  }, [selectedCategory, selectedHub]);

  const activeVehicle = TAXIS.find((v) => v.id === selectedVehicleId) || TAXIS[0];
  const activeMeta = getVehicleCategoryMeta(activeVehicle);

  // Symmetric Pickup + Drop Route Resolution (Zero invented corridor multipliers)
  const routeInfo = useMemo(
    () => resolveRoutePair(pickupLocation, dropDestination),
    [pickupLocation, dropDestination]
  );

  const isCustomRoute =
    normalizeHubKey(pickupLocation) === 'custom' || normalizeHubKey(dropDestination) === 'custom';
  const isSameHub = !isCustomRoute && normalizeHubKey(pickupLocation) === normalizeHubKey(dropDestination);
  const isBhutanRoute = routeInfo.isBhutan;
  const isBhutanVehicle = activeVehicle.region === 'Bhutan' || activeVehicle.hub.toLowerCase().includes('thimphu');
  const isVehicleMismatched = !isBhutanRoute && isBhutanVehicle;

  const displayedTotalLabel = isVehicleMismatched
    ? 'Select India Fleet'
    : 'Route Quotation on Request';

  const handlePickupChange = (newPickup: string) => {
    setPickupLocation(newPickup);
  };

  const handleDropChange = (newDrop: string) => {
    setDropDestination(newDrop);
  };

  const handleTaxiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !pickupDate || !pickupTime) return;

    setIsSubmitting(true);
    setTaxiBookingError('');
    submitEnquiry({
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType: 'taxi',
      itemTitle: `${activeVehicle.name} (${activeVehicle.make} ${activeVehicle.year})`,
      pickupHub: pickupLocation,
      destination: dropDestination,
      travelDate: `${pickupDate} at ${pickupTime}`,
      adults: passengers,
      specialRequests: `Luggage: ${luggageBags} bags | Vehicle: #${activeVehicle.id} ${activeVehicle.name} | ${routeNotes || 'Standard transfer'}`
    })
      .then((res) => {
        setIsSubmitting(false);
        if (res.ok && res.serverAccepted) {
          setSubmittedTaxiBooking({
            id: res.leadId,
            whatsappUrl: res.whatsappUrl,
            serverAccepted: true
          });
        } else {
          setTaxiBookingError(res.error || 'Server registration could not be confirmed. Please retry or contact our desk directly.');
        }
      })
      .catch(() => {
        setIsSubmitting(false);
        setTaxiBookingError('Network error connecting to booking server. Please retry or contact our desk via WhatsApp.');
      });
  };

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-[#14211D] pt-24 pb-24 max-w-full overflow-x-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Breadcrumbs className="mb-5 pt-2" />
        {/* MotionSites Cross-Border (#15) Animated SVG Route Network Hero */}
        <section className="rounded-[32px] bg-gradient-to-br from-[#0F2922] via-[#14211D] to-[#0D7A6F] text-[#FBF9F4] p-6 sm:p-10 mb-10 border border-[#0D7A6F]/30 relative overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D96B27] block font-semibold">
                CROSS-BORDER TRANSIT TELEMETRY · 17 FLEET VEHICLES
              </span>
              <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight text-[#FBF9F4]">
                Bagdogra (IXB), Sikkim, Darjeeling &amp; Bhutan Fleet.
              </h1>
              <p className="text-base sm:text-lg text-[#FBF9F4]/90 leading-relaxed font-light">
                From airport arrivals at Bagdogra (IXB) and NJP Railway Station to high-altitude 4WD passes (Nathula,
                Zero Point, Zuluk 32-hairpins) and cross-border Thimphu transfers. Every vehicle is operated by hill-experienced
                mountain drivers with a 100% full refund on cancellations made 24+ hours before pickup.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-[#FBF9F4]/10 border border-[#0D7A6F]/35">
                  <span className="font-mono-tech text-2xl font-bold text-[#D96B27]">{indiaFleetCount}</span>
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#FBF9F4]/85 mt-0.5">
                    India Fleet (IXB / NJP / Sikkim)
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FBF9F4]/10 border border-[#0D7A6F]/35">
                  <span className="font-mono-tech text-2xl font-bold text-[#0D7A6F]">{bhutanFleetCount}</span>
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#FBF9F4]/85 mt-0.5">
                    Thimphu (Bhutan) Fleet
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FBF9F4]/10 border border-[#0D7A6F]/35">
                  <span className="font-mono-tech text-2xl font-bold text-[#D96B27]">24h+</span>
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#FBF9F4]/85 mt-0.5">
                    100% Cancellation Refund
                  </p>
                </div>
              </div>
            </div>

            {/* Extracted Cross-Border (#15) 4-Path SVG <animateMotion> Corridor Map */}
            <div className="lg:col-span-6 bg-[#0F2922]/90 rounded-[24px] p-5 border border-[#0D7A6F]/35 max-w-full overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold">
                  CORRIDOR ROUTE MAP (ILLUSTRATIVE) · IXB / NJP → SIKKIM &amp; BHUTAN
                </span>
                <span className="font-mono-tech text-xs text-[#D96B27] flex items-center gap-1.5 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#D96B27]" />
                  4 Primary Hill Corridors
                </span>
              </div>

              <svg viewBox="0 0 600 300" className="w-full h-auto rounded-xl bg-[#0F2922] border border-[#0D7A6F]/20" role="img" aria-label="Illustrative corridor map from Bagdogra and NJP to Darjeeling, Gangtok, Lachung, and Bhutan">
                <defs>
                  <linearGradient id="routeStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#D96B27" stopOpacity="0.45" />
                    <stop offset="50%" stopColor="#D96B27" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#0D7A6F" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                  <line x1="0" y1="75" x2="600" y2="75" />
                  <line x1="0" y1="150" x2="600" y2="150" />
                  <line x1="0" y1="225" x2="600" y2="225" />
                  <line x1="150" y1="0" x2="150" y2="300" />
                  <line x1="300" y1="0" x2="300" y2="300" />
                  <line x1="450" y1="0" x2="450" y2="300" />
                </g>

                <path
                  id="corridor-darjeeling"
                  d="M 90 250 C 110 190, 125 145, 160 110"
                  fill="none"
                  stroke="url(#routeStroke)"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
                <path
                  id="corridor-gangtok"
                  d="M 90 250 C 175 210, 230 155, 290 95"
                  fill="none"
                  stroke="url(#routeStroke)"
                  strokeWidth="2.5"
                />
                <path
                  id="corridor-lachung"
                  d="M 290 95 C 305 65, 320 45, 345 35"
                  fill="none"
                  stroke="url(#routeStroke)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  id="corridor-bhutan"
                  d="M 90 250 C 240 255, 380 215, 510 135"
                  fill="none"
                  stroke="url(#routeStroke)"
                  strokeWidth="2.5"
                />

                <circle r="4.5" fill="#D96B27">
                  <animateMotion dur="5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-darjeeling" />
                  </animateMotion>
                </circle>
                <circle r="5" fill="#FBF9F4">
                  <animateMotion dur="6.5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-gangtok" />
                  </animateMotion>
                </circle>
                <circle r="4" fill="#D96B27">
                  <animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-lachung" />
                  </animateMotion>
                </circle>
                <circle r="5" fill="#0D7A6F">
                  <animateMotion dur="7.5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-bhutan" />
                  </animateMotion>
                </circle>

                <g fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#FBF9F4">
                  <circle cx="90" cy="250" r="7" fill="#D96B27" />
                  <text x="55" y="275" fill="#D96B27" fontWeight="bold">
                    BAGDOGRA (IXB) / NJP
                  </text>

                  <circle cx="160" cy="110" r="5.5" fill="#FBF9F4" />
                  <text x="105" y="96">
                    DARJEELING
                  </text>

                  <circle cx="290" cy="95" r="6" fill="#FBF9F4" />
                  <text x="240" y="118">
                    GANGTOK
                  </text>

                  <circle cx="345" cy="35" r="5" fill="#D96B27" />
                  <text x="360" y="39" fill="#D96B27">
                    NATHULA / LACHUNG
                  </text>

                  <circle cx="510" cy="135" r="6.5" fill="#0D7A6F" />
                  <text x="430" y="160" fill="#0D7A6F">
                    THIMPHU / PARO (BHUTAN)
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* MotionSites Cross-Border (#15) Section 2: Info Card with World Map & SVG Dynamic Routing */}
        <section
          className="rounded-[32px] p-8 sm:p-14 mb-12 text-[#14211D] relative overflow-hidden shadow-xl border border-[#0D7A6F]/25"
          style={{
            background: 'linear-gradient(135deg, #F3EFE6 0%, #E2DBD0 48%, #F3EFE6 100%)'
          }}
        >
          <div className="relative z-10 max-w-xl mb-8">
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.25em] text-[#0D7A6F] block mb-1 font-bold">
              CROSS-BORDER LOGISTICS &amp; TRANSIT
            </span>
            <h2 className="font-serif-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#14211D] leading-[0.92]">
              MOUNTAIN CORRIDORS
            </h2>
            <p className="text-lg sm:text-xl text-[#14211D] mt-2 font-medium">
              High-clearance 4WD traction · Hill-certified mountain chauffeurs.
            </p>
          </div>

          <div className="relative aspect-[435/220] sm:aspect-[435/190] w-full max-w-5xl mx-auto rounded-2xl overflow-hidden bg-white/45 backdrop-blur-sm border border-[#14211D]/15 my-4 shadow-lg">
            <img
              src="/media/cross-border/03_prompt_asset_b6d561167283e799453232309bd13dd78b2d1afa.png"
              alt="Regional transit network backdrop connecting Bagdogra, Sikkim, Darjeeling, and Bhutan"
              width={866}
              height={440}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-65 mix-blend-multiply"
            />

            <svg
              viewBox="0 0 299.037 142.509"
              aria-hidden="true"
              className="absolute left-[8%] top-[14%] w-[84%] h-[74%] pointer-events-none select-none"
            >
              <defs>
                <path id="cb-path-1" d="M128.161 74.6764C79.9989 130.001 71.9994 46.0005 20.9815 111.737" />
                <path id="cb-path-2" d="M216.999 9.99985C260.499 12.4998 222.499 71.9998 291.999 58.9998" />
                <path id="cb-path-3" d="M130.102 70.9998C144.499 -32.0002 183.852 70.2739 219.999 3.99985" />
                <path id="cb-path-4" d="M14.4999 16.9998C111 20.9998 -53.0003 73.4998 21.4999 107" />
              </defs>

              <use href="#cb-path-1" fill="none" stroke="#0D7A6F" strokeWidth="2.5" />
              <use href="#cb-path-2" fill="none" stroke="#D96B27" strokeWidth="2.5" />
              <use href="#cb-path-3" fill="none" stroke="#0D7A6F" strokeWidth="2.5" />
              <use href="#cb-path-4" fill="none" stroke="#D96B27" strokeWidth="2.5" />

              <polygon points="0,-4 8,0 0,4" fill="#D96B27">
                <animateMotion dur="4.5s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-1" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#0D7A6F">
                <animateMotion dur="5.2s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-2" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#D96B27">
                <animateMotion dur="3.8s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-3" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#0D7A6F">
                <animateMotion dur="6.1s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-4" />
                </animateMotion>
              </polygon>

              {[
                [9.519, 15.519],
                [289.519, 59.518],
                [220.519, 9.519],
                [125.518, 78.519],
                [19.519, 104.519]
              ].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="6.5" fill="#D96B27" />
                  <circle cx={cx} cy={cy} r="2.8" fill="#FBF9F4" />
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#14211D]/20">
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#14211D] block leading-none">
                {indiaFleetCount} India · {bhutanFleetCount} Bhutan
              </span>
              <p className="text-sm sm:text-base text-[#14211D] font-medium mt-1 leading-relaxed">
                17 mountain vehicles across Bagdogra (IXB), Siliguri, Darjeeling, Gangtok &amp; Thimphu
              </p>
            </div>
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#14211D] block leading-none">
                14,140 FT
              </span>
              <p className="text-sm sm:text-base text-[#14211D] font-medium mt-1 leading-relaxed">
                Highest motorable pass corridors · Nathula, Zero Point &amp; Zuluk Loops
              </p>
            </div>
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#14211D] block leading-none">
                100%
              </span>
              <p className="text-sm sm:text-base text-[#14211D] font-medium mt-1 leading-relaxed">
                Full cancellation refund · For notices 24+ hours before dispatch
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Luggage & Mountain Vehicle Fit Guide */}
        <LuggageFitCalculator />

        {/* Main Content: 17 Vehicles Grid + Live Fare Calculator & Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 7 Columns: All 17 Fleet Vehicles */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#14211D]">All 17 Mountain Fleet Vehicles</h2>
            <div className="bg-[#F3EFE6] rounded-2xl p-5 border border-[#0D7A6F]/25 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D]/85 font-semibold">
                  Filter by Seating Category:
                </span>
                <span className="font-mono-tech text-xs sm:text-sm font-bold text-[#0D7A6F]">
                  Showing {filteredTaxis.length} of {TAXIS.length} Vehicles ({indiaFleetCount} India · {bhutanFleetCount} Bhutan)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold shadow-sm'
                        : 'bg-[#FBF9F4] text-[#14211D] border border-[#0D7A6F]/20 hover:bg-[#F3EFE6]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0D7A6F]/15">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#14211D]/80 font-semibold">Operating Hub:</span>
                {hubs.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSelectedHub(h)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl font-mono-tech text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      selectedHub === h
                        ? 'bg-[#D96B27] text-[#FBF9F4] font-bold'
                        : 'bg-[#FBF9F4] text-[#14211D]/80 border border-[#0D7A6F]/20 hover:bg-[#F3EFE6]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredTaxis.map((v) => {
                const isSelected = v.id === activeVehicle.id;
                const saved = isPlaceSaved(`taxi-${v.id}`);
                const meta = getVehicleCategoryMeta(v);
                const CategoryIcon = meta.icon;

                return (
                  <div
                    key={v.id}
                    data-vehicle-card={v.id}
                    onClick={() => setSelectedVehicleId(v.id)}
                    className={`rounded-[24px] bg-[#FBF9F4] border-2 transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                      isSelected
                        ? 'border-[#0D7A6F] ring-4 ring-[#0D7A6F]/20 shadow-xl'
                        : 'border-[#14211D]/12 hover:border-[#0D7A6F]/50 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className={`relative p-5 bg-gradient-to-br ${meta.cardGradient} text-[#FBF9F4] flex flex-col justify-between overflow-hidden`}>
                        <div className="flex items-center justify-between gap-2 mb-3 pr-12">
                          <span className="px-2.5 py-1 rounded-md bg-[#FBF9F4]/15 backdrop-blur-md text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider font-medium">
                            #{v.id} · {v.hub}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full border font-mono-tech text-xs uppercase font-semibold ${meta.badgeColor}`}>
                            {meta.badgeText}
                          </span>
                        </div>

                        <div className="py-2 flex items-center justify-between gap-4">
                          <div>
                            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold block">
                              {v.make} · {v.year}
                            </span>
                            <h3 className="font-serif-display text-2xl text-[#FBF9F4] font-medium tracking-tight mt-0.5">
                              {v.name}
                            </h3>
                            <span className="text-xs sm:text-[13px] font-mono-tech text-[#D96B27] mt-1 block font-medium">
                              {meta.terrainTag} · {v.region === 'Bhutan' ? 'Thimphu Hub' : 'India Fleet'}
                            </span>
                          </div>
                          <div className="w-12 h-12 rounded-xl bg-[#FBF9F4]/10 border border-[#0D7A6F]/40 flex items-center justify-center shrink-0">
                            <CategoryIcon className="w-6 h-6 text-[#D96B27]" />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSavedPlace({
                              id: `taxi-${v.id}`,
                              kind: 'taxi',
                              title: `${v.name} (${v.make} ${v.year})`,
                              subtitle: `${v.hub} · ${v.seats} Seats · ${v.ac ? 'AC' : 'Non-AC'}`,
                              priceLabel: 'Verified Fleet Dispatch',
                              slugOrLink: '/taxi',
                              image: meta.bookmarkImg
                            });
                            setTick((t) => t + 1);
                          }}
                          className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer ${
                            saved ? 'bg-[#D96B27] text-[#FBF9F4]' : 'bg-[#FBF9F4]/15 text-[#FBF9F4] hover:bg-[#FBF9F4]/25'
                          }`}
                          aria-label="Save vehicle"
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#14211D] font-mono-tech font-medium">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-4 h-4 text-[#0D7A6F]" />
                            {v.seats} Seats
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-4 h-4 text-[#D96B27]" />
                            {v.bags} Bags
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Wind className="w-4 h-4 text-[#0D7A6F]" />
                            {v.ac ? 'AC' : 'Non-AC'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {v.features.map((f) => (
                            <span
                              key={f}
                              className="px-2.5 py-1 rounded-md bg-[#F3EFE6] border border-[#0D7A6F]/20 text-xs sm:text-[13px] text-[#14211D]"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#F3EFE6] border-t border-[#0D7A6F]/20 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold block">Mountain Cab</span>
                        <span className="font-mono-tech text-sm sm:text-base font-bold text-[#14211D]">
                          Verified Fleet Dispatch
                        </span>
                        <span className="font-mono-tech text-xs text-[#14211D]/75 block">
                          Custom route quote on request
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openQuickEnquiry({
                              type: 'taxi',
                              title: `#${v.id} ${v.name} (${v.hub})`,
                              subtitle: `${v.seats} Seats · ${v.bags} Bags · ${v.ac ? 'AC' : 'Non-AC'}`,
                              priceLabel: 'Verified Fleet Dispatch'
                            });
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-xs sm:text-sm uppercase font-bold hover:brightness-110 transition cursor-pointer"
                        >
                          Quick Quote
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Columns: Taxi Booking Form & Live Fare Calculator */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-[#FBF9F4] rounded-[28px] p-6 sm:p-8 border-2 border-[#0D7A6F]/30 shadow-xl space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold block">
                    TAXI DISPATCH &amp; ROUTE PLANNER
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full border font-mono-tech text-xs uppercase font-bold ${activeMeta.badgeColor}`}>
                    {activeMeta.badgeText}
                  </span>
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl mt-1 text-[#14211D]">
                  #{activeVehicle.id} {activeVehicle.name} ({activeVehicle.make} {activeVehicle.year})
                </h2>
                <p className="text-sm text-[#14211D]/80 mt-1 leading-relaxed">
                  Stationed Hub: <strong>{activeVehicle.hub}</strong> ({activeVehicle.region}) · {activeVehicle.seats} Seats ·{' '}
                  {activeVehicle.bags} Bags · {activeVehicle.ac ? 'Climate Controlled AC' : 'Hill Spec Non-AC'} ·{' '}
                  <span className="text-[#0D7A6F] font-semibold">{activeMeta.terrainTag}</span>
                </p>
              </div>

              {submittedTaxiBooking ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#F3EFE6] border border-[#0D7A6F]">
                    <div className="flex items-center gap-2 text-[#0D7A6F] font-mono-tech text-xs sm:text-sm uppercase font-bold mb-1">
                      <ShieldCheck className="w-4 h-4" />
                      Enquiry received — Reference #{submittedTaxiBooking.id}
                    </div>
                    <p className="text-sm text-[#14211D] leading-relaxed">
                      Your transfer request for <strong>{activeVehicle.name}</strong> from <strong>{pickupLocation}</strong>{' '}
                      to <strong>{dropDestination}</strong> is safely logged in our Bagdogra dispatch records.
                      Connect with our operations desk on WhatsApp for live vehicle confirmation and driver roster details.
                    </p>
                  </div>

                  <a
                    href={submittedTaxiBooking.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-himalayan-teal w-full min-h-[44px] py-3.5 px-5 text-xs sm:text-sm uppercase tracking-wider font-bold"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Continue on WhatsApp ({COMPANY_INFO.phone_display})
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedTaxiBooking(null)}
                    className="w-full py-2 text-xs sm:text-sm font-mono-tech text-[#153D35]/70 hover:text-[#153D35] cursor-pointer font-semibold"
                  >
                    Configure Another Transfer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleTaxiSubmit} className="space-y-3.5">
                  <div>
                    <label htmlFor="taxi-vehicle-select" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#153D35] font-bold mb-1">
                      Selected Fleet Vehicle
                    </label>
                    <select
                      id="taxi-vehicle-select"
                      value={activeVehicle.id}
                      onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs sm:text-sm font-mono-tech text-[#153D35] font-medium"
                    >
                      {TAXIS.map((v) => (
                        <option key={v.id} value={v.id}>
                          #{v.id} {v.name} ({v.hub} · {v.region}) — {v.seats} Seats · {v.ac ? 'AC' : 'Non-AC'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label htmlFor="taxi-fullname-input" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#153D35] font-bold mb-1">
                        Full Name *
                      </label>
                      <input
                        id="taxi-fullname-input"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-email-input" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#153D35] font-bold mb-1">
                        Email *
                      </label>
                      <input
                        id="taxi-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-sm sm:text-base text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-phone-input" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#153D35] font-bold mb-1">
                        Phone *
                      </label>
                      <input
                        id="taxi-phone-input"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX"
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base text-[#14211D]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] block font-bold">
                      Quick Mountain Corridor Presets (Updates Both Pickup &amp; Drop):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'IXB → Gangtok', pickup: 'Bagdogra Airport (IXB)', drop: 'Gangtok (MG Marg / Bus Stand)' },
                        { label: 'IXB → Darjeeling', pickup: 'Bagdogra Airport (IXB)', drop: 'Darjeeling (Chowrasta / Mall Road)' },
                        { label: 'Gangtok → Siliguri', pickup: 'Gangtok (MG Marg / Bus Stand)', drop: 'Siliguri (Junction / City)' },
                        { label: 'IXB → Pelling', pickup: 'Bagdogra Airport (IXB)', drop: 'Pelling (Upper / Lower)' },
                        { label: 'IXB → Bhutan Border', pickup: 'Bagdogra Airport (IXB)', drop: 'Phuentsholing (Bhutan Border)' }
                      ].map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => {
                            setPickupLocation(c.pickup);
                            setDropDestination(c.drop);
                          }}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F3EFE6] hover:bg-[#0D7A6F] hover:text-[#FBF9F4] text-xs sm:text-sm font-mono-tech font-semibold text-[#14211D] border border-[#0D7A6F]/25 transition-colors cursor-pointer"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pickup-location-select" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Pickup Location *
                      </label>
                      <select
                        id="pickup-location-select"
                        value={pickupLocation}
                        onChange={(e) => handlePickupChange(e.target.value)}
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-xs sm:text-sm text-[#14211D] font-medium"
                      >
                        {PUBLISHED_HUBS.map((hub) => (
                          <option key={hub} value={hub}>
                            {hub}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="drop-destination-select" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Drop Destination *
                      </label>
                      <select
                        id="drop-destination-select"
                        value={dropDestination}
                        onChange={(e) => handleDropChange(e.target.value)}
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-xs sm:text-sm text-[#14211D] font-medium"
                      >
                        {PUBLISHED_HUBS.map((hub) => (
                          <option key={hub} value={hub}>
                            {hub}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="taxi-pickup-date-input" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Pickup Date *
                      </label>
                      <input
                        id="taxi-pickup-date-input"
                        type="date"
                        required
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base text-[#14211D]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-pickup-time-input" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Pickup Time *
                      </label>
                      <input
                        id="taxi-pickup-time-input"
                        type="time"
                        required
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base text-[#14211D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="taxi-passengers-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Passengers (Max {activeVehicle.seats})
                      </label>
                      <input
                        id="taxi-passengers-input"
                        type="number"
                        min={1}
                        max={activeVehicle.seats}
                        aria-label={`Passengers (Max ${activeVehicle.seats})`}
                        value={passengers}
                        onChange={(e) =>
                          setPassengers(Math.max(1, Math.min(activeVehicle.seats, parseInt(e.target.value, 10) || 1)))
                        }
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base font-mono-tech text-[#14211D] font-medium"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-luggage-input" className="block font-mono-tech text-xs uppercase tracking-wider text-[#14211D] font-bold mb-1">
                        Luggage (Max {activeVehicle.bags})
                      </label>
                      <input
                        id="taxi-luggage-input"
                        type="number"
                        min={0}
                        max={activeVehicle.bags}
                        aria-label={`Luggage (Max ${activeVehicle.bags})`}
                        value={luggageBags}
                        onChange={(e) =>
                          setLuggageBags(Math.max(0, Math.min(activeVehicle.bags, parseInt(e.target.value, 10) || 0)))
                        }
                        className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base font-mono-tech text-[#14211D] font-medium"
                      />
                    </div>
                  </div>

                  {/* Route summary with highway distance */}
                  <div
                    id="taxi-route-summary"
                    data-testid="route-summary"
                    className="p-3.5 rounded-xl bg-[#E6F4EF] border border-[#00A99D]/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono-tech font-bold text-[#087F5B]">
                        <Navigation className="w-4 h-4 text-[#00A99D]" />
                        {routeInfo.label}
                      </div>
                      {routeInfo.distanceKm !== null && (
                        <span className="font-mono-tech text-xs font-bold text-[#087F5B] bg-[#FFFDF7] px-2.5 py-0.5 rounded-md border border-[#00A99D]/30">
                          ~{routeInfo.distanceKm} KM · ~{routeInfo.estimatedDriveHours}h
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#153D35]/85 leading-relaxed">
                      {routeInfo.distanceKm !== null
                        ? `Route Distance: ~${routeInfo.distanceKm} KM (Est. drive ~${routeInfo.estimatedDriveHours} hrs) · Dedicated Mountain Chauffeur.`
                        : 'Custom route: distance and itinerary quote confirmed by Bagdogra operations desk.'}
                    </p>
                  </div>

                  {isSameHub && (
                    <div className="p-3 rounded-xl bg-[#FFF8E7] border border-[#F5B82E] text-xs sm:text-sm text-[#153D35] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#FF704F] shrink-0 mt-0.5" />
                      <span>
                        <strong>Same Pickup &amp; Drop Hub Selected:</strong> Treated as a local sightseeing charter within {pickupLocation.split(' (')[0]}; our desk will quote it. Choose a different Drop Destination for point-to-point transfers.
                      </span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="taxi-flight-route-notes" className="block font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#14211D] font-bold mb-1">
                      Flight / Train Number or Custom Route Details
                    </label>
                    <input
                      type="text"
                      id="taxi-flight-route-notes"
                      aria-label="Flight, Train Number or Custom Route Details"
                      value={routeNotes}
                      onChange={(e) => setRouteNotes(e.target.value)}
                      placeholder="Specify flight IXB / NJP train arrival or multi-stop sightseeing plan..."
                      className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#F3EFE6] border border-[#0D7A6F]/30 text-sm sm:text-base text-[#14211D]"
                    />
                  </div>

                  {/* Hub Mismatch Advisory */}
                  {isVehicleMismatched && (
                    <div className="p-3.5 rounded-2xl bg-[#FFF3EE] border border-[#D96B27] text-[#14211D] text-xs sm:text-sm space-y-1">
                      <div className="flex items-center gap-1.5 text-[#D96B27] font-mono-tech font-bold text-xs uppercase">
                        <Info className="w-4 h-4" />
                        <span>Regional Hub Restriction (Thimphu Bhutan Fleet)</span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">
                        #{activeVehicle.id} {activeVehicle.name} is stationed in <strong>Thimphu (Bhutan)</strong> for Royal Bhutan inland travel and cross-border circuits. For domestic routes within India (Bagdogra, Siliguri, Darjeeling, Sikkim), please select one of our 12 India-stationed vehicles or choose a Bhutan pickup/drop hub.
                      </p>
                    </div>
                  )}

                  {/* Fleet Specification Box */}
                  <div className="p-4 rounded-2xl bg-[#0F2922] text-[#FBF9F4] space-y-2.5 border border-[#0D7A6F]/40">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-mono-tech">
                      <span className="text-[#FBF9F4]/75">Fleet Category</span>
                      <span className="font-bold text-[#D96B27]">{activeVehicle.make} {activeVehicle.year}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm font-mono-tech">
                      <span className="text-[#FBF9F4]/75">Seating &amp; Capacity</span>
                      <span className="text-[#0D7A6F]">{activeVehicle.seats} Seats · {activeVehicle.bags} Bags · {activeVehicle.ac ? 'AC' : 'Non-AC'}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm font-mono-tech">
                      <span className="text-[#FBF9F4]/75">Corridor Transit</span>
                      <span className="text-[#FBF9F4]">{routeInfo.label}</span>
                    </div>

                    <div className="pt-2 border-t border-[#FBF9F4]/15 flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs uppercase tracking-wider text-[#0D7A6F] font-bold">
                        Dispatch Status
                      </span>
                      <span className="font-mono-tech text-lg sm:text-xl font-bold text-[#FBF9F4] text-right">
                        Route Quote on Request
                      </span>
                    </div>
                    <p className="text-xs text-[#FBF9F4]/75 leading-relaxed pt-1 flex items-start gap-1.5 border-t border-[#FBF9F4]/10 mt-1">
                      <Info className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                      <span>{routeInfo.notes}</span>
                    </p>
                  </div>

                  {taxiBookingError && (
                    <div role="alert" className="p-3.5 rounded-xl bg-[#FFF1F0] border border-[#D9383A] text-xs sm:text-sm font-medium text-[#14211D]">
                      <div className="font-bold text-[#D9383A] mb-1">Transfer Request Incomplete</div>
                      <p>{taxiBookingError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isVehicleMismatched || isSubmitting}
                    className={`w-full min-h-[48px] py-3.5 px-6 rounded-full transition-all font-mono-tech text-xs sm:text-sm uppercase tracking-widest font-bold shadow-lg flex items-center justify-center gap-2 ${
                      isVehicleMismatched || isSubmitting
                        ? 'bg-[#14211D]/20 text-[#14211D]/45 cursor-not-allowed'
                        : 'btn-himalayan-coral cursor-pointer'
                    }`}
                  >
                    <span>
                      {isSubmitting
                        ? 'Registering with Bagdogra Desk...'
                        : isVehicleMismatched
                        ? 'Select an India Fleet Cab for this Route'
                        : 'Request Mountain Cab Dispatch'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Real-World Mountain Transit Warnings & Operational Realities */}
        <section className="pt-14 pb-2" aria-labelledby="mountain-transit-advisory-title">
          <div className="rounded-3xl bg-[#0F2922] text-[#FBF9F4] p-6 sm:p-10 border border-[#0D7A6F]/30 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#FBF9F4]/15">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D96B27]/20 border border-[#D96B27]/40 text-[#D96B27] font-mono-tech text-xs uppercase tracking-wider font-semibold mb-2">
                  <AlertTriangle className="w-3.5 h-3.5" /> High-Altitude Safety &amp; Corridor Protocols
                </span>
                <h2 id="mountain-transit-advisory-title" className="font-serif-display text-2xl sm:text-4xl text-[#FBF9F4] leading-tight">
                  Real-World Mountain Transit Realities
                </h2>
                <p className="text-xs sm:text-sm text-[#FBF9F4]/80 mt-1 max-w-2xl leading-relaxed">
                  Himalayan travel differs fundamentally from plains highway driving. Our Bagdogra operations desk enforces these mandatory safety buffers across all chauffeured fleet transfers.
                </p>
              </div>
              <span className="font-mono-tech text-xs text-[#0D7A6F] bg-[#FBF9F4]/10 px-3.5 py-1.5 rounded-full self-start md:self-auto font-semibold">
                Updated Daily from BRO &amp; Sikkim Police Telemetry
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
              {/* Card 1: Monsoon NH10 Landslide Protocol */}
              <div className="p-5 rounded-2xl bg-[#14211D] border border-[#0D7A6F]/30 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#D96B27]/15 text-[#D96B27] flex items-center justify-center mb-3">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-lg text-[#FBF9F4] font-bold mb-1.5">
                    Monsoon NH10 Landslide Protocols
                  </h3>
                  <p className="text-xs text-[#FBF9F4]/80 leading-relaxed">
                    National Highway 10 along the Teesta gorge is susceptible to monsoon debris slips (June–September). During closures, our drivers automatically detour via alternate corridors (Lava–Algarah or Mongsong), adding <strong>2.5 to 4 hours</strong>. Plan buffer time accordingly.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#FBF9F4]/10 text-[11px] font-mono-tech text-[#D96B27]">
                  Corridor: Siliguri ↔ Gangtok (Teesta)
                </div>
              </div>

              {/* Card 2: Airport Buffer */}
              <div className="p-5 rounded-2xl bg-[#14211D] border border-[#0D7A6F]/30 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#0D7A6F]/20 text-[#0D7A6F] flex items-center justify-center mb-3">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-lg text-[#FBF9F4] font-bold mb-1.5">
                    90-Min Bagdogra (IXB) Buffer
                  </h3>
                  <p className="text-xs text-[#FBF9F4]/80 leading-relaxed">
                    For outbound flights from Bagdogra Airport (IXB), always depart hill stations (Gangtok, Pelling, Darjeeling) at least <strong>5.5 to 6.5 hours</strong> before departure. Airport entry queues and Siliguri junction bottlenecks require arrival at IXB 90 minutes before domestic boarding.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#FBF9F4]/10 text-[11px] font-mono-tech text-[#0D7A6F]">
                  Mandatory Return Flight Departure Rule
                </div>
              </div>

              {/* Card 3: Bhutan Cross-Border Handover */}
              <div className="p-5 rounded-2xl bg-[#14211D] border border-[#0D7A6F]/30 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#D96B27]/15 text-[#D96B27] flex items-center justify-center mb-3">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-lg text-[#FBF9F4] font-bold mb-1.5">
                    Bhutan Border Vehicle Transfer
                  </h3>
                  <p className="text-xs text-[#FBF9F4]/80 leading-relaxed">
                    Per Royal Government of Bhutan transit regulations, Indian commercial cabs (WB/SK plates) cannot operate inland circuits past Phuentsholing/Jaigaon. All Bhutan journeys involve a seamless handover at the border to our licensed Bhutanese tourist vehicles (BP plates) with certified guides.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#FBF9F4]/10 text-[11px] font-mono-tech text-[#D96B27]">
                  Phuentsholing Border Roster Protocol
                </div>
              </div>

              {/* Card 4: North Sikkim Checkpoint Cutoffs */}
              <div className="p-5 rounded-2xl bg-[#14211D] border border-[#0D7A6F]/30 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#0D7A6F]/20 text-[#0D7A6F] flex items-center justify-center mb-3">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-lg text-[#FBF9F4] font-bold mb-1.5">
                    Checkpoint Cutoffs &amp; 4WD Rule
                  </h3>
                  <p className="text-xs text-[#FBF9F4]/80 leading-relaxed">
                    North Sikkim military checkpoints (Chungthang/Mangan) close for upward tourist movement after <strong>2:00 PM</strong> for safety. High-altitude sectors (Nathula at 14,140 ft, Gurudongmar at 17,800 ft) are operated exclusively with 4WD or heavy-duty hill-rated vehicles (Innova, Scorpio, Bolero).
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#FBF9F4]/10 text-[11px] font-mono-tech text-[#0D7A6F]">
                  Army Checkpoint &amp; Pass Safety
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Connected Packages, Hotels, Destinations & Planner Links */}
        <section className="pt-16">
          <div className="rounded-3xl bg-[#F3EFE6] border-2 border-[#0D7A6F]/25 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/packages" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#0D7A6F]/20 hover:border-[#0D7A6F] transition min-h-[140px] flex flex-col justify-between">
              <div>
                <span className="font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold">16 Tour Circuits</span>
                <h3 className="font-serif-display text-xl text-[#14211D] mt-1">All-Inclusive Tour Packages</h3>
                <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 leading-relaxed">Packages with dedicated mountain vehicle, stays, and MAP meals included.</p>
              </div>
            </Link>
            <Link to="/destinations" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#0D7A6F]/20 hover:border-[#0D7A6F] transition min-h-[140px] flex flex-col justify-between">
              <div>
                <span className="font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold">15 Destinations</span>
                <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Himalayan Route Guides</h3>
                <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 leading-relaxed">Check distances, altitudes, and permit guidelines for Sikkim, Darjeeling &amp; Bhutan.</p>
              </div>
            </Link>
            <Link to="/hotels" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#0D7A6F]/20 hover:border-[#0D7A6F] transition min-h-[140px] flex flex-col justify-between">
              <div>
                <span className="font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold">6 Partner Properties</span>
                <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Sikkim &amp; Darjeeling Stays</h3>
                <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 leading-relaxed">Pair your airport cab transfer with hotels in Gangtok, Darjeeling, Pelling &amp; Namchi.</p>
              </div>
            </Link>
            <Link to="/contact" className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#0D7A6F]/20 hover:border-[#0D7A6F] transition min-h-[140px] flex flex-col justify-between">
              <div>
                <span className="font-mono-tech text-xs uppercase text-[#0D7A6F] font-bold">Direct Dispatch</span>
                <h3 className="font-serif-display text-xl text-[#14211D] mt-1">Contact Bagdogra Desk</h3>
                <p className="text-xs sm:text-sm text-[#14211D]/80 mt-1 leading-relaxed">Share your IXB flight or NJP train arrival details for pickup coordination.</p>
              </div>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
