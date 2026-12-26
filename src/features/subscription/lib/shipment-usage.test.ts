import { describe, expect, it } from "vitest";
import { getShipmentUsage } from "@/features/subscription/lib/shipment-usage";

const quota = (used: number, limit: number) => ({
  used,
  limit,
  remaining: Math.max(limit - used, 0),
  resetsAt: null,
});

describe("getShipmentUsage", () => {
  it("reports the share used", () => {
    expect(getShipmentUsage(quota(12, 50))).toEqual({
      unlimited: false,
      used: 12,
      limit: 50,
      percent: 24,
      level: "normal",
    });
  });

  it("warns from 80%", () => {
    expect(getShipmentUsage(quota(39, 50))).toMatchObject({ level: "normal" });
    expect(getShipmentUsage(quota(40, 50))).toMatchObject({ level: "warning", percent: 80 });
  });

  it("is full when nothing is left, and caps the bar at 100%", () => {
    expect(getShipmentUsage(quota(50, 50))).toMatchObject({ level: "full", percent: 100 });
    expect(getShipmentUsage({ used: 60, limit: 50, remaining: 0, resetsAt: null })).toMatchObject({
      level: "full",
      percent: 100,
    });
  });

  it("treats the unlimited tier as unlimited", () => {
    expect(getShipmentUsage(quota(3000, 999999))).toEqual({ unlimited: true });
  });

  it("treats a zero limit as full", () => {
    expect(getShipmentUsage(quota(0, 0))).toMatchObject({ level: "full", percent: 100 });
  });
});
