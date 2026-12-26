import type { ReactNode } from "react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui";
import { cn } from "@/shared/lib/utils";

const DEFAULT_LIMIT = 5;

export interface BarListItem {
  key: string;
  label: ReactNode;
  value: string;
  detail?: string;
  percent: number;
}

interface BarListProps {
  items: BarListItem[];
  limit?: number;
  barClassName?: string;
  className?: string;
}

export function BarList({
  items,
  limit = DEFAULT_LIMIT,
  barClassName = "bg-primary",
  className,
}: BarListProps) {
  const { t } = useTranslation("dashboard");
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const rows = expanded ? items : items.slice(0, limit);

  return (
    <div className="space-y-3">
      <ul id={listId} className={cn("grid gap-x-8 gap-y-4", className)}>
        {rows.map(({ key, label, value, detail, percent }) => (
          <li key={key} className="min-w-0 space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-foreground">{label}</span>
              <span className="shrink-0 font-medium tabular-nums text-foreground">{value}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div className={cn("h-full rounded-full", barClassName)} style={{ width: `${percent}%` }} />
            </div>
            {detail ? <p className="text-xs text-muted-foreground">{detail}</p> : null}
          </li>
        ))}
      </ul>
      {items.length > limit ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ms-2 text-muted-foreground"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? t("breakdown.showLess") : t("breakdown.showAll")}
        </Button>
      ) : null}
    </div>
  );
}
