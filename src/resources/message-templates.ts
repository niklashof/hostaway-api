import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  MessageTemplate,
  MessageTemplatesListParams,
} from '../types/conversations.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class MessageTemplatesResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  /** Templates with placeholders; they are filled when `reservationId` is given. */
  list(
    params?: MessageTemplatesListParams
  ): Promise<ApiResponse<MessageTemplate[]>> {
    return this.client.request('GET', '/messageTemplates', { query: params });
  }

  get(
    messageTemplateId: number | string
  ): Promise<ApiResponse<MessageTemplate>> {
    return this.client.request(
      'GET',
      `/messageTemplates/${encodePathParam(messageTemplateId)}`
    );
  }

  /** Templates with placeholders filled for the reservation. */
  listForReservation(
    reservationId: number | string
  ): Promise<ApiResponse<MessageTemplate[]>> {
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(reservationId)}/messageTemplates`
    );
  }

  /**
   * One template with placeholders filled for the reservation. The reference
   * describes the response as an array although it is a single-template
   * endpoint, so both shapes are typed.
   */
  getForReservation(
    reservationId: number | string,
    messageTemplateId: number | string
  ): Promise<ApiResponse<MessageTemplate | MessageTemplate[]>> {
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(
        reservationId
      )}/messageTemplates/${encodePathParam(messageTemplateId)}`
    );
  }
}
