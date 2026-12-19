import { useId, useState } from "react";
import { Copy, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button, Input, Label } from "@/shared/components/ui";

export function ApiKeyReveal({ apiKey }: { apiKey: string }) {
  const { t } = useTranslation("integrations");
  const inputId = useId();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      toast.success(t("keys.reveal.copied"));
    } catch {
      toast.error(t("keys.reveal.copyFailed"));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <p
        className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2.5 text-sm text-warning-text"
        role="note"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {t("keys.reveal.warning")}
      </p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={inputId}>{t("keys.reveal.label")}</Label>
        <div className="flex gap-2">
          <Input
            id={inputId}
            value={apiKey}
            readOnly
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-xs"
            onFocus={(event) => event.currentTarget.select()}
          />
          <Button type="button" variant="outline" onClick={() => void handleCopy()}>
            <Copy aria-hidden="true" />
            {copied ? t("keys.reveal.copiedShort") : t("keys.reveal.copy")}
          </Button>
        </div>
      </div>
    </div>
  );
}
