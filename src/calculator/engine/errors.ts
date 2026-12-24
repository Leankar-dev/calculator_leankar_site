export type ScientificErrorCode =
  | 'syntax'
  | 'unbalancedParens'
  | 'domain'
  | 'factorialDomain'
  | 'factorialOverflow'
  | 'divisionByZero'
  | 'overflow';

export class CalculationError extends Error {
  constructor(readonly code: ScientificErrorCode) {
    super(code);
    this.name = 'CalculationError';
  }
}

export function fail(code: ScientificErrorCode): never {
  throw new CalculationError(code);
}
