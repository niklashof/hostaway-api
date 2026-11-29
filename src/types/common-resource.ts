export interface Amenity {
  id?: number;
  name?: string;
  [key: string]: unknown;
}

export interface BedType {
  id?: number;
  name?: string;
  [key: string]: unknown;
}

export interface PropertyType {
  id?: number;
  name?: string;
  [key: string]: unknown;
}

export type CancellationPolicyRefundType = 'percentage' | 'flat' | string;

export type CancellationPolicyRefundField = 'totalPrice' | string;

export type CancellationPolicyEvent = 'reservation' | 'arrival' | string;

/** The API returns the numeric fields of an item as strings. */
export interface CancellationPolicyItem {
  id?: number | string;
  cancellationPolicyId?: number | string;
  refundAmount?: number | string;
  refundType?: CancellationPolicyRefundType;
  refundField?: CancellationPolicyRefundField;
  /** Seconds relative to `event`, negative (before) or positive (after). */
  timeDelta?: number | string;
  event?: CancellationPolicyEvent;
  [key: string]: unknown;
}

/**
 * Policies of this endpoint apply to direct channel bookings. For OTAs see the
 * listing's `cancellationPolicy` property.
 */
export interface CancellationPolicy {
  id?: number;
  accountId?: number;
  name?: string;
  cancellationPolicyItem?: CancellationPolicyItem[];
  [key: string]: unknown;
}

export type CancellationPolicyChannel =
  | 'airbnb'
  | 'booking'
  | 'marriott'
  | 'vrbo'
  | string;

export interface AirbnbCancellationPoliciesParams {
  /** Restricts the result to the policies applicable to this listing. */
  listingMapId?: number | string;
}

export interface CancellationPolicyItemInput {
  refundAmount: number | string;
  refundType: CancellationPolicyRefundType;
  refundField: CancellationPolicyRefundField;
  /** Seconds relative to `event`, negative (before) or positive (after). */
  timeDelta: number | string;
  event: CancellationPolicyEvent;
  [key: string]: unknown;
}

export interface CancellationPolicyCreateRequest {
  name: string;
  cancellationPolicyItem: CancellationPolicyItemInput[];
  [key: string]: unknown;
}

export interface CancellationPolicyUpdateRequest {
  name?: string;
  cancellationPolicyItem?: CancellationPolicyItemInput[];
  [key: string]: unknown;
}

/** ISO 3166-1 alpha-2 country code → English country name. */
export type CountriesMap = Record<string, string>;

/** ISO 4217 currency code → English currency name (e.g. `"USD - United States Dollar"`). */
export type CurrenciesMap = Record<string, string>;

/** ISO 639-1 language code → English language name. */
export type LanguagesMap = Record<string, string>;

export interface TimezoneInfo {
  /** Extended description, e.g. `"(UTC -11:00) Pacific/Midway"`. */
  value?: string;
  /** UTC difference, e.g. `"-11:00"`. */
  diff?: string;
  [key: string]: unknown;
}

/** Timezone name → description and UTC difference. */
export type TimezonesMap = Record<string, TimezoneInfo>;
