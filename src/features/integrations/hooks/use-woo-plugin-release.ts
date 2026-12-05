import { useQuery } from "@tanstack/react-query";
import { INTEGRATIONS_SERVER_URL } from "@/features/integrations/lib/config";
import type { WooPluginRelease } from "@/features/integrations/types";

/** The latest WooCommerce plugin release (public, no Rawafid sign-in), or null when none is published. */
export function useWooPluginRelease() {
  return useQuery({
    queryKey: ["integrations", "woo-plugin-release"],
    enabled: INTEGRATIONS_SERVER_URL !== "",
    staleTime: 10 * 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }): Promise<WooPluginRelease | null> => {
      const response = await fetch(`${INTEGRATIONS_SERVER_URL}/woo/plugin/info`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`Plugin info failed: ${response.status}`);
      return (await response.json()) as WooPluginRelease;
    },
  });
}
