import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import {
  isCardNotFound,
  isChangedConcurrently,
  isConnectionNotFound,
  resolveRateCardError,
  toRateCardFieldPath,
} from "@/features/shipping-rates/lib/rate-card-errors";
import type { RateCardFormValues } from "@/features/shipping-rates/schema";

function apiError(status: number, data: Record<string, unknown>): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = {
    status,
    statusText: "",
    headers: {},
    config,
    data: { status, detail: "Server says no", ...data },
  } as AxiosResponse;
  return new AxiosError("Request failed", undefined, config, null, response);
}

const values: RateCardFormValues = {
  includedKg: "3",
  codFeePercent: "",
  codFeeMin: "5",
  zones: [
    { name: "Cairo", price: "60", extraKgPrice: "10", returnPrice: "", governorateIds: ["cairo"] },
    { name: "cairo", price: "70", extraKgPrice: "10", returnPrice: "", governorateIds: ["giza"] },
  ],
};

describe("rate card problem codes", () => {
  it("tells a missing card from a missing connection", () => {
    const noCard = apiError(404, { code: "rates.cardNotFound" });
    const noConnection = apiError(404, { code: "rates.connectionNotFound" });
    expect(isCardNotFound(noCard)).toBe(true);
    expect(isCardNotFound(noConnection)).toBe(false);
    expect(isConnectionNotFound(noConnection)).toBe(true);
  });

  it("reads a 404 without a code on a card as no card yet", () => {
    // What staging sends: only status, title and a localized detail.
    const bare = apiError(404, { title: "Not Found" });
    expect(isCardNotFound(bare)).toBe(true);
    expect(isCardNotFound(apiError(500, {}))).toBe(false);
    expect(resolveRateCardError(bare, values).kind).toBe("connectionNotFound");
  });

  it("recognises a concurrent save", () => {
    expect(isChangedConcurrently(apiError(409, { code: "rates.changedConcurrently" }))).toBe(true);
    expect(isChangedConcurrently(apiError(409, {}))).toBe(false);
  });
});

describe("resolveRateCardError", () => {
  it("puts codMinWithoutPercent on the minimum field", () => {
    expect(
      resolveRateCardError(
        apiError(422, { code: "rates.codMinWithoutPercent", detail: "Needs a percent" }),
        values,
      ),
    ).toEqual({
      kind: "validation",
      fieldErrors: [{ path: "codFeeMin", message: "Needs a percent" }],
      formMessage: null,
    });
  });

  it("marks both zones with one name", () => {
    const resolution = resolveRateCardError(
      apiError(422, { code: "rates.zoneNameTwice", detail: "Two zones are called Cairo" }),
      values,
    );
    expect(resolution.kind).toBe("validation");
    expect(resolution.fieldErrors.map((item) => item.path)).toEqual([
      "zones.0.name",
      "zones.1.name",
    ]);
    expect(resolution.formMessage).toBeNull();
  });

  it("shows governorateTwice above the form, since it names the governorate and both zones", () => {
    const resolution = resolveRateCardError(
      apiError(422, { code: "rates.governorateTwice", detail: "Giza is in Cairo and Delta" }),
      values,
    );
    expect(resolution).toEqual({
      kind: "validation",
      fieldErrors: [],
      formMessage: "Giza is in Cairo and Delta",
    });
  });

  it("shows governorateUnknown above the form", () => {
    expect(
      resolveRateCardError(apiError(422, { code: "rates.governorateUnknown" }), values).formMessage,
    ).toBe("Server says no");
  });

  it("asks for a reload on changedConcurrently", () => {
    expect(
      resolveRateCardError(apiError(409, { code: "rates.changedConcurrently" }), values).kind,
    ).toBe("conflict");
  });

  it("closes on connectionNotFound", () => {
    expect(
      resolveRateCardError(apiError(404, { code: "rates.connectionNotFound" }), values).kind,
    ).toBe("connectionNotFound");
  });

  it("maps 400 field errors onto the form and keeps the rest as a message", () => {
    const resolution = resolveRateCardError(
      apiError(400, {
        detail: "Request validation failed",
        errors: [
          { name: "includedKg", reason: "must be at most 100" },
          { name: "zones[1].price", reason: "must be at least 0" },
          { name: "zones[0].governorateIds[0]", reason: "must not be null" },
          { name: "somethingElse", reason: "is odd" },
        ],
      }),
      values,
    );
    expect(resolution).toEqual({
      kind: "validation",
      fieldErrors: [
        { path: "includedKg", message: "must be at most 100" },
        { path: "zones.1.price", message: "must be at least 0" },
        { path: "zones.0.governorateIds", message: "must not be null" },
      ],
      formMessage: "is odd",
    });
  });

  it("falls back to the detail when a 400 names no known field", () => {
    expect(
      resolveRateCardError(
        apiError(400, { errors: [{ name: "zones", reason: "size must be between 1 and 30" }] }),
        values,
      ),
    ).toEqual({ kind: "validation", fieldErrors: [], formMessage: "Server says no" });
  });

  it("leaves other failures to a toast", () => {
    expect(resolveRateCardError(apiError(500, {}), values).kind).toBe("other");
    expect(resolveRateCardError(new Error("offline"), values).kind).toBe("other");
  });
});

describe("toRateCardFieldPath", () => {
  it("ignores zones the form does not have", () => {
    expect(toRateCardFieldPath("zones[5].name", 2)).toBeNull();
    expect(toRateCardFieldPath("zones[1].extraKgPrice", 2)).toBe("zones.1.extraKgPrice");
    expect(toRateCardFieldPath("codFeePercent", 2)).toBe("codFeePercent");
  });
});
