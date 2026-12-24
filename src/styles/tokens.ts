const sharedColors = {
  onCase: '#FFFFFF',
  onCaseMuted: '#DDE2EA',
  caseControl: '#8C929C',
  keyOperator: '#64B5F6',
  keyOperatorRim: '#0B5CAD',
  keyEqual: '#81C784',
  keyEqualRim: '#256B2A',
  keyFunction: '#7FD3CA',
  keyFunctionRim: '#00655C',
  keyMemory: '#FFB74D',
  keyMemoryRim: '#8A4B00',
  keyClear: '#EF9A9A',
  keyClearRim: '#B3261E',
  keyShift: '#CE93D8',
  keyShiftRim: '#7B2D8E',
  onKey: '#141A26',
  focusOnCase: '#8CC8FA',
} as const;

export const themes = {
  light: {
    ...sharedColors,
    bg: '#FFFFFF',
    surface: '#F1F4F8',
    text: '#141A26',
    textMuted: '#4A5262',
    accent: '#0B5CAD',
    result: '#00655C',
    success: '#256B2A',
    error: '#B3261E',
    button: '#102C6C',
    buttonHover: '#1D449C',
    onButton: '#FFFFFF',
    border: '#6B7587',
    case: '#232634',
    caseBorder: '#232634',
    display: '#DCEBF8',
    displayMuted: '#3D4759',
    displayError: '#A1201A',
    keyNumber: '#FFFFFF',
    keyNumberRim: '#6B7587',
    onKeyNumber: '#141A26',
  },
  dark: {
    ...sharedColors,
    bg: '#181A22',
    surface: '#232634',
    text: '#F1F3F6',
    textMuted: '#BFC4CC',
    accent: '#8CC8FA',
    result: '#5CC9BE',
    success: '#81C784',
    error: '#F4A9A4',
    button: '#8CC8FA',
    buttonHover: '#B5DBFC',
    onButton: '#0E1A2B',
    border: '#8C929C',
    case: '#0F1117',
    caseBorder: '#8C929C',
    display: '#22303C',
    displayMuted: '#D3DAE2',
    displayError: '#F4A9A4',
    keyNumber: '#343846',
    keyNumberRim: '#8C929C',
    onKeyNumber: '#F1F3F6',
  },
} as const;

export type ThemeColors = (typeof themes)['light' | 'dark'];

function declarations(colors: ThemeColors): string {
  return Object.entries(colors)
    .map(([name, value]) => `--tok-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${value}`)
    .join(';');
}

export function themeCss(): string {
  const light = `color-scheme:light;${declarations(themes.light)}`;
  const dark = `color-scheme:dark;${declarations(themes.dark)}`;
  return [
    `:root{${light}}`,
    `@media (prefers-color-scheme:dark){:root:not([data-theme='light']){${dark}}}`,
    `:root[data-theme='dark']{${dark}}`,
  ].join('');
}
