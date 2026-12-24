import { fail } from './errors';
import { parseNumber } from './number-parser';
import { addWithoutNoise, roundToAppInteger, roundToSignificantDigits } from './precision';
import type { BinaryOperator, PostfixOperator, PrefixFunction, Token } from './tokens';
import { acos, asin, atan, cos, sin, tan, type AngleMode } from './trigonometry';

const maxFactorial = 170;
const integerTolerance = 1e-9;

const isNearInteger = (value: number) => Math.abs(value - roundToAppInteger(value)) < integerTolerance;

function divide(left: number, right: number): number {
  return right === 0 ? fail('divisionByZero') : left / right;
}

function power(base: number, exponent: number): number {
  const isUnitBase = base === 1 || (base === -1 && Math.abs(exponent) === Infinity);
  return isUnitBase ? 1 : base ** exponent;
}

function factorial(value: number): number {
  if (!Number.isFinite(value)) fail('factorialOverflow');
  if (!isNearInteger(value) || value < 0) fail('factorialDomain');
  const limit = roundToAppInteger(value);
  if (limit > maxFactorial) fail('factorialOverflow');
  let result = 1;
  for (let factor = 2; factor <= limit; factor += 1) result *= factor;
  return result;
}

function permutation(total: number, chosen: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(chosen)) fail('domain');
  if (!isNearInteger(total) || !isNearInteger(chosen) || total < 0 || chosen < 0 || chosen > total) fail('domain');
  const first = roundToAppInteger(total);
  const count = roundToAppInteger(chosen);
  let result = 1;
  for (let index = 0; index < count; index += 1) {
    result *= first - index;
    if (result === Infinity) fail('overflow');
  }
  return result;
}

function positive(value: number): number {
  return value > 0 ? value : fail('domain');
}

const functions: Record<PrefixFunction, (value: number, mode: AngleMode) => number> = {
  sin,
  cos,
  tan,
  asin,
  acos,
  atan,
  log: (value) => Math.log(positive(value)) / Math.LN10,
  ln: (value) => Math.log(positive(value)),
  '√': (value) => (value >= 0 ? Math.sqrt(value) : fail('domain')),
  '³√': (value) => (value < 0 ? -((-value) ** (1 / 3)) : value ** (1 / 3)),
  abs: Math.abs,
};

const postfixes: Record<PostfixOperator, (value: number) => number> = {
  '²': (value) => value * value,
  '³': (value) => value * value * value,
  '⁻¹': (value) => divide(1, value),
  '!': factorial,
};

const operators: Record<BinaryOperator, (left: number, right: number) => number> = {
  '+': addWithoutNoise,
  '-': (left, right) => addWithoutNoise(left, -right),
  '×': (left, right) => left * right,
  '÷': divide,
  '^': power,
  P: permutation,
};

export function evaluateRpn(rpn: readonly Token[], mode: AngleMode): number {
  const stack: number[] = [];
  const pop = () => stack.pop() ?? fail('syntax');

  for (const { type, value } of rpn) {
    if (type === 'number') stack.push(parseNumber(value) ?? fail('syntax'));
    else if (type === 'constant') stack.push(value === 'π' ? Math.PI : Math.E);
    else if (type === 'unaryMinus') stack.push(-pop());
    else if (type === 'postfixOperator') stack.push(postfixes[value as PostfixOperator](pop()));
    else if (type === 'unaryFunction') stack.push(functions[value as PrefixFunction](pop(), mode));
    else {
      const right = pop();
      const left = pop();
      stack.push(operators[value as BinaryOperator](left, right));
    }
  }

  if (stack.length !== 1) fail('syntax');
  const result = roundToSignificantDigits(stack[0]!);
  if (Number.isNaN(result)) fail('domain');
  if (!Number.isFinite(result)) fail('overflow');
  return result;
}
