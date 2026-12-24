import { site } from '@/config/site';
import { defaultLocale, localeMeta, locales, type Locale } from '@/i18n/config';
import { getDictionary, localizedPath, type Page } from '@/i18n/utils';

export const ogImage = { width: 1200, height: 630, path: (locale: Locale) => `/og/${locale}.jpg` } as const;

export interface Screenshot {
  url: string;
  caption: string;
}

const absolute = (path: string, origin: string | URL) => new URL(path, origin).href;

export function pageMetadata(locale: Locale, page: Page, origin: string | URL) {
  const t = getDictionary(locale);
  const url = (target: Locale) => absolute(localizedPath(target, page), origin);

  return {
    ...t.meta[page],
    siteName: site.name,
    canonical: url(locale),
    alternates: [
      ...locales.map((option) => ({ hreflang: localeMeta[option].lang, href: url(option) })),
      { hreflang: 'x-default', href: url(defaultLocale) },
    ],
    ogLocale: localeMeta[locale].ogLocale,
    ogAlternateLocales: locales.filter((option) => option !== locale).map((option) => localeMeta[option].ogLocale),
    image: {
      url: absolute(ogImage.path(locale), origin),
      width: ogImage.width,
      height: ogImage.height,
      alt: `${site.name}: ${t.hero.title}`,
    },
  };
}

export type PageMetadata = ReturnType<typeof pageMetadata>;

const developer = { '@type': 'Organization', name: site.developer, url: site.developerUrl };

function mobileApplication(locale: Locale, origin: string | URL, screenshots: Screenshot[]) {
  return {
    '@type': 'MobileApplication',
    name: site.name,
    description: getDictionary(locale).meta.home.description,
    url: absolute(localizedPath(locale, 'home'), origin),
    image: absolute('/icons/icon-512.png', origin),
    inLanguage: locales.map((option) => localeMeta[option].lang),
    operatingSystem: 'Android',
    softwareRequirements: `Android ${site.minimumAndroid}`,
    applicationCategory: 'UtilitiesApplication',
    installUrl: site.playStoreUrl,
    downloadUrl: site.playStoreUrl,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    screenshot: screenshots.map(({ url, caption }) => ({ '@type': 'ImageObject', contentUrl: url, caption })),
    author: developer,
    publisher: developer,
  };
}

function videoObject(locale: Locale, origin: string | URL) {
  const { video } = getDictionary(locale);

  return {
    '@type': 'VideoObject',
    name: video.name,
    description: video.description,
    thumbnailUrl: absolute(site.video.poster, origin),
    contentUrl: absolute(site.video.source, origin),
    uploadDate: site.video.uploadDate,
    duration: site.video.duration,
    inLanguage: localeMeta[defaultLocale].lang,
    transcript: video.lines.join(' '),
  };
}

function faqPage(locale: Locale) {
  const questions = Object.values(getDictionary(locale).faq.categories).flatMap((category) =>
    Object.values(category.items),
  );

  return {
    '@type': 'FAQPage',
    inLanguage: localeMeta[locale].lang,
    mainEntity: questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export function structuredData(locale: Locale, page: Page, origin: string | URL, screenshots: Screenshot[] = []) {
  const context = 'https://schema.org';

  if (page === 'home') {
    return {
      '@context': context,
      '@graph': [mobileApplication(locale, origin, screenshots), videoObject(locale, origin)],
    };
  }
  if (page === 'faq') return { '@context': context, ...faqPage(locale) };
  return undefined;
}

export const serializeJsonLd = (data: object) => JSON.stringify(data).replaceAll('<', '\\u003c');
