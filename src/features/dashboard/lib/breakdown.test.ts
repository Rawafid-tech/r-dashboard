import { describe, expect, it } from "vitest";
import { rankCarriers, rankGovernorates, rankSources } from "@/features/dashboard/lib/breakdown";
import { shipmentsToReview } from "@/features/dashboard/lib/shipments-to-review";
import type {
  CarrierStats,
  FlaggedShipment,
  GovernorateStats,
  SourceStats,
} from "@/features/dashboard/types";

const carrier = (connectionId: string, deliveryRate: number | null, total: number) =>
  ({ connectionId, deliveryRate, deliveries: { total } }) as CarrierStats;
const governorate = (id: string, total: number, returned: number) =>
  ({ governorate: { id }, orders: { total, returned } }) as GovernorateStats;
const shipment = (shipmentId: string) => ({ shipmentId }) as FlaggedShipment;

describe("rankCarriers", () => {
  it("ranks by delivery rate and leaves unrated carriers last", () => {
    const { byRate, items } = rankCarriers([
      carrier("none", null, 50),
      carrier("low", 0.7, 10),
      carrier("high", 0.9, 5),
    ]);
    expect(byRate).toBe(true);
    expect(items.map(({ row }) => row.connectionId)).toEqual(["high", "low", "none"]);
    expect(items.map(({ percent }) => percent)).toEqual([90, 70, 0]);
  });

  it("ranks by shipments when nothing is completed yet", () => {
    const { byRate, items } = rankCarriers([carrier("a", null, 3), carrier("b", null, 6)]);
    expect(byRate).toBe(false);
    expect(items.map(({ row, percent }) => [row.connectionId, percent])).toEqual([
      ["b", 100],
      ["a", 50],
    ]);
  });
});

describe("rankGovernorates", () => {
  it("lists only governorates with returns, most first", () => {
    const { byReturns, items } = rankGovernorates([
      governorate("a", 90, 0),
      governorate("b", 20, 5),
      governorate("c", 10, 10),
    ]);
    expect(byReturns).toBe(true);
    expect(items.map(({ row, percent }) => [row.governorate.id, percent])).toEqual([
      ["c", 100],
      ["b", 50],
    ]);
  });

  it("falls back to orders when there are no returns", () => {
    const { byReturns, items } = rankGovernorates([governorate("a", 1, 0), governorate("b", 4, 0)]);
    expect(byReturns).toBe(false);
    expect(items[0]?.row.governorate.id).toBe("b");
  });
});

describe("rankSources", () => {
  it("does not divide by zero", () => {
    expect(rankSources([{ orders: { total: 0 } } as SourceStats])[0]?.percent).toBe(0);
  });
});

describe("shipmentsToReview", () => {
  it("puts carrier issues first and never repeats a shipment", () => {
    const result = shipmentsToReview(
      {
        issues: { count: 1, shipments: [shipment("b")] },
        stuck: { count: 3, shipments: [shipment("a"), shipment("b"), shipment("c")] },
      },
      2,
    );
    expect(result.map(({ shipmentId }) => shipmentId)).toEqual(["b", "a"]);
  });
});
