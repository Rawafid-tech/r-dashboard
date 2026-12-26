import type { ReactElement } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge, Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui";
import { cn } from "@/shared/lib/utils";
import { ShipmentUsageMeter } from "@/features/subscription/components/shipment-usage-meter";
import { getShipmentUsage } from "@/features/subscription/lib/shipment-usage";
import type { SubscriptionQuota } from "@/features/subscription/types";
import { useLocaleStore } from "@/stores/locale.store";
import {
  groupMerchantNavItems,
  type MerchantNavItem,
} from "@/shared/components/layout/merchant-nav";
import {
  sidebarNavActiveClassName,
  sidebarNavItemClassName,
} from "@/shared/components/layout/sidebar-nav-styles";
import { toIntlLocale } from "@/shared/lib/intl-locale";

interface MerchantSidebarNavItemProps {
  item: MerchantNavItem;
  collapsed: boolean;
  tooltipSide: "left" | "right";
  onNavigate?: () => void;
}

function withCollapsedTooltip(
  node: ReactElement,
  label: string,
  collapsed: boolean,
  tooltipSide: "left" | "right",
) {
  if (!collapsed) return node;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="flex w-full justify-center">{node}</span>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  );
}

export function MerchantSidebarNavItem({
  item,
  collapsed,
  tooltipSide,
  onNavigate,
}: MerchantSidebarNavItemProps) {
  const { t } = useTranslation("common");
  const label = t(`nav.${item.key}`);
  const tooltipLabel = item.enabled
    ? label
    : `${label} — ${t("comingSoon")}`;

  const itemClassName = sidebarNavItemClassName(collapsed, item.enabled);

  const icon = <item.icon className="size-4 shrink-0" aria-hidden="true" />;

  if (!item.enabled) {
    return withCollapsedTooltip(
      <div
        className={itemClassName}
        aria-disabled="true"
        aria-label={tooltipLabel}
      >
        {icon}
        {!collapsed ? (
          <>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <Badge variant="muted" className="ms-auto shrink-0 text-[10px]">
              {t("comingSoon")}
            </Badge>
          </>
        ) : null}
      </div>,
      tooltipLabel,
      collapsed,
      tooltipSide,
    );
  }

  const link = (
    <NavLink
      to={item.href}
      end={item.href === "/"}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          itemClassName,
          sidebarNavActiveClassName(isActive, collapsed),
        )
      }
    >
      {icon}
      {!collapsed ? <span className="min-w-0 flex-1 truncate">{label}</span> : null}
    </NavLink>
  );

  return withCollapsedTooltip(link, tooltipLabel, collapsed, tooltipSide);
}

interface MerchantSidebarNavListProps {
  collapsed: boolean;
  tooltipSide: "left" | "right";
  items: MerchantNavItem[];
  onNavigate?: () => void;
  className?: string;
  id?: string;
}

export function MerchantSidebarNavList({
  collapsed,
  tooltipSide,
  items,
  onNavigate,
  className,
  id = "merchant-sidebar-nav",
}: MerchantSidebarNavListProps) {
  const { t } = useTranslation("dashboard");
  const sections = groupMerchantNavItems(items);

  return (
    <nav
      id={id}
      className={cn("flex-1 overflow-y-auto px-2 py-3", className)}
      aria-label={t("shell.sidebarLabel")}
    >
      {sections.map((section, index) => {
        const headingId = `${id}-${section.group}`;
        const showHeading = section.group !== "overview";

        return (
          <div key={section.group} className={cn(index > 0 && "mt-4")}>
            {showHeading && !collapsed ? (
              <p
                id={headingId}
                className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80"
              >
                {t(`shell.navGroups.${section.group}`)}
              </p>
            ) : null}
            {showHeading && collapsed ? (
              <div
                className="mx-auto mb-2 h-px w-6 bg-sidebar-border"
                aria-hidden="true"
              />
            ) : null}
            <ul
              className="space-y-1"
              aria-labelledby={showHeading && !collapsed ? headingId : undefined}
            >
              {section.items.map((item) => (
                <li key={item.key}>
                  <MerchantSidebarNavItem
                    item={item}
                    collapsed={collapsed}
                    tooltipSide={tooltipSide}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

interface MerchantSidebarPlanFooterProps {
  collapsed: boolean;
  planName?: string;
  quota?: SubscriptionQuota | null;
  tooltipSide: "left" | "right";
  className?: string;
}

export function MerchantSidebarPlanFooter({
  collapsed,
  planName,
  quota,
  tooltipSide,
  className,
}: MerchantSidebarPlanFooterProps) {
  const { t } = useTranslation(["common", "dashboard"]);
  const locale = useLocaleStore((state) => state.locale);
  const resolvedPlan = planName ?? t("common:common.loading");
  const usage = quota ? getShipmentUsage(quota) : null;
  const intlLocale = toIntlLocale(locale);
  const planTooltip =
    usage && !usage.unlimited
      ? t("dashboard:shell.currentPlanUsage", {
          plan: resolvedPlan,
          used: usage.used.toLocaleString(intlLocale),
          limit: usage.limit.toLocaleString(intlLocale),
        })
      : t("dashboard:shell.currentPlanValue", {
          plan: resolvedPlan,
        });
  const collapsedPlanLabel = planName
    ? planName.slice(0, 2).toUpperCase()
    : "…";

  if (collapsed) {
    return withCollapsedTooltip(
      <NavLink
        to="/billing"
        className={cn(
          "mx-auto grid size-9 place-items-center rounded-md border border-sidebar-border bg-sidebar-accent text-[10px] font-bold uppercase text-sidebar-accent-foreground outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring/40",
          className,
        )}
        aria-label={planTooltip}
      >
        {collapsedPlanLabel}
      </NavLink>,
      planTooltip,
      true,
      tooltipSide,
    );
  }

  return (
    <NavLink
      to="/billing"
      className={cn(
        "block rounded-md border border-sidebar-border bg-sidebar-accent/50 px-3 py-2 transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring/40",
        className,
      )}
      aria-label={planTooltip}
    >
      <p className="text-xs text-muted-foreground">
        {t("dashboard:shell.currentPlan")}
      </p>
      <p className="mt-0.5 truncate text-sm font-semibold">{resolvedPlan}</p>
      {quota ? <ShipmentUsageMeter quota={quota} className="mt-2" /> : null}
    </NavLink>
  );
}
