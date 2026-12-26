import { useTranslation } from "react-i18next";
import type { Channel } from "@/features/integrations/types";
import { Badge } from "@/shared/components/ui";
import { formatRelativeTime } from "@/shared/lib/formatters";
import { useLocaleStore } from "@/stores/locale.store";
import { toIntlLocale } from "@/shared/lib/intl-locale";

export function ChannelStatusBadge({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation("integrations");
  return (
    <Badge variant={enabled ? "success" : "muted"}>
      {enabled ? t("channels.status.enabled") : t("channels.status.disabled")}
    </Badge>
  );
}

export function ChannelLastUsed({ channel }: { channel: Channel }) {
  const { t } = useTranslation("integrations");
  const locale = useLocaleStore((state) => state.locale);

  if (!channel.lastUsedAt) {
    return <span className="text-muted-foreground">{t("channels.neverUsed")}</span>;
  }

  return (
    <time dateTime={channel.lastUsedAt} title={new Date(channel.lastUsedAt).toLocaleString(toIntlLocale(locale))}>
      {formatRelativeTime(channel.lastUsedAt, toIntlLocale(locale))}
    </time>
  );
}
