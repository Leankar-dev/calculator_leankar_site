import { evaluateRpn } from './rpn';
import { toRpn } from './shunting-yard';
import { tokenize } from './tokenizer';
import type { AngleMode } from './trigonometry';

export const evaluate = (expression: string, mode: AngleMode) => evaluateRpn(toRpn(tokenize(expression)), mode);
