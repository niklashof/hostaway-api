import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type { StripePublishableKey, StripeSetupIntent } from '../types/stripe.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class StripeResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  /** Connect Stripe publishable API key of the listing. */
  getPublishableKey(
    listingMapId: number | string
  ): Promise<ApiResponse<StripePublishableKey>> {
    return this.client.request(
      'GET',
      `/stripe/publishableKey/${encodePathParam(listingMapId)}`
    );
  }

  /** @deprecated Use {@link StripeResource.getPublishableKey} with a listing id. */
  getAccountPublishableKey(): Promise<ApiResponse<StripePublishableKey>> {
    return this.client.request('GET', '/stripe/publishableKey');
  }

  createSetupIntent(
    listingMapId: number | string
  ): Promise<ApiResponse<StripeSetupIntent>> {
    return this.client.request(
      'POST',
      `/stripe/createSetupIntent/${encodePathParam(listingMapId)}`
    );
  }

  /** @deprecated Use {@link StripeResource.createSetupIntent} with a listing id. */
  createAccountSetupIntent(): Promise<ApiResponse<StripeSetupIntent>> {
    return this.client.request('POST', '/stripe/createSetupIntent');
  }
}
