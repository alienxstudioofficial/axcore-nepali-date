const DEVANAGARI = "०१२३४५६७८९";
const LATIN = "0123456789";

export function toNepaliNumerals(value: string | number | bigint): string {
  return String(value).replace(/[0-9]/g, (digit) => DEVANAGARI[Number(digit)] ?? digit);
}

export function toEnglishNumerals(value: string | number | bigint): string {
  return String(value).replace(/[०-९]/g, (digit) => LATIN[digit.charCodeAt(0) - 0x0966] ?? digit);
}

export function normalizeDigits(value: string): string {
  return toEnglishNumerals(value);
}
