const canonicalNumber = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const ambiguousDot = /^[+-]?[1-9]\d{0,2}\.\d{3}$/;

function toFinite(text: string): number | null {
  if (!canonicalNumber.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

function isUnambiguousDotDecimal(text: string): boolean {
  if (text.includes(',')) return false;
  const dot = text.indexOf('.');
  const hasSingleDot = dot !== -1 && dot === text.lastIndexOf('.');
  return hasSingleDot && dot < text.length - 1 && !ambiguousDot.test(text);
}

export function parseNumber(text: string): number | null {
  const cleaned = text.trim();
  if (/e/i.test(cleaned)) return toFinite(cleaned.replaceAll(',', '.'));
  if (isUnambiguousDotDecimal(cleaned)) return toFinite(cleaned);
  return toFinite(cleaned.replaceAll('.', '').replaceAll(',', '.'));
}
