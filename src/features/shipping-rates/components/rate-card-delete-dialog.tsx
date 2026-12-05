import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui";
import { useDeleteShippingRateCard } from "@/features/shipping-rates/hooks/use-delete-shipping-rate-card";
import type { ShippingRatesRow } from "@/features/shipping-rates/types";

interface RateCardDeleteDialogProps {
  row: ShippingRatesRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RateCardDeleteDialog({ row, open, onOpenChange }: RateCardDeleteDialogProps) {
  const { t } = useTranslation("shippingRates");
  const { t: tCommon } = useTranslation("common");
  const deleteMutation = useDeleteShippingRateCard();

  const handleConfirm = async () => {
    if (!row) return;

    try {
      await deleteMutation.mutateAsync(row.connectionId);
      onOpenChange(false);
    } catch {
      // Toast handled in the mutation hook.
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (deleteMutation.isPending) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        size="w2"
        className="gap-0 overflow-hidden"
        showCloseButton={!deleteMutation.isPending}
        closeLabel={tCommon("common.close")}
      >
        <DialogHeader className="border-b border-border/60 pe-10">
          <DialogTitle>{t("delete.title")}</DialogTitle>
          <DialogDescription>
            {t("delete.description", { name: row?.connectionName ?? "" })}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={deleteMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            {t("delete.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!row || deleteMutation.isPending}
            onClick={() => void handleConfirm()}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {t("delete.deleting")}
              </>
            ) : (
              t("delete.confirm")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
