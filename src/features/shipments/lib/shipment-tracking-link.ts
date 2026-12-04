import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import type { Shipment } from "@/features/shipments/types";

/**
 * The shipment's public tracking page (`trackingUrl`, docs/2026-11-21-public-tracking-page.md),
 * or null when Rawafid sent none or it is not an http(s) address.
 */
export function shipmentTrackingUrl(
  shipment: Pick<Shipment, "trackingUrl">,
): string | null {
  const value = shipment.trackingUrl?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function openTrackingPage(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Copies a tracking link and confirms it with a toast. */
export function useCopyTrackingLink() {
  const { t } = useTranslation("shipments");
  return useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        toast.success(t("trackingLink.copied"));
      } catch {
        toast.error(t("trackingLink.copyFailed"));
      }
    },
    [t],
  );
}
