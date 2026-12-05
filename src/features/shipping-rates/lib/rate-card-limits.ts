/** Limits the API enforces on a rate card (see src/docs/2026-12-05-shipping-rates.md §2). */
export const RATE_CARD_LIMITS = {
  minZones: 1,
  maxZones: 30,
  zoneNameMax: 60,
  includedKgMin: 0.01,
  includedKgMax: 100,
  amountMin: 0,
  amountMax: 100_000,
  /** Not stated by the API; a percentage above 100 makes no sense. */
  percentMax: 100,
  decimals: 2,
} as const;

/** Egypt's governorates; used only until the governorate list has loaded. */
export const EGYPT_GOVERNORATES_COUNT = 27;

