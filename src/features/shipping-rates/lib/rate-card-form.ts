import { parseDecimalInput } from "@/features/shipping-rates/lib/decimal-input";
import type {
  RateCardFormValues,
  RateCardZoneFormValues,
} from "@/features/shipping-rates/schema";
import type {
  RateCard,
  RateCardPayload,
  RateCardZone,
} from "@/features/shipping-rates/types";

function roundAmount(value: number): number {
  return Math.round(value * 100) / 100;
}

function requiredNumber(value: string): number {
  return roundAmount(parseDecimalInput(value) ?? 0);
}

function optionalNumber(value: string): number | null {
  const parsed = parseDecimalInput(value);
  return parsed === null ? null : roundAmount(parsed);
}

/** The `PUT` body for a validated form. No percent means no fee, so the minimum is dropped too. */
export function toRateCardPayload(values: RateCardFormValues): RateCardPayload {
  const codFeePercent = optionalNumber(values.codFeePercent);

  return {
    includedKg: requiredNumber(values.includedKg),
    codFeePercent,
    codFeeMin: codFeePercent === null ? null : optionalNumber(values.codFeeMin),
    zones: values.zones.map((zone) => ({
      name: zone.name.trim(),
      price: requiredNumber(zone.price),
      extraKgPrice: requiredNumber(zone.extraKgPrice),
      returnPrice: optionalNumber(zone.returnPrice),
      governorateIds: [...new Set(zone.governorateIds)],
    })),
  };
}

function numberToInput(value: number | null | undefined): string {
  return value == null ? "" : String(value);
}

function zoneGovernorateIds(zone: RateCardZone): string[] {
  if (zone.governorates?.length) return zone.governorates.map((item) => item.id);
  return zone.governorateIds ?? [];
}

/** Form values for a saved card; `null` (no card yet) gives an empty editor with one zone. */
export function toRateCardFormValues(card: RateCard | null): RateCardFormValues {
  if (!card) {
    return {
      includedKg: "",
      codFeePercent: "",
      codFeeMin: "",
      zones: [emptyZone()],
    };
  }

  return {
    includedKg: numberToInput(card.includedKg),
    codFeePercent: numberToInput(card.codFeePercent),
    codFeeMin: numberToInput(card.codFeeMin),
    zones: card.zones.length
      ? card.zones.map((zone) => ({
          name: zone.name,
          price: numberToInput(zone.price),
          extraKgPrice: numberToInput(zone.extraKgPrice),
          returnPrice: numberToInput(zone.returnPrice),
          governorateIds: zoneGovernorateIds(zone),
        }))
      : [emptyZone()],
  };
}

export function emptyZone(): RateCardZoneFormValues {
  return {
    name: "",
    price: "",
    extraKgPrice: "",
    returnPrice: "",
    governorateIds: [],
  };
}

function zoneNameKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

/** Indexes of every zone whose name (case ignored) another zone also uses. */
export function findDuplicateZoneNameIndexes(
  zones: ReadonlyArray<Pick<RateCardZoneFormValues, "name">>,
): number[] {
  const counts = new Map<string, number>();
  for (const zone of zones) {
    const key = zoneNameKey(zone.name);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return zones.flatMap((zone, index) => {
    const key = zoneNameKey(zone.name);
    return key && (counts.get(key) ?? 0) > 1 ? [index] : [];
  });
}

/**
 * Governorates picked in more than one zone, and the zones holding them (a governorate can be in
 * one zone only).
 */
export function findGovernoratesInSeveralZones(
  zones: ReadonlyArray<Pick<RateCardZoneFormValues, "governorateIds">>,
): { governorateIds: string[]; zoneIndexes: number[] } {
  const zonesByGovernorate = new Map<string, Set<number>>();
  zones.forEach((zone, index) => {
    for (const id of zone.governorateIds) {
      const holders = zonesByGovernorate.get(id) ?? new Set<number>();
      holders.add(index);
      zonesByGovernorate.set(id, holders);
    }
  });

  const governorateIds: string[] = [];
  const zoneIndexes = new Set<number>();
  for (const [id, holders] of zonesByGovernorate) {
    if (holders.size < 2) continue;
    governorateIds.push(id);
    holders.forEach((index) => zoneIndexes.add(index));
  }

  return {
    governorateIds,
    zoneIndexes: [...zoneIndexes].sort((a, b) => a - b),
  };
}

export interface GovernorateCoverage {
  covered: number;
  total: number;
  /** In the order of `allGovernorateIds`. */
  uncoveredIds: string[];
}

/** How many of the country's governorates the card's zones price. */
export function governorateCoverage(
  zones: ReadonlyArray<Pick<RateCardZoneFormValues, "governorateIds">>,
  allGovernorateIds: readonly string[],
): GovernorateCoverage {
  const picked = new Set(zones.flatMap((zone) => zone.governorateIds));
  const uncoveredIds = allGovernorateIds.filter((id) => !picked.has(id));

  return {
    covered: allGovernorateIds.length - uncoveredIds.length,
    total: allGovernorateIds.length,
    uncoveredIds,
  };
}
