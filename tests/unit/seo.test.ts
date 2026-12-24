import { describe, expect, it } from 'vitest';
import { site } from '@/config/site';
import { locales } from '@/i18n/config';
import type { Page } from '@/i18n/utils';
import { pageMetadata, serializeJsonLd, structuredData } from '@/lib/seo';

const origin = 'https://example.test';
const pages: Page[] = ['home', 'guide', 'faq', 'support'];
const all = locales.flatMap((locale) => pages.map((page) => pageMetadata(locale, page, origin)));

describe('page metadata', () => {
  it('gives every address its own page, title and description within a language', () => {
    expect(new Set(all.map(({ canonical }) => canonical)).size).toBe(all.length);
    for (const locale of locales) {
      const versions = pages.map((page) => pageMetadata(locale, page, origin));
      expect(new Set(versions.map(({ title }) => title)).size).toBe(pages.length);
      expect(new Set(versions.map(({ description }) => description)).size).toBe(pages.length);
      expect(versions[0]!.title).toContain(site.name);
    }
  });

  it('points to the same page in every language, with the default one as fallback', () => {
    expect(pageMetadata('fr', 'guide', origin).alternates).toEqual([
      { hreflang: 'pt-BR', href: `${origin}/guide/` },
      { hreflang: 'en', href: `${origin}/en/guide/` },
      { hreflang: 'es', href: `${origin}/es/guide/` },
      { hreflang: 'fr', href: `${origin}/fr/guide/` },
      { hreflang: 'it', href: `${origin}/it/guide/` },
      { hreflang: 'x-default', href: `${origin}/guide/` },
    ]);
  });

  it('lists the other Open Graph locales', () => {
    const { ogLocale, ogAlternateLocales } = pageMetadata('en', 'home', origin);

    expect(ogLocale).toBe('en_US');
    expect(ogAlternateLocales).toEqual(['pt_BR', 'es_ES', 'fr_FR', 'it_IT']);
  });
});

describe('structured data', () => {
  const data = locales.flatMap((locale) => pages.map((page) => structuredData(locale, page, origin)));

  it('never claims ratings, reviews or download counts', () => {
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|ratingValue|review|interactionCount|downloadCount/i);
  });

  it('describes the free Android app and the video on the home page', () => {
    expect(structuredData('en', 'home', origin)).toMatchObject({
      '@graph': [
        { '@type': 'MobileApplication', operatingSystem: 'Android', offers: { price: '0' } },
        { '@type': 'VideoObject', uploadDate: '2026-12-24T04:08:39-08:00', duration: 'PT59S', thumbnailUrl: `${origin}/video/calculator-leankar-poster.jpg` },
      ],
    });
  });

  it('exists only for the home page and the questions', () => {
    expect(structuredData('it', 'faq', origin)).toMatchObject({ '@type': 'FAQPage', inLanguage: 'it' });
    expect(structuredData('it', 'guide', origin)).toBeUndefined();
    expect(structuredData('it', 'support', origin)).toBeUndefined();
  });

  it('cannot close the script element that carries it', () => {
    expect(serializeJsonLd({ name: '</script>' })).not.toContain('<');
  });
});
