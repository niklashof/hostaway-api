import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  AddReservationPaymentCardRequest,
  AddReservationPaymentMethodIdRequest,
  ReservationPaymentCard,
  ReservationPaymentCardRequestOptions,
} from '../types/payment-cards.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

/** The list endpoint for reservation payment cards was removed on 2025-02-05. */
export class ReservationPaymentCardsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  add(
    reservationId: number | string,
    payload: AddReservationPaymentCardRequest,
    options?: ReservationPaymentCardRequestOptions
  ): Promise<ApiResponse<ReservationPaymentCard>> {
    return this.client.request(
      'POST',
      `/paymentCards/${encodePathParam(reservationId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  addPaymentMethodId(
    reservationId: number | string,
    payload: AddReservationPaymentMethodIdRequest,
    options?: ReservationPaymentCardRequestOptions
  ): Promise<ApiResponse<ReservationPaymentCard>> {
    return this.client.request(
      'POST',
      `/paymentCards/${encodePathParam(reservationId)}/addPaymentMethodId`,
      { body: payload, signal: options?.signal }
    );
  }

  setDefault(
    reservationId: number | string,
    paymentCardId: number | string,
    options?: ReservationPaymentCardRequestOptions
  ): Promise<ApiResponse<ReservationPaymentCard>> {
    return this.client.request(
      'PUT',
      `/paymentCards/${encodePathParam(
        reservationId
      )}/defaultPaymentMethod/${encodePathParam(paymentCardId)}`,
      { signal: options?.signal }
    );
  }

  /** Booking.com only. The response carries only `status`. */
  reportInvalidCard(
    reservationId: number | string,
    options?: ReservationPaymentCardRequestOptions
  ): Promise<ApiResponse<undefined>> {
    return this.client.request(
      'PUT',
      `/paymentCards/${encodePathParam(reservationId)}/reportInvalidCard`,
      { signal: options?.signal }
    );
  }
}
