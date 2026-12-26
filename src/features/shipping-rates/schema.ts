import type { TFunction } from "i18next";
import { z } from "zod";
import {
  decimalPlaces,
  isBlank,
  parseDecimalInput,
} from "@/features/shipping-rates/lib/decimal-input";
import {
  findDuplicateZoneNameIndexes,
  findGovernoratesInSeveralZones,
} from "@/features/shipping-rates/lib/rate-card-form";
import { RATE_CARD_LIMITS } from "@/features/shipping-rates/lib/rate-card-limits";

interface DecimalRule {
  required: boolean;
  min: number;
  max: number;
}

type RatesT = TFunction<"shippingRates">;

function decimalField(t: RatesT, rule: DecimalRule) {
  return z.string().superRefine((value, ctx) => {
    if (isBlank(value)) {
      if (rule.required) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("form.validation.required"),
        });
      }
      return;
    }

    const parsed = parseDecimalInput(value);
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("form.validation.number"),
      });
      return;
    }

    if (parsed < rule.min || parsed > rule.max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("form.validation.range", {
          min: rule.min,
          max: rule.max.toLocaleString("en-US"),
        }),
      });
      return;
    }

    if (decimalPlaces(value) > RATE_CARD_LIMITS.decimals) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("form.validation.decimals"),
      });
    }
  });
}

function amountField(t: RatesT, required: boolean) {
  return decimalField(t, {
    required,
    min: RATE_CARD_LIMITS.amountMin,
    max: RATE_CARD_LIMITS.amountMax,
  });
}

export function createRateCardZoneSchema(t: RatesT) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t("form.validation.zoneNameRequired"))
      .max(
        RATE_CARD_LIMITS.zoneNameMax,
        t("form.validation.zoneNameMax", { max: RATE_CARD_LIMITS.zoneNameMax }),
      ),
    price: amountField(t, true),
    extraKgPrice: amountField(t, true),
    returnPrice: amountField(t, false),
    governorateIds: z.array(z.string()).min(1, t("form.validation.governoratesRequired")),
  });
}

export function createRateCardFormSchema(t: RatesT) {
  return z
    .object({
      includedKg: decimalField(t, {
        required: true,
        min: RATE_CARD_LIMITS.includedKgMin,
        max: RATE_CARD_LIMITS.includedKgMax,
      }),
      codFeePercent: decimalField(t, {
        required: false,
        min: 0,
        max: RATE_CARD_LIMITS.percentMax,
      }),
      codFeeMin: amountField(t, false),
      zones: z
        .array(createRateCardZoneSchema(t))
        .min(RATE_CARD_LIMITS.minZones, t("form.validation.zonesMin"))
        .max(
          RATE_CARD_LIMITS.maxZones,
          t("form.validation.zonesMax", { max: RATE_CARD_LIMITS.maxZones }),
        ),
    })
    .superRefine((values, ctx) => {
      if (!isBlank(values.codFeeMin) && isBlank(values.codFeePercent)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["codFeeMin"],
          message: t("form.validation.codMinWithoutPercent"),
        });
      }

      for (const index of findDuplicateZoneNameIndexes(values.zones)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["zones", index, "name"],
          message: t("form.validation.zoneNameTwice"),
        });
      }

      for (const index of findGovernoratesInSeveralZones(values.zones).zoneIndexes) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["zones", index, "governorateIds"],
          message: t("form.validation.governorateTwice"),
        });
      }
    });
}

export type RateCardFormValues = z.infer<ReturnType<typeof createRateCardFormSchema>>;
export type RateCardZoneFormValues = RateCardFormValues["zones"][number];
