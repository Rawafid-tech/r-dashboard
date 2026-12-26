import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import {
  getAutoRenewErrorKey,
  getSubscriptionErrorKey,
} from "@/features/subscription/lib/subscription-errors";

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
  it.each([
    [409, "subscription.alreadyOnThisPlan", "alreadyOnPlan"],
    [409, "subscription.concurrentChange", "changeInProgress"],
    [409, "wallet.insufficientBalance", "insufficientBalance"],
    [404, "plan.notFound", "planNotFound"],
    [400, "subscription.tierNotFound", "invalidTier"],
    [400, "subscription.planNotAssignable", "planNotAssignable"],
    [404, "subscription.noActiveSubscription", "noActiveSubscription"],
    [409, "subscription.managedByShopify", "managedByShopify"],
  ])("maps %i %s to %s, whatever language the detail is in", (status, code, key) => {
    expect(getSubscriptionErrorKey(apiError(status, { code, detail: "نص عربي غير معروف" }))).toBe(key);
  });

  it("ignores the detail text and unknown codes", () => {
    expect(
      getSubscriptionErrorKey(apiError(409, { detail: "Insufficient wallet balance" })),
    ).toBe("generic");
    expect(
      getSubscriptionErrorKey(apiError(409, { code: "INSUFFICIENT_WALLET_BALANCE", detail: "x" })),
    ).toBe("generic");
    expect(getSubscriptionErrorKey(apiError(404, { code: "toString", detail: "x" }))).toBe(
      "generic",
    );
  });

  it("maps a 403 without a known code to ownerOnly", () => {
    expect(getSubscriptionErrorKey(apiError(403, { detail: "Forbidden" }))).toBe("ownerOnly");
  });

  it("falls back to generic for anything else", () => {
    expect(getSubscriptionErrorKey(apiError(404, { detail: "Not found" }))).toBe("generic");
    expect(getSubscriptionErrorKey(apiError(400, { errors: [{ field: "tier" }] }))).toBe("generic");
    expect(getSubscriptionErrorKey(new Error("offline"))).toBe("generic");
  });
});

describe("getAutoRenewErrorKey", () => {
  it.each([
    [404, "subscription.noActiveSubscription", "noActiveSubscription"],
    [409, "subscription.concurrentChange", "changeInProgress"],
    [409, "subscription.managedByShopify", "managedByShopify"],
  ])("keeps %i %s as %s", (status, code, key) => {
    expect(getAutoRenewErrorKey(apiError(status, { code, detail: "x" }))).toBe(key);
  });

  it("keeps ownerOnly for a 403", () => {
    expect(getAutoRenewErrorKey(apiError(403, { detail: "Forbidden" }))).toBe("ownerOnly");
  });

  it.each([
    [409, "subscription.alreadyOnThisPlan"],
    [409, "wallet.insufficientBalance"],
    [404, "plan.notFound"],
    [400, "subscription.tierNotFound"],
    [400, "subscription.planNotAssignable"],
  ])("shows the generic renewal error for %i %s", (status, code) => {
    expect(getAutoRenewErrorKey(apiError(status, { code, detail: "x" }))).toBe("generic");
  });
});
