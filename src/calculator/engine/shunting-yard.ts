import { fail } from './errors';
import type { Token } from './tokens';

const binaryPrecedence: Record<string, number> = { '^': 5, P: 5, '×': 3, '÷': 3, '+': 2, '-': 2 };

function precedence({ type, value }: Token): number {
  if (type === 'postfixOperator') return 7;
  if (type === 'unaryFunction') return 6;
  if (type === 'unaryMinus') return 4;
  return type === 'binaryOperator' ? binaryPrecedence[value]! : 0;
}

const isRightAssociative = ({ value }: Token) => value === '^' || value === 'P';

function comesFirst(top: Token, incoming: Token): boolean {
  const difference = precedence(top) - precedence(incoming);
  return difference > 0 || (difference === 0 && !isRightAssociative(incoming));
}

export function toRpn(infix: readonly Token[]): Token[] {
  const output: Token[] = [];
  const operators: Token[] = [];

  const popWhile = (condition: (top: Token) => boolean) => {
    while (operators.length > 0 && operators.at(-1)!.type !== 'openParen' && condition(operators.at(-1)!)) {
      output.push(operators.pop()!);
    }
  };

  for (const current of infix) {
    switch (current.type) {
      case 'number':
      case 'constant':
      case 'postfixOperator':
        output.push(current);
        break;
      case 'unaryFunction':
      case 'unaryMinus':
      case 'openParen':
        operators.push(current);
        break;
      case 'binaryOperator':
        popWhile((top) => comesFirst(top, current));
        operators.push(current);
        break;
      case 'closeParen':
        popWhile(() => true);
        if (!operators.pop()) fail('unbalancedParens');
        if (operators.at(-1)?.type === 'unaryFunction') output.push(operators.pop()!);
        break;
    }
  }

  popWhile(() => true);
  if (operators.length > 0) fail('unbalancedParens');
  return output;
}
