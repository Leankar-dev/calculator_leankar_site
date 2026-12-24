import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const versions = [
  { path: '/', home: 'https://leankar.dev/', policy: 'política-de-privacidade--calculator-leankar', menu: 'Abrir menu' },
  { path: '/en/', home: 'https://leankar.dev/en/', policy: 'privacy-policy--calculator-leankar', menu: 'Open menu' },
  { path: '/es/', home: 'https://leankar.dev/es/', policy: 'política-de-privacidad--calculator-leankar', menu: 'Abrir menú' },
  { path: '/fr/', home: 'https://leankar.dev/en/', policy: 'politique-de-confidentialité--calculator-leankar', menu: 'Ouvrir le menu' },
  { path: '/it/', home: 'https://leankar.dev/en/', policy: 'informativa-sulla-privacy--calculator-leankar', menu: 'Apri il menu' },
];
const pages = ['', 'guide/', 'faq/', 'support/'];
const widths = [320, 360, 768, 1024, 1440];

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { path, home, policy, menu } of versions) {
  test.describe(path, () => {
    test('puts the Leankar.dev logo first, pointing to the main site', async ({ page }) => {
      await page.goto(path);
      const first = page.locator('header a').first();

      await expect(first).toHaveAttribute('href', home);
      await expect(first).not.toHaveAttribute('target', '_blank');
      await expect(first.getByRole('img', { name: 'Leankar.dev' })).toBeVisible();
      expect((await first.boundingBox())!.width).toBeGreaterThanOrEqual(64);
    });

    test('shows the store badge without scrolling at 360×640', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.goto(path);
      const badge = (await page.locator('[data-play-badge]').first().boundingBox())!;

      expect(badge.y + badge.height).toBeLessThanOrEqual(640);
    });

    test('links the policy in the right language', async ({ page }) => {
      await page.goto(path);

      await expect(page.locator('footer [data-privacy-link]')).toHaveAttribute(
        'href',
        `https://leankar-dev.github.io/calculator-leankar-privacy/#${policy}`,
      );
    });

    test('keeps the header in one row without scrolling sideways', async ({ page }) => {
      for (const inner of pages) {
        await page.goto(path + inner);

        for (const width of widths) {
          await page.setViewportSize({ width, height: 700 });
          expect(await overflow(page), `overflow of ${inner} at ${width}px`).toBe(0);
          expect((await page.locator('header').boundingBox())!.height, `header at ${width}px`).toBeLessThanOrEqual(80);
        }
      }
    });

    test('does not scroll sideways with the text at 200%', async ({ page }) => {
      for (const inner of pages) {
        await page.goto(path + inner);
        await page.addStyleTag({ content: 'html { font-size: 200% }' });
        if (inner === '') await page.locator('[data-tab="scientific"]').click();

        for (const width of widths) {
          await page.setViewportSize({ width, height: 700 });
          expect(await overflow(page), `overflow of ${inner} at ${width}px`).toBe(0);
        }
      }
    });

    for (const scheme of ['light', 'dark'] as const) {
      test(`has no accessibility violations in the ${scheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(path);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

        await page.getByRole('button', { name: menu }).click();
        await page.locator('[data-language-picker] summary').click();
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      });

      test(`has no violations in the scientific tab and inner pages in the ${scheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await page.locator('[data-tab="scientific"]').click();
        await page.locator('[data-key="shift"]').click();
        await page.locator('[data-panel="scientific"] [data-key="divide"]').click();
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

        for (const inner of [...pages.slice(1), 'missing/']) {
          await page.goto(path + inner);
          expect((await new AxeBuilder({ page }).analyze()).violations, inner).toEqual([]);
        }
      });
    }
  });
}

test('collapses the navigation on narrow screens and returns focus on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Abrir menu' });
  const guide = page.getByRole('banner').getByRole('link', { name: 'Guia' });

  await expect(guide).toBeHidden();
  await toggle.click();
  await expect(guide).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(guide).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('shows the navigation on wide screens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const banner = page.getByRole('banner');

  await expect(banner.getByRole('link', { name: 'Guia' })).toBeVisible();
  await expect(banner.getByRole('link', { name: 'Suporte' })).toBeHidden();
  await expect(banner.getByRole('button', { name: 'Abrir menu' })).toBeHidden();
});

test('keeps the picker buttons their size when opened in the menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  const summary = page.locator('[data-theme-toggle] summary');
  const closed = (await summary.boundingBox())!.width;
  await summary.click();

  expect((await summary.boundingBox())!.width).toBe(closed);
});

test('keeps the anchor when changing language', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#calculator');
  await page.locator('[data-language-picker] summary').click();
  await page.getByRole('banner').getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL('/en/#calculator');
});
