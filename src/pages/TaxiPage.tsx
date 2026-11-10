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
  AlertTriangle
} from 'lucide-react';
import { TAXIS, COMPANY_INFO, formatINR, buildWhatsAppUrl } from '../data/businessData';
import { isPlaceSaved, toggleSavedPlace, saveSubmission } from '../data/storage';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';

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
      notes: 'Custom route: no route-specific tariff is published online. Our Bagdogra desk confirms the quotation on WhatsApp.',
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
      notes: `Intra-hub sightseeing in ${pickup.split(' (')[0]}. Published base fare covers local deployment; multi-point itineraries quoted on WhatsApp.`,
      distanceKm,
      estimatedDriveHours
    };
  }

  return {
    isBhutan,
    label,
    notes: `Highway route distance is approximately ~${distanceKm} km (est. drive ~${estimatedDriveHours} hrs). Published base tariff applies; desk confirms final syndicate road quotation before deposit.`,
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
  const [submittedTaxiBooking, setSubmittedTaxiBooking] = useState<{ id: string; whatsappUrl: string } | null>(null);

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

  const publishedBaseFare = activeVehicle.base_fare_inr;
  const hasPublishedHourlyRate = activeVehicle.hourly_rate_inr > 0;
  const activeHours = estDurationHours;
  const durationCharge = hasPublishedHourlyRate ? Math.round(activeVehicle.hourly_rate_inr * activeHours) : 0;
  const exactTotalAvailable = !isVehicleMismatched && hasPublishedHourlyRate;
  const displayedTotalLabel = isVehicleMismatched
    ? 'Select India Fleet'
    : hasPublishedHourlyRate
      ? `${formatINR(publishedBaseFare + durationCharge)} (published formula)`
      : `Base ${formatINR(publishedBaseFare)} · route quote on request`;

  const handlePickupChange = (newPickup: string) => {
    setPickupLocation(newPickup);
  };

  const handleDropChange = (newDrop: string) => {
    setDropDestination(newDrop);
  };

  const handleTaxiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !pickupDate || !pickupTime) return;

    const record = saveSubmission({
      type: 'taxi_booking',
      customerName: fullName,
      email,
      phone,
      subjectOrItem: `${activeVehicle.name} (${activeVehicle.make} ${activeVehicle.year} · ${activeVehicle.hub})`,
      amountLabel: displayedTotalLabel,
      details: {
        vehicleId: activeVehicle.id,
        vehicleName: `${activeVehicle.name} (${activeVehicle.make} ${activeVehicle.year})`,
        hub: activeVehicle.hub,
        pickupLocation,
        dropDestination,
        pickupDate,
        pickupTime,
        passengers,
        luggageBags,
        estDurationHours: hasPublishedHourlyRate ? activeHours : 'Not applicable (no published hourly rate)',
        publishedBaseFareINR: formatINR(publishedBaseFare),
        durationChargeINR: hasPublishedHourlyRate
          ? formatINR(durationCharge)
          : 'Per-km / multi-hour tariff confirmed by dispatch desk',
        estimatedTotalINR: displayedTotalLabel,
        routeNotes: routeNotes || 'None'
      }
    });

    const waText = `Hello MyTravelExpert! I would like to request a Mountain Cab / Transfer Quote (Ref: ${record.id}):
• Vehicle: #${activeVehicle.id} ${activeVehicle.name} (${activeVehicle.make} ${activeVehicle.year} · ${activeVehicle.seats} Seats · Hub: ${activeVehicle.hub})
• Pickup: ${pickupLocation} on ${pickupDate} at ${pickupTime}
• Drop: ${dropDestination}
• Passengers & Bags: ${passengers} Pax · ${luggageBags} Bags
• Chartered hours (Bhutan hourly fleet only): ${hasPublishedHourlyRate ? activeHours : 'n/a'}
• Published Base Tariff: ${formatINR(publishedBaseFare)}${hasPublishedHourlyRate ? ` + ${formatINR(activeVehicle.hourly_rate_inr)}/hr (${formatINR(publishedBaseFare + durationCharge)})` : ' (Please confirm exact route/distance fare)'}
• Name: ${fullName} (${phone})
• Route Notes: ${routeNotes || 'Standard mountain transfer'}`;

    setSubmittedTaxiBooking({
      id: record.id,
      whatsappUrl: buildWhatsAppUrl(waText)
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#153D35] pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Breadcrumbs className="mb-5 pt-2" />
        {/* MotionSites Cross-Border (#15) Animated SVG Route Network Hero */}
        <section className="rounded-[32px] bg-gradient-to-br from-[#0B2621] via-[#153D35] to-[#087F5B] text-[#FFFDF7] p-6 sm:p-10 mb-10 border border-[#00A99D]/30 relative overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#F5B82E] block">
                CROSS-BORDER TRANSIT TELEMETRY · 17 FLEET VEHICLES
              </span>
              <h1 className="font-serif-display text-4xl sm:text-6xl leading-[0.95] tracking-tight text-[#FFFDF7]">
                Bagdogra (IXB), Sikkim, Darjeeling &amp; Bhutan Fleet.
              </h1>
              <p className="text-sm text-[#FFFDF7]/85 leading-relaxed">
                From airport arrivals at Bagdogra (IXB) and NJP Railway Station to high-altitude passes (Nathula,
                Zero Point, Zuluk) and cross-border Thimphu transfers. Every vehicle is operated by hill-experienced
                mountain drivers with a 100% full refund on cancellations made 24+ hours before pickup.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-[#FFFDF7]/10 border border-[#00A99D]/35">
                  <span className="font-mono-tech text-xl font-bold text-[#F5B82E]">{indiaFleetCount}</span>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFFDF7]/80 mt-0.5">
                    India Fleet (IXB / NJP / Sikkim)
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFDF7]/10 border border-[#00A99D]/35">
                  <span className="font-mono-tech text-xl font-bold text-[#00C4B4]">{bhutanFleetCount}</span>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFFDF7]/80 mt-0.5">
                    Thimphu (Bhutan) Fleet
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFDF7]/10 border border-[#00A99D]/35">
                  <span className="font-mono-tech text-xl font-bold text-[#FF704F]">24h+</span>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFFDF7]/80 mt-0.5">
                    100% Cancellation Refund
                  </p>
                </div>
              </div>
            </div>

            {/* Extracted Cross-Border (#15) 4-Path SVG <animateMotion> Corridor Map */}
            <div className="lg:col-span-6 bg-[#0B2621]/90 rounded-[24px] p-5 border border-[#00A99D]/35">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#00C4B4]">
                  CORRIDOR ROUTE MAP (ILLUSTRATIVE) · IXB / NJP → SIKKIM &amp; BHUTAN
                </span>
                <span className="font-mono-tech text-[10px] text-[#F5B82E] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF704F]" />
                  4 Primary Hill Corridors
                </span>
              </div>

              <svg viewBox="0 0 600 300" className="w-full h-auto rounded-xl bg-[#071C18] border border-[#00A99D]/20" role="img" aria-label="Illustrative corridor map from Bagdogra and NJP to Darjeeling, Gangtok, Lachung, and Bhutan">
                <defs>
                  <linearGradient id="routeStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF704F" stopOpacity="0.45" />
                    <stop offset="50%" stopColor="#F5B82E" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#00C4B4" stopOpacity="0.95" />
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

                <circle r="4.5" fill="#FF704F">
                  <animateMotion dur="5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-darjeeling" />
                  </animateMotion>
                </circle>
                <circle r="5" fill="#FFFDF7">
                  <animateMotion dur="6.5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-gangtok" />
                  </animateMotion>
                </circle>
                <circle r="4" fill="#F5B82E">
                  <animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-lachung" />
                  </animateMotion>
                </circle>
                <circle r="5" fill="#00C4B4">
                  <animateMotion dur="7.5s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#corridor-bhutan" />
                  </animateMotion>
                </circle>

                <g fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#FFFDF7">
                  <circle cx="90" cy="250" r="7" fill="#FF704F" />
                  <text x="55" y="275" fill="#F5B82E" fontWeight="bold">
                    BAGDOGRA (IXB) / NJP
                  </text>

                  <circle cx="160" cy="110" r="5.5" fill="#FFFDF7" />
                  <text x="105" y="96">
                    DARJEELING
                  </text>

                  <circle cx="290" cy="95" r="6" fill="#FFFDF7" />
                  <text x="240" y="118">
                    GANGTOK
                  </text>

                  <circle cx="345" cy="35" r="5" fill="#F5B82E" />
                  <text x="360" y="39" fill="#F5B82E">
                    NATHULA / LACHUNG
                  </text>

                  <circle cx="510" cy="135" r="6.5" fill="#00C4B4" />
                  <text x="430" y="160" fill="#00C4B4">
                    THIMPHU / PARO (BHUTAN)
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* MotionSites Cross-Border (#15) Section 2: Info Card with World Map & SVG Dynamic Routing */}
        <section
          className="rounded-[32px] p-8 sm:p-14 mb-12 text-[#0B2621] relative overflow-hidden shadow-xl border border-[#00A99D]/25"
          style={{
            background: 'linear-gradient(135deg, #E6F4EF 0%, #96E6D8 48%, #F5B82E 100%)'
          }}
        >
          <div className="relative z-10 max-w-xl mb-8">
            <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#153D35] block mb-1 font-bold">
              CROSS-BORDER LOGISTICS &amp; TRANSIT
            </span>
            <h2 className="font-serif-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#0B2621] leading-[0.92]">
              MOUNTAIN CORRIDORS
            </h2>
            <p className="text-base sm:text-lg text-[#153D35] mt-2 font-medium">
              Shaped by high-altitude scale · Powered by mountain driver precision.
            </p>
          </div>

          <div className="relative aspect-[435/220] sm:aspect-[435/190] w-full max-w-5xl mx-auto rounded-2xl overflow-hidden bg-white/45 backdrop-blur-sm border border-[#153D35]/15 my-4 shadow-lg">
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

              <use href="#cb-path-1" fill="none" stroke="#087F5B" strokeWidth="2.5" />
              <use href="#cb-path-2" fill="none" stroke="#FF704F" strokeWidth="2.5" />
              <use href="#cb-path-3" fill="none" stroke="#087F5B" strokeWidth="2.5" />
              <use href="#cb-path-4" fill="none" stroke="#FF704F" strokeWidth="2.5" />

              <polygon points="0,-4 8,0 0,4" fill="#FF704F">
                <animateMotion dur="4.5s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-1" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#087F5B">
                <animateMotion dur="5.2s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-2" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#FF704F">
                <animateMotion dur="3.8s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#cb-path-3" />
                </animateMotion>
              </polygon>
              <polygon points="0,-4 8,0 0,4" fill="#087F5B">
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
                  <circle cx={cx} cy={cy} r="6.5" fill="#FF704F" />
                  <circle cx={cx} cy={cy} r="2.8" fill="#FFFDF7" />
                </g>
              ))}
            </svg>

            <div
              className="absolute left-[24%] top-[24%] w-14 sm:w-18 aspect-square rounded-full bg-white shadow-xl flex items-center justify-center p-2 animate-bobbing pointer-events-none"
              aria-hidden="true"
            >
              <img
                src="/media/cross-border/04_prompt_asset_08d6a37375d428e07c59e24a8529de89bfee157e.08d6a373.png"
                alt=""
                width={384}
                height={384}
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>

            <div
              className="absolute left-[68%] top-[12%] w-16 sm:w-20 aspect-square rounded-full bg-white shadow-xl flex items-center justify-center p-2 rotate-[9.7deg] animate-bobbing-delayed pointer-events-none"
              aria-hidden="true"
            >
              <img
                src="/media/cross-border/05_prompt_asset_7d6f50a87e1427d9b4d1a9c9f1c064ff04b2b3f9.7d6f50a8.png"
                alt=""
                width={500}
                height={500}
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>

            <div
              className="absolute left-[50%] top-[48%] w-14 sm:w-18 aspect-square rounded-full bg-white shadow-xl flex items-center justify-center p-2 animate-bobbing pointer-events-none"
              aria-hidden="true"
            >
              <img
                src="/media/cross-border/06_prompt_asset_0e0282ab1c70db03d437b0d01875ce45557d49f6.0e0282ab.png"
                alt=""
                width={207}
                height={208}
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#153D35]/20">
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#0B2621] block leading-none">
                {indiaFleetCount} India · {bhutanFleetCount} Bhutan
              </span>
              <p className="text-xs sm:text-sm text-[#153D35] font-medium mt-1">
                17 mountain vehicles across Bagdogra (IXB), Siliguri, Darjeeling, Gangtok &amp; Thimphu
              </p>
            </div>
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#0B2621] block leading-none">
                14,140 FT
              </span>
              <p className="text-xs sm:text-sm text-[#153D35] font-medium mt-1">
                Highest motorable pass corridors · Nathula, Zero Point &amp; Zuluk Loops
              </p>
            </div>
            <div>
              <span className="font-serif-display text-4xl sm:text-5xl font-bold text-[#0B2621] block leading-none">
                100%
              </span>
              <p className="text-xs sm:text-sm text-[#153D35] font-medium mt-1">
                Full cancellation refund · For notices 24+ hours before dispatch
              </p>
            </div>
          </div>
        </section>

        {/* Main Content: 17 Vehicles Grid + Live Fare Calculator & Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 7 Columns: All 17 Fleet Vehicles */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-serif-display text-3xl text-[#153D35]">All 17 Mountain Fleet Vehicles</h2>
            <div className="bg-[#F3FAF7] rounded-2xl p-5 border border-[#00A99D]/25 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#153D35]/80">
                  Filter by Seating Category:
                </span>
                <span className="font-mono-tech text-xs font-bold text-[#087F5B]">
                  Showing {filteredTaxis.length} of {TAXIS.length} Vehicles ({indiaFleetCount} India · {bhutanFleetCount} Bhutan)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-mono-tech text-xs transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#00A99D] text-[#FFFDF7] font-bold shadow-sm'
                        : 'bg-[#FFFDF7] text-[#153D35] border border-[#00A99D]/20 hover:bg-[#E6F4EF]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#00A99D]/15">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#153D35]/70">Operating Hub:</span>
                {hubs.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSelectedHub(h)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg font-mono-tech text-[11px] transition cursor-pointer ${
                      selectedHub === h
                        ? 'bg-[#FF704F] text-[#FFFDF7] font-bold'
                        : 'bg-[#FFFDF7] text-[#153D35]/80 border border-[#00A99D]/20 hover:bg-[#E6F4EF]'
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
                    className={`rounded-[24px] bg-[#FFFDF7] border-2 transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                      isSelected
                        ? 'border-[#00A99D] ring-4 ring-[#00A99D]/20 shadow-xl'
                        : 'border-[#153D35]/12 hover:border-[#00A99D]/50 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className={`relative p-5 bg-gradient-to-br ${meta.cardGradient} text-[#FFFDF7] flex flex-col justify-between overflow-hidden`}>
                        <div className="flex items-center justify-between gap-2 mb-3 pr-9">
                          <span className="px-2.5 py-1 rounded-md bg-[#FFFDF7]/15 backdrop-blur-md text-[#FFFDF7] font-mono-tech text-[10px] uppercase tracking-wider">
                            #{v.id} · {v.hub}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full border font-mono-tech text-[10px] uppercase font-semibold ${meta.badgeColor}`}>
                            {meta.badgeText}
                          </span>
                        </div>

                        <div className="py-2 flex items-center justify-between gap-4">
                          <div>
                            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#00C4B4] block">
                              {v.make} · {v.year}
                            </span>
                            <h3 className="font-serif-display text-2xl text-[#FFFDF7] font-medium tracking-tight mt-0.5">
                              {v.name}
                            </h3>
                            <span className="text-[11px] font-mono-tech text-[#F5B82E] mt-1 block">
                              {meta.terrainTag} · {v.region === 'Bhutan' ? 'Thimphu Hub' : 'India Fleet'}
                            </span>
                          </div>
                          <div className="w-12 h-12 rounded-xl bg-[#FFFDF7]/10 border border-[#00A99D]/40 flex items-center justify-center shrink-0">
                            <CategoryIcon className="w-6 h-6 text-[#F5B82E]" />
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
                              priceLabel: `Base ${formatINR(v.base_fare_inr)}`,
                              slugOrLink: '/taxi',
                              image: meta.bookmarkImg
                            });
                            setTick((t) => t + 1);
                          }}
                          className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                            saved ? 'bg-[#FF704F] text-[#FFFDF7]' : 'bg-[#FFFDF7]/15 text-[#FFFDF7] hover:bg-[#FFFDF7]/25'
                          }`}
                          aria-label="Save vehicle"
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#153D35] font-mono-tech">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#00A99D]" />
                            {v.seats} Seats
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-[#FF704F]" />
                            {v.bags} Bags
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Wind className="w-3.5 h-3.5 text-[#087F5B]" />
                            {v.ac ? 'AC' : 'Non-AC'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {v.features.map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded-md bg-[#F3FAF7] border border-[#00A99D]/20 text-[10px] text-[#153D35]"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#F3FAF7] border-t border-[#00A99D]/20 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase text-[#153D35]/65 block">Published Tariff</span>
                        <span className="font-mono-tech text-base font-bold text-[#153D35]">
                          Base {formatINR(v.base_fare_inr)}
                        </span>
                        {v.hourly_rate_inr > 0 ? (
                          <span className="font-mono-tech text-xs text-[#087F5B] font-semibold ml-1.5">
                            + {formatINR(v.hourly_rate_inr)}/hr
                          </span>
                        ) : (
                          <span className="font-mono-tech text-[10px] text-[#153D35]/65 block">
                            Per-km / corridor quoted on dispatch
                          </span>
                        )}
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
                              priceLabel:
                                v.hourly_rate_inr > 0
                                  ? `Base ${formatINR(v.base_fare_inr)} + ${formatINR(v.hourly_rate_inr)}/hr`
                                  : `Published Base ${formatINR(v.base_fare_inr)}`
                            });
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#FF704F] text-[#FFFDF7] font-mono-tech text-[10px] uppercase font-bold hover:brightness-110 transition cursor-pointer"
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
            <div className="sticky top-28 bg-[#FFFDF7] rounded-[28px] p-6 sm:p-8 border-2 border-[#00A99D]/30 shadow-xl space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#087F5B] font-bold block">
                    TAXI DISPATCH &amp; TARIFF CALCULATOR
                  </span>
                  <span className={`px-2 py-0.5 rounded-full border font-mono-tech text-[9px] uppercase font-bold ${activeMeta.badgeColor}`}>
                    {activeMeta.badgeText}
                  </span>
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl mt-1 text-[#153D35]">
                  #{activeVehicle.id} {activeVehicle.name} ({activeVehicle.make} {activeVehicle.year})
                </h2>
                <p className="text-xs text-[#153D35]/75 mt-0.5">
                  Stationed Hub: <strong>{activeVehicle.hub}</strong> ({activeVehicle.region}) · {activeVehicle.seats} Seats ·{' '}
                  {activeVehicle.bags} Bags · {activeVehicle.ac ? 'Climate Controlled AC' : 'Hill Spec Non-AC'} ·{' '}
                  <span className="text-[#087F5B] font-semibold">{activeMeta.terrainTag}</span>
                </p>
              </div>

              {submittedTaxiBooking ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#E6F4EF] border border-[#087F5B]">
                    <div className="flex items-center gap-2 text-[#087F5B] font-mono-tech text-xs uppercase font-bold mb-1">
                      <ShieldCheck className="w-4 h-4" />
                      Ride Enquiry Prepared · Ref {submittedTaxiBooking.id}
                    </div>
                    <p className="text-xs text-[#153D35]">
                      Your cab enquiry for <strong>{activeVehicle.name}</strong> from <strong>{pickupLocation}</strong>{' '}
                      to <strong>{dropDestination}</strong> is ready. Send it to our Bagdogra dispatch desk on WhatsApp for the route quotation.
                    </p>
                  </div>

                  <a
                    href={submittedTaxiBooking.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-himalayan-teal w-full py-3.5 px-5 text-xs uppercase tracking-wider"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Send Enquiry via WhatsApp ({COMPANY_INFO.phone_display})
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedTaxiBooking(null)}
                    className="w-full py-2 text-xs font-mono-tech text-[#153D35]/70 hover:text-[#153D35] cursor-pointer"
                  >
                    Configure Another Transfer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleTaxiSubmit} className="space-y-3.5">
                  <div>
                    <label htmlFor="taxi-vehicle-select" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Selected Fleet Vehicle
                    </label>
                    <select
                      id="taxi-vehicle-select"
                      value={activeVehicle.id}
                      onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs font-mono-tech text-[#153D35]"
                    >
                      {TAXIS.map((v) => (
                        <option key={v.id} value={v.id}>
                          #{v.id} {v.name} ({v.hub} · {v.region}) — Published Base {formatINR(v.base_fare_inr)}
                          {v.hourly_rate_inr > 0 ? ` + ${formatINR(v.hourly_rate_inr)}/hr` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label htmlFor="taxi-fullname-input" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Full Name *
                      </label>
                      <input
                        id="taxi-fullname-input"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-email-input" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Email *
                      </label>
                      <input
                        id="taxi-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-phone-input" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Phone *
                      </label>
                      <input
                        id="taxi-phone-input"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX"
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#087F5B] block font-bold">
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
                          className="px-2.5 py-1.5 rounded-lg bg-[#E6F4EF] hover:bg-[#00A99D] hover:text-[#FFFDF7] text-[10px] font-mono-tech font-semibold text-[#153D35] border border-[#00A99D]/25 transition-colors cursor-pointer"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pickup-location-select" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Pickup Location *
                      </label>
                      <select
                        id="pickup-location-select"
                        value={pickupLocation}
                        onChange={(e) => handlePickupChange(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      >
                        {PUBLISHED_HUBS.map((hub) => (
                          <option key={hub} value={hub}>
                            {hub}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="drop-destination-select" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Drop Destination *
                      </label>
                      <select
                        id="drop-destination-select"
                        value={dropDestination}
                        onChange={(e) => handleDropChange(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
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
                      <label htmlFor="taxi-pickup-date-input" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Pickup Date *
                      </label>
                      <input
                        id="taxi-pickup-date-input"
                        type="date"
                        required
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-pickup-time-input" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                        Pickup Time *
                      </label>
                      <input
                        id="taxi-pickup-time-input"
                        type="time"
                        required
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="taxi-passengers-input" className="block font-mono-tech text-[10px] uppercase text-[#153D35]/80 mb-1">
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
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs font-mono-tech text-[#153D35]"
                      />
                    </div>
                    <div>
                      <label htmlFor="taxi-luggage-input" className="block font-mono-tech text-[10px] uppercase text-[#153D35]/80 mb-1">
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
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs font-mono-tech text-[#153D35]"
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
                      <div className="flex items-center gap-1.5 text-[11px] font-mono-tech font-bold text-[#087F5B]">
                        <Navigation className="w-3.5 h-3.5 text-[#00A99D]" />
                        {routeInfo.label}
                      </div>
                      {routeInfo.distanceKm !== null && (
                        <span className="font-mono-tech text-[10.5px] font-bold text-[#087F5B] bg-[#FFFDF7] px-2 py-0.5 rounded-md border border-[#00A99D]/30">
                          ~{routeInfo.distanceKm} KM · ~{routeInfo.estimatedDriveHours}h
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#153D35]/80 leading-relaxed">
                      {routeInfo.distanceKm !== null
                        ? `Route Distance: ~${routeInfo.distanceKm} KM (Est. drive ~${routeInfo.estimatedDriveHours} hrs) · Published Base ${formatINR(publishedBaseFare)} + Syndicate Route Quotation.`
                        : 'Custom route: distance and per-km rate quoted on WhatsApp by Bagdogra operations desk.'}
                    </p>
                  </div>

                  {isSameHub && (
                    <div className="p-3 rounded-xl bg-[#FFF8E7] border border-[#F5B82E] text-[11px] text-[#153D35] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#FF704F] shrink-0 mt-0.5" />
                      <span>
                        <strong>Same Pickup &amp; Drop Hub Selected:</strong> Treated as a local sightseeing charter within {pickupLocation.split(' (')[0]}; the desk will quote it. Choose a different Drop Destination for point-to-point transfers.
                      </span>
                    </div>
                  )}

                  {hasPublishedHourlyRate && !isVehicleMismatched && (
                    <div className="p-3 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30">
                      <label htmlFor="taxi-charter-hours-input" className="block font-mono-tech text-[10px] uppercase text-[#153D35]/80 mb-1">
                        Chartered hours (published hourly rate applies)
                      </label>
                      <input
                        id="taxi-charter-hours-input"
                        aria-label="Chartered hours"
                        type="number"
                        min={1}
                        max={168}
                        value={estDurationHours}
                        onChange={(e) => setEstDurationHours(Math.max(1, Math.min(168, parseInt(e.target.value, 10) || 1)))}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#FFFDF7] border border-[#00A99D]/30 text-xs font-mono-tech"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="taxi-flight-route-notes" className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#153D35]/80 mb-1">
                      Flight / Train Number or Custom Route Details
                    </label>
                    <input
                      type="text"
                      id="taxi-flight-route-notes"
                      aria-label="Flight, Train Number or Custom Route Details"
                      value={routeNotes}
                      onChange={(e) => setRouteNotes(e.target.value)}
                      placeholder="Specify flight IXB / NJP train arrival or multi-stop sightseeing plan..."
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F3FAF7] border border-[#00A99D]/30 text-xs text-[#153D35]"
                    />
                  </div>

                  {/* Hub Mismatch Advisory */}
                  {isVehicleMismatched && (
                    <div className="p-3.5 rounded-2xl bg-[#FFF3EE] border border-[#FF704F] text-[#153D35] text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-[#FF704F] font-mono-tech font-bold text-[10px] uppercase">
                        <Info className="w-3.5 h-3.5" />
                        <span>Regional Hub Restriction (Thimphu Bhutan Fleet)</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        #{activeVehicle.id} {activeVehicle.name} is stationed in <strong>Thimphu (Bhutan)</strong> for Royal Bhutan inland travel and cross-border circuits. For domestic routes within India (Bagdogra, Siliguri, Darjeeling, Sikkim), please select one of our 12 India-stationed vehicles or choose a Bhutan pickup/drop hub.
                      </p>
                    </div>
                  )}

                  {/* Transparent Fare Breakdown Box */}
                  <div className="p-4 rounded-2xl bg-[#0B2621] text-[#FFFDF7] space-y-2.5 border border-[#00A99D]/40">
                    <div className="flex items-center justify-between text-xs font-mono-tech">
                      <span className="text-[#FFFDF7]/75">Published Vehicle Base Tariff</span>
                      <span className="font-bold text-[#F5B82E]">{formatINR(publishedBaseFare)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono-tech">
                      <span className="text-[#FFFDF7]/75">Published Hourly Rate</span>
                      <span className="text-[#00C4B4]">
                        {hasPublishedHourlyRate
                          ? `${formatINR(activeVehicle.hourly_rate_inr)} / hr`
                          : 'Not published (Point-to-point / circuit base)'}
                      </span>
                    </div>

                    {!isVehicleMismatched && hasPublishedHourlyRate && (
                      <div className="flex items-center justify-between text-xs font-mono-tech">
                        <span className="text-[#FFFDF7]/75">Duration Charge ({activeHours} Hrs)</span>
                        <span className="text-[#FFFDF7]">{formatINR(durationCharge)}</span>
                      </div>
                    )}

                    {!isVehicleMismatched && !hasPublishedHourlyRate && (
                      <div className="p-2.5 rounded-xl bg-[#FFFDF7]/10 border border-[#F5B82E]/40 text-[11px] text-[#F5B82E] leading-relaxed">
                        <strong>Route quotation required:</strong> Published base fare is {formatINR(publishedBaseFare)}{routeInfo.distanceKm ? ` for ~${routeInfo.distanceKm} km` : ''}. Final highway syndicate rate is confirmed by our desk on WhatsApp — zero fabricated multipliers.
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#FFFDF7]/15 flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs uppercase tracking-wider text-[#00C4B4]">
                        {exactTotalAvailable ? 'Published-rate formula' : 'Quotation on request'}
                      </span>
                      <span className="font-mono-tech text-base sm:text-lg font-bold text-[#FFFDF7] text-right">
                        {displayedTotalLabel}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#FFFDF7]/70 leading-relaxed pt-1 flex items-start gap-1.5 border-t border-[#FFFDF7]/10 mt-1">
                      <Info className="w-3.5 h-3.5 text-[#F5B82E] shrink-0 mt-0.5" />
                      <span>{routeInfo.notes} Applicable GST added per Terms §2.</span>
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isVehicleMismatched}
                    className={`w-full min-h-[48px] py-3.5 px-6 rounded-full transition-all font-mono-tech text-xs uppercase tracking-widest font-bold shadow-lg flex items-center justify-center gap-2 ${
                      isVehicleMismatched
                        ? 'bg-[#153D35]/20 text-[#153D35]/45 cursor-not-allowed'
                        : 'btn-himalayan-coral cursor-pointer'
                    }`}
                  >
                    <span>
                      {isVehicleMismatched
                        ? 'Select an India Fleet Cab for this Route'
                        : !hasPublishedHourlyRate
                          ? 'Request Route Quotation on WhatsApp'
                          : 'Request Cab Dispatch'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Connected Packages, Hotels, Destinations & Planner Links */}
        <section className="pt-16">
          <div className="rounded-3xl bg-[#F3FAF7] border-2 border-[#00A99D]/25 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/packages" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
              <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">16 Tour Circuits</span>
              <h3 className="font-serif-display text-xl text-[#153D35] mt-1">All-Inclusive Tour Packages</h3>
              <p className="text-xs text-[#153D35]/75 mt-1">Packages with dedicated mountain vehicle, stays, and MAP meals included.</p>
            </Link>
            <Link to="/destinations" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
              <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">12 Destinations</span>
              <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Himalayan Route Guides</h3>
              <p className="text-xs text-[#153D35]/75 mt-1">Check distances, altitudes, and permit guidelines for Sikkim, Darjeeling &amp; Bhutan.</p>
            </Link>
            <Link to="/hotels" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
              <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">6 Partner Properties</span>
              <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Sikkim &amp; Darjeeling Stays</h3>
              <p className="text-xs text-[#153D35]/75 mt-1">Pair your airport cab transfer with hotels in Gangtok, Darjeeling, Pelling &amp; Namchi.</p>
            </Link>
            <Link to="/contact" className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#00A99D]/20 hover:border-[#00A99D] transition">
              <span className="font-mono-tech text-[10px] uppercase text-[#087F5B] font-bold">Direct Dispatch</span>
              <h3 className="font-serif-display text-xl text-[#153D35] mt-1">Contact Bagdogra Desk</h3>
              <p className="text-xs text-[#153D35]/75 mt-1">Share your IXB flight or NJP train arrival details for pickup coordination.</p>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
