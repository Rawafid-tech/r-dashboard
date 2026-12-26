import type {
  CarrierStats,
  GovernorateStats,
  SourceStats,
} from "@/features/dashboard/types";

export interface Ranked<T> {
  row: T;
  percent: number;
}

function rankByShare<T>(rows: T[], valueOf: (row: T) => number): Ranked<T>[] {
  const highest = Math.max(1, ...rows.map(valueOf));
  return [...rows]
    .sort((a, b) => valueOf(b) - valueOf(a))
    .map((row) => ({ row, percent: (valueOf(row) / highest) * 100 }));
}

export function rankCarriers(carriers: CarrierStats[]) {
  const byRate = carriers.some(({ deliveryRate }) => deliveryRate !== null);
  if (!byRate) {
    return { byRate, items: rankByShare(carriers, ({ deliveries }) => deliveries.total) };
  }

  const items = [...carriers]
    .sort(
      (a, b) =>
        (b.deliveryRate ?? -1) - (a.deliveryRate ?? -1) || b.deliveries.total - a.deliveries.total,
    )
    .map((row) => ({ row, percent: (row.deliveryRate ?? 0) * 100 }));
  return { byRate, items };
}

export function rankGovernorates(governorates: GovernorateStats[]) {
  const byReturns = governorates.some(({ orders }) => orders.returned > 0);
  const items = byReturns
    ? rankByShare(
        governorates.filter(({ orders }) => orders.returned > 0),
        ({ orders }) => orders.returned,
      )
    : rankByShare(governorates, ({ orders }) => orders.total);
  return { byReturns, items };
}

export function rankSources(sources: SourceStats[]) {
  return rankByShare(sources, ({ orders }) => orders.total);
}
