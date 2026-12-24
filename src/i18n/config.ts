export const locales = ['pt-br', 'en', 'es', 'fr', 'it'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'pt-br';

interface LocaleMeta {
  lang: string;
  ogLocale: string;
  short: string;
  label: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  'pt-br': { lang: 'pt-BR', ogLocale: 'pt_BR', short: 'PT', label: 'Português (Brasil)' },
  en: { lang: 'en', ogLocale: 'en_US', short: 'EN', label: 'English' },
  es: { lang: 'es', ogLocale: 'es_ES', short: 'ES', label: 'Español' },
  fr: { lang: 'fr', ogLocale: 'fr_FR', short: 'FR', label: 'Français' },
  it: { lang: 'it', ogLocale: 'it_IT', short: 'IT', label: 'Italiano' },
};

export const astroLocales = locales.map((locale) => ({
  path: locale,
  codes: [localeMeta[locale].lang] as [string],
}));

export const sitemapLocales = Object.fromEntries(
  locales.map((locale) => [locale, localeMeta[locale].lang]),
);
