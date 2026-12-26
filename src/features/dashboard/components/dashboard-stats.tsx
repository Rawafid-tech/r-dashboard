import { AttentionSection } from "@/features/dashboard/components/attention-section";
import {
  CarriersSection,
  GovernoratesSection,
  SourcesSection,
} from "@/features/dashboard/components/breakdown-sections";
import { DailySection } from "@/features/dashboard/components/daily-section";
import { PipelineSection } from "@/features/dashboard/components/pipeline-section";
import { SummarySection } from "@/features/dashboard/components/summary-section";
import type { DateRange } from "@/features/dashboard/types";

interface DashboardStatsProps {
  range: DateRange;
  previous: DateRange;
}

export function DashboardStats({ range, previous }: DashboardStatsProps) {
  return (
    <>
      <SummarySection range={range} previous={previous} />
      <div className="grid gap-4 lg:grid-cols-3">
        <DailySection range={range} className="lg:col-span-2" />
        <AttentionSection />
      </div>
      <PipelineSection />
      <div className="grid gap-4 lg:grid-cols-2">
        <CarriersSection range={range} />
        <GovernoratesSection range={range} />
      </div>
      <SourcesSection range={range} />
    </>
  );
}
