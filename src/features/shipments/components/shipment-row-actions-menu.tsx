import { Ban, Copy, ExternalLink, Eye, Printer } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  canCancelShipment,
  canPrintShipmentLabel,
} from "@/features/shipments/lib/shipment-actions";
import {
  openTrackingPage,
  shipmentTrackingUrl,
  useCopyTrackingLink,
} from "@/features/shipments/lib/shipment-tracking-link";
import type { Shipment } from "@/features/shipments/types";
import {
  TableRowActionsMenu,
  TableRowActionsMenuContent,
  TableRowActionsMenuItem,
  TableRowActionsMenuSeparator,
  TableRowActionsMenuTrigger,
} from "@/shared/components/data-display/table-row-actions-menu";
import {
  MerchantPermission,
  useMerchantPermissions,
} from "@/shared/hooks/use-merchant-permissions";

export type ShipmentRowAction = "view" | "print" | "cancel";

interface ShipmentRowActionsMenuProps {
  shipment: Shipment;
  onAction: (action: ShipmentRowAction, shipment: Shipment) => void;
}

export function ShipmentRowActionsMenu({
  shipment,
  onAction,
}: ShipmentRowActionsMenuProps) {
  const { t } = useTranslation("shipments");
  const { hasPermission } = useMerchantPermissions();
  const canRead = hasPermission(MerchantPermission.SHIPMENT_READ);
  const canManage = hasPermission(MerchantPermission.SHIPMENT_MANAGE);
  const canPrint = canPrintShipmentLabel(shipment);
  const canCancel = canCancelShipment(shipment);
  const trackingUrl = shipmentTrackingUrl(shipment);
  const copyTrackingLink = useCopyTrackingLink();

  if (!canRead && !canManage) {
    return null;
  }

  return (
    <TableRowActionsMenu>
      <TableRowActionsMenuTrigger
        ariaLabel={t("table.openMenu", {
          number: shipment.order.orderNumber,
        })}
      />
      <TableRowActionsMenuContent>
        {canRead ? (
          <TableRowActionsMenuItem
            icon={Eye}
            onSelect={() => onAction("view", shipment)}
          >
            {t("actions.viewDetails")}
          </TableRowActionsMenuItem>
        ) : null}
        {canRead && canPrint ? (
          <TableRowActionsMenuItem
            icon={Printer}
            onSelect={() => onAction("print", shipment)}
          >
            {t("actions.printLabel")}
          </TableRowActionsMenuItem>
        ) : null}
        {canRead && trackingUrl ? (
          <>
            <TableRowActionsMenuItem
              icon={ExternalLink}
              onSelect={() => openTrackingPage(trackingUrl)}
            >
              {t("actions.openTrackingPage")}
            </TableRowActionsMenuItem>
            <TableRowActionsMenuItem
              icon={Copy}
              onSelect={() => void copyTrackingLink(trackingUrl)}
            >
              {t("actions.copyTrackingLink")}
            </TableRowActionsMenuItem>
          </>
        ) : null}
        {canManage && canCancel ? (
          <>
            <TableRowActionsMenuSeparator />
            <TableRowActionsMenuItem
              icon={Ban}
              variant="destructive"
              onSelect={() => onAction("cancel", shipment)}
            >
              {t("actions.cancel")}
            </TableRowActionsMenuItem>
          </>
        ) : null}
      </TableRowActionsMenuContent>
    </TableRowActionsMenu>
  );
}
