import { KeyRound } from "lucide-react";
import { ShopifyLogo, WooCommerceLogo } from "@/features/integrations/components/brand-logos";
import type { ChannelPlatform } from "@/features/integrations/types";
import { cn } from "@/shared/lib/utils";

export function ChannelPlatformLogo({
  platform,
  className,
}: {
  platform: ChannelPlatform;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted",
        className,
      )}
      aria-hidden="true"
    >
      {platform === "SHOPIFY" ? (
        <ShopifyLogo className="size-5" />
      ) : platform === "WOOCOMMERCE" ? (
        <WooCommerceLogo className="w-7" />
      ) : (
        <KeyRound className="size-4 text-muted-foreground" />
      )}
    </span>
  );
}
