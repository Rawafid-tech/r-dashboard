import { describe, expect, it } from "vitest";
import { orderByQuote } from "@/features/shipments/lib/quote-order";
import type { ShipmentQuote } from "@/features/shipments/types";

const quote = (id: string, total: number | null): ShipmentQuote => ({
  connection: {
    id,
    name: id,
    carrierCode: "X",
    carrierNameEn: "X",
    carrierNameAr: "X",
    active: true,
  },
  estimate:
    total === null
      ? null
      : { currency: "EGP", shipping: total, codFee: 0, total, returnPrice: null },
  estimateReason: total === null ? "NOT_COVERED" : null,
});

describe("orderByQuote", () => {
  it("follows the quote order and puts companies without a card last", () => {
    const items = [{ id: "nocard" }, { id: "uncovered" }, { id: "dear" }, { id: "cheap" }];
    const quotes = [quote("cheap", 40), quote("dear", 70), quote("uncovered", null)];
    const result = orderByQuote(items, quotes);
    expect(result.map((r) => r.item.id)).toEqual(["cheap", "dear", "uncovered", "nocard"]);
    expect(result.map((r) => r.cheapest)).toEqual([true, false, false, false]);
    expect(result[3]?.quote).toBeNull();
  });

  it("marks nothing cheapest when only one company is priced", () => {
    const result = orderByQuote([{ id: "a" }, { id: "b" }], [quote("a", 40)]);
    expect(result.some((r) => r.cheapest)).toBe(false);
  });

  it("keeps the original order without quotes", () => {
    const result = orderByQuote([{ id: "a" }, { id: "b" }], undefined);
    expect(result.map((r) => r.item.id)).toEqual(["a", "b"]);
  });
});
