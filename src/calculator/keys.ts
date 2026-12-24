export const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export type Digit = (typeof digits)[number];

export type CommonKey =
  | Digit
  | 'decimal'
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'equals'
  | 'clear'
  | 'backspace'
  | 'percent';

export type BasicKey = CommonKey | 'toggleSign';

export type FunctionKey =
  | 'sin'
  | 'cos'
  | 'tan'
  | 'asin'
  | 'acos'
  | 'atan'
  | 'log'
  | 'ln'
  | 'exp10'
  | 'expE'
  | 'square'
  | 'cube'
  | 'power'
  | 'cbrt'
  | 'sqrt'
  | 'reciprocal'
  | 'absoluteValue'
  | 'factorial'
  | 'permutation';

export type ScientificKey =
  | CommonKey
  | FunctionKey
  | 'angleMode'
  | 'shift'
  | 'shiftLock'
  | 'pi'
  | 'euler'
  | 'openParen'
  | 'closeParen'
  | 'memoryAdd'
  | 'memorySubtract'
  | 'memoryRecall'
  | 'memoryClear';

export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

export const operationSymbols = { add: '+', subtract: '-', multiply: '×', divide: '÷' } as const;

export const isDigit = (key: string): key is Digit => (digits as readonly string[]).includes(key);
export const isOperation = (key: string): key is Operation => key in operationSymbols;
