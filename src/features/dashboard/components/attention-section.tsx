import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronRight, Clock, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui";
import { ShipmentStatusBadge } from "@/features/shipments/components/shipment-status-badge";
import { shipmentCarrierLabel } from "@/features/shipments/lib/shipment-connection-label";
import { EmptyNote, Panel, PanelContent } from "@/features/dashboard/components/panel";
import { useAttentionStats } from "@/features/dashboard/hooks/use-stats";
import { useStatsLocale } from "@/features/dashboard/hooks/use-stats-locale";
import { formatCount } from "@/features/dashboard/lib/format";
import { shipmentsToReview } from "@/features/dashboard/lib/shipments-to-review";
import type { FlaggedList, FlaggedShipment } from "@/features/dashboard/types";
import { formatRelativeTime } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

const PREVIEW_ROWS = 3;

export function AttentionSection({ className }: { className?: string }) {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const query = useAttentionStats();

  return (
    <Panel title={t("attention.title")} className={className}>
      <PanelContent query={query} skeletonClassName="h-64">
        {({ days, stuck, issues }) =>
          stuck.count === 0 && issues.count === 0 ? (
            <EmptyNote>{t("attention.empty")}</EmptyNote>
          ) : (
            <>
              <div className="divide-y divide-border border-b border-border">
                <FlaggedCount
                  icon={AlertTriangle}
                  tone="text-destructive-text"
                  title={t("attention.issues")}
                  list={issues}
                />
                <FlaggedCount
                  icon={Clock}
                  tone="text-warning-text"
                  title={t("attention.stuck", {
                    count: days,
                    days: formatCount(days, intlLocale),
                  })}
                  list={stuck}
                />
              </div>
              <h3 className="mt-4 mb-1 text-xs text-muted-foreground">{t("attention.toReview")}</h3>
              <ShipmentLinks shipments={shipmentsToReview({ issues, stuck }, PREVIEW_ROWS)} />
            </>
          )
        }
      </PanelContent>
    </Panel>
  );
}

interface FlaggedCountProps {
  icon: LucideIcon;
  tone: string;
  title: string;
  list: FlaggedList;
}

function FlaggedCount({ icon: Icon, tone, title, list }: FlaggedCountProps) {
  const { t } = useTranslation("dashboard");
  const { intlLocale } = useStatsLocale();
  const [open, setOpen] = useState(false);
  const total = formatCount(list.count, intlLocale);
  const color = list.count > 0 ? tone : "text-muted-foreground";
  const content = (
    <>
      <Icon className={cn("size-4 shrink-0", color)} aria-hidden="true" />
      <span className="min-w-0 flex-1 text-start text-sm text-foreground">{title}</span>
      <span className={cn("text-xl font-semibold tabular-nums", color)}>{total}</span>
    </>
  );

  if (list.count === 0) {
    return <div className="flex items-center gap-3 py-2.5 pe-7">{content}</div>;
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("attention.openList", { title, total })}
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-sm py-2.5 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
          aria-hidden="true"
        />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="w3">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {list.count > list.shipments.length
                ? t("attention.notListed", {
                    shown: formatCount(list.shipments.length, intlLocale),
                    total,
                  })
                : t("attention.listDescription")}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ShipmentLinks shipments={list.shipments} />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ShipmentLinks({ shipments }: { shipments: FlaggedShipment[] }) {
  const { t } = useTranslation("dashboard");
  const { locale, intlLocale } = useStatsLocale();

  return (
    <ul className="divide-y divide-border/60">
      {shipments.map((shipment) => (
        <li key={shipment.shipmentId}>
          <Link
            to={`/shipments/${shipment.shipmentId}`}
            className="flex items-center justify-between gap-3 rounded-sm py-2.5 text-sm transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0">
              <span className="block truncate font-medium text-foreground">
                <bdi>{shipment.orderNumber}</bdi>
                <span className="font-normal text-muted-foreground">
                  {" · "}
                  {shipmentCarrierLabel(shipment.carrier, locale)}
                </span>
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {shipment.issueReason ? (
                  <bdi>{shipment.issueReason}</bdi>
                ) : (
                  t("attention.lastUpdate", {
                    time: formatRelativeTime(shipment.lastUpdateAt, intlLocale),
                  })
                )}
              </span>
            </span>
            <span className="shrink-0">
              <ShipmentStatusBadge status={shipment.status} kind={shipment.kind} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
