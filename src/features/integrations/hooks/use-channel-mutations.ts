import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  createApiChannel,
  deleteChannel,
  rotateChannelKey,
  updateChannel,
} from "@/features/integrations/api/channels.api";
import { channelKeys } from "@/features/integrations/hooks/use-channels";
import type { CreateApiChannelPayload, UpdateChannelPayload } from "@/features/integrations/types";
import { isApiError, parseApiError } from "@/shared/api/error-handler";

function useChannelErrorToast() {
  const queryClient = useQueryClient();
  const { t } = useTranslation("integrations");

  return (error: unknown, fallbackKey: string) => {
    if (isApiError(error, 404)) {
      void queryClient.invalidateQueries({ queryKey: channelKeys.all });
    }
    toast.error(parseApiError(error).detail || t(fallbackKey));
  };
}

export function useCreateApiChannel() {
  const queryClient = useQueryClient();
  const showError = useChannelErrorToast();

  return useMutation({
    mutationFn: (payload: CreateApiChannelPayload) => createApiChannel(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: channelKeys.lists() });
    },
    onError: (error) => showError(error, "channels.toast.saveFailed"),
  });
}

export function useUpdateChannel() {
  const queryClient = useQueryClient();
  const showError = useChannelErrorToast();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateChannelPayload }) =>
      updateChannel(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: channelKeys.lists() });
    },
    onError: (error) => showError(error, "channels.toast.saveFailed"),
  });
}

export function useRotateChannelKey() {
  const queryClient = useQueryClient();
  const showError = useChannelErrorToast();

  return useMutation({
    mutationFn: (id: string) => rotateChannelKey(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: channelKeys.lists() });
    },
    onError: (error) => showError(error, "channels.toast.rotateFailed"),
  });
}

export function useDeleteChannel() {
  const queryClient = useQueryClient();
  const showError = useChannelErrorToast();

  return useMutation({
    mutationFn: (id: string) => deleteChannel(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: channelKeys.lists() });
    },
    onError: (error) => showError(error, "channels.toast.deleteFailed"),
  });
}
