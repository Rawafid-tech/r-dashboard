import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { createOrder } from "@/features/orders/api/orders.api";
import { orderKeys } from "@/features/orders/hooks/use-orders";
import type { OrderPayload } from "@/features/orders/types";

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { t } = useTranslation("orders");

  return useMutation({
    mutationFn: (payload: OrderPayload) => createOrder(payload),
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: orderKeys.counts() });
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      toast.success(t("toast.created", { number: order.orderNumber }));
    },
  });
}
