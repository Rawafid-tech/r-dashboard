import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGovernorates } from "@/features/locations/hooks/use-governorates";
import { useCarrierConnections } from "@/features/shipping-partners/hooks/use-carrier-connections";
import { RateCardDeleteDialog } from "@/features/shipping-rates/components/rate-card-delete-dialog";
import { RateCardEditorDialog } from "@/features/shipping-rates/components/rate-card-editor-dialog";
import { ShippingRatesEmptyState } from "@/features/shipping-rates/components/shipping-rates-empty-state";
import { ShippingRatesErrorState } from "@/features/shipping-rates/components/shipping-rates-error-state";
import { ShippingRatesHero } from "@/features/shipping-rates/components/shipping-rates-hero";
import { ShippingRatesPageSkeleton } from "@/features/shipping-rates/components/shipping-rates-page-skeleton";
import {
  ShippingRatesTable,
  type ShippingRatesRowAction,
} from "@/features/shipping-rates/components/shipping-rates-table";
import { useShippingRates } from "@/features/shipping-rates/hooks/use-shipping-rates";
import { EGYPT_GOVERNORATES_COUNT } from "@/features/shipping-rates/lib/rate-card-limits";
import { mergeConnectionsWithCards } from "@/features/shipping-rates/lib/shipping-rates-rows";
import type { ShippingRatesRow } from "@/features/shipping-rates/types";
import {
  MerchantPermission,
  useMerchantPermissions,
} from "@/shared/hooks/use-merchant-permissions";

/** The connections endpoint pages at most 100; a card past that still gets a row of its own. */
const CONNECTIONS_PARAMS = { page: 0, size: 100, sort: "NAME", direction: "ASC" } as const;

export function ShippingRatesHome() {
  const { t } = useTranslation("shippingRates");
  const { hasPermission } = useMerchantPermissions();
  const canManage = hasPermission(MerchantPermission.SHIPPING_RATE_MANAGE);

  const connectionsQuery = useCarrierConnections(CONNECTIONS_PARAMS);
  const ratesQuery = useShippingRates();
  const governoratesQuery = useGovernorates("EG");

  // The row stays set while a dialog closes, so its title doesn't empty during the animation.
  const [editorRow, setEditorRow] = useState<ShippingRatesRow | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<ShippingRatesRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const rows = useMemo(() => {
    const page = connectionsQuery.data;
    const connections = page?.content ?? [];
    return mergeConnectionsWithCards(connections, ratesQuery.data ?? [], {
      connectionsComplete: !page || page.totalElements <= connections.length,
    });
  }, [connectionsQuery.data, ratesQuery.data]);
  const totalGovernorates = governoratesQuery.data?.length || EGYPT_GOVERNORATES_COUNT;
  const withCard = rows.filter((row) => row.card !== null).length;

  const isInitialLoading =
    (connectionsQuery.isLoading && !connectionsQuery.data) ||
    (ratesQuery.isLoading && !ratesQuery.data);
  const isError = connectionsQuery.isError || ratesQuery.isError;
  const isFetching = connectionsQuery.isFetching || ratesQuery.isFetching;

  const handleRowAction = (action: ShippingRatesRowAction, row: ShippingRatesRow) => {
    if (action === "delete") {
      setRowToDelete(row);
      setDeleteOpen(true);
      return;
    }
    setEditorRow(row);
    setEditorOpen(true);
  };

  const retry = () => {
    if (connectionsQuery.isError) void connectionsQuery.refetch();
    if (ratesQuery.isError) void ratesQuery.refetch();
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <a
        href="#shipping-rates-main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t("skipToContent")}
      </a>

      {isInitialLoading ? (
        <ShippingRatesPageSkeleton />
      ) : (
        <>
          <ShippingRatesHero
            withCard={isError ? undefined : withCard}
            total={isError ? undefined : rows.length}
          />

          <div id="shipping-rates-main" tabIndex={-1} className="outline-none">
            {isError ? (
              <ShippingRatesErrorState onRetry={retry} isRetrying={isFetching} />
            ) : rows.length === 0 ? (
              <ShippingRatesEmptyState />
            ) : (
              <ShippingRatesTable
                rows={rows}
                totalGovernorates={totalGovernorates}
                canManage={canManage}
                isFetching={isFetching}
                onRowAction={handleRowAction}
              />
            )}
          </div>
        </>
      )}

      <RateCardEditorDialog
        row={editorRow}
        open={editorOpen}
        canManage={canManage}
        onOpenChange={setEditorOpen}
      />

      <RateCardDeleteDialog
        row={rowToDelete}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  );
}
