import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mountain, MapPin, BookOpen, Compass, ShieldCheck } from 'lucide-react';
import { MagazineArticle } from '../../data/businessData';
import { getImageMeta } from '../../seo/routeMeta';
import { triggerTactileFeedback } from '../motion/TactileFeedback';

interface DispatchBroadsideCardProps {
  article: MagazineArticle;
  featured?: boolean;
  index?: number;
}

export const DispatchBroadsideCard: React.FC<DispatchBroadsideCardProps> = ({
  article,
  featured = false,
  index
}) => {
  const imgMeta = getImageMeta(article.image);
  const numeralPlate = index !== undefined ? String(index + 1).padStart(2, '0') : null;

  return (
    <article className="group bg-[#FAF8F3] rounded-[28px] p-6 border border-[#162620]/14 hover:border-[#B88B4A]/60 hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 flex flex-col justify-between space-y-6">
      <div className="space-y-4">
        {/* Photo Viewport */}
        <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#162620] shadow-inner">
          <img
            src={article.image}
            alt={`${article.title} — ${imgMeta.imageAlt}`}
            width={imgMeta.imageWidth}
            height={imgMeta.imageHeight}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/75 via-transparent to-transparent pointer-events-none" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#162620]/85 backdrop-blur-md text-[#F4F0E8] font-mono-tech text-xs font-semibold uppercase tracking-wider border border-white/10">
              {article.category}
            </span>
          </div>

          {numeralPlate && (
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#E9D7B7] font-mono-tech text-[11px] font-bold tracking-widest border border-[#B88B4A]/30">
                NO. {numeralPlate}
              </span>
            </div>
          )}

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono-tech text-white/90">
            <span className="flex items-center gap-1.5 bg-black/55 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
              <Clock className="w-3 h-3 text-[#B88B4A]" />
              <span>{article.read_time}</span>
            </span>
            <span className="bg-black/55 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
              {article.words} words
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#4E5A55]">
            <span className="text-[#162620] font-medium">{article.published}</span>
            <span>·</span>
            <span className="text-[#C85A32] font-semibold">{article.author}</span>
          </div>

          <Link
            to={`/magazine/${article.slug}`}
            onClick={() => triggerTactileFeedback('switch')}
          >
            <h3 className="font-serif-display text-2xl leading-snug text-[#162620] group-hover:text-[#C85A32] transition-colors">
              {article.title}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-[#4E5A55] line-clamp-3 leading-relaxed font-light">
            {article.subtitle}
          </p>
        </div>

        {/* Telemetry Micro-Pill */}
        <div className="p-3.5 rounded-xl bg-white border border-[#162620]/8 space-y-2 font-mono-tech text-xs shadow-xs">
          <div className="flex items-center gap-2 text-[#162620]">
            <Mountain className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
            <span className="truncate font-medium">{article.altitude_fact}</span>
          </div>
          <div className="flex items-center gap-2 text-[#4E5A55]">
            <MapPin className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
            <span className="truncate">{article.gateway_fact.split('(')[0]}</span>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <div className="pt-4 border-t border-[#162620]/10 flex items-center justify-between font-mono-tech text-xs">
        <span className="text-[#4E5A55] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" />
          <span>Himalayan Field Dossier</span>
        </span>
        <Link
          to={`/magazine/${article.slug}`}
          onClick={() => triggerTactileFeedback('switch')}
          className="cc-tactile-press min-h-[44px] text-[#C85A32] inline-flex items-center gap-1 font-bold group-hover:translate-x-0.5 transition-transform"
        >
          <span>Read Dispatch</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
};
