import { Plug, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui";
import {
  MerchantPermission,
  useMerchantPermissions,
} from "@/shared/hooks/use-merchant-permissions";

export function DashboardStart() {
  const { t } = useTranslation("dashboard");
  const { hasPermission, canManageOrders, canManageShipments } = useMerchantPermissions();

  return (
    <section
      aria-labelledby="dashboard-start-title"
      className="flex flex-col items-center gap-5 rounded-lg border border-border bg-card px-4 py-16 text-center"
    >
      <div className="max-w-md space-y-1">
        <h2 id="dashboard-start-title" className="text-lg font-semibold text-foreground">
          {t("start.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("start.description")}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {canManageOrders || canManageShipments ? (
          <Button asChild>
            <Link to="/orders?new=1">
              <Plus aria-hidden="true" />
              {t(canManageShipments ? "start.createShipment" : "start.addOrder")}
            </Link>
          </Button>
        ) : null}
        {hasPermission(MerchantPermission.INTEGRATION_MANAGE) ? (
          <Button asChild variant="outline">
            <Link to="/integrations">
              <Plug aria-hidden="true" />
              {t("start.connectStore")}
            </Link>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
