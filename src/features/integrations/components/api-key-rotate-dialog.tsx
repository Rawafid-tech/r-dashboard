import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ApiKeyReveal } from "@/features/integrations/components/api-key-reveal";
import { useRotateChannelKey } from "@/features/integrations/hooks/use-channel-mutations";
import type { Channel } from "@/features/integrations/types";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui";

interface ApiKeyRotateDialogProps {
  channel: Channel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyRotateDialog({ channel, open, onOpenChange }: ApiKeyRotateDialogProps) {
  const { t } = useTranslation("integrations");
  const { t: tCommon } = useTranslation("common");
  const rotateMutation = useRotateChannelKey();
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setApiKey(null);
  }, [open]);

  const busy = rotateMutation.isPending;

  const handleConfirm = async () => {
    if (!channel) return;
    try {
      const result = await rotateMutation.mutateAsync(channel.id);
      setApiKey(result.apiKey);
    } catch {
      return;
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        size={apiKey ? "w3" : "w1"}
        className="gap-0 overflow-hidden"
        showCloseButton={!busy}
        closeLabel={tCommon("common.close")}
      >
        <DialogHeader className="border-b border-border/60 pe-10">
          <DialogTitle>{apiKey ? t("keys.reveal.rotatedTitle") : t("keys.rotate.title")}</DialogTitle>
          <DialogDescription>
            {apiKey
              ? t("keys.reveal.rotatedDescription")
              : t("keys.rotate.description", { name: channel?.storeDomain ?? channel?.name ?? "" })}
          </DialogDescription>
        </DialogHeader>

        {apiKey ? (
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
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>
              {tCommon("common.cancel")}
            </Button>
            <Button type="button" disabled={!channel || busy} onClick={() => void handleConfirm()}>
              {busy ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  {t("keys.rotate.working")}
                </>
              ) : (
                t("keys.rotate.confirm")
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
