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
  MessageSquare,
  FileCheck2,
  AlertTriangle,
  Clock,
  Camera,
  Quote
} from 'lucide-react';
import { MagazineArticle, TourPackage, DestinationItem } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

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
  // Curate photographic interlude matching the article's corridor
  const interlude = React.useMemo(() => {
    const s = article.slug.toLowerCase();
    if (s.includes('sikkim')) {
      return {
        image: '/images/himalayas/nathula.jpg',
        title: 'Trans-Himalayan Alpine Corridors & High Passes',
        eyebrow: 'EXPEDITION INTERLUDE · NATHULA & TSOMGO AXIS',
        altitude: '4,310 m / 14,140 ft',
        caption: 'The windswept crest of Nathula Pass, where high-altitude snow ridges meet the Tibetan plateau. Clear autumn and winter skies provide unmatched visibility across the Eastern Himalayan divide.',
        fieldNote: 'Field Photography Archive · Military Border Gate Telemetry · Chauffeur Staging 06:30 IST'
      };
    }
    if (s.includes('darjeeling')) {
      return {
        image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
        title: 'The Great Kanchenjunga Sunrise Horizon',
        eyebrow: 'EXPEDITION INTERLUDE · TIGER HILL CREST',
        altitude: '2,590 m / 8,500 ft',
        caption: 'Dawn breaks over the five sacred summits of Mount Kanchenjunga (8,586 m). The temperature dips near freezing before first light warms the heritage tea garden mist in the valley below.',
        fieldNote: 'Field Bureau Observation · Clear Horizon Window October–December'
      };
    }
    if (s.includes('zuluk')) {
      return {
        image: '/images/himalayas/zuluk.jpg',
        title: 'The 32 Switchbacks of the Old Silk Route',
        eyebrow: 'EXPEDITION INTERLUDE · THAMBI BALCONY',
        altitude: '11,200 ft',
        caption: 'Historic caravan switchbacks climbing dramatically towards Lungthung and the alpine valley of Nathang, engineered into the sheer vertical cliff faces of East Sikkim.',
        fieldNote: 'East Sikkim Route Desk · 4WD Transit Protocol Verified'
      };
    }
    return {
      image: '/images/himalayas/dooars.jpg',
      title: 'Riverine Grasslands & Foothill Sanctuaries',
      eyebrow: 'EXPEDITION INTERLUDE · BHUTAN BORDER FOOTHILLS',
      altitude: '300 ft – 1,200 ft',
      caption: 'Dense sal canopies and emerald tea estates framing the Murti riverbed, where Indian one-horned rhinos graze along the tranquil jungle boundary.',
      fieldNote: 'Wildlife & Safari Desk · Morning Elephant Patrol Clearance'
    };
  }, [article.slug]);

  return (
    <div className="space-y-16">
      {/* 4-Item Telemetry Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Elevation */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-xs flex flex-col justify-between hover:border-[#B88B4A]/50 transition-colors">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Mountain className="w-4 h-4 text-[#B88B4A]" /> Elevation &amp; Passes
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.altitude_fact}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block uppercase tracking-wider">
            Altimeter Verified
          </span>
        </div>

        {/* Gateways */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-xs flex flex-col justify-between hover:border-[#B88B4A]/50 transition-colors">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <MapPin className="w-4 h-4 text-[#C85A32]" /> Transit Corridor
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.gateway_fact}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block uppercase tracking-wider">
            Bagdogra / NJP Hub
          </span>
        </div>

        {/* Gastronomy */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-xs flex flex-col justify-between hover:border-[#B88B4A]/50 transition-colors">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Utensils className="w-4 h-4 text-[#B88B4A]" /> Regional Gastronomy
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.food_highlights.join(' · ')}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block uppercase tracking-wider">
            Local Produce &amp; Tea
          </span>
        </div>

        {/* Optimal Window */}
        <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-xs flex flex-col justify-between hover:border-[#B88B4A]/50 transition-colors">
          <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
            <Sun className="w-4 h-4 text-[#C85A32]" /> Seasonal Window
          </span>
          <p className="text-sm font-semibold text-[#162620] mt-2 leading-relaxed">
            {article.best_time}
          </p>
          <span className="font-mono-tech text-[10px] text-[#4E5A55] mt-2 block uppercase tracking-wider">
            Clear Sky Visibility
          </span>
        </div>
      </div>

      {/* Main Editorial Sections with Interlude */}
      <div className="space-y-14">
        {article.sections.map((sec, idx) => (
          <React.Fragment key={idx}>
            <article className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-10 border border-[#162620]/12 space-y-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#162620]/8">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C85A32]" />
                  <span className="font-mono-tech text-xs uppercase tracking-widest text-[#C85A32] font-semibold">
                    Field Dispatch Section 0{idx + 1}
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#4E5A55] uppercase tracking-wider">
                  Bagdogra Operations Archive
                </span>
              </div>

              <h2 className="font-serif-display text-2xl sm:text-4xl text-[#162620] leading-snug">
                {sec.heading}
              </h2>

              <p className="text-base sm:text-lg text-[#162620]/90 leading-[1.8] font-light first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#C85A32]">
                {sec.body}
              </p>

              {/* Editorial Pull Quote with Ambient Watermark */}
              <div className="relative my-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#162620]/5 to-transparent border-l-4 border-[#B88B4A] overflow-hidden">
                <Quote className="absolute right-4 top-4 w-16 h-16 text-[#B88B4A]/10 pointer-events-none" />
                <p className="font-serif-display italic text-xl sm:text-2xl text-[#162620] leading-relaxed relative z-10">
                  &ldquo;{sec.body.split('.')[0]}.&rdquo;
                </p>
                <footer className="not-italic font-mono-tech text-xs text-[#C85A32] uppercase tracking-wider mt-3 font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32]" />
                  <span>{article.author} · Eastern Himalayan Field Dossier</span>
                </footer>
              </div>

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
                        className="p-4 rounded-2xl bg-white border border-[#162620]/10 flex flex-col justify-between space-y-2 hover:border-[#B88B4A] hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif-display text-xl font-semibold text-[#162620]">
                            {f.place}
                          </h3>
                          <CheckCircle2 className="w-4 h-4 text-[#B88B4A] shrink-0 mt-1" />
                        </div>
                        <p className="text-xs sm:text-sm text-[#4E5A55] leading-relaxed font-light">
                          {f.fact}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Cinematic Photographic Interlude (Inserted after Section 01) */}
            {idx === 0 && (
              <section className="relative rounded-[32px] overflow-hidden bg-[#080C0E] border border-[#162620]/14 shadow-2xl group my-8">
                <div className="relative h-[380px] sm:h-[480px] overflow-hidden">
                  <img
                    src={interlude.image}
                    alt={interlude.title}
                    className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  />
                  {/* Subtle Aperture Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/95 via-[#080C0E]/30 to-transparent pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#080C0E]/60 via-transparent to-transparent pointer-events-none" />

                  {/* Top Plaque: Interlude Eyebrow */}
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-[#E9D7B7] font-mono-tech text-xs uppercase tracking-wider font-semibold border border-white/10 shadow-lg flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-[#B88B4A]" />
                      <span>{interlude.eyebrow}</span>
                    </span>
                    <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white font-mono-tech text-xs border border-white/10 shadow-lg hidden sm:inline-block">
                      {interlude.altitude}
                    </span>
                  </div>

                  {/* Bottom Plaque: Monograph Caption */}
                  <div className="absolute bottom-6 left-6 right-6 max-w-2xl space-y-2 pointer-events-none">
                    <span className="font-mono-tech text-xs text-[#B88B4A] uppercase tracking-wider font-bold block">
                      {interlude.altitude} · Corridor Documentation
                    </span>
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8] leading-tight">
                      {interlude.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F4F0E8]/85 font-light leading-relaxed drop-shadow-sm">
                      {interlude.caption}
                    </p>
                    <span className="font-mono-tech text-[10px] text-white/50 block pt-1">
                      {interlude.fieldNote}
                    </span>
                  </div>
                </div>
              </section>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Grounded Operational Field Advisory & Permit Protocols */}
      <section className="rounded-3xl bg-[#162620] text-[#F4F0E8] p-6 sm:p-8 border border-white/10 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-[#B88B4A]" />
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-bold block">
                OPERATIONAL FIELD PROTOCOLS
              </span>
              <h3 className="font-serif-display text-2xl text-[#F4F0E8]">
                Permits, Checkpoints &amp; Mountain Transit
              </h3>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/10 font-mono-tech text-xs text-[#E9D7B7] self-start sm:self-auto border border-white/10">
            Season 2026 Regulations
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono-tech text-xs">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[#B88B4A] block uppercase font-bold tracking-wider">
              Protected Area Permits (PAP)
            </span>
            <p className="text-[#F4F0E8]/80 leading-relaxed font-sans font-light">
              Nathula Pass, Tsomgo Lake, Lachung, and Yumthang require official permits processed 24–48 hours prior via registered tour operators with government photo ID and passport photos.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[#B88B4A] block uppercase font-bold tracking-wider">
              Transit Corridor Logistics
            </span>
            <p className="text-[#F4F0E8]/80 leading-relaxed font-sans font-light">
              High mountain passes are traversed exclusively with commercial 4WD/SUV vehicles (Innova / Scorpio) and seasoned mountain chauffeurs familiar with changing monsoon or snow terrain.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[#B88B4A] block uppercase font-bold tracking-wider">
              Altitude Acclimatization
            </span>
            <p className="text-[#F4F0E8]/80 leading-relaxed font-sans font-light">
              Ascents above 9,000 feet (such as Zuluk, Lachen, or Gurudongmar) mandate staggered staging in Gangtok or Lachung to minimize mountain sickness risk.
            </p>
          </div>
        </div>
      </section>

      {/* Corresponding Tour Circuits (Journey Blueprints) */}
      {relatedPackages.length > 0 && (
        <section id="journey-blueprints" className="p-8 sm:p-10 rounded-3xl bg-[#162620] text-[#F4F0E8] border border-white/10 space-y-6 shadow-xl">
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
                    className="cc-tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8F3] text-[#162620] hover:bg-[#C85A32] hover:text-white font-bold transition-all shadow-sm"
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
          <p className="text-xs sm:text-sm text-[#4E5A55] max-w-xl leading-relaxed font-light">
            Our Bagdogra operations desk provides custom route blueprints, private SUV allocation, and verified partner sanctuary bookings for this exact itinerary.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback('press');
            openQuickEnquiry({
              type: 'package',
              title: `Custom Expedition: ${article.title.split(':')[0]}`,
              subtitle: `Corridor: ${article.altitude_fact}`,
              priceLabel: 'Bespoke Expedition'
            });
          }}
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#162620] hover:bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md shrink-0 flex items-center gap-2 cursor-pointer cc-tactile-press"
        >
          <MessageSquare className="w-4 h-4 text-[#B88B4A]" />
          <span>Consult Operations Desk</span>
        </button>
      </div>
    </div>
  );
};
