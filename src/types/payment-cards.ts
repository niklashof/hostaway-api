type Flag = number | boolean;

export type ReservationPaymentProvider =
  | 'stripe'
  | 'braintree'
  | 'authorizeNet'
  | string;

export interface ReservationPaymentCard {
  id?: number;
  /** Set if the card was added by a Hostaway user. */
  userId?: number | null;
  reservationId?: number;
  ccName?: string | null;
  ccNumberEndingDigits?: string | null;
  ccExpirationYear?: string | null;
  ccExpirationMonth?: string | null;
  ccCvc?: string | null;
  isDefault?: Flag;
  isVirtual?: Flag | null;
  isAddedByGuest?: Flag | null;
  /** Error message of the payment provider, if any. */
  paymentProviderMessage?: string | null;
  paymentProvider?: ReservationPaymentProvider | null;
  [key: string]: unknown;
}

export interface AddReservationPaymentCardRequest {
  ccName: string;
  /** Write-only; responses carry `ccNumberEndingDigits`. */
  ccNumber: string;
  ccExpirationYear: string;
  ccExpirationMonth: string;
  ccCvc: string;
  isDefault?: Flag;
  [key: string]: unknown;
}

export interface AddReservationPaymentMethodIdRequest {
  /** PaymentMethod id created at the payment provider, e.g. Stripe `pm_...`. */
  paymentMethodId: string;
  [key: string]: unknown;
}

export interface ReservationPaymentCardRequestOptions {
  signal?: AbortSignal;
}
