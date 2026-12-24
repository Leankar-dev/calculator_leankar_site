import { expect, test } from '@playwright/test';

const prefixes = ['', '/en', '/es', '/fr', '/it'];

test('offers a 1200×630 sharing image in every language', async ({ page }) => {
  const images = new Set<string>();

  for (const prefix of prefixes) {
    await page.goto(`${prefix}/`);
    const url = (await page.locator('meta[property="og:image"]').getAttribute('content'))!;
    images.add(url);
    const size = await page.evaluate(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, url);

    expect(size).toEqual([1200, 630]);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  }
  expect(images.size).toBe(prefixes.length);
});

test('publishes only structured data that points to files that exist', async ({ page, request }) => {
  await page.goto('/en/');
  const json = (await page.locator('script[type="application/ld+json"]').textContent())!;
  const local = [...json.matchAll(/"(http:\/\/localhost:4321\/[^"]+\.\w+)"/g)].map((match) => match[1]!);

  expect(local.length).toBe(10);
  for (const url of local) expect((await request.head(url)).status(), url).toBe(200);
});

test('matches the structured questions with the visible ones', async ({ page }) => {
  await page.goto('/es/faq/');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);

  expect(data.mainEntity.map((question: { name: string }) => question.name)).toEqual(
    (await page.locator('main summary').allTextContents()).map((text) => text.trim()),
  );
});

test('tells robots where the sitemap is', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();

  expect(robots).toContain('Allow: /');
  expect(robots).toContain('Sitemap: http://localhost:4321/sitemap-index.xml');
});

test('provides every icon it declares', async ({ page, request }) => {
  await page.goto('/');
  const declared = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')
    .evaluateAll((all) => all.map((link) => (link as HTMLLinkElement).href));
  const manifest = await (await request.get('/site.webmanifest')).json();
  const listed = manifest.icons.map((icon: { src: string }) => icon.src);

  expect(declared).toHaveLength(4);
  for (const url of [...declared, ...listed]) expect((await request.get(url)).status(), url).toBe(200);
});
