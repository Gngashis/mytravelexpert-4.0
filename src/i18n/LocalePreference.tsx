import React, { useState } from 'react';
import { getSavedLocale, localeLabel, resolveLocale, saveLocalePreference, translate } from './index';
import type { Locale } from './types';

const OPTIONS: Locale[] = ['en', 'hi', 'ne'];

/** Drop-in integration point; untranslated locales are visibly marked and fall back to English. */
export const LocalePreference: React.FC = () => {
  const [locale, setLocale] = useState<Locale>(() => getSavedLocale().resolved);

  return (
    <label className="mte-locale-preference">
      <span>{translate('locale.label', locale)}</span>
      <select
        value={locale}
        onChange={(event) => {
          const next = saveLocalePreference(event.target.value);
          setLocale(next.resolved);
        }}
        aria-label={translate('locale.label', locale)}
      >
        {OPTIONS.map((option) => {
          const available = resolveLocale(option).available;
          return (
            <option key={option} value={option} disabled={!available}>
              {localeLabel(option)}{available ? '' : ` — ${translate('locale.unavailable', locale)}`}
            </option>
          );
        })}
      </select>
    </label>
  );
};
