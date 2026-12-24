import { expect, test, type Locator, type Page } from '@playwright/test';

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function openMenuIfCollapsed(page: Page, press: (target: Locator) => Promise<void>) {
  const toggle = page.locator('[data-menu-toggle]');
  if (await toggle.isVisible()) await press(toggle);
}

test('calculates, reads the guide, looks for help and changes language', async ({ page, hasTouch }) => {
  const press = (target: Locator) => (hasTouch ? target.tap() : target.click());
  const type = async (keys: string) => {
    for (const key of keys.split(' ')) await press(page.locator(`[data-panel]:visible [data-key="${key}"]`));
  };
  const result = page.locator('[data-panel]:visible [data-result]');

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '2 + 2 × 2 é 6 ou 8?' })).toBeVisible();
  await type('2 add 2 multiply 2 equals');
  await expect(result).toHaveText('8');
  await press(page.getByRole('tab', { name: 'Científica' }));
  await type('2 add 2 multiply 2 equals');
  await expect(result).toHaveText('6');
  await type('clear shift cbrt 2 7 equals');
  await expect(result).toHaveText('3');
  expect(await overflow(page)).toBe(0);

  await openMenuIfCollapsed(page, press);
  await press(page.getByRole('banner').getByRole('link', { name: 'Guia' }));
  await expect(page).toHaveURL('/guide/');
  await press(page.getByRole('navigation', { name: 'Índice' }).getByRole('link', { name: 'Memória' }));
  await expect(page).toHaveURL('/guide/#memory');
  await expect(page.getByRole('heading', { name: 'Memória' })).toBeInViewport();
  expect(await overflow(page)).toBe(0);

  await press(page.getByRole('contentinfo').getByRole('link', { name: 'FAQ' }));
  await expect(page).toHaveURL('/faq/');
  const question = page.locator('main details').first();
  await press(question.locator('summary'));
  await expect(question.locator('p')).toBeVisible();

  await press(page.getByRole('contentinfo').getByRole('link', { name: 'Suporte' }));
  await expect(page.locator('[data-support-button]')).toHaveAttribute('href', /^mailto:leankar\.dev@gmail\.com\?subject=/);

  await openMenuIfCollapsed(page, press);
  await press(page.locator('[data-language-picker] summary'));
  await press(page.getByRole('banner').getByRole('link', { name: 'Italiano' }));
  await expect(page).toHaveURL('/it/support/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Assistenza');
  expect(await overflow(page)).toBe(0);
});

test('locks SHIFT when the key is held', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Científica' }).click();
  const shift = page.locator('[data-key="shift"]');
  await shift.dispatchEvent('pointerdown');
  await page.waitForTimeout(700);
  await shift.dispatchEvent('click');

  await expect(page.getByRole('button', { name: 'SHIFT, fixo' })).toBeVisible();
});

test('offers the video with its transcript, the YouTube link and no autoplay', async ({ page, hasTouch }) => {
  await page.goto('/#video');
  const video = page.locator('#video video');
  const summary = page.locator('#video summary');

  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).not.toHaveAttribute('autoplay');
  await expect(page.locator('[data-youtube-link]')).toHaveAttribute('href', 'https://youtu.be/pPqfjPSj_Aw');
  await expect(page.locator('iframe')).toHaveCount(0);
  await (hasTouch ? summary.tap() : summary.click());
  await expect(page.locator('[data-transcript] li')).toHaveCount(11);
  await expect(page.locator('[data-transcript]')).toBeVisible();
});
