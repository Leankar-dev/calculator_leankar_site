import { describe, expect, it } from 'vitest';
import { findForbidden } from '../forbidden';

describe('forbidden claims', () => {
  it('finds them whatever the case or spacing around', () => {
    expect(findForbidden('App SEM\u00a0anúncios, em\nbreve no iPhone.')).toEqual(['iPhone', 'sem anúncios', 'em breve']);
    expect(findForbidden('Bientôt : 100 % hors ligne.')).toEqual(['100 % hors ligne', 'bientôt']);
  });

  it('matches whole words only', () => {
    expect(findForbidden('Estúdios, rádios e diagnósticos.')).toEqual([]);
  });

  it('accepts an exception only as the whole declared sentence', () => {
    expect(findForbidden('Nenhuma permissão que peça a sua autorização')).toEqual([]);
    expect(findForbidden('Nenhuma permissão')).toEqual(['nenhuma permissão']);
  });
});
