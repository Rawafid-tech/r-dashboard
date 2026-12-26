import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMe } from "@/features/account/hooks/use-me";
import { DashboardStart } from "@/features/dashboard/components/dashboard-start";
import { DashboardStats } from "@/features/dashboard/components/dashboard-stats";
import { CustomRangeFields, PeriodSelect } from "@/features/dashboard/components/period-picker";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { formatDay } from "@/features/dashboard/lib/format";
import {
  addDays,
  DEFAULT_STATS_PERIOD,
  previousRange,
  readStatsPeriod,
  resolveRange,
  type StatsPeriod,
} from "@/features/dashboard/lib/period";
import type { DateRange } from "@/features/dashboard/types";
import { useOrderCounts } from "@/features/orders/hooks/use-order-counts";
import { PageLoader } from "@/shared/components/feedback/page-loader";
import { PageHeader } from "@/shared/components/layout/page-header";
import { useMerchantPermissions } from "@/shared/hooks/use-merchant-permissions";
import { zonedDateOf } from "@/shared/lib/zoned-date";

export function DashboardHome() {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const { data: user } = useMe();
  const { isLoading, canReadOrders, canReadShipments } = useMerchantPermissions();
  const canReadStats = canReadOrders && canReadShipments;
  const { data: orderCounts } = useOrderCounts({ enabled: canReadStats });
  const [searchParams, setSearchParams] = useSearchParams();

  const hasNoOrders =
    orderCounts !== undefined && Object.values(orderCounts).every((count) => count === 0);
  const showStats = canReadStats && !hasNoOrders;

  const today = zonedDateOf(new Date().toISOString());
  const period = readStatsPeriod(searchParams.get("period"));
  const custom = {
    from: searchParams.get("from") ?? "",
    lastDay: searchParams.get("to") ?? "",
  };
  const range = resolveRange(period, today, custom);
  const previous = range ? previousRange(period, range) : null;

  const handlePeriodChange = (next: StatsPeriod) => {
    const params = new URLSearchParams();
    if (next !== DEFAULT_STATS_PERIOD) params.set("period", next);
    if (next === "custom") {
      const start = range ?? resolveRange(DEFAULT_STATS_PERIOD, today, custom);
      params.set("from", start?.from ?? today);
      params.set("to", start ? addDays(start.to, -1) : today);
    }
    setSearchParams(params, { replace: true });
  };

  const handleCustomChange = (dates: { from?: string; lastDay?: string }) => {
    setSearchParams(
      { period: "custom", from: dates.from ?? custom.from, to: dates.lastDay ?? custom.lastDay },
      { replace: true },
    );
  };

  const describe = ({ from, to }: DateRange) => {
    const lastDay = addDays(to, -1);
    const withYear = from.slice(0, 4) !== today.slice(0, 4);
    const start = formatDay(from, intlLocale, withYear);
    return from === lastDay ? start : `${start} – ${formatDay(lastDay, intlLocale, withYear)}`;
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">
      <PageHeader
        title={t("hero.greeting", { name: user?.firstName ?? t("hero.fallbackName") })}
        description={
          !canReadStats
            ? t("limitedAccess")
            : showStats && range && previous
              ? t("period.comparison", { current: describe(range), previous: describe(previous) })
              : undefined
        }
        actions={showStats ? <PeriodSelect period={period} onChange={handlePeriodChange} /> : null}
        footer={
          showStats && period === "custom" ? (
            <CustomRangeFields
              from={custom.from}
              lastDay={custom.lastDay}
              today={today}
              invalid={range === null}
              onChange={handleCustomChange}
            />
          ) : null
        }
      />

      {canReadStats && hasNoOrders ? <DashboardStart /> : null}
      {showStats && range && previous ? <DashboardStats range={range} previous={previous} /> : null}
    </div>
  );
}
