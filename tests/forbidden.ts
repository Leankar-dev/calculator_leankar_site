const forbiddenPhrases = [
  'iPhone', 'iOS', 'App Store', 'nCr', '100% offline',
  'sem anúncios', 'sem publicidade', 'não coleta dados', 'não coletamos', 'só no seu aparelho', 'nenhuma permissão',
  'alto contraste', 'diagnóstico', 'em breve',
  'ad-free', 'no ads', 'without ads', 'doesn’t collect data', 'does not collect', 'only on your device',
  'no permissions', 'high contrast', 'diagnosis', 'coming soon',
  'sin anuncios', 'sin publicidad', '100 % sin conexión', 'no recopila datos', 'solo en tu dispositivo',
  'ningún permiso', 'próximamente',
  'sans publicité', 'sans pub', '100 % hors ligne', 'ne collecte aucune donnée', 'uniquement sur votre appareil',
  'aucune autorisation', 'contraste élevé', 'diagnostic', 'bientôt',
  'senza annunci', 'senza pubblicità', 'non raccoglie dati', 'solo sul tuo dispositivo', 'nessuna autorizzazione',
  'alto contrasto', 'diagnosi', 'in arrivo',
];

export const allowedSentences = [
  'Nenhuma permissão que peça a sua autorização',
  'No permissions that ask for your approval',
  'Ningún permiso que requiera tu autorización',
  'Aucune autorisation à accorder vous-même',
  'Nessuna autorizzazione che richieda il tuo consenso',
];

const normalize = (text: string) => text.replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');

export function findForbidden(text: string, allowed: readonly string[] = allowedSentences): string[] {
  const checked = allowed.reduce((rest, sentence) => rest.replaceAll(normalize(sentence), ' '), normalize(text));

  return forbiddenPhrases.filter((phrase) =>
    new RegExp(`(?<![\\p{L}\\p{N}])${normalize(phrase)}(?![\\p{L}\\p{N}])`, 'u').test(checked),
  );
}
