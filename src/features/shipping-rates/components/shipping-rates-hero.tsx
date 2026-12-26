import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/shared/components/layout/page-header";
import { PageStat } from "@/shared/components/layout/page-stat";
import { toIntlLocale } from "@/shared/lib/intl-locale";

interface ShippingRatesHeroProps {
  withCard?: number;
  total?: number;
}

export function ShippingRatesHero({ withCard, total }: ShippingRatesHeroProps) {
  const { t, i18n } = useTranslation("shippingRates");
  const intlLocale = toIntlLocale(i18n.language);
  const showStat = typeof withCard === "number" && typeof total === "number" && total > 0;

  return (
    <PageHeader
      title={t("hero.title")}
      description={t("hero.subtitle")}
      actions={
        showStat ? (
          <PageStat
            label={t("hero.withCardLabel")}
            value={t("hero.withCardValue", {
              count: withCard.toLocaleString(intlLocale),
              total: total.toLocaleString(intlLocale),
            })}
          />
        ) : null
      }
      footer={
        <p className="flex max-w-3xl items-start gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          {t("estimateNote")}
        </p>
      }
    />
  );
}
