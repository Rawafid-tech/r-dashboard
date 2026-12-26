import { describe, expect, it } from "vitest";
import { shopifyPlansUrl } from "@/features/integrations/lib/config";

describe("shopifyPlansUrl", () => {
  it("opens the app's plan page in the store's admin", () => {
    expect(shopifyPlansUrl("rawafid-test.myshopify.com")).toBe(
      "https://admin.shopify.com/store/rawafid-test/charges/rawafid-shipping-2/pricing_plans",
    );
  });

  it("accepts a domain with spaces or capitals", () => {
    expect(shopifyPlansUrl("  My-Store.MyShopify.com ")).toBe(
      "https://admin.shopify.com/store/my-store/charges/rawafid-shipping-2/pricing_plans",
    );
  });

  it.each([null, undefined, "", "shop.example.com", ".myshopify.com", "a/b.myshopify.com"])(
    "returns null for %j",
    (domain) => {
      expect(shopifyPlansUrl(domain)).toBeNull();
    },
  );
});
