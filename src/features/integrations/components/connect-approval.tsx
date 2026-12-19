import { useState, type ReactNode } from "react";
import { ArrowLeftRight, Check, Loader2, ShieldAlert, TriangleAlert } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { useMe } from "@/features/account/hooks/use-me";
import { AuthLocaleThemeControls } from "@/features/auth/components/auth-locale-theme-controls";
import { useCompany } from "@/features/company/hooks/use-company";
import { ChannelPlatformLogo } from "@/features/integrations/components/channel-platform-logo";
import { useChannelAccess } from "@/features/integrations/hooks/use-channel-access";
import { useAuthorizeConnect, useConnectClient } from "@/features/integrations/hooks/use-connect";
import { classifyConnectError, type ConnectFailure } from "@/features/integrations/lib/connect-errors";
import {
  buildCancelUrl,
  isNavigableUrl,
  readConnectRequest,
} from "@/features/integrations/lib/connect-request";
import type { ConnectClient, ConnectRequest } from "@/features/integrations/types";
import { isApiError, parseApiError } from "@/shared/api/error-handler";
import { RawafidLogo, RawafidLogoMark } from "@/shared/components/layout/rawafid-logo-mark";
import { Button, Skeleton } from "@/shared/components/ui";
import { useDocumentMeta } from "@/shared/hooks/use-document-meta";
import { useAuthStore } from "@/stores/auth.store";

const CAPABILITIES = ["orders", "shipments", "wallet"] as const;

export function ConnectApproval() {
  const { t } = useTranslation("integrations");
  const location = useLocation();
  const request = readConnectRequest(location.search);
  const clientQuery = useConnectClient(request);

  useDocumentMeta(t("connect.metaTitle"), t("connect.metaDescription"));

  let content;
  if (!request) {
    content = <ConnectMessage title={t("connect.invalid.title")} body={t("connect.invalid.body")} />;
  } else if (clientQuery.isLoading) {
    content = <ConnectSkeleton />;
  } else if (clientQuery.isError || !clientQuery.data) {
    const blocked = isApiError(clientQuery.error, 400);
    content = (
      <ConnectMessage
        title={blocked ? t("connect.blocked.title") : t("connect.loadFailed.title")}
        body={blocked ? parseApiError(clientQuery.error).detail : t("connect.loadFailed.body")}
        action={
          blocked ? null : (
            <Button type="button" variant="outline" onClick={() => void clientQuery.refetch()}>
              {t("connect.retry")}
            </Button>
          )
        }
      />
    );
  } else {
    content = <ConnectCard request={request} client={clientQuery.data} />;
  }

  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <RawafidLogo className="h-8 text-foreground" />
        <AuthLocaleThemeControls />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-12 pt-4 sm:items-center sm:pt-0">
        <div className="w-full max-w-[28rem]">{content}</div>
      </main>
    </div>
  );
}

function ConnectCard({ request, client }: { request: ConnectRequest; client: ConnectClient }) {
  const { t } = useTranslation("integrations");
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [failure, setFailure] = useState<ConnectFailure | null>(null);
  const cancelUrl = buildCancelUrl(request.redirectUri, request.state);

  if (failure?.kind === "blocked") {
    return <ConnectMessage title={t("connect.blocked.title")} body={failure.detail} />;
  }

  return (
    <article
      aria-labelledby="connect-title"
      className="flex flex-col gap-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-center justify-center gap-3" aria-hidden="true">
        <ChannelPlatformLogo platform={client.platform} className="size-12 rounded-xl" />
        <ArrowLeftRight className="size-4 text-muted-foreground" />
        <span className="flex size-12 items-center justify-center rounded-xl bg-muted">
          <RawafidLogoMark className="size-7" />
        </span>
      </div>

      <div className="flex flex-col gap-2 text-center">
        <h1 id="connect-title" className="text-lg font-semibold text-balance text-foreground">
          {t("connect.title", { app: client.name })}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("connect.store")}{" "}
          <span dir="ltr" className="font-medium text-foreground">
            {request.store}
          </span>
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <h2 className="text-sm font-medium text-foreground">{t("connect.capabilities.title")}</h2>
        <ul className="flex flex-col gap-2">
          {CAPABILITIES.map((key) => (
            <li key={key} className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden="true" />
              {t(`connect.capabilities.${key}`)}
            </li>
          ))}
        </ul>
      </div>

      {failure ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive-text"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {failure.kind === "restart"
            ? t("connect.errors.restart")
            : failure.kind === "noAccess"
              ? t("connect.noAccess")
              : failure.detail}
        </p>
      ) : null}

      {isAuthenticated ? (
        <SignedInActions request={request} cancelUrl={cancelUrl} onFailure={setFailure} />
      ) : (
        <GuestActions cancelUrl={cancelUrl} />
      )}
    </article>
  );
}

function SignedInActions({
  request,
  cancelUrl,
  onFailure,
}: {
  request: ConnectRequest;
  cancelUrl: string;
  onFailure: (failure: ConnectFailure | null) => void;
}) {
  const { t } = useTranslation("integrations");
  const access = useChannelAccess();
  const companyQuery = useCompany();
  const meQuery = useMe();
  const authorize = useAuthorizeConnect();
  const [redirecting, setRedirecting] = useState(false);

  const busy = authorize.isPending || redirecting;

  const handleAllow = async () => {
    onFailure(null);
    try {
      const { redirectUrl } = await authorize.mutateAsync(request);
      if (!isNavigableUrl(redirectUrl)) {
        onFailure({ kind: "restart", detail: "" });
        return;
      }
      setRedirecting(true);
      window.location.assign(redirectUrl);
    } catch (error) {
      onFailure(classifyConnectError(error));
    }
  };

  if (access.isLoading || companyQuery.isLoading) {
    return <Skeleton className="h-20 w-full" />;
  }

  return (
    <div className="flex flex-col gap-4">
      {companyQuery.data ? (
        <p className="rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
          <Trans
            t={t}
            i18nKey="connect.account"
            values={{ company: companyQuery.data.name, email: meQuery.data?.email ?? "" }}
            components={{ strong: <span className="font-medium text-foreground" /> }}
          />
        </p>
      ) : null}

      {access.canIssueKeys ? (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => window.location.assign(cancelUrl)}
          >
            {t("connect.cancel")}
          </Button>
          <Button type="button" disabled={busy} onClick={() => void handleAllow()}>
            {busy ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {redirecting ? t("connect.redirecting") : t("connect.allowing")}
              </>
            ) : (
              t("connect.allow")
            )}
          </Button>
        </div>
      ) : (
        <>
          <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2.5 text-sm text-warning-text">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t("connect.noAccess")}
          </p>
          <Button asChild variant="outline">
            <a href={cancelUrl}>{t("connect.back")}</a>
          </Button>
        </>
      )}
    </div>
  );
}

function GuestActions({ cancelUrl }: { cancelUrl: string }) {
  const { t } = useTranslation("integrations");
  const location = useLocation();
  const returnTo = encodeURIComponent(`${location.pathname}${location.search}`);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-balance text-muted-foreground">{t("connect.guest.body")}</p>
      <Button asChild>
        <Link to={`/login?returnTo=${returnTo}`}>{t("connect.guest.login")}</Link>
      </Button>
      <Button asChild variant="outline">
        <Link to={`/register?returnTo=${returnTo}`}>{t("connect.guest.register")}</Link>
      </Button>
      <a
        href={cancelUrl}
        className="self-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        {t("connect.cancel")}
      </a>
    </div>
  );
}

function ConnectMessage({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-8"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10" aria-hidden="true">
        <TriangleAlert className="size-5 text-destructive-text" />
      </span>
      <h1 className="text-lg font-semibold text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">{body}</p>
      {action}
    </div>
  );
}

function ConnectSkeleton() {
  const { t } = useTranslation("integrations");
  return (
    <div
      className="flex flex-col gap-5 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{t("connect.loading")}</span>
      <div className="flex justify-center gap-3">
        <Skeleton className="size-12 rounded-xl" />
        <Skeleton className="size-12 rounded-xl" />
      </div>
      <Skeleton className="mx-auto h-6 w-3/4" />
      <Skeleton className="mx-auto h-4 w-1/2" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}
