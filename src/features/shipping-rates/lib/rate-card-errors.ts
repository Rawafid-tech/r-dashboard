import { AxiosError } from "axios";
import type { FieldPath, UseFormSetError } from "react-hook-form";
import {
  findDuplicateZoneNameIndexes,
  findGovernoratesInSeveralZones,
} from "@/features/shipping-rates/lib/rate-card-form";
import type { RateCardFormValues } from "@/features/shipping-rates/schema";
import { isApiError, parseApiError } from "@/shared/api/error-handler";

/** Stable `code`s the rate card endpoints put next to the localized `detail`. */
export const RatesErrorCode = {
  CARD_NOT_FOUND: "rates.cardNotFound",
  GOVERNORATE_TWICE: "rates.governorateTwice",
  ZONE_NAME_TWICE: "rates.zoneNameTwice",
  GOVERNORATE_UNKNOWN: "rates.governorateUnknown",
  COD_MIN_WITHOUT_PERCENT: "rates.codMinWithoutPercent",
  CONNECTION_NOT_FOUND: "rates.connectionNotFound",
  CHANGED_CONCURRENTLY: "rates.changedConcurrently",
} as const;

export function readProblemCode(error: unknown): string | undefined {
  if (!(error instanceof AxiosError)) return undefined;
  const data: unknown = error.response?.data;
  if (typeof data !== "object" || data === null) return undefined;
  const code = (data as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

function hasCode(error: unknown, status: number, code: string): boolean {
  return isApiError(error, status) && readProblemCode(error) === code;
}

/**
 * A 404 on reading a card: the connection has no card yet (show an empty editor). The server
 * may send it without a `code`, so only an explicit `rates.connectionNotFound` is told apart.
 */
export function isCardNotFound(error: unknown): boolean {
  return (
    isApiError(error, 404) &&
    readProblemCode(error) !== RatesErrorCode.CONNECTION_NOT_FOUND
  );
}

/** `404 rates.connectionNotFound`: the connection was removed or is not this company's. */
export function isConnectionNotFound(error: unknown): boolean {
  return hasCode(error, 404, RatesErrorCode.CONNECTION_NOT_FOUND);
}

/** `409 rates.changedConcurrently`: someone saved the card at the same time; reload it. */
export function isChangedConcurrently(error: unknown): boolean {
  return hasCode(error, 409, RatesErrorCode.CHANGED_CONCURRENTLY);
}

export type RateCardFieldPath = FieldPath<RateCardFormValues>;

export interface RateCardFieldError {
  path: RateCardFieldPath;
  message: string;
}

export type RateCardErrorKind =
  /** The card was refused; show it on the form. */
  | "validation"
  /** Saved elsewhere at the same time; offer a reload. */
  | "conflict"
  /** The connection is gone; close the editor and refresh the list. */
  | "connectionNotFound"
  /** Anything else (403, 429, 5xx, network): a toast. */
  | "other";

export interface RateCardErrorResolution {
  kind: RateCardErrorKind;
  fieldErrors: RateCardFieldError[];
  /** Shown above the form when it names no single field. */
  formMessage: string | null;
}

const TOP_LEVEL_FIELDS = new Set(["includedKg", "codFeePercent", "codFeeMin"]);
const ZONE_FIELD = /^zones\.(\d+)\.(name|price|extraKgPrice|returnPrice|governorateIds)(?:\.\d+)?$/;

/**
 * The form field a server validation error names. Bean validation spells them `zones[0].price`;
 * a governorate inside the list (`zones[0].governorateIds[2]`) points at the zone's picker.
 */
export function toRateCardFieldPath(
  name: string,
  zoneCount: number,
): RateCardFieldPath | null {
  const normalized = name.trim().replace(/\[(\d+)\]/g, ".$1");
  if (TOP_LEVEL_FIELDS.has(normalized)) return normalized as RateCardFieldPath;

  const match = ZONE_FIELD.exec(normalized);
  if (!match) return null;
  const index = Number(match[1]);
  if (index >= zoneCount) return null;
  return `zones.${index}.${match[2]}` as RateCardFieldPath;
}

function validation(
  fieldErrors: RateCardFieldError[],
  formMessage: string | null,
): RateCardErrorResolution {
  return { kind: "validation", fieldErrors, formMessage };
}

/** How the editor should show a refused save. */
export function resolveRateCardError(
  error: unknown,
  values: RateCardFormValues,
): RateCardErrorResolution {
  const parsed = parseApiError(error);
  const code = readProblemCode(error);
  const detail = parsed.detail;

  switch (code) {
    case RatesErrorCode.COD_MIN_WITHOUT_PERCENT:
      return validation([{ path: "codFeeMin", message: detail }], null);

    case RatesErrorCode.ZONE_NAME_TWICE: {
      const indexes = findDuplicateZoneNameIndexes(values.zones);
      return validation(
        indexes.map((index) => ({
          path: `zones.${index}.name` as RateCardFieldPath,
          message: detail,
        })),
        indexes.length ? null : detail,
      );
    }

    case RatesErrorCode.GOVERNORATE_TWICE: {
      // The detail names the governorate and both zones, so it always shows above the form.
      const { zoneIndexes } = findGovernoratesInSeveralZones(values.zones);
      return validation(
        zoneIndexes.map((index) => ({
          path: `zones.${index}.governorateIds` as RateCardFieldPath,
          message: detail,
        })),
        detail,
      );
    }

    case RatesErrorCode.GOVERNORATE_UNKNOWN:
      return validation([], detail);

    case RatesErrorCode.CONNECTION_NOT_FOUND:
      return { kind: "connectionNotFound", fieldErrors: [], formMessage: detail };

    case RatesErrorCode.CHANGED_CONCURRENTLY:
      return { kind: "conflict", fieldErrors: [], formMessage: detail };

    default:
      break;
  }

  // Saving or deleting never 404s for a missing card, so a 404 without a code means the
  // connection is gone.
  if (parsed.status === 404) {
    return { kind: "connectionNotFound", fieldErrors: [], formMessage: detail };
  }

  if (parsed.status === 409) {
    return { kind: "conflict", fieldErrors: [], formMessage: detail };
  }

  if (parsed.status === 400 || parsed.status === 422) {
    const named = parsed.errors?.length
      ? parsed.errors
      : parsed.field
        ? [{ name: parsed.field, reason: detail }]
        : [];
    const fieldErrors: RateCardFieldError[] = [];
    const unmatched: string[] = [];

    for (const item of named) {
      const path = toRateCardFieldPath(item.name, values.zones.length);
      if (path) {
        fieldErrors.push({ path, message: item.reason });
      } else {
        unmatched.push(item.reason);
      }
    }

    if (fieldErrors.length === 0) return validation([], detail);
    return validation(fieldErrors, unmatched.length ? unmatched.join(" ") : null);
  }

  return { kind: "other", fieldErrors: [], formMessage: detail };
}

export function applyRateCardFieldErrors(
  fieldErrors: RateCardFieldError[],
  setError: UseFormSetError<RateCardFormValues>,
) {
  fieldErrors.forEach(({ path, message }, index) => {
    setError(path, { type: "server", message }, { shouldFocus: index === 0 });
  });
}
