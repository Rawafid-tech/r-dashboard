import { useMemo } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  ChannelRowActionsMenu,
  type ChannelAction,
} from "@/features/integrations/components/channel-row-actions-menu";
import { ChannelLastUsed, ChannelStatusBadge } from "@/features/integrations/components/channel-status";
import type { Channel } from "@/features/integrations/types";
import { DataTable, type DataTableColumn } from "@/shared/components/data-display/data-table";
import { Button, Skeleton } from "@/shared/components/ui";
import { formatDate } from "@/shared/lib/formatters";
import type { DateFormat } from "@/shared/types/enums";

interface ApiKeysSectionProps {
  keys: Channel[];
  isLoading: boolean;
  isFetching: boolean;
  canManage: boolean;
  canIssueKeys: boolean;
  dateFormat: DateFormat;
  onCreate: () => void;
  onAction: (action: ChannelAction, channel: Channel) => void;
}

function KeyHint({ hint }: { hint: string }) {
  return (
    <span dir="ltr" className="font-mono text-xs text-muted-foreground">
      {hint}
      <span aria-hidden="true">••••</span>
    </span>
  );
}

export function ApiKeysSection({
  keys,
  isLoading,
  isFetching,
  canManage,
  canIssueKeys,
  dateFormat,
  onCreate,
  onAction,
}: ApiKeysSectionProps) {
  const { t } = useTranslation("integrations");

  const columns = useMemo<DataTableColumn<Channel>[]>(
    () => [
      {
        id: "name",
        header: t("keys.table.name"),
        cell: (key) => <span className="font-medium text-foreground">{key.name}</span>,
      },
      {
        id: "key",
        header: t("keys.table.key"),
        cell: (key) => <KeyHint hint={key.keyHint} />,
      },
      {
        id: "prefix",
        header: t("keys.table.prefix"),
        cell: (key) =>
          key.orderPrefix ? (
            <span dir="ltr" className="font-mono text-xs">
              {key.orderPrefix}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: "status",
        header: t("keys.table.status"),
        cell: (key) => <ChannelStatusBadge enabled={key.enabled} />,
      },
      {
        id: "lastUsed",
        header: t("channels.lastUsed"),
        cell: (key) => (
          <span className="text-sm">
            <ChannelLastUsed channel={key} />
          </span>
        ),
      },
      {
        id: "createdAt",
        header: t("keys.table.created"),
        cell: (key) => (
          <span className="text-sm text-muted-foreground tabular-nums">
            {formatDate(key.createdAt, dateFormat)}
          </span>
        ),
      },
    ],
    [t, dateFormat],
  );

  return (
    <section aria-labelledby="integrations-keys" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="integrations-keys" className="text-base font-semibold text-foreground">
            {t("keys.title")}
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">{t("keys.description")}</p>
        </div>
        {canIssueKeys ? (
          <Button type="button" variant="outline" onClick={onCreate}>
            <Plus aria-hidden="true" />
            {t("keys.create")}
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-5" aria-busy="true">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : keys.length === 0 ? (
        <p className="rounded-xl border border-border/70 bg-card p-5 text-sm text-muted-foreground">
          {t("keys.empty")}
        </p>
      ) : (
        <DataTable
          data={keys}
          columns={columns}
          getRowKey={(key) => key.id}
          caption={t("keys.title")}
          minWidth="760px"
          isFetching={isFetching}
          toolbar={false}
          search={false}
          sort={false}
          filters={false}
          pagination={false}
          mobile={{
            renderRow: (key) => (
              <article className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-foreground">{key.name}</h3>
                      <ChannelStatusBadge enabled={key.enabled} />
                    </div>
                    <KeyHint hint={key.keyHint} />
                  </div>
                  {canManage ? (
                    <ChannelRowActionsMenu channel={key} canIssueKeys={canIssueKeys} onAction={onAction} />
                  ) : null}
                </div>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">{t("channels.lastUsed")}</dt>
                    <dd>
                      <ChannelLastUsed channel={key} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("keys.table.created")}</dt>
                    <dd className="tabular-nums">{formatDate(key.createdAt, dateFormat)}</dd>
                  </div>
                </dl>
              </article>
            ),
          }}
          rowActions={
            canManage
              ? (key) => (
                  <ChannelRowActionsMenu channel={key} canIssueKeys={canIssueKeys} onAction={onAction} />
                )
              : undefined
          }
          actionsColumnHeader={
            canManage ? <span className="sr-only">{t("keys.table.actions")}</span> : undefined
          }
        />
      )}
    </section>
  );
}
