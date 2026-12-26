const HOURS_IN_DAY = 24;
const SHOW_DAYS_FROM_HOURS = 48;

export function formatCount(value: number, intlLocale: string): string {
  return value.toLocaleString(intlLocale);
}

export function formatRate(rate: number | null, intlLocale: string): string {
  if (rate === null) return "—";
  return rate.toLocaleString(intlLocale, { style: "percent", maximumFractionDigits: 1 });
}

export function formatDuration(hours: number | null, intlLocale: string): string {
  if (hours === null) return "—";
  const inDays = hours >= SHOW_DAYS_FROM_HOURS;
  return new Intl.NumberFormat(intlLocale, {
    style: "unit",
    unit: inDays ? "day" : "hour",
    unitDisplay: "long",
    maximumFractionDigits: 1,
  }).format(inDays ? hours / HOURS_IN_DAY : hours);
}

export function formatDay(isoDate: string, intlLocale: string, withYear = false): string {
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export interface Change {
  direction: "up" | "down" | "same";
  size: number;
}

function toChange(difference: number): Change {
  const rounded = Math.round(difference * 1000) / 1000;
  return {
    direction: rounded > 0 ? "up" : rounded < 0 ? "down" : "same",
    size: Math.abs(rounded),
  };
}

export function relativeChange(current: number, previous: number): Change | null {
  return previous === 0 ? null : toChange((current - previous) / previous);
}

export function rateChange(current: number | null, previous: number | null): Change | null {
  return current === null || previous === null ? null : toChange(current - previous);
}

export function formatWholeAmount(amount: number, currency: string, intlLocale: string): string {
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
