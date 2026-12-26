import type { AttentionStats, FlaggedShipment } from "@/features/dashboard/types";

export function shipmentsToReview(
  { issues, stuck }: Pick<AttentionStats, "issues" | "stuck">,
  limit: number,
): FlaggedShipment[] {
  const unique = new Map<string, FlaggedShipment>();
  for (const shipment of [...issues.shipments, ...stuck.shipments]) {
    if (!unique.has(shipment.shipmentId)) unique.set(shipment.shipmentId, shipment);
  }
  return [...unique.values()].slice(0, limit);
}
