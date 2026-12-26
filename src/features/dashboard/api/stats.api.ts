import { apiClient } from "@/shared/api/client";
import type {
  AttentionStats,
  CarriersStats,
  DailyStats,
  DateRange,
  GovernoratesStats,
  OrderStats,
  PipelineStats,
  SpeedStats,
} from "@/features/dashboard/types";

async function getStats<T>(name: string, params: object | undefined, signal?: AbortSignal): Promise<T> {
  const { data } = await apiClient.get<T>(`/api/stats/${name}`, { params, signal });
  return data;
}

export const getOrderStats = (range: DateRange, signal?: AbortSignal) =>
  getStats<OrderStats>("orders", range, signal);

export const getCarriersStats = (range: DateRange, signal?: AbortSignal) =>
  getStats<CarriersStats>("carriers", range, signal);

export const getSpeedStats = (range: DateRange, signal?: AbortSignal) =>
  getStats<SpeedStats>("speed", range, signal);

export const getGovernoratesStats = (range: DateRange, signal?: AbortSignal) =>
  getStats<GovernoratesStats>("governorates", range, signal);

export const getDailyStats = (range: DateRange, signal?: AbortSignal) =>
  getStats<{ days: DailyStats[] }>("daily", range, signal);

export const getPipelineStats = (signal?: AbortSignal) =>
  getStats<PipelineStats>("pipeline", undefined, signal);

export const getAttentionStats = (params: { days: number; limit: number }, signal?: AbortSignal) =>
  getStats<AttentionStats>("attention", params, signal);
