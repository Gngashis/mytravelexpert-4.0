import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Compass, MoveUpRight } from 'lucide-react';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';
import './cinematic-region-feature.css';

type RegionChapter = {
  id: string;
  number: string;
  name: string;
  shortName: string;
  region: string;
  altitude: string;
  season: string;
  image: string;
  alt: string;
  coordinates: string;
  description: string;
  detail: string;
  destinationHref: string;
  packageHref: string;
  accent: string;
};

const CHAPTERS: RegionChapter[] = [
  {
    id: 'tea',
    number: '01',
    name: 'The slow light of Darjeeling',
    shortName: 'Tea country',
    region: 'Darjeeling · Kurseong · Mirik',
    altitude: '2,042 M',
    season: 'MAR — MAY · OCT — DEC',
    image: '/images/himalayas/darjeeling_tea_garden_view.jpg',
    alt: 'Tea gardens folding across a Darjeeling hillside beneath the Himalayas',
    coordinates: '27°02′ N  ·  88°16′ E',
    description:
      'First light moves over the tea ridges before the town wakes. Take the long way: through pine shade, old rail loops and verandas that still face the mountain.',
    detail: 'A gentler beginning',
    destinationHref: '/destinations/darjeeling-queen-of-the-himalayas',
    packageHref: '/packages/darjeeling-4n-5d',
    accent: '#DDBB7B'
  },
  {
    id: 'glacier',
    number: '02',
    name: 'Where the road meets the snowline',
    shortName: 'High Sikkim',
    region: 'Gangtok · Lachen · Lachung',
    altitude: '5,430 M',
    season: 'MAR — JUN · OCT — DEC',
    image: '/images/himalayas/lachen.jpg',
    alt: 'A high alpine valley and snow peaks near Lachen in North Sikkim',
    coordinates: '27°43′ N  ·  88°33′ E',
    description:
      'The air thins, the river narrows, and the last pines give way to stone. Travel here is measured in clear mornings, careful permits and unhurried miles.',
    detail: 'An ascent with care',
    destinationHref: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk',
    packageHref: '/packages/gangtok-lachung-lachen',
    accent: '#C3D0C8'
  },
  {
    id: 'kingdom',
    number: '03',
    name: 'A kingdom held in the clouds',
    shortName: 'Bhutan',
    region: 'Paro · Thimphu · Punakha',
    altitude: '2,334 M',
    season: 'MAR — MAY · SEP — NOV',
    image: '/images/himalayas/punakha.jpg',
    alt: 'Punakha Dzong beside the meeting of two Himalayan rivers',
    coordinates: '27°35′ N  ·  89°52′ E',
    description:
      'White walls, dark timber and river light. A considered overland journey through the western valleys, with the practical details arranged before the border.',
    detail: 'A slower crossing',
    destinationHref: '/destinations/thimphu-paro-punakha',
    packageHref: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d',
    accent: '#DBB27E'
  },
  {
    id: 'forest',
    number: '04',
    name: 'The green descent into Dooars',
    shortName: 'Forest edge',
    region: 'Dooars · Jaldapara · Gorumara',
    altitude: '180 — 3,000 M',
    season: 'OCT — APR',
    image: '/images/himalayas/dooars.jpg',
    alt: 'A forested river valley in the Dooars foothills of North Bengal',
    coordinates: '26°42′ N  ·  89°02′ E',
    description:
      'Leave the high ridges for river grasslands and deep sal forest. The foothills reward a different pace: early starts, open skies and quiet observation.',
    detail: 'A softer landing',
    destinationHref: '/destinations/dooars-the-gateway-to-wildlife',
    packageHref: '/packages/dooars-tour-package-3n-4d',
    accent: '#AFC19A'
  }
];

interface CinematicRegionFeatureProps {
  activeIndex?: number;
  onSelectIndex?: (index: number) => void;
}

/**
 * Standalone editorial feature, integrated into the homepage discovery chapter.
 */
export const CinematicRegionFeature: React.FC<CinematicRegionFeatureProps> = ({
  activeIndex: controlledIndex,
  onSelectIndex
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = controlledIndex !== undefined ? controlledIndex % CHAPTERS.length : internalIndex;
  const chapter = CHAPTERS[activeIndex];

  const chooseChapter = (index: number) => {
    if (index === activeIndex) return;
    triggerTactileFeedback('light');
    if (onSelectIndex) onSelectIndex(index);
    else setInternalIndex(index);
  };

  return (
    <section
      id="emotion-discovery"
      className="crf scroll-mt-20"
      aria-labelledby="crf-title"
      style={{ '--crf-accent': chapter.accent } as React.CSSProperties}
    >
      <div className="crf__topline">
        <span className="crf__eyebrow">
          <Compass aria-hidden="true" size={14} />
          01 · A field guide to the Eastern Himalayas
        </span>
        <span className="crf__coordinates">27°42′ N — 88°36′ E</span>
      </div>

      <div className="crf__composition">
        <div className="crf__editorial">
          <p className="crf__overline">
            <span>{chapter.number}</span>
            <span className="crf__overline-rule" />
            <span>{chapter.region}</span>
          </p>

          <p className="crf__kicker">Beyond the familiar route</p>
          <h2 id="crf-title" className="crf__title" key={chapter.id}>
            {chapter.name.split(' ').slice(0, -1).join(' ')}{' '}
            <em>{chapter.name.split(' ').slice(-1)}</em>
          </h2>
          <p className="crf__description" key={`${chapter.id}-description`}>
            {chapter.description}
          </p>

          <div className="crf__actions">
            <Link
              className="crf__primary"
              to={chapter.destinationHref}
              onClick={() => triggerTactileFeedback('confirm')}
            >
              <span>Enter {chapter.shortName}</span>
              <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
            <Link className="crf__secondary" to={chapter.packageHref}>
              View a considered itinerary
              <ArrowDownRight aria-hidden="true" size={15} />
            </Link>
          </div>

          <div className="crf__chapter-meta">
            <span>{chapter.detail}</span>
            <span className="crf__meta-rule" />
            <span>{chapter.season}</span>
          </div>
        </div>

        <figure className="crf__image-stage" key={`${chapter.id}-image`}>
          <img
            className="crf__image"
            src={chapter.image}
            alt={chapter.alt}
            loading="lazy"
            decoding="async"
          />
          <div className="crf__image-wash" aria-hidden="true" />
          <svg
            className="crf__contours"
            viewBox="0 0 720 820"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <path d="M-80 160C65 50 150 264 285 162S500 42 820 168" />
            <path d="M-90 188C65 78 150 292 285 190S500 70 830 196" />
            <path d="M-100 216C65 106 150 320 285 218S500 98 840 224" />
            <path d="M-95 552C65 420 186 675 330 548s265-110 500 14" />
            <path d="M-105 580C55 448 176 703 320 576s265-110 500 14" />
            <path d="M-115 608C45 476 166 731 310 604s265-110 500 14" />
          </svg>
          <div className="crf__image-top">
            <span className="crf__image-index">{chapter.number} / 04</span>
            <span className="crf__altitude">{chapter.altitude}</span>
          </div>
          <figcaption className="crf__caption">
            <span>{chapter.coordinates}</span>
            <span>{chapter.region}</span>
          </figcaption>
          <span className="crf__image-vertical" aria-hidden="true">
            CLOUDLINE &amp; CEDAR — FIELD NOTES
          </span>
        </figure>
      </div>

      <nav className="crf__chapter-rail" aria-label="Choose a Himalayan chapter">
        {CHAPTERS.map((item, index) => (
          <button
            key={item.id}
            className={`crf__chapter ${activeIndex === index ? 'is-active' : ''}`}
            type="button"
            aria-current={activeIndex === index ? 'step' : undefined}
            aria-label={`${item.number}: ${item.shortName}`}
            onClick={() => chooseChapter(index)}
          >
            <span className="crf__chapter-number">{item.number}</span>
            <span className="crf__chapter-label">{item.shortName}</span>
            <span className="crf__chapter-line" aria-hidden="true" />
            {activeIndex === index && <MoveUpRight className="crf__chapter-arrow" size={15} aria-hidden="true" />}
          </button>
        ))}
      </nav>
    </section>
  );
};
