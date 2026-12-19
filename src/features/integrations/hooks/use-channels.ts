import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getChannels } from "@/features/integrations/api/channels.api";
import type { ChannelsListParams } from "@/features/integrations/types";

export const channelKeys = {
  all: ["integration-channels"] as const,
  lists: () => [...channelKeys.all, "list"] as const,
  list: (params: ChannelsListParams) => [...channelKeys.lists(), params] as const,
};

export function useChannels(params: ChannelsListParams, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: channelKeys.list(params),
    queryFn: ({ signal }) => getChannels(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}
