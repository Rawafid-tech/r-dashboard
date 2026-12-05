/**
 * Hidden until the Shopify app and the WooCommerce plugin are both live in production (decided
 * 2026-12-05). Turning it on adds the sidebar item and the /integrations route.
 */
export const INTEGRATIONS_PAGE_ENABLED = false;

/**
 * Base URL of the Rawafid integrations server (the Shopify app + WooCommerce server), without a
 * trailing slash. Empty until it is deployed: the page then shows the plugin as coming soon.
 */
export const INTEGRATIONS_SERVER_URL = (import.meta.env.VITE_INTEGRATIONS_URL?.trim() ?? "").replace(/\/+$/, "");

/** Where merchants download the WooCommerce plugin, or null when the server is not configured. */
export const WOO_PLUGIN_DOWNLOAD_URL = INTEGRATIONS_SERVER_URL
  ? `${INTEGRATIONS_SERVER_URL}/woo/plugin/download`
  : null;
