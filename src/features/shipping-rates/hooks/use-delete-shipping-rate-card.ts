import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { deleteShippingRateCard } from "@/features/shipping-rates/api/shipping-rates.api";
import { shippingRateKeys } from "@/features/shipping-rates/hooks/query-keys";
import { isApiError, parseApiError } from "@/shared/api/error-handler";

export function useDeleteShippingRateCard() {
  const queryClient = useQueryClient();
  const { t } = useTranslation("shippingRates");
  const { t: tCommon } = useTranslation("common");

  return useMutation({
    mutationFn: (connectionId: string) => deleteShippingRateCard(connectionId),
    onSuccess: (_data, connectionId) => {
      void queryClient.invalidateQueries({ queryKey: shippingRateKeys.lists() });
      queryClient.removeQueries({ queryKey: shippingRateKeys.detail(connectionId) });
      toast.success(t("toast.deleted"));
    },
    onError: (error) => {
      if (isApiError(error, 403)) {
        toast.error(tCommon("errors.forbidden"));
        return;
      }

      if (isApiError(error, 404)) {
        void queryClient.invalidateQueries({ queryKey: shippingRateKeys.all });
        toast.error(parseApiError(error).detail || t("toast.notFound"));
        return;
      }

      if (isApiError(error, 429)) {
        toast.error(tCommon("errors.rateLimited"));
        return;
      }

      toast.error(parseApiError(error).detail || t("toast.deleteFailed"));
    },
  });
}
