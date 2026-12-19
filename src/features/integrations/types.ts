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

export const CHANNEL_PLATFORMS = ["SHOPIFY", "WOOCOMMERCE", "API"] as const;
export type ChannelPlatform = (typeof CHANNEL_PLATFORMS)[number];

export interface Channel {
  id: string;
  platform: ChannelPlatform;
  name: string;
  storeDomain: string | null;
  orderPrefix: string | null;
  enabled: boolean;
  keyHint: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface ChannelWithKey {
  apiKey: string;
  channel: Channel;
}

export interface ChannelsListParams {
  platform?: ChannelPlatform;
  search?: string;
  page?: number;
  size?: number;
}

export interface CreateApiChannelPayload {
  platform: "API";
  name: string;
  orderPrefix?: string;
}

export interface UpdateChannelPayload {
  name?: string;
  orderPrefix?: string;
  enabled?: boolean;
}

export interface ConnectClient {
  clientId: string;
  name: string;
  platform: ChannelPlatform;
}

export interface ConnectRequest {
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  store: string;
}

export interface ConnectAuthorizeResponse {
  redirectUrl: string;
}
