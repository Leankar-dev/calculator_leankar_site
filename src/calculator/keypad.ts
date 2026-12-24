import type { BasicKey, ScientificKey } from './keys';

export type KeyTone = 'number' | 'operator' | 'equal' | 'function' | 'memory' | 'clear';

export type NamedKey = Exclude<BasicKey | ScientificKey, `${number}` | 'shiftLock'>;

interface Face<Key> {
  key: Key;
  label: string;
}

export interface KeySlot<Key = BasicKey | ScientificKey> extends Face<Key> {
  tone: KeyTone;
  shifted?: Face<Key> | 'empty';
}

const slot = <Key>(key: Key, label: string, tone: KeyTone, shifted?: Face<Key> | 'empty'): KeySlot<Key> => ({
  key,
  label,
  tone,
  shifted,
});

const number = (digit: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9') => slot(digit, digit, 'number');

const numberRows = [
  [number('7'), number('8'), number('9'), slot('divide', '÷', 'operator')],
  [number('4'), number('5'), number('6'), slot('multiply', '×', 'operator')],
  [number('1'), number('2'), number('3'), slot('subtract', '-', 'operator')],
  [number('0'), slot('decimal', ',', 'number'), slot('equals', '=', 'equal'), slot('add', '+', 'operator')],
] as KeySlot<never>[][];

const editingKeys = [
  slot('clear', 'C', 'clear'),
  slot('backspace', '⌫', 'memory'),
  slot('percent', '%', 'operator'),
] as KeySlot<never>[];

export const basicRows: KeySlot<BasicKey>[][] = [
  [...editingKeys, slot('toggleSign', '±', 'operator')],
  ...numberRows,
];

export const scientificRows: KeySlot<ScientificKey>[][] = [
  [
    slot('angleMode', 'DEG', 'operator'),
    slot('shift', 'SHIFT', 'number'),
    slot('pi', 'π', 'memory'),
    slot('euler', 'e', 'memory'),
  ],
  [
    slot('sin', 'sin', 'function', { key: 'asin', label: 'sin⁻¹' }),
    slot('cos', 'cos', 'function', { key: 'acos', label: 'cos⁻¹' }),
    slot('tan', 'tan', 'function', { key: 'atan', label: 'tan⁻¹' }),
    slot('power', 'xʸ', 'operator', { key: 'cube', label: 'x³' }),
  ],
  [
    slot('log', 'log', 'function', { key: 'exp10', label: '10^x' }),
    slot('ln', 'ln', 'function', { key: 'expE', label: 'e^x' }),
    slot('factorial', 'n!', 'function', { key: 'permutation', label: 'nPr' }),
    slot('sqrt', '√', 'function', { key: 'cbrt', label: '³√' }),
  ],
  [
    slot('openParen', '(', 'operator'),
    slot('closeParen', ')', 'operator'),
    slot('square', 'x²', 'function', { key: 'absoluteValue', label: '|x|' }),
    slot('reciprocal', '1/x', 'function', 'empty'),
  ],
  [
    slot('memoryAdd', 'M+', 'memory'),
    slot('memorySubtract', 'M-', 'memory'),
    slot('memoryRecall', 'MR', 'memory'),
    slot('memoryClear', 'MC', 'memory'),
  ],
  editingKeys,
  ...numberRows,
];

export const keyLabels = Object.fromEntries(
  [...basicRows, ...scientificRows]
    .flat()
    .flatMap(({ key, label, shifted }) =>
      shifted && shifted !== 'empty' ? [[key, label], [shifted.key, shifted.label]] : [[key, label]],
    ),
) as Record<BasicKey | ScientificKey, string>;

export const accessibleKeyName = (label: string, name: string) =>
  /\p{Script=Latin}|\p{Script=Greek}|\p{N}/u.test(label) ? `${label}, ${name}` : name;
