import type { ConnectRequest } from "@/features/integrations/types";

export function readConnectRequest(search: string): ConnectRequest | null {
  const params = new URLSearchParams(search);
  const request: ConnectRequest = {
    clientId: params.get("client_id") ?? "",
    redirectUri: params.get("redirect_uri") ?? "",
    state: params.get("state") ?? "",
    codeChallenge: params.get("code_challenge") ?? "",
    codeChallengeMethod: params.get("code_challenge_method") ?? "",
    store: params.get("store") ?? "",
  };

  const complete = Object.values(request).every((value) => value.length > 0);
  return complete ? request : null;
}

export function buildCancelUrl(redirectUri: string, state: string): string {
  const separator = redirectUri.includes("?") ? "&" : "?";
  return `${redirectUri}${separator}error=access_denied&state=${encodeURIComponent(state)}`;
}

export function isNavigableUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
