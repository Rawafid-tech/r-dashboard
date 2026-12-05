import type { CarrierConnection } from "@/features/shipping-partners/types";
import type {
  RateCardConnection,
  RateCardSummary,
  ShippingRatesRow,
} from "@/features/shipping-rates/types";

function rowFromCardConnection(
  connection: RateCardConnection,
  card: RateCardSummary | null,
): ShippingRatesRow {
  return {
    connectionId: connection.id,
    connectionName: connection.name,
    carrierCode: connection.carrierCode,
    carrierNameEn: connection.carrierNameEn,
    carrierNameAr: connection.carrierNameAr,
    carrierLogoUrl: connection.carrierLogoUrl,
    active: connection.active,
    card,
  };
}

/**
 * One row per carrier connection, with its card when it has one. When `connections` is only the
 * first page, a card whose connection is past it still gets a row from the card's own connection;
 * when it is the full list, such a card belongs to a removed connection and is left out.
 */
export function mergeConnectionsWithCards(
  connections: readonly CarrierConnection[],
  cards: readonly RateCardSummary[],
  { connectionsComplete = true }: { connectionsComplete?: boolean } = {},
): ShippingRatesRow[] {
  const cardByConnection = new Map(cards.map((card) => [card.connection.id, card]));
  const seen = new Set<string>();

  const rows: ShippingRatesRow[] = connections.map((connection) => {
    seen.add(connection.id);
    return {
      connectionId: connection.id,
      connectionName: connection.name,
      carrierCode: connection.carrier.code,
      carrierNameEn: connection.carrier.nameEn,
      carrierNameAr: connection.carrier.nameAr,
      carrierLogoUrl: connection.carrier.logoUrl,
      active: connection.active,
      card: cardByConnection.get(connection.id) ?? null,
    };
  });

  if (connectionsComplete) return rows;

  for (const card of cards) {
    if (seen.has(card.connection.id)) continue;
    rows.push(rowFromCardConnection(card.connection, card));
  }

  return rows;
}

/** Fewer governorates than the country has means some orders will get no estimate. */
export function hasCoverageGap(
  card: Pick<RateCardSummary, "governoratesCount"> | null,
  totalGovernorates: number,
): boolean {
  return card !== null && card.governoratesCount < totalGovernorates;
}
