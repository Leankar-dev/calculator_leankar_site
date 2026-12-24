import { formatNumber } from './engine/formatter';
import { acceptsDigit } from './engine/input-policy';
import { parseNumber } from './engine/number-parser';
import { addWithoutNoise } from './engine/precision';
import { isDigit, isOperation, operationSymbols, type BasicKey, type Operation } from './keys';

export type BasicErrorCode = 'divisionByZero' | 'infinity' | 'invalid' | 'overflow';

interface Operand {
  readonly text: string;
  readonly value: number;
}

export interface BasicState {
  readonly text: string;
  readonly exactValue: number | null;
  readonly first: Operand | null;
  readonly operation: Operation | null;
  readonly replacesText: boolean;
  readonly hasPendingOperand: boolean;
  readonly error: BasicErrorCode | null;
}

export const initialBasicState: BasicState = {
  text: '0',
  exactValue: null,
  first: null,
  operation: null,
  replacesText: false,
  hasPendingOperand: false,
  error: null,
};

const largestValue = 1e15;
const emptyTexts = ['', '-', '-0'];

const withError = (error: BasicErrorCode): BasicState => ({ ...initialBasicState, replacesText: true, error });
const currentValue = ({ exactValue, text }: BasicState) => exactValue ?? parseNumber(text) ?? 0;

const showTyped = (state: BasicState, text: string): BasicState => ({
  ...state,
  text,
  exactValue: null,
  replacesText: false,
  hasPendingOperand: true,
  error: null,
});

const showEntered = (state: BasicState, value: number): BasicState => ({
  ...state,
  text: formatNumber(value),
  exactValue: value,
  replacesText: true,
  hasPendingOperand: true,
});

function findError(value: number): BasicErrorCode | null {
  if (Number.isNaN(value)) return 'invalid';
  if (!Number.isFinite(value)) return 'infinity';
  return Math.abs(value) > largestValue ? 'overflow' : null;
}

const calculations: Record<Operation, (left: number, right: number) => number> = {
  add: addWithoutNoise,
  subtract: (left, right) => addWithoutNoise(left, -right),
  multiply: (left, right) => left * right,
  divide: (left, right) => left / right,
};

function calculatePending(state: BasicState): BasicState {
  const { first, operation } = state;
  if (!first || !operation) return state;
  const second = currentValue(state);
  if (operation === 'divide' && second === 0) return withError('divisionByZero');
  const result = calculations[operation](first.value, second);
  const error = findError(result);
  return error ? withError(error) : { ...state, text: formatNumber(result), exactValue: result };
}

const promote = (state: BasicState): BasicState => ({
  ...state,
  first: { text: state.text, value: currentValue(state) },
});

function chooseOperation(current: BasicState, operation: Operation): BasicState {
  let state = current.error ? initialBasicState : current;
  if (!state.first) {
    state = promote(state);
  } else if (state.hasPendingOperand) {
    state = calculatePending(state);
    if (state.error) return state;
    state = promote(state);
  }
  return { ...state, operation, replacesText: true, hasPendingOperand: false };
}

function appendDigit(state: BasicState, digit: string): BasicState {
  if (state.replacesText) return showTyped(state, digit);
  if (!acceptsDigit(state.text, digit)) return state;
  return showTyped(state, state.text === '0' ? digit : state.text + digit);
}

function appendDecimal(state: BasicState): BasicState {
  if (state.replacesText) return showTyped(state, '0,');
  return state.text.includes(',') ? state : showTyped(state, `${state.text},`);
}

function removeLast(state: BasicState): BasicState {
  if (state.error) return initialBasicState;
  if (state.replacesText) return state;
  const remaining = state.text.slice(0, -1);
  return showTyped(state, emptyTexts.includes(remaining) ? '0' : remaining);
}

function toggleSign(state: BasicState): BasicState {
  if (state.error) return state;
  if (state.replacesText) {
    const value = currentValue(state);
    return value === 0 ? state : showEntered(state, -value);
  }
  if (state.text === '0') return state;
  return showTyped(state, state.text.startsWith('-') ? state.text.slice(1) : `-${state.text}`);
}

function applyPercentage(state: BasicState): BasicState {
  if (state.error) return state;
  const isRelative = state.first && (state.operation === 'add' || state.operation === 'subtract');
  const value = isRelative ? (state.first!.value * currentValue(state)) / 100 : currentValue(state) / 100;
  const error = findError(value);
  return error ? withError(error) : showEntered(state, value);
}

function calculate(state: BasicState): BasicState {
  if (state.error || !state.first || !state.operation) return state;
  const result = calculatePending(state);
  if (result.error) return result;
  return { ...result, first: null, operation: null, replacesText: true, hasPendingOperand: false };
}

export function pressBasicKey(state: BasicState, key: BasicKey): BasicState {
  if (isDigit(key)) return appendDigit(state, key);
  if (isOperation(key)) return chooseOperation(state, key);
  switch (key) {
    case 'decimal':
      return appendDecimal(state);
    case 'backspace':
      return removeLast(state);
    case 'toggleSign':
      return toggleSign(state);
    case 'percent':
      return applyPercentage(state);
    case 'equals':
      return calculate(state);
    case 'clear':
      return initialBasicState;
  }
}

export const basicExpression = ({ first, operation }: BasicState) =>
  first && operation ? `${first.text} ${operationSymbols[operation]}` : '';
