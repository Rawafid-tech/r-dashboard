export const BUSINESS_TIME_ZONE = "Africa/Cairo";

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function zonedParts(epochMs: number, timeZone: string): ZonedParts {
  const parts: ZonedParts = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
  for (const part of formatterFor(timeZone).formatToParts(epochMs)) {
    if (part.type in parts) parts[part.type as keyof ZonedParts] = Number(part.value);
  }
  return parts;
}

function offsetMs(epochMs: number, timeZone: string): number {
  const p = zonedParts(epochMs, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(epochMs / 1000) * 1000;
}

function parseDate(isoDate: string): { year: number; month: number; day: number } | null {
  const match = DATE_PATTERN.exec(isoDate);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;

  return { year, month, day };
}

function dayStart(year: number, month: number, day: number, timeZone: string): number {
  const wallClock = Date.UTC(year, month - 1, day);
  const firstGuess = wallClock - offsetMs(wallClock, timeZone);
  return wallClock - offsetMs(firstGuess, timeZone);
}

export function zonedDayStart(isoDate: string, timeZone = BUSINESS_TIME_ZONE): string {
  const date = parseDate(isoDate);
  if (!date) return "";
  return new Date(dayStart(date.year, date.month, date.day, timeZone)).toISOString();
}

export function zonedNextDayStart(isoDate: string, timeZone = BUSINESS_TIME_ZONE): string {
  const date = parseDate(isoDate);
  if (!date) return "";
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day + 1));
  return new Date(
    dayStart(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), timeZone),
  ).toISOString();
}

export function zonedDateOf(instant: string, timeZone = BUSINESS_TIME_ZONE): string {
  const epochMs = new Date(instant).getTime();
  if (Number.isNaN(epochMs)) return "";
  const p = zonedParts(epochMs, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}
