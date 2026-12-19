import { parseApiError } from "@/shared/api/error-handler";

export type ConnectFailure =
  | { kind: "blocked"; detail: string }
  | { kind: "restart"; detail: string }
  | { kind: "noAccess"; detail: string }
  | { kind: "other"; detail: string };

const BLOCKING_CODES = new Set([
  "integration.connect.unknownClient",
  "integration.connect.redirectMismatch",
]);

const RESTART_CODES = new Set([
  "integration.connect.badChallenge",
  "integration.connect.storeInvalid",
]);

export function classifyConnectError(error: unknown): ConnectFailure {
  const { status, code, detail } = parseApiError(error);

  if (code && BLOCKING_CODES.has(code)) return { kind: "blocked", detail };
  if (code && RESTART_CODES.has(code)) return { kind: "restart", detail };
  if (status === 403 && (!code || code === "integration.channel.keyExceedsYourAccess")) {
    return { kind: "noAccess", detail };
  }
  return { kind: "other", detail };
}
