import { useChannelAccess } from "@/features/integrations/hooks/use-channel-access";
import { useChannels } from "@/features/integrations/hooks/use-channels";

export function useHasShopifyStore() {
  const { canRead, isLoading: accessLoading } = useChannelAccess();
  const channelsQuery = useChannels({ platform: "SHOPIFY", size: 1 }, { enabled: canRead });

  return {
    hasShopifyStore: (channelsQuery.data?.totalElements ?? 0) > 0,
    isLoading: accessLoading || (canRead && channelsQuery.isLoading),
  };
}
