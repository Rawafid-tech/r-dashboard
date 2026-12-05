import { describe, expect, it } from "vitest";
import type { CarrierConnection } from "@/features/shipping-partners/types";
import {
  hasCoverageGap,
  mergeConnectionsWithCards,
} from "@/features/shipping-rates/lib/shipping-rates-rows";
import type { RateCardSummary } from "@/features/shipping-rates/types";

function connection(id: string, name: string, active = true): CarrierConnection {
  return {
    id,
    carrier: { code: "bosta", nameEn: "Bosta", nameAr: "بوسطة", logoUrl: null },
    name,
    active,
    credentialHint: null,
    options: {},
    verifiedAt: null,
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
  };
}

function card(id: string, governoratesCount = 27): RateCardSummary {
  return {
    connection: {
      id,
      name: `Card ${id}`,
      carrierCode: "aramex",
      carrierNameEn: "Aramex",
      carrierNameAr: "أرامكس",
      carrierLogoUrl: "logo.png",
      active: false,
    },
    currency: "EGP",
    includedKg: 3,
    zonesCount: 3,
    governoratesCount,
    updatedAt: "2026-12-05T10:00:00Z",
  };
}

describe("mergeConnectionsWithCards", () => {
  it("gives one row per connection and marks those with a card", () => {
    const rows = mergeConnectionsWithCards(
      [connection("a", "Main"), connection("b", "Backup", false)],
      [card("b")],
    );
    expect(rows.map((row) => [row.connectionId, row.connectionName, row.card !== null])).toEqual([
      ["a", "Main", false],
      ["b", "Backup", true],
    ]);
    expect(rows[1]).toMatchObject({ carrierCode: "bosta", active: false });
  });

  it("leaves out a card whose connection was removed", () => {
    const rows = mergeConnectionsWithCards([connection("a", "Main")], [card("z")]);
    expect(rows.map((row) => row.connectionId)).toEqual(["a"]);
  });

  it("keeps a card whose connection is past the loaded page", () => {
    const rows = mergeConnectionsWithCards([connection("a", "Main")], [card("z")], {
      connectionsComplete: false,
    });
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({
      connectionId: "z",
      connectionName: "Card z",
      carrierCode: "aramex",
      carrierLogoUrl: "logo.png",
      active: false,
    });
  });
});

describe("hasCoverageGap", () => {
  it("warns only for a card covering fewer governorates than the country has", () => {
    expect(hasCoverageGap(card("a", 25), 27)).toBe(true);
    expect(hasCoverageGap(card("a", 27), 27)).toBe(false);
    expect(hasCoverageGap(null, 27)).toBe(false);
  });
});
