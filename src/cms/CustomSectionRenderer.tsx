import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CustomSection } from './cmsTypes';

export const CustomSectionRenderer: React.FC<{ section: CustomSection }> = ({ section }) => {
  const bg = section.backgroundColor || '#F4F0E8';
  const fg = section.textColor || '#162620';
  const alignClass =
    section.alignment === 'center'
      ? 'text-center items-center'
      : section.alignment === 'right'
        ? 'text-right items-end'
        : 'text-left items-start';

  if (section.template === 'cta-band') {
    return (
      <section
        data-cms-section={section.id}
        className="py-16 sm:py-20 px-5 sm:px-8 border-y border-black/10"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className={`max-w-5xl mx-auto flex flex-col gap-5 ${alignClass}`}>
          {section.eyebrow && (
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] opacity-75">
              {section.eyebrow}
            </span>
          )}
          <h2 className="font-serif-display text-3xl sm:text-5xl font-light leading-[1.08]">
            {section.heading}
          </h2>
          {section.body && (
            <p className="text-base sm:text-lg opacity-80 max-w-2xl leading-relaxed font-light">
              {section.body}
            </p>
          )}
          {section.ctaLabel && section.ctaPath && (
            <Link
              to={section.ctaPath}
              className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-wider hover:opacity-90 transition"
            >
              <span>{section.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>
    );
  }

  if (section.template === 'split-media') {
    return (
      <section
        data-cms-section={section.id}
        className="py-16 sm:py-24 px-5 sm:px-8"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className={`lg:col-span-6 flex flex-col gap-4 ${alignClass}`}>
            {section.eyebrow && (
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-serif-display text-3xl sm:text-5xl font-light leading-[1.08]">
              {section.heading}
            </h2>
            {section.body && (
              <p className="text-base opacity-80 leading-relaxed font-light">{section.body}</p>
            )}
            {section.ctaLabel && section.ctaPath && (
              <Link
                to={section.ctaPath}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-current/25 font-mono-tech text-xs uppercase tracking-wider hover:border-[#B88B4A] transition"
              >
                <span>{section.ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
          <div className="lg:col-span-6">
            {section.image ? (
              <img
                src={section.image}
                alt={section.heading}
                className="w-full h-[340px] sm:h-[420px] object-cover rounded-3xl border border-black/10"
              />
            ) : (
              <div className="w-full h-[340px] rounded-3xl border border-dashed border-current/25 flex items-center justify-center font-mono-tech text-xs opacity-60">
                Select or upload an image in Visual Editor
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (section.template === 'cards-grid') {
    const cards = section.cards?.length
      ? section.cards
      : [
          { badge: '01', title: 'Curated Highlight', subtitle: 'Edit this card in the Visual Editor.' },
          { badge: '02', title: 'Private Logistics', subtitle: 'Edit this card in the Visual Editor.' },
          { badge: '03', title: 'Verified Stays', subtitle: 'Edit this card in the Visual Editor.' }
        ];
    return (
      <section
        data-cms-section={section.id}
        className="py-16 sm:py-24 px-5 sm:px-8"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className="max-w-7xl mx-auto space-y-10">
          <div className={`flex flex-col gap-3 ${alignClass}`}>
            {section.eyebrow && (
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-serif-display text-3xl sm:text-5xl font-light">{section.heading}</h2>
            {section.body && <p className="text-base opacity-80 max-w-2xl font-light">{section.body}</p>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map((c, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-current/15 bg-black/5 space-y-2">
                {c.badge && (
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#B88B4A]">
                    {c.badge}
                  </span>
                )}
                <h3 className="font-serif-display text-2xl">{c.title}</h3>
                <p className="text-sm opacity-80 leading-relaxed">{c.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-cms-section={section.id}
      className="py-16 sm:py-24 px-5 sm:px-8"
      style={{ backgroundColor: bg, color: fg }}
    >
      <div className={`max-w-5xl mx-auto flex flex-col gap-4 ${alignClass}`}>
        {section.eyebrow && (
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
            {section.eyebrow}
          </span>
        )}
        <h2 className="font-serif-display text-4xl sm:text-5xl font-light leading-[1.06]">
          {section.heading}
        </h2>
        {section.body && (
          <p className="text-base sm:text-lg opacity-80 max-w-3xl leading-relaxed font-light">
            {section.body}
          </p>
        )}
        {section.image && (
          <img
            src={section.image}
            alt={section.heading}
            className="mt-4 w-full max-h-[460px] object-cover rounded-3xl border border-black/10"
          />
        )}
        {section.ctaLabel && section.ctaPath && (
          <Link
            to={section.ctaPath}
            className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B88B4A] text-[#0E1318] font-mono-tech text-xs uppercase tracking-wider font-semibold"
          >
            <span>{section.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </section>
  );
};
