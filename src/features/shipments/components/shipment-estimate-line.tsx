import { Calculator, Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type {
  EstimateReason,
  ShipmentEstimate,
} from "@/features/shipments/types";
import { formatCurrency } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { useLocaleStore } from "@/stores/locale.store";
import { toIntlLocale } from "@/shared/lib/intl-locale";

interface ShipmentEstimateLineProps {
  estimate: ShipmentEstimate | null | undefined;
  reason: EstimateReason | null | undefined;
  /**
   * "return" for return and exchange pickups: one price, so the breakdown and
   * the "if returned" line are left out.
   */
  kind?: "delivery" | "return";
  className?: string;
}

/**
 * The price the merchant's own rate card gives for this booking. It is always
 * labelled an estimate: the company's invoice is what counts.
 */
export function ShipmentEstimateLine({
  estimate,
  reason,
  kind = "delivery",
  className,
}: ShipmentEstimateLineProps) {
  const { t } = useTranslation("shipments");
  const locale = useLocaleStore((state) => state.locale);
  const intlLocale = toIntlLocale(locale);

  if (!estimate && !reason) return null;

  if (!estimate) {
    return (
      <p
        className={cn(
          "flex items-start gap-1.5 text-pretty text-xs leading-relaxed text-muted-foreground",
          className,
        )}
      >
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <span>
          {t(`estimate.reason.${reason}`)}
          {reason === "NO_CARD" ? (
            <>
              {" "}
              <Link
                to="/shipping-rates"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("estimate.addRates")}
              </Link>
            </>
          ) : null}
        </span>
      </p>
    );
  }

  const money = (amount: number) =>
    formatCurrency(amount, estimate.currency || "EGP", intlLocale);
  const showBreakdown = kind === "delivery" && estimate.codFee > 0;

  return (
    <div
      className={cn(
        "flex items-start gap-1.5 text-pretty text-xs leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <Calculator className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        <p>
          <span>{t("estimate.label")}</span>{" "}
          <span className="font-medium tabular-nums text-foreground">
            ≈ {money(estimate.total)}
          </span>
          {estimate.zone ? (
            <span> · {t("estimate.zone", { zone: estimate.zone })}</span>
          ) : null}
        </p>
        {showBreakdown ? (
          <p className="tabular-nums">
            {t("estimate.breakdown", {
              shipping: money(estimate.shipping),
              codFee: money(estimate.codFee),
            })}
          </p>
        ) : null}
        {kind === "delivery" && estimate.returnPrice !== null ? (
          <p className="tabular-nums">
            {t("estimate.ifReturned", { amount: money(estimate.returnPrice) })}
          </p>
        ) : null}
        <p>{t("estimate.fromYourCard")}</p>
      </div>
    </div>
  );
}
