const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Western digits and a dot, so "٣٠٫٥" and "30,5" read the same as "30.5". */
export function normalizeDecimalInput(value: string): string {
  let out = "";

  for (const char of value.trim()) {
    const arabic = ARABIC_DIGITS.indexOf(char);
    if (arabic >= 0) {
      out += String(arabic);
      continue;
    }

    const persian = PERSIAN_DIGITS.indexOf(char);
    if (persian >= 0) {
      out += String(persian);
      continue;
    }

    if (char === "٫" || char === "," || char === "،") {
      out += ".";
      continue;
    }

    if (char === "٬" || char === " " || char === " ") continue;
    out += char;
  }

  return out;
}

/** The number typed, or `null` when the field is empty or not a plain decimal number. */
export function parseDecimalInput(value: string | null | undefined): number | null {
  if (value == null) return null;
  const normalized = normalizeDecimalInput(value);
  if (normalized === "" || !/^\d+(\.\d*)?$|^\.\d+$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Digits after the decimal point, as typed. */
export function decimalPlaces(value: string): number {
  const normalized = normalizeDecimalInput(value);
  const dot = normalized.indexOf(".");
  return dot < 0 ? 0 : normalized.length - dot - 1;
}

export function isBlank(value: string | null | undefined): boolean {
  return value == null || value.trim() === "";
}
