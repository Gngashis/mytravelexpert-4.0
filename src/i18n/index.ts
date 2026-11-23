import { en } from './messages/en';
import { hi } from './messages/hi';
import { ne } from './messages/ne';
import { LOCALES, LOCALE_LABEL, LOCALE_TAG } from './types';
import type { Locale, MessageKey } from './types';

const dictionaries: Record<Locale, Partial<Record<MessageKey, string>>> = { en, hi, ne };
const STORAGE_KEY = 'mte-locale-preference-v1';

export interface LocaleResolution {
  requested: Locale;
  resolved: Locale;
  available: boolean;
}

/** Only English content is currently translated and available as a site locale. */
export const AVAILABLE_LOCALES: readonly Locale[] = ['en'];

export function resolveLocale(value: unknown): LocaleResolution {
  const requested = LOCALES.find((locale) => locale === value) ?? 'en';
  const available = AVAILABLE_LOCALES.includes(requested);
  return { requested, resolved: available ? requested : 'en', available };
}

export function translate(key: MessageKey, locale: Locale = 'en'): string {
  const resolved = resolveLocale(locale).resolved;
  return dictionaries[resolved][key] ?? en[key];
}

export function localeTag(locale: Locale): string {
  return LOCALE_TAG[resolveLocale(locale).resolved];
}

export function localeLabel(locale: Locale): string {
  return LOCALE_LABEL[locale];
}

export function getSavedLocale(): LocaleResolution {
  if (typeof window === 'undefined') return resolveLocale('en');
  try {
    return resolveLocale(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return resolveLocale('en');
  }
}

/** Stores an explicit preference; unsupported locales resolve to English until translated. */
export function saveLocalePreference(value: unknown): LocaleResolution {
  const resolution = resolveLocale(value);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, resolution.resolved);
    } catch {
      // Privacy modes may deny storage; the caller can still use the returned resolution.
    }
  }
  return resolution;
}

export function formatLocaleDate(
  date: Date | number | string,
  locale: Locale = 'en',
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }
): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat(localeTag(locale), options).format(parsed);
}

export function formatLocaleNumber(
  value: number,
  locale: Locale = 'en',
  options: Intl.NumberFormatOptions = {}
): string {
  return new Intl.NumberFormat(localeTag(locale), options).format(value);
}

export { LOCALES, LOCALE_LABEL, LOCALE_TAG };
export type { Locale, MessageKey };
