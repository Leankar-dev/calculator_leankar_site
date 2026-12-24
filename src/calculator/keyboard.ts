import { isDigit, type BasicKey, type CommonKey, type ScientificKey } from './keys';

export type CalculatorName = 'basic' | 'scientific';

const commonKeys: Record<string, CommonKey> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  x: 'multiply',
  '/': 'divide',
  ',': 'decimal',
  '.': 'decimal',
  '=': 'equals',
  '%': 'percent',
  enter: 'equals',
  backspace: 'backspace',
  escape: 'clear',
  delete: 'clear',
};

const extraKeys: { basic: Record<string, BasicKey>; scientific: Record<string, ScientificKey> } = {
  basic: { c: 'clear' },
  scientific: {
    s: 'sin',
    c: 'cos',
    t: 'tan',
    l: 'log',
    n: 'ln',
    p: 'pi',
    '(': 'openParen',
    ')': 'closeParen',
    '!': 'factorial',
    '^': 'power',
  },
};

export function resolveKey(calculator: 'basic', key: string): BasicKey | undefined;
export function resolveKey(calculator: 'scientific', key: string): ScientificKey | undefined;
export function resolveKey(calculator: CalculatorName, key: string): BasicKey | ScientificKey | undefined {
  if (isDigit(key)) return key;
  const name = key.toLowerCase();
  return commonKeys[name] ?? extraKeys[calculator][name];
}
