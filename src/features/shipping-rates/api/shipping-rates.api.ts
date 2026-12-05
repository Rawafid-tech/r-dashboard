import { isCardNotFound } from "@/features/shipping-rates/lib/rate-card-errors";
import type {
  RateCard,
  RateCardPayload,
  RateCardSummary,
} from "@/features/shipping-rates/types";
import { apiClient } from "@/shared/api/client";

export async function getShippingRates(
  signal?: AbortSignal,
): Promise<RateCardSummary[]> {
  const { data } = await apiClient.get<RateCardSummary[]>("/api/shipping-rates", {
    signal,
  });
  return data;
}

/** The connection's card, or `null` when it has none yet (`404 rates.cardNotFound`). */
export async function getShippingRateCard(
  connectionId: string,
  signal?: AbortSignal,
): Promise<RateCard | null> {
  try {
    const { data } = await apiClient.get<RateCard>(
      `/api/shipping-rates/${encodeURIComponent(connectionId)}`,
      { signal },
    );
    return data;
  } catch (error) {
    if (isCardNotFound(error)) return null;
    throw error;
  }
}

export async function saveShippingRateCard(
  connectionId: string,
  payload: RateCardPayload,
): Promise<RateCard> {
  const { data } = await apiClient.put<RateCard>(
    `/api/shipping-rates/${encodeURIComponent(connectionId)}`,
    payload,
  );
  return data;
}

export async function deleteShippingRateCard(connectionId: string): Promise<void> {
  await apiClient.delete(`/api/shipping-rates/${encodeURIComponent(connectionId)}`);
}
