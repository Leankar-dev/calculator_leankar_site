import { describe, expect, it } from 'vitest';
import { localeMeta, locales } from '@/i18n/config';
import { getDictionary } from '@/i18n/utils';

function flatten(value: object, prefix = ''): [string, string][] {
  return Object.entries(value).flatMap(([key, entry]) =>
    typeof entry === 'string' ? [[prefix + key, entry]] : flatten(entry as object, `${prefix}${key}.`),
  );
}

const variables = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
const reference = flatten(getDictionary('pt-br'));

describe.each(locales)('%s dictionary', (locale) => {
  const entries = flatten(getDictionary(locale));

  it('has the same keys and variables as the reference, with no empty text', () => {
    expect(entries.map(([key]) => key)).toEqual(reference.map(([key]) => key));
    entries.forEach(([, text], index) => {
      expect(text.trim()).not.toBe('');
      expect(variables(text)).toEqual(variables(reference[index]![1]));
    });
  });

  it('starts the language button name with its visible code', () => {
    expect(getDictionary(locale).header.languageButton.startsWith(`${localeMeta[locale].short}, `)).toBe(true);
  });
});

describe('metadata', () => {
  it.each(locales)('%s fits the search result limits', (locale) => {
    Object.values(getDictionary(locale).meta).forEach(({ title, description }) => {
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
    });
  });
});

const texts = (locale: Parameters<typeof getDictionary>[0]) => flatten(getDictionary(locale)).map(([, text]) => text);
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe('typography', () => {
  it.each(locales)('%s uses curly quotes', (locale) => {
    expect(texts(locale).filter((text) => text.includes('"'))).toEqual([]);
  });

  it('keeps French punctuation and guillemets on the same line as their words', () => {
    expect(texts('fr').filter((text) => /(^|[^\u00a0\u202f])[?!:;»]|«(?![\u00a0\u202f])/.test(text))).toEqual([]);
  });

  it('opens every Spanish question and exclamation', () => {
    const unbalanced = texts('es').filter(
      (text) => count(text, '¿') !== count(text, '?') || count(text, '¡') !== count(text, '!'),
    );

    expect(unbalanced).toEqual([]);
  });
});
