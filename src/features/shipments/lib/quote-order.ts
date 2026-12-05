import type { ShipmentQuote } from "@/features/shipments/types";

export interface QuotedItem<T> {
  item: T;
  quote: ShipmentQuote | null;
  /** True for the lowest priced item, when at least two are priced. */
  cheapest: boolean;
}

/**
 * Puts the booking dialog's companies in the order the quotes come in
 * (cheapest first, uncovered after), then those without a rate card.
 */
export function orderByQuote<T extends { id: string }>(
  items: readonly T[],
  quotes: readonly ShipmentQuote[] | undefined,
): QuotedItem<T>[] {
  const byId = new Map((quotes ?? []).map((quote) => [quote.connection.id, quote]));
  const rank = new Map((quotes ?? []).map((quote, index) => [quote.connection.id, index]));
  const sorted = [...items].sort((a, b) => {
    const ra = rank.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rb = rank.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
  const priced = sorted.filter((item) => byId.get(item.id)?.estimate);
  const cheapestTotal =
    priced.length > 1
      ? Math.min(...priced.map((item) => byId.get(item.id)!.estimate!.total))
      : null;
  return sorted.map((item) => {
    const quote = byId.get(item.id) ?? null;
    return {
      item,
      quote,
      cheapest:
        cheapestTotal !== null && quote?.estimate?.total === cheapestTotal,
    };
  });
}
