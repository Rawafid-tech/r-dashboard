import { Download, ShoppingBag, Store } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui";
import { PageHeader } from "@/shared/components/layout/page-header";
import { useWooPluginRelease } from "@/features/integrations/hooks/use-woo-plugin-release";
import { WOO_PLUGIN_DOWNLOAD_URL } from "@/features/integrations/lib/config";
import { useLocaleStore } from "@/stores/locale.store";

const WOO_STEPS = ["download", "upload", "activate", "connect"] as const;

export function IntegrationsHome() {
  const { t } = useTranslation("integrations");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("hero.title")} description={t("hero.subtitle")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <WooCommerceCard />
        <ShopifyCard />
      </div>
    </div>
  );
}

function PlatformCard({
  icon,
  title,
  badge,
  description,
  children,
  footer,
}: {
  icon: ReactNode;
  title: string;
  badge: ReactNode;
  description: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
            {icon}
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <CardTitle className="text-base">{title}</CardTitle>
            {badge}
          </div>
        </div>
        <CardDescription className="pt-2">{description}</CardDescription>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
      {footer ? <CardFooter className="flex flex-wrap items-center gap-3 border-t py-4">{footer}</CardFooter> : null}
    </Card>
  );
}

function WooCommerceCard() {
  const { t } = useTranslation("integrations");
  const locale = useLocaleStore((state) => state.locale);
  const release = useWooPluginRelease();
  const available = WOO_PLUGIN_DOWNLOAD_URL !== null && release.data != null;
  const unavailable = WOO_PLUGIN_DOWNLOAD_URL === null || release.data === null || release.isError;

  const releasedOn = release.data?.last_updated
    ? new Date(release.data.last_updated).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <PlatformCard
      icon={<Store className="size-5" aria-hidden />}
      title={t("woo.title")}
      badge={
        available ? (
          <Badge variant="success">{t("woo.version", { version: release.data?.version })}</Badge>
        ) : unavailable ? (
          <Badge variant="muted">{t("comingSoon")}</Badge>
        ) : null
      }
      description={t("woo.description")}
      footer={
        <>
          {available ? (
            <Button asChild>
              <a href={WOO_PLUGIN_DOWNLOAD_URL ?? undefined} download>
                <Download className="size-4" aria-hidden />
                {t("woo.download")}
              </a>
            </Button>
          ) : (
            <Button disabled>
              <Download className="size-4" aria-hidden />
              {release.isLoading ? t("woo.checking") : t("woo.download")}
            </Button>
          )}
          {available && release.data ? (
            <span className="text-xs text-muted-foreground">
              {t("woo.requirements", {
                wordpress: release.data.requires,
                php: release.data.requires_php,
              })}
              {releasedOn ? ` · ${t("woo.released", { date: releasedOn })}` : ""}
            </span>
          ) : unavailable ? (
            <span className="text-xs text-muted-foreground">{t("woo.unavailable")}</span>
          ) : null}
        </>
      }
    >
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm text-muted-foreground marker:text-foreground">
        {WOO_STEPS.map((step) => (
          <li key={step}>{t(`woo.steps.${step}`)}</li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted-foreground">{t("woo.updates")}</p>
    </PlatformCard>
  );
}

function ShopifyCard() {
  const { t } = useTranslation("integrations");

  return (
    <PlatformCard
      icon={<ShoppingBag className="size-5" aria-hidden />}
      title={t("shopify.title")}
      badge={<Badge variant="muted">{t("comingSoon")}</Badge>}
      description={t("shopify.description")}
    />
  );
}
