import { useCallback, useMemo } from "react";
import { useMe } from "@/features/account/hooks/use-me";
import { getPermissionCodesFromAccessToken } from "@/shared/lib/jwt";
import { MerchantRole } from "@/shared/types/enums";
import { useAuthStore } from "@/stores/auth.store";

export const MerchantPermission = {
  PAGE_USERS: "page:users",
  PAGE_ROLES: "page:roles",
  PAGE_SUBSCRIPTION: "page:subscription",
  PAGE_SENDER_LOCATIONS: "page:senderLocations",
  PAGE_PRODUCTS: "page:products",
  PAGE_SHIPPING_BOXES: "page:shippingBoxes",
  PAGE_SHIPPING_PARTNERS: "page:shippingPartners",
  PAGE_SHIPPING_RATES: "page:shippingRates",
  PAGE_WALLET: "page:wallet",
  PAGE_ORDERS: "page:orders",
  PAGE_SHIPMENTS: "page:shipments",
  PAGE_INTEGRATIONS: "page:integrations",
  USER_READ: "user:read",
  USER_MANAGE: "user:manage",
  USER_INVITE_REVEAL: "user:invite:reveal",
  USER_PASSWORD_SET: "user:password:set",
  ROLE_READ: "role:read",
  SUBSCRIPTION_READ: "subscription:read",
  SENDER_LOCATION_READ: "senderLocation:read",
  SENDER_LOCATION_MANAGE: "senderLocation:manage",
  PRODUCT_READ: "product:read",
  PRODUCT_MANAGE: "product:manage",
  SHIPPING_BOX_READ: "shippingBox:read",
  SHIPPING_BOX_MANAGE: "shippingBox:manage",
  CARRIER_CONNECTION_READ: "carrierConnection:read",
  CARRIER_CONNECTION_MANAGE: "carrierConnection:manage",
  SHIPPING_RATE_READ: "shippingRate:read",
  SHIPPING_RATE_MANAGE: "shippingRate:manage",
  WALLET_READ: "wallet:read",
  WALLET_TOPUP: "wallet:topup",
  ORDER_READ: "order:read",
  ORDER_MANAGE: "order:manage",
  SHIPMENT_READ: "shipment:read",
  SHIPMENT_MANAGE: "shipment:manage",
  INTEGRATION_READ: "integration:read",
  INTEGRATION_MANAGE: "integration:manage",
} as const;

export type MerchantPermissionCode =
  (typeof MerchantPermission)[keyof typeof MerchantPermission];

function resolvePermissionSet(
  mePermissions: string[] | undefined,
  accessToken: string | null | undefined,
): Set<string> {
  if (mePermissions?.length) {
    return new Set(mePermissions);
  }

  return new Set(getPermissionCodesFromAccessToken(accessToken));
}

export function useMerchantPermissions() {
  const meQuery = useMe();
  const accessToken = useAuthStore((state) => state.accessToken);

  const permissionSet = useMemo(
    () => resolvePermissionSet(meQuery.data?.permissions, accessToken),
    [meQuery.data?.permissions, accessToken],
  );

  const isOwner = meQuery.data?.role === MerchantRole.OWNER;

  const hasPermission = useCallback(
    (code: MerchantPermissionCode | string): boolean => permissionSet.has(code),
    [permissionSet],
  );

  return {
    isOwner,
    isLoading: meQuery.isLoading,
    permissions: permissionSet,
    hasPermission,
    canReadUsers: hasPermission(MerchantPermission.USER_READ),
    canManageUsers: hasPermission(MerchantPermission.USER_MANAGE),
    canRevealInvite: hasPermission(MerchantPermission.USER_INVITE_REVEAL),
    canSetUserPassword: hasPermission(MerchantPermission.USER_PASSWORD_SET),
    canReadRoles: hasPermission(MerchantPermission.ROLE_READ),
    canManageRoles: isOwner,
    canReadSubscription: hasPermission(MerchantPermission.SUBSCRIPTION_READ),
    canReadSenderLocations: hasPermission(
      MerchantPermission.SENDER_LOCATION_READ,
    ),
    canManageSenderLocations: hasPermission(
      MerchantPermission.SENDER_LOCATION_MANAGE,
    ),
    canReadProducts: hasPermission(MerchantPermission.PRODUCT_READ),
    canManageProducts: hasPermission(MerchantPermission.PRODUCT_MANAGE),
    canReadShippingBoxes: hasPermission(MerchantPermission.SHIPPING_BOX_READ),
    canManageShippingBoxes: hasPermission(
      MerchantPermission.SHIPPING_BOX_MANAGE,
    ),
    canReadShippingPartners: hasPermission(
      MerchantPermission.CARRIER_CONNECTION_READ,
    ),
    canManageShippingPartners: hasPermission(
      MerchantPermission.CARRIER_CONNECTION_MANAGE,
    ),
    canReadShippingRates: hasPermission(MerchantPermission.SHIPPING_RATE_READ),
    canManageShippingRates: hasPermission(
      MerchantPermission.SHIPPING_RATE_MANAGE,
    ),
    canReadWallet: hasPermission(MerchantPermission.WALLET_READ),
    canTopUpWallet:
      isOwner || hasPermission(MerchantPermission.WALLET_TOPUP),
    canReadOrders: hasPermission(MerchantPermission.ORDER_READ),
    canManageOrders: hasPermission(MerchantPermission.ORDER_MANAGE),
    canReadShipments: hasPermission(MerchantPermission.SHIPMENT_READ),
    canManageShipments: hasPermission(MerchantPermission.SHIPMENT_MANAGE),
  };
}
