import { useEffect, useId, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Plus, RefreshCw } from "lucide-react";
import { useFieldArray, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Button,
  DialogBody,
  DialogFooter,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/shared/components/ui";
import { RateCardZoneCard } from "@/features/shipping-rates/components/rate-card-zone-card";
import { UnitInput } from "@/features/shipping-rates/components/unit-input";
import { useSaveShippingRateCard } from "@/features/shipping-rates/hooks/use-save-shipping-rate-card";
import { isBlank, parseDecimalInput } from "@/features/shipping-rates/lib/decimal-input";
import {
  governorateName,
  type GovernorateOption,
} from "@/features/shipping-rates/lib/governorate-label";
import {
  applyRateCardFieldErrors,
  resolveRateCardError,
} from "@/features/shipping-rates/lib/rate-card-errors";
import {
  emptyZone,
  governorateCoverage,
  toRateCardFormValues,
  toRateCardPayload,
} from "@/features/shipping-rates/lib/rate-card-form";
import { RATE_CARD_LIMITS } from "@/features/shipping-rates/lib/rate-card-limits";
import {
  createRateCardFormSchema,
  type RateCardFormValues,
} from "@/features/shipping-rates/schema";
import type { RateCard } from "@/features/shipping-rates/types";
import { useAppForm } from "@/shared/hooks/use-app-form";
import { cn } from "@/shared/lib/utils";

interface RateCardEditorFormProps {
  connectionId: string;
  card: RateCard | null;
  governorates: GovernorateOption[];
  readOnly: boolean;
  onBusyChange: (busy: boolean) => void;
  onClose: () => void;
  onReload: () => void;
  isReloading: boolean;
}

export function RateCardEditorForm({
  connectionId,
  card,
  governorates,
  readOnly,
  onBusyChange,
  onClose,
  onReload,
  isReloading,
}: RateCardEditorFormProps) {
  const { t, i18n } = useTranslation("shippingRates");
  const { t: tCommon } = useTranslation("common");
  const formId = useId();
  const locale = i18n.language;
  const saveMutation = useSaveShippingRateCard();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);

  const schema = useMemo(
    () => createRateCardFormSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const defaultValues = useMemo(() => toRateCardFormValues(card), [card]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useAppForm({
    schema,
    defaultValues,
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({ control, name: "zones" });
  const zones = useWatch({ control, name: "zones" }) ?? defaultValues.zones;
  const includedKg = useWatch({ control, name: "includedKg" });
  const codFeePercent = useWatch({ control, name: "codFeePercent" });
  const percentBlank = isBlank(codFeePercent);

  // A minimum needs a percent: the minimum stays empty and disabled until one is typed.
  useEffect(() => {
    if (percentBlank && !isBlank(getValues("codFeeMin"))) {
      setValue("codFeeMin", "", { shouldValidate: false });
    }
  }, [percentBlank, getValues, setValue]);

  const busy = isSubmitting || saveMutation.isPending;
  useEffect(() => {
    onBusyChange(busy);
  }, [busy, onBusyChange]);

  const governorateIds = useMemo(
    () => governorates.map((item) => item.id),
    [governorates],
  );
  const coverage = useMemo(
    () => governorateCoverage(zones, governorateIds),
    [zones, governorateIds],
  );

  /** Names from the saved card, for chips when the governorate list failed to load. */
  const fallbackNames = useMemo(() => {
    const names = new Map<string, string>();
    for (const zone of card?.zones ?? []) {
      for (const item of zone.governorates ?? []) {
        names.set(item.id, governorateName(item, locale));
      }
    }
    return names;
  }, [card, locale]);

  const governorateById = useMemo(
    () => new Map(governorates.map((item) => [item.id, item])),
    [governorates],
  );
  const uncoveredNames = coverage.uncoveredIds
    .map((id) => governorateById.get(id))
    .filter((item): item is GovernorateOption => Boolean(item))
    .map((item) => governorateName(item, locale));

  const parsedKg = parseDecimalInput(includedKg);
  const includedKgLabel =
    parsedKg !== null && parsedKg > 0 ? parsedKg.toLocaleString("en-US") : null;

  const zoneLabel = (index: number) =>
    zones[index]?.name.trim() || t("form.zoneLabel", { index: index + 1 });

  /** Governorates already in another zone, with that zone's name: greyed out in this zone. */
  const takenByOthers = (index: number) => {
    const taken = new Map<string, string>();
    zones.forEach((zone, zoneIndex) => {
      if (zoneIndex === index) return;
      for (const governorateId of zone.governorateIds) {
        if (!taken.has(governorateId)) taken.set(governorateId, zoneLabel(zoneIndex));
      }
    });
    return taken;
  };

  const onSubmit = handleSubmit(async (values: RateCardFormValues) => {
    setFormMessage(null);
    setConflict(false);

    try {
      await saveMutation.mutateAsync({
        connectionId,
        payload: toRateCardPayload(values),
      });
      onClose();
    } catch (error) {
      const resolution = resolveRateCardError(error, values);
      switch (resolution.kind) {
        case "validation":
          applyRateCardFieldErrors(resolution.fieldErrors, setError);
          setFormMessage(resolution.formMessage);
          break;
        case "conflict":
          setConflict(true);
          break;
        case "connectionNotFound":
          onClose();
          break;
        default:
          break;
      }
    }
  });

  const zonesRootError =
    errors.zones?.message ?? errors.zones?.root?.message ?? undefined;
  const atZoneLimit = fields.length >= RATE_CARD_LIMITS.maxZones;
  const disabled = readOnly || busy;

  return (
    <form
      id={formId}
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
      onSubmit={onSubmit}
      noValidate
    >
      <DialogBody className="space-y-5">
        {readOnly ? (
          <p className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            {t("editor.readOnly")}
          </p>
        ) : null}

        {conflict ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/10 px-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-foreground">{t("editor.conflict")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isReloading}
              onClick={onReload}
            >
              <RefreshCw
                aria-hidden="true"
                className={cn(isReloading && "animate-spin")}
              />
              {t("editor.reload")}
            </Button>
          </div>
        ) : null}

        {formMessage ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive-text"
          >
            {formMessage}
          </p>
        ) : null}

        <fieldset disabled={disabled} className="min-w-0 space-y-6">
          <FieldSet>
            <FieldLegend>{t("form.weightLegend")}</FieldLegend>
            <Field
              data-invalid={Boolean(errors.includedKg) || undefined}
              className="max-w-xs"
            >
              <FieldLabel htmlFor={`${formId}-includedKg`}>
                {t("form.includedKg")}
              </FieldLabel>
              <UnitInput
                id={`${formId}-includedKg`}
                unit={t("form.unitKg")}
                aria-invalid={Boolean(errors.includedKg) || undefined}
                aria-describedby={`${formId}-includedKg-hint`}
                {...register("includedKg")}
              />
              <FieldError errors={errors.includedKg ? [errors.includedKg] : undefined} />
            </Field>
            <FieldDescription id={`${formId}-includedKg-hint`}>
              {t("form.includedKgHint")}
            </FieldDescription>
          </FieldSet>

          <FieldSet>
            <FieldLegend>{t("form.codLegend")}</FieldLegend>
            <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
              <span>{t("form.codSentenceStart")}</span>
              <UnitInput
                id={`${formId}-codFeePercent`}
                unit={t("form.unitPercent")}
                wrapperClassName="w-28"
                aria-label={t("form.codPercent")}
                aria-invalid={Boolean(errors.codFeePercent) || undefined}
                aria-describedby={`${formId}-cod-hint`}
                {...register("codFeePercent")}
              />
              <span>{t("form.codPercentSuffix")}</span>
              <UnitInput
                id={`${formId}-codFeeMin`}
                unit={t("form.unitEgp")}
                wrapperClassName="w-32"
                aria-label={t("form.codMin")}
                aria-invalid={Boolean(errors.codFeeMin) || undefined}
                aria-describedby={`${formId}-cod-hint`}
                disabled={disabled || percentBlank}
                {...register("codFeeMin")}
              />
            </div>
            <FieldError
              errors={[errors.codFeePercent, errors.codFeeMin].filter(Boolean)}
            />
            <FieldDescription id={`${formId}-cod-hint`}>{t("form.codHint")}</FieldDescription>
          </FieldSet>

          <FieldSet>
            <FieldLegend>{t("form.zonesLegend")}</FieldLegend>
            <FieldDescription>{t("form.zonesHint")}</FieldDescription>

            {governorateIds.length > 0 ? (
              <div
                role="status"
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-sm",
                  coverage.uncoveredIds.length
                    ? "border-warning/40 bg-warning/10"
                    : "border-success/30 bg-success/5",
                )}
              >
                <p className="flex items-center gap-2 font-medium text-foreground">
                  {coverage.uncoveredIds.length ? (
                    <AlertTriangle className="size-4 text-warning-text" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="size-4 text-success-text" aria-hidden="true" />
                  )}
                  {t("form.coverage", {
                    covered: coverage.covered,
                    total: coverage.total,
                  })}
                </p>
                <p className="mt-1 text-muted-foreground">
                  {coverage.uncoveredIds.length
                    ? `${t("form.coverageGap", { count: coverage.uncoveredIds.length })} ${uncoveredNames.join(locale.startsWith("ar") ? "، " : ", ")}`
                    : t("form.coverageFull")}
                </p>
              </div>
            ) : null}

            <div className="grid gap-4">
              {fields.map((field, index) => (
                <RateCardZoneCard
                  key={field.id}
                  formId={formId}
                  index={index}
                  control={control}
                  register={register}
                  errors={errors}
                  includedKgLabel={includedKgLabel}
                  governorates={governorates}
                  fallbackNames={fallbackNames}
                  takenBy={takenByOthers(index)}
                  uncoveredIds={coverage.uncoveredIds}
                  isEmpty={(zones[index]?.governorateIds.length ?? 0) === 0}
                  canRemove={fields.length > RATE_CARD_LIMITS.minZones}
                  onRemove={() => remove(index)}
                  disabled={disabled}
                />
              ))}
            </div>

            <FieldError errors={zonesRootError ? [{ message: zonesRootError }] : undefined} />

            {!readOnly ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || atZoneLimit}
                  onClick={() => append(emptyZone())}
                >
                  <Plus aria-hidden="true" />
                  {t("form.addZone")}
                </Button>
                {atZoneLimit ? (
                  <span className="text-xs text-muted-foreground">
                    {t("form.zonesLimit", { max: RATE_CARD_LIMITS.maxZones })}
                  </span>
                ) : null}
              </div>
            ) : null}
          </FieldSet>
        </fieldset>
      </DialogBody>

      <DialogFooter className="border-t border-border/60">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
          {readOnly ? tCommon("common.close") : tCommon("common.cancel")}
        </Button>
        {!readOnly ? (
          <Button type="submit" disabled={busy || conflict}>
            {busy ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {t("editor.saving")}
              </>
            ) : (
              tCommon("common.save")
            )}
          </Button>
        ) : null}
      </DialogFooter>
    </form>
  );
}
