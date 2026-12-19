import { useTranslation } from "react-i18next";
import type { OrderChannelRef } from "@/features/orders/types";
import { Badge } from "@/shared/components/ui";

interface OrderSourceBadgeProps {
  channel: OrderChannelRef | null | undefined;
  externalName: string | null | undefined;
}

export function OrderSourceBadge({ channel, externalName }: OrderSourceBadgeProps) {
  const { t } = useTranslation("orders");

  if (!channel) return null;

  return (
    <Badge variant="outline" title={channel.name} className="font-normal text-muted-foreground">
      {t(`source.${channel.platform}`)}
      {externalName ? (
        <span dir="ltr" className="tabular-nums">
          {externalName}
        </span>
      ) : null}
    </Badge>
  );
}
