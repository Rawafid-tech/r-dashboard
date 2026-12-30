import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it, vi } from "vitest";
import { applyOrderFormError, applyZodIssues } from "@/features/orders/lib/order-form";
import { createOrderStep2Schema, EMPTY_ORDER_FORM_VALUES } from "@/features/orders/schema";

function apiError(status: number, data: Record<string, unknown>) {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: "", headers: {}, config } as AxiosResponse;
  return new AxiosError("failed", undefined, config, null, response);
}

describe("applyOrderFormError", () => {
  it("reports errors that all have a field as shown on the form", () => {
    const setError = vi.fn();
    const error = apiError(400, {
      detail: "Validation failed",
      errors: [{ name: "packages[0].lengthCm", reason: "too long" }],
    });

    expect(applyOrderFormError(error, setError)).toBe(true);
    expect(setError).toHaveBeenCalledWith("packages.0.lengthCm", {
      type: "server",
      message: "too long",
    });
  });

  it("asks for a general message when an error has no field", () => {
    const error = apiError(400, {
      detail: "Validation failed",
      errors: [{ name: "somethingElse", reason: "bad" }],
    });

    expect(applyOrderFormError(error, vi.fn())).toBe(false);
    expect(applyOrderFormError(apiError(422, { detail: "Not allowed" }), vi.fn())).toBe(false);
  });
});

describe("applyZodIssues", () => {
  it("sets one message per field for an empty box", () => {
    const t = ((key: string) => key) as unknown as Parameters<typeof createOrderStep2Schema>[0];
    const result = createOrderStep2Schema(t).safeParse({
      ...EMPTY_ORDER_FORM_VALUES,
      orderValue: "100",
      packages: [{ boxName: "", lengthCm: "", widthCm: "", heightCm: "", weightKg: "" }],
    });
    const setError = vi.fn();
    if (!result.success) applyZodIssues(result.error, setError);

    expect(setError.mock.calls.map(([path]) => path)).toEqual([
      "packages.0.lengthCm",
      "packages.0.widthCm",
      "packages.0.heightCm",
      "packages.0.weightKg",
    ]);
  });
});
