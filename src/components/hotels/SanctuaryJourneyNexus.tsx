import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Mountain,
  ArrowUpRight,
  Clock,
  MapPin,
  ShieldCheck,
  ChevronRight,
  Calendar,
  Sparkles,
  Route,
  ArrowRight
} from 'lucide-react';
import { HOTELS, PACKAGES, HotelProperty, TourPackage } from '../../data/businessData';
import { getSanctuaryTelemetry, SanctuaryTelemetry } from './sanctuaryData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface JourneyMapping {
  hotelSlug: string;
  expeditionRole: string;
  transectCorridor: string;
  altitudeProfile: string;
  passConnections: string[];
  packageSlugs: string[];
}

const SANCTUARY_JOURNEY_MAPPINGS: Record<string, JourneyMapping> = {
  'kingston-gangtok': {
    hotelSlug: 'kingston-gangtok',
    expeditionRole: 'Capital Ridge Acclimatization Basecamp',
    transectCorridor: 'Bagdogra (IXB) ➔ Gangtok (5,500 ft) ➔ Lachen (8,838 ft) ➔ Gurudongmar (17,800 ft)',
    altitudeProfile: 'Basecamp at 5,500 ft / 1,676 m — Ideal high-pass acclimatization checkpoint',
    passConnections: ['Nathu La Military Border (14,140 ft)', 'Gurudongmar High Alpine (17,800 ft)'],
    packageSlugs: ['gangtok-lachung-lachen', 'zuluk-namchi-darjeeling']
  },
  'ep-plan-kava-suites-gangtok-darjeeling-namchi': {
    hotelSlug: 'ep-plan-kava-suites-gangtok-darjeeling-namchi',
    expeditionRole: 'Sacred Valley & Tea Ridge Basecamp',
    transectCorridor: 'Bagdogra (IXB) ➔ Teesta Valley ➔ Namchi (4,314 ft) ➔ Temi Tea (5,800 ft)',
    altitudeProfile: 'Sacred Foothills at 4,314 ft / 1,315 m — Mild climate gateway for pilgrimage & tea hills',
    passConnections: ['Tarey Bhir Ridge Pass (7,000 ft)', 'Temi Mountain Pass'],
    packageSlugs: ['zuluk-namchi-darjeeling']
  },
  'gangtok-rufina': {
    hotelSlug: 'gangtok-rufina',
    expeditionRole: 'Central Alpine Urban Transit Base',
    transectCorridor: 'Bagdogra (IXB) ➔ Gangtok Promenade (5,410 ft) ➔ Tsomgo Glacial Lake (12,310 ft)',
    altitudeProfile: 'Ridge Promenade at 5,410 ft / 1,649 m — Central access for military border permit logistics',
    passConnections: ['Nathu La Pass Corridor (14,140 ft)', 'Baba Mandir Pass'],
    packageSlugs: ['gangtok-lachung-lachen', 'zuluk-namchi-darjeeling']
  },
  'divine-darjeeling-vintage-property': {
    hotelSlug: 'divine-darjeeling-vintage-property',
    expeditionRole: 'Colonial High Ridge & First-Flush Haven',
    transectCorridor: 'Bagdogra (IXB) ➔ Kurseong Teas (4,860 ft) ➔ Darjeeling Ridge (6,700 ft) ➔ Tiger Hill (8,500 ft)',
    altitudeProfile: 'High Glacial Ridge at 6,700 ft / 2,042 m — Colonial vantage point over tea valleys and Kanchenjunga',
    passConnections: ['Batasia High Spur (7,000 ft)', 'Singalila Border Transect'],
    packageSlugs: ['darjeeling-4n-5d', 'darjeeling-pelling-zuluk']
  },
  'divine-pelling-veg-viewpoint': {
    hotelSlug: 'divine-pelling-veg-viewpoint',
    expeditionRole: 'Glacial Ridge & Sacred Monastic Haven',
    transectCorridor: 'Bagdogra (IXB) ➔ Legship Basin ➔ Pelling Ridge (7,200 ft) ➔ Pemayangtse (6,840 ft)',
    altitudeProfile: 'High Glacial Ridge at 7,200 ft / 2,195 m — Panoramic amphitheater facing Mount Kanchenjunga',
    passConnections: ['Singalila Ridge Outlook (8,500 ft)', 'Yuksom Trailhead Gateway'],
    packageSlugs: ['sikkim-darj-via-pelling-5n-6d', 'darjeeling-sikkim-via-pelling']
  },
  'rufina-premiere-hotels-amp-resorts': {
    hotelSlug: 'rufina-premiere-hotels-amp-resorts',
    expeditionRole: 'East Sikkim Forested Valley Retreat',
    transectCorridor: 'Bagdogra (IXB) ➔ Rangpo Corridor ➔ East Valley (5,200 ft) ➔ Rumtek Monastic Trail (5,800 ft)',
    altitudeProfile: 'Valley Sanctuary at 5,200 ft / 1,585 m — Pine forest retreat connecting to ancient monasteries',
    passConnections: ['Rumtek Dharma Chakra Ridge (5,800 ft)'],
    packageSlugs: ['gangtok-lachung-lachen']
  }
};

export const SanctuaryJourneyNexus: React.FC = () => {
  const [selectedSlug, setSelectedSlug] = useState<string>(HOTELS[0].slug);

  const activeHotel = HOTELS.find((h) => h.slug === selectedSlug) || HOTELS[0];
  const telemetry = getSanctuaryTelemetry(activeHotel.slug);
  const mapping = SANCTUARY_JOURNEY_MAPPINGS[activeHotel.slug] || SANCTUARY_JOURNEY_MAPPINGS['kingston-gangtok'];

  const imgMeta = getImageMeta(activeHotel.exterior_image);

  // Retrieve linked package objects
  const connectedPackages: TourPackage[] = mapping.packageSlugs
    .map((slug) => PACKAGES.find((p) => p.slug === slug))
    .filter((p): p is TourPackage => !!p);

  return (
    <div className="bg-[#FAF8F3] rounded-[32px] p-6 sm:p-10 border border-[#162620]/14 shadow-lg space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#162620]/12">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Route className="w-4 h-4 text-[#C85A32]" />
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
              THE SANCTUARY &amp; EXPEDITION NEXUS
            </span>
          </div>
          <h3 className="font-serif-display text-3xl sm:text-4xl text-[#162620]">
            Connecting Luxury Stays to <em className="italic text-[#B88B4A]">Himalayan Journeys</em>
          </h3>
          <p className="text-sm text-[#4E5A55] max-w-2xl font-light leading-relaxed">
            Every partner sanctuary in our catalog is positioned as a strategic staging basecamp for verified expedition routes, balancing high-altitude acclimatization with exceptional hospitality.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono-tech text-[#162620]/75 bg-white/70 px-4 py-2 rounded-full border border-[#162620]/10 shadow-sm self-start md:self-auto">
          <ShieldCheck className="w-4 h-4 text-[#B88B4A]" />
          <span>Bagdogra Desk Verified Logistics</span>
        </div>
      </div>

      {/* Property Selector Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        {HOTELS.map((hotel) => {
          const t = getSanctuaryTelemetry(hotel.slug);
          const isSelected = hotel.slug === selectedSlug;
          return (
            <button
              key={hotel.slug}
              type="button"
              onClick={() => {
                setSelectedSlug(hotel.slug);
                triggerTactileFeedback('switch');
              }}
              className={`cc-tactile-press min-h-[44px] px-4 py-2 rounded-2xl font-mono-tech text-xs tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-2.5 border ${
                isSelected
                  ? 'bg-[#162620] text-[#F4F0E8] border-[#162620] shadow-md font-bold'
                  : 'bg-white hover:bg-[#F4F0E8] text-[#162620] border-[#162620]/14'
              }`}
            >
              <span>{hotel.name}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full ${
                  isSelected ? 'bg-[#B88B4A] text-[#162620]' : 'bg-[#162620]/8 text-[#4E5A55]'
                }`}
              >
                {t.altitudeFt} ft
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Sanctuary & Expedition Transect Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Sanctuary Overview & Corridor Telemetry */}
        <div className="lg:col-span-5 space-y-5">
          <div className="group relative h-[260px] sm:h-[300px] rounded-[24px] overflow-hidden border border-[#162620]/14 bg-[#080C0E] shadow-md">
            <img
              src={activeHotel.exterior_image}
              alt={`${activeHotel.name} basecamp grounds`}
              width={imgMeta.imageWidth}
              height={imgMeta.imageHeight}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

            <div className="absolute top-3 left-3">
              <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-[#E9D7B7] font-mono-tech text-xs border border-white/10 shadow-sm">
                {telemetry.altitudeBandLabel}
              </span>
            </div>

            <div className="absolute bottom-3 left-3 right-3 text-white space-y-1">
              <span className="text-[11px] font-mono-tech uppercase tracking-wider text-[#B88B4A]">
                {mapping.expeditionRole}
              </span>
              <h4 className="font-serif-display text-xl sm:text-2xl drop-shadow-md">
                {activeHotel.name}
              </h4>
            </div>
          </div>

          {/* Elevation Transect Box */}
          <div className="p-4 rounded-2xl bg-white border border-[#162620]/12 space-y-3 font-mono-tech text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#162620]/8">
              <span className="text-[#C85A32] uppercase tracking-wider font-bold text-[10px]">Transit Transect</span>
              <span className="text-[#4E5A55] text-[11px]">{activeHotel.city}, {activeHotel.state}</span>
            </div>
            <p className="text-[#162620] text-xs leading-relaxed font-medium">
              {mapping.transectCorridor}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-[#4E5A55] pt-1">
              <Mountain className="w-3.5 h-3.5 text-[#B88B4A]" />
              <span>{mapping.altitudeProfile}</span>
            </div>
          </div>

          {/* Mountain Pass Waypoints */}
          <div className="p-4 rounded-2xl bg-white border border-[#162620]/12 space-y-2 font-mono-tech text-xs">
            <span className="text-[#B88B4A] uppercase tracking-wider font-bold text-[10px] block">Connected Pass Waypoints</span>
            <div className="flex flex-wrap gap-2">
              {mapping.passConnections.map((pass, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF8F3] border border-[#162620]/10 text-[#162620] text-[11px] font-medium"
                >
                  {pass}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Connected Himalayan Tour Packages */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-bold">
              CONNECTED EXPEDITION CIRCUITS ({connectedPackages.length})
            </span>
            <span className="text-xs font-mono-tech text-[#4E5A55]">
              Seamless Stay + Itinerary Integration
            </span>
          </div>

          <div className="space-y-4">
            {connectedPackages.map((pkg) => {
              const pkgImgMeta = getImageMeta(pkg.image);
              return (
                <div
                  key={pkg.slug}
                  className="group bg-white rounded-2xl p-5 border border-[#162620]/12 hover:border-[#B88B4A] hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                >
                  <div className="flex gap-4 items-start sm:items-center">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-[#162620]/10">
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        width={pkgImgMeta.imageWidth}
                        height={pkgImgMeta.imageHeight}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#162620] text-[#E9D7B7] font-mono-tech text-[10px] uppercase tracking-wider font-bold">
                          {pkg.duration}
                        </span>
                        <span className="text-[11px] font-mono-tech text-[#C85A32] font-medium">
                          {pkg.destination}
                        </span>
                      </div>
                      <h5 className="font-serif-display text-lg text-[#162620] leading-snug group-hover:text-[#C85A32] transition-colors">
                        {pkg.name}
                      </h5>
                      <p className="text-xs text-[#4E5A55] line-clamp-1 font-light">
                        {pkg.overview}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#162620]/8">
                    <Link
                      to={`/packages/${pkg.slug}`}
                      className="flex-1 sm:flex-none min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FAF8F3] hover:bg-[#162620] hover:text-white border border-[#162620]/14 text-xs font-mono-tech uppercase tracking-wider text-[#162620] transition-all flex items-center justify-center gap-1 text-center"
                    >
                      <span>Itinerary</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        openQuickEnquiry({
                          type: 'package',
                          title: `Expedition & Stay: ${pkg.name} + ${activeHotel.name}`,
                          subtitle: `Sanctuary Journey Nexus: ${activeHotel.name} (${pkg.name})`,
                          packageSlug: pkg.slug
                        });
                        triggerTactileFeedback('press');
                      }}
                      className="flex-1 sm:flex-none min-h-[40px] px-4 py-1.5 rounded-xl bg-[#C85A32] hover:bg-[#b04b25] text-white text-xs font-mono-tech uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer text-center"
                    >
                      Enquire Both
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
