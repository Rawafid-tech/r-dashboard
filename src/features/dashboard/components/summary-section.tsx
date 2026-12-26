import type { ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PanelContent } from "@/features/dashboard/components/panel";
import { useOrderStats, usePreviousOrderStats } from "@/features/dashboard/hooks/use-stats";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import {
  formatCount,
  formatRate,
  formatWholeAmount,
  rateChange,
  relativeChange,
  type Change,
} from "@/features/dashboard/lib/format";
import type { CurrencyAmount, DateRange } from "@/features/dashboard/types";
import { cn } from "@/shared/lib/utils";

function codChange(current: CurrencyAmount[], previous: CurrencyAmount[]): Change | null {
  const [now] = current;
  const [before] = previous;
  if (current.length !== 1 || previous.length !== 1 || !now || !before) return null;
  return now.currency === before.currency ? relativeChange(now.amount, before.amount) : null;
}

interface SummarySectionProps {
  range: DateRange;
  previous: DateRange;
}

export function SummarySection({ range, previous }: SummarySectionProps) {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const query = useOrderStats(range);
  const previousStats = usePreviousOrderStats(previous).data;
  const before = query.isPlaceholderData ? undefined : previousStats;

  return (
    <section aria-label={t("summary.title")}>
      <PanelContent query={query} skeletonClassName="h-60 lg:h-32">
        {(stats) => (
          <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Figure
              label={t("summary.orders")}
              value={formatCount(stats.orders.total, intlLocale)}
              change={before ? relativeChange(stats.orders.total, before.orders.total) : null}
              goodDirection="up"
            />
            <Figure
              label={t("summary.deliveryRate")}
              value={formatRate(stats.deliveryRate, intlLocale)}
              change={before ? rateChange(stats.deliveryRate, before.deliveryRate) : null}
              inPoints
              noData={stats.deliveryRate === null}
              goodDirection="up"
            />
            <Figure
              label={t("summary.returnRate")}
              value={formatRate(stats.returnRate, intlLocale)}
              change={before ? rateChange(stats.returnRate, before.returnRate) : null}
              inPoints
              noData={stats.returnRate === null}
              goodDirection="down"
            />
            <Figure
              label={t("summary.cod")}
              value={
                stats.codOfDeliveredOrders.length === 0
                  ? "—"
                  : stats.codOfDeliveredOrders.map(({ currency, amount }) => (
                      <bdi key={currency} className="block">
                        {formatWholeAmount(amount, currency, intlLocale)}
                      </bdi>
                    ))
              }
              change={
                before ? codChange(stats.codOfDeliveredOrders, before.codOfDeliveredOrders) : null
              }
              noData={stats.codOfDeliveredOrders.length === 0}
              goodDirection="up"
            />
          </dl>
        )}
      </PanelContent>
    </section>
  );
}

interface FigureProps {
  label: string;
  value: ReactNode;
  change: Change | null;
  goodDirection: "up" | "down";
  inPoints?: boolean;
  noData?: boolean;
}

function Figure({ label, value, change, goodDirection, inPoints, noData }: FigureProps) {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const Arrow = change?.direction === "down" ? ArrowDown : ArrowUp;

  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-card p-4 sm:p-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-xl leading-tight font-semibold tracking-tight tabular-nums sm:text-3xl",
          noData ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {value}
      </dd>
      <dd className="text-xs">
        {change === null || change.direction === "same" ? (
          <span className="text-muted-foreground">
            {t(change ? "change.same" : noData ? "change.noData" : "change.none")}
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-medium",
              change.direction === goodDirection ? "text-success-text" : "text-destructive-text",
            )}
          >
            <Arrow className="size-3.5 shrink-0" aria-hidden="true" />
            {t(`change.${change.direction}${inPoints ? "Points" : ""}`, {
              value: inPoints
                ? (change.size * 100).toLocaleString(intlLocale, { maximumFractionDigits: 1 })
                : formatRate(change.size, intlLocale),
            })}
          </span>
        )}
      </dd>
    </div>
  );
}
