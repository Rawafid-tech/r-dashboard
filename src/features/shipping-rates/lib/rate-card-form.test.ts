import { describe, expect, it } from "vitest";
import {
  findDuplicateZoneNameIndexes,
  findGovernoratesInSeveralZones,
  governorateCoverage,
  toRateCardFormValues,
  toRateCardPayload,
} from "@/features/shipping-rates/lib/rate-card-form";
import type { RateCardFormValues } from "@/features/shipping-rates/schema";

function zone(
  name: string,
  governorateIds: string[],
  overrides: Partial<RateCardFormValues["zones"][number]> = {},
): RateCardFormValues["zones"][number] {
  return { name, price: "60", extraKgPrice: "10", returnPrice: "", governorateIds, ...overrides };
}

describe("toRateCardPayload", () => {
  it("builds the PUT body the doc shows", () => {
    expect(
      toRateCardPayload({
        includedKg: "3",
        codFeePercent: "1",
        codFeeMin: "5",
        zones: [
          zone(" Cairo & Giza ", ["cairo", "giza"], { returnPrice: "30" }),
          zone("Upper Egypt", ["aswan"], { price: "90", extraKgPrice: "15" }),
        ],
      }),
    ).toEqual({
      includedKg: 3,
      codFeePercent: 1,
      codFeeMin: 5,
      zones: [
        { name: "Cairo & Giza", price: 60, extraKgPrice: 10, returnPrice: 30, governorateIds: ["cairo", "giza"] },
        { name: "Upper Egypt", price: 90, extraKgPrice: 15, returnPrice: null, governorateIds: ["aswan"] },
      ],
    });
  });

  it("reads Arabic digits and decimal commas", () => {
    const payload = toRateCardPayload({
      includedKg: "٢٫٥",
      codFeePercent: "1,5",
      codFeeMin: "",
      zones: [zone("القاهرة", ["cairo"], { price: "٦٠", extraKgPrice: "12.50" })],
    });
    expect(payload.includedKg).toBe(2.5);
    expect(payload.codFeePercent).toBe(1.5);
    expect(payload.codFeeMin).toBeNull();
    expect(payload.zones[0]).toMatchObject({ price: 60, extraKgPrice: 12.5 });
  });

  it("sends no fee and no minimum when the percent is empty", () => {
    const payload = toRateCardPayload({
      includedKg: "3",
      codFeePercent: "  ",
      codFeeMin: "5",
      zones: [zone("All", ["cairo"])],
    });
    expect(payload.codFeePercent).toBeNull();
    expect(payload.codFeeMin).toBeNull();
  });

  it("keeps a zero price and drops repeated governorate ids", () => {
    const payload = toRateCardPayload({
      includedKg: "1",
      codFeePercent: "0",
      codFeeMin: "0",
      zones: [zone("Free", ["cairo", "cairo"], { price: "0", returnPrice: "0" })],
    });
    expect(payload.codFeePercent).toBe(0);
    expect(payload.codFeeMin).toBe(0);
    expect(payload.zones[0]).toMatchObject({ price: 0, returnPrice: 0, governorateIds: ["cairo"] });
  });
});

describe("toRateCardFormValues", () => {
  it("gives an empty editor with one zone when there is no card", () => {
    expect(toRateCardFormValues(null)).toEqual({
      includedKg: "",
      codFeePercent: "",
      codFeeMin: "",
      zones: [{ name: "", price: "", extraKgPrice: "", returnPrice: "", governorateIds: [] }],
    });
  });

  it("fills the form from a saved card", () => {
    expect(
      toRateCardFormValues({
        currency: "EGP",
        includedKg: 3,
        codFeePercent: null,
        codFeeMin: null,
        zones: [
          {
            name: "Cairo",
            price: 60,
            extraKgPrice: 10,
            returnPrice: null,
            governorates: [{ id: "cairo", code: "EG-C", nameEn: "Cairo", nameAr: "القاهرة" }],
          },
        ],
      }),
    ).toEqual({
      includedKg: "3",
      codFeePercent: "",
      codFeeMin: "",
      zones: [
        { name: "Cairo", price: "60", extraKgPrice: "10", returnPrice: "", governorateIds: ["cairo"] },
      ],
    });
  });
});

describe("findDuplicateZoneNameIndexes", () => {
  it("marks every zone sharing a name, case and spaces ignored", () => {
    expect(
      findDuplicateZoneNameIndexes([
        { name: "Cairo" },
        { name: "Delta" },
        { name: " cairo " },
        { name: "" },
        { name: "" },
      ]),
    ).toEqual([0, 2]);
  });
});

describe("findGovernoratesInSeveralZones", () => {
  it("names the governorate and every zone holding it", () => {
    expect(
      findGovernoratesInSeveralZones([
        { governorateIds: ["cairo", "giza"] },
        { governorateIds: ["alex"] },
        { governorateIds: ["giza"] },
      ]),
    ).toEqual({ governorateIds: ["giza"], zoneIndexes: [0, 2] });
  });

  it("is empty when every governorate is in one zone", () => {
    expect(
      findGovernoratesInSeveralZones([{ governorateIds: ["cairo"] }, { governorateIds: ["giza"] }]),
    ).toEqual({ governorateIds: [], zoneIndexes: [] });
  });
});

describe("governorateCoverage", () => {
  const all = ["cairo", "giza", "alex", "aswan"];

  it("counts the governorates the zones price and lists the rest in order", () => {
    expect(
      governorateCoverage([{ governorateIds: ["giza", "cairo"] }, { governorateIds: [] }], all),
    ).toEqual({ covered: 2, total: 4, uncoveredIds: ["alex", "aswan"] });
  });

  it("ignores ids that are not in the governorate list", () => {
    expect(
      governorateCoverage([{ governorateIds: ["cairo", "gone"] }], all).covered,
    ).toBe(1);
  });

  it("reports full coverage", () => {
    expect(governorateCoverage([{ governorateIds: all }], all).uncoveredIds).toEqual([]);
  });
});
