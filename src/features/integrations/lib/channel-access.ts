import { MerchantPermission } from "@/shared/hooks/use-merchant-permissions";

export const KEY_PERMISSIONS = [
  MerchantPermission.ORDER_READ,
  MerchantPermission.ORDER_MANAGE,
  MerchantPermission.SHIPMENT_READ,
  MerchantPermission.SHIPMENT_MANAGE,
  MerchantPermission.WALLET_READ,
  MerchantPermission.SENDER_LOCATION_READ,
  MerchantPermission.SHIPPING_BOX_READ,
  MerchantPermission.CARRIER_CONNECTION_READ,
] as const;

export interface ChannelAccess {
  canRead: boolean;
  canManage: boolean;
  canIssueKeys: boolean;
}

export function resolveChannelAccess(
  permissions: ReadonlySet<string>,
  isOwner: boolean,
): ChannelAccess {
  if (isOwner) return { canRead: true, canManage: true, canIssueKeys: true };

  const canManage = permissions.has(MerchantPermission.INTEGRATION_MANAGE);
  const canRead = canManage || permissions.has(MerchantPermission.INTEGRATION_READ);
  const canIssueKeys = canManage && KEY_PERMISSIONS.every((code) => permissions.has(code));

  return { canRead, canManage, canIssueKeys };
}
