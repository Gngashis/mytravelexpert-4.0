export const LOCALES = ['en', 'hi', 'ne'] as const;
export type Locale = (typeof LOCALES)[number];
export type MessageKey = keyof typeof import('./messages/en').en;

export const LOCALE_TAG: Record<Locale, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ne: 'ne-NP'
};

export const LOCALE_LABEL: Record<Locale, string> = {
  en: 'English',
  hi: 'Hindi',
  ne: 'Nepali'
};
