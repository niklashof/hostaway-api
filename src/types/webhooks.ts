/**
 * Events Hostaway documents for webhooks. Hostaway does not filter events and
 * adds new ones over time: receivers must filter themselves and answer 200 to
 * events they do not know. Events may arrive out of order and more than once.
 */
export const WEBHOOK_EVENT_TYPES = [
  'reservation created',
  'reservation updated',
  'new message received',
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];

/**
 * Machine-readable event key as it appears in the `event` field of a unified
 * webhook log. The reference shows `message.received` and mentions
 * `reservation.updated`; it does not list the full set.
 */
export type UnifiedWebhookEventKey =
  | 'message.received'
  | 'reservation.updated'
  | string;

/** Object type as it appears in the `object` field of a unified webhook log. */
export type UnifiedWebhookObjectType = 'conversationMessage' | string;

/** Source IP addresses of all Hostaway webhook deliveries (allowlist these). */
export const WEBHOOK_SOURCE_IP_ADDRESSES = [
  '52.37.159.97',
  '52.32.104.6',
  '54.212.209.218',
] as const;

export interface WebhooksListParams {
  limit?: number;
  offset?: number;
}

/** Hostaway announced the deprecation of reservation webhooks; prefer unified webhooks. */
export interface ReservationWebhook {
  id?: number;
  accountId?: number;
  listingMapId?: number | null;
  channelId?: number | null;
  isEnabled?: number | boolean;
  url?: string;
  /** e.g. `manual`. */
  type?: string;
  insertedOn?: string;
  updatedOn?: string;
  listingName?: string | null;
  /** Basic auth login; the header is sent when login and password are set. */
  login?: string | null;
  /** Basic auth password; masked (`****`) in responses. */
  password?: string | null;
  /** Not in the reference's object table for this webhook kind. */
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

/** Hostaway announced the deprecation of conversation message webhooks; prefer unified webhooks. */
export interface ConversationMessageWebhook {
  id?: number;
  accountId?: number;
  listingMapId?: number | null;
  channelId?: number | null;
  isEnabled?: number | boolean;
  url?: string;
  type?: string;
  insertedOn?: string;
  updatedOn?: string;
  listingName?: string | null;
  login?: string | null;
  password?: string | null;
  /** Not in the reference's object table for this webhook kind. */
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

/**
 * One endpoint that receives every event (no filtering by Hostaway).
 *
 * Delivery rules (reference as of 2026-07-22): any non-2xx answer is a failed
 * delivery. Transient failures (connection/network error, 5xx, 429) are
 * retried up to 3 times within roughly one hour: a first retry after about a
 * minute, then exponential backoff. Other 4xx answers are permanent failures
 * and are not retried. Hostaway expects the acknowledgement within 20
 * seconds, and disables webhooks that fail for 5 consecutive days.
 */
export interface UnifiedWebhook {
  id?: number;
  isEnabled?: number | boolean;
  url?: string;
  login?: string | null;
  password?: string | null;
  /** Receives the alert for failed deliveries; default is the account owner. */
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

export interface CreateReservationWebhookRequest {
  url: string;
  listingMapId?: number | null;
  channelId?: number | null;
  isEnabled?: number | boolean;
  login?: string | null;
  password?: string | null;
  /** Not documented for this webhook kind. */
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

export type UpdateReservationWebhookRequest = Partial<CreateReservationWebhookRequest>;

export interface CreateConversationMessageWebhookRequest {
  url: string;
  listingMapId?: number | null;
  channelId?: number | null;
  isEnabled?: number | boolean;
  login?: string | null;
  password?: string | null;
  /** Not documented for this webhook kind. */
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

export type UpdateConversationMessageWebhookRequest =
  Partial<CreateConversationMessageWebhookRequest>;

export interface CreateUnifiedWebhookRequest {
  url: string;
  isEnabled?: number | boolean;
  login?: string | null;
  password?: string | null;
  alertingEmailAddress?: string | null;
  [key: string]: unknown;
}

export type UpdateUnifiedWebhookRequest = Partial<CreateUnifiedWebhookRequest>;
