import { describe, expect, it } from 'vitest';
import { solveExample } from '@/calculator/example';
import { accessibleKeyName, basicRows, scientificRows } from '@/calculator/keypad';
import { guideErrors, guideSections, type GuideSection } from '@/config/guide';
import { locales } from '@/i18n/config';
import { getDictionary } from '@/i18n/utils';

const published = Object.values<GuideSection>(guideSections)
  .flatMap(({ examples = [], rows = [] }) => [...examples, ...rows.flatMap(({ example }) => example ?? [])])
  .map(({ keys, label }) => {
    const { expression, result } = solveExample(keys);
    return `${label ?? expression} = ${result}`;
  });

describe('guide examples', () => {
  it('match the results confirmed in the app', () => {
    expect(published).toEqual([
      '2 + 2 × 2 = 6',
      '-2² = -4',
      '2 ^ 3 ^ 2 = 512',
      '6 ÷ 2 × (1 + 2) = 9',
      '5² = 25',
      '2³ = 8',
      '2 ^ 10 = 1.024',
      '√(144) + 5² = 37',
      '³√(27) = 3',
      '4⁻¹ = 0,25',
      'abs(-5) = 5',
      'sin(π ÷ 2) = 1',
      'sin(30) = 0,5',
      'cos(90) = 0',
      'tan(45) = 1',
      'asin(0,5) = 30',
      'acos(0,5) = 60',
      'atan(1) = 45',
      'log(1000) = 3',
      'ln(e) = 1',
      '10 ^ 3 = 1.000',
      'e ^ 2 = 7,3890561',
      '5! = 120',
      '5 P 2 = 20',
      '200 + 10 % = 220',
      '200 × 10 % = 20',
      '5 × 5 = 25',
    ]);
  });

  it.each(guideErrors)('$keys really fails with $code', ({ code, keys }) => {
    expect(solveExample(keys).error).toBe(code);
  });

  it.each(locales)('%s explains every key and every section', (locale) => {
    const { guide } = getDictionary(locale);
    const rows = Object.values<GuideSection>(guideSections).flatMap((section) => section.rows ?? []);

    expect(Object.keys(guide.sections)).toEqual(Object.keys(guideSections));
    expect(rows.map(({ key }) => key).sort()).toEqual(Object.keys(guide.uses).sort());
  });
});

describe('keypad', () => {
  const slots = [...basicRows, ...scientificRows].flat();

  it.each(locales)('%s names every key that is not a digit', (locale) => {
    const names = Object.keys(getDictionary(locale).keys);
    const keys = slots.flatMap(({ key, shifted }) => [key, ...(shifted && shifted !== 'empty' ? [shifted.key] : [])]);

    expect(keys.filter((key) => !/^\d$/.test(key) && !names.includes(key))).toEqual([]);
  });

  it('starts the spoken name with the letters shown on the key', () => {
    expect(accessibleKeyName('sin', 'Seno')).toBe('sin, Seno');
    expect(accessibleKeyName('³√', 'Raiz cúbica')).toBe('³√, Raiz cúbica');
    expect(accessibleKeyName('+', 'Adicionar')).toBe('Adicionar');
  });
});
