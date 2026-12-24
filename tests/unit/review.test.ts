import { describe, expect, it } from 'vitest';
import { buildSheet, readNotes } from '../../scripts/review-sheet.mjs';

const reference = { hero: { title: 'Título', lead: 'Uma | duas' } };
const dictionary = { hero: { title: 'Title', lead: 'One | two' } };
const build = (values: object, previous = '') =>
  buildSheet({ locale: 'en', label: 'English', lang: 'en', date: '2026-01-01', dictionary: values, reference, previous });
const annotate = (sheet: string, key: string, note: string) =>
  sheet.replace(new RegExp(`(\\| \`${key}\` .*)\\|  \\|`), `$1| ${note} |`);

describe('review sheet', () => {
  const annotated = annotate(build(dictionary), 'hero.title', 'ok');

  it('shows the reference beside each text', () => {
    expect(build(dictionary)).toContain('| `hero.lead` | Uma \\| duas | One \\| two |  |');
  });

  it('keeps what the reviewer wrote when it is generated again', () => {
    const again = build(dictionary, annotated.replaceAll('\n', '\r\n'));

    expect(readNotes(again, 2).get('hero.title')?.note).toBe('ok');
  });

  it('marks a note whose text has changed, only once', () => {
    const changed = { hero: { ...dictionary.hero, title: 'New title' } };
    const once = build(changed, annotated);

    expect(once).toContain('| New title | (texto mudou) ok |');
    expect(build(changed, once)).toContain('| New title | (texto mudou) ok |');
  });

  it('does not drop the note of a key that no longer exists', () => {
    const removed = build({ hero: { lead: dictionary.hero.lead } }, annotated);

    expect(removed).toContain('## Anotações de chaves que não existem mais');
    expect(readNotes(removed, 2).get('hero.title')?.note).toBe('ok');
  });
});
