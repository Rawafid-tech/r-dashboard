import { Trash2 } from "lucide-react";
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
} from "@/shared/components/ui";
import { GovernorateMultiSelect } from "@/features/shipping-rates/components/governorate-multi-select";
import { UnitInput } from "@/features/shipping-rates/components/unit-input";
import type { GovernorateOption } from "@/features/shipping-rates/lib/governorate-label";
import type { RateCardFormValues } from "@/features/shipping-rates/schema";

interface RateCardZoneCardProps {
  formId: string;
  index: number;
  control: Control<RateCardFormValues>;
  register: UseFormRegister<RateCardFormValues>;
  errors: FieldErrors<RateCardFormValues>;
  includedKgLabel: string | null;
  governorates: GovernorateOption[];
  fallbackNames: Map<string, string>;
  takenBy: Map<string, string>;
  uncoveredIds: string[];
  isEmpty: boolean;
  canRemove: boolean;
  onRemove: () => void;
  disabled: boolean;
}

export function RateCardZoneCard({
  formId,
  index,
  control,
  register,
  errors,
  includedKgLabel,
  governorates,
  fallbackNames,
  takenBy,
  uncoveredIds,
  isEmpty,
  canRemove,
  onRemove,
  disabled,
}: RateCardZoneCardProps) {
  const { t } = useTranslation("shippingRates");
  const zoneErrors = errors.zones?.[index];
  const prefix = `${formId}-zone-${index}`;
  const position = index + 1;

  return (
    <section
      aria-labelledby={`${prefix}-heading`}
      className="rounded-xl border border-border/70 bg-card/40 p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 id={`${prefix}-heading`} className="text-sm font-medium text-foreground">
          {t("form.zoneLabel", { index: position })}
        </h4>
        {canRemove && !disabled ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            aria-label={t("form.removeZoneLabel", { index: position })}
          >
            <Trash2 aria-hidden="true" />
            {t("form.removeZone")}
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4">
        <Field data-invalid={Boolean(zoneErrors?.name) || undefined}>
          <FieldLabel htmlFor={`${prefix}-name`}>{t("form.zoneName")}</FieldLabel>
          <Input
            id={`${prefix}-name`}
            placeholder={t("form.zoneNamePlaceholder")}
            aria-invalid={Boolean(zoneErrors?.name) || undefined}
            {...register(`zones.${index}.name`)}
          />
          <FieldError errors={zoneErrors?.name ? [zoneErrors.name] : undefined} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field data-invalid={Boolean(zoneErrors?.price) || undefined}>
            <FieldLabel htmlFor={`${prefix}-price`}>{t("form.price")}</FieldLabel>
            <UnitInput
              id={`${prefix}-price`}
              unit={t("form.unitEgp")}
              aria-invalid={Boolean(zoneErrors?.price) || undefined}
              aria-describedby={`${prefix}-price-hint`}
              {...register(`zones.${index}.price`)}
            />
            <FieldDescription id={`${prefix}-price-hint`}>
              {includedKgLabel
                ? t("form.priceHint", { kg: includedKgLabel })
                : t("form.priceHintNoKg")}
            </FieldDescription>
            <FieldError errors={zoneErrors?.price ? [zoneErrors.price] : undefined} />
          </Field>

          <Field data-invalid={Boolean(zoneErrors?.extraKgPrice) || undefined}>
            <FieldLabel htmlFor={`${prefix}-extraKgPrice`}>
              {t("form.extraKgPrice")}
            </FieldLabel>
            <UnitInput
              id={`${prefix}-extraKgPrice`}
              unit={t("form.unitEgp")}
              aria-invalid={Boolean(zoneErrors?.extraKgPrice) || undefined}
              {...register(`zones.${index}.extraKgPrice`)}
            />
            <FieldError
              errors={zoneErrors?.extraKgPrice ? [zoneErrors.extraKgPrice] : undefined}
            />
          </Field>

          <Field data-invalid={Boolean(zoneErrors?.returnPrice) || undefined}>
            <FieldLabel htmlFor={`${prefix}-returnPrice`}>
              {t("form.returnPrice")}
            </FieldLabel>
            <UnitInput
              id={`${prefix}-returnPrice`}
              unit={t("form.unitEgp")}
              aria-invalid={Boolean(zoneErrors?.returnPrice) || undefined}
              aria-describedby={`${prefix}-returnPrice-hint`}
              {...register(`zones.${index}.returnPrice`)}
            />
            <FieldDescription id={`${prefix}-returnPrice-hint`}>
              {t("form.returnPriceHint")}
            </FieldDescription>
            <FieldError
              errors={zoneErrors?.returnPrice ? [zoneErrors.returnPrice] : undefined}
            />
          </Field>
        </div>

        <Field data-invalid={Boolean(zoneErrors?.governorateIds) || undefined}>
          <FieldLabel id={`${prefix}-governorates-label`}>
            {t("form.governorates")}
          </FieldLabel>
          <Controller
            name={`zones.${index}.governorateIds`}
            control={control}
            render={({ field }) => (
              <GovernorateMultiSelect
                id={`${prefix}-governorates`}
                governorates={governorates}
                fallbackNames={fallbackNames}
                value={field.value}
                onChange={field.onChange}
                takenBy={takenBy}
                uncoveredIds={uncoveredIds}
                disabled={disabled}
                invalid={Boolean(zoneErrors?.governorateIds)}
                describedBy={`${prefix}-governorates-label`}
              />
            )}
          />
          {isEmpty && !zoneErrors?.governorateIds ? (
            <FieldDescription className="text-warning-text">
              {t("form.zoneEmpty")}
            </FieldDescription>
          ) : null}
          <FieldError
            errors={
              zoneErrors?.governorateIds
                ? [{ message: zoneErrors.governorateIds.message }]
                : undefined
            }
          />
        </Field>
      </div>
    </section>
  );
}
