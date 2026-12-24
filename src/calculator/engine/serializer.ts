import { closesValue, opensValue, unclosedParenCount, type Token } from './tokens';

const wrapIfNegative = (number: string) => (number.startsWith('-') ? `(${number})` : number);

export function serialize(tokens: readonly Token[], currentInput: string): string {
  let text = '';
  let previous: Token | undefined;

  for (const current of tokens) {
    if (current.type === 'binaryOperator') {
      text += ` ${current.value} `;
    } else {
      if (closesValue(previous) && opensValue(current)) text += ' × ';
      text += current.type === 'number' ? wrapIfNegative(current.value) : current.value;
    }
    previous = current;
  }

  if (currentInput) {
    if (closesValue(previous)) text += ' × ';
    text += previous ? wrapIfNegative(currentInput) : currentInput;
  }

  return text.trim();
}

export function serializeClosed(tokens: readonly Token[], currentInput: string): string {
  return serialize(tokens, currentInput) + ')'.repeat(Math.max(0, unclosedParenCount(tokens)));
}
