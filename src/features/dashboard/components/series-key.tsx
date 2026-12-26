import type { DailySeries } from "@/features/dashboard/lib/daily-series";

export function SeriesKey({ series }: { series: DailySeries }) {
  return (
    <svg width="18" height="4" aria-hidden="true" className="shrink-0">
      <line
        x1="0"
        y1="2"
        x2="18"
        y2="2"
        stroke={series.color}
        strokeWidth="2.5"
        strokeDasharray={series.dash}
      />
    </svg>
  );
}
