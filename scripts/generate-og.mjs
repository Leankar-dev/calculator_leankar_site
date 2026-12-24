import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));

const server = await createServer({
  root,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
  resolve: { alias: { '@': `${root}src` } },
});

const dataUrl = async (path, mime) => `data:${mime};base64,${(await readFile(`${root}${path}`)).toString('base64')}`;

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

const montserrat = (weight) =>
  dataUrl(`node_modules/@fontsource/montserrat/files/montserrat-latin-${weight}-normal.woff2`, 'font/woff2');

const question = '2 + 2 × 2';

const cap = (symbol, theme) => {
  const tone = /\d/.test(symbol) ? 'Number' : 'Operator';
  const ink = tone === 'Number' ? theme.onKeyNumber : theme.onKey;
  const rim = theme[`key${tone}Rim`];
  return `<span class="cap" style="background:${theme[`key${tone}`]};color:${ink};border-color:${rim};box-shadow:0 12px 0 ${rim}">${symbol}</span>`;
};

const template = ({ size, theme, fonts, icon, lang, name, title, note, developer }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: Montserrat; font-weight: 700; src: url(${fonts.bold}) format('woff2'); }
@font-face { font-family: Montserrat; font-weight: 800; src: url(${fonts.extraBold}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
body {
  width: ${size.width}px;
  height: ${size.height}px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 60px 72px;
  background: ${theme.bg};
  color: ${theme.text};
  font-family: Montserrat, sans-serif;
  overflow: hidden;
}
.caps { display: flex; gap: 22px; }
.cap {
  display: grid;
  place-items: center;
  width: 148px;
  height: 148px;
  border: 4px solid;
  border-radius: 34px;
  font-size: 104px;
  font-weight: 800;
  line-height: 1;
}
.title { margin-top: 44px; font-size: 104px; font-weight: 800; line-height: 1; letter-spacing: -0.04em; white-space: nowrap; }
.foot { display: flex; align-items: center; gap: 24px; }
.foot img { border-radius: 24px; }
.name { font-size: 40px; font-weight: 800; }
.note { margin-top: 6px; font-size: 26px; font-weight: 700; color: ${theme.textMuted}; }
.developer { margin-left: auto; font-size: 26px; font-weight: 700; color: ${theme.accent}; }
</style>
</head>
<body>
<div>
  <div class="caps">${question.split(' ').map((symbol) => cap(symbol, theme)).join('')}</div>
  <p class="title">${escapeHtml(title)}</p>
</div>
<div class="foot">
  <img src="${icon}" alt="" width="108" height="108">
  <div><p class="name">${escapeHtml(name)}</p><p class="note">${escapeHtml(note)}</p></div>
  <p class="developer">${escapeHtml(developer)}</p>
</div>
</body>
</html>`;

let browser;

try {
  const load = (path) => server.ssrLoadModule(path);
  const { locales, localeMeta } = await load('/src/i18n/config.ts');
  const { getDictionary } = await load('/src/i18n/utils.ts');
  const { site } = await load('/src/config/site.ts');
  const { themes } = await load('/src/styles/tokens.ts');
  const { ogImage } = await load('/src/lib/seo.ts');

  const fonts = { bold: await montserrat(700), extraBold: await montserrat(800) };
  const icon = await dataUrl('src/assets/brand/app-icon.png', 'image/png');
  const size = { width: ogImage.width, height: ogImage.height };

  await mkdir(`${root}public/og`, { recursive: true });
  browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: size });

  for (const locale of locales) {
    const t = getDictionary(locale);
    await tab.setContent(
      template({
        size,
        theme: themes.light,
        fonts,
        icon,
        lang: localeMeta[locale].lang,
        name: site.name,
        title: t.hero.title.replace(question, '').replace(/^[,:\s]+/, ''),
        note: t.common.ctaText,
        developer: site.developer,
      }),
    );
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: `${root}public${ogImage.path(locale)}`, type: 'jpeg', quality: 86 });
    console.log(`public${ogImage.path(locale)}`);
  }
} finally {
  await browser?.close();
  await server.close();
}
