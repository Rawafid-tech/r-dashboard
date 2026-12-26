import type { SubscriptionQuota } from "@/features/subscription/types";

const UNLIMITED_SHIPMENTS = 999999;
const WARNING_RATIO = 0.8;

export type ShipmentUsageLevel = "normal" | "warning" | "full";

export type ShipmentUsage =
  | { unlimited: true }
  | { unlimited: false; used: number; limit: number; percent: number; level: ShipmentUsageLevel };

export function getShipmentUsage(quota: SubscriptionQuota): ShipmentUsage {
  if (quota.limit >= UNLIMITED_SHIPMENTS) return { unlimited: true };

  const limit = Math.max(quota.limit, 0);
  const used = Math.max(quota.used, 0);
  const ratio = limit > 0 ? used / limit : 1;
  const level: ShipmentUsageLevel =
    quota.remaining <= 0 ? "full" : ratio >= WARNING_RATIO ? "warning" : "normal";

  return {
    unlimited: false,
    used,
    limit,
    percent: Math.min(100, Math.round(ratio * 100)),
    level,
  };
}
