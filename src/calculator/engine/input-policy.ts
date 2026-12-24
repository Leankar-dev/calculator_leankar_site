const maxDigits = 15;

export const acceptsDigit = (currentInput: string, digit: string) =>
  `${currentInput}${digit}`.replace(/\D/g, '').length <= maxDigits;
