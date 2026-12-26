import type { DailyStats } from "@/features/dashboard/types";

export interface DailySeries {
  key: "orders" | "delivered" | "returned";
  color: string;
  dash?: string;
}

export const DAILY_SERIES: DailySeries[] = [
  { key: "orders", color: "var(--color-chart-1)" },
  { key: "delivered", color: "var(--color-chart-2)" },
  { key: "returned", color: "var(--color-chart-3)", dash: "5 4" },
];

export function runningTotals(days: DailyStats[]): DailyStats[] {
  const totals = { orders: 0, delivered: 0, returned: 0 };
  return days.map((day) => {
    for (const { key } of DAILY_SERIES) totals[key] += day[key];
    return { ...day, ...totals };
  });
}
