import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  AccountTaxSetting,
  ListingTaxSetting,
} from '../types/tax-settings.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class TaxSettingsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  listAccountTaxSettings(): Promise<ApiResponse<AccountTaxSetting[]>> {
    return this.client.request('GET', '/accountTaxSettings');
  }

  listListingTaxSettings(
    listingId: number | string
  ): Promise<ApiResponse<ListingTaxSetting[]>> {
    return this.client.request(
      'GET',
      `/listingTaxSettings/${encodePathParam(listingId)}`
    );
  }
}
