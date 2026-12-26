import { lazy, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Skeleton } from "@/shared/components/ui";
import { SeriesKey } from "@/features/dashboard/components/series-key";
import { DAILY_SERIES } from "@/features/dashboard/lib/daily-series";
import { EmptyNote, Panel, PanelContent } from "@/features/dashboard/components/panel";
import { useDailyStats } from "@/features/dashboard/hooks/use-stats";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { formatCount, formatDay } from "@/features/dashboard/lib/format";
import type { DailyStats, DateRange } from "@/features/dashboard/types";

const DailyChart = lazy(() => import("@/features/dashboard/components/daily-chart"));

interface DailySectionProps {
  range: DateRange;
  className?: string;
}

export function DailySection({ range, className }: DailySectionProps) {
  const { t } = useTranslation("dashboard");
  const query = useDailyStats(range);
  const { intlLocale } = useStatsLocale();
  const [asTable, setAsTable] = useState(false);

  return (
    <Panel
      title={t("daily.title")}
      className={className}
      actions={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-me-2 text-muted-foreground"
          onClick={() => setAsTable((current) => !current)}
        >
          {asTable ? t("daily.showChart") : t("daily.showTable")}
        </Button>
      }
    >
      <PanelContent query={query} skeletonClassName="h-72">
        {({ days }) =>
          days.every((day) => DAILY_SERIES.every(({ key }) => day[key] === 0)) ? (
            <EmptyNote>{t("empty")}</EmptyNote>
          ) : asTable ? (
            <DailyTable days={days} />
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                {DAILY_SERIES.map((series) => (
                  <li key={series.key} className="flex items-center gap-2">
                    <SeriesKey series={series} />
                    {t(`daily.${series.key}`)}
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatCount(
                        days.reduce((total, day) => total + day[series.key], 0),
                        intlLocale,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <Suspense fallback={<Skeleton className="h-72" />}>
                <DailyChart key={`${days[0]?.date}-${days.length}`} days={days} />
              </Suspense>
            </div>
          )
        }
      </PanelContent>
    </Panel>
  );
}

function DailyTable({ days }: { days: DailyStats[] }) {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={t("daily.title")}
      className="max-h-72 overflow-auto rounded-md border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table className="w-full text-sm">
        <caption className="sr-only">{t("daily.title")}</caption>
        <thead className="sticky top-0 bg-muted">
          <tr>
            {["day", ...DAILY_SERIES.map(({ key }) => key)].map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground"
              >
                {t(`daily.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {[...days].reverse().map((day) => (
            <tr key={day.date}>
              <th scope="row" className="px-4 py-2.5 text-start font-normal text-foreground">
                {formatDay(day.date, intlLocale, true)}
              </th>
              {DAILY_SERIES.map(({ key }) => (
                <td key={key} className="px-4 py-2.5 tabular-nums">
                  {formatCount(day[key], intlLocale)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
