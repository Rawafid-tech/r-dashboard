import { useTranslation } from "react-i18next";
import { ChannelPlatformLogo } from "@/features/integrations/components/channel-platform-logo";
import {
  ChannelRowActionsMenu,
  type ChannelAction,
} from "@/features/integrations/components/channel-row-actions-menu";
import { ChannelLastUsed, ChannelStatusBadge } from "@/features/integrations/components/channel-status";
import type { Channel } from "@/features/integrations/types";
import { Skeleton } from "@/shared/components/ui";
import { formatDate } from "@/shared/lib/formatters";
import type { DateFormat } from "@/shared/types/enums";

interface ConnectedStoresSectionProps {
  stores: Channel[];
  isLoading: boolean;
  canManage: boolean;
  dateFormat: DateFormat;
  onAction: (action: ChannelAction, channel: Channel) => void;
}

export function ConnectedStoresSection({
  stores,
  isLoading,
  canManage,
  dateFormat,
  onAction,
}: ConnectedStoresSectionProps) {
  const { t } = useTranslation("integrations");

  return (
    <section aria-labelledby="integrations-stores" className="flex flex-col gap-3">
      <div>
        <h2 id="integrations-stores" className="text-base font-semibold text-foreground">
          {t("channels.stores.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("channels.stores.description")}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-xs">
        {isLoading ? (
          <div className="flex flex-col gap-3 p-5" aria-busy="true">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : stores.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">{t("channels.stores.empty")}</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {stores.map((store) => (
              <li key={store.id} className="flex items-start gap-3 p-4 sm:items-center sm:p-5">
                <ChannelPlatformLogo platform={store.platform} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-foreground" dir="ltr">
                        {store.storeDomain ?? store.name}
                      </p>
                      <ChannelStatusBadge enabled={store.enabled} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t(`channels.platform.${store.platform}`)}
                      {store.orderPrefix ? (
                        <>
                          {" · "}
                          {t("channels.prefixLabel")}{" "}
                          <span dir="ltr" className="font-mono">
                            {store.orderPrefix}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-6 text-xs sm:w-80">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground">{t("channels.lastUsed")}</dt>
                      <dd className="text-foreground">
                        <ChannelLastUsed channel={store} />
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground">{t("channels.connectedOn")}</dt>
                      <dd className="text-foreground tabular-nums">
                        {formatDate(store.createdAt, dateFormat)}
                      </dd>
                    </div>
                  </dl>
                </div>
                {canManage ? (
                  <ChannelRowActionsMenu channel={store} canIssueKeys={false} onAction={onAction} />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
