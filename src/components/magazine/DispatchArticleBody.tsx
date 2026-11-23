import React from 'react';
import { Link } from 'react-router-dom';
import {
  Mountain,
  MapPin,
  Utensils,
  Sun,
  Compass,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Share2,
  MessageSquare
} from 'lucide-react';
import { MagazineArticle, TourPackage, DestinationItem } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

interface DispatchArticleBodyProps {
  article: MagazineArticle;
  relatedPackages: TourPackage[];
  relatedDestinations: DestinationItem[];
}

export const DispatchArticleBody: React.FC<DispatchArticleBodyProps> = ({
  article,
  relatedPackages,
  relatedDestinations
}) => {
  return (
    <div className="space-y-12">
      {/* 4-Item Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Elevation */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm flex flex-col justify-between">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Mountain className="w-4 h-4" /> Elevation &amp; Passes
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.altitude_fact}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block">
            Altimeter Verified
          </span>
        </div>

        {/* Gateways */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm flex flex-col justify-between">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <MapPin className="w-4 h-4" /> Transit Corridor
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.gateway_fact}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block">
            Bagdogra / NJP Hub
          </span>
        </div>

        {/* Gastronomy */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm flex flex-col justify-between">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Utensils className="w-4 h-4" /> Regional Gastronomy
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.food_highlights.join(' · ')}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block">
            Local Produce &amp; Tea
          </span>
        </div>

        {/* Optimal Window */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm flex flex-col justify-between">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Sun className="w-4 h-4" /> Seasonal Window
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.best_time}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block">
            Clear Sky Visibility
          </span>
        </div>
      </div>

      {/* Main Editorial Sections */}
      <div className="space-y-10">
        {article.sections.map((sec, idx) => (
          <article
            key={idx}
            className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-10 border border-[#162620]/12 space-y-6 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C85A32]" />
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32] font-semibold">
                Field Dispatch Section 0{idx + 1}
              </span>
            </div>

            <h2 className="font-serif-display text-2xl sm:text-4xl text-[#162620] leading-snug">
              {sec.heading}
            </h2>

            <p className="text-base sm:text-lg text-[#162620]/90 leading-relaxed font-light first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#C85A32]">
              {sec.body}
            </p>

            {/* Landmark & Field Facts Cards */}
            {sec.facts && sec.facts.length > 0 && (
              <div className="pt-4 space-y-3">
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-bold block">
                  GEOGRAPHIC &amp; LOGISTICAL FIELD NOTES
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sec.facts.map((f, fi) => (
                    <div
                      key={fi}
                      className="p-4 rounded-2xl bg-white border border-[#162620]/10 flex flex-col justify-between space-y-2 hover:border-[#B88B4A] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-display text-xl font-semibold text-[#162620]">
                          {f.place}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                      </div>
                      <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed">
                        {f.fact}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Corresponding Tour Circuits (Journey Blueprints) */}
      {relatedPackages.length > 0 && (
        <section className="p-8 sm:p-10 rounded-3xl bg-[#162620] text-[#F4F0E8] border border-white/10 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-bold block mb-1">
                JOURNEY BLUEPRINTS · VERIFIED CIRCUITS
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                Experience This Dispatch in Person
              </h3>
            </div>
            <span className="font-mono-tech text-xs text-[#F4F0E8]/70">
              100% Private Chauffeur &amp; Verified Partner Stays
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {relatedPackages.map((pkg) => (
              <div
                key={pkg.slug}
                className="p-6 rounded-2xl bg-white/5 border border-white/15 space-y-4 flex flex-col justify-between hover:bg-white/10 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-tech text-xs text-[#B88B4A] uppercase font-bold tracking-wider">
                      {pkg.duration}
                    </span>
                    <span className="px-3 py-0.5 rounded-full bg-[#C85A32] text-white font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                      Bespoke Itinerary
                    </span>
                  </div>
                  <h4 className="font-serif-display text-2xl text-[#F4F0E8] leading-snug">
                    {pkg.name}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#F4F0E8]/80 line-clamp-3 mt-2 font-light leading-relaxed">
                    {pkg.overview}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono-tech text-xs">
                  <span className="text-[#F4F0E8]/70">Custom Quote Available</span>
                  <Link
                    to={`/packages/${pkg.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8F3] text-[#162620] hover:bg-[#C85A32] hover:text-white font-bold transition-all shadow-sm"
                  >
                    <span>Inspect Circuit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Destinations in This Dispatch */}
      {relatedDestinations.length > 0 && (
        <section className="space-y-6 pt-4 border-t border-[#162620]/14">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] block font-bold mb-1">
                GEOGRAPHIC FIELD CONTEXT
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                Destinations in This Dispatch
              </h2>
            </div>
            <Compass className="w-6 h-6 text-[#B88B4A]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedDestinations.map((dest) => {
              const imgMeta = getImageMeta(dest.image);
              return (
                <Link
                  key={dest.slug}
                  to={`/destinations/${dest.slug}`}
                  className="group bg-[#FAF8F3] rounded-3xl p-5 border border-[#162620]/12 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative aspect-16/10 rounded-2xl overflow-hidden mb-3 bg-[#162620]">
                    <img
                      src={dest.image}
                      alt={`${dest.name} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-xs">
                      {dest.altitude}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif-display text-xl text-[#162620] group-hover:text-[#C85A32] transition-colors leading-snug">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-[#4E5A55] line-clamp-2 mt-1.5 leading-relaxed font-light">
                      {dest.overview}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#162620]/10 flex items-center justify-between font-mono-tech text-xs font-semibold text-[#B88B4A]">
                    <span>View Dossier</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Concierge Route Consultation Callout */}
      <div className="p-8 rounded-3xl bg-[#FAF8F3] border border-[#162620]/14 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 text-center sm:text-left">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block">
            PERSONALIZE THIS DISPATCH
          </span>
          <h3 className="font-serif-display text-2xl text-[#162620]">
            Planning a Journey Along This Corridor?
          </h3>
          <p className="text-xs sm:text-sm text-[#4E5A55] max-w-xl leading-relaxed">
            Our Bagdogra operations desk provides custom route blueprints, private SUV allocation, and verified partner sanctuary bookings for this exact itinerary.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openQuickEnquiry({
              type: 'package',
              title: `Custom Expedition: ${article.title.split(':')[0]}`,
              subtitle: `Corridor: ${article.altitude_fact}`,
              priceLabel: 'Bespoke Expedition'
            })
          }
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md shrink-0 flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
          <span>Consult Operations Desk</span>
        </button>
      </div>
    </div>
  );
};
