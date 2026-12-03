import React from 'react';
import { useParams } from 'react-router-dom';
import { useCms } from '../cms/CmsContext';
import { CustomSectionRenderer } from '../cms/CustomSectionRenderer';
import { NotFoundPage } from './NotFoundPage';

export const CustomCmsPage: React.FC = () => {
  const { '*': splat } = useParams();
  const { config } = useCms();
  const normalized = `/${(splat || '').replace(/^\/+|\/+$/g, '')}`;
  const page = config.customPages.find(
    (p) => `/${p.slug.replace(/^\/+|\/+$/g, '')}` === normalized
  );

  if (!page) {
    return <NotFoundPage />;
  }

  return (
    <div className="pt-20 min-h-screen bg-[#F4F0E8] text-[#162620]">
      {page.sections.length === 0 ? (
        <section className="py-24 px-6 max-w-4xl mx-auto text-center space-y-4">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#B88B4A]">
            Custom Page
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-light">{page.title}</h1>
          {page.description && <p className="text-base opacity-80">{page.description}</p>}
        </section>
      ) : (
        page.sections.map((section) => <CustomSectionRenderer key={section.id} section={section} />)
      )}
    </div>
  );
};
