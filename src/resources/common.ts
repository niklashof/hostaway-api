import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  AirbnbCancellationPoliciesParams,
  Amenity,
  BedType,
  CancellationPolicy,
  CancellationPolicyChannel,
  CancellationPolicyCreateRequest,
  CancellationPolicyUpdateRequest,
  CountriesMap,
  CurrenciesMap,
  LanguagesMap,
  PropertyType,
  TimezonesMap,
} from '../types/common-resource.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class CommonResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  listAmenities(): Promise<ApiResponse<Amenity[]>> {
    return this.client.request('GET', '/amenities');
  }

  listBedTypes(): Promise<ApiResponse<BedType[]>> {
    return this.client.request('GET', '/bedTypes');
  }

  listPropertyTypes(): Promise<ApiResponse<PropertyType[]>> {
    return this.client.request('GET', '/propertyTypes');
  }

  listCountries(): Promise<ApiResponse<CountriesMap>> {
    return this.client.request('GET', '/countries');
  }

  listCurrencies(): Promise<ApiResponse<CurrenciesMap>> {
    return this.client.request('GET', '/currencies');
  }

  listLanguages(): Promise<ApiResponse<LanguagesMap>> {
    return this.client.request('GET', '/languages');
  }

  listTimezones(): Promise<ApiResponse<TimezonesMap>> {
    return this.client.request('GET', '/timezones');
  }

  listCancellationPolicies(): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.client.request('GET', '/cancellationPolicies');
  }

  getCancellationPolicy(
    cancellationPolicyId: number | string
  ): Promise<ApiResponse<CancellationPolicy>> {
    return this.client.request(
      'GET',
      `/cancellationPolicies/${encodePathParam(cancellationPolicyId)}`
    );
  }

  createCancellationPolicy(
    payload: CancellationPolicyCreateRequest
  ): Promise<ApiResponse<CancellationPolicy>> {
    return this.client.request('POST', '/cancellationPolicies', {
      body: payload,
    });
  }

  updateCancellationPolicy(
    cancellationPolicyId: number | string,
    payload: CancellationPolicyUpdateRequest
  ): Promise<ApiResponse<CancellationPolicy>> {
    return this.client.request(
      'PUT',
      `/cancellationPolicies/${encodePathParam(cancellationPolicyId)}`,
      { body: payload }
    );
  }

  deleteCancellationPolicy(
    cancellationPolicyId: number | string
  ): Promise<ApiResponse<unknown>> {
    return this.client.request(
      'DELETE',
      `/cancellationPolicies/${encodePathParam(cancellationPolicyId)}`
    );
  }

  /** `params` is only documented for the `airbnb` channel (`listingMapId`). */
  listCancellationPoliciesByChannel(
    channel: CancellationPolicyChannel,
    params?: AirbnbCancellationPoliciesParams
  ): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.client.request(
      'GET',
      `/cancellationPolicies/${encodePathParam(channel)}`,
      params ? { query: params } : undefined
    );
  }

  /** Result ids can be used as `listing.airbnbCancellationPolicyId`. */
  listAirbnbCancellationPolicies(
    params?: AirbnbCancellationPoliciesParams
  ): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.listCancellationPoliciesByChannel('airbnb', params);
  }

  /** Result ids can be used as `listing.bookingCancellationPolicyId`. */
  listBookingCancellationPolicies(): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.listCancellationPoliciesByChannel('booking');
  }

  /** Result ids can be used as `listing.marriottCancellationPolicyId`. */
  listMarriottCancellationPolicies(): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.listCancellationPoliciesByChannel('marriott');
  }

  /** Result ids can be used as `listing.vrboCancellationPolicyId`. */
  listVrboCancellationPolicies(): Promise<ApiResponse<CancellationPolicy[]>> {
    return this.listCancellationPoliciesByChannel('vrbo');
  }
}
