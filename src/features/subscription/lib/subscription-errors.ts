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
  | "generic";

const ERROR_CODE_KEYS = new Map<string, SubscriptionErrorKey>([
  ["subscription.alreadyOnThisPlan", "alreadyOnPlan"],
  ["subscription.concurrentChange", "changeInProgress"],
  ["wallet.insufficientBalance", "insufficientBalance"],
  ["plan.notFound", "planNotFound"],
  ["subscription.tierNotFound", "invalidTier"],
  ["subscription.planNotAssignable", "planNotAssignable"],
  ["subscription.noActiveSubscription", "noActiveSubscription"],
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
