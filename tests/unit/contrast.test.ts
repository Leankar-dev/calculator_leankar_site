import { describe, expect, it } from 'vitest';
import { themeCss, themes, type ThemeColors } from '@/styles/tokens';

type Token = keyof ThemeColors;

const readable: [Token, Token][] = [
  ...(['text', 'textMuted', 'accent', 'result', 'success', 'error'] as const).flatMap((token): [Token, Token][] => [
    [token, 'bg'],
    [token, 'surface'],
  ]),
  ['onButton', 'button'],
  ['onButton', 'buttonHover'],
  ['onCase', 'case'],
  ['onCaseMuted', 'case'],
  ['text', 'display'],
  ['displayMuted', 'display'],
  ['displayError', 'display'],
  ['onKeyNumber', 'keyNumber'],
  ['onKey', 'keyOperator'],
  ['onKey', 'keyEqual'],
  ['onKey', 'keyFunction'],
  ['onKey', 'keyMemory'],
  ['onKey', 'keyClear'],
  ['onKey', 'keyShift'],
];

const visible: [Token, Token][] = [
  ['button', 'bg'],
  ['border', 'bg'],
  ['border', 'surface'],
  ['caseBorder', 'bg'],
  ['caseControl', 'case'],
  ['focusOnCase', 'case'],
  ['keyOperator', 'case'],
  ['keyEqual', 'case'],
  ['keyFunction', 'case'],
  ['keyMemory', 'case'],
  ['keyClear', 'case'],
  ['keyShift', 'case'],
];

const caps = ['Number', 'Operator', 'Equal', 'Function', 'Memory', 'Clear', 'Shift'] as const;

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

describe.each(Object.entries(themes))('%s theme', (_, theme) => {
  it.each(readable)('keeps %s readable on %s', (text, background) => {
    expect(contrast(theme[text], theme[background])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(visible)('keeps %s visible on %s', (control, background) => {
    expect(contrast(theme[control], theme[background])).toBeGreaterThanOrEqual(3);
  });

  it.each(caps)('separates the %s key from the page by its rim or its face', (name) => {
    for (const background of [theme.bg, theme.surface]) {
      const edges = [theme[`key${name}Rim`], theme[`key${name}`]].map((color) => contrast(color, background));
      expect(Math.max(...edges)).toBeGreaterThanOrEqual(3);
    }
  });

  it('separates the number key from the calculator by its rim or its face', () => {
    const edges = [theme.keyNumber, theme.keyNumberRim].map((color) => contrast(color, theme.case));
    expect(Math.max(...edges)).toBeGreaterThanOrEqual(3);
  });
});

describe('theme variables', () => {
  it('follows the system unless a theme was chosen', () => {
    const css = themeCss();

    expect(css).toContain(':root{color-scheme:light;');
    expect(css).toContain("@media (prefers-color-scheme:dark){:root:not([data-theme='light']){color-scheme:dark;");
    expect(css).toContain(":root[data-theme='dark']{color-scheme:dark;");
    expect(css).toContain(`--tok-on-button:${themes.light.onButton}`);
    expect(css).toContain(`--tok-on-button:${themes.dark.onButton}`);
  });
});
