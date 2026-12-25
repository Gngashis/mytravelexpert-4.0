import React, { useMemo, useState } from 'react';
import packages from '../../data/packages.json';
import destinations from '../../data/destinations.json';
import { useReducedMotion } from '../motion/useReducedMotion';
import { CinematicRouteStage } from './CinematicRouteStage';

export type SourcePackage = (typeof packages)[number];
interface SourceDay {
  day: number;
  title: string;
  description: string;
  bullets: string[];
  stops_text: string | null;
  meals: string | null;
  stay: string | null;
  note?: string;
}

export interface RouteDayInsight {
  day: SourceDay;
  place: string;
  movement: string;
  overnight: string;
  image?: string;
  elevation?: {
    label: string;
    source: 'Published itinerary' | 'Destination atlas';
  };
}

const PLACE_IMAGES: Record<string, string> = {
  Bagdogra: '/images/himalayas/suv_fleet.jpg',
  Darjeeling: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
  Gangtok: '/images/himalayas/gangtok.jpg',
  Kalimpong: '/images/himalayas/kalimpong.jpg',
  Kurseong: '/images/himalayas/kurseong.jpg',
  Lachung: '/images/himalayas/lachung.jpg',
  Lachen: '/images/himalayas/lachen.jpg',
  Pelling: '/images/himalayas/pelling.jpg',
  Bhutan: '/images/himalayas/bhutan.jpg',
  Zuluk: '/images/himalayas/zuluk.jpg',
  Dooars: '/images/himalayas/dooars.jpg'
};

const PLACE_NAMES = Object.keys(PLACE_IMAGES);
const DESTINATION_ALTITUDES = new Map(
  destinations
    .filter((destination) => destination.altitude)
    .map((destination) => [destination.city.toLowerCase(), destination.altitude as string])
);

function findPlace(text: string): string {
  const match = PLACE_NAMES.find((place) => text.toLowerCase().includes(place.toLowerCase()));
  return match || 'Route detail';
}

function deriveMovement(day: SourceDay): string {
  const evidence = `${day.title} ${day.description} ${day.bullets?.join(' ') || ''}`.toLowerCase();
  if (/airport|njp|ixb|transfer|drive|proceed|journey|drop|road/.test(evidence)) {
    return 'Road transfer noted';
  }
  if (/safari|sightseeing|excursion|visit|explore/.test(evidence)) {
    return 'Local sightseeing';
  }
  return 'Movement not specified';
}

function deriveOvernight(day: SourceDay): string {
  const text = `${day.title} ${day.description}`;
  const overnightMatch = text.match(/(?:overnight(?: stay)?(?: in| at)?|stay overnight(?: at| in)?|hotel stay in)\s+([A-Z][A-Za-z-]+)/i);
  if (overnightMatch?.[1]) return overnightMatch[1];
  if (day.stay) return 'Stay listed; place not stated';
  return 'No overnight detail stated';
}

function deriveElevation(day: SourceDay, place: string): RouteDayInsight['elevation'] {
  const text = `${day.title} ${day.description} ${day.stops_text || ''}`;
  const matches = [...text.matchAll(/\b(\d{1,3}(?:,\d{3})+|\d{3,5})\s*(ft|feet|m|meters|metres)\b/gi)];
  if (matches.length) {
    const values = [...new Set(matches.map((match) => `${match[1]} ${match[2].toLowerCase()}`))];
    return { label: values.slice(0, 2).join(' · '), source: 'Published itinerary' };
  }
  const atlasAltitude = DESTINATION_ALTITUDES.get(place.toLowerCase());
  return atlasAltitude ? { label: atlasAltitude, source: 'Destination atlas' } : undefined;
}

export function buildInsights(sourcePackage: SourcePackage): RouteDayInsight[] {
  return (sourcePackage.days as SourceDay[]).map((day) => {
    const place = findPlace(`${day.title} ${day.description}`);
    return {
      day,
      place,
      movement: deriveMovement(day),
      overnight: deriveOvernight(day),
      image: PLACE_IMAGES[place],
      elevation: deriveElevation(day, place)
    };
  });
}

function RouteSelector({
  sourcePackages,
  selectedSlug,
  onSelect,
  isReducedMotion
}: {
  sourcePackages: SourcePackage[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
  isReducedMotion: boolean;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" role="list" aria-label="Source-backed routes">
      {sourcePackages.map((sourcePackage) => (
        <div key={sourcePackage.slug} role="listitem">
          <button
            type="button"
            aria-pressed={selectedSlug === sourcePackage.slug}
            onClick={() => onSelect(sourcePackage.slug)}
            className={`min-h-28 w-full rounded-2xl border p-4 text-left transition-[transform,background-color,border-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${isReducedMotion ? 'duration-0' : 'duration-300'} ${
              selectedSlug === sourcePackage.slug
                ? 'border-[#C89B54] bg-[#C89B54] text-[#070A09] shadow-[0_12px_28px_rgba(0,0,0,0.18)]'
                : `border-[#17221F]/15 bg-white/70 text-[#17221F] hover:border-[#805A2C]/60 ${isReducedMotion ? '' : 'hover:-translate-y-0.5'}`
            }`}
          >
            <span className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${selectedSlug === sourcePackage.slug ? 'text-[#3B281A]' : 'text-[#805A2C]'}`}>{sourcePackage.source_id}</span>
            <strong className="mt-3 block font-serif-display text-xl leading-tight">{sourcePackage.destination}</strong>
            <span className={`mt-2 block text-xs ${selectedSlug === sourcePackage.slug ? 'text-[#3B281A]' : 'text-[#17221F]'}`}>{sourcePackage.duration} · {sourcePackage.days.length} source days</span>
          </button>
        </div>
      ))}
    </div>
  );
}

export function RouteIntelligenceModule() {
  const { isReducedMotion } = useReducedMotion();
  const sourcePackages = useMemo(() => packages.filter((sourcePackage) => sourcePackage.days.length >= 3).slice(0, 8), []);
  const [selectedSlug, setSelectedSlug] = useState(sourcePackages[0]?.slug || '');
  const [compareSlug, setCompareSlug] = useState(sourcePackages[1]?.slug || '');
  const [activeDay, setActiveDay] = useState(0);
  const selectedPackage = sourcePackages.find((sourcePackage) => sourcePackage.slug === selectedSlug) || sourcePackages[0];
  const comparePackage = sourcePackages.find((sourcePackage) => sourcePackage.slug === compareSlug);
  const insights = selectedPackage ? buildInsights(selectedPackage) : [];
  const reservedVehicle = selectedPackage?.inclusions.some((item) => /vehicle/i.test(item));

  if (!selectedPackage) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-[#070A09] p-7 text-white" role="status">
        <p className="text-[10px] uppercase tracking-[0.24em] text-[#C89B54]">Route intelligence unavailable</p>
        <p className="mt-3 text-sm leading-6 text-white/80">No source itineraries are currently available for this module.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="route-intelligence-title" className="rounded-[2rem] border border-white/10 bg-[#070A09] p-4 text-white shadow-2xl sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C89B54]">SOURCE-BACKED ROUTE INTELLIGENCE</p>
          <h2 id="route-intelligence-title" className="mt-3 max-w-3xl font-serif-display text-3xl leading-none sm:text-5xl">Read the road before you take it.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80">Explore published day sequences, movement language and overnight notes without turning an itinerary into a fictional live-availability dashboard.</p>
        </div>
        <span className="rounded-full border border-white/20 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-white/80">No prices · no availability</span>
      </div>

      <div className="mt-7 rounded-2xl bg-[#F8F7F4] p-3 sm:p-4">
        <RouteSelector sourcePackages={sourcePackages.slice(0, 4)} selectedSlug={selectedSlug} onSelect={(slug) => { setSelectedSlug(slug); setActiveDay(0); }} isReducedMotion={isReducedMotion} />
      </div>

      <div className="mt-5 grid overflow-hidden rounded-2xl border border-white/10 bg-[#101412] lg:grid-cols-[1.15fr_0.85fr]">
        <div className="p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C89B54]">{selectedPackage.source_id} · {selectedPackage.duration}</p>
              <h3 className="mt-2 font-serif-display text-3xl">{selectedPackage.name}</h3>
            </div>
            <span className="rounded-full border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-white/80">{selectedPackage.difficulty}</span>
          </div>
          <CinematicRouteStage stages={insights} activeIndex={activeDay} onSelect={setActiveDay} />
        </div>

        <aside className="border-t border-white/10 bg-[#0C1110] p-4 sm:p-6 lg:border-l lg:border-t-0">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#C89B54]">Route reading</p>
          <dl className="mt-5 divide-y divide-white/10">
            <div className="flex items-start justify-between gap-4 py-4">
              <dt className="text-sm text-white/75">Published days</dt>
              <dd className="font-serif-display text-2xl">{selectedPackage.days.length}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-4">
              <dt className="text-sm text-white/75">Vehicle language</dt>
              <dd className="max-w-32 text-right text-sm text-white/90">{reservedVehicle ? 'Reserved vehicle listed' : 'Not stated in inclusions'}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-4">
              <dt className="text-sm text-white/75">Source trail</dt>
              <dd className="text-right text-sm text-[#C89B54]">{selectedPackage.source_id}</dd>
            </div>
          </dl>
          <p className="mt-6 border-l border-[#C89B54] pl-4 text-sm leading-6 text-white/80">Published itinerary language is shown as supplied. Weather, road and local-condition decisions remain with the travel desk.</p>
        </aside>
      </div>

      <div className="mt-5 rounded-2xl border border-[#C89B54]/30 bg-[#C89B54]/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C89B54]">Compare another source route</p>
            <p className="mt-2 text-sm text-white/80">Compare sequence and published stay notes, not price or availability.</p>
          </div>
          <label className="sr-only" htmlFor="route-intelligence-compare">Comparison route</label>
          <select
            id="route-intelligence-compare"
            value={comparePackage?.slug || ''}
            onChange={(event) => setCompareSlug(event.target.value)}
            className="min-h-11 max-w-full rounded-full border border-white/25 bg-[#070A09] px-4 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            <option value="">Remove comparison</option>
            {sourcePackages.map((sourcePackage) => <option key={sourcePackage.slug} value={sourcePackage.slug}>{sourcePackage.destination} · {sourcePackage.source_id}</option>)}
          </select>
        </div>
        {comparePackage && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#070A09] p-4"><span className="block text-[10px] uppercase tracking-[0.16em] text-[#C89B54]">Compared route</span><strong className="mt-2 block font-serif-display text-xl">{comparePackage.destination}</strong></div>
            <div className="rounded-xl bg-[#070A09] p-4"><span className="block text-[10px] uppercase tracking-[0.16em] text-[#C89B54]">Source days</span><strong className="mt-2 block font-serif-display text-xl">{comparePackage.days.length}</strong></div>
            <div className="rounded-xl bg-[#070A09] p-4"><span className="block text-[10px] uppercase tracking-[0.16em] text-[#C89B54]">Published duration</span><strong className="mt-2 block font-serif-display text-xl">{comparePackage.duration}</strong></div>
          </div>
        )}
        {!comparePackage && (
          <p className="mt-5 rounded-xl bg-[#070A09] p-4 text-sm leading-6 text-white/80" role="status">
            No comparison route selected. Choose a published route above to restore the comparison.
          </p>
        )}
      </div>
    </section>
  );
}
