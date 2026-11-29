import type {
  IncludeResourcesParams,
  ISODateString,
  ISODateTimeString,
  ListParams,
} from './common.js';

type Flag = number | boolean;

export type ReservationStatus =
  | 'new'
  | 'modified'
  | 'cancelled'
  | 'ownerStay'
  | 'pending'
  | 'awaitingPayment'
  | 'declined'
  | 'expired'
  | 'unconfirmed'
  | 'awaitingGuestVerification'
  | 'inquiry'
  | 'inquiryPreapproved'
  | 'inquiryDenied'
  | 'inquiryTimedout'
  | 'inquiryNotPossible'
  | 'unknown'
  | string;

export type ReservationCancelledBy = 'guest' | 'host';

export type ReservationAgreementStatus =
  | 'not_required'
  | 'signed'
  | 'not_signed'
  | string;

export type ReservationInsuranceStatus =
  | 'insured'
  | 'pending'
  | 'rejected'
  | 'not_eligible'
  | string;

export type ReservationClaimStatus =
  | 'claim_started'
  | 'claim_approved'
  | 'claim_rejected'
  | 'claim_draft'
  | 'claim_paid'
  | 'claim_withdrawn'
  | string;

/** Channel ids of the "Reservation Channels" table. */
export const RESERVATION_CHANNEL_IDS = {
  direct: 2000,
  homeaway: 2002,
  bookingcom: 2005,
  expedia: 2007,
  homeawayical: 2009,
  vrboical: 2010,
  bookingengine: 2013,
  customIcal: 2015,
  tripadvisorical: 2016,
  /** Deprecated channel; rejected by Create a reservation since 2026-08-24. */
  wordpress: 2017,
  airbnbOfficial: 2018,
  marriott: 2019,
  partner: 2020,
  gds: 2021,
  google: 2022,
} as const;

/**
 * The only channel ids Create a reservation accepts: 2000 (direct),
 * 2002 (homeaway) and 2020 (partner). Any other value, including the
 * deprecated 2017 (wordpress), is rejected by the API.
 */
export const RESERVATION_CREATE_CHANNEL_IDS = [2000, 2002, 2020] as const;

export type ReservationCreateChannelId =
  (typeof RESERVATION_CREATE_CHANNEL_IDS)[number];

export type ReservationsSortOrder =
  | 'arrivalDate'
  | 'arrivalDateDesc'
  | 'lastConversationMessageSent'
  | 'lastConversationMessageSentDesc'
  | 'lastConversationMessageReceived'
  | 'lastConversationMessageReceivedDesc'
  | 'latestActivity'
  | 'latestActivityDesc'
  /** Ascending by last modification (oldest first). Without sortOrder the list is newest first. */
  | 'updatedOn';

/**
 * `arrival_or_departure` is accepted by the API too, but its comparison
 * differs between accounts; the reference advises against it.
 */
export type ReservationsDateType =
  | 'arrival'
  | 'departure'
  | 'creation'
  /** Also restricts the result to cancelled reservations. */
  | 'cancellation';

export interface ReservationsListParams
  extends Pick<ListParams, 'limit' | 'offset' | 'sortOrder'>,
    IncludeResourcesParams {
  /** Default 100. */
  limit?: number;
  /**
   * @deprecated Use `afterId`. Offset pagination performs poorly on large
   * datasets and is ignored when `afterId` is sent.
   */
  offset?: number;
  /**
   * Cursor: the `id` of the last reservation of the preceding page. Repeat
   * until the result is empty. Default order is updatedOn DESC, id DESC.
   */
  afterId?: number | string;
  sortOrder?: ReservationsSortOrder | 'asc' | 'desc' | string;
  channelId?: number | string;
  listingId?: number | string;
  assigneeUserId?: number | string;
  /** Searches by guest name. */
  match?: string;
  arrivalStartDate?: ISODateString;
  arrivalEndDate?: ISODateString;
  departureStartDate?: ISODateString;
  departureEndDate?: ISODateString;
  /**
   * Selects the date `startDate` / `endDate` apply to. Served only by the new
   * reservations list query (enabled per account); ignored elsewhere, and an
   * unknown value applies no filter without an error.
   */
  dateType?: ReservationsDateType | string;
  /** Inclusive lower bound for `dateType`; may be sent alone. Ignored without `dateType`. */
  startDate?: ISODateString;
  /** Inclusive upper bound for `dateType`; may be sent alone. Ignored without `dateType`. */
  endDate?: ISODateString;
  hasUnreadConversationMessages?: Flag;
  isStarred?: Flag;
  isArchived?: Flag;
  isPinned?: Flag;
  customerUserId?: string;
  /**
   * Adds `cancellationPolicyDetails` and the channel-specific cancellation
   * policy codes to each reservation. Sent as 1/0.
   */
  includeCancellationPolicy?: Flag;
  latestActivityStart?: ISODateString;
  latestActivityEnd?: ISODateString;
  reservationAgreement?: ReservationAgreementStatus;
  guestEmail?: string;
}

export interface ReservationFee {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  reservationId?: number;
  /** Fee name; each channel uses its own set of names. */
  name?: string;
  amount?: number | null;
  currency?: string | null;
  /** 0-100, from the reservation total amount. */
  percentage?: number | null;
  isIncluded?: Flag | null;
  isPerNight?: Flag | null;
  isPerPerson?: Flag | null;
  isImported?: Flag | null;
  insertedOn?: ISODateTimeString;
  updatedOn?: ISODateTimeString;
  /** @deprecated Not a documented field of the reservation fee object. */
  type?: string;
  [key: string]: unknown;
}

/** Only present for multi unit reservations. */
export interface ReservationUnit {
  id?: number;
  reservationId?: number;
  listingUnitId?: number;
  externalReservationId?: string | null;
  externalReservationUnitId?: string | null;
  guestName?: string;
  guestFirstName?: string | null;
  guestLastName?: string | null;
  numberOfGuests?: number;
  adults?: number;
  children?: number;
  infants?: number;
  pets?: number | null;
  totalPrice?: number;
  /** @deprecated Not a documented field of the reservation unit object. */
  listingMapId?: number;
  /** @deprecated Not documented; use `numberOfGuests`. */
  guests?: number;
  [key: string]: unknown;
}

export interface ReservationCustomFieldValue {
  customFieldId?: number;
  value?: string | null;
  [key: string]: unknown;
}

export type ReservationFinanceComponentType =
  | 'price'
  | 'tax'
  | 'fee'
  | 'discount'
  | string;

/**
 * Entry of `financeField`. To create a reservation with price details, pass
 * the `components` of the calculate reservation price response.
 */
export interface ReservationFinanceComponent {
  id?: number | null;
  listingFeeSettingId?: number | null;
  type?: ReservationFinanceComponentType;
  name?: string;
  title?: string;
  alias?: string | null;
  /** Only for quantity selectable components. */
  quantity?: number | null;
  units?: number | null;
  value?: number;
  total?: number;
  isIncludedInTotalPrice?: Flag;
  isOverriddenByUser?: Flag;
  isMandatory?: Flag | null;
  isQuantitySelectable?: Flag;
  isDeleted?: Flag;
  [key: string]: unknown;
}

export interface ReservationCancellationPolicyItem {
  refundAmount?: number;
  refundType?: string;
  refundField?: string;
  /** Seconds relative to `event`; negative means before it. */
  timeDelta?: number;
  event?: string;
  [key: string]: unknown;
}

/** Immutable cancellation policy snapshot captured at booking time. */
export interface ReservationCancellationPolicyDetails {
  name?: string;
  channelId?: number;
  channelSpecificCode?: string | null;
  longTerm?: boolean;
  cancellationPolicyItem?: ReservationCancellationPolicyItem[];
  [key: string]: unknown;
}

export interface BookingcomGeniusFreebie {
  code?: string;
  text?: string;
  [key: string]: unknown;
}

export interface BookingcomSpecialRequests {
  remarks?: string;
  geniusFreebies?: BookingcomGeniusFreebie[];
  [key: string]: unknown;
}

export type TruviProtectionStatus =
  | 'pending'
  | 'accepted'
  | 'flagged'
  | 'rejected'
  | 'cancelled';

export type ProtectionPricingBasis = 'per_booking' | 'per_night';

export type TruviProtectionErrorCode =
  | 'unavailable'
  | 'rate_limited'
  | 'invalid_phone'
  | 'rejected_request'
  | 'already_verified'
  | 'not_found'
  | 'not_configured'
  | 'unexpected_response'
  | string;

export type TruviProtectionNotSentReason =
  | 'not_confirmed'
  | 'owner_stay'
  | 'channel_not_selected'
  | 'listing_not_covered'
  | 'booked_before_activation'
  | 'check_out_not_after_check_in'
  | 'guest_contact_missing'
  | 'account_not_active'
  | 'no_pricing_basis'
  | 'currency_not_supported'
  | 'check_in_passed'
  | string;

/** Entry of `protectionProviders` whose `provider` is `truvi`. */
export interface TruviProtection {
  provider: 'truvi';
  /**
   * `accepted` and `flagged` mean the stay is covered. null: not sent for
   * screening yet, see `notSentReason`.
   */
  status?: TruviProtectionStatus | null;
  /** Stored when the reservation was sent; unaffected by later account changes. */
  pricingBasis?: ProtectionPricingBasis | null;
  /** Only when `status` is `flagged`. */
  flaggedReason?: string | null;
  /** Why the latest send failed. */
  errorCode?: TruviProtectionErrorCode | null;
  /**
   * Only when `status` is null. null together with a null status: the
   * reservation qualifies and is waiting to be sent.
   */
  notSentReason?: TruviProtectionNotSentReason | null;
  /** UTC, `Y-m-d H:i:s`. */
  screeningDate?: ISODateTimeString | null;
  /** 30 days after `coverageEnd`; null unless the stay is covered. */
  reportDamageBy?: ISODateString | null;
  /** Check-in as sent to Truvi; can differ from the reservation's dates. */
  coverageStart?: ISODateString | null;
  /** Check-out as sent to Truvi; can differ from the reservation's dates. */
  coverageEnd?: ISODateString | null;
  [key: string]: unknown;
}

export type SafelyProtectionStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'flagged'
  | 'cancelled'
  | 'not_eligible';

export interface SafelyProtectionPolicy {
  /** Internal id of the account policy. */
  policyId?: number | string;
  isActive?: Flag;
  policyStartDate?: ISODateString | null;
  policyEndDate?: ISODateString | null;
  [key: string]: unknown;
}

/** Entry of `protectionProviders` whose `provider` is `safely`. */
export interface SafelyProtection {
  provider: 'safely';
  /**
   * Safely's status as stored. Unlike the flat `insuranceStatus`, `accepted`
   * is not mapped to `insured`. `not_eligible` for inactive reservations,
   * with every other field null.
   */
  status?: SafelyProtectionStatus | null;
  claimStatus?: ReservationClaimStatus | null;
  /** External id of the Safely policy (the value of `insurancePolicyId`). */
  policyId?: string | null;
  /** UTC, `Y-m-d H:i:s`. Set while `status` is still `pending`. */
  screeningDate?: ISODateTimeString | null;
  /** null unless the stay is covered (`accepted` or `flagged`). */
  reportDamageBy?: ISODateString | null;
  coverageStart?: ISODateString | null;
  coverageEnd?: ISODateString | null;
  policy?: SafelyProtectionPolicy | null;
  requestedAmount?: string | null;
  paidAmount?: string | null;
  [key: string]: unknown;
}

/** Discriminate on `provider`. */
export type ReservationProtectionProvider = TruviProtection | SafelyProtection;

export interface Reservation {
  id?: number;
  listingMapId?: number;
  channelId?: number;
  /** Set through the `provider` query parameter on create. At most 50 characters. */
  source?: string | null;
  channelName?: string;
  /**
   * Reservation id of the channel (a string such as
   * `10450-40160-thread313906227-9586017324`). The Hostaway id is `id` /
   * `hostawayReservationId`.
   */
  reservationId?: string | number;
  hostawayReservationId?: number;
  /** Same value as `reservationId`. */
  channelReservationId?: string;
  externalPropertyId?: string | null;
  externalRatePlanId?: string | null;
  externalUnitId?: string | null;
  assigneeUserId?: number | null;
  manualIcalId?: string | null;
  manualIcalName?: string | null;
  isProcessed?: Flag | null;
  isInitial?: Flag | null;
  isManuallyChecked?: Flag | null;
  isInstantBooked?: Flag | null;
  hasPullError?: Flag | null;
  reservationDate?: ISODateTimeString | null;
  pendingExpireDate?: ISODateTimeString | null;
  guestName?: string;
  guestFirstName?: string | null;
  guestLastName?: string | null;
  guestExternalAccountId?: string | null;
  guestZipCode?: string | null;
  guestAddress?: string | null;
  guestCity?: string | null;
  guestCountry?: string | null;
  guestEmail?: string | null;
  guestPicture?: string | null;
  guestRecommendations?: number | null;
  guestTrips?: number | null;
  guestWork?: string | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestIdentityVerified?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByEmail?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByWorkEmail?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByFacebook?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByGovernmentId?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByPhone?: Flag | null;
  /** @deprecated Still returned by the API, to be ignored. */
  isGuestVerifiedByReviews?: Flag | null;
  numberOfGuests?: number | null;
  adults?: number | null;
  children?: number | null;
  infants?: number | null;
  pets?: number | null;
  arrivalDate?: ISODateString;
  departureDate?: ISODateString;
  /** 1: the channel sent no dates; arrival and departure are set to yesterday. */
  isDatesUnspecified?: number | null;
  previousArrivalDate?: ISODateString | null;
  previousDepartureDate?: ISODateString | null;
  checkInTime?: number | null;
  checkOutTime?: number | null;
  nights?: number | null;
  phone?: string | null;
  totalPrice?: number;
  taxAmount?: number | null;
  channelCommissionAmount?: number | null;
  hostawayCommissionAmount?: number | null;
  cleaningFee?: number | null;
  securityDepositFee?: number | null;
  isPaid?: Flag | null;
  paymentMethod?: string | null;
  stripeGuestId?: string | null;
  currency?: string;
  status?: ReservationStatus;
  cancellationDate?: ISODateString | null;
  cancelledBy?: ReservationCancelledBy | string | null;
  hostNote?: string | null;
  guestNote?: string | null;
  guestLocale?: string | null;
  doorCode?: string | null;
  doorCodeVendor?: string | null;
  doorCodeInstruction?: string | null;
  comment?: string | null;
  /** Airbnb confirmation code. */
  confirmationCode?: string | null;
  airbnbExpectedPayoutAmount?: number | null;
  airbnbListingBasePrice?: number | null;
  airbnbListingCancellationHostFee?: number | null;
  airbnbListingCancellationPayout?: number | null;
  airbnbListingCleaningFee?: number | null;
  airbnbListingHostFee?: number | null;
  airbnbListingSecurityPrice?: number | null;
  airbnbOccupancyTaxAmountPaidToHost?: number | null;
  airbnbTotalPaidAmount?: number | null;
  airbnbTransientOccupancyTaxPaidAmount?: number | null;
  /** Always returned, regardless of `includeCancellationPolicy`. null for non-Airbnb reservations. */
  airbnbCancellationPolicy?: string | null;
  isStarred?: Flag | null;
  isArchived?: Flag | null;
  isPinned?: Flag | null;
  guestAuthHash?: string | null;
  guestPortalUrl?: string | null;
  /** @deprecated Still returned by the API, to be ignored. */
  originalChannel?: string | null;
  latestActivityOn?: ISODateString | ISODateTimeString | null;
  customerUserId?: string | null;
  reservationAgreement?: ReservationAgreementStatus | null;
  /** Total price minus the amount already paid. Only returned with `includePayments=1`. */
  remainingBalance?: number | null;
  /** Link to the PDF of the signed rental agreement. */
  rentalAgreementFileUrl?: string | null;
  /** Empty on the list endpoint without `includeResources=1`. */
  customFieldValues?: ReservationCustomFieldValue[];
  /** Empty without `includeResources=1`. */
  reservationFees?: ReservationFee[];
  /** Empty without `includeResources=1` or for non multi unit reservations. */
  reservationUnit?: ReservationUnit[];
  financeField?: ReservationFinanceComponent[];
  guestPaymentCardIsVirtual?: number | null;
  insuranceStatus?: ReservationInsuranceStatus | null;
  claimStatus?: ReservationClaimStatus | null;
  /** External policy id. */
  insurancePolicyId?: string | number | null;
  insuranceCoverageStart?: ISODateString | null;
  insuranceCoverageEnd?: ISODateString | null;
  /**
   * Read-only; ignored on create and update. One object per provider covering
   * the reservation, an empty array for an account without insurance. Replaced
   * `damageProtection` on 2026-11-03.
   */
  protectionProviders?: ReservationProtectionProvider[];
  /**
   * @deprecated Removed from the API on 2026-11-03 and never returned to any
   * account. Use the `truvi` entry of `protectionProviders`.
   */
  damageProtection?: Omit<
    TruviProtection,
    'screeningDate' | 'reportDamageBy' | 'coverageStart' | 'coverageEnd'
  > | null;
  /**
   * Foreign key to a policy that can be edited after the booking; the
   * authoritative terms are in `cancellationPolicyDetails`.
   */
  cancellationPolicyId?: number | null;
  cancellationPolicy?: string | null;
  /** List endpoint: only with `includeCancellationPolicy=1`. */
  bookingCancellationPolicy?: string | null;
  /** List endpoint: only with `includeCancellationPolicy=1`. */
  vrboCancellationPolicy?: string | null;
  /** List endpoint: only with `includeCancellationPolicy=1`. */
  marriottCancellationPolicy?: string | null;
  /** List endpoint: only with `includeCancellationPolicy=1`. null without a snapshot. */
  cancellationPolicyDetails?: ReservationCancellationPolicyDetails | null;
  /** List endpoint: only with `includeResources=1`. */
  hostProxyEmail?: string | null;
  /** Retrieve a reservation returns the `bookingcom*` fields only with `includeResources=1`. */
  bookingcomSpecialRequests?: BookingcomSpecialRequests | null;
  /** 1 = smoking, 0 = non-smoking. */
  bookingcomSmokingPreference?: number | null;
  bookingcomIsGeniusMember?: number | null;
  bookingcomBookerName?: string | null;
  bookingcomBookerCompany?: string | null;
  /** `Y-m-d H:i:s` in the account timezone. */
  bookingcomNoShowReportedAt?: ISODateTimeString | null;
  bookingcomNoShowFeeWaived?: boolean | null;

  /** @deprecated Not a reservation field; the listing is `listingMapId`. */
  listingId?: number;
  /** @deprecated Not a reservation field; use `numberOfGuests`. */
  guestsCount?: number;
  /** @deprecated Not a reservation field; use `reservationFees`. */
  fees?: ReservationFee[];
  /** @deprecated Not a reservation field; use `reservationUnit`. */
  units?: ReservationUnit[];
  /** @deprecated Not a reservation field; see `reservationDate`. */
  createdAt?: ISODateTimeString;
  /** @deprecated Not a reservation field; see `latestActivityOn`. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

export interface CreateReservationRequest {
  listingMapId: number;
  arrivalDate: ISODateString;
  departureDate: ISODateString;
  /**
   * Required by the API on create. Only 2000 (direct), 2002 (homeaway) and
   * 2020 (partner) are accepted; 2017 (wordpress) is rejected since 2026-08-24.
   */
  channelId?: ReservationCreateChannelId | number;
  isManuallyChecked?: Flag | null;
  isInitial?: Flag | null;
  guestName?: string | null;
  guestFirstName?: string | null;
  guestLastName?: string | null;
  guestZipCode?: string | null;
  guestAddress?: string | null;
  guestCity?: string | null;
  guestCountry?: string | null;
  guestEmail?: string | null;
  guestPicture?: string | null;
  guestRecommendations?: number | null;
  guestTrips?: number | null;
  guestWork?: string | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestIdentityVerified?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByEmail?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByWorkEmail?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByFacebook?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByGovernmentId?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByPhone?: number | null;
  /** @deprecated Ignored by Hostaway. */
  isGuestVerifiedByReviews?: number | null;
  numberOfGuests?: number | null;
  adults?: number | null;
  children?: number | null;
  infants?: number | null;
  pets?: number | null;
  checkInTime?: number | null;
  checkOutTime?: number | null;
  phone?: string | null;
  /**
   * With a coupon, use the total from calculate reservation price;
   * `couponName` itself does not change the price.
   */
  totalPrice?: number | null;
  taxAmount?: number | null;
  channelCommissionAmount?: number | null;
  cleaningFee?: number | null;
  securityDepositFee?: number | null;
  isPaid?: Flag | null;
  currency?: string | null;
  /**
   * `confirmed` is deprecated for create/update. `ownerStay` reservations
   * must not carry financial information.
   */
  status?: ReservationStatus;
  hostNote?: string | null;
  guestNote?: string | null;
  guestLocale?: string | null;
  doorCode?: string | null;
  doorCodeVendor?: string | null;
  doorCodeInstruction?: string | null;
  comment?: string | null;
  airbnbExpectedPayoutAmount?: number | null;
  airbnbListingBasePrice?: number | null;
  airbnbListingCancellationHostFee?: number | null;
  airbnbListingCancellationPayout?: number | null;
  airbnbListingCleaningFee?: number | null;
  airbnbListingHostFee?: number | null;
  airbnbListingSecurityPrice?: number | null;
  airbnbOccupancyTaxAmountPaidToHost?: number | null;
  airbnbTotalPaidAmount?: number | null;
  airbnbTransientOccupancyTaxPaidAmount?: number | null;
  airbnbCancellationPolicy?: string | null;
  customerUserId?: string | null;
  /** The custom fields must exist in the dashboard beforehand. */
  customFieldValues?: ReservationCustomFieldValue[];
  /** Applies the coupon (decrements its usages) without changing the price. */
  couponName?: string;
  /** Price details: the `components` of the calculate reservation price response. */
  financeField?: ReservationFinanceComponent[];
  /** Card data for `validatePaymentMethod`; all five `cc*`/`cvc` fields are needed. */
  ccNumber?: string;
  ccName?: string;
  ccExpirationYear?: string;
  ccExpirationMonth?: string;
  cvc?: string;

  /** @deprecated Not a reservation field; use `numberOfGuests`. */
  guestsCount?: number;
  /** @deprecated Not a documented create field; use `financeField`. */
  fees?: ReservationFee[];
  /** @deprecated Not a documented create field. */
  units?: ReservationUnit[];
  [key: string]: unknown;
}

/** `listingMapId` cannot be changed through Update a reservation. */
export type UpdateReservationRequest = Partial<
  Omit<CreateReservationRequest, 'channelId'>
> & {
  [key: string]: unknown;
};

export interface ReservationRequestOptions {
  signal?: AbortSignal;
}

export interface ReservationGetOptions extends ReservationRequestOptions {
  /**
   * Retrieve a reservation returns the `bookingcom*` fields only with
   * `includeResources=1`. Overrides the client-wide setting.
   */
  includeResources?: boolean | string[];
}

export interface ReservationCreateOptions {
  /** Ignore overbooking protection. */
  forceOverbooking?: boolean;
  /**
   * Validates the card sent in the body (`ccNumber`, `ccName`,
   * `ccExpirationYear`, `ccExpirationMonth`, `cvc`). Needs a guest auto
   * payment with an auto charge on event `reservation`, time delta zero;
   * otherwise the reservation is created without validation. A failed charge
   * deletes the reservation again.
   */
  validatePaymentMethod?: boolean;
  /** Sets `reservation.source`. At most 50 characters; longer values are rejected. */
  provider?: string;
  signal?: AbortSignal;
}

export interface ReservationUpdateOptions {
  forceOverbooking?: boolean;
  signal?: AbortSignal;
}

export interface CancelReservationRequest {
  cancelledBy: ReservationCancelledBy;
  [key: string]: unknown;
}

export interface ReportReservationNoShowRequest {
  /** true waives the no-show fee. Default false. */
  waivedFees?: boolean;
  [key: string]: unknown;
}

export interface ReservationLogsListParams {
  /** Default 100, capped at 500. */
  limit?: number;
  /** Default 0. */
  offset?: number;
}

/**
 * The reference lists three sources. Live responses (checked 2026-11-29)
 * carried `reservation` for every entry, including price and payout fields,
 * so the source does not separate financial from other changes.
 */
export type ReservationLogSource =
  | 'reservation'
  | 'financeStandardField'
  | 'financeCustomFormula'
  | string;

/** One field change of the reservation audit trail. */
export interface ReservationLogEntry {
  /** Unique only within the entry's `source`. */
  id?: number;
  reservationId?: number;
  listingMapId?: number;
  channelId?: number | null;
  source?: ReservationLogSource;
  updatedField?: string;
  updatedFieldLabel?: string | null;
  /** Stringified; empty string if the field was unset before. */
  previousValue?: string;
  newValue?: string;
  /** null for channel-driven, system or CLI updates and for `financeCustomFormula`. */
  updatedByUserId?: number | null;
  /** Email of the user. */
  updatedByUserName?: string | null;
  insertedOn?: ISODateTimeString;
  updatedOn?: ISODateTimeString;
  [key: string]: unknown;
}

/**
 * Key → label, e.g. `{ credit_card: 'Credit card', vcc: 'VCC', ... }`.
 */
export type ReservationPaymentMethods = Record<string, string>;
