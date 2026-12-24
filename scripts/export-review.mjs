import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { defaultLocale, localeMeta, locales } from '../src/i18n/config.ts';
import { en } from '../src/i18n/en.ts';
import { es } from '../src/i18n/es.ts';
import { fr } from '../src/i18n/fr.ts';
import { it } from '../src/i18n/it.ts';
import { ptBr } from '../src/i18n/pt-br.ts';
import { buildSheet } from './review-sheet.mjs';

const dictionaries = { 'pt-br': ptBr, en, es, fr, it };
const folder = new URL('../docs/', import.meta.url);
const date = new Date().toISOString().slice(0, 10);

const readExisting = (file) =>
  readFile(file, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });

await mkdir(folder, { recursive: true });

for (const locale of locales) {
  const file = new URL(`REVISAO_${locale}.md`, folder);
  const sheet = buildSheet({
    locale,
    ...localeMeta[locale],
    date,
    dictionary: dictionaries[locale],
    reference: locale === defaultLocale ? undefined : ptBr,
    previous: await readExisting(file),
  });
  await writeFile(file, sheet);
  console.log(`docs/REVISAO_${locale}.md`);
}
