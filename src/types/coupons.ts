import type { ISODateString } from './common.js';

export type CouponType = 'percentage' | 'flatFee' | string;

export interface Coupon {
  id?: number;
  accountId?: number;
  userId?: number | null;
  isActive?: number | boolean;
  isExpired?: number | boolean;
  /** Only uppercase latin letters and digits. */
  name?: string;
  type?: CouponType;
  /** Percentage or flat amount, depending on `type`. */
  amount?: number;
  minimumNights?: number;
  checkInDateStart?: ISODateString | string | null;
  checkInDateEnd?: ISODateString | string | null;
  /** `-1` when the number of uses is unlimited. */
  numberOfUsesInitial?: number;
  numberOfUsesUsed?: number;
  validityDateStart?: ISODateString | string | null;
  validityDateEnd?: ISODateString | string | null;
  [key: string]: unknown;
}

/**
 * Link between a coupon and a reservation. Its `id` is the
 * `reservationCouponId` for the price calculation.
 */
export interface ReservationCoupon {
  id?: number;
  userId?: number | null;
  listingMapId?: number | null;
  reservationId?: number | null;
  /** Documented as string, delivered as a number in the example. */
  couponId?: number | string;
  couponName?: string;
  /** Reservation base price before the coupon is applied. */
  reservationBasePrice?: number | null;
  /** Reservation base price after the coupon is applied. */
  couponPrice?: number | null;
  [key: string]: unknown;
}

export interface CreateReservationCouponRequest {
  couponName: string;
  listingMapId: number | string;
  /** Arrival date. */
  startingDate: ISODateString | string;
  /** Departure date. */
  endingDate?: ISODateString | string;
  [key: string]: unknown;
}

export interface ReservationCouponIdResult {
  reservationCouponId?: number;
  [key: string]: unknown;
}
