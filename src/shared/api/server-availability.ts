import { AxiosError } from "axios";

const GATEWAY_STATUSES = [502, 503, 504];
const MAX_RETRY_DELAY_MS = 5_000;

export const SERVER_UNAVAILABLE_RETRIES = 26;

export function isServerUnavailable(error: unknown): boolean {
  if (!(error instanceof AxiosError) || !error.response) return false;
  const { status, data } = error.response;
  const answeredByApi = typeof data === "object" && data !== null && "status" in data;
  return GATEWAY_STATUSES.includes(status) && !answeredByApi;
}

export function retryDelay(attempt: number, error: unknown): number {
  const delay = 1_000 * 2 ** attempt;
  return Math.min(delay, isServerUnavailable(error) ? MAX_RETRY_DELAY_MS : 30_000);
}
