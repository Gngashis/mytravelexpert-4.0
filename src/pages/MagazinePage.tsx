import React, { useState, useMemo } from 'react';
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
  Compass
} from 'lucide-react';
import { MAGAZINE_ARTICLES, PACKAGES, DESTINATIONS } from '../data/businessData';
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
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1118] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        <Breadcrumbs />
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0B1118]/15 pb-8">
          <div>
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#C87D4B] block mb-2 font-bold">
              MYTRAVELEXPERT EDITORIAL JOURNAL · EASTERN HIMALAYAN TRAVEL GUIDES
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight">
              Eastern Himalayan Travel Journal &amp; Field Guides
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-mono text-xs sm:text-sm font-medium transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0B1118] text-[#F7F5F0]'
                    : 'bg-white border border-[#0B1118]/10 text-[#0B1118]/70 hover:bg-[#EAE5DC]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Featured Video Dispatch with L-Bracket Viewfinder */}
        <div className="l-bracket-corner rounded-[28px] bg-[#0B1118] text-[#F7F5F0] p-6 sm:p-10 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative h-[320px] sm:h-[420px] rounded-2xl overflow-hidden border border-white/15">
            <FadingVideo
              src={featuredArticle.video}
              poster={featuredArticle.image}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#C87D4B] text-white font-mono text-xs uppercase tracking-wider font-semibold">
                FEATURED FIELD GUIDE
              </span>
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white font-mono text-xs">
                {featuredArticle.category}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3 font-mono text-xs sm:text-sm text-white/75">
              <span>{featuredArticle.published}</span>
              <span>·</span>
              <span>{featuredArticle.read_time}</span>
              <span>·</span>
              <span>{featuredArticle.words} Words</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl leading-tight text-white">{featuredArticle.title}</h2>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed">{featuredArticle.subtitle}</p>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-xs sm:text-sm font-mono">
              <div className="text-[#C87D4B]">ALTITUDE: {featuredArticle.altitude_fact}</div>
              <div className="text-white/80">GATEWAY: {featuredArticle.gateway_fact}</div>
            </div>

            <Link
              to={`/magazine/${featuredArticle.slug}`}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C87D4B] text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-bold hover:opacity-95 transition"
            >
              Read Complete Sikkim Guide
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 3-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredArticles.map((art) => {
            const badgeBg =
              art.category === 'Destination Guides'
                ? '#1E6F5C'
                : art.category === 'Silk Route & Passes'
                  ? '#C87D4B'
                  : '#2c4c34';
            const imgMeta = getImageMeta(art.image);

            return (
              <Link
                key={art.slug}
                to={`/magazine/${art.slug}`}
                className="group bg-white rounded-[24px] p-5 border border-[#0B1118]/10 hover:shadow-2xl transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="relative aspect-16/10 rounded-[20px] overflow-hidden bg-[#0B1118]">
                    <img
                      src={art.image}
                      alt={`${art.title} — ${imgMeta.imageAlt}`}
                      width={imgMeta.imageWidth}
                      height={imgMeta.imageHeight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-[cubic-bezier(0.33,1,0.68,1)]"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-[64px] h-[64px] rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white text-3xl font-light scale-70 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300">
                        +
                      </div>
                    </div>

                    <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-white/80 pointer-events-none" />
                    <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-white/80 pointer-events-none" />
                    <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-white/80 pointer-events-none" />
                    <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-white/80 pointer-events-none" />

                    <span
                      style={{ backgroundColor: badgeBg }}
                      className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-white font-mono text-xs font-semibold uppercase tracking-wider shadow"
                    >
                      {art.category}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#0B1118]/65">
                      <span>{art.published}</span>
                      <span>·</span>
                      <span>{art.read_time}</span>
                    </div>
                    <h3 className="font-serif-display text-xl sm:text-2xl leading-snug text-[#0B1118] group-hover:text-[#C87D4B] transition-colors">
                      {art.title}
                    </h3>
                    <p className="text-sm text-[#0B1118]/80 line-clamp-3 leading-relaxed">{art.subtitle}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#0B1118]/10 flex items-center justify-between font-mono text-xs sm:text-sm">
                  <span className="text-[#0B1118]/70 font-medium">{art.author}</span>
                  <span className="text-[#C87D4B] inline-flex items-center gap-1 font-semibold">
                    Read Dispatch <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const MagazineDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = MAGAZINE_ARTICLES.find((a) => a.slug === slug);

  const currentIndex = MAGAZINE_ARTICLES.findIndex((a) => a.slug === slug);
  const prevArticle = currentIndex > 0 ? MAGAZINE_ARTICLES[currentIndex - 1] : null;
  const nextArticle = currentIndex >= 0 && currentIndex < MAGAZINE_ARTICLES.length - 1 ? MAGAZINE_ARTICLES[currentIndex + 1] : null;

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
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1118] pb-24">
      {/* Article Hero */}
      <section className="relative min-h-[60vh] pt-28 pb-14 px-4 sm:px-8 bg-[#0B1118] text-[#F7F5F0] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <FadingVideo src={article.video} poster={article.image} className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1118] via-[#0B1118]/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full space-y-4">
          <Breadcrumbs variant="dark" />

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] leading-[1.08]">{article.title}</h1>
          <p className="text-base sm:text-lg text-white/90 leading-relaxed">{article.subtitle}</p>

          <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs sm:text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#C87D4B]" />
              Published {article.published}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C87D4B]" />
              {article.read_time} ({article.words} words)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#C87D4B]" />
              By {article.author}
            </span>
          </div>
        </div>
      </section>

      {/* Article Body + Fact Sheet */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-12 space-y-10">
        {/* Telemetry Fact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-[#0B1118]/10">
            <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] flex items-center gap-1.5 font-bold">
              <Mountain className="w-3.5 h-3.5" /> Elevation &amp; Geography
            </span>
            <p className="text-sm sm:text-base font-medium text-[#0B1118] mt-1.5 leading-relaxed">{article.altitude_fact}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#0B1118]/10">
            <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] flex items-center gap-1.5 font-bold">
              <MapPin className="w-3.5 h-3.5" /> Primary Access Gateways
            </span>
            <p className="text-sm sm:text-base font-medium text-[#0B1118] mt-1.5 leading-relaxed">{article.gateway_fact}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#0B1118]/10">
            <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] flex items-center gap-1.5 font-bold">
              <Utensils className="w-3.5 h-3.5" /> Regional Culinary Highlights
            </span>
            <p className="text-sm sm:text-base font-medium text-[#0B1118] mt-1.5 leading-relaxed">
              {article.food_highlights.join(' · ')}
            </p>
          </div>
        </div>

        {/* Structured Sections & Landmark Fact Cards */}
        <div className="space-y-8">
          {article.sections.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-[28px] p-6 sm:p-9 border border-[#0B1118]/10 space-y-5 shadow-sm">
              <h2 className="font-serif-display text-2xl sm:text-4xl text-[#0B1118]">{sec.heading}</h2>
              <p className="text-base sm:text-lg text-[#0B1118]/90 leading-relaxed font-light first-letter:font-serif-display first-letter:text-5xl first-letter:float-left first-letter:mr-3.5 first-letter:leading-none first-letter:text-[#C87D4B]">
                {sec.body}
              </p>

              {sec.facts && sec.facts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {sec.facts.map((f, fi) => (
                    <div key={fi} className="p-4 rounded-2xl bg-[#F7F5F0] border border-[#0B1118]/10">
                      <h3 className="font-serif-display text-xl font-semibold text-[#0B1118]">{f.place}</h3>
                      <p className="text-sm text-[#0B1118]/80 mt-1.5 leading-relaxed">{f.fact}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Featured Mountain Destinations Covered in This Dispatch */}
        {relatedDestinations.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-[#0B1118]/15">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] block font-bold">
                  GEOGRAPHIC FIELD CONTEXT
                </span>
                <h2 className="font-serif text-2xl text-[#0B1118]">Destinations in This Dispatch</h2>
              </div>
              <Compass className="w-5 h-5 text-[#C87D4B]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedDestinations.map((dest) => {
                const imgMeta = getImageMeta(dest.image);
                return (
                  <Link
                    key={dest.slug}
                    to={`/destinations/${dest.slug}`}
                    className="group bg-white rounded-2xl p-4 border border-[#0B1118]/10 hover:shadow-lg transition flex flex-col justify-between"
                  >
                    <div className="relative aspect-16/10 rounded-xl overflow-hidden mb-3 bg-[#0B1118]">
                      <img
                        src={dest.image}
                        alt={`${dest.name} — ${imgMeta.imageAlt}`}
                        width={imgMeta.imageWidth}
                        height={imgMeta.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono text-xs font-semibold">
                        {dest.altitude}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif text-lg text-[#0B1118] group-hover:text-[#C87D4B] transition-colors">
                        {dest.name}
                      </h3>
                      <p className="text-sm text-[#0B1118]/75 line-clamp-2 mt-1 leading-relaxed">{dest.overview}</p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-[#0B1118]/10 flex items-center justify-between font-mono text-xs font-semibold text-[#C87D4B]">
                      <span>Explore Destination Guide</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Related Tour Packages for This Article */}
        {relatedPackages.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-[#0B1118]/15">
            <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] block font-bold">
              PUBLISHED ITINERARIES FOR THIS REGION
            </span>
            <h2 className="font-serif text-2xl text-[#0B1118]">Related Tour Packages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedPackages.map((pkg) => (
                <Link
                  key={pkg.slug}
                  to={`/packages/${pkg.slug}`}
                  className="p-5 rounded-2xl bg-white border border-[#0B1118]/10 hover:border-[#C87D4B] transition flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="font-mono text-xs uppercase text-[#C87D4B] font-semibold">{pkg.duration} · {pkg.destination}</span>
                    <h3 className="font-serif text-xl sm:text-2xl text-[#0B1118] mt-1">{pkg.name}</h3>
                    <p className="text-sm text-[#0B1118]/80 line-clamp-2 mt-1 leading-relaxed">{pkg.overview}</p>
                  </div>
                  <div className="pt-3 border-t border-[#0B1118]/10 flex items-center justify-between font-mono text-xs sm:text-sm">
                    <span className="font-bold text-[#087F5B]">Bespoke Himalayan Journey</span>
                    <span className="text-[#C87D4B] inline-flex items-center gap-1 font-semibold">View Package <ArrowUpRight className="w-3.5 h-3.5" /></span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Previous / Next Dispatch Navigation */}
        {(prevArticle || nextArticle) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#0B1118]/15">
            {prevArticle ? (
              <Link
                to={`/magazine/${prevArticle.slug}`}
                className="group p-5 rounded-2xl bg-white border border-[#0B1118]/10 hover:border-[#C87D4B]/40 transition space-y-1"
              >
                <span className="font-mono text-xs uppercase tracking-wider text-[#0B1118]/60 flex items-center gap-1 font-medium">
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous Dispatch
                </span>
                <h3 className="font-serif text-xl text-[#0B1118] group-hover:text-[#C87D4B] transition-colors line-clamp-1">
                  {prevArticle.title}
                </h3>
                <p className="font-mono text-xs text-[#0B1118]/70">{prevArticle.read_time}</p>
              </Link>
            ) : <div />}

            {nextArticle && (
              <Link
                to={`/magazine/${nextArticle.slug}`}
                className="group p-5 rounded-2xl bg-white border border-[#0B1118]/10 hover:border-[#C87D4B]/40 transition space-y-1 sm:text-right"
              >
                <span className="font-mono text-xs uppercase tracking-wider text-[#0B1118]/60 flex items-center justify-end gap-1 font-medium">
                  Next Dispatch <ChevronRight className="w-3.5 h-3.5" />
                </span>
                <h3 className="font-serif text-xl text-[#0B1118] group-hover:text-[#C87D4B] transition-colors line-clamp-1">
                  {nextArticle.title}
                </h3>
                <p className="font-mono text-xs text-[#0B1118]/70">{nextArticle.read_time}</p>
              </Link>
            )}
          </div>
        )}

        {/* CTA with Links to Packages, Planner & Contact */}
        <div className="rounded-[28px] bg-[#0B1118] text-[#F7F5F0] p-8 border border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="font-mono text-xs uppercase tracking-wider text-[#C87D4B] font-bold">
              PLAN WITH MYTRAVELEXPERT BAGDOGRA DESK
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl">Explore Tour Packages, Trip Planner &amp; Custom Quotes</h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              All 16 circuits include Bagdogra (IXB) / NJP transfers, partner stays, and MAP meals with tailored group quotations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/packages"
              className="min-h-[46px] px-5 py-3 rounded-full bg-[#C87D4B] text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-bold hover:opacity-95 transition inline-flex items-center"
            >
              Browse {PACKAGES.length} Packages →
            </Link>
            <Link
              to="/planner"
              className="min-h-[46px] px-5 py-3 rounded-full bg-white/10 text-white border border-white/20 font-mono text-xs sm:text-sm uppercase tracking-wider hover:bg-white/20 transition inline-flex items-center font-medium"
            >
              Trip Planner
            </Link>
            <Link
              to="/contact"
              className="min-h-[46px] px-5 py-3 rounded-full bg-white/10 text-white border border-white/20 font-mono text-xs sm:text-sm uppercase tracking-wider hover:bg-white/20 transition inline-flex items-center font-medium"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
