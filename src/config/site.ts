import type { Locale } from '@/i18n/config';

export const site = {
  name: 'Calculator Leankar',
  developer: 'Leankar.dev',
  minimumAndroid: '7.0',
  developerUrl: 'https://leankar.dev',
  supportEmail: 'leankar.dev@gmail.com',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=leankar.dev.calculator_05122025',
  privacyUrl: 'https://leankar-dev.github.io/calculator-leankar-privacy/',
} as const;

export const mainSitePaths: Record<Locale, string> = {
  'pt-br': '/',
  en: '/en/',
  es: '/es/',
  fr: '/en/',
  it: '/en/',
};

export const privacyAnchors: Record<Locale, string> = {
  'pt-br': 'política-de-privacidade--calculator-leankar',
  en: 'privacy-policy--calculator-leankar',
  es: 'política-de-privacidad--calculator-leankar',
  fr: 'politique-de-confidentialité--calculator-leankar',
  it: 'informativa-sulla-privacy--calculator-leankar',
};
