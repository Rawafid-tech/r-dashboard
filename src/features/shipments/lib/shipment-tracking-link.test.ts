import { describe, expect, it } from "vitest";
import { shipmentTrackingUrl } from "./shipment-tracking-link";

describe("shipmentTrackingUrl", () => {
  it("returns the link Rawafid sent", () => {
    expect(
      shipmentTrackingUrl({ trackingUrl: "https://dash.example/track/k3v9x0q2m7c4t8b1w6zr" }),
    ).toBe("https://dash.example/track/k3v9x0q2m7c4t8b1w6zr");
  });

  it("is null when there is no link", () => {
    expect(shipmentTrackingUrl({})).toBeNull();
    expect(shipmentTrackingUrl({ trackingUrl: null })).toBeNull();
    expect(shipmentTrackingUrl({ trackingUrl: "  " })).toBeNull();
  });

  it("refuses anything that is not a web address", () => {
    expect(shipmentTrackingUrl({ trackingUrl: "javascript:alert(1)" })).toBeNull();
    expect(shipmentTrackingUrl({ trackingUrl: "not a url" })).toBeNull();
  });
});
