import { mainSitePaths, privacyAnchors, site } from '@/config/site';
import { defaultLocale, locales, type Locale } from './config';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { ptBr, type Dictionary } from './pt-br';

export type Page = 'home' | 'guide' | 'faq' | 'support';

const dictionaries: Record<Locale, Dictionary> = { 'pt-br': ptBr, en, es, fr, it };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function localizedPath(locale: Locale, page: Page, hash = ''): string {
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  const path = page === 'home' ? '/' : `/${page}/`;
  return `${prefix}${path}${hash ? `#${hash}` : ''}`;
}

export function getLocalePaths() {
  return locales.map((locale) => ({
    params: { lang: locale === defaultLocale ? undefined : locale },
    props: { locale },
  }));
}

export function mainSiteUrl(locale: Locale): string {
  return new URL(mainSitePaths[locale], site.developerUrl).href;
}

export function privacyPolicyUrl(locale: Locale): string {
  return `${site.privacyUrl}#${privacyAnchors[locale]}`;
}
