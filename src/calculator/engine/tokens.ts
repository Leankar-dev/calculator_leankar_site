export type TokenType =
  | 'number'
  | 'binaryOperator'
  | 'unaryFunction'
  | 'postfixOperator'
  | 'unaryMinus'
  | 'openParen'
  | 'closeParen'
  | 'constant';

export interface Token {
  readonly type: TokenType;
  readonly value: string;
}

export const token = (type: TokenType, value: string): Token => ({ type, value });

export const openParen = token('openParen', '(');
export const closeParen = token('closeParen', ')');
export const unaryMinus = token('unaryMinus', '-');

export const prefixFunctions = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', '√', '³√', 'abs'] as const;
export const postfixOperators = ['²', '³', '⁻¹', '!'] as const;
export const binaryOperators = ['+', '-', '×', '÷', '^', 'P'] as const;
export const constants = ['π', 'e'] as const;

export type PrefixFunction = (typeof prefixFunctions)[number];
export type PostfixOperator = (typeof postfixOperators)[number];
export type BinaryOperator = (typeof binaryOperators)[number];
export type Constant = (typeof constants)[number];

const valueClosers: readonly TokenType[] = ['number', 'closeParen', 'postfixOperator', 'constant'];
const valueOpeners: readonly TokenType[] = ['number', 'constant', 'unaryFunction', 'openParen'];
const operandSeekers: readonly TokenType[] = ['binaryOperator', 'openParen', 'unaryMinus'];

export const closesValue = (item: Token | undefined) => item !== undefined && valueClosers.includes(item.type);
export const opensValue = (item: Token) => valueOpeners.includes(item.type);
export const expectsOperandAfter = (item: Token) => operandSeekers.includes(item.type);

export function expectsOperand(tokens: readonly Token[]): boolean {
  const last = tokens.at(-1);
  return last === undefined || expectsOperandAfter(last);
}

export function unclosedParenCount(tokens: readonly Token[]): number {
  return tokens.reduce((count, { type }) => {
    if (type === 'openParen') return count + 1;
    return type === 'closeParen' ? count - 1 : count;
  }, 0);
}
