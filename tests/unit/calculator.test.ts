import { describe, expect, it } from 'vitest';
import { basicExpression, initialBasicState, pressBasicKey } from '@/calculator/basic';
import { resolveKey } from '@/calculator/keyboard';
import type { BasicKey, ScientificKey } from '@/calculator/keys';
import { initialScientificState, pressScientificKey } from '@/calculator/scientific';

const basic = (keys: string) =>
  keys.split(' ').reduce((state, key) => pressBasicKey(state, key as BasicKey), initialBasicState);
const scientific = (keys: string) =>
  keys.split(' ').reduce((state, key) => pressScientificKey(state, key as ScientificKey), initialScientificState);

describe('basic calculator', () => {
  it.each([
    ['2 add 2 multiply 2 equals', '8'],
    ['0 decimal 1 add 0 decimal 2 equals', '0,3'],
    ['2 0 0 add 1 0 percent equals', '220'],
    ['2 0 0 multiply 1 0 percent equals', '20'],
    ['1 divide 3 multiply 3 equals', '1'],
    ['1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6', '123456789012345'],
    ['3 0 6 2 8 1 6 7 2 decimal 2 1 add 0 equals', '306.281.672,20999998'],
  ])('%s shows %s', (keys, text) => {
    expect(basic(keys)).toMatchObject({ text, error: null });
  });

  it('reports a division by zero and starts again on the next digit', () => {
    expect(basic('5 divide 0 equals').error).toBe('divisionByZero');
    expect(basic('5 divide 0 equals 7')).toMatchObject({ text: '7', error: null });
  });

  it('shows the partial result as soon as the next operation is chosen', () => {
    const state = basic('2 add 2 multiply');

    expect(state.text).toBe('4');
    expect(basicExpression(state)).toBe('4 ×');
  });
});

describe('scientific calculator', () => {
  it.each([
    ['2 add 2 multiply 2 equals', '6'],
    ['0 decimal 1 add 0 decimal 2 equals', '0,3'],
    ['2 0 0 add 1 0 percent equals', '220'],
    ['subtract 2 square equals', '-4'],
    ['2 power 3 power 2 equals', '512'],
    ['sin 3 0 equals', '0,5'],
    ['cos 9 0 equals', '0'],
    ['sqrt 1 4 4 closeParen add 5 factorial equals', '132'],
    ['log 1 0 0 0 equals', '3'],
    ['1 7 0 factorial equals', '7,2574e306'],
    ['openParen 2 add 3 equals', '5'],
    ['5 memoryAdd memoryRecall equals', '25'],
    ['1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6', '1,2346e14'],
  ])('%s shows %s', (keys, result) => {
    expect(scientific(keys)).toMatchObject({ result, error: null });
  });

  it.each([
    ['tan 9 0 equals', 'domain'],
    ['1 7 1 factorial equals', 'factorialOverflow'],
    ['5 divide 0 equals', 'divisionByZero'],
    ['5 add equals', 'syntax'],
  ])('%s fails with %s', (keys, error) => {
    expect(scientific(keys).error).toBe(error);
  });

  it('releases a single SHIFT after a function and keeps a locked one', () => {
    expect(scientific('shift asin').shift).toBe('off');
    expect(scientific('shift 5 add').shift).toBe('once');
    expect(scientific('shiftLock asin').shift).toBe('locked');
  });
});

describe('physical keyboard', () => {
  it.each([
    ['5', '5'],
    ['*', 'multiply'],
    ['X', 'multiply'],
    ['.', 'decimal'],
    [',', 'decimal'],
    ['Enter', 'equals'],
    ['Escape', 'clear'],
    ['Delete', 'clear'],
    ['%', 'percent'],
  ])('maps %s to %s in both calculators', (key, expected) => {
    expect(resolveKey('basic', key)).toBe(expected);
    expect(resolveKey('scientific', key)).toBe(expected);
  });

  it.each([
    ['s', 'sin'],
    ['C', 'cos'],
    ['t', 'tan'],
    ['l', 'log'],
    ['n', 'ln'],
    ['p', 'pi'],
    ['!', 'factorial'],
    ['^', 'power'],
  ])('maps %s to %s only in the scientific calculator', (key, expected) => {
    expect(resolveKey('scientific', key)).toBe(expected);
    expect(resolveKey('basic', key)).not.toBe(expected);
  });

  it('leaves the other keys to the page', () => {
    expect(resolveKey('basic', 'c')).toBe('clear');
    expect(resolveKey('basic', 's')).toBeUndefined();
    expect(resolveKey('scientific', 'Tab')).toBeUndefined();
  });
});
