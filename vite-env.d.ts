/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  /** Rawafid integrations server (Shopify app + WooCommerce), e.g. https://apps.example.com. */
  readonly VITE_INTEGRATIONS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
