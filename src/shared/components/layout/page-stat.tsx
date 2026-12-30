import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

interface PageStatProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}

export function PageStat({ label, value, hint, className }: PageStatProps) {
  return (
    <div
      className={cn(
        "flex min-h-9 items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-sm sm:justify-start",
        className,
      )}
    >
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold tabular-nums text-foreground">{value}</p>
      {hint ? (
        <p className="border-s border-border ps-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
