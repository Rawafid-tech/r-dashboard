import { useTranslation } from "react-i18next";
import { PageHeader } from "@/shared/components/layout/page-header";

interface BillingHeroProps {
  shopifyManaged?: boolean;
}

export function BillingHero({ shopifyManaged = false }: BillingHeroProps) {
  const { t } = useTranslation("billing");

  return (
    <PageHeader
      title={t("hero.title")}
      description={t(shopifyManaged ? "hero.shopifyDescription" : "hero.description")}
      className="text-start"
    />
  );
}
