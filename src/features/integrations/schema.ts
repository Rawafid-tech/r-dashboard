import type { TFunction } from "i18next";
import { z } from "zod";
import { requiredString } from "@/shared/lib/validators";

export const ORDER_PREFIX_PATTERN = /^[A-Za-z0-9-]*$/;

export function createChannelFormSchema(t: TFunction<"integrations">) {
  return z.object({
    name: requiredString(t("channels.form.validation.nameRequired")).max(
      100,
      t("channels.form.validation.nameMax"),
    ),
    orderPrefix: z
      .string()
      .trim()
      .max(10, t("channels.form.validation.prefixMax"))
      .regex(ORDER_PREFIX_PATTERN, t("channels.form.validation.prefixChars")),
  });
}

export type ChannelFormValues = z.infer<ReturnType<typeof createChannelFormSchema>>;

export const EMPTY_CHANNEL_FORM_VALUES: ChannelFormValues = { name: "", orderPrefix: "" };
