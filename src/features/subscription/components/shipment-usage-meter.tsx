import type { ReactNode } from "react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { getShipmentUsage } from "@/features/subscription/lib/shipment-usage";
import type { SubscriptionQuota } from "@/features/subscription/types";
import { useLocaleStore } from "@/stores/locale.store";
import { cn } from "@/shared/lib/utils";
import { toIntlLocale } from "@/shared/lib/intl-locale";

interface ShipmentUsageMeterProps {
  quota: SubscriptionQuota;
  size?: "sm" | "md";
  className?: string;
  children?: ReactNode;
}

export function ShipmentUsageMeter({
  quota,
  size = "sm",
  className,
  children,
}: ShipmentUsageMeterProps) {
  const { t } = useTranslation("billing");
  const locale = useLocaleStore((state) => state.locale);
  const intlLocale = toIntlLocale(locale);
  const labelId = useId();
  const usage = getShipmentUsage(quota);

  if (usage.unlimited) {
    return (
      <p className={cn("text-xs text-muted-foreground", className)}>{t("usage.unlimited")}</p>
    );
  }

  const value = t("usage.value", {
    used: usage.used.toLocaleString(intlLocale),
    limit: usage.limit.toLocaleString(intlLocale),
  });

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span id={labelId} className="text-muted-foreground">
          {t("usage.label")}
        </span>
        <span
          className={cn(
            "shrink-0 font-medium tabular-nums",
            usage.level === "warning" && "text-warning-text",
            usage.level === "full" && "text-destructive-text",
          )}
        >
          {value}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={usage.limit}
        aria-valuenow={Math.min(usage.used, usage.limit)}
        aria-valuetext={value}
        className={cn("overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1" : "h-1.5")}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none",
            usage.level === "normal" && "bg-primary",
            usage.level === "warning" && "bg-warning",
            usage.level === "full" && "bg-destructive",
          )}
          style={{ width: `${usage.percent}%` }}
        />
      </div>
      {usage.level === "full" ? (
        <p className="text-xs font-medium text-destructive-text">{t("usage.full")}</p>
      ) : null}
      {children}
    </div>
  );
}
