import { useTranslation } from "react-i18next";
import { EmptyNote, Panel, PanelContent } from "@/features/dashboard/components/panel";
import { usePipelineStats } from "@/features/dashboard/hooks/use-stats";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { formatCount } from "@/features/dashboard/lib/format";
import { cn } from "@/shared/lib/utils";

const STAGES = [
  { key: "awaitingPickup", color: "bg-primary/35" },
  { key: "inTransit", color: "bg-primary/60" },
  { key: "outForDelivery", color: "bg-primary" },
  { key: "returning", color: "bg-warning" },
] as const;

export function PipelineSection() {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const query = usePipelineStats();

  return (
    <Panel title={t("pipeline.title")}>
      <PanelContent query={query} skeletonClassName="h-20">
        {(pipeline) =>
          STAGES.every(({ key }) => pipeline[key] === 0) ? (
            <EmptyNote>{t("pipeline.empty")}</EmptyNote>
          ) : (
            <div className="space-y-4">
              <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                {STAGES.map(({ key, color }) =>
                  pipeline[key] > 0 ? (
                    <div key={key} className={cn("min-w-1", color)} style={{ flexGrow: pipeline[key] }} />
                  ) : null,
                )}
              </div>
              <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {STAGES.map(({ key, color }) => (
                  <div key={key} className="min-w-0">
                    <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className={cn("size-2 shrink-0 rounded-xs", color)} aria-hidden="true" />
                      {t(`pipeline.${key}`)}
                    </dt>
                    <dd className="mt-0.5 text-xl font-semibold tabular-nums text-foreground">
                      {formatCount(pipeline[key], intlLocale)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )
        }
      </PanelContent>
    </Panel>
  );
}
