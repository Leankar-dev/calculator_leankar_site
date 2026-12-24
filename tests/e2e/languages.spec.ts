import { expect, test } from '@playwright/test';

const languages = [
  { prefix: '', lang: 'pt-BR', label: 'Português (Brasil)' },
  { prefix: '/en', lang: 'en', label: 'English' },
  { prefix: '/es', lang: 'es', label: 'Español' },
  { prefix: '/fr', lang: 'fr', label: 'Français' },
  { prefix: '/it', lang: 'it', label: 'Italiano' },
];
const paths = ['/', '/guide/', '/faq/', '/support/'];

for (const { prefix, lang } of languages) {
  test(`links of the ${lang} pages stay in ${lang}`, async ({ page }) => {
    for (const path of paths) {
      await page.goto(prefix + path);
      const targets = await page
        .locator('a[href^="/"]:not([data-language-link], video a)')
        .evaluateAll((all) => all.map((link) => new URL((link as HTMLAnchorElement).href).pathname));

      expect(targets.length).toBeGreaterThan(0);
      for (const target of targets) expect(paths.map((other) => prefix + other)).toContain(target);
    }
  });
}

test('switches between languages on the same page and section', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/guide/#errors');

  for (const { prefix, label } of [...languages.slice(1), languages[0]!]) {
    await page.locator('[data-language-picker] summary').click();
    await page.getByRole('banner').getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(`${prefix}/guide/#errors`);
  }
});

test('does not redirect according to the browser language', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'fr-FR' });
  const page = await context.newPage();
  await page.goto('/');

  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await context.close();
});
