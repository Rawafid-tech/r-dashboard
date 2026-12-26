import { useTranslation } from "react-i18next";
import { BarList } from "@/features/dashboard/components/bar-list";
import { EmptyNote, Panel, PanelContent } from "@/features/dashboard/components/panel";
import {
  useCarriersStats,
  useGovernoratesStats,
  useOrderStats,
  useSpeedStats,
} from "@/features/dashboard/hooks/use-stats";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { rankCarriers, rankGovernorates, rankSources } from "@/features/dashboard/lib/breakdown";
import { formatCount, formatDuration, formatRate } from "@/features/dashboard/lib/format";
import type { DateRange } from "@/features/dashboard/types";
import { shipmentCarrierLabel } from "@/features/shipments/lib/shipment-connection-label";

function useCountLabel() {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  return (kind: "orders" | "shipments" | "returns", count: number) =>
    t(`count.${kind}`, { count, value: formatCount(count, intlLocale) });
}

function joinDetails(...details: (string | null)[]): string {
  return details.filter(Boolean).join(" · ");
}

export function CarriersSection({ range }: { range: DateRange }) {
  const { t } = useTranslation("dashboard");
  const { locale, intlLocale } = useStatsLocale();
  const countLabel = useCountLabel();
  const query = useCarriersStats(range);
  const speed = useSpeedStats(range).data;
  const { byRate, items } = rankCarriers(query.data?.carriers ?? []);

  const averageHours = (connectionId: string) =>
    speed?.carriers.find(({ carrier }) => carrier.connectionId === connectionId)?.timings.delivery
      .averageHours ?? null;

  return (
    <Panel title={t(byRate ? "breakdown.carriersByRate" : "breakdown.carriersByShipments")}>
      <PanelContent query={query} skeletonClassName="h-40">
        {() =>
          items.length === 0 ? (
            <EmptyNote>{t("empty")}</EmptyNote>
          ) : (
            <BarList
              items={items.map(({ row, percent }) => {
                const name = shipmentCarrierLabel(row, locale);
                const hours = averageHours(row.connectionId);
                const shipments = countLabel("shipments", row.deliveries.total);
                return {
                  key: row.connectionId,
                  label: (
                    <>
                      {name}
                      {row.connectionName && row.connectionName !== name ? (
                        <span className="text-muted-foreground">
                          {" · "}
                          <bdi>{row.connectionName}</bdi>
                        </span>
                      ) : null}
                    </>
                  ),
                  value: byRate ? formatRate(row.deliveryRate, intlLocale) : shipments,
                  detail: joinDetails(
                    byRate ? shipments : null,
                    hours === null
                      ? null
                      : t("breakdown.deliveryTime", { value: formatDuration(hours, intlLocale) }),
                  ),
                  percent,
                };
              })}
            />
          )
        }
      </PanelContent>
    </Panel>
  );
}

export function GovernoratesSection({ range }: { range: DateRange }) {
  const { t } = useTranslation("dashboard");
  const { locale, intlLocale } = useStatsLocale();
  const countLabel = useCountLabel();
  const query = useGovernoratesStats(range);
  const { byReturns, items } = rankGovernorates(query.data?.governorates ?? []);

  return (
    <Panel title={t(byReturns ? "breakdown.governoratesByReturns" : "breakdown.governoratesByOrders")}>
      <PanelContent query={query} skeletonClassName="h-40">
        {() =>
          items.length === 0 ? (
            <EmptyNote>{t("empty")}</EmptyNote>
          ) : (
            <BarList
              barClassName={byReturns ? "bg-warning" : undefined}
              items={items.map(({ row, percent }) => {
                const orders = countLabel("orders", row.orders.total);
                return {
                  key: row.governorate.id,
                  label: locale === "ar" ? row.governorate.nameAr : row.governorate.nameEn,
                  value: byReturns ? countLabel("returns", row.orders.returned) : orders,
                  detail: joinDetails(
                    byReturns ? orders : null,
                    row.deliveryRate === null
                      ? null
                      : t("breakdown.deliveryRate", {
                          value: formatRate(row.deliveryRate, intlLocale),
                        }),
                  ),
                  percent,
                };
              })}
            />
          )
        }
      </PanelContent>
    </Panel>
  );
}

export function SourcesSection({ range }: { range: DateRange }) {
  const { t } = useTranslation(["dashboard", "orders"]);
  const { intlLocale } = useStatsLocale();
  const countLabel = useCountLabel();
  const query = useOrderStats(range);

  return (
    <Panel title={t("breakdown.sources")}>
      <PanelContent query={query} skeletonClassName="h-24">
        {({ bySource }) =>
          bySource.length === 0 ? (
            <EmptyNote>{t("empty")}</EmptyNote>
          ) : (
            <BarList
              className="md:grid-cols-2"
              limit={6}
              items={rankSources(bySource).map(({ row, percent }) => ({
                key: `${row.source}-${row.channel?.id ?? ""}`,
                label: row.channel ? (
                  <bdi>{row.channel.name}</bdi>
                ) : row.source === "MANUAL" ? (
                  t("breakdown.manual")
                ) : (
                  t(`orders:source.${row.source}`)
                ),
                value: countLabel("orders", row.orders.total),
                detail:
                  row.deliveryRate === null
                    ? undefined
                    : t("breakdown.deliveryRate", {
                        value: formatRate(row.deliveryRate, intlLocale),
                      }),
                percent,
              }))}
            />
          )
        }
      </PanelContent>
    </Panel>
  );
}
