import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { astroLocales, defaultLocale, sitemapLocales } from './src/i18n/config.ts';

if (process.env.GITHUB_ACTIONS && !process.env.SITE_URL) {
  throw new Error('Defina a variável SITE_URL antes de publicar.');
}

export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  trailingSlash: 'always',
  i18n: {
    defaultLocale,
    locales: astroLocales,
    routing: { prefixDefaultLocale: false },
  },
  integrations: [sitemap({ i18n: { defaultLocale, locales: sitemapLocales } })],
  vite: { plugins: [tailwindcss()] },
});
