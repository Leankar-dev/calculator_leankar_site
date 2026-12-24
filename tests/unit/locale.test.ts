import { describe, expect, it } from 'vitest';
import { astroLocales, defaultLocale, locales, sitemapLocales } from '@/i18n/config';
import { getLocalePaths, localizedPath, mainSiteUrl, privacyPolicyUrl } from '@/i18n/utils';

describe('locales', () => {
  it('publishes the five app languages with Brazilian Portuguese at the root', () => {
    expect(locales).toEqual(['pt-br', 'en', 'es', 'fr', 'it']);
    expect(defaultLocale).toBe('pt-br');
    expect(astroLocales[0]).toEqual({ path: 'pt-br', codes: ['pt-BR'] });
    expect(sitemapLocales).toEqual({ 'pt-br': 'pt-BR', en: 'en', es: 'es', fr: 'fr', it: 'it' });
  });

  it('prefixes every version except the default one', () => {
    expect(getLocalePaths().map(({ params }) => params.lang)).toEqual([undefined, 'en', 'es', 'fr', 'it']);
    expect(localizedPath('pt-br', 'home')).toBe('/');
    expect(localizedPath('pt-br', 'guide', 'memory')).toBe('/guide/#memory');
    expect(localizedPath('fr', 'home', 'calculator')).toBe('/fr/#calculator');
    expect(localizedPath('it', 'support')).toBe('/it/support/');
  });
});

describe('external destinations', () => {
  it.each([
    ['pt-br', 'https://leankar.dev/'],
    ['en', 'https://leankar.dev/en/'],
    ['es', 'https://leankar.dev/es/'],
    ['fr', 'https://leankar.dev/en/'],
    ['it', 'https://leankar.dev/en/'],
  ] as const)('sends the Leankar.dev logo of %s to %s', (locale, url) => {
    expect(mainSiteUrl(locale)).toBe(url);
  });

  it.each([
    ['pt-br', 'política-de-privacidade--calculator-leankar'],
    ['en', 'privacy-policy--calculator-leankar'],
    ['es', 'política-de-privacidad--calculator-leankar'],
    ['fr', 'politique-de-confidentialité--calculator-leankar'],
    ['it', 'informativa-sulla-privacy--calculator-leankar'],
  ] as const)('opens the privacy policy of %s at #%s', (locale, anchor) => {
    expect(privacyPolicyUrl(locale)).toBe(
      `https://leankar-dev.github.io/calculator-leankar-privacy/#${anchor}`,
    );
  });
});
