/**
 * Verbatim reviews captured read-only from the verified Google Business Profile
 * for "mytravelexpert" (Bagdogra, West Bengal) on 2026-12-26 (sorted by Newest).
 *
 * Policy note: Google's Review Snippet guidelines treat reviews hosted directly on
 * a LocalBusiness/TravelAgency's own domain as "self-serving" and ineligible for
 * star rich results in Search. These entries are displayed transparently for
 * user trust and attributed to Google with direct links to the Maps listing.
 * Relative dates are preserved verbatim as displayed by Google; no ISO dates
 * are fabricated.
 */

export interface VerifiedGoogleReview {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  relativeDate: string;
  text: string;
}

export const GBP_RATING_VALUE = '4.8';
export const GBP_REVIEW_COUNT = '53';
export const GBP_MAPS_URL =
  'https://www.google.com/maps/place/mytravelexpert/@26.6956984,88.3168797,17z/data=!3m1!4b1!4m6!3m5!1s0x39e3cb216508f787:0x18a25fb3c6099644!8m2!3d26.6956984!4d88.3168797!16s%2Fg%2F11j0qhdxn_';
export const GBP_REVIEW_URL = 'https://g.page/r/CUSWCcazX6IYEBE/review';

export const VERIFIED_GOOGLE_REVIEWS: VerifiedGoogleReview[] = [
  {
    author: 'Reena Biswakarma',
    rating: 5,
    relativeDate: '26 weeks ago',
    text: 'We had a nice experience in Darjeeling and Sikkim with mytravelexpert. We prepare to choice a travel agency like mytravelexpert...'
  },
  {
    author: 'Puja Khan',
    rating: 5,
    relativeDate: '27 weeks ago',
    text: 'Great tour guide and host...i enjoyed alot...i want to visit again in future with mytravelexpert...'
  },
  {
    author: 'Paul Raj',
    rating: 5,
    relativeDate: '28 weeks ago',
    text: 'Good experience 👍'
  },
  {
    author: 'Murugan Karuppaiah',
    rating: 5,
    relativeDate: '28 weeks ago',
    text: 'Good experience and good response'
  },
  {
    author: 'Abimol Abimol',
    rating: 5,
    relativeDate: '28 weeks ago',
    text: 'Good experience....best travel agency....very cooperative'
  },
  {
    author: 'Ranjit Sarkar',
    rating: 5,
    relativeDate: '29 weeks ago',
    text: 'I recently booked my holiday package through this travel agency, and I am extremely happy with their service. From start to finish, their team kept my needs and budget in mind. The arrangements for the hotel, transportation, and guide were excellent. I faced no issues at all during the trip, and the journey was truly enjoyable! A 5-star rating from me; I would certainly like to travel with them again in the future.'
  }
];
