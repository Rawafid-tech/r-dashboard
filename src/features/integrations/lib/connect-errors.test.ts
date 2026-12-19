import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { classifyConnectError } from "@/features/integrations/lib/connect-errors";

function apiError(status: number, body: Record<string, unknown>) {
  const error = new AxiosError("failed");
  error.response = {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { status, detail: "Server message", ...body },
  };
  return error;
}

describe("classifyConnectError", () => {
  it("blocks on an unknown client or a redirect mismatch", () => {
    expect(classifyConnectError(apiError(400, { code: "integration.connect.unknownClient" })).kind).toBe(
      "blocked",
    );
    expect(
      classifyConnectError(apiError(400, { code: "integration.connect.redirectMismatch" })).kind,
    ).toBe("blocked");
  });

  it("asks to start again on a bad challenge or store", () => {
    const failure = classifyConnectError(apiError(400, { code: "integration.connect.badChallenge" }));
    expect(failure).toEqual({ kind: "restart", detail: "Server message" });
    expect(classifyConnectError(apiError(400, { code: "integration.connect.storeInvalid" })).kind).toBe(
      "restart",
    );
  });

  it("treats a 403 without a code or for key access as missing access", () => {
    expect(classifyConnectError(apiError(403, {})).kind).toBe("noAccess");
    expect(
      classifyConnectError(apiError(403, { code: "integration.channel.keyExceedsYourAccess" })).kind,
    ).toBe("noAccess");
  });

  it("shows the server message for a company mismatch and anything else", () => {
    expect(classifyConnectError(apiError(403, { code: "integration.connect.companyMismatch" }))).toEqual({
      kind: "other",
      detail: "Server message",
    });
    expect(classifyConnectError(apiError(500, {})).kind).toBe("other");
  });
});
