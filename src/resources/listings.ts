import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  AddListingImagesRequest,
  AddListingImagesResult,
  CreateListingFeeSettingRequest,
  CreateListingRequest,
  DuplicateListingAgreementRequest,
  Listing,
  ListingAgreement,
  ListingAgreementRequest,
  ListingFeeSetting,
  ListingFeeSettings,
  ListingFeeSettingsRequest,
  ListingGetParams,
  ListingPricingSettings,
  ListingUnit,
  ListingsListParams,
  UpdateListingFeeSettingRequest,
  UpdateListingPricingSettingsRequest,
  UpdateListingRequest,
} from '../types/listings.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

function toListQuery(params?: ListingsListParams): Record<string, unknown> | undefined {
  if (!params) {
    return undefined;
  }
  const { attachObjects, specialStatus, ...rest } = params;
  return {
    ...rest,
    'attachObjects[]': attachObjects,
    'specialStatus[]': specialStatus,
  };
}

function toGetQuery(params?: ListingGetParams): Record<string, unknown> | undefined {
  if (!params) {
    return undefined;
  }
  const { attachObjects, ...rest } = params;
  return { ...rest, 'attachObjects[]': attachObjects };
}

export class ListingsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(
    params?: ListingsListParams,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<Listing[]>> {
    return this.client.request('GET', '/listings', {
      query: toListQuery(params),
      signal: options?.signal,
    });
  }

  /**
   * Without `includeResources`, `listingAmenities`, `listingBedTypes` and
   * `listingImages` come back as empty arrays and `listingSettings` as null.
   */
  get(
    listingId: number | string,
    params?: ListingGetParams,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<Listing>> {
    return this.client.request('GET', `/listings/${encodePathParam(listingId)}`, {
      query: toGetQuery(params),
      signal: options?.signal,
    });
  }

  create(
    payload: CreateListingRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<Listing>> {
    return this.client.request('POST', '/listings', {
      body: payload,
      signal: options?.signal,
    });
  }

  /**
   * Only the fields sent are changed. An empty `listingAmenities`,
   * `listingBedTypes` or `listingImages` array deletes all rows, so never send
   * back a listing that was read without `includeResources`.
   */
  update(
    listingId: number | string,
    payload: UpdateListingRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<Listing>> {
    return this.client.request('PUT', `/listings/${encodePathParam(listingId)}`, {
      body: payload,
      signal: options?.signal,
    });
  }

  delete(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request('DELETE', `/listings/${encodePathParam(listingId)}`, {
      signal: options?.signal,
    });
  }

  /**
   * Schedules an asynchronous upload job; the images appear on the listing
   * after a few minutes.
   */
  addImages(
    listingId: number | string,
    payload: AddListingImagesRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<AddListingImagesResult>> {
    return this.client.request(
      'POST',
      `/listings/${encodePathParam(listingId)}/images`,
      { body: payload, signal: options?.signal }
    );
  }

  /** Creates an export job; the export completes in about 5-10 minutes. */
  exportToAirbnb(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'POST',
      `/listings/${encodePathParam(listingId)}/export/airbnb`,
      { signal: options?.signal }
    );
  }

  listFeeSettings(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingFeeSetting[]>> {
    return this.client.request(
      'GET',
      `/listingFeeSettings/${encodePathParam(listingId)}`,
      { signal: options?.signal }
    );
  }

  addFeeSetting(
    listingId: number | string,
    payload: CreateListingFeeSettingRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingFeeSetting>> {
    return this.client.request(
      'POST',
      `/listingFeeSettings/${encodePathParam(listingId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  updateFeeSetting(
    listingId: number | string,
    feeSettingId: number | string,
    payload: UpdateListingFeeSettingRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingFeeSetting>> {
    return this.client.request(
      'PUT',
      `/listingFeeSettings/${encodePathParam(listingId)}/${encodePathParam(feeSettingId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  /** Takes the id of the fee setting, not the listing id. */
  deleteFeeSetting(
    feeSettingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/listingFeeSettings/${encodePathParam(feeSettingId)}`,
      { signal: options?.signal }
    );
  }

  /**
   * @deprecated Use {@link listFeeSettings}. The endpoint returns a list of
   * fee settings; the declared return type is kept for existing callers and
   * does not match the response.
   */
  getFeeSettings(
    listingId: number | string
  ): Promise<ApiResponse<ListingFeeSettings>> {
    return this.client.request(
      'GET',
      `/listingFeeSettings/${encodePathParam(listingId)}`
    );
  }

  /**
   * @deprecated `POST /listingFeeSettings/{listingId}` adds one fee setting.
   * Use {@link addFeeSetting}, or {@link updateFeeSetting} to change one.
   */
  updateFeeSettings(
    listingId: number | string,
    payload: ListingFeeSettingsRequest
  ): Promise<ApiResponse<ListingFeeSettings>> {
    return this.client.request(
      'POST',
      `/listingFeeSettings/${encodePathParam(listingId)}`,
      {
        body: payload,
      }
    );
  }

  getAgreement(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingAgreement[]>> {
    return this.client.request(
      'GET',
      `/listingAgreement/${encodePathParam(listingId)}`,
      { signal: options?.signal }
    );
  }

  addAgreement(
    listingId: number | string,
    payload: ListingAgreementRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingAgreement>> {
    return this.client.request(
      'POST',
      `/listingAgreement/${encodePathParam(listingId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  updateAgreement(
    listingId: number | string,
    payload: ListingAgreementRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingAgreement>> {
    return this.client.request(
      'PUT',
      `/listingAgreement/${encodePathParam(listingId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  deleteAgreement(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/listingAgreement/${encodePathParam(listingId)}`,
      { signal: options?.signal }
    );
  }

  /** Copies the agreement of `listingId` to the listings in `listingIds`. */
  duplicateAgreement(
    payload: DuplicateListingAgreementRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingAgreement>> {
    return this.client.request('POST', '/listingAgreement/duplicate', {
      body: payload,
      signal: options?.signal,
    });
  }

  getPricingSettings(
    listingId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingPricingSettings[]>> {
    return this.client.request(
      'GET',
      `/listing/pricingSettings/${encodePathParam(listingId)}`,
      { signal: options?.signal }
    );
  }

  updatePricingSettings(
    listingId: number | string,
    payload: UpdateListingPricingSettingsRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingPricingSettings>> {
    return this.client.request(
      'PUT',
      `/listing/pricingSettings/${encodePathParam(listingId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  listUnits(
    listingMapId: number | string,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<ListingUnit[]>> {
    return this.client.request(
      'GET',
      `/listingUnits/${encodePathParam(listingMapId)}`,
      { signal: options?.signal }
    );
  }

  /**
   * @deprecated Use {@link listUnits}. The endpoint returns the list of units
   * of the listing map; the declared return type is kept for existing callers
   * and does not match the response.
   */
  getListingUnit(
    listingMapId: number | string
  ): Promise<ApiResponse<ListingUnit>> {
    return this.client.request(
      'GET',
      `/listingUnits/${encodePathParam(listingMapId)}`
    );
  }
}
