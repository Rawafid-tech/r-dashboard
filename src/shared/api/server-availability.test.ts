import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { shouldRetry } from "@/shared/api/query-client";
import {
  isServerUnavailable,
  retryDelay,
  SERVER_UNAVAILABLE_RETRIES,
} from "@/shared/api/server-availability";

function httpError(status: number, data: unknown = "") {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: "", headers: {}, config } as AxiosResponse;
  return new AxiosError("failed", undefined, config, null, response);
}

describe("isServerUnavailable", () => {
  it("is true when the gateway answers because the API is down", () => {
    expect(isServerUnavailable(httpError(502))).toBe(true);
    expect(isServerUnavailable(httpError(503, "Service Unavailable"))).toBe(true);
    expect(isServerUnavailable(httpError(504, "<html></html>"))).toBe(true);
    expect(isServerUnavailable(httpError(502, { error: { code: "502" } }))).toBe(true);
  });

  it("is false when the API itself reports a carrier or payment failure", () => {
    expect(isServerUnavailable(httpError(502, { status: 502, detail: "Bosta" }))).toBe(false);
  });

  it("is false for other failures", () => {
    expect(isServerUnavailable(httpError(500))).toBe(false);
    expect(isServerUnavailable(httpError(404))).toBe(false);
    expect(isServerUnavailable(new AxiosError("Network Error"))).toBe(false);
    expect(isServerUnavailable(new Error("other"))).toBe(false);
  });
});

describe("retry policy", () => {
  it("waits longer than a deploy restart before giving up", () => {
    const error = httpError(502);
    let total = 0;
    let attempt = 0;
    while (shouldRetry(attempt, error)) {
      total += retryDelay(attempt, error);
      attempt += 1;
    }
    expect(attempt).toBe(SERVER_UNAVAILABLE_RETRIES);
    expect(total).toBeGreaterThanOrEqual(115_000);
    expect(total).toBeLessThanOrEqual(130_000);
  });

  it("keeps one retry for server errors and none for client errors", () => {
    expect(shouldRetry(0, httpError(500))).toBe(true);
    expect(shouldRetry(1, httpError(500))).toBe(false);
    expect(shouldRetry(0, httpError(404))).toBe(false);
  });
});
