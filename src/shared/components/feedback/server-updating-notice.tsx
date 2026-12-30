import { useIsFetching } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isServerUnavailable } from "@/shared/api/server-availability";

export function ServerUpdatingNotice() {
  const { t } = useTranslation("common");
  const waiting = useIsFetching({
    predicate: (query) => isServerUnavailable(query.state.fetchFailureReason),
  });

  return (
    <div role="status" className="sticky top-12 z-20">
      {waiting > 0 ? (
        <p className="flex items-center justify-center gap-2 border-b border-border bg-muted px-4 py-2 text-center text-sm text-foreground">
          <Loader2
            className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
            aria-hidden="true"
          />
          {t("serverUpdating")}
        </p>
      ) : null}
    </div>
  );
}
