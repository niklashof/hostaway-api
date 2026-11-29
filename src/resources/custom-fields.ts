import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  CustomField,
  CustomFieldCreateRequest,
  CustomFieldListParams,
  CustomFieldUpdateRequest,
  CustomReservationField,
} from '../types/custom-fields.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class CustomFieldsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(params?: CustomFieldListParams): Promise<ApiResponse<CustomField[]>> {
    return this.client.request('GET', '/customFields', { query: params });
  }

  create(payload: CustomFieldCreateRequest): Promise<ApiResponse<CustomField>> {
    return this.client.request('POST', '/customFields', { body: payload });
  }

  update(
    customFieldId: number | string,
    payload: CustomFieldUpdateRequest
  ): Promise<ApiResponse<CustomField>> {
    return this.client.request(
      'PUT',
      `/customFields/${encodePathParam(customFieldId)}`,
      { body: payload }
    );
  }

  /** The API may answer with an error when removing the field is not allowed. */
  delete(customFieldId: number | string): Promise<ApiResponse<unknown>> {
    return this.client.request(
      'DELETE',
      `/customFields/${encodePathParam(customFieldId)}`
    );
  }

  /** @deprecated Use {@link CustomFieldsResource.list} with `objectType: 'reservation'`. */
  listReservationCustomFields(): Promise<ApiResponse<CustomReservationField[]>> {
    return this.client.request('GET', '/reservations/customFields');
  }
}
