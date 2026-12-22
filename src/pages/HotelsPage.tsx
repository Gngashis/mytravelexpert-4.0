import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { HOTELS, buildWhatsAppUrl, slugify } from '../data/businessData';
import { submitEnquiry } from '../services/enquiryService';
import { getImageMeta } from '../seo/routeMeta';
import { openQuickEnquiry } from '../components/booking/QuickEnquiryModal';
import { NotFoundPage } from './NotFoundPage';
import { SanctuaryDetailMonograph } from '../components/hotels/SanctuaryDetailMonograph';

export const handleDeskSanctuaryEnquiry = (payload: Parameters<typeof submitEnquiry>[0]) => submitEnquiry(payload);

export const HotelsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const normalizedSlug = slug ? slugify(decodeURIComponent(slug)) : undefined;

  const matchingHotelIndex = normalizedSlug
    ? HOTELS.findIndex(
        (h) =>
          h.slug === normalizedSlug ||
          h.canonical_slug === normalizedSlug ||
          slugify(h.canonical_slug) === normalizedSlug ||
          slugify(h.raw_slug) === normalizedSlug ||
          (normalizedSlug === 'divine-peeling-veg-viewpoint' &&
            (h.canonical_slug === 'divine-the-celeste' || h.slug === 'divine-pelling-veg-viewpoint'))
      )
    : -1;

  if (normalizedSlug && matchingHotelIndex === -1) {
    return <NotFoundPage />;
  }

  if (normalizedSlug && matchingHotelIndex >= 0) {
    return <SanctuaryDetailMonograph hotel={HOTELS[matchingHotelIndex]} />;
  }

  return <HotelsIndexView />;
};

const HotelsIndexView: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const cities = [
    { label: `All (${HOTELS.length})`, value: 'All' },
    { label: 'Gangtok', value: 'Gangtok' },
    { label: 'Darjeeling', value: 'Darjeeling' },
    { label: 'Pelling', value: 'Pelling' },
    { label: 'Namchi', value: 'Namchi' }
  ];

  const filteredHotels = HOTELS.filter(
    (h) => selectedCity === 'All' || h.city.toLowerCase() === selectedCity.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#162620] pb-20">
      {/* Clean Banner */}
      <section data-header-theme="dark" className="bg-[#162620] text-[#FAF8F3] pt-32 pb-14 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D7B7]">
              MyTravelExpert · Partner Hotels
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-light text-white leading-tight">
              Verified Partner Stays Across Sikkim &amp; Darjeeling
            </h1>
            <p className="text-sm sm:text-base text-[#FAF8F3]/80 leading-relaxed">
              Handpicked partner properties in Gangtok, Darjeeling, Pelling, and Namchi with room categories and availability reconfirmed directly by our Bagdogra desk.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter partner stays by town">
            {cities.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-pressed={selectedCity === c.value}
                onClick={() => setSelectedCity(c.value)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  selectedCity === c.value
                    ? 'bg-[#C85A32] text-white'
                    : 'bg-white/10 text-[#FAF8F3] hover:bg-white/20'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
        <div className="p-4 rounded-2xl bg-white border border-[#162620]/12 flex items-start sm:items-center gap-3 text-sm text-[#4E5A55]">
          <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="text-[#162620]">Direct Desk Coordination:</strong> Heating schedules, room categories, and meal plans are verified individually before arrival.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => {
            const imgMeta = getImageMeta(hotel.exterior_image);
            return (
              <article
                key={hotel.slug}
                className="rounded-2xl bg-white border border-[#162620]/12 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#B88B4A]/60 transition-all"
              >
                <div>
                  <Link to={`/hotels/${hotel.slug}`} className="block relative h-56 bg-[#0E1318] overflow-hidden">
                    <img
                      src={hotel.exterior_image}
                      alt={`${hotel.name} — ${hotel.image_caption}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/85 via-transparent to-black/20" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white text-[#162620] text-xs font-semibold">
                      {hotel.city}, {hotel.state}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <span className="text-xs text-[#E9D7B7] block">{hotel.category}</span>
                      <h2 className="font-serif-display text-2xl leading-snug">{hotel.name}</h2>
                    </div>
                  </Link>

                  <div className="p-5 space-y-3">
                    {hotel.address && (
                      <p className="text-xs text-[#4E5A55] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
                        <span className="truncate">{hotel.address}</span>
                      </p>
                    )}
                    <p className="text-sm text-[#4E5A55] line-clamp-3 leading-relaxed">
                      {hotel.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.amenities.slice(0, 4).map((am) => (
                        <span key={am} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F0E8] text-xs text-[#162620]">
                          <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#162620]/10 flex items-center justify-between gap-2">
                  <Link
                    to={`/hotels/${hotel.slug}`}
                    className="text-sm font-semibold text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-1"
                  >
                    <span>View Property</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(`Hello MyTravelExpert! Please share room availability for ${hotel.name} (${hotel.city}).`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp about ${hotel.name}`}
                      className="p-2 rounded-full bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        openQuickEnquiry({
                          type: 'hotel',
                          title: hotel.name,
                          subtitle: `${hotel.city}, ${hotel.state}`,
                          defaultDestination: hotel.city
                        })
                      }
                      className="px-4 py-2 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white text-xs font-semibold cursor-pointer"
                    >
                      Check Dates
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
