import { describe, expect, it } from "vitest";
import {
  canCancelShipment,
  canPrintShipmentLabel,
  cancelsWithCarrierOnly,
  statusesForTab,
} from "@/features/shipments/lib/shipment-actions";
import type { Shipment, ShipmentStatus } from "@/features/shipments/types";
import type { CarrierCapabilities } from "@/shared/types/carrier-capabilities";

const turboCapabilities: CarrierCapabilities = {
  labels: false,
  cancel: false,
  tracking: true,
  returns: false,
  exchanges: false,
  refunds: false,
};

function shipment(
  status: ShipmentStatus,
  capabilities?: Partial<CarrierCapabilities>,
): Pick<Shipment, "status" | "kind" | "connection"> {
  return {
    status,
    kind: "DELIVERY",
    connection: { capabilities } as Shipment["connection"],
  };
}

describe("cancelsWithCarrierOnly", () => {
  it("is true for a booked shipment whose carrier can't cancel", () => {
    expect(cancelsWithCarrierOnly(shipment("BOOKED", turboCapabilities))).toBe(true);
  });

  it("is false when the carrier can cancel, or capabilities are unknown", () => {
    expect(cancelsWithCarrierOnly(shipment("BOOKED", { cancel: true }))).toBe(false);
    expect(cancelsWithCarrierOnly(shipment("BOOKED"))).toBe(false);
  });

  it("is false once the shipment is past booking", () => {
    expect(cancelsWithCarrierOnly(shipment("IN_TRANSIT", turboCapabilities))).toBe(false);
    expect(cancelsWithCarrierOnly(shipment("CANCELLED", turboCapabilities))).toBe(false);
  });
});

describe("out for delivery", () => {
  it("counts as currently shipping", () => {
    expect(statusesForTab("CURRENTLY_SHIPPING")).toEqual(["IN_TRANSIT", "OUT_FOR_DELIVERY", "RETURNING"]);
  });

  it("cannot be cancelled, like in transit, but still prints a label", () => {
    const capabilities = { ...turboCapabilities, cancel: true, labels: true };
    expect(canCancelShipment(shipment("OUT_FOR_DELIVERY", capabilities))).toBe(false);
    expect(cancelsWithCarrierOnly(shipment("OUT_FOR_DELIVERY", turboCapabilities))).toBe(false);
    expect(canPrintShipmentLabel(shipment("OUT_FOR_DELIVERY", capabilities))).toBe(true);
  });
});
