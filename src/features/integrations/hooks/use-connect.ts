import { useMutation, useQuery } from "@tanstack/react-query";
import { authorizeConnect, getConnectClient } from "@/features/integrations/api/connect.api";
import type { ConnectRequest } from "@/features/integrations/types";
import { isApiError } from "@/shared/api/error-handler";
import { shouldRetry } from "@/shared/api/query-client";
import { isServerUnavailable } from "@/shared/api/server-availability";

export function useConnectClient(request: ConnectRequest | null) {
  return useQuery({
    queryKey: ["connect-client", request?.clientId, request?.redirectUri],
    queryFn: ({ signal }) => getConnectClient(request!.clientId, request!.redirectUri, signal),
    enabled: request !== null,
    staleTime: Infinity,
    retry: (failureCount, error) =>
      isServerUnavailable(error)
        ? shouldRetry(failureCount, error)
        : !isApiError(error, 400) && failureCount < 2,
  });
}

export function useAuthorizeConnect() {
  return useMutation({
    mutationFn: (request: ConnectRequest) => authorizeConnect(request),
  });
}
