import { acceptsDigit } from './input-policy';
import {
  closeParen,
  expectsOperand,
  token,
  unaryMinus,
  unclosedParenCount,
  type BinaryOperator,
  type Token,
} from './tokens';

export interface Draft {
  readonly tokens: readonly Token[];
  readonly input: string;
  readonly replacesInput: boolean;
}

export const emptyDraft: Draft = { tokens: [], input: '', replacesInput: false };

const completeNumber = /^-?\d+(,\d*)?([eE][+-]?\d+)?$/;
const editableInput = ({ input, replacesInput }: Draft) => (replacesInput ? '' : input);

export function appendDigit(draft: Draft, digit: string): Draft {
  const base = editableInput(draft);
  return acceptsDigit(base, digit) ? { ...draft, input: base + digit, replacesInput: false } : draft;
}

export function appendDecimal(draft: Draft): Draft {
  const base = editableInput(draft);
  return base.includes(',') ? draft : { ...draft, input: `${base || '0'},`, replacesInput: false };
}

export const replaceInput = (draft: Draft, number: string): Draft => ({
  ...draft,
  input: number,
  replacesInput: true,
});

export function commitInput(draft: Draft): Draft {
  if (!draft.input) return draft;
  return { ...draft, tokens: [...draft.tokens, token('number', draft.input)], input: '' };
}

export function append(draft: Draft, ...items: Token[]): Draft {
  const committed = commitInput(draft);
  return { ...committed, tokens: [...committed.tokens, ...items] };
}

export const closeOpenParen = (draft: Draft): Draft =>
  unclosedParenCount(draft.tokens) > 0 ? append(draft, closeParen) : draft;

export function applyBinaryOperator(draft: Draft, operator: BinaryOperator): Draft {
  const operatorToken = token('binaryOperator', operator);
  if (draft.input || !expectsOperand(draft.tokens)) return append(draft, operatorToken);
  if (operator === '-') return append(draft, unaryMinus);
  if (draft.tokens.at(-1)?.type !== 'binaryOperator') return draft;
  return { ...draft, tokens: [...draft.tokens.slice(0, -1), operatorToken] };
}

export function removeLast(draft: Draft): Draft {
  const { tokens, input } = draft;
  if (input) {
    const trimmed = input.slice(0, -1);
    return { ...draft, input: completeNumber.test(trimmed) ? trimmed : '', replacesInput: false };
  }
  if (tokens.length === 0) return draft;
  const removesFunction = tokens.at(-1)!.type === 'openParen' && tokens.at(-2)?.type === 'unaryFunction';
  return { ...draft, tokens: tokens.slice(0, removesFunction ? -2 : -1) };
}
