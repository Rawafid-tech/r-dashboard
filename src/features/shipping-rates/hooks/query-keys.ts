export const shippingRateKeys = {
  all: ["shipping-rates"] as const,
  lists: () => [...shippingRateKeys.all, "list"] as const,
  details: () => [...shippingRateKeys.all, "detail"] as const,
  detail: (connectionId: string) =>
    [...shippingRateKeys.details(), connectionId] as const,
};
