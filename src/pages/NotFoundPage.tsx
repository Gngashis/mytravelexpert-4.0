import React from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/seo/Seo';
import { MteBrandLogo } from '../components/brand/MteBrandLogo';

export const NotFoundPage: React.FC = () => (
  <section className="min-h-[70vh] bg-[#0B1118] text-[#F7F5F0] flex items-center">
    <Seo notFound />
    <div className="max-w-3xl mx-auto px-6 py-32">
      <Link to="/" aria-label="MyTravelExpert Home" className="inline-flex mb-8">
        <MteBrandLogo layout="horizontal" variant="dark-bg" symbolSize={42} />
      </Link>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#C87D4B]">Error 404 · Off the map</p>
      <h1 className="font-serif text-5xl sm:text-7xl leading-[0.95] mt-4">This trail doesn’t exist.</h1>
      <p className="mt-6 text-white/70 max-w-xl">
        The page you’re looking for has moved or never existed. Explore our verified Eastern Himalayan travel routes below.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {[
          ['/', 'Home'],
          ['/destinations', 'Destinations'],
          ['/packages', 'Tour Packages'],
          ['/hotels', 'Partner Hotels'],
          ['/taxi', 'Mountain Fleet'],
          ['/planner', 'Trip Planner'],
          ['/magazine', 'Travel Journal'],
          ['/contact', 'Contact Desk']
        ].map(([to, label]) => (
          <Link
            key={to}
            to={to}
            className="px-5 py-3 rounded-full border border-white/25 hover:bg-[#C87D4B] hover:border-[#C87D4B] hover:text-[#0B1118] transition-colors text-sm"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  </section>
);
