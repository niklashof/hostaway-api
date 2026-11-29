import type {
  IncludeResourcesParams,
  ISODateTimeString,
  ListParams,
} from './common.js';
import type { Reservation } from './reservations.js';

export type ConversationCommunicationType =
  | 'email'
  | 'channel'
  | 'sms'
  | 'whatsapp'
  | string;

export type ConversationMessageStatus =
  | 'awaiting'
  | 'cancelled_by_user'
  | 'cancelled_by_system'
  | 'sent'
  | 'paused'
  | 'failed'
  | string;

export interface ConversationsListParams
  extends IncludeResourcesParams,
    Pick<ListParams, 'limit' | 'offset'> {
  reservationId?: number | string;
}

export type ConversationGetParams = IncludeResourcesParams;

export interface ConversationMessagesListParams
  extends Pick<ListParams, 'limit' | 'offset'> {
  /**
   * Without it only messages in status `sent` are returned. Set it to get
   * every status (awaiting, failed, ...). Sent to the API as `1`/`0`.
   */
  includeScheduledMessages?: number | boolean;
}

/**
 * File attached to a conversation message. For private attachments
 * (`isPublic` = 0) `url` is a temporary link that expires 7 days after it was
 * generated: re-fetch the message for a fresh link or download the file,
 * do not store the URL.
 */
export interface ConversationMessageAttachment {
  id?: number;
  accountId?: number;
  listingMapId?: number | null;
  reservationId?: number | null;
  taskId?: number | null;
  conversationMessageId?: number | null;
  communicationId?: number | null;
  name?: string;
  url?: string;
  extension?: string | null;
  mimeType?: string | null;
  isImage?: number | boolean | null;
  isPublic?: number | boolean | null;
  [key: string]: unknown;
}

export interface ConversationMessage {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  reservationId?: number | null;
  conversationId?: number;
  communicationId?: number | null;
  airbnbThreadMessageId?: string | null;
  /** Only shown in the Conversation object example, not in the property table. */
  channelThreadMessageId?: string | null;
  body?: string;
  communicationType?: ConversationCommunicationType;
  status?: ConversationMessageStatus;
  isIncoming?: number | boolean;
  isSeen?: number | boolean;
  sentUsingHostaway?: number | boolean;
  hash?: string | null;
  listingTimeZoneName?: string | null;
  communicationEvent?: string | null;
  communicationTimeDelta?: number | null;
  communicationApplyListingTimeZone?: number | null;
  communicationAlwaysTrigger?: number | null;
  /** Scheduled date of the message. */
  date?: ISODateTimeString | null;
  /** Date the message was sent to the channel. */
  sentChannelDate?: ISODateTimeString | null;
  attachments?: ConversationMessageAttachment[];
  insertedOn?: ISODateTimeString | null;
  updatedOn?: ISODateTimeString | null;
  /** @deprecated Not part of the API object; use `id`. */
  conversationMessageId?: number;
  /** @deprecated Not part of the API object; the text is in `body`. */
  message?: string;
  /** @deprecated Not part of the API object; use `isIncoming`. */
  from?: string;
  /** @deprecated Not part of the API object; use `communicationType`. */
  type?: string;
  /** @deprecated Not part of the API object; use `insertedOn`. */
  createdAt?: ISODateTimeString;
  /** @deprecated Not part of the API object; use `updatedOn`. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

export interface Conversation {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  /** Documented as string in the property table, as a number in the example. */
  reservationId?: number | string;
  /** Conversation type, e.g. `host-guest-email`. */
  type?: string;
  recipientEmail?: string | null;
  recipientName?: string | null;
  recipientPicture?: string | null;
  hostEmail?: string;
  guestEmail?: string;
  hasUnreadMessages?: number | boolean;
  messageSentOn?: ISODateTimeString | null;
  messageReceivedOn?: ISODateTimeString | null;
  /** The latest message of the conversation. */
  conversationMessages?: ConversationMessage[];
  Reservation?: Reservation;
  /** @deprecated Not part of the API object; use `id`. */
  conversationId?: number;
  /** @deprecated Not part of the API object; see `Reservation.channelId`. */
  channelId?: number;
  /** @deprecated Not part of the API object. */
  status?: string;
  /** @deprecated Not part of the API object. */
  subject?: string;
  /** @deprecated Not part of the API object. */
  createdAt?: ISODateTimeString;
  /** @deprecated Not part of the API object. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

/**
 * Body of `POST /conversations/{conversationId}/messages`. Attachments cannot
 * be sent. The endpoint has its own rate limit: 30 requests per minute per
 * account.
 */
export interface SendConversationMessageRequest {
  body: string;
  /** Defaults to `email`. */
  communicationType?: ConversationCommunicationType;
  [key: string]: unknown;
}

/**
 * @deprecated Use {@link SendConversationMessageRequest}. Kept so existing
 * callers compile; `message` is sent to the API as `body`.
 */
export type CreateConversationMessageRequest = (
  | {
      body: string;
      /** @deprecated The API field is `body`. */
      message?: string;
    }
  | {
      body?: string;
      /** @deprecated The API field is `body`. */
      message: string;
    }
) & {
  communicationType?: ConversationCommunicationType;
  /** @deprecated Not documented by the API; not sent. */
  templateId?: number;
  [key: string]: unknown;
};

export interface MessageTemplate {
  id?: number;
  accountId?: number;
  /** Documented as int, delivered as a string in the example. */
  listingMapId?: number | string | null;
  channelId?: number | string | null;
  messageTemplateGroupId?: number | string | null;
  name?: string;
  description?: string | null;
  /** Template text; placeholders look like `{{guest_name}}`. */
  message?: string | null;
  color?: number | string | null;
  /** @deprecated Not part of the API object. */
  subject?: string;
  /** @deprecated Not part of the API object; the text is in `message`. */
  body?: string;
  [key: string]: unknown;
}

export interface MessageTemplatesListParams {
  messageTemplateGroupId?: number | string;
  channelId?: number | string;
  listingMapId?: number | string;
  /** Placeholders in `message` are filled when this is given. */
  reservationId?: number | string;
}
