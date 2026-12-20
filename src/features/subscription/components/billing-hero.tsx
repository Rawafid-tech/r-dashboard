import { useTranslation } from "react-i18next";
import { PageHeader } from "@/shared/components/layout/page-header";

interface BillingHeroProps {
  shopifyLocked?: boolean;
}

export function BillingHero({ shopifyLocked = false }: BillingHeroProps) {
  const { t } = useTranslation("billing");

  return (
    <PageHeader
      title={t("hero.title")}
      description={t(shopifyLocked ? "hero.shopifyDescription" : "hero.description")}
      className="text-start"
    />
  );
}
