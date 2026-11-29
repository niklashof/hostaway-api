import type { ISODateString, ISODateTimeString } from './common.js';

export type GuestChargeType = 'charge' | 'preAuth' | 'refund';

export type GuestChargeStatus =
  | 'paid'
  | 'failed'
  | 'awaiting'
  | 'waitingForConfirmation'
  | 'pause'
  | 'cancelled'
  | 'awaitingHold'
  | 'holdSuccess'
  | 'holdFail'
  | 'holdCancelled'
  | 'captureSuccess'
  | 'captureFail'
  | 'holdReleased'
  | 'holdReleasedFail'
  | 'succeeded'
  | 'pending';

export type GuestChargePaymentMethod =
  | 'bank_check'
  | 'bank_transfer'
  | 'cash'
  | 'credit_card'
  | 'paypal'
  | 'vcc'
  | 'venmo'
  | 'credit_card_online'
  | 'payment_link'
  | 'ota'
  | 'other';

/** Payment methods accepted when creating or updating an offline charge. */
export type OfflineChargePaymentMethod =
  | 'credit_card'
  | 'vcc'
  | 'cash'
  | 'paypal'
  | 'venmo'
  | 'bank_transfer'
  | 'bank_check'
  | 'ota'
  | 'other';

export type GuestChargePaymentProvider =
  | 'stripe'
  | 'braintree'
  | 'authorizeNet'
  | 'offline';

export type GuestChargeTriggerEvent = 'reservation' | 'arrival' | 'departure';

export type GuestChargeCardBrand =
  | 'american_express'
  | 'carte_blanche'
  | 'cartes_bancaires'
  | 'diners_club'
  | 'discover'
  | 'eftpos'
  | 'elo'
  | 'girocard'
  | 'jcb'
  | 'laser'
  | 'maestro'
  | 'mastercard'
  | 'solo'
  | 'switch'
  | 'unionpay'
  | 'visa'
  | 'unknown';

export type GuestChargeReservationStatus =
  | 'inquiry'
  | 'inquiryPreapproved'
  | 'inquiryDenied'
  | 'inquiryTimedout'
  | 'inquiryNotPossible'
  | 'new'
  | 'modified'
  | 'confirmed'
  | 'cancelled'
  | 'pending'
  | 'unconfirmed'
  | 'awaitingPayment'
  | 'awaitingGuestVerification'
  | 'declined'
  | 'expired'
  | 'unknown'
  | 'ownerStay'
  | 'intend';

export type GuestChargeRefundReason =
  | 'requested_by_customer'
  | 'duplicate'
  | 'fraudulent';

export interface GuestChargeTransaction {
  id?: number;
  reservationId?: number;
  paymentProviderInvoiceId?: string | null;
  amount?: number;
  currency?: string;
  /** `paid` or `failed`. */
  status?: string;
  paymentProvider?: GuestChargePaymentProvider | string | null;
  paymentProviderMessage?: string | null;
  balanceTransactionId?: string | null;
  [key: string]: unknown;
}

/** Present on charges of type `refund`. */
export interface GuestChargeRefundInfo {
  id?: number;
  /** The refund charge itself. */
  chargeId?: number;
  /** The charge that was refunded. */
  refundedChargeId?: number;
  reason?: GuestChargeRefundReason | string;
  isIncludeInPriceBreakdown?: number | boolean;
  [key: string]: unknown;
}

export interface GuestCharge {
  id?: number;
  /**
   * The listing the charge was raised against, copied from the reservation
   * when the charge was created. Not updated when the reservation is moved.
   */
  listingMapId?: number;
  reservationId?: number;
  autopaymentId?: number | null;
  type?: GuestChargeType | string;
  title?: string | null;
  description?: string | null;
  currency?: string;
  paymentMethod?: GuestChargePaymentMethod | string | null;
  /** Negative on charges of type `refund`. */
  amount?: number;
  /** Only for `preAuth`. */
  capturedAmount?: number | null;
  status?: GuestChargeStatus | string;
  paymentProvider?: GuestChargePaymentProvider | string | null;
  paymentProviderMessage?: string | null;
  paymentProviderInvoiceId?: string | null;
  paymentProviderChargeId?: string | null;
  scheduledDate?: ISODateTimeString | null;
  chargeDate?: ISODateTimeString | null;
  /** Only for `preAuth`. */
  holdReleaseDate?: ISODateTimeString | null;
  isManual?: number | boolean;
  autoChargeId?: number | null;
  triggerEvent?: GuestChargeTriggerEvent | string | null;
  /** Hours. */
  triggerTimeDelta?: number | null;
  flatFee?: number | null;
  percentageFee?: number | null;
  refundInfo?: GuestChargeRefundInfo | null;
  transactions?: GuestChargeTransaction[];
  [key: string]: unknown;
}

/**
 * All filters combine as AND. `count` in the response is the total number of
 * matching charges, ignoring `limit` and `offset`.
 *
 * Each pair of date bounds can be at most 60 days apart; a wider range fails
 * with HTTP 400 naming the parameter.
 *
 * All list parameters are sent in the bracket form (`statuses[]=paid`).
 */
export interface ListGuestChargesParams {
  reservationId?: number;
  /**
   * At most 200 ids (counted before de-duplication), each a plain positive
   * integer; otherwise HTTP 400. Combined as AND with `reservationId`.
   */
  reservationIds?: number[];
  listingMapId?: number;
  /**
   * At most 200 ids (counted before de-duplication), each a plain positive
   * integer; otherwise HTTP 400. Combined as AND with `listingMapId`. Matches
   * the listing the charge was raised against, which does not follow a
   * reservation moved to another listing; use `reservationIds` for a whole stay.
   */
  listingMapIds?: number[];
  statuses?: Array<GuestChargeStatus | string>;
  types?: Array<GuestChargeType | string>;
  reservationStatuses?: Array<GuestChargeReservationStatus | string>;
  channelIds?: number[];
  /** Matches the charge's own `paymentMethod`, not the reservation's. */
  paymentMethods?: Array<GuestChargePaymentMethod | string>;
  paymentProvider?: GuestChargePaymentProvider | string;
  /**
   * Payment method type of the card the charge was taken on, as reported by
   * the payment provider (`card` is the default). Only matches while that card
   * is still the reservation default.
   */
  cardProviders?: string[];
  /** Only matches while the card is still the reservation default. */
  cardBrand?: Array<GuestChargeCardBrand | string>;
  /** Scheduled charge date, inclusive, time of day ignored. */
  startDate?: ISODateString;
  /** Scheduled charge date, inclusive, time of day ignored. */
  endDate?: ISODateString;
  /** Scheduled charge date, inclusive, keeping time of day. */
  chargeDateStart?: ISODateTimeString;
  /** Scheduled charge date, inclusive, keeping time of day. */
  chargeDateEnd?: ISODateTimeString;
  /** Inclusive. Also restricts the result to refunds. */
  refundDateStart?: ISODateString;
  /** Inclusive. Also restricts the result to refunds. */
  refundDateEnd?: ISODateString;
  arrivalDateFrom?: ISODateString;
  arrivalDateTo?: ISODateString;
  departureDateFrom?: ISODateString;
  departureDateTo?: ISODateString;
  /** Defaults to 100, capped at 500. */
  limit?: number;
  /**
   * Without it, upcoming charges come first in ascending order of scheduled
   * date, then past charges descending. Use `chargeDate` with `sortOrder: 'desc'`
   * to page through history.
   */
  sortBy?: string;
  sortOrder?: 'asc' | 'desc' | string;
  offset?: number;
}

export interface CreateOfflineChargeRequest {
  title: string;
  description?: string | null;
  amount: number;
  paymentMethod: OfflineChargePaymentMethod;
  status: 'awaiting' | 'paid';
  scheduledDate: ISODateTimeString;
}

/**
 * Only charges in status `awaiting` can be updated, and never charges with
 * payment method `credit_card_online`. The API requires the whole object.
 */
export interface UpdateOfflineChargeRequest {
  title: string;
  description?: string | null;
  amount: number;
  paymentMethod: OfflineChargePaymentMethod;
  status: 'paid' | 'cancelled';
  scheduledDate: ISODateTimeString;
}

export interface RefundOfflineChargeRequest {
  title: string;
  description?: string | null;
  /**
   * Positive number, at most the part of the charge that is still refundable.
   * The refund is stored as a separate charge with the negative value.
   */
  amount: number;
  /** Any other value is stored as `requested_by_customer`. */
  reason?: GuestChargeRefundReason;
  /** Defaults to 0. 1 reflects the refund in the reservation price breakdown. */
  isIncludeInPriceBreakdown?: 0 | 1;
}

export interface GuestAutoCharge {
  id?: number;
  accountId?: number;
  /** Hostaway auto payment ID. */
  guestAutoInvoiceId?: number;
  type?: 'charge' | 'preAuth' | string;
  title?: string | null;
  description?: string | null;
  triggerEvent?: GuestChargeTriggerEvent | string | null;
  /** Hours. */
  triggerTimeDelta?: number | string | null;
  paymentMethod?: GuestChargePaymentMethod | string | null;
  paymentProvider?: GuestChargePaymentProvider | string | null;
  flatFee?: number | null;
  percentageFee?: number | null;
  /** Whether the auto charge takes the rest of the reservation amount. */
  isRestOfPay?: number | boolean;
  insertedOn?: ISODateTimeString;
  updatedOn?: ISODateTimeString;
  [key: string]: unknown;
}
