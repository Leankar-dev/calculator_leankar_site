const significantDigits = 15;
const cancellationTolerance = 1e-14;
const trigonometricNoise = 1e-15;
const minimumNoisyAngle = 1e-9;
const largestAppInteger = 2 ** 63;

export function roundToSignificantDigits(value: number): number {
  return Number.isFinite(value) && value !== 0 ? Number(value.toPrecision(significantDigits)) : value;
}

export function addWithoutNoise(left: number, right: number): number {
  const sum = left + right;
  const magnitude = Math.max(Math.abs(left), Math.abs(right));
  return Math.abs(sum) < magnitude * cancellationTolerance ? 0 : sum;
}

export function dropTrigonometricNoise(result: number, radians: number): number {
  return Math.abs(result) < trigonometricNoise && Math.abs(radians) > minimumNoisyAngle ? 0 : result;
}

export function roundToAppInteger(value: number): number {
  return Math.min(Math.max(Math.round(value), -largestAppInteger), largestAppInteger);
}
