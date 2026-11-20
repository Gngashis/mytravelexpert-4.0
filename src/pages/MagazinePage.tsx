import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Calendar,
  Mountain,
  MapPin,
  Utensils,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Compass,
  Sparkles,
  ArrowLeft,
  Share2
} from 'lucide-react';
import { MAGAZINE_ARTICLES, PACKAGES, DESTINATIONS, buildWhatsAppUrl } from '../data/businessData';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { NotFoundPage } from './NotFoundPage';

export const MagazineIndexPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', 'Destination Guides', 'Silk Route & Passes', 'Wildlife & Tea'];

  const featuredArticle = MAGAZINE_ARTICLES[0];
  const filteredArticles =
    selectedCategory === 'All'
      ? MAGAZINE_ARTICLES
      : MAGAZINE_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        <Breadcrumbs />

        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#162620]/14 pb-8">
          <div>
            <span className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#C85A32] block mb-2 font-semibold">
              MYTRAVELEXPERT EDITORIAL JOURNAL · HIMALAYAN FIELD DISPATCHES
            </span>
            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[54px] leading-[1.06] text-[#162620]">
              Eastern Himalayan Travel Journal
            </h1>
            <p className="text-base sm:text-lg text-[#4E5A55] mt-2 max-w-2xl font-light leading-relaxed">
              In-depth seasonal reports, pass logistics, cultural heritage, and high-altitude dispatches compiled by our Bagdogra operations desk and local expedition directors.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[42px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                  selectedCategory === cat
                    ? 'bg-[#162620] text-[#F4F0E8] shadow-sm'
                    : 'bg-[#FAF8F3] border border-[#162620]/14 text-[#162620] hover:border-[#162620]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Full-Width Editorial Hero Dispatch */}
        {featuredArticle && (
          <div className="rounded-[32px] bg-[#162620] text-[#F4F0E8] p-6 sm:p-10 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="lg:col-span-7 relative h-[340px] sm:h-[440px] rounded-2xl overflow-hidden border border-white/15">
              <FadingVideo
                src={featuredArticle.video}
                poster={featuredArticle.image}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold">
                  LEAD EXPEDITION DISPATCH
                </span>
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-xs">
                  {featuredArticle.category}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3 font-mono-tech text-xs text-[#B88B4A]">
                <span>{featuredArticle.published}</span>
                <span>·</span>
                <span>{featuredArticle.read_time} ({featuredArticle.words} words)</span>
              </div>

              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8] leading-snug">
                {featuredArticle.title}
              </h2>

              <p className="text-sm sm:text-base text-[#F4F0E8]/85 leading-relaxed font-light">
                {featuredArticle.subtitle}
              </p>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-tech text-[#F4F0E8]/80 space-y-1">
                <span className="text-[#B88B4A] block uppercase tracking-wider font-bold">Field Overview:</span>
                <p>{featuredArticle.altitude_fact}</p>
              </div>

              <div className="pt-2">
                <Link
                  to={`/magazine/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-sm"
                >
                  <span>Read Full Dispatch</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 3-Column Dispatches Grid */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
              Published Himalayan Guides ({filteredArticles.length})
            </h2>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55]">
              Season 2026 Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredArticles.map((art) => {
              const imgMeta = getImageMeta(art.image);
              return (
                <Link
                  key={art.slug}
                  to={`/magazine/${art.slug}`}
                  className="group bg-[#FAF8F3] rounded-3xl p-6 border border-[#162620]/14 hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-4">
                    <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#162620]">
                      <img
                        src={art.image}
                        alt={`${art.title} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/70 via-transparent to-transparent pointer-events-none" />

                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#162620]/80 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-xs font-semibold uppercase tracking-wider">
                        {art.category}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono-tech text-xs text-[#4E5A55]">
                        <span>{art.published}</span>
                        <span>·</span>
                        <span>{art.read_time}</span>
                      </div>
                      <h3 className="font-serif-display text-2xl leading-snug text-[#162620] group-hover:text-[#C85A32] transition-colors">
                        {art.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4E5A55] line-clamp-3 leading-relaxed font-light">
                        {art.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#162620]/10 flex items-center justify-between font-mono-tech text-xs">
                    <span className="text-[#4E5A55] font-medium">{art.author}</span>
                    <span className="text-[#C85A32] inline-flex items-center gap-1 font-semibold group-hover:underline">
                      <span>Read Dispatch</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const MagazineDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = MAGAZINE_ARTICLES.find((a) => a.slug === slug);

  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setReadingProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const relatedDestinations = useMemo(() => {
    if (!article) return [];
    const s = article.slug.toLowerCase();
    let targetSlugs: string[] = [];
    if (s.includes('sikkim')) {
      targetSlugs = ['gangtok', 'pelling', 'lachen'];
    } else if (s.includes('darjeeling')) {
      targetSlugs = ['darjeeling', 'kurseong', 'mirik'];
    } else if (s.includes('zuluk')) {
      targetSlugs = ['zuluk', 'gangtok'];
    } else if (s.includes('dooars')) {
      targetSlugs = ['dooars', 'kalimpong'];
    }
    return DESTINATIONS.filter((d) => targetSlugs.some((target) => d.slug.includes(target)));
  }, [article]);

  const relatedPackages = useMemo(() => {
    if (!article) return [];
    const s = article.slug.toLowerCase();
    if (s.includes('sikkim')) {
      return PACKAGES.filter((p) => p.slug.includes('sikkim') || p.slug.includes('gangtok')).slice(0, 2);
    }
    if (s.includes('darjeeling')) {
      return PACKAGES.filter((p) => p.slug.includes('darjeeling')).slice(0, 2);
    }
    if (s.includes('zuluk')) {
      return PACKAGES.filter((p) => p.slug.includes('zuluk')).slice(0, 2);
    }
    return PACKAGES.filter((p) => p.slug.includes('dooars') || p.slug.includes('kalimpong')).slice(0, 2);
  }, [article]);

  if (!article) {
    return <NotFoundPage />;
  }

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#162620] pb-24">
      {/* Pinned Reading Progress Hairline */}
      <div
        className="fixed top-0 left-0 right-0 h-1 bg-[#C85A32] z-50 transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(readingProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      />

      {/* Article Cinematic Aperture Hero */}
      <section className="relative min-h-[65vh] pt-28 pb-16 px-4 sm:px-8 bg-[#0E1318] text-[#F4F0E8] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <FadingVideo src={article.video} poster={article.image} className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full space-y-4">
          <Breadcrumbs variant="dark" />

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-bold">
              {article.category}
            </span>
            <span className="font-mono-tech text-xs text-[#F4F0E8]/70">
              {article.read_time} ({article.words} words)
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[56px] leading-[1.04] text-[#F4F0E8]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#F4F0E8]/90 leading-relaxed font-light">
            {article.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-3 font-mono-tech text-xs text-[#F4F0E8]/70 border-t border-white/15">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#B88B4A]" />
              Season {article.published}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#B88B4A]" />
              Field Report by {article.author}
            </span>
          </div>
        </div>
      </section>

      {/* Article Body + Field Data */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-14 space-y-12">
        {/* Telemetry Fact Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm">
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
              <Mountain className="w-3.5 h-3.5" /> Elevation &amp; Terrain
            </span>
            <p className="text-sm font-medium text-[#162620] mt-1.5 leading-relaxed">{article.altitude_fact}</p>
          </div>

          <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm">
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
              <MapPin className="w-3.5 h-3.5" /> Primary Corridors
            </span>
            <p className="text-sm font-medium text-[#162620] mt-1.5 leading-relaxed">{article.gateway_fact}</p>
          </div>

          <div className="bg-[#FAF8F3] rounded-2xl p-5 border border-[#162620]/12 shadow-sm">
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] flex items-center gap-1.5 font-bold">
              <Utensils className="w-3.5 h-3.5" /> Regional Gastronomy
            </span>
            <p className="text-sm font-medium text-[#162620] mt-1.5 leading-relaxed">
              {article.food_highlights.join(' · ')}
            </p>
          </div>
        </div>

        {/* Structured Editorial Sections with Comedor Drop-Caps */}
        <div className="space-y-10">
          {article.sections.map((sec, idx) => (
            <div key={idx} className="bg-[#FAF8F3] rounded-3xl p-6 sm:p-10 border border-[#162620]/12 space-y-5 shadow-sm">
              <h2 className="font-serif-display text-2xl sm:text-4xl text-[#162620] leading-snug">
                {sec.heading}
              </h2>

              <p className="text-base sm:text-lg text-[#162620]/90 leading-relaxed font-light first-letter:font-serif-display first-letter:text-6xl first-letter:float-left first-letter:mr-4 first-letter:leading-none first-letter:text-[#C85A32]">
                {sec.body}
              </p>

              {sec.facts && sec.facts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                  {sec.facts.map((f, fi) => (
                    <div key={fi} className="p-4 rounded-xl bg-white border border-[#162620]/10">
                      <h3 className="font-serif-display text-xl font-semibold text-[#162620]">{f.place}</h3>
                      <p className="text-xs sm:text-sm text-[#4E5A55] mt-1.5 leading-relaxed">{f.fact}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Embedded Journey Blueprint Linking Directly to Packages */}
        {relatedPackages.length > 0 && (
          <div className="p-8 rounded-3xl bg-[#162620] text-[#F4F0E8] border border-white/10 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B88B4A] font-bold block mb-1">
                  JOURNEY BLUEPRINT · CORRESPONDING CIRCUITS
                </span>
                <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F0E8]">
                  Experience This Dispatch in Person
                </h3>
              </div>
              <span className="font-mono-tech text-xs text-[#F4F0E8]/70">
                100% Private Chauffeur &amp; Verified Stays
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedPackages.map((pkg) => (
                <div key={pkg.slug} className="p-5 rounded-2xl bg-white/5 border border-white/15 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs text-[#B88B4A] uppercase font-semibold">{pkg.duration}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#C85A32] text-white font-mono-tech text-[10px] font-bold">Bespoke</span>
                    </div>
                    <h4 className="font-serif-display text-xl text-[#F4F0E8] mt-1 leading-snug">{pkg.name}</h4>
                    <p className="text-xs text-[#F4F0E8]/80 line-clamp-2 mt-1">{pkg.overview}</p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono-tech text-xs">
                    <span className="text-[#F4F0E8]/70">Custom Quote</span>
                    <Link
                      to={`/packages/${pkg.slug}`}
                      className="inline-flex items-center gap-1 text-[#B88B4A] hover:text-[#C85A32] font-semibold transition-colors"
                    >
                      <span>View Circuit</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regional Destinations in this Article */}
        {relatedDestinations.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-[#162620]/14">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] block font-bold">
                  GEOGRAPHIC FIELD CONTEXT
                </span>
                <h2 className="font-serif-display text-2xl text-[#162620]">Destinations in This Dispatch</h2>
              </div>
              <Compass className="w-5 h-5 text-[#B88B4A]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedDestinations.map((dest) => {
                const imgMeta = getImageMeta(dest.image);
                return (
                  <Link
                    key={dest.slug}
                    to={`/destinations/${dest.slug}`}
                    className="group bg-[#FAF8F3] rounded-2xl p-4 border border-[#162620]/12 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="relative aspect-16/10 rounded-xl overflow-hidden mb-3 bg-[#162620]">
                      <img
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-xs">
                        {dest.altitude}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif-display text-lg text-[#162620] group-hover:text-[#C85A32] transition-colors leading-snug">
                        {dest.name}
                      </h3>
                      <p className="text-xs text-[#4E5A55] line-clamp-2 mt-1 leading-relaxed">{dest.overview}</p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-[#162620]/10 flex items-center justify-between font-mono-tech text-xs font-semibold text-[#B88B4A]">
                      <span>View Dossier</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Back Link */}
        <div className="pt-6 text-center">
          <Link
            to="/magazine"
            className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#162620] hover:text-[#C85A32] font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Magazine Dispatches</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
