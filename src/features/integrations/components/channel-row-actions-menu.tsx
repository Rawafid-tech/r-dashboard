import { Pencil, Power, PowerOff, RefreshCw, Trash2, Unplug } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Channel } from "@/features/integrations/types";
import {
  TableRowActionsMenu,
  TableRowActionsMenuContent,
  TableRowActionsMenuItem,
  TableRowActionsMenuSeparator,
  TableRowActionsMenuTrigger,
} from "@/shared/components/data-display/table-row-actions-menu";

export type ChannelAction = "toggle" | "edit" | "rotate" | "delete";

interface ChannelRowActionsMenuProps {
  channel: Channel;
  canIssueKeys: boolean;
  onAction: (action: ChannelAction, channel: Channel) => void;
}

export function ChannelRowActionsMenu({ channel, canIssueKeys, onAction }: ChannelRowActionsMenuProps) {
  const { t } = useTranslation("integrations");
  const isStore = channel.platform !== "API";

  return (
    <TableRowActionsMenu>
      <TableRowActionsMenuTrigger
        ariaLabel={t("channels.actions.menu", { name: channel.storeDomain ?? channel.name })}
      />
      <TableRowActionsMenuContent>
        <TableRowActionsMenuItem
          icon={channel.enabled ? PowerOff : Power}
          onSelect={() => onAction("toggle", channel)}
        >
          {channel.enabled ? t("channels.actions.disable") : t("channels.actions.enable")}
        </TableRowActionsMenuItem>
        <TableRowActionsMenuItem icon={Pencil} onSelect={() => onAction("edit", channel)}>
          {t("channels.actions.edit")}
        </TableRowActionsMenuItem>
        {!isStore && canIssueKeys ? (
          <TableRowActionsMenuItem icon={RefreshCw} onSelect={() => onAction("rotate", channel)}>
            {t("keys.actions.rotate")}
          </TableRowActionsMenuItem>
        ) : null}
        <TableRowActionsMenuSeparator />
        <TableRowActionsMenuItem
          icon={isStore ? Unplug : Trash2}
          variant="destructive"
          onSelect={() => onAction("delete", channel)}
        >
          {isStore ? t("channels.actions.disconnect") : t("keys.actions.delete")}
        </TableRowActionsMenuItem>
      </TableRowActionsMenuContent>
    </TableRowActionsMenu>
  );
}
