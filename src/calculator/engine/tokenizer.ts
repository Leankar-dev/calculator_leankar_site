import { fail } from './errors';
import { parseNumber } from './number-parser';
import {
  binaryOperators,
  closeParen,
  closesValue,
  constants,
  expectsOperand,
  openParen,
  opensValue,
  postfixOperators,
  prefixFunctions,
  token,
  unaryMinus,
  type Token,
} from './tokens';

const numberPattern = /\d[\d.,]*([eE][+-]?\d+)?/y;
const validNumber = /^(\d+|\d{1,3}(\.\d{3})+)(,\d*)?([eE][+-]?\d+)?$/;

function matchNumber(expression: string, index: number): string | undefined {
  numberPattern.lastIndex = index;
  return numberPattern.exec(expression)?.[0];
}

const matchLexeme = (expression: string, index: number, lexemes: readonly string[]) =>
  lexemes.find((lexeme) => expression.startsWith(lexeme, index));

function insertImplicitMultiplication(tokens: readonly Token[]): Token[] {
  return tokens.flatMap((current, index) =>
    closesValue(tokens[index - 1]) && opensValue(current) ? [token('binaryOperator', '×'), current] : [current],
  );
}

export function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;

  const push = (length: number, ...items: Token[]) => {
    tokens.push(...items);
    index += length;
  };

  while (index < expression.length) {
    const character = expression[index]!;
    if (character === ' ') {
      index += 1;
      continue;
    }

    const number = matchNumber(expression, index);
    if (number !== undefined) {
      if (!validNumber.test(number) || parseNumber(number) === null) fail('syntax');
      push(number.length, token('number', number));
      continue;
    }

    const prefix = prefixFunctions.find((name) => expression.startsWith(`${name}(`, index));
    if (prefix) {
      push(prefix.length + 1, token('unaryFunction', prefix), openParen);
      continue;
    }

    const postfix = matchLexeme(expression, index, postfixOperators);
    const constant = matchLexeme(expression, index, constants);
    const operator = matchLexeme(expression, index, binaryOperators);

    if (character === '(') push(1, openParen);
    else if (character === ')') push(1, closeParen);
    else if (postfix) push(postfix.length, token('postfixOperator', postfix));
    else if (constant) push(1, token('constant', constant));
    else if (operator === '-' && expectsOperand(tokens)) push(1, unaryMinus);
    else if (operator) push(1, token('binaryOperator', operator));
    else fail('syntax');
  }

  if (tokens.length === 0) fail('syntax');
  return insertImplicitMultiplication(tokens);
}
