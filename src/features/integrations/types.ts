/** The latest WooCommerce plugin release, as the integrations server answers `GET /woo/plugin/info`. */
export interface WooPluginRelease {
  version: string;
  requires: string;
  requires_php: string;
  tested: string;
  wc_requires: string | null;
  last_updated: string;
  download_url: string;
  changelog: string[];
}
