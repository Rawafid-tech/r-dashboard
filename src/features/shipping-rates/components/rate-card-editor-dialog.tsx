import { useCallback, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui";
import { useGovernorates } from "@/features/locations/hooks/use-governorates";
import { carrierDisplayName } from "@/features/shipping-partners/lib/carrier-label";
import { RateCardEditorForm } from "@/features/shipping-rates/components/rate-card-editor-form";
import { useShippingRateCard } from "@/features/shipping-rates/hooks/use-shipping-rate-card";
import type { GovernorateOption } from "@/features/shipping-rates/lib/governorate-label";
import type { ShippingRatesRow } from "@/features/shipping-rates/types";

interface RateCardEditorDialogProps {
  row: ShippingRatesRow | null;
  open: boolean;
  canManage: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RateCardEditorDialog({
  row,
  open,
  canManage,
  onOpenChange,
}: RateCardEditorDialogProps) {
  const { t, i18n } = useTranslation("shippingRates");
  const { t: tCommon } = useTranslation("common");
  const [busy, setBusy] = useState(false);

  const title = row
    ? !canManage
      ? t("editor.viewTitle", { name: row.connectionName })
      : row.card
        ? t("editor.editTitle", { name: row.connectionName })
        : t("editor.addTitle", { name: row.connectionName })
    : "";
  const carrierName = row
    ? carrierDisplayName(
        { code: row.carrierCode, nameEn: row.carrierNameEn, nameAr: row.carrierNameAr },
        i18n.language,
      )
    : "";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        size="w7"
        className="gap-0 overflow-hidden"
        showCloseButton={!busy}
        closeLabel={tCommon("common.close")}
      >
        <DialogHeader className="border-b border-border/60 pe-10">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {t("editor.description", { carrier: carrierName })}
          </DialogDescription>
        </DialogHeader>

        {row ? (
          <RateCardEditorBody
            connectionId={row.connectionId}
            hasCard={row.card !== null}
            readOnly={!canManage}
            onBusyChange={setBusy}
            onClose={() => {
              setBusy(false);
              onOpenChange(false);
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/** Mounted only while the dialog is open, so every open loads the latest card. */
function RateCardEditorBody({
  connectionId,
  hasCard,
  readOnly,
  onBusyChange,
  onClose,
}: {
  connectionId: string;
  /** Without a card the editor starts empty and asks the server for nothing. */
  hasCard: boolean;
  readOnly: boolean;
  onBusyChange: (busy: boolean) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation("shippingRates");
  const cardQuery = useShippingRateCard(connectionId, { enabled: hasCard });
  const governoratesQuery = useGovernorates("EG");
  const [formVersion, setFormVersion] = useState(0);
  const [isReloading, setIsReloading] = useState(false);

  // Same order as the order form's governorate dropdown.
  const governorates = useMemo<GovernorateOption[]>(
    () => governoratesQuery.data ?? [],
    [governoratesQuery.data],
  );

  const handleReload = useCallback(async () => {
    setIsReloading(true);
    try {
      await cardQuery.refetch();
      setFormVersion((version) => version + 1);
    } finally {
      setIsReloading(false);
    }
  }, [cardQuery]);

  if (cardQuery.isLoading || (governoratesQuery.isLoading && !governoratesQuery.data)) {
    return (
      <div
        className="flex items-center justify-center gap-2 px-4 py-12 text-sm text-muted-foreground"
        role="status"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        {t("editor.loading")}
      </div>
    );
  }

  if (cardQuery.isError) {
    return (
      <div role="alert" className="space-y-3 px-4 py-8 text-center sm:px-5">
        <p className="text-sm font-medium text-destructive-text">{t("editor.loadFailed")}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={cardQuery.isFetching}
          onClick={() => void cardQuery.refetch()}
        >
          {t("errors.retry")}
        </Button>
      </div>
    );
  }

  return (
    <>
      {governoratesQuery.isError ? (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm sm:mx-5"
        >
          <span className="text-destructive-text">{t("governoratePicker.loadFailed")}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={governoratesQuery.isFetching}
            onClick={() => void governoratesQuery.refetch()}
          >
            {t("governoratePicker.retry")}
          </Button>
        </div>
      ) : null}
      <RateCardEditorForm
        key={formVersion}
        connectionId={connectionId}
        card={cardQuery.data ?? null}
        governorates={governorates}
        readOnly={readOnly}
        onBusyChange={onBusyChange}
        onClose={onClose}
        onReload={() => void handleReload()}
        isReloading={isReloading}
      />
    </>
  );
}
