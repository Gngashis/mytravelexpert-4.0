import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mountain, MapPin, BookOpen, Compass } from 'lucide-react';
import { MagazineArticle } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';

interface DispatchBroadsideCardProps {
  article: MagazineArticle;
  featured?: boolean;
}

export const DispatchBroadsideCard: React.FC<DispatchBroadsideCardProps> = ({
  article,
  featured = false
}) => {
  const imgMeta = getImageMeta(article.image);

  return (
    <article className="group bg-[#FAF8F3] rounded-3xl p-6 border border-[#162620]/14 hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Photo Viewport */}
        <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#162620]">
          <img
            src={article.image}
            alt={`${article.title} — ${imgMeta.imageAlt}`}
            width={imgMeta.imageWidth}
            height={imgMeta.imageHeight}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/70 via-transparent to-transparent pointer-events-none" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#162620]/85 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-xs font-semibold uppercase tracking-wider">
              {article.category}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono-tech text-white/90">
            <span className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full">
              <Clock className="w-3 h-3 text-[#B88B4A]" />
              <span>{article.read_time}</span>
            </span>
            <span className="bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full">
              {article.words} words
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#4E5A55]">
            <span>{article.published}</span>
            <span>·</span>
            <span className="text-[#C85A32] font-semibold">{article.author}</span>
          </div>

          <Link to={`/magazine/${article.slug}`}>
            <h3 className="font-serif-display text-2xl leading-snug text-[#162620] group-hover:text-[#C85A32] transition-colors">
              {article.title}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-[#4E5A55] line-clamp-3 leading-relaxed font-light">
            {article.subtitle}
          </p>
        </div>

        {/* Telemetry Micro-Pill */}
        <div className="p-3 rounded-xl bg-white border border-[#162620]/8 space-y-1.5 font-mono-tech text-xs">
          <div className="flex items-center gap-1.5 text-[#162620]">
            <Mountain className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
            <span className="truncate">{article.altitude_fact}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#4E5A55]">
            <MapPin className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
            <span className="truncate">{article.gateway_fact.split('(')[0]}</span>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <div className="pt-4 border-t border-[#162620]/10 flex items-center justify-between font-mono-tech text-xs">
        <span className="text-[#4E5A55]">Himalayan Field Dossier</span>
        <Link
          to={`/magazine/${article.slug}`}
          className="text-[#C85A32] inline-flex items-center gap-1 font-bold group-hover:underline"
        >
          <span>Read Dispatch</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
};
