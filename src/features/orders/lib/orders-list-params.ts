import {
  ORDER_SOURCE_VALUES,
  type OrderPaymentMethod,
  type OrderSource,
  type OrdersListTab,
  type OrdersSortField,
} from "@/features/orders/types";
import { zonedDateOf, zonedDayStart, zonedNextDayStart } from "@/shared/lib/zoned-date";

export type OrdersSortOption =
  | "ORDER_DATE_DESC"
  | "ORDER_DATE_ASC"
  | "CREATED_AT_DESC"
  | "CREATED_AT_ASC"
  | "ORDER_VALUE_DESC"
  | "ORDER_VALUE_ASC";

export const DEFAULT_ORDERS_SORT: OrdersSortOption = "ORDER_DATE_DESC";

const ALLOWED_SORT_OPTIONS: OrdersSortOption[] = [
  "ORDER_DATE_DESC",
  "ORDER_DATE_ASC",
  "CREATED_AT_DESC",
  "CREATED_AT_ASC",
  "ORDER_VALUE_DESC",
  "ORDER_VALUE_ASC",
];

export function parseOrdersSortOption(option: OrdersSortOption): {
  sort: OrdersSortField;
  direction: "ASC" | "DESC";
} {
  const direction = option.endsWith("_ASC") ? "ASC" : "DESC";
  const sort = option.replace(/_(ASC|DESC)$/, "") as OrdersSortField;
  return { sort, direction };
}

export function readOrdersSortOption(value: string | null): OrdersSortOption {
  if (value && ALLOWED_SORT_OPTIONS.includes(value as OrdersSortOption)) {
    return value as OrdersSortOption;
  }
  return DEFAULT_ORDERS_SORT;
}

export function readOrdersTab(value: string | null): OrdersListTab {
  if (
    value === "PENDING" ||
    value === "BOOKED" ||
    value === "DELIVERED" ||
    value === "RETURNED" ||
    value === "CANCELLED"
  ) {
    return value;
  }
  return "all";
}

export function readPaymentMethodFilter(
  value: string | null,
): OrderPaymentMethod | undefined {
  if (value === "COD" || value === "PREPAID") return value;
  return undefined;
}

export function readSourceFilter(value: string | null): OrderSource | undefined {
  return ORDER_SOURCE_VALUES.find((source) => source === value);
}

export function readOptionalNumber(value: string | null): number | undefined {
  if (!value?.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function dateToInstantStart(isoDate: string): string {
  return zonedDayStart(isoDate);
}

export function dateToInstantEndExclusive(isoDate: string): string {
  return zonedNextDayStart(isoDate);
}

export function formatInstantToDateParam(instant: string | undefined): string {
  if (!instant) return "";
  return zonedDateOf(instant);
}
