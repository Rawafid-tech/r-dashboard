import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui";
import { useHasShopifyStore } from "@/features/integrations/hooks/use-has-shopify-store";

interface UpgradePlanButtonProps {
  className?: string;
}

export function UpgradePlanButton({ className }: UpgradePlanButtonProps) {
  const { t } = useTranslation("shipments");
  const { hasShopifyStore, shopifyPlansUrl } = useHasShopifyStore();

  if (hasShopifyStore) {
    if (!shopifyPlansUrl) return null;
    return (
      <Button type="button" size="sm" variant="outline" asChild className={className}>
        <a href={shopifyPlansUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" />
          {t("booking.upgradePlan")}
          <span className="sr-only">{t("billing:plans.opensInNewTab")}</span>
        </a>
      </Button>
    );
  }

  return (
    <Button type="button" size="sm" variant="outline" asChild className={className}>
      <Link to="/billing">{t("booking.upgradePlan")}</Link>
    </Button>
  );
}
