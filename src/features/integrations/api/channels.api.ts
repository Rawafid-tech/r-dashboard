import type {
  Channel,
  ChannelsListParams,
  ChannelWithKey,
  CreateApiChannelPayload,
  UpdateChannelPayload,
} from "@/features/integrations/types";
import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/types/api";

const BASE = "/api/integrations/channels";

export async function getChannels(
  params: ChannelsListParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResponse<Channel>> {
  const { data } = await apiClient.get<PaginatedResponse<Channel>>(BASE, { params, signal });
  return data;
}

export async function createApiChannel(payload: CreateApiChannelPayload): Promise<ChannelWithKey> {
  const { data } = await apiClient.post<ChannelWithKey>(BASE, payload);
  return data;
}

export async function updateChannel(id: string, payload: UpdateChannelPayload): Promise<Channel> {
  const { data } = await apiClient.patch<Channel>(`${BASE}/${id}`, payload);
  return data;
}

export async function rotateChannelKey(id: string): Promise<ChannelWithKey> {
  const { data } = await apiClient.post<ChannelWithKey>(`${BASE}/${id}/key`);
  return data;
}

export async function deleteChannel(id: string): Promise<void> {
  await apiClient.delete(`${BASE}/${id}`);
}
