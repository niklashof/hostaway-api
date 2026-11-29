import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  ConversationMessageWebhookLog,
  ConversationMessageWebhookLogListParams,
  ReservationWebhookLog,
  ReservationWebhookLogListParams,
  UnifiedWebhookLog,
  UnifiedWebhookLogListParams,
} from '../types/logs.js';

export class LogsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  /**
   * Path casing follows the reference, which writes `reservationWebhooklogs`
   * (lower-case `logs`) in every example and in its `GET` line.
   */
  listReservationWebhookLogs(
    params?: ReservationWebhookLogListParams
  ): Promise<ApiResponse<ReservationWebhookLog[]>> {
    return this.client.request('GET', '/reservationWebhooklogs', {
      query: params,
    });
  }

  /**
   * The reference contradicts itself for this path (`unifiedWebhookLogs` in
   * the shell example, `unifiedWebhookId` in the `GET` line); the path used
   * here is the pre-existing one and matches the shell example.
   */
  listUnifiedWebhookLogs(
    params?: UnifiedWebhookLogListParams
  ): Promise<ApiResponse<UnifiedWebhookLog[]>> {
    return this.client.request('GET', '/unifiedWebhookLogs', {
      query: params,
    });
  }

  /**
   * Path casing follows the reference, which writes
   * `conversationMessageWebhooklogs` (lower-case `logs`) in every example and
   * in its `GET` line.
   */
  listConversationMessageWebhookLogs(
    params?: ConversationMessageWebhookLogListParams
  ): Promise<ApiResponse<ConversationMessageWebhookLog[]>> {
    return this.client.request('GET', '/conversationMessageWebhooklogs', {
      query: params,
    });
  }
}
