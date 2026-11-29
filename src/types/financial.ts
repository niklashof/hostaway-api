import type { ISODateString, ISODateTimeString } from './common.js';

type NullableAmount = number | null;

/** Flat per-reservation finance values. Amounts are `null` when not set. */
export interface FinanceStandardField {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  channelId?: number;
  reservationId?: number;
  damageDeposit?: NullableAmount;
  guestChannelFee?: NullableAmount;
  hostChannelFee?: NullableAmount;
  baseRate?: NullableAmount;
  vat?: NullableAmount;
  salesTax?: NullableAmount;
  cityTax?: NullableAmount;
  otherTaxes?: NullableAmount;
  cleaningFeeValue?: NullableAmount;
  additionalCleaningFee?: NullableAmount;
  parkingFee?: NullableAmount;
  towelChangeFee?: NullableAmount;
  midstayCleaningFee?: NullableAmount;
  roomRequestFee?: NullableAmount;
  reservationChangeFee?: NullableAmount;
  checkinFee?: NullableAmount;
  lateCheckoutFee?: NullableAmount;
  otherFees?: NullableAmount;
  creditCardFee?: NullableAmount;
  kitchenLinenFee?: NullableAmount;
  linenPackageFee?: NullableAmount;
  transferFee?: NullableAmount;
  wristbandFee?: NullableAmount;
  extraBedsFee?: NullableAmount;
  serviceFee?: NullableAmount;
  bedLinenFee?: NullableAmount;
  bookingFee?: NullableAmount;
  petFee?: NullableAmount;
  skiPassFee?: NullableAmount;
  tourismFee?: NullableAmount;
  childrenExtraFee?: NullableAmount;
  resortFee?: NullableAmount;
  resortFeeAirbnb?: NullableAmount;
  communityFeeAirbnb?: NullableAmount;
  managementFeeAirbnb?: NullableAmount;
  linenFeeAirbnb?: NullableAmount;
  weeklyDiscount?: NullableAmount;
  roomTax?: NullableAmount;
  transientOccupancyTax?: NullableAmount;
  lodgingTax?: NullableAmount;
  hotelTax?: NullableAmount;
  guestNightlyTax?: NullableAmount;
  guestStayTax?: NullableAmount;
  guestPerPersonPerNightTax?: NullableAmount;
  propertyRentTax?: NullableAmount;
  priceForExtraPerson?: NullableAmount;
  monthlyDiscount?: NullableAmount;
  cancellationPayout?: NullableAmount;
  cancellationHostFee?: NullableAmount;
  couponDiscount?: NullableAmount;
  shareholderDiscount?: NullableAmount;
  lastMinuteDiscount?: NullableAmount;
  employeeDiscount?: NullableAmount;
  otherSpecialDiscount?: NullableAmount;
  paymentServiceProcessingFees?: NullableAmount;
  bookingComCancellationGuestFee?: NullableAmount;
  otaPaymentProcessingFee?: NullableAmount;
  insuranceFee?: NullableAmount;
  /** JSON serialized string with the list of manually set fields. */
  manuallySetFields?: string | null;
  /** JSON serialized string with the custom fees configuration. */
  customFeeValuesJson?: string | null;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  [key: string]: unknown;
}

export interface FinanceCalculatedField {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  financeCustomFormulaId?: number | null;
  channelId?: number;
  reservationId?: number;
  formulaName?: string;
  formulaValue?: string;
  formulaFilled?: string;
  formulaResult?: number;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  [key: string]: unknown;
}

export interface FinanceCustomFormula {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  /** Channels the formula applies to; empty means all channels. */
  channelIds?: number[];
  formulaName?: string;
  formulaValue?: string;
  isOverride?: number | boolean;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  [key: string]: unknown;
}

export type FinancialReportDateType =
  | 'arrivalDate'
  | 'departureDate'
  | 'reservationDate'
  | string;

export type FinancialReportFormat = 'csv' | 'json' | string;

export type FinancialReportSortOrder = 'asc' | 'desc' | string;

export type FinancialReportDelimiter = 'comma' | 'tab' | string;

/**
 * Report filters. `format` is required by the consolidated, calculated and
 * listing financials reports; `json` is documented only for the consolidated
 * and listing financials reports.
 */
export interface FinancialReportRequest {
  listingMapIds?: Array<number | string>;
  fromDate?: ISODateString | string;
  toDate?: ISODateString | string;
  dateType?: FinancialReportDateType;
  channelIds?: Array<number | string>;
  statuses?: string[];
  format?: FinancialReportFormat;
  sortBy?: string;
  sortOrder?: FinancialReportSortOrder;
  delimiter?: FinancialReportDelimiter;
  [key: string]: unknown;
}

export type FinancialReportValueType = 'number' | 'string' | 'money' | string;

export interface FinancialReportColumn {
  name?: string;
  title?: string;
  valueType?: FinancialReportValueType;
  [key: string]: unknown;
}

export type FinancialReportCell = string | number | null;

/** Column-oriented report data: each row is ordered like `columns`. */
export interface FinancialReportTable {
  columns?: FinancialReportColumn[];
  rows?: FinancialReportCell[][];
  totals?: FinancialReportCell[];
  currency?: string | null;
  [key: string]: unknown;
}

/** Envelope returned by a report requested with `format: 'json'`. */
export interface FinancialReportJsonResponse {
  status?: string;
  result?: FinancialReportTable;
  [key: string]: unknown;
}

export type FinancialReportResult =
  | string
  | Record<string, unknown>
  | Array<Record<string, unknown>>;

/**
 * Documented values are price, tax, fee and discount; since 2024 the API also
 * reports accomodation, totals, commissions and other.
 */
export type FinanceFieldType =
  | 'price'
  | 'tax'
  | 'fee'
  | 'discount'
  | 'accomodation'
  | 'totals'
  | 'commissions'
  | 'other'
  | string;

/** One line of a reservation's price breakdown. */
export interface FinanceField {
  id?: number | null;
  /** Number of units (multi unit reservations). */
  units?: number | null;
  listingFeeSettingId?: number | null;
  type?: FinanceFieldType;
  /** Read only. */
  name?: string;
  title?: string | null;
  alias?: string | null;
  /** Use `total` for the amount. */
  value?: number | null;
  isIncludedInTotalPrice?: number | boolean | null;
  isOverriddenByUser?: number | boolean | null;
  isMandatory?: number | boolean | null;
  isQuantitySelectable?: number | boolean | null;
  isDeleted?: number | boolean | null;
  quantity?: number | null;
  total?: number | null;
  [key: string]: unknown;
}

/**
 * Set `isOverriddenByUser` to 1 when changing a value: otherwise it can be
 * replaced by the channel or a recalculation. An overridden value is never
 * recalculated by Hostaway again.
 */
export interface FinanceFieldUpdateRequest {
  value?: number;
  isIncludedInTotalPrice?: number | boolean;
  isOverriddenByUser?: number | boolean;
  [key: string]: unknown;
}

/** A component of a calculated price, as returned by the price calculator. */
export interface PriceComponent {
  id?: number | null;
  listingFeeSettingId?: number | null;
  type?: FinanceFieldType;
  name?: string;
  title?: string | null;
  alias?: string | null;
  /** Only for quantity selectable components. */
  quantity?: number | null;
  value?: number | null;
  total?: number | null;
  isIncludedInTotalPrice?: number | boolean | null;
  isOverriddenByUser?: number | boolean | null;
  isQuantitySelectable?: number | boolean | null;
  isMandatory?: number | boolean | null;
  isDeleted?: number | boolean | null;
  [key: string]: unknown;
}

/**
 * Component sent to the price calculator, or as an entry of `financeField`
 * when creating or updating a reservation.
 * - extra fee: `name` and `listingFeeSettingId` (mandatory fees are added automatically)
 * - manual value: `isOverriddenByUser: 1` and `value`
 * - quantity: `isQuantitySelectable: 1` and `quantity`
 * - removal: `isDeleted: 1`
 */
export interface PriceComponentInput {
  id?: number | null;
  listingFeeSettingId?: number | null;
  name?: string;
  value?: number | null;
  quantity?: number | null;
  isOverriddenByUser?: number | boolean | null;
  isQuantitySelectable?: number | boolean | null;
  isDeleted?: number | boolean | null;
  [key: string]: unknown;
}

export interface PriceDetailsRequest {
  startingDate: ISODateString | string;
  endingDate: ISODateString | string;
  numberOfGuests: number;
  /** Must be more than 1.0. */
  markup?: number;
  /** Create the reservation coupon object first to obtain this ID. */
  reservationCouponId?: number;
  /** Calculator version. Version 1 is deprecated; the resource sends 2 when omitted. */
  version?: number;
  components?: PriceComponentInput[];
  [key: string]: unknown;
}

export interface PriceDetails {
  totalPrice?: number;
  originalTotalPrice?: number | null;
  selectedComponentsAmount?: number | null;
  components?: PriceComponent[];
  extraComponents?: PriceComponent[];
  selectedComponents?: PriceComponent[];
  [key: string]: unknown;
}
