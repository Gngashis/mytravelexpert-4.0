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
  Share2,
  Radio,
  ShieldCheck
} from 'lucide-react';
import { MAGAZINE_ARTICLES, PACKAGES, DESTINATIONS, buildWhatsAppUrl, MagazineArticle } from '../data/businessData';
import { getImageMeta } from '../seo/routeMeta';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { CinematicPageMasthead } from '../components/layout/CinematicPageMasthead';
import { FadingVideo } from '../components/motionsites/FadingVideo';
import { NotFoundPage } from './NotFoundPage';
import { DispatchBroadsideCard } from '../components/magazine/DispatchBroadsideCard';
import { EditorialFieldDesk } from '../components/magazine/EditorialFieldDesk';
import { DispatchArticleBody } from '../components/magazine/DispatchArticleBody';

export const MagazineIndexPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', 'Destination Guides', 'Silk Route & Passes', 'Wildlife & Tea'];

  const featuredArticle = MAGAZINE_ARTICLES[0];
  const filteredArticles =
    selectedCategory === 'All'
      ? MAGAZINE_ARTICLES
      : MAGAZINE_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F4F0E8] cc-parchment-grain text-[#162620] pb-24">
      {/* Masthead */}
      <CinematicPageMasthead
        eyebrow="MyTravelExpert Editorial Journal · Himalayan Field Dispatches"
        title={<>Eastern Himalayan <em className="italic text-[#E9D7B7]">Travel Journal</em></>}
        description="In-depth seasonal reports, pass logistics, cultural heritage, and high-altitude dispatches compiled by our Bagdogra operations desk and local expedition directors."
        image="/images/himalayas/darjeeling_train.jpg"
        imageAlt="Darjeeling Himalayan Railway curving through misty mountain ridges"
        telemetry="SEASON 2026 DISPATCHES · 4 VERIFIED FIELD MONOGRAPHS"
        conciergePrompt="Share the best season and route recommendations for visiting Sikkim, Darjeeling, and Zuluk"
      >
        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cc-tactile-press min-h-[42px] px-5 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer font-semibold ${
                selectedCategory === cat
                  ? 'bg-[#C85A32] text-[#FAF8F3] border border-[#C85A32] shadow-md'
                  : 'bg-[#080C0E]/70 border border-[#F4F0E8]/22 text-[#F4F0E8] hover:border-[#B88B4A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </CinematicPageMasthead>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 space-y-16">
        {/* Featured Full-Width Editorial Hero Dispatch */}
        {featuredArticle && (
          <div className="rounded-[32px] bg-[#162620] text-[#F4F0E8] p-6 sm:p-10 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xl">
            <div className="lg:col-span-7 relative h-[360px] sm:h-[460px] rounded-2xl overflow-hidden border border-white/15">
              <FadingVideo
                src={featuredArticle.video}
                poster={featuredArticle.image}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-[#C85A32] text-white font-mono-tech text-xs uppercase tracking-wider font-bold shadow-md">
                  LEAD EXPEDITION MONOGRAPH
                </span>
                <span className="px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-xs">
                  {featuredArticle.category}
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-mono-tech text-white/90 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl">
                <span>{featuredArticle.read_time}</span>
                <span>{featuredArticle.words} words</span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3 font-mono-tech text-xs text-[#B88B4A]">
                <span>Season {featuredArticle.published}</span>
                <span>·</span>
                <span>Field Report by {featuredArticle.author}</span>
              </div>

              <Link to={`/magazine/${featuredArticle.slug}`}>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4F0E8] hover:text-[#B88B4A] transition-colors leading-snug">
                  {featuredArticle.title}
                </h2>
              </Link>

              <p className="text-sm sm:text-base text-[#F4F0E8]/85 leading-relaxed font-light">
                {featuredArticle.subtitle}
              </p>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-tech text-[#F4F0E8]/80 space-y-1">
                <span className="text-[#B88B4A] block uppercase tracking-wider font-bold">Altitude &amp; Terrain Profile:</span>
                <p>{featuredArticle.altitude_fact}</p>
              </div>

              <div className="pt-2">
                <Link
                  to={`/magazine/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-widest font-bold transition-all shadow-md"
                >
                  <span>Read Full Dispatch</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 3-Column Dispatches Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#162620]/12">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#C85A32] font-semibold block mb-1">
                CURATED FIELD ANTHOLOGY
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#162620]">
                Published Himalayan Guides &amp; Dispatches ({filteredArticles.length})
              </h2>
            </div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#4E5A55] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>Season 2026 Operational Telemetry</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredArticles.map((art) => (
              <DispatchBroadsideCard
                key={art.slug}
                article={art}
                featured={art.featured}
              />
            ))}
          </div>
        </section>

        {/* Editorial Field Desks Section */}
        <EditorialFieldDesk />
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
    <div className="min-h-screen bg-[#F4F0E8] cc-parchment-grain text-[#162620] pb-24">
      {/* Pinned Reading Progress Hairline */}
      <div
        className="fixed top-0 left-0 right-0 h-1.5 bg-[#C85A32] z-50 transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(readingProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      />

      {/* Article Cinematic Aperture Hero */}
      <section data-header-theme="dark" className="relative min-h-[65vh] pt-28 pb-16 px-4 sm:px-8 bg-[#080C0E] text-[#F4F0E8] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <FadingVideo src={article.video} poster={article.image} className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full space-y-5">
          <Breadcrumbs variant="dark" />

          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-[#B88B4A] text-[#162620] font-mono-tech text-xs uppercase tracking-wider font-bold">
              {article.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white font-mono-tech text-xs">
              {article.read_time} ({article.words} words)
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[54px] leading-[1.06] text-[#F4F0E8]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#F4F0E8]/90 leading-relaxed font-light">
            {article.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4 font-mono-tech text-xs text-[#F4F0E8]/70 border-t border-white/15">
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
        <DispatchArticleBody
          article={article}
          relatedPackages={relatedPackages}
          relatedDestinations={relatedDestinations}
        />

        {/* Return to Magazine */}
        <div className="pt-8 text-center border-t border-[#162620]/12">
          <Link
            to="/magazine"
            className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#162620] hover:text-[#C85A32] font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Magazine Dispatches</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
