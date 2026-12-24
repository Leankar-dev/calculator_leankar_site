import { expect, test, type Page } from '@playwright/test';

const panel = (page: Page) => page.locator('[data-panel]:visible');
const result = (page: Page) => panel(page).locator('[data-result]');
const expression = (page: Page) => panel(page).locator('[data-expression]');
const key = (page: Page, name: string) => panel(page).locator(`[data-key="${name}"]`);
const announcement = (page: Page) => page.locator('[data-announcement]');

async function press(page: Page, keys: string) {
  for (const name of keys.split(' ')) await key(page, name).click();
}

async function openScientific(page: Page) {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Científica' }).click();
}

test('answers 8 in the basic calculator and 6 in the scientific one', async ({ page }) => {
  await page.goto('/');
  await expect(result(page)).toHaveText('0');
  await press(page, '2 add 2 multiply');
  await expect(result(page)).toHaveText('4');
  await press(page, '2 equals');
  await expect(result(page)).toHaveText('8');

  await page.getByRole('tab', { name: 'Científica' }).click();
  await press(page, '2 add 2 multiply 2');
  await expect(expression(page)).toHaveText('2 + 2 × 2');
  await expect(result(page)).toHaveText('6');

  await page.getByRole('tab', { name: 'Básica' }).click();
  await expect(result(page)).toHaveText('8');
});

test('types the question by itself only when asked, then invites to the other tab', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Testar 2 + 2 × 2' }).click();
  await expect(expression(page)).toHaveText('2 +');
  await expect(result(page)).toHaveText('8', { timeout: 10_000 });

  await page.getByRole('button', { name: 'Agora teste na Científica' }).click();
  await expect(result(page)).toHaveText('6', { timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Agora teste na Básica' })).toBeVisible();
});

test('stops the demonstration as soon as a key is pressed', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Testar 2 + 2 × 2' }).click();
  await expect(expression(page)).toHaveText('2 +');
  await press(page, 'clear 7');
  await page.waitForTimeout(1500);

  await expect(result(page)).toHaveText('7');
});

test('shows the answer at once with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Testar 2 + 2 × 2' }).click();

  await expect(result(page)).toHaveText('8', { timeout: 400 });
});

test('works with the physical keyboard after a click on the calculator', async ({ page }) => {
  await page.goto('/');
  await press(page, '1');
  await page.keyboard.type('250+349.9');
  await page.keyboard.press('Enter');
  await expect(result(page)).toHaveText('1.599,9');
  await page.keyboard.press('Escape');
  await expect(result(page)).toHaveText('0');

  await page.getByRole('tab', { name: 'Científica' }).click();
  await panel(page).locator('[data-display]').focus();
  await page.keyboard.type('s30)');
  await page.keyboard.press('Enter');
  await expect(result(page)).toHaveText('0,5');
});

test('leaves the keyboard to the page when the calculator has no focus', async ({ page }) => {
  await page.goto('/');
  await page.locator('#content').focus();
  await page.keyboard.type('789');

  await expect(result(page)).toHaveText('0');
});

test('moves with Tab through the whole calculator and out of it', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to buttons when the user enables it');
  await page.goto('/');
  await page.getByRole('tab', { name: 'Básica' }).focus();
  const isInside = () => page.evaluate(() => document.activeElement!.closest('[data-calculator]') !== null);
  let steps = 0;
  while ((await isInside()) && steps < 40) {
    await page.keyboard.press('Tab');
    steps += 1;
  }

  expect(steps).toBeGreaterThan(20);
  expect(await isInside()).toBe(false);
});

test('presses the focused key with Enter and changes tab with the arrows', async ({ page }) => {
  await page.goto('/');
  await key(page, '7').focus();
  await page.keyboard.press('Enter');
  await expect(result(page)).toHaveText('7');

  await page.getByRole('tab', { name: 'Básica' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Científica' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Científica' })).toHaveAttribute('aria-selected', 'true');
});

test('uses SHIFT once or keeps it locked, always in words', async ({ page }) => {
  await openScientific(page);
  await key(page, 'shift').click();
  await expect(page.getByRole('button', { name: 'SHIFT, 1 vez' })).toBeVisible();
  await expect(key(page, 'reciprocal')).toBeHidden();
  await page.getByRole('button', { name: 'sin⁻¹, Arco seno' }).click();
  await expect(expression(page)).toHaveText('asin(');
  await expect(page.getByRole('button', { name: 'sin, Seno' })).toBeVisible();

  await key(page, 'shift').click({ delay: 700 });
  await expect(page.getByRole('button', { name: 'SHIFT, fixo' })).toBeVisible();
  await press(page, 'clear cbrt 2 7');
  await expect(result(page)).toHaveText('3');
  await expect(page.getByRole('button', { name: 'SHIFT, fixo' })).toBeVisible();
  await key(page, 'shift').click();
  await expect(page.getByRole('button', { name: 'SHIFT', exact: true })).toBeVisible();
});

test('locks SHIFT from the keyboard too', async ({ page }) => {
  await openScientific(page);
  await key(page, 'shift').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'SHIFT, 1 vez' })).toBeVisible();
  await page.keyboard.press('Enter', { delay: 700 });

  await expect(page.getByRole('button', { name: 'SHIFT, fixo' })).toBeVisible();
});

test('enables MR and MC only with something in memory', async ({ page }) => {
  await openScientific(page);
  await expect(key(page, 'memoryRecall')).toBeDisabled();
  await press(page, '5 memoryAdd clear memoryRecall');
  await expect(result(page)).toHaveText('5');
  await press(page, 'memoryClear');
  await expect(key(page, 'memoryRecall')).toBeDisabled();
});

test('switches between degrees and radians', async ({ page }) => {
  await openScientific(page);
  await press(page, 'sin 3 0');
  await expect(result(page)).toHaveText('0,5');
  await press(page, 'angleMode');
  await expect(page.getByRole('button', { name: 'RAD, Alternar modo de ângulo' })).toBeVisible();
  await expect(result(page)).toHaveText('-0,98803162');
});

test('announces results and errors, not every key', async ({ page }) => {
  await page.goto('/');
  await press(page, '5 divide');
  await expect(announcement(page)).toBeEmpty();
  await press(page, '2 equals');
  await expect(announcement(page)).toHaveText('Resultado: 2,5');
  await press(page, 'divide 0 equals');
  await expect(announcement(page)).toHaveText('Erro: Div/0');
  await expect(result(page)).toHaveText('Erro: Div/0');
});

test('keeps long numbers and expressions inside the display', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openScientific(page);
  const sizeBefore = await panel(page).locator('[data-display]').boundingBox();
  await press(page, Array.from({ length: 5 }, () => 'sin 1 2 3 4 5 closeParen add').join(' ') + ' 1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect((await panel(page).locator('[data-display]').boundingBox())!.height).toBeCloseTo(sizeBefore!.height, 1);

  await page.getByRole('tab', { name: 'Básica' }).click();
  await press(page, '1 2 3 4 5 6 7 8 9 0 1 2 3 4 5');
  const fits = await result(page).evaluate((element) => element.scrollWidth <= element.clientWidth + 1);
  expect(fits).toBe(true);
});

for (const path of ['/', '/en/', '/es/', '/fr/', '/it/']) {
  test(`has comfortable targets at 320px and fits the error messages in ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(path);
    await page.locator('[data-tab="scientific"]').click();
    const sizes = await panel(page)
      .locator('button')
      .evaluateAll((all) => all.map((item) => item.getBoundingClientRect()).map(({ width, height }) => Math.min(width, height)));
    expect(sizes).toHaveLength(39);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);

    const display = panel(page).locator('[data-display]');
    for (const keys of ['1 7 1 factorial equals', '2 decimal 5 factorial equals']) {
      await press(page, keys);
      await expect(result(page)).toHaveAttribute('data-error', '');
      expect(await display.evaluate((item) => item.scrollHeight - item.clientHeight)).toBeLessThanOrEqual(1);
    }
  });
}

test('sends nothing, stores nothing and starts over on reload', async ({ page, context }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await press(page, '1 2 add 3 equals');
  await page.getByRole('tab', { name: 'Científica' }).click();
  await press(page, '5 memoryAdd factorial equals');

  expect(requests.filter((url) => !/\/_astro\/.+\.(webp|woff2)$/.test(url))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  await page.reload();
  await expect(result(page)).toHaveText('0');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('explains the answers and shows a real screen instead of dead keys', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('[data-calculator]')).toBeHidden();
    await expect(page.getByText('precisa de JavaScript')).toBeVisible();
    await expect(page.locator('#calculator img:visible')).toHaveCount(1);
  });
});
