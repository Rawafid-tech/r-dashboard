import { describe, expect, it } from "vitest";
import { zonedDateOf, zonedDayStart, zonedNextDayStart } from "@/shared/lib/zoned-date";

describe("zoned dates in Cairo", () => {
  it("starts a winter day at 22:00 UTC the day before", () => {
    expect(zonedDayStart("2026-01-15")).toBe("2026-01-14T22:00:00.000Z");
    expect(zonedNextDayStart("2026-01-15")).toBe("2026-01-15T22:00:00.000Z");
  });

  it("starts a summer day at 21:00 UTC the day before", () => {
    expect(zonedDayStart("2026-07-15")).toBe("2026-07-14T21:00:00.000Z");
  });

  it("handles the spring change, when midnight does not exist", () => {
    const start = zonedDayStart("2026-04-24");
    expect(zonedDateOf(start)).toBe("2026-04-24");
    expect(zonedDateOf(new Date(new Date(start).getTime() - 1).toISOString())).toBe("2026-04-23");
  });

  it("handles the autumn change, when an hour repeats", () => {
    const start = zonedDayStart("2026-10-30");
    expect(zonedDateOf(start)).toBe("2026-10-30");
    expect(zonedDateOf(new Date(new Date(start).getTime() - 1).toISOString())).toBe("2026-10-29");
    expect(zonedNextDayStart("2026-10-29")).toBe(start);
  });

  it("rolls over months and years", () => {
    expect(zonedNextDayStart("2026-12-31")).toBe("2026-12-31T22:00:00.000Z");
  });

  it("returns an empty string for invalid input", () => {
    expect(zonedDayStart("2026-02-30")).toBe("");
    expect(zonedDayStart("15/01/2026")).toBe("");
    expect(zonedDateOf("not a date")).toBe("");
  });

  it("reads the Cairo calendar day of an instant", () => {
    expect(zonedDateOf("2026-01-14T22:30:00Z")).toBe("2026-01-15");
    expect(zonedDateOf("2026-01-14T21:30:00Z")).toBe("2026-01-14");
  });
});
