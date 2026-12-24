import type { ScientificErrorCode } from '@/calculator/engine/errors';
import type { NamedKey } from '@/calculator/keypad';

export interface GuideExample {
  keys: string;
  label?: string;
}

export interface GuideRow {
  key: NamedKey;
  example?: GuideExample;
}

export interface GuideSection {
  examples?: GuideExample[];
  rows?: GuideRow[];
}

export const guideSections = {
  precedence: {
    examples: [
      { keys: '2 add 2 multiply 2' },
      { keys: 'subtract 2 square' },
      { keys: '2 power 3 power 2' },
      { keys: '6 divide 2 openParen 1 add 2 closeParen' },
    ],
  },
  powers: {
    rows: [
      { key: 'square', example: { keys: '5 square' } },
      { key: 'cube', example: { keys: '2 cube' } },
      { key: 'power', example: { keys: '2 power 1 0' } },
      { key: 'sqrt', example: { keys: 'sqrt 1 4 4 closeParen add 5 square' } },
      { key: 'cbrt', example: { keys: 'cbrt 2 7 closeParen' } },
      { key: 'reciprocal', example: { keys: '4 reciprocal' } },
      { key: 'absoluteValue', example: { keys: 'absoluteValue subtract 5 closeParen' } },
    ],
  },
  trigonometry: {
    rows: [
      { key: 'angleMode', example: { keys: 'angleMode sin pi divide 2 closeParen' } },
      { key: 'sin', example: { keys: 'sin 3 0 closeParen' } },
      { key: 'cos', example: { keys: 'cos 9 0 closeParen' } },
      { key: 'tan', example: { keys: 'tan 4 5 closeParen' } },
      { key: 'asin', example: { keys: 'asin 0 decimal 5 closeParen' } },
      { key: 'acos', example: { keys: 'acos 0 decimal 5 closeParen' } },
      { key: 'atan', example: { keys: 'atan 1 closeParen' } },
    ],
  },
  logarithms: {
    rows: [
      { key: 'log', example: { keys: 'log 1 0 0 0 closeParen' } },
      { key: 'ln', example: { keys: 'ln euler closeParen' } },
      { key: 'exp10', example: { keys: 'exp10 3' } },
      { key: 'expE', example: { keys: 'expE 2' } },
    ],
  },
  factorial: {
    rows: [
      { key: 'factorial', example: { keys: '5 factorial' } },
      { key: 'permutation', example: { keys: '5 permutation 2' } },
    ],
  },
  percent: {
    examples: [
      { keys: '2 0 0 add 1 0 percent', label: '200 + 10 %' },
      { keys: '2 0 0 multiply 1 0 percent', label: '200 × 10 %' },
    ],
  },
  shift: {},
  memory: {
    rows: [
      { key: 'memoryAdd' },
      { key: 'memorySubtract' },
      { key: 'memoryRecall', example: { keys: '5 memoryAdd memoryRecall' } },
      { key: 'memoryClear' },
    ],
  },
  limits: {},
  errors: {},
} satisfies Record<string, GuideSection>;

export type GuideSectionId = keyof typeof guideSections;

export const guideErrors = [
  { code: 'divisionByZero', keys: '5 divide 0' },
  { code: 'domain', keys: 'sqrt subtract 4 closeParen' },
  { code: 'factorialDomain', keys: '2 decimal 5 factorial' },
  { code: 'factorialOverflow', keys: '1 7 1 factorial' },
  { code: 'overflow', keys: 'exp10 4 0 0' },
  { code: 'syntax', keys: '5 add' },
] as const satisfies { code: ScientificErrorCode; keys: string }[];
