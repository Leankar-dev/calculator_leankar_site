import type { APIRoute } from 'astro';
import { site } from '@/config/site';
import { defaultLocale, localeMeta } from '@/i18n/config';
import { getDictionary } from '@/i18n/utils';
import { themes } from '@/styles/tokens';

const icons = ['any', 'maskable'].flatMap((purpose) =>
  [192, 512].map((size) => ({
    src: `/icons/icon-${size}${purpose === 'maskable' ? '-maskable' : ''}.png`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  })),
);

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: site.name,
      short_name: site.name,
      description: getDictionary(defaultLocale).meta.home.description,
      lang: localeMeta[defaultLocale].lang,
      start_url: '/',
      display: 'browser',
      background_color: themes.light.bg,
      theme_color: themes.light.bg,
      icons,
    }),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } },
  );
