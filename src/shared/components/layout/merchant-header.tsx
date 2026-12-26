import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui";
import { AuthLocaleThemeControls } from "@/features/auth/components/auth-locale-theme-controls";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { WalletHeaderPopover } from "@/features/wallet/components/wallet-header-popover";
import { SidebarExpandButton } from "@/shared/components/layout/sidebar-toggle-button";
import { MerchantAppBreadcrumbs } from "@/shared/components/layout/app-breadcrumbs";
import { RawafidLogoMark } from "@/shared/components/layout/rawafid-logo-mark";
import { useSidebar } from "@/shared/components/layout/sidebar-provider";
import { cn } from "@/shared/lib/utils";

interface MerchantHeaderProps {
  userName?: string;
  userEmail?: string;
  userAvatarUrl?: string | null;
  className?: string;
}

function getInitials(name?: string) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";

  const first = parts[0] ?? "";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();

  const second = parts[1] ?? "";
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export function MerchantHeader({
  userName,
  userEmail,
  userAvatarUrl,
  className,
}: MerchantHeaderProps) {
  const { t } = useTranslation(["common", "dashboard"]);
  const { mobileOpen, setMobileOpen, isMobile, collapsed } = useSidebar();
  const logoutMutation = useLogout();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background px-4 sm:px-5 md:gap-3",
        className,
      )}
    >
      {isMobile ? (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={t("dashboard:shell.openNavigation")}
          aria-expanded={mobileOpen}
          aria-controls="merchant-mobile-nav"
          onClick={() => setMobileOpen(true)}
        >
          <Menu />
        </Button>
      ) : collapsed ? (
        <SidebarExpandButton />
      ) : null}

      <div className="flex min-w-0 flex-1 items-center gap-1.5 md:hidden">
        <RawafidLogoMark className="size-7" />
        <p className="truncate text-sm font-semibold">{t("common:app.name")}</p>
      </div>

      <div className="hidden min-w-0 flex-1 md:block">
        <MerchantAppBreadcrumbs className="md:flex" />
      </div>

      <AuthLocaleThemeControls compactOnMobile />

      <NotificationBell />

      <WalletHeaderPopover />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="max-w-[min(100%,14rem)] ps-2 max-md:w-8 max-md:px-0"
            aria-label={t("dashboard:shell.userMenuLabel", {
              name: userName ?? t("common:common.loading"),
            })}
          >
            <Avatar size="sm">
              {userAvatarUrl && (
                <AvatarImage
                  src={userAvatarUrl}
                  alt={userName ?? ""}
                />
              )}
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate max-md:hidden">
              {userName ?? t("common:common.loading")}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-0.5">
              <span className="truncate font-medium">{userName}</span>
              <span className="truncate text-xs text-muted-foreground">
                {userEmail}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/settings">{t("dashboard:shell.menu.settings")}</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={logoutMutation.isPending}
            onSelect={(event) => {
              event.preventDefault();
              logoutMutation.mutate();
            }}
          >
            {logoutMutation.isPending
              ? t("dashboard:shell.loggingOut")
              : t("common:auth.logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
