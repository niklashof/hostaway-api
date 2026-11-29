import type { ISODateString, ISODateTimeString } from './common.js';

export type ReviewType = 'guest-to-host' | 'host-to-guest';

export type ReviewStatus =
  | 'awaiting'
  | 'pending'
  | 'scheduled'
  | 'submitted'
  | 'published'
  | 'expired';

export type ReviewSortBy =
  | 'id'
  | 'listingMapId'
  | 'reservationId'
  | 'autoReviewId'
  | 'autoReviewTemplateId'
  | 'scheduledDateTime'
  | 'timeDelta'
  | 'channelId'
  | 'type'
  | 'status'
  | 'rating'
  | 'submittedAt'
  | 'guestName'
  | 'arrivalDate'
  | 'departureDate'
  | 'channelReservationId'
  | 'listingInternalName'
  | 'listingExternalName';

export interface Review {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  reservationId?: number | null;
  autoReviewId?: number | null;
  timeDelta?: number | null;
  scheduledDateTime?: ISODateTimeString | null;
  channelId?: number;
  type?: ReviewType | string;
  status?: ReviewStatus | string;
  rating?: number | null;
  externalReviewId?: number | string | null;
  externalReservationId?: number | string | null;
  publicReview?: string | null;
  privateFeedback?: string | null;
  /** The host response. Set once through `ReviewsResource.respond`. */
  revieweeResponse?: string | null;
  isRevieweeRecommended?: number | boolean | null;
  isCancelled?: number | boolean;
  autoReviewTemplateId?: number | null;
  reviewCategory?: Array<Record<string, unknown>>;
  departureDate?: ISODateTimeString | null;
  arrivalDate?: ISODateTimeString | null;
  listingName?: string | null;
  guestName?: string | null;
  [key: string]: unknown;
}

export interface ListReviewsParams {
  /**
   * Sent as `listingMapIds[]=…`. The API recognises no other form; a plain
   * `listingMapIds`, `listingMapId` or `listingId` returns reviews of all listings.
   */
  listingMapIds?: number[];
  /** Defaults to 100, capped at 500. */
  limit?: number;
  offset?: number;
  /** Unrecognised values are ignored by the API. */
  sortBy?: ReviewSortBy | string;
  /** Defaults to `desc`. */
  sortOrder?: 'asc' | 'desc' | string;
  reservationId?: number;
  /** Reservation IDs as assigned by the channel. */
  channelReservationIds?: Array<number | string>;
  /** Channels that are not enabled on the account are ignored. */
  channelIds?: number[];
  type?: ReviewType | string;
  statuses?: Array<ReviewStatus | string>;
  /** Partial, case-insensitive match against guest name, first name or last name. */
  guestName?: string;
  /** Exact match. */
  listingInternalNames?: string[];
  /** Exact match. */
  listingExternalNames?: string[];
  /** Listing tag IDs; matches reviews of listings carrying any of them. */
  tags?: number[];
  /** 0-10. */
  ratingMin?: number;
  /** 0-10. */
  ratingMax?: number;
  submittedAtStart?: ISODateTimeString | ISODateString;
  /** Rolls to the end of the day when no time is given. */
  submittedAtEnd?: ISODateTimeString | ISODateString;
  departureDateStart?: ISODateString;
  departureDateEnd?: ISODateString;
  /** Keeps reviews whose reservation departs on or after this date. */
  stayDateStart?: ISODateString;
  /** Keeps reviews whose reservation arrives on or before this date. */
  stayDateEnd?: ISODateString;
  /** `true`: only reviews with a non-empty `revieweeResponse`; `false`: only those without. */
  hasHostReply?: boolean;
  /** When true, template variables in `publicReview` and `privateFeedback` are replaced with their values. */
  preview?: boolean;
}

export interface GetReviewParams {
  /** When true, template variables in `publicReview` and `privateFeedback` are replaced with their values. */
  preview?: boolean;
}

export interface RespondToReviewRequest {
  /** Required and non-empty. HTML tags are removed by the API. */
  revieweeResponse: string;
}
