import {
  append,
  appendDecimal,
  appendDigit,
  applyBinaryOperator,
  closeOpenParen,
  commitInput,
  emptyDraft,
  removeLast,
  replaceInput,
  type Draft,
} from './engine/editor';
import { CalculationError, type ScientificErrorCode } from './engine/errors';
import { evaluate } from './engine/evaluate';
import { formatNumber, toCanonicalText } from './engine/formatter';
import { parseNumber } from './engine/number-parser';
import { serialize, serializeClosed } from './engine/serializer';
import {
  expectsOperandAfter,
  openParen,
  token,
  type BinaryOperator,
  type PostfixOperator,
  type PrefixFunction,
  type Token,
} from './engine/tokens';
import type { AngleMode } from './engine/trigonometry';
import { isDigit, isOperation, operationSymbols, type FunctionKey, type ScientificKey } from './keys';

export type ShiftMode = 'off' | 'once' | 'locked';

export interface ScientificState {
  readonly draft: Draft;
  readonly result: string;
  readonly preview: number | null;
  readonly angleMode: AngleMode;
  readonly shift: ShiftMode;
  readonly memory: number | null;
  readonly error: ScientificErrorCode | null;
}

export const initialScientificState: ScientificState = {
  draft: emptyDraft,
  result: '0',
  preview: null,
  angleMode: 'deg',
  shift: 'off',
  memory: null,
  error: null,
};

const prefix = (value: PrefixFunction): Token[] => [token('unaryFunction', value), openParen];
const postfix = (value: PostfixOperator): Token[] => [token('postfixOperator', value)];
const powerOf = (base: Token): Token[] => [base, token('binaryOperator', '^')];

const functionTokens: Record<Exclude<FunctionKey, 'power' | 'permutation'>, Token[]> = {
  sin: prefix('sin'),
  cos: prefix('cos'),
  tan: prefix('tan'),
  asin: prefix('asin'),
  acos: prefix('acos'),
  atan: prefix('atan'),
  log: prefix('log'),
  ln: prefix('ln'),
  sqrt: prefix('√'),
  cbrt: prefix('³√'),
  absoluteValue: prefix('abs'),
  square: postfix('²'),
  cube: postfix('³'),
  reciprocal: postfix('⁻¹'),
  factorial: postfix('!'),
  exp10: powerOf(token('number', '10')),
  expE: powerOf(token('constant', 'e')),
};

const isEmpty = ({ tokens, input }: Draft) => tokens.length === 0 && !input;

function tryEvaluate(tokens: readonly Token[], input: string, mode: AngleMode): number | null {
  try {
    return evaluate(serializeClosed(tokens, input), mode);
  } catch (error) {
    if (error instanceof CalculationError) return null;
    throw error;
  }
}

function withPreview(state: ScientificState): ScientificState {
  const { tokens, input } = state.draft;
  if (isEmpty(state.draft)) return state.result === '0' ? state : { ...state, result: '0', preview: null };
  if (!input && expectsOperandAfter(tokens.at(-1)!)) return state;
  const preview = tryEvaluate(tokens, input, state.angleMode);
  return { ...state, preview, result: preview === null ? '' : formatNumber(preview) };
}

const clearExpression = (state: ScientificState): ScientificState => ({
  ...state,
  draft: emptyDraft,
  result: '0',
  preview: null,
  error: null,
});

const releaseShift = (state: ScientificState): ScientificState =>
  state.shift === 'once' ? { ...state, shift: 'off' } : state;

function edit(current: ScientificState, change: (draft: Draft) => Draft): ScientificState {
  const state = current.error ? clearExpression(current) : current;
  return withPreview({ ...state, draft: change(state.draft) });
}

function editIfChanged(current: ScientificState, change: (draft: Draft) => Draft): ScientificState {
  const state = current.error ? clearExpression(current) : current;
  const draft = change(state.draft);
  return draft === state.draft ? state : withPreview({ ...state, draft });
}

function pressBackspace(current: ScientificState): ScientificState {
  const state: ScientificState = current.error ? { ...current, error: null, result: '0' } : current;
  const draft = removeLast(state.draft);
  return draft === state.draft ? state : withPreview({ ...state, draft });
}

function percentageOf({ draft, angleMode }: ScientificState, value: number): number {
  const pending = draft.tokens.at(-1);
  const isAdditive = pending?.type === 'binaryOperator' && (pending.value === '+' || pending.value === '-');
  const total = isAdditive ? tryEvaluate(draft.tokens.slice(0, -1), '', angleMode) : null;
  return ((total ?? 1) * value) / 100;
}

function applyPercentage(current: ScientificState): ScientificState {
  const state = current.error ? clearExpression(current) : current;
  const value = parseNumber(state.draft.input);
  if (value === null) return state;
  return edit(state, (draft) => replaceInput(draft, toCanonicalText(percentageOf(state, value))));
}

function calculate(state: ScientificState): ScientificState {
  if (state.error) return state;
  const draft = commitInput(state.draft);
  if (isEmpty(draft)) return state;
  try {
    const value = evaluate(serializeClosed(draft.tokens, ''), state.angleMode);
    return {
      ...state,
      draft: replaceInput(emptyDraft, toCanonicalText(value)),
      result: formatNumber(value),
      preview: value,
    };
  } catch (error) {
    if (!(error instanceof CalculationError)) throw error;
    return { ...state, draft: { ...emptyDraft, tokens: draft.tokens }, result: '0', preview: null, error: error.code };
  }
}

const updateMemory = (state: ScientificState, sign: 1 | -1): ScientificState =>
  state.preview === null ? state : { ...state, memory: (state.memory ?? 0) + sign * state.preview };

function recallMemory(state: ScientificState): ScientificState {
  if (state.memory === null) return state;
  const number = token('number', toCanonicalText(state.memory));
  return edit(state, (draft) => append(draft, number));
}

const applyOperator = (state: ScientificState, operator: BinaryOperator) =>
  edit(state, (draft) => applyBinaryOperator(draft, operator));

export function pressScientificKey(state: ScientificState, key: ScientificKey): ScientificState {
  if (isDigit(key)) return editIfChanged(state, (draft) => appendDigit(draft, key));
  if (isOperation(key)) return applyOperator(state, operationSymbols[key]);
  switch (key) {
    case 'decimal':
      return editIfChanged(state, appendDecimal);
    case 'equals':
      return calculate(state);
    case 'clear':
      return clearExpression(state);
    case 'backspace':
      return pressBackspace(state);
    case 'percent':
      return applyPercentage(state);
    case 'openParen':
      return edit(state, (draft) => append(draft, openParen));
    case 'closeParen':
      return edit(state, closeOpenParen);
    case 'pi':
      return edit(state, (draft) => append(draft, token('constant', 'π')));
    case 'euler':
      return edit(state, (draft) => append(draft, token('constant', 'e')));
    case 'power':
      return applyOperator(releaseShift(state), '^');
    case 'permutation':
      return applyOperator(releaseShift(state), 'P');
    case 'angleMode':
      return withPreview({ ...state, angleMode: state.angleMode === 'deg' ? 'rad' : 'deg' });
    case 'shift':
      return { ...state, shift: state.shift === 'off' ? 'once' : 'off' };
    case 'shiftLock':
      return { ...state, shift: 'locked' };
    case 'memoryAdd':
      return updateMemory(state, 1);
    case 'memorySubtract':
      return updateMemory(state, -1);
    case 'memoryRecall':
      return recallMemory(state);
    case 'memoryClear':
      return { ...state, memory: null };
    default:
      return edit(releaseShift(state), (draft) => append(draft, ...functionTokens[key]));
  }
}

export const scientificExpression = ({ draft }: ScientificState) =>
  draft.tokens.length === 0 ? '' : serialize(draft.tokens, draft.input);
