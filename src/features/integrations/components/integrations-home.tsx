import { Copy, Download, MapPin, Send, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Badge, Button } from "@/shared/components/ui";
import { PageHeader } from "@/shared/components/layout/page-header";
import { ShopifyLogo, WhatsAppLogo, WooCommerceLogo } from "@/features/integrations/components/brand-logos";
import { SalesChannels } from "@/features/integrations/components/sales-channels";
import { useWooPluginRelease } from "@/features/integrations/hooks/use-woo-plugin-release";
import { supportWhatsAppUrl, WOO_PLUGIN_DOWNLOAD_URL } from "@/features/integrations/lib/config";
import { useLocaleStore } from "@/stores/locale.store";

const WOO_FEATURES: { key: string; icon: LucideIcon }[] = [
  { key: "autoSend", icon: Send },
  { key: "bookFromOrder", icon: Truck },
  { key: "customerTracking", icon: MapPin },
];

const WOO_STEPS = ["download", "upload", "activate", "connect"] as const;

export function IntegrationsHome() {
  const { t } = useTranslation("integrations");

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title={t("hero.title")} description={t("hero.subtitle")} />
      <WooCommerceCard />
      <SalesChannels />
      <section aria-labelledby="integrations-upcoming" className="flex flex-col gap-3">
        <h2 id="integrations-upcoming" className="text-sm font-medium text-muted-foreground">
          {t("upcoming.title")}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          <li>
            <ShopifyCard />
          </li>
          <li>
            <RequestPlatformCard />
          </li>
        </ul>
      </section>
    </div>
  );
}

function WooCommerceCard() {
  const { t } = useTranslation("integrations");
  const locale = useLocaleStore((state) => state.locale);
  const release = useWooPluginRelease();
  const available = WOO_PLUGIN_DOWNLOAD_URL !== null && release.data != null;
  const unavailable = WOO_PLUGIN_DOWNLOAD_URL === null || release.data === null || release.isError;

  const updatedOn = release.data?.last_updated
    ? new Date(release.data.last_updated).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const copyDownloadLink = useCallback(async () => {
    if (!WOO_PLUGIN_DOWNLOAD_URL) return;
    try {
      await navigator.clipboard.writeText(WOO_PLUGIN_DOWNLOAD_URL);
      toast.success(t("woo.copied"));
    } catch {
      toast.error(t("woo.copyFailed"));
    }
  }, [t]);

  return (
    <article
      aria-labelledby="integrations-woo-title"
      className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-xs"
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#873EFF]/10 ring-1 ring-[#873EFF]/20"
              aria-hidden="true"
            >
              <WooCommerceLogo className="w-9" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="integrations-woo-title" className="text-lg font-semibold text-foreground">
                  {t("woo.title")}
                </h2>
                {available ? (
                  <Badge variant="success">{t("woo.available")}</Badge>
                ) : unavailable ? (
                  <Badge variant="muted">{t("comingSoon")}</Badge>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{t("woo.tagline")}</p>
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t("woo.description")}</p>
          <ul className="flex flex-wrap gap-2">
            {WOO_FEATURES.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
              >
                <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                {t(`woo.features.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        <aside className="flex flex-col justify-center gap-3 border-t border-border/70 bg-muted/30 p-5 sm:p-6 lg:border-t-0 lg:border-s">
          {available ? (
            <>
              <Button asChild size="lg" className="w-full">
                <a href={WOO_PLUGIN_DOWNLOAD_URL ?? undefined} download>
                  <Download aria-hidden="true" />
                  {t("woo.download")}
                </a>
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={copyDownloadLink}>
                <Copy aria-hidden="true" />
                {t("woo.copyLink")}
              </Button>
              <dl className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-xs">
                <dt className="text-muted-foreground">{t("woo.details.version")}</dt>
                <dd className="text-end font-medium text-foreground" dir="ltr">
                  {release.data?.version}
                </dd>
                <dt className="text-muted-foreground">{t("woo.details.wordpress")}</dt>
                <dd className="text-end font-medium text-foreground" dir="ltr">
                  {release.data?.requires}+
                </dd>
                <dt className="text-muted-foreground">{t("woo.details.php")}</dt>
                <dd className="text-end font-medium text-foreground" dir="ltr">
                  {release.data?.requires_php}+
                </dd>
                {updatedOn ? (
                  <>
                    <dt className="text-muted-foreground">{t("woo.details.updated")}</dt>
                    <dd className="text-end font-medium text-foreground">{updatedOn}</dd>
                  </>
                ) : null}
              </dl>
            </>
          ) : (
            <>
              <Button size="lg" className="w-full" disabled>
                <Download aria-hidden="true" />
                {release.isLoading ? t("woo.checking") : t("woo.download")}
              </Button>
              {unavailable ? <p className="text-xs text-muted-foreground">{t("woo.unavailable")}</p> : null}
            </>
          )}
        </aside>
      </div>

      <div className="border-t border-border/70 p-5 sm:p-6">
        <h3 className="text-sm font-medium text-foreground">{t("woo.steps.title")}</h3>
        <ol className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WOO_STEPS.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-primary/15"
                aria-hidden="true"
              >
                {(index + 1).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{t(`woo.steps.${step}.title`)}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{t(`woo.steps.${step}.hint`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-xs text-muted-foreground">{t("woo.updates")}</p>
      </div>
    </article>
  );
}

function UpcomingCard({
  logo,
  title,
  badge,
  description,
  action,
}: {
  logo: ReactNode;
  title: string;
  badge?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex h-full items-start gap-3 rounded-xl border border-dashed border-border bg-card p-5">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted"
        aria-hidden="true"
      >
        {logo}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          {badge ? <Badge variant="muted">{badge}</Badge> : null}
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}

function ShopifyCard() {
  const { t } = useTranslation("integrations");

  return (
    <UpcomingCard
      logo={<ShopifyLogo className="size-6" />}
      title={t("shopify.title")}
      badge={t("comingSoon")}
      description={t("shopify.description")}
    />
  );
}

function RequestPlatformCard() {
  const { t } = useTranslation("integrations");

  return (
    <UpcomingCard
      logo={<WhatsAppLogo className="size-6" />}
      title={t("request.title")}
      description={t("request.description")}
      action={
        <Button asChild variant="outline" size="sm">
          <a href={supportWhatsAppUrl(t("request.message"))} target="_blank" rel="noopener noreferrer">
            <WhatsAppLogo aria-hidden="true" />
            {t("request.action")}
          </a>
        </Button>
      }
    />
  );
}
