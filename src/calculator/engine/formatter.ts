const smallestPlain = 1e-6;
const firstScientific = 1e12;
const largestCanonicalInteger = 1e21;
const fractionScale = 1e8;
const fractionDigits = 8;

const trimZeros = (text: string) => (text.includes(',') ? text.replace(/,?0+$/, '') : text);
const groupThousands = (integer: number) => String(integer).replace(/\B(?=(\d{3})+$)/g, '.');

function formatScientific(value: number): string {
  const [mantissa, exponent] = value.toExponential(4).split('e') as [string, string];
  return `${trimZeros(mantissa.replace('.', ','))}e${Number(exponent)}`;
}

function formatPlain(value: number): string {
  let integer = Math.floor(value);
  let fraction = Math.round((value - integer) * fractionScale);
  if (fraction >= fractionScale) {
    integer += 1;
    fraction -= fractionScale;
  }
  return trimZeros(`${groupThousands(integer)},${String(fraction).padStart(fractionDigits, '0')}`);
}

export function formatNumber(value: number): string {
  const magnitude = Math.abs(value);
  if (magnitude > 0 && (magnitude < smallestPlain || magnitude >= firstScientific)) return formatScientific(value);
  return `${value < 0 ? '-' : ''}${formatPlain(magnitude)}`;
}

export function toCanonicalText(value: number): string {
  if (value === 0) return '0';
  if (Number.isInteger(value) && Math.abs(value) < largestCanonicalInteger) return value.toFixed(0);
  return String(value).replaceAll('.', ',');
}
