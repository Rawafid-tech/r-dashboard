import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui";
import { formatDate } from "@/shared/lib/formatters";
import type { Subscription } from "@/features/subscription/types";
import type { DateFormat } from "@/shared/types/enums";
import { cn } from "@/shared/lib/utils";

interface BillingShopifySectionProps {
  subscription: Subscription;
  shopifyPlansUrl: string | null;
  dateFormat?: DateFormat;
  className?: string;
}

export function BillingShopifySection({
  subscription,
  shopifyPlansUrl,
  dateFormat = "DD_MM_YYYY",
  className,
}: BillingShopifySectionProps) {
  const { t } = useTranslation("billing");

  const message =
    subscription.billingSource === "SHOPIFY"
      ? t("plans.shopifyManaged")
      : subscription.endsAt && subscription.planCode !== "FREE"
        ? t("plans.shopifyRenewAfter", { date: formatDate(subscription.endsAt, dateFormat) })
        : t("plans.shopifyUpgrade");

  return (
    <section
      aria-labelledby="billing-plans-heading"
      className={cn("space-y-3 text-start", className)}
    >
      <div className="space-y-1">
        <h2 id="billing-plans-heading" className="text-base font-semibold">
          {t("layout.changePlan")}
        </h2>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      {shopifyPlansUrl ? (
        <Button asChild size="sm">
          <a href={shopifyPlansUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" />
            {t("plans.manageInShopify")}
            <span className="sr-only">{t("plans.opensInNewTab")}</span>
          </a>
        </Button>
      ) : null}
    </section>
  );
}
