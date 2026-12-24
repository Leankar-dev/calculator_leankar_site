import { expect, test, type Page } from '@playwright/test';

const lightBackground = 'rgb(255, 255, 255)';
const darkBackground = 'rgb(24, 26, 34)';

test.use({ viewport: { width: 1280, height: 800 } });

async function choose(page: Page, option: string) {
  await page.locator('[data-theme-toggle] summary').click();
  await page.getByRole('button', { name: option, exact: true }).click();
}

test('follows the system theme by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('remembers a manual choice until the visitor returns to automatic', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  await choose(page, 'Escuro');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await expect(page.locator('[data-theme-toggle] summary')).toHaveAttribute('aria-label', 'Tema: escuro');
  await page.reload();
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#181A22');

  await choose(page, 'Automático');
  await expect(page.locator('body')).toHaveCSS('background-color', lightBackground);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('closes the theme picker with Escape', async ({ page }) => {
  await page.goto('/');
  const summary = page.locator('[data-theme-toggle] summary');

  await summary.click();
  await page.keyboard.press('Escape');

  await expect(page.locator('[data-theme-toggle]')).not.toHaveAttribute('open');
  await expect(summary).toBeFocused();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('keeps the system theme, the navigation and the languages', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const banner = page.getByRole('banner');

    await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
    await expect(banner.getByRole('link', { name: 'Guia' })).toBeVisible();
    await expect(banner.locator('[data-language-picker] summary')).toBeVisible();
    await expect(banner.locator('[data-theme-toggle]')).toBeHidden();
  });
});
