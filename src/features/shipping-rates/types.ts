/**
 * Rate cards: the prices from the merchant's own contract with each shipping
 * company, one card per carrier connection. Every figure derived from a card is
 * an estimate, never a price Rawafid charges.
 */

export interface RateCardConnection {
  id: string;
  name: string;
  carrierCode: string;
  carrierNameEn: string;
  carrierNameAr: string;
  carrierLogoUrl: string | null;
  active: boolean;
}

/** One row of `GET /api/shipping-rates`. */
export interface RateCardSummary {
  connection: RateCardConnection;
  /** Always `EGP`. */
  currency: string;
  includedKg: number;
  zonesCount: number;
  governoratesCount: number;
  updatedAt: string;
}

export interface RateCardGovernorate {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
}

export interface RateCardZone {
  name: string;
  price: number;
  extraKgPrice: number;
  returnPrice: number | null;
  /** Sorted by code. */
  governorates?: RateCardGovernorate[];
  /** Not documented on the response; read only as a fallback. */
  governorateIds?: string[];
}

/** `GET /api/shipping-rates/{connectionId}` and the `PUT` response. */
export interface RateCard {
  connection?: RateCardConnection;
  currency: string;
  includedKg: number;
  codFeePercent: number | null;
  codFeeMin: number | null;
  zones: RateCardZone[];
  updatedAt?: string;
}

export interface RateCardZonePayload {
  name: string;
  price: number;
  extraKgPrice: number;
  returnPrice: number | null;
  governorateIds: string[];
}

/** `PUT /api/shipping-rates/{connectionId}`: replaces the whole card. */
export interface RateCardPayload {
  includedKg: number;
  codFeePercent: number | null;
  codFeeMin: number | null;
  zones: RateCardZonePayload[];
}

/** A carrier connection on the Shipping rates screen, with its card if it has one. */
export interface ShippingRatesRow {
  connectionId: string;
  connectionName: string;
  carrierCode: string;
  carrierNameEn: string;
  carrierNameAr: string;
  carrierLogoUrl: string | null;
  active: boolean;
  card: RateCardSummary | null;
}
