import type {
  ConnectAuthorizeResponse,
  ConnectClient,
  ConnectRequest,
} from "@/features/integrations/types";
import { apiClient } from "@/shared/api/client";

export async function getConnectClient(
  clientId: string,
  redirectUri: string,
  signal?: AbortSignal,
): Promise<ConnectClient> {
  const { data } = await apiClient.get<ConnectClient>("/api/public/connect/client", {
    params: { client_id: clientId, redirect_uri: redirectUri },
    signal,
  });
  return data;
}

export async function authorizeConnect(request: ConnectRequest): Promise<ConnectAuthorizeResponse> {
  const { data } = await apiClient.post<ConnectAuthorizeResponse>(
    "/api/integrations/connect/authorize",
    request,
  );
  return data;
}
