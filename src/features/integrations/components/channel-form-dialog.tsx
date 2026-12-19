import { useEffect, useId, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ApiKeyReveal } from "@/features/integrations/components/api-key-reveal";
import {
  useCreateApiChannel,
  useUpdateChannel,
} from "@/features/integrations/hooks/use-channel-mutations";
import {
  createChannelFormSchema,
  EMPTY_CHANNEL_FORM_VALUES,
  type ChannelFormValues,
} from "@/features/integrations/schema";
import type { Channel } from "@/features/integrations/types";
import { getFieldErrors } from "@/shared/api/error-handler";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
} from "@/shared/components/ui";
import { useAppForm } from "@/shared/hooks/use-app-form";

interface ChannelFormDialogProps {
  mode: "create" | "edit";
  channel: Channel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChannelFormDialog({ mode, channel, open, onOpenChange }: ChannelFormDialogProps) {
  const { t, i18n } = useTranslation("integrations");
  const { t: tCommon } = useTranslation("common");
  const formId = useId();
  const createMutation = useCreateApiChannel();
  const updateMutation = useUpdateChannel();
  const [apiKey, setApiKey] = useState<string | null>(null);

  const schema = useMemo(
    () => createChannelFormSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useAppForm({ schema, defaultValues: EMPTY_CHANNEL_FORM_VALUES, mode: "onBlur" });

  useEffect(() => {
    if (!open) {
      setApiKey(null);
      reset(EMPTY_CHANNEL_FORM_VALUES);
      return;
    }
    reset(
      mode === "edit" && channel
        ? { name: channel.name, orderPrefix: channel.orderPrefix ?? "" }
        : EMPTY_CHANNEL_FORM_VALUES,
    );
  }, [open, mode, channel, reset]);

  const busy = isSubmitting || createMutation.isPending || updateMutation.isPending;

  const onSubmit = handleSubmit(async (values: ChannelFormValues) => {
    const name = values.name.trim();
    const orderPrefix = values.orderPrefix.trim();

    try {
      if (mode === "create") {
        const result = await createMutation.mutateAsync({
          platform: "API",
          name,
          ...(orderPrefix ? { orderPrefix } : {}),
        });
        setApiKey(result.apiKey);
        return;
      }

      if (!channel) return;
      await updateMutation.mutateAsync({ id: channel.id, payload: { name, orderPrefix } });
      onOpenChange(false);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors?.name) setError("name", { type: "server", message: fieldErrors.name });
      if (fieldErrors?.orderPrefix) {
        setError("orderPrefix", { type: "server", message: fieldErrors.orderPrefix });
      }
    }
  });

  const revealing = apiKey !== null;
  const title = revealing
    ? t("keys.reveal.createdTitle")
    : mode === "create"
      ? t("keys.form.createTitle")
      : t("channels.form.editTitle");
  const description = revealing
    ? t("keys.reveal.createdDescription")
    : mode === "create"
      ? t("keys.form.createDescription")
      : t("channels.form.editDescription");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        size="w3"
        className="gap-0 overflow-hidden"
        showCloseButton={!busy}
        closeLabel={tCommon("common.close")}
      >
        <DialogHeader className="border-b border-border/60 pe-10">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {revealing ? (
          <>
            <DialogBody>
              <ApiKeyReveal apiKey={apiKey} />
            </DialogBody>
            <DialogFooter className="border-t border-border/60">
              <Button type="button" onClick={() => onOpenChange(false)}>
                {t("keys.reveal.done")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form
            id={formId}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
            onSubmit={onSubmit}
            noValidate
          >
            <DialogBody>
              <FieldGroup className="gap-4">
                <Field data-invalid={Boolean(errors.name) || undefined}>
                  <FieldLabel htmlFor={`${formId}-name`}>{t("channels.form.name")}</FieldLabel>
                  <Input
                    id={`${formId}-name`}
                    placeholder={mode === "create" ? t("keys.form.namePlaceholder") : undefined}
                    aria-invalid={Boolean(errors.name) || undefined}
                    disabled={busy}
                    {...register("name")}
                  />
                  <FieldError errors={errors.name ? [errors.name] : undefined} />
                </Field>
                <Field data-invalid={Boolean(errors.orderPrefix) || undefined}>
                  <FieldLabel htmlFor={`${formId}-prefix`}>{t("channels.form.prefix")}</FieldLabel>
                  <Input
                    id={`${formId}-prefix`}
                    dir="ltr"
                    placeholder="SH-"
                    maxLength={10}
                    autoComplete="off"
                    spellCheck={false}
                    className="max-w-40"
                    aria-invalid={Boolean(errors.orderPrefix) || undefined}
                    aria-describedby={`${formId}-prefix-hint`}
                    disabled={busy}
                    {...register("orderPrefix")}
                  />
                  <FieldDescription id={`${formId}-prefix-hint`}>
                    {t("channels.form.prefixHint")}
                  </FieldDescription>
                  <FieldError errors={errors.orderPrefix ? [errors.orderPrefix] : undefined} />
                </Field>
              </FieldGroup>
            </DialogBody>
            <DialogFooter className="border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => onOpenChange(false)}
              >
                {tCommon("common.cancel")}
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    {t("channels.form.saving")}
                  </>
                ) : mode === "create" ? (
                  t("keys.form.create")
                ) : (
                  tCommon("common.save")
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
