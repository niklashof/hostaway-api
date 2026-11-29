import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  Conversation,
  ConversationGetParams,
  ConversationMessage,
  ConversationMessagesListParams,
  ConversationsListParams,
  CreateConversationMessageRequest,
  SendConversationMessageRequest,
} from '../types/conversations.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

const toFlag = (value: number | boolean | undefined): number | undefined =>
  typeof value === 'boolean' ? (value ? 1 : 0) : value;

export class ConversationsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(params?: ConversationsListParams): Promise<ApiResponse<Conversation[]>> {
    return this.client.request('GET', '/conversations', { query: params });
  }

  listForReservation(
    reservationId: number | string
  ): Promise<ApiResponse<Conversation[]>> {
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(reservationId)}/conversations`
    );
  }

  get(
    conversationId: number | string,
    params?: ConversationGetParams
  ): Promise<ApiResponse<Conversation>> {
    return this.client.request(
      'GET',
      `/conversations/${encodePathParam(conversationId)}`,
      { query: params }
    );
  }

  /** Returns only `sent` messages unless `includeScheduledMessages` is set. */
  listMessages(
    conversationId: number | string,
    params?: ConversationMessagesListParams
  ): Promise<ApiResponse<ConversationMessage[]>> {
    const query = params
      ? {
          ...params,
          includeScheduledMessages: toFlag(params.includeScheduledMessages),
        }
      : undefined;
    return this.client.request(
      'GET',
      `/conversations/${encodePathParam(conversationId)}/messages`,
      { query }
    );
  }

  getMessage(
    conversationId: number | string,
    conversationMessageId: number | string
  ): Promise<ApiResponse<ConversationMessage>> {
    return this.client.request(
      'GET',
      `/conversations/${encodePathParam(
        conversationId
      )}/messages/${encodePathParam(conversationMessageId)}`
    );
  }

  /**
   * Sends a message. Rate limit of this endpoint: 30 requests per minute per
   * account. A legacy `message` field is sent as `body`; the legacy
   * `templateId` is not part of the API and is not sent.
   */
  createMessage(
    conversationId: number | string,
    payload: SendConversationMessageRequest | CreateConversationMessageRequest
  ): Promise<ApiResponse<ConversationMessage>> {
    const { message, ...rest } = payload as CreateConversationMessageRequest;
    delete rest.templateId;
    const body =
      rest.body === undefined && message !== undefined
        ? { ...rest, body: message }
        : rest;
    return this.client.request(
      'POST',
      `/conversations/${encodePathParam(conversationId)}/messages`,
      { body }
    );
  }
}
