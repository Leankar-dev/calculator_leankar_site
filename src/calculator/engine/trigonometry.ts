import { fail } from './errors';
import { dropTrigonometricNoise } from './precision';

export type AngleMode = 'deg' | 'rad';

const sineByQuadrant = [0, 1, 0, -1];
const cosineByQuadrant = [1, 0, -1, 0];
const undefinedTangentCosine = 1e-15;

function positiveRemainder(value: number, divisor: number): number {
  const remainder = value % divisor;
  return remainder < 0 ? remainder + divisor : remainder;
}

function exactInDegrees(value: number, mode: AngleMode, byQuadrant: number[]): number | undefined {
  if (mode !== 'deg') return undefined;
  const degrees = positiveRemainder(value, 360);
  return degrees % 90 === 0 ? byQuadrant[Math.trunc(degrees / 90)] : undefined;
}

const toRadians = (value: number, mode: AngleMode) => (mode === 'deg' ? (value * Math.PI) / 180 : value);
const fromRadians = (value: number, mode: AngleMode) => (mode === 'deg' ? (value * 180) / Math.PI : value);

function requireUnitInterval(value: number): void {
  if (value < -1 || value > 1) fail('domain');
}

export function sin(value: number, mode: AngleMode): number {
  const radians = toRadians(value, mode);
  return exactInDegrees(value, mode, sineByQuadrant) ?? dropTrigonometricNoise(Math.sin(radians), radians);
}

export function cos(value: number, mode: AngleMode): number {
  const radians = toRadians(value, mode);
  return exactInDegrees(value, mode, cosineByQuadrant) ?? dropTrigonometricNoise(Math.cos(radians), radians);
}

export function tan(value: number, mode: AngleMode): number {
  if (mode === 'deg') {
    const degrees = positiveRemainder(value, 180);
    if (degrees === 0) return 0;
    if (degrees === 90) fail('domain');
  }
  const radians = toRadians(value, mode);
  if (Math.abs(Math.cos(radians)) < undefinedTangentCosine) fail('domain');
  return dropTrigonometricNoise(Math.tan(radians), radians);
}

export function asin(value: number, mode: AngleMode): number {
  requireUnitInterval(value);
  return fromRadians(Math.asin(value), mode);
}

export function acos(value: number, mode: AngleMode): number {
  requireUnitInterval(value);
  return fromRadians(Math.acos(value), mode);
}

export const atan = (value: number, mode: AngleMode) => fromRadians(Math.atan(value), mode);
