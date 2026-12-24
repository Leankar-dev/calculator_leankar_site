import type { ScientificKey } from './keys';
import { initialScientificState, pressScientificKey, scientificExpression } from './scientific';

const press = (keys: string) =>
  keys.split(' ').reduce((state, key) => pressScientificKey(state, key as ScientificKey), initialScientificState);

export function solveExample(keys: string) {
  const typed = press(keys);
  const { result, error } = pressScientificKey(typed, 'equals');
  return { expression: scientificExpression(typed), result, error };
}
