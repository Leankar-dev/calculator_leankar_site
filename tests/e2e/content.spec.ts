import { expect, test } from '@playwright/test';
import { findForbidden } from '../forbidden';

const prefixes = ['', '/en', '/es', '/fr', '/it'];
const paths = ['/', '/guide/', '/faq/', '/support/'];

const destinations = [
  'https://play.google.com/store/apps/details?id=leankar.dev.calculator_05122025',
  'https://leankar-dev.github.io/calculator-leankar-privacy/',
  'https://youtu.be/pPqfjPSj_Aw',
  'https://leankar.dev/',
];

for (const prefix of prefixes) {
  test(`publishes no forbidden claim or pending mark under ${prefix || '/'}`, async ({ page }) => {
    for (const path of [...paths, '/missing/']) {
      await page.goto(prefix + path);
      const published = await page.evaluate(() => {
        const attributes = [...document.querySelectorAll('*')].flatMap((item) =>
          ['alt', 'aria-label', 'content', 'data-texts', 'data-title'].map((name) => item.getAttribute(name) ?? ''),
        );
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const texts: string[] = [];
        while (walker.nextNode()) {
          if (!walker.currentNode.parentElement!.closest('script:not([type="application/ld+json"]), style')) {
            texts.push(walker.currentNode.textContent!);
          }
        }
        return [document.title, ...texts, ...attributes].join('\n');
      });

      expect(published.length).toBeGreaterThan(100);
      expect(findForbidden(published), prefix + path).toEqual([]);
      expect(published).not.toMatch(/PENDENTE|TODO\b|[Ll]orem ipsum/);
    }
  });

  test(`links only to known sites and to anchors that exist under ${prefix || '/'}`, async ({ page, request }) => {
    const internal = new Set<string>();
    for (const path of paths) {
      await page.goto(prefix + path);
      const links = await page.locator('a[href]:not(video a)').evaluateAll((all) =>
        all.map((link) => ({
          href: (link as HTMLAnchorElement).href,
          target: (link as HTMLAnchorElement).target,
          rel: (link as HTMLAnchorElement).rel,
        })),
      );
      for (const { href, target, rel } of links) {
        if (href.startsWith('mailto:')) continue;
        if (href.startsWith('http://localhost:4321/')) {
          internal.add(href);
          continue;
        }
        expect(destinations.some((known) => href.startsWith(known)), href).toBe(true);
        if (!href.startsWith('https://leankar.dev/')) {
          expect(target, href).toBe('_blank');
          expect(rel, href).toContain('noopener');
        }
      }
    }
    for (const url of internal) {
      const { pathname, hash } = new URL(url);
      const html = await (await request.get(pathname)).text();
      expect(html, url).toContain('</html>');
      if (hash) expect(html, url).toContain(`id="${hash.slice(1)}"`);
    }
  });
}

test('keeps the health notice next to every BMI highlight', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-bmi-notice]')).toHaveText(
    'Referência para adultos. Não substitui avaliação de um profissional de saúde.',
  );
  await page.goto('/faq/#bmi');
  await expect(page.locator('#bmi')).toContainText('Não substitui avaliação de um profissional de saúde.');
});

test('warns about screens in Portuguese only in the other languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-portuguese-notice]')).toHaveCount(0);
  await page.goto('/en/');
  await expect(page.locator('[data-portuguese-notice]').last()).toHaveText('Screens shown in Portuguese.');
});

test('shows the screens of the chosen theme', async ({ page }) => {
  await page.goto('/');
  const image = (theme: string) => page.locator(`#privacy .only-${theme}`);
  await expect(image('light')).toBeVisible();
  await expect(image('dark')).toBeHidden();
  await page.evaluate(() => localStorage.setItem('cl-theme', 'dark'));
  await page.reload();

  await expect(image('light')).toBeHidden();
  await expect(image('dark')).toBeVisible();
});

test('brings each section into view from its address', async ({ page }) => {
  for (const path of ['/#privacy', '/#video', '/guide/#memory', '/guide/#errors', '/faq/#ads']) {
    await page.goto(path);
    await expect(page.locator(`${path.slice(path.indexOf('#'))} :is(h2, h3)`).first(), path).toBeInViewport();
  }
});

for (const [address, lang, title] of [
  ['/missing/', 'pt-BR', 'Esta página não existe'],
  ['/en/missing/', 'en', 'This page does not exist'],
  ['/es/missing/', 'es', 'Esta página no existe'],
  ['/fr/missing/', 'fr', 'Cette page n’existe pas'],
  ['/it/missing/', 'it', 'Questa pagina non esiste'],
] as const) {
  test(`answers ${address} in ${lang}`, async ({ page }) => {
    const response = await page.goto(address);

    expect(response!.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1:visible')).toHaveText([title]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
}
