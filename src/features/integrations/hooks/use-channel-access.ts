import { useMemo } from "react";
import { resolveChannelAccess } from "@/features/integrations/lib/channel-access";
import { useMerchantPermissions } from "@/shared/hooks/use-merchant-permissions";

export function useChannelAccess() {
  const { permissions, isOwner, isLoading } = useMerchantPermissions();
  const access = useMemo(() => resolveChannelAccess(permissions, isOwner), [permissions, isOwner]);
  return { ...access, isLoading };
}
