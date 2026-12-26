import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SeriesKey } from "@/features/dashboard/components/series-key";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { DAILY_SERIES, runningTotals, type DailySeries } from "@/features/dashboard/lib/daily-series";
import { formatCount, formatDay } from "@/features/dashboard/lib/format";
import type { DailyStats } from "@/features/dashboard/types";

const AXIS_TICK = { fill: "var(--color-muted-foreground)", fontSize: 12 };
const DRAW_MS = 900;
const STAGGER_MS = 150;

export default function DailyChart({ days }: { days: DailyStats[] }) {
  const { t } = useTranslation("dashboard");
  const { locale, intlLocale } = useStatsLocale();
  const fillId = useId();
  const totals = runningTotals(days);
  const series = DAILY_SERIES.filter(({ key }) => totals.some((day) => day[key] > 0));

  return (
    <div
      dir="ltr"
      className="h-72 [&_.recharts-surface]:rounded-sm [&_.recharts-surface]:outline-none [&_.recharts-surface:focus-visible]:ring-2 [&_.recharts-surface:focus-visible]:ring-ring"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={totals}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          title={t("daily.chartLabel")}
        >
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis
            dataKey="date"
            tick={{ ...AXIS_TICK, style: { direction: locale === "ar" ? "rtl" : "ltr" } }}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={24}
            interval="equidistantPreserveStart"
            tickFormatter={(date: string) => formatDay(date, intlLocale)}
          />
          <YAxis
            width="auto"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            allowDecimals={false}
            tickFormatter={(value: number) => formatCount(value, intlLocale)}
          />
          <Tooltip
            cursor={{ stroke: "var(--color-muted-foreground)", strokeOpacity: 0.4 }}
            animationDuration={150}
            content={({ active, label }) => {
              const index = active ? days.findIndex(({ date }) => date === label) : -1;
              const day = days[index];
              const total = totals[index];
              return day && total ? <DayTooltip day={day} total={total} series={series} /> : null;
            }}
          />
          {series.map(({ key, color, dash }, index) => {
            const shared = {
              dataKey: key,
              type: "monotone" as const,
              stroke: color,
              strokeWidth: 2.5,
              strokeDasharray: dash,
              strokeLinecap: "round" as const,
              dot: false,
              activeDot: { r: 5, stroke: "var(--color-card)", strokeWidth: 2, fill: color },
              animationBegin: index * STAGGER_MS,
              animationDuration: DRAW_MS,
              animationEasing: "ease-out" as const,
            };
            return key === "orders" ? (
              <Area key={key} {...shared} fill={`url(#${fillId})`} />
            ) : (
              <Line key={key} {...shared} />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DayTooltipProps {
  day: DailyStats;
  total: DailyStats;
  series: DailySeries[];
}

function DayTooltip({ day, total, series }: DayTooltipProps) {
  const { t } = useTranslation("dashboard");
  const { locale, intlLocale } = useStatsLocale();

  return (
    <div
      role="status"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="rounded-md border border-border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-sm"
    >
      <table>
        <thead className="text-muted-foreground">
          <tr>
            <th scope="col" className="pb-1.5 text-start font-normal">
              {formatDay(day.date, intlLocale, true)}
            </th>
            <th scope="col" className="ps-5 pb-1.5 text-end font-normal">
              {t("daily.onDay")}
            </th>
            <th scope="col" className="ps-5 pb-1.5 text-end font-normal">
              {t("daily.runningTotal")}
            </th>
          </tr>
        </thead>
        <tbody>
          {series.map((item) => (
            <tr key={item.key}>
              <th scope="row" className="py-0.5 text-start font-normal text-muted-foreground">
                <span className="flex items-center gap-2">
                  <SeriesKey series={item} />
                  {t(`daily.${item.key}`)}
                </span>
              </th>
              <td className="ps-5 text-end tabular-nums">{formatCount(day[item.key], intlLocale)}</td>
              <td className="ps-5 text-end font-semibold tabular-nums">
                {formatCount(total[item.key], intlLocale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
