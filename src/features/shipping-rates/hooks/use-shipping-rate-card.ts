import { useQuery } from "@tanstack/react-query";
import { getShippingRateCard } from "@/features/shipping-rates/api/shipping-rates.api";
import { shippingRateKeys } from "@/features/shipping-rates/hooks/query-keys";

/** The connection's card; `data` is `null` when it has none yet. */
export function useShippingRateCard(
  connectionId: string | null,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: shippingRateKeys.detail(connectionId ?? ""),
    queryFn: ({ signal }) => getShippingRateCard(connectionId!, signal),
    enabled: (options.enabled ?? true) && Boolean(connectionId),
    // Always edit the latest card (a stale copy would replace newer zones on save): drop it once
    // the editor closes, and never refresh it under the merchant's typing.
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}
