import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { getSubscriptionErrorKey } from "@/features/subscription/lib/subscription-errors";

function apiError(status: number, body: Record<string, unknown>): AxiosError {
  const headers = new AxiosHeaders();
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", { headers }, null, {
    status,
    statusText: "",
    headers,
    config: { headers },
    data: { status, ...body },
  });
}

describe("getSubscriptionErrorKey", () => {
  it("prefers the error code, whatever language the detail is in", () => {
    expect(
      getSubscriptionErrorKey(
        apiError(409, { code: "INSUFFICIENT_WALLET_BALANCE", detail: "نص عربي غير معروف" }),
      ),
    ).toBe("insufficientBalance");
    expect(
      getSubscriptionErrorKey(apiError(400, { code: "PLAN_NOT_ASSIGNABLE", detail: "x" })),
    ).toBe("planNotAssignable");
  });

  it("falls back to the detail text when there is no known code", () => {
    expect(
      getSubscriptionErrorKey(apiError(409, { detail: "Insufficient wallet balance" })),
    ).toBe("insufficientBalance");
    expect(
      getSubscriptionErrorKey(apiError(409, { code: "SOMETHING_NEW", detail: "Company is already on this plan" })),
    ).toBe("alreadyOnPlan");
  });

  it("maps statuses without a code or known text", () => {
    expect(getSubscriptionErrorKey(apiError(403, { detail: "Forbidden" }))).toBe("ownerOnly");
    expect(getSubscriptionErrorKey(apiError(404, { detail: "Not found" }))).toBe("planNotFound");
    expect(getSubscriptionErrorKey(apiError(409, { detail: "Other" }))).toBe("generic");
    expect(getSubscriptionErrorKey(new Error("offline"))).toBe("generic");
  });
});
