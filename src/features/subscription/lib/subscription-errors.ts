import { isApiError, parseApiError } from "@/shared/api/error-handler";

export type SubscriptionErrorKey =
  | "alreadyOnPlan"
  | "changeInProgress"
  | "insufficientBalance"
  | "planNotFound"
  | "invalidTier"
  | "planNotAssignable"
  | "noActiveSubscription"
  | "ownerOnly"
  | "managedByShopify"
  | "generic";

const ERROR_CODE_KEYS = new Map<string, SubscriptionErrorKey>([
  ["subscription.alreadyOnThisPlan", "alreadyOnPlan"],
  ["subscription.concurrentChange", "changeInProgress"],
  ["wallet.insufficientBalance", "insufficientBalance"],
  ["plan.notFound", "planNotFound"],
  ["subscription.tierNotFound", "invalidTier"],
  ["subscription.planNotAssignable", "planNotAssignable"],
  ["subscription.noActiveSubscription", "noActiveSubscription"],
  ["subscription.managedByShopify", "managedByShopify"],
]);

export function getSubscriptionErrorKey(error: unknown): SubscriptionErrorKey {
  const code = parseApiError(error).code;
  const key = code ? ERROR_CODE_KEYS.get(code) : undefined;
  if (key) {
    return key;
  }

  if (isApiError(error, 403)) {
    return "ownerOnly";
  }

  return "generic";
}

const AUTO_RENEW_ERROR_KEYS = [
  "noActiveSubscription",
  "changeInProgress",
  "ownerOnly",
  "managedByShopify",
] as const satisfies readonly SubscriptionErrorKey[];

export type AutoRenewErrorKey = (typeof AUTO_RENEW_ERROR_KEYS)[number] | "generic";

function isAutoRenewErrorKey(key: SubscriptionErrorKey): key is AutoRenewErrorKey {
  return (AUTO_RENEW_ERROR_KEYS as readonly SubscriptionErrorKey[]).includes(key);
}

export function getAutoRenewErrorKey(error: unknown): AutoRenewErrorKey {
  const key = getSubscriptionErrorKey(error);
  return isAutoRenewErrorKey(key) ? key : "generic";
}
