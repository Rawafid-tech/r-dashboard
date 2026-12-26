import { describe, expect, it } from "vitest";
import { runningTotals } from "@/features/dashboard/lib/daily-series";
import {
  formatDuration,
  formatRate,
  rateChange,
  relativeChange,
} from "@/features/dashboard/lib/format";
import {
  addDays,
  previousRange,
  readStatsPeriod,
  resolveRange,
} from "@/features/dashboard/lib/period";

const TODAY = "2026-12-26";
const NO_CUSTOM = { from: "", lastDay: "" };

describe("resolveRange", () => {
  it("includes today and ends the day after it", () => {
    expect(resolveRange("7d", TODAY, NO_CUSTOM)).toEqual({ from: "2026-12-20", to: "2026-12-27" });
    expect(resolveRange("30d", TODAY, NO_CUSTOM)).toEqual({ from: "2026-11-27", to: "2026-12-27" });
    expect(resolveRange("month", TODAY, NO_CUSTOM)).toEqual({ from: "2026-12-01", to: "2026-12-27" });
  });

  it("includes the last day of a custom range", () => {
    expect(resolveRange("custom", TODAY, { from: "2026-12-05", lastDay: "2026-12-05" })).toEqual({
      from: "2026-12-05",
      to: "2026-12-06",
    });
  });

  it("refuses a missing, reversed, future, too long or impossible range", () => {
    for (const custom of [
      NO_CUSTOM,
      { from: "2026-12-05", lastDay: "" },
      { from: "2026-12-06", lastDay: "2026-12-05" },
      { from: "2026-12-20", lastDay: "2026-12-27" },
      { from: "2025-12-25", lastDay: "2026-12-26" },
      { from: "2026-02-30", lastDay: "2026-03-05" },
    ]) {
      expect(resolveRange("custom", TODAY, custom)).toBeNull();
    }
  });

  it("accepts the longest range the API allows", () => {
    const from = addDays(TODAY, -365);
    expect(resolveRange("custom", TODAY, { from, lastDay: TODAY })).toEqual({ from, to: "2026-12-27" });
  });
});

describe("previousRange", () => {
  it("takes the same number of days just before the range", () => {
    expect(previousRange("7d", { from: "2026-12-20", to: "2026-12-27" })).toEqual({
      from: "2026-12-13",
      to: "2026-12-20",
    });
  });

  it("compares this month with the same days of last month", () => {
    expect(previousRange("month", { from: "2026-12-01", to: "2026-12-27" })).toEqual({
      from: "2026-11-01",
      to: "2026-11-27",
    });
    expect(previousRange("month", { from: "2027-01-01", to: "2027-01-02" })).toEqual({
      from: "2026-12-01",
      to: "2026-12-02",
    });
  });

  it("stops at the end of a shorter month", () => {
    expect(previousRange("month", { from: "2027-03-01", to: "2027-04-01" })).toEqual({
      from: "2027-02-01",
      to: "2027-03-01",
    });
  });
});

describe("readStatsPeriod", () => {
  it("falls back to 30 days for an unknown value", () => {
    expect(readStatsPeriod("month")).toBe("month");
    expect(readStatsPeriod("year")).toBe("30d");
    expect(readStatsPeriod(null)).toBe("30d");
  });
});

describe("changes", () => {
  it("compares counts by percentage", () => {
    expect(relativeChange(15, 10)).toEqual({ direction: "up", size: 0.5 });
    expect(relativeChange(0, 10)).toEqual({ direction: "down", size: 1 });
    expect(relativeChange(10, 10)).toEqual({ direction: "same", size: 0 });
    expect(relativeChange(5, 0)).toBeNull();
  });

  it("compares rates by points", () => {
    expect(rateChange(0.8, 0.9)).toEqual({ direction: "down", size: 0.1 });
    expect(rateChange(0.8, null)).toBeNull();
  });
});

describe("formatting", () => {
  it("shows a dash when there is no figure", () => {
    expect(formatRate(null, "en-US")).toBe("—");
    expect(formatDuration(null, "en-US")).toBe("—");
  });

  it("switches from hours to days at two days", () => {
    expect(formatDuration(26.4, "en-US")).toBe("26.4 hours");
    expect(formatDuration(60, "en-US")).toBe("2.5 days");
  });
});

describe("runningTotals", () => {
  it("adds each day to the days before it and leaves the input as it was", () => {
    const days = [
      { date: "2026-12-01", orders: 2, delivered: 0, returned: 0 },
      { date: "2026-12-02", orders: 0, delivered: 1, returned: 0 },
      { date: "2026-12-03", orders: 3, delivered: 1, returned: 1 },
    ];
    const totals = runningTotals(days);
    expect(totals.map(({ orders }) => orders)).toEqual([2, 2, 5]);
    expect(totals.map(({ delivered }) => delivered)).toEqual([0, 1, 2]);
    expect(totals.map(({ returned }) => returned)).toEqual([0, 0, 1]);
    expect(days[2]?.orders).toBe(3);
  });
});
