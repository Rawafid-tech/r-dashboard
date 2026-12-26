/**
 * Base URL of the Rawafid integrations server (the Shopify app + WooCommerce server), without a
 * trailing slash. Empty until it is deployed: the page then shows the plugin as coming soon.
 */
export const INTEGRATIONS_SERVER_URL = (import.meta.env.VITE_INTEGRATIONS_URL?.trim() ?? "").replace(/\/+$/, "");

/** Where merchants download the WooCommerce plugin, or null when the server is not configured. */
export const WOO_PLUGIN_DOWNLOAD_URL = INTEGRATIONS_SERVER_URL
  ? `${INTEGRATIONS_SERVER_URL}/woo/plugin/download`
  : null;

const SUPPORT_WHATSAPP_DIGITS = "201206001955";

export function supportWhatsAppUrl(message: string): string {
  return `https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}

export const SHOPIFY_APP_LISTING_URL = "https://apps.shopify.com/rawafid-shipping";
const SHOPIFY_ADMIN_APP_HANDLE = "rawafid-shipping-2";
const MYSHOPIFY_SUFFIX = ".myshopify.com";

export function shopifyPlansUrl(storeDomain: string | null | undefined): string | null {
  const domain = storeDomain?.trim().toLowerCase();
  if (!domain?.endsWith(MYSHOPIFY_SUFFIX)) return null;
  const storeHandle = domain.slice(0, -MYSHOPIFY_SUFFIX.length);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(storeHandle)) return null;
  return `https://admin.shopify.com/store/${storeHandle}/charges/${SHOPIFY_ADMIN_APP_HANDLE}/pricing_plans`;
}
