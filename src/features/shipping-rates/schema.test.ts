import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import { createRateCardFormSchema, type RateCardFormValues } from "@/features/shipping-rates/schema";

const t = ((key: string) => key) as unknown as TFunction<"shippingRates">;
const schema = createRateCardFormSchema(t);

function valid(overrides: Partial<RateCardFormValues> = {}): RateCardFormValues {
  return {
    includedKg: "3",
    codFeePercent: "1",
    codFeeMin: "5",
    zones: [
      { name: "Cairo", price: "60", extraKgPrice: "10", returnPrice: "30", governorateIds: ["cairo"] },
    ],
    ...overrides,
  };
}

function issues(values: RateCardFormValues): Record<string, string> {
  const result = schema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

describe("createRateCardFormSchema", () => {
  it("accepts the doc's example", () => {
    expect(issues(valid())).toEqual({});
  });

  it("keeps includedKg within 0.01–100 with two decimals", () => {
    expect(issues(valid({ includedKg: "" }))).toEqual({ includedKg: "form.validation.required" });
    expect(issues(valid({ includedKg: "0" }))).toEqual({ includedKg: "form.validation.range" });
    expect(issues(valid({ includedKg: "100.5" }))).toEqual({ includedKg: "form.validation.range" });
    expect(issues(valid({ includedKg: "2.555" }))).toEqual({ includedKg: "form.validation.decimals" });
    expect(issues(valid({ includedKg: "0.01" }))).toEqual({});
  });

  it("allows amounts from 0 to 100000 and an empty return price", () => {
    const zone = valid().zones[0]!;
    expect(issues(valid({ zones: [{ ...zone, price: "0", returnPrice: "" }] }))).toEqual({});
    expect(issues(valid({ zones: [{ ...zone, price: "100001" }] }))).toEqual({
      "zones.0.price": "form.validation.range",
    });
    expect(issues(valid({ zones: [{ ...zone, extraKgPrice: "abc" }] }))).toEqual({
      "zones.0.extraKgPrice": "form.validation.number",
    });
  });

  it("needs a percent for a minimum, but neither is required", () => {
    expect(issues(valid({ codFeePercent: "", codFeeMin: "" }))).toEqual({});
    expect(issues(valid({ codFeePercent: "", codFeeMin: "5" }))).toEqual({
      codFeeMin: "form.validation.codMinWithoutPercent",
    });
  });

  it("refuses two zones with one name and a governorate in two zones", () => {
    const zone = valid().zones[0]!;
    expect(
      issues(valid({ zones: [zone, { ...zone, name: "CAIRO " }] })),
    ).toEqual({
      "zones.0.name": "form.validation.zoneNameTwice",
      "zones.1.name": "form.validation.zoneNameTwice",
      "zones.0.governorateIds": "form.validation.governorateTwice",
      "zones.1.governorateIds": "form.validation.governorateTwice",
    });
  });

  it("needs at least one governorate in each zone", () => {
    const zone = valid().zones[0]!;
    expect(issues(valid({ zones: [{ ...zone, governorateIds: [] }] }))).toEqual({
      "zones.0.governorateIds": "form.validation.governoratesRequired",
    });
  });

  it("needs 1–30 zones with a 1–60 character name", () => {
    const zone = valid().zones[0]!;
    expect(issues(valid({ zones: [] }))).toEqual({ zones: "form.validation.zonesMin" });
    expect(
      Object.keys(
        issues(
          valid({
            zones: Array.from({ length: 31 }, (_, index) => ({
              ...zone,
              name: `Zone ${index}`,
              governorateIds: [`g${index}`],
            })),
          }),
        ),
      ),
    ).toEqual(["zones"]);
    expect(issues(valid({ zones: [{ ...zone, name: "x".repeat(61) }] }))).toEqual({
      "zones.0.name": "form.validation.zoneNameMax",
    });
  });
});
