import type { ReactNode } from "react";
import { useId } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Skeleton } from "@/shared/components/ui";
import { cn } from "@/shared/lib/utils";

interface PanelProps {
  title: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({ title, actions, className, children }: PanelProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id={titleId} className="text-sm font-semibold text-foreground">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

interface PanelQuery<T> {
  data: T | undefined;
  isError: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  refetch: () => unknown;
}

interface PanelContentProps<T> {
  query: PanelQuery<T>;
  skeletonClassName: string;
  children: (data: T) => ReactNode;
}

export function PanelContent<T>({ query, skeletonClassName, children }: PanelContentProps<T>) {
  const { t } = useTranslation(["dashboard", "common"]);

  if (query.isError && (query.data === undefined || query.isPlaceholderData)) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3"
      >
        <p className="text-sm text-destructive-text">{t("errors.loadFailed")}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          <RefreshCw
            className={cn("size-3.5", query.isFetching && "animate-spin")}
            aria-hidden="true"
          />
          {t("errors.retry")}
        </Button>
      </div>
    );
  }

  if (query.data === undefined) {
    return (
      <div role="status">
        <span className="sr-only">{t("common:common.loading")}</span>
        <Skeleton className={cn("w-full rounded-lg", skeletonClassName)} />
      </div>
    );
  }

  return (
    <div
      aria-busy={query.isPlaceholderData || undefined}
      className={cn(
        "flex min-w-0 flex-1 flex-col transition-opacity",
        query.isPlaceholderData && "opacity-60",
      )}
    >
      {children(query.data)}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}
