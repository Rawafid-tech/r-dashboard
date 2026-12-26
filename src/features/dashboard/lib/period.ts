import type { DateRange } from "@/features/dashboard/types";

export const STATS_PERIODS = ["7d", "30d", "month", "custom"] as const;

export type StatsPeriod = (typeof STATS_PERIODS)[number];

export const DEFAULT_STATS_PERIOD: StatsPeriod = "30d";
export const MAX_PERIOD_DAYS = 366;

const DAY_MS = 24 * 60 * 60 * 1000;

function toDayNumber(isoDate: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return Number.NaN;
  const time = Date.parse(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== isoDate) return Number.NaN;
  return time / DAY_MS;
}

export function addDays(isoDate: string, days: number): string {
  return new Date((toDayNumber(isoDate) + days) * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return toDayNumber(to) - toDayNumber(from);
}

export function readStatsPeriod(value: string | null): StatsPeriod {
  return STATS_PERIODS.find((period) => period === value) ?? DEFAULT_STATS_PERIOD;
}

export function resolveRange(
  period: StatsPeriod,
  today: string,
  custom: { from: string; lastDay: string },
): DateRange | null {
  const to = addDays(today, 1);
  if (period === "7d") return { from: addDays(today, -6), to };
  if (period === "30d") return { from: addDays(today, -29), to };
  if (period === "month") return { from: `${today.slice(0, 7)}-01`, to };

  const days = daysBetween(custom.from, custom.lastDay) + 1;
  if (!(days >= 1 && days <= MAX_PERIOD_DAYS) || custom.lastDay > today) return null;
  return { from: custom.from, to: addDays(custom.lastDay, 1) };
}

export function previousRange(period: StatsPeriod, range: DateRange): DateRange {
  const days = daysBetween(range.from, range.to);
  if (period !== "month") return { from: addDays(range.from, -days), to: range.from };

  const from = `${addDays(range.from, -1).slice(0, 7)}-01`;
  const sameLength = addDays(from, days);
  return { from, to: sameLength < range.from ? sameLength : range.from };
}
