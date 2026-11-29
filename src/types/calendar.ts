import type {
  IncludeResourcesParams,
  ISODateString,
  ISODateTimeString,
} from './common.js';

export interface CalendarListParams extends IncludeResourcesParams {
  startDate?: ISODateString;
  endDate?: ISODateString;
}

/**
 * One day of `GET /listings/{id}/calendar`.
 *
 * Shape confirmed by a read-only probe on 20.11.2026 (normal, combo and
 * multi-unit listing). Hostaway does not document this endpoint, so every
 * field stays optional; consumers must validate and normalise responses
 * (flags arrive as numbers `0`/`1`, `closedOn*` is `null` when not closed).
 */
export interface CalendarDay {
  id?: number;
  date?: ISODateString;
  /** `available`, `reserved` or `blocked` were observed; keep it open. */
  status?: string;
  /** Observed as `0`/`1`. */
  isAvailable?: boolean | number;
  isProcessed?: boolean | number;
  price?: number;
  currency?: string;
  minimumStay?: number | null;
  maximumStay?: number | null;
  /** `null` for normal listings (not closed), `0`/`1` for multi-unit listings. */
  closedOnArrival?: boolean | number | null;
  closedOnDeparture?: boolean | number | null;
  note?: string | null;
  /** Multi-unit listings report one aggregated row per day. */
  countAvailableUnits?: number | null;
  availableUnitsToSell?: number | null;
  countPendingUnits?: number | null;
  countBlockingReservations?: number | null;
  countBlockedUnits?: number | null;
  countReservedUnits?: number | null;
  desiredUnitsToSell?: number | null;
  /** Always empty unless `includeResources=1` is sent. */
  reservations?: unknown[];
  /** Typed by older wrappers but not delivered by the calendar read. */
  listingUnitId?: number;
  /** Typed by older wrappers but not delivered by the calendar read. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

export interface CalendarUpdatePayload {
  startDate: ISODateString;
  endDate: ISODateString;
  listingUnitId?: number;
  status?: string;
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

export type CalendarUpdateRequest = CalendarUpdatePayload | CalendarUpdatePayload[];

export interface CalendarIntervalUpdatePayload {
  startDate: ISODateString;
  endDate: ISODateString;
  listingUnitId?: number;
  status?: string;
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

export type CalendarIntervalUpdateRequest =
  | CalendarIntervalUpdatePayload
  | CalendarIntervalUpdatePayload[];

export interface CalendarPriceDetailsRequest {
  startDate: ISODateString;
  endDate: ISODateString;
  listingUnitId?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface CalendarPriceDetailsResponse {
  currency?: string;
  total?: number;
  [key: string]: unknown;
}
