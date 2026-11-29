import type {
  IncludeResourcesParams,
  ISODateString,
  ISODateTimeString,
} from './common.js';
import type { Reservation } from './reservations.js';

/**
 * Value set of https://api.hostaway.com/dictionary/calendarDay. `mblocked`,
 * `mreserved` and `conflicted` are deprecated, `hardBlock` is reserved for
 * future usage, `reserved` means blocked by a reservation.
 */
export type CalendarDayStatus =
  | 'available'
  | 'blocked'
  | 'mblocked'
  | 'hardBlock'
  | 'conflicted'
  | 'reserved'
  | 'pending'
  | 'mreserved'
  | string;

export interface CalendarListParams extends IncludeResourcesParams {
  startDate?: ISODateString;
  endDate?: ISODateString;
}

/**
 * One day of `GET /listings/{id}/calendar`.
 *
 * Shape confirmed by a read-only probe on 20.11.2026 (normal, combo and
 * multi-unit listing). Every field stays optional; consumers must validate
 * and normalise responses (flags arrive as numbers `0`/`1`, `closedOn*` is
 * `null` when not closed).
 */
export interface CalendarDay {
  id?: number;
  date?: ISODateString;
  status?: CalendarDayStatus;
  /** Blocks/unblocks single unit listings. Observed as `0`/`1`. */
  isAvailable?: boolean | number;
  /** Informational: whether the day was pushed to all connected channels. */
  isProcessed?: boolean | number;
  price?: number;
  /** @deprecated Removed from the CalendarDay object by Hostaway. */
  currency?: string;
  minimumStay?: number | null;
  maximumStay?: number | null;
  /** `null` for normal listings (not closed), `0`/`1` for multi-unit listings. */
  closedOnArrival?: boolean | number | null;
  closedOnDeparture?: boolean | number | null;
  note?: string | null;
  /** Multi-unit only: how many units of this unit type exist. */
  countAvailableUnits?: number | null;
  /** Multi-unit only: units left to sell. */
  availableUnitsToSell?: number | null;
  /** Multi-unit only: units blocked by pending reservations. */
  countPendingUnits?: number | null;
  /** @deprecated Multi-unit only; to be replaced with `countReservedUnits`. */
  countBlockingReservations?: number | null;
  /** Multi-unit only: units blocked manually. */
  countBlockedUnits?: number | null;
  /** Announced replacement of `countBlockingReservations`; observed live. */
  countReservedUnits?: number | null;
  /** Multi-unit only: the field to write to set how many units are sold. */
  desiredUnitsToSell?: number | null;
  /** Always empty unless `includeResources=1` is sent. */
  reservations?: Reservation[];
  /** Typed by older wrappers but not delivered by the calendar read. */
  listingUnitId?: number;
  /** Typed by older wrappers but not delivered by the calendar read. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

/**
 * Body of `PUT /listings/{listingId}/calendar`: calendar day fields plus the
 * date interval. To block: single unit listings set `isAvailable` to 0,
 * multi-unit listings set `desiredUnitsToSell` to 0.
 */
export interface CalendarUpdatePayload {
  startDate: ISODateString;
  endDate: ISODateString;
  /** Not documented for this endpoint. */
  listingUnitId?: number;
  status?: CalendarDayStatus;
  isAvailable?: boolean | number;
  isProcessed?: boolean | number;
  price?: number;
  /** Must be a positive integer. */
  minimumStay?: number;
  /** Must be a positive integer. */
  maximumStay?: number;
  closedOnArrival?: boolean | number | null;
  closedOnDeparture?: boolean | number | null;
  note?: string | null;
  /** Multi-unit listings: number of units to sell on these days. */
  desiredUnitsToSell?: number | null;
  [key: string]: unknown;
}

/**
 * The reference documents a single object for `PUT .../calendar`; the array
 * form is kept for existing callers. Use `updateIntervals` for batches.
 */
export type CalendarUpdateRequest = CalendarUpdatePayload | CalendarUpdatePayload[];

export interface CalendarIntervalUpdatePayload {
  startDate: ISODateString;
  endDate: ISODateString;
  /** Not documented for this endpoint. */
  listingUnitId?: number;
  status?: CalendarDayStatus;
  isAvailable?: boolean | number;
  isProcessed?: boolean | number;
  price?: number;
  minimumStay?: number;
  maximumStay?: number;
  closedOnArrival?: boolean | number | null;
  closedOnDeparture?: boolean | number | null;
  note?: string | null;
  desiredUnitsToSell?: number | null;
  [key: string]: unknown;
}

/**
 * `PUT .../calendarIntervals` takes an array of at most 200 intervals. A
 * single object is accepted for existing callers and sent as a one-item array.
 */
export type CalendarIntervalUpdateRequest =
  | CalendarIntervalUpdatePayload
  | CalendarIntervalUpdatePayload[];

/** Price component as returned by, and optionally sent to, price details. */
export interface CalendarPriceComponent {
  id?: number | null;
  listingFeeSettingId?: number | null;
  /** `price`, `tax`, `fee` or `discount`. */
  type?: string;
  name?: string;
  title?: string;
  alias?: string | null;
  /** Only for quantity selectable components. */
  quantity?: number | null;
  value?: number;
  total?: number;
  isIncludedInTotalPrice?: number | boolean | null;
  isOverriddenByUser?: number | boolean | null;
  isQuantitySelectable?: number | boolean | null;
  isMandatory?: number | boolean | null;
  isDeleted?: number | boolean | null;
  [key: string]: unknown;
}

/**
 * Body of `POST /listings/{listingId}/calendar/priceDetails` (documented in
 * "Reservation price calculation"). The API requires `startingDate`,
 * `endingDate`, `numberOfGuests` and `version` (use 2). The fields are
 * optional here only because older callers passed `startDate`/`endDate`.
 */
export interface CalendarPriceDetailsRequest {
  startingDate?: ISODateString | string;
  endingDate?: ISODateString | string;
  numberOfGuests?: number;
  /** Use 2; version 1 is deprecated. */
  version?: number;
  /** Must be more than 1.0. */
  markup?: number;
  /** From `POST /reservationCoupons`. */
  reservationCouponId?: number;
  /** Components to modify or extras to add. */
  components?: CalendarPriceComponent[];
  /** @deprecated The API field is `startingDate`; sent under that name. */
  startDate?: ISODateString;
  /** @deprecated The API field is `endingDate`; sent under that name. */
  endDate?: ISODateString;
  /** @deprecated Not documented by the API. */
  listingUnitId?: number;
  /** @deprecated Not documented by the API. */
  currency?: string;
  [key: string]: unknown;
}

export interface CalendarPriceDetailsResponse {
  totalPrice?: number;
  originalTotalPrice?: number;
  selectedComponentsAmount?: number;
  components?: CalendarPriceComponent[];
  /** @deprecated Not part of the API object. */
  currency?: string;
  /** @deprecated Not part of the API object; use `totalPrice`. */
  total?: number;
  [key: string]: unknown;
}
