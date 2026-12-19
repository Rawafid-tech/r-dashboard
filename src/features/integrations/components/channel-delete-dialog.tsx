import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useDeleteChannel } from "@/features/integrations/hooks/use-channel-mutations";
import type { Channel } from "@/features/integrations/types";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui";

interface ChannelDeleteDialogProps {
  channel: Channel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChannelDeleteDialog({ channel, open, onOpenChange }: ChannelDeleteDialogProps) {
  const { t } = useTranslation("integrations");
  const { t: tCommon } = useTranslation("common");
  const deleteMutation = useDeleteChannel();
  const isStore = channel !== null && channel.platform !== "API";
  const copy = isStore ? "channels.disconnect" : "keys.delete";

  const handleConfirm = async () => {
    if (!channel) return;
    try {
      await deleteMutation.mutateAsync(channel.id);
      toast.success(t(`${copy}.done`));
      onOpenChange(false);
    } catch {
      return;
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (deleteMutation.isPending) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        size="w1"
        className="gap-0 overflow-hidden"
        showCloseButton={!deleteMutation.isPending}
        closeLabel={tCommon("common.close")}
      >
        <DialogHeader className="border-b border-border/60 pe-10">
          <DialogTitle>{t(`${copy}.title`)}</DialogTitle>
          <DialogDescription>
            {t(`${copy}.description`, { name: channel?.storeDomain ?? channel?.name ?? "" })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={deleteMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            {tCommon("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!channel || deleteMutation.isPending}
            onClick={() => void handleConfirm()}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {t(`${copy}.working`)}
              </>
            ) : (
              t(`${copy}.confirm`)
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
