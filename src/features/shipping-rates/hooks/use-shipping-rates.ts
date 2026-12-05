import { useQuery } from "@tanstack/react-query";
import { getShippingRates } from "@/features/shipping-rates/api/shipping-rates.api";
import { shippingRateKeys } from "@/features/shipping-rates/hooks/query-keys";

export function useShippingRates(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: shippingRateKeys.lists(),
    queryFn: ({ signal }) => getShippingRates(signal),
    enabled: options.enabled ?? true,
  });
}
