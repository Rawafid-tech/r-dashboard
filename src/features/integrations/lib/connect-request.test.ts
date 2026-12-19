import { describe, expect, it } from "vitest";
import {
  buildCancelUrl,
  isNavigableUrl,
  readConnectRequest,
} from "@/features/integrations/lib/connect-request";

const QUERY =
  "?client_id=shopify-app&redirect_uri=https%3A%2F%2Fapps.rawafid.site%2Frawafid%2Fcallback" +
  "&state=a%2Bb%20c&code_challenge=abc_123-XYZ&code_challenge_method=S256&store=my-store.myshopify.com";

describe("readConnectRequest", () => {
  it("reads every parameter, decoded once and otherwise untouched", () => {
    expect(readConnectRequest(QUERY)).toEqual({
      clientId: "shopify-app",
      redirectUri: "https://apps.rawafid.site/rawafid/callback",
      state: "a+b c",
      codeChallenge: "abc_123-XYZ",
      codeChallengeMethod: "S256",
      store: "my-store.myshopify.com",
    });
  });

  it("returns null when a parameter is missing or empty", () => {
    expect(readConnectRequest(QUERY.replace("&state=a%2Bb%20c", ""))).toBeNull();
    expect(readConnectRequest(QUERY.replace("store=my-store.myshopify.com", "store="))).toBeNull();
    expect(readConnectRequest("")).toBeNull();
  });
});

describe("buildCancelUrl", () => {
  it("adds the error and the encoded state", () => {
    expect(buildCancelUrl("https://app.example/cb", "a+b c")).toBe(
      "https://app.example/cb?error=access_denied&state=a%2Bb%20c",
    );
  });

  it("uses & when the redirect URI already has a query", () => {
    expect(buildCancelUrl("https://app.example/cb?x=1", "s")).toBe(
      "https://app.example/cb?x=1&error=access_denied&state=s",
    );
  });
});

describe("isNavigableUrl", () => {
  it("allows http and https only", () => {
    expect(isNavigableUrl("https://app.example/cb?code=1")).toBe(true);
    expect(isNavigableUrl("http://localhost:3000/cb")).toBe(true);
    expect(isNavigableUrl("javascript:alert(1)")).toBe(false);
    expect(isNavigableUrl("not a url")).toBe(false);
  });
});
