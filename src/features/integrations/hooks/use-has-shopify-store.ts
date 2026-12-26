import { useChannelAccess } from "@/features/integrations/hooks/use-channel-access";
import { useChannels } from "@/features/integrations/hooks/use-channels";
import { shopifyPlansUrl } from "@/features/integrations/lib/config";

export function useHasShopifyStore() {
  const { canRead, isLoading: accessLoading } = useChannelAccess();
  const channelsQuery = useChannels({ platform: "SHOPIFY", size: 20 }, { enabled: canRead });
  const store = channelsQuery.data?.content.find((channel) => channel.enabled);

  return {
    hasShopifyStore: store !== undefined,
    shopifyPlansUrl: shopifyPlansUrl(store?.storeDomain),
    isLoading: accessLoading || (canRead && channelsQuery.isLoading),
  };
}
