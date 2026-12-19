import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useSettings } from "@/features/account/hooks/use-settings";
import { ApiKeyRotateDialog } from "@/features/integrations/components/api-key-rotate-dialog";
import { ApiKeysSection } from "@/features/integrations/components/api-keys-section";
import { ChannelDeleteDialog } from "@/features/integrations/components/channel-delete-dialog";
import { ChannelFormDialog } from "@/features/integrations/components/channel-form-dialog";
import type { ChannelAction } from "@/features/integrations/components/channel-row-actions-menu";
import { ConnectedStoresSection } from "@/features/integrations/components/connected-stores-section";
import { useChannelAccess } from "@/features/integrations/hooks/use-channel-access";
import { useUpdateChannel } from "@/features/integrations/hooks/use-channel-mutations";
import { useChannels } from "@/features/integrations/hooks/use-channels";
import type { Channel } from "@/features/integrations/types";
import { Button } from "@/shared/components/ui";

const LIST_PARAMS = { page: 0, size: 100 } as const;

type DialogKind = "create" | "edit" | "rotate" | "delete";

interface DialogState {
  kind: DialogKind;
  channel: Channel | null;
  open: boolean;
}

export function SalesChannels() {
  const { t } = useTranslation("integrations");
  const access = useChannelAccess();
  const channelsQuery = useChannels(LIST_PARAMS, { enabled: access.canRead });
  const settingsQuery = useSettings();
  const updateMutation = useUpdateChannel();
  const [dialog, setDialog] = useState<DialogState>({ kind: "create", channel: null, open: false });

  const dateFormat = settingsQuery.data?.dateFormat ?? "DD_MM_YYYY";

  const { stores, keys } = useMemo(() => {
    const channels = channelsQuery.data?.content ?? [];
    return {
      stores: channels.filter((channel) => channel.platform !== "API"),
      keys: channels.filter((channel) => channel.platform === "API"),
    };
  }, [channelsQuery.data]);

  if (access.isLoading || !access.canRead) return null;

  const handleAction = (action: ChannelAction, channel: Channel) => {
    if (action === "toggle") {
      const enabled = !channel.enabled;
      updateMutation.mutate(
        { id: channel.id, payload: { enabled } },
        {
          onSuccess: () => {
            toast.success(enabled ? t("channels.toast.enabled") : t("channels.toast.disabled"));
          },
        },
      );
      return;
    }
    setDialog({ kind: action, channel, open: true });
  };

  const closeDialog = (open: boolean) => {
    if (!open) setDialog((current) => ({ ...current, open: false }));
  };

  if (channelsQuery.isError) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-5 text-sm"
      >
        <p className="text-muted-foreground">{t("channels.loadFailed")}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => void channelsQuery.refetch()}>
          {t("channels.retry")}
        </Button>
      </div>
    );
  }

  const isLoading = channelsQuery.isLoading;

  return (
    <>
      <ConnectedStoresSection
        stores={stores}
        isLoading={isLoading}
        canManage={access.canManage}
        dateFormat={dateFormat}
        onAction={handleAction}
      />
      <ApiKeysSection
        keys={keys}
        isLoading={isLoading}
        isFetching={channelsQuery.isFetching}
        canManage={access.canManage}
        canIssueKeys={access.canIssueKeys}
        dateFormat={dateFormat}
        onCreate={() => setDialog({ kind: "create", channel: null, open: true })}
        onAction={handleAction}
      />

      <ChannelFormDialog
        mode={dialog.kind === "create" ? "create" : "edit"}
        channel={dialog.kind === "edit" ? dialog.channel : null}
        open={dialog.open && (dialog.kind === "create" || dialog.kind === "edit")}
        onOpenChange={closeDialog}
      />
      <ApiKeyRotateDialog
        channel={dialog.kind === "rotate" ? dialog.channel : null}
        open={dialog.open && dialog.kind === "rotate"}
        onOpenChange={closeDialog}
      />
      <ChannelDeleteDialog
        channel={dialog.kind === "delete" ? dialog.channel : null}
        open={dialog.open && dialog.kind === "delete"}
        onOpenChange={closeDialog}
      />
    </>
  );
}
