const changedMark = '(texto mudou) ';

const escapeCell = (text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ').trim();

const row = (cells) => `| ${cells.join(' | ')} |`;

const table = (headers, rows) => [row(headers), row(headers.map(() => '---')), ...rows.map(row), ''];

export function flatten(value, path = '') {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) => flatten(child, path ? `${path}.${key}` : key));
}

export function readNotes(sheet, textColumn) {
  const notes = new Map();
  for (const line of sheet.split(/\r?\n/)) {
    if (!line.startsWith('| `')) continue;
    const cells = line.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
    const note = cells.slice(textColumn + 1).join('|').trim();
    if (note) notes.set(cells[0].replaceAll('`', ''), { text: cells[textColumn], note });
  }
  return notes;
}

export function buildSheet({ locale, label, lang, date, dictionary, reference, previous = '' }) {
  const textColumn = reference ? 2 : 1;
  const notes = readNotes(previous, textColumn);
  const originals = new Map(reference ? flatten(reference) : []);
  const headers = ['Chave', ...(reference ? ['pt-BR (referência)'] : []), 'Texto', 'Revisão (ok ou correção)'];
  const cellsFor = (key, text, note) => [
    `\`${key}\``,
    ...(reference ? [escapeCell(originals.get(key) ?? '')] : []),
    text,
    note,
  ];

  const sections = Object.entries(dictionary).flatMap(([name, group]) => {
    const rows = flatten(group, name).map(([key, value]) => {
      const text = escapeCell(value);
      const saved = notes.get(key);
      notes.delete(key);
      if (!saved) return cellsFor(key, text, '');
      const stale = saved.text !== text && !saved.note.startsWith(changedMark);
      return cellsFor(key, text, stale ? changedMark + saved.note : saved.note);
    });
    return [`## ${name}`, '', ...table(headers, rows)];
  });

  const orphans = [...notes].map(([key, { text, note }]) => cellsFor(key, text, note));

  return [
    `# Revisão de textos: ${label}`,
    '',
    `> Gerado por \`npm run review\` em ${date}. Idioma \`${lang}\`. Este arquivo não muda o site: as correções são aplicadas em \`src/i18n/${locale}.ts\`. Marque **ok** ou escreva a correção na última coluna; o que você escrever é mantido ao gerar de novo.`,
    '',
    ...sections,
    ...(orphans.length ? ['## Anotações de chaves que não existem mais', '', ...table(headers, orphans)] : []),
  ].join('\n');
}
