import { expect, test } from '@playwright/test';

const pages = ['/', '/guide/', '/faq/', '/support/'];

const versions = [
  { prefix: '', lang: 'pt-BR', titles: ['2 + 2 × 2 é 6 ou 8?', 'Guia da científica', 'Perguntas frequentes', 'Suporte'] },
  { prefix: '/en', lang: 'en', titles: ['2 + 2 × 2: is it 6 or 8?', 'Scientific calculator guide', 'Frequently asked questions', 'Support'] },
  { prefix: '/es', lang: 'es', titles: ['2 + 2 × 2, ¿es 6 u 8?', 'Guía de la científica', 'Preguntas frecuentes', 'Soporte'] },
  { prefix: '/fr', lang: 'fr', titles: ['2 + 2 × 2, ça fait 6 ou 8\u00a0?', 'Guide de la calculatrice scientifique', 'Questions fréquentes', 'Assistance'] },
  { prefix: '/it', lang: 'it', titles: ['2 + 2 × 2 fa 6 o 8?', 'Guida alla scientifica', 'Domande frequenti', 'Assistenza'] },
];

for (const { prefix, lang, titles } of versions) {
  test(`every page is published in ${lang}`, async ({ page }) => {
    for (const [index, path] of pages.entries()) {
      const response = await page.goto(prefix + path);

      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1, name: titles[index]!, exact: true })).toBeVisible();
    }
  });
}

test('the default language has no prefixed copy', async ({ request }) => {
  const response = await request.get('/pt-br/');

  expect(response.status()).toBe(404);
});

test('the sitemap lists every page of every version with its alternates', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();

  for (const { prefix, lang } of versions) {
    pages.forEach((path) => expect(sitemap).toContain(`<loc>http://localhost:4321${prefix}${path}</loc>`));
    expect(sitemap).toContain(`hreflang="${lang}"`);
  }
  expect(sitemap).not.toContain('pt-br/');
});
