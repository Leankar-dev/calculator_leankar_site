import { themes } from '@/styles/tokens';

export const themeStorageKey = 'cl-theme';

export const themeChoices = ['auto', 'light', 'dark'] as const;

export type ThemeChoice = (typeof themeChoices)[number];

export const themeInitScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var c=localStorage.getItem('${themeStorageKey}');if(c==='light'||c==='dark'){d.setAttribute('data-theme',c);var b={light:'${themes.light.bg}',dark:'${themes.dark.bg}'}[c];document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',b)})}}catch(e){}})();`;

export function readThemeChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(themeStorageKey);
    return stored === 'light' || stored === 'dark' ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

export function applyThemeChoice(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', choice);

  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const scheme = choice === 'auto' ? meta.dataset.scheme : choice;
    meta.content = themes[scheme === 'dark' ? 'dark' : 'light'].bg;
  });

  try {
    if (choice === 'auto') localStorage.removeItem(themeStorageKey);
    else localStorage.setItem(themeStorageKey, choice);
  } catch {
    return;
  }
}
