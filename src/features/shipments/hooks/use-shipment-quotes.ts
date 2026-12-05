import { useQuery } from "@tanstack/react-query";
import { getShipmentQuotes } from "@/features/shipments/api/shipments.api";
import { shipmentKeys } from "@/features/shipments/hooks/query-keys";

/** Rate card prices for one order across the merchant's companies. */
export function useShipmentQuotes(
  orderId: string | null | undefined,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: shipmentKeys.quotes(orderId ?? ""),
    queryFn: ({ signal }) => getShipmentQuotes(orderId!, signal),
    enabled: Boolean(orderId) && (options.enabled ?? true),
    staleTime: 30_000,
    retry: false,
  });
}
