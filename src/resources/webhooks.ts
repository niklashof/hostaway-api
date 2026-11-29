import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  ConversationMessageWebhook,
  CreateConversationMessageWebhookRequest,
  CreateReservationWebhookRequest,
  CreateUnifiedWebhookRequest,
  ReservationWebhook,
  UnifiedWebhook,
  UpdateConversationMessageWebhookRequest,
  UpdateReservationWebhookRequest,
  UpdateUnifiedWebhookRequest,
  WebhookEventType,
  WebhooksListParams,
} from '../types/webhooks.js';
import { WEBHOOK_EVENT_TYPES } from '../types/webhooks.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class WebhooksResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  listEventTypes(): WebhookEventType[] {
    return [...WEBHOOK_EVENT_TYPES];
  }

  /** @deprecated Reservation webhooks will be deprecated; use unified webhooks. */
  listReservationWebhooks(
    params?: WebhooksListParams
  ): Promise<ApiResponse<ReservationWebhook[]>> {
    return this.client.request('GET', '/webhooks/reservations', {
      query: params,
    });
  }

  /** @deprecated Reservation webhooks will be deprecated; use unified webhooks. */
  getReservationWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<ReservationWebhook>> {
    return this.client.request(
      'GET',
      `/webhooks/reservations/${encodePathParam(webhookId)}`
    );
  }

  /** @deprecated Reservation webhooks will be deprecated; use unified webhooks. */
  createReservationWebhook(
    payload: CreateReservationWebhookRequest
  ): Promise<ApiResponse<ReservationWebhook>> {
    return this.client.request('POST', '/webhooks/reservations', {
      body: payload,
    });
  }

  /** @deprecated Reservation webhooks will be deprecated; use unified webhooks. */
  updateReservationWebhook(
    webhookId: number | string,
    payload: UpdateReservationWebhookRequest
  ): Promise<ApiResponse<ReservationWebhook>> {
    return this.client.request(
      'PUT',
      `/webhooks/reservations/${encodePathParam(webhookId)}`,
      {
        body: payload,
      }
    );
  }

  /** @deprecated Reservation webhooks will be deprecated; use unified webhooks. */
  deleteReservationWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/webhooks/reservations/${encodePathParam(webhookId)}`
    );
  }

  /** @deprecated Conversation message webhooks will be deprecated; use unified webhooks. */
  listConversationMessageWebhooks(
    params?: WebhooksListParams
  ): Promise<ApiResponse<ConversationMessageWebhook[]>> {
    return this.client.request('GET', '/webhooks/conversationMessages', {
      query: params,
    });
  }

  /** @deprecated Conversation message webhooks will be deprecated; use unified webhooks. */
  getConversationMessageWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<ConversationMessageWebhook>> {
    return this.client.request(
      'GET',
      `/webhooks/conversationMessages/${encodePathParam(webhookId)}`
    );
  }

  /** @deprecated Conversation message webhooks will be deprecated; use unified webhooks. */
  createConversationMessageWebhook(
    payload: CreateConversationMessageWebhookRequest
  ): Promise<ApiResponse<ConversationMessageWebhook>> {
    return this.client.request('POST', '/webhooks/conversationMessages', {
      body: payload,
    });
  }

  /** @deprecated Conversation message webhooks will be deprecated; use unified webhooks. */
  updateConversationMessageWebhook(
    webhookId: number | string,
    payload: UpdateConversationMessageWebhookRequest
  ): Promise<ApiResponse<ConversationMessageWebhook>> {
    return this.client.request(
      'PUT',
      `/webhooks/conversationMessages/${encodePathParam(webhookId)}`,
      {
        body: payload,
      }
    );
  }

  /** @deprecated Conversation message webhooks will be deprecated; use unified webhooks. */
  deleteConversationMessageWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/webhooks/conversationMessages/${encodePathParam(webhookId)}`
    );
  }

  listUnifiedWebhooks(): Promise<ApiResponse<UnifiedWebhook[]>> {
    return this.client.request('GET', '/webhooks/unifiedWebhooks');
  }

  getUnifiedWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<UnifiedWebhook>> {
    return this.client.request(
      'GET',
      `/webhooks/unifiedWebhooks/${encodePathParam(webhookId)}`
    );
  }

  /**
   * The endpoint receives every event. Failed deliveries are retried up to 3
   * times within about an hour for connection errors, 5xx and 429 only; other
   * 4xx answers are not retried. Acknowledge within 20 seconds.
   */
  createUnifiedWebhook(
    payload: CreateUnifiedWebhookRequest
  ): Promise<ApiResponse<UnifiedWebhook>> {
    return this.client.request('POST', '/webhooks/unifiedWebhooks', {
      body: payload,
    });
  }

  updateUnifiedWebhook(
    webhookId: number | string,
    payload: UpdateUnifiedWebhookRequest
  ): Promise<ApiResponse<UnifiedWebhook>> {
    return this.client.request(
      'PUT',
      `/webhooks/unifiedWebhooks/${encodePathParam(webhookId)}`,
      {
        body: payload,
      }
    );
  }

  deleteUnifiedWebhook(
    webhookId: number | string
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/webhooks/unifiedWebhooks/${encodePathParam(webhookId)}`
    );
  }
}
