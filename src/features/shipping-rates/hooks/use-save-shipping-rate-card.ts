import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { carrierConnectionKeys } from "@/features/shipping-partners/hooks/query-keys";
import { saveShippingRateCard } from "@/features/shipping-rates/api/shipping-rates.api";
import { shippingRateKeys } from "@/features/shipping-rates/hooks/query-keys";
import {
  isChangedConcurrently,
  isConnectionNotFound,
} from "@/features/shipping-rates/lib/rate-card-errors";
import type { RateCardPayload } from "@/features/shipping-rates/types";
import { isApiError, parseApiError } from "@/shared/api/error-handler";

interface SaveRateCardVariables {
  connectionId: string;
  payload: RateCardPayload;
}

/**
 * Saves (creates or replaces) a card. Validation errors and the concurrent-save conflict are shown
 * on the form by the editor; everything else is a toast here.
 */
export function useSaveShippingRateCard() {
  const queryClient = useQueryClient();
  const { t } = useTranslation("shippingRates");
  const { t: tCommon } = useTranslation("common");

  return useMutation({
    mutationFn: ({ connectionId, payload }: SaveRateCardVariables) =>
      saveShippingRateCard(connectionId, payload),
    onSuccess: (card, { connectionId }) => {
      void queryClient.invalidateQueries({ queryKey: shippingRateKeys.lists() });
      queryClient.setQueryData(shippingRateKeys.detail(connectionId), card);
      toast.success(t("toast.saved"));
    },
    onError: (error) => {
      if (isApiError(error, 400) || isApiError(error, 422)) return;
      if (isChangedConcurrently(error) || isApiError(error, 409)) return;

      if (isConnectionNotFound(error) || isApiError(error, 404)) {
        void queryClient.invalidateQueries({ queryKey: shippingRateKeys.all });
        void queryClient.invalidateQueries({ queryKey: carrierConnectionKeys.lists() });
        toast.error(parseApiError(error).detail || t("toast.connectionNotFound"));
        return;
      }

      if (isApiError(error, 403)) {
        toast.error(tCommon("errors.forbidden"));
        return;
      }

      if (isApiError(error, 429)) {
        toast.error(tCommon("errors.rateLimited"));
        return;
      }

      toast.error(parseApiError(error).detail || t("toast.saveFailed"));
    },
  });
}
