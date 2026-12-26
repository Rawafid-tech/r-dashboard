import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAttentionStats,
  getCarriersStats,
  getDailyStats,
  getGovernoratesStats,
  getOrderStats,
  getPipelineStats,
  getSpeedStats,
} from "@/features/dashboard/api/stats.api";
import type { DateRange } from "@/features/dashboard/types";

const ATTENTION_PARAMS = { days: 3, limit: 20 };

const statsKeys = {
  all: ["stats"] as const,
  range: (name: string, range: DateRange) =>
    [...statsKeys.all, name, range.from, range.to] as const,
  now: (name: string) => [...statsKeys.all, name] as const,
};

function useRangeStats<T>(
  name: string,
  range: DateRange,
  fetcher: (range: DateRange, signal?: AbortSignal) => Promise<T>,
) {
  return useQuery({
    queryKey: statsKeys.range(name, range),
    queryFn: ({ signal }) => fetcher(range, signal),
    placeholderData: keepPreviousData,
  });
}

export const useOrderStats = (range: DateRange) => useRangeStats("orders", range, getOrderStats);

export function usePreviousOrderStats(range: DateRange) {
  return useQuery({
    queryKey: statsKeys.range("orders", range),
    queryFn: ({ signal }) => getOrderStats(range, signal),
  });
}

export const useCarriersStats = (range: DateRange) =>
  useRangeStats("carriers", range, getCarriersStats);

export const useSpeedStats = (range: DateRange) => useRangeStats("speed", range, getSpeedStats);

export const useGovernoratesStats = (range: DateRange) =>
  useRangeStats("governorates", range, getGovernoratesStats);

export const useDailyStats = (range: DateRange) => useRangeStats("daily", range, getDailyStats);

export function usePipelineStats() {
  return useQuery({
    queryKey: statsKeys.now("pipeline"),
    queryFn: ({ signal }) => getPipelineStats(signal),
  });
}

export function useAttentionStats() {
  return useQuery({
    queryKey: statsKeys.now("attention"),
    queryFn: ({ signal }) => getAttentionStats(ATTENTION_PARAMS, signal),
  });
}
