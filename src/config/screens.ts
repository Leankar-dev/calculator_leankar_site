import type { ImageMetadata } from 'astro';
import adsDark from '@/assets/screens/dark/ads.webp';
import basicDark from '@/assets/screens/dark/basic.webp';
import bmiDark from '@/assets/screens/dark/bmi.webp';
import historyDark from '@/assets/screens/dark/history.webp';
import scientificDark from '@/assets/screens/dark/scientific.webp';
import settingsDark from '@/assets/screens/dark/settings.webp';
import shiftDark from '@/assets/screens/dark/shift.webp';
import adsLight from '@/assets/screens/light/ads.webp';
import basicLight from '@/assets/screens/light/basic.webp';
import bmiLight from '@/assets/screens/light/bmi.webp';
import historyLight from '@/assets/screens/light/history.webp';
import scientificLight from '@/assets/screens/light/scientific.webp';
import settingsLight from '@/assets/screens/light/settings.webp';
import shiftLight from '@/assets/screens/light/shift.webp';

interface ThemedImage {
  light: ImageMetadata;
  dark: ImageMetadata;
}

export const screens = {
  basic: { light: basicLight, dark: basicDark },
  scientific: { light: scientificLight, dark: scientificDark },
  bmi: { light: bmiLight, dark: bmiDark },
  history: { light: historyLight, dark: historyDark },
  settings: { light: settingsLight, dark: settingsDark },
  ads: { light: adsLight, dark: adsDark },
  shift: { light: shiftLight, dark: shiftDark },
} satisfies Record<string, ThemedImage>;

export type ScreenId = keyof typeof screens;
