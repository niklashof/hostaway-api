import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  CancelReservationRequest,
  CreateReservationRequest,
  ReportReservationNoShowRequest,
  Reservation,
  ReservationCreateOptions,
  ReservationGetOptions,
  ReservationLogEntry,
  ReservationLogsListParams,
  ReservationPaymentMethods,
  ReservationRequestOptions,
  ReservationsListParams,
  ReservationStatus,
  ReservationUpdateOptions,
  UpdateReservationRequest,
} from '../types/reservations.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

const toIntFlag = (value: unknown): unknown =>
  typeof value === 'boolean' ? (value ? 1 : 0) : value;

export class ReservationsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  /**
   * Page with `afterId` (the `id` of the last reservation of the previous
   * page) until the result is empty; `offset` is deprecated.
   */
  list(
    params?: ReservationsListParams,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation[]>> {
    if (!params) {
      return this.client.request('GET', '/reservations', {
        signal: options?.signal,
      });
    }

    const query = { ...params } as Record<string, unknown>;
    const resolvedSortOrder = (query.sortOrder ?? query.order) as
      | string
      | undefined;
    if (resolvedSortOrder !== undefined) {
      // The parameter table lists sortOrder, the request example uses order, so send both.
      query.sortOrder = resolvedSortOrder;
      query.order = resolvedSortOrder;
    }
    if (query.includeResources !== undefined) {
      query.includeResources = toIntFlag(query.includeResources);
    }
    if (query.includeCancellationPolicy !== undefined) {
      query.includeCancellationPolicy = toIntFlag(
        query.includeCancellationPolicy
      );
    }

    return this.client.request('GET', '/reservations', {
      query,
      signal: options?.signal,
    });
  }

  get(
    reservationId: number | string,
    options?: ReservationGetOptions
  ): Promise<ApiResponse<Reservation>> {
    const query =
      options?.includeResources !== undefined
        ? { includeResources: toIntFlag(options.includeResources) }
        : undefined;
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(reservationId)}`,
      { query, signal: options?.signal }
    );
  }

  /**
   * Field-level audit trail, newest change first. The envelope carries
   * `count` (total) and `offset`; page with `limit` (max 500) and `offset`.
   * An unknown reservation id is answered with HTTP 403 ("No reservation
   * found"), not 404.
   */
  listLogs(
    reservationId: number | string,
    params?: ReservationLogsListParams,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<ReservationLogEntry[]>> {
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(reservationId)}/logs`,
      { query: params, signal: options?.signal }
    );
  }

  /**
   * Own rate limit: 200 requests per 10 seconds per account. `channelId`
   * must be 2000, 2002 or 2020.
   */
  create(
    payload: CreateReservationRequest,
    options?: ReservationCreateOptions
  ): Promise<ApiResponse<Reservation>> {
    const query: Record<string, unknown> = {};
    if (options?.forceOverbooking) {
      query.forceOverbooking = 1;
    }
    if (options?.validatePaymentMethod) {
      query.validatePaymentMethod = 1;
    }
    if (options?.provider !== undefined) {
      query.provider = options.provider;
    }
    return this.client.request('POST', '/reservations', {
      query: Object.keys(query).length ? query : undefined,
      body: payload,
      signal: options?.signal,
    });
  }

  update(
    reservationId: number | string,
    payload: UpdateReservationRequest,
    options?: ReservationUpdateOptions
  ): Promise<ApiResponse<Reservation>> {
    const query = options?.forceOverbooking ? { forceOverbooking: 1 } : undefined;
    return this.client.request(
      'PUT',
      `/reservations/${encodePathParam(reservationId)}`,
      {
        query,
        body: payload,
        signal: options?.signal,
      }
    );
  }

  cancel(
    reservationId: number | string,
    payload: CancelReservationRequest,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation>> {
    return this.client.request(
      'PUT',
      `/reservations/${encodePathParam(reservationId)}/statuses/cancelled`,
      { body: payload, signal: options?.signal }
    );
  }

  /**
   * Cancels a Booking.com reservation after its card was reported invalid
   * (see `ReservationPaymentCardsResource.reportInvalidCard`).
   */
  cancelDueToInvalidCreditCard(
    reservationId: number | string,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation>> {
    return this.client.request(
      'DELETE',
      `/reservations/${encodePathParam(
        reservationId
      )}/statuses/cancelledDueToInvalidCreditCard`,
      { signal: options?.signal }
    );
  }

  /**
   * Booking.com reservations only. Fires a reservation.updated webhook;
   * reporting again refreshes the report and can toggle `waivedFees`.
   */
  reportNoShow(
    reservationId: number | string,
    payload?: ReportReservationNoShowRequest,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation>> {
    return this.client.request(
      'PUT',
      `/reservations/${encodePathParam(reservationId)}/statuses/noShow`,
      { body: payload, signal: options?.signal }
    );
  }

  /**
   * @deprecated Use `cancel` (sends the required `cancelledBy`),
   * `reportNoShow` or `cancelDueToInvalidCreditCard`. The reference documents
   * no other status transition.
   */
  updateStatus(
    reservationId: number | string,
    status: ReservationStatus,
    payload?: Record<string, unknown>,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation>> {
    return this.client.request(
      'PUT',
      `/reservations/${encodePathParam(reservationId)}/statuses/${encodePathParam(
        status
      )}`,
      { body: payload, signal: options?.signal }
    );
  }

  delete(
    reservationId: number | string,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<unknown> | undefined> {
    return this.client.request(
      'DELETE',
      `/reservations/${encodePathParam(reservationId)}`,
      { signal: options?.signal }
    );
  }

  /** Map of payment method key to label. */
  listPaymentMethods(
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<ReservationPaymentMethods>> {
    return this.client.request('GET', '/reservations/paymentMethods', {
      signal: options?.signal,
    });
  }

  /** The reference documents the response as a reservation object. */
  getRentalAgreement(
    reservationId: number | string,
    options?: ReservationRequestOptions
  ): Promise<ApiResponse<Reservation>> {
    return this.client.request(
      'GET',
      `/reservations/${encodePathParam(reservationId)}/rentalAgreement`,
      { signal: options?.signal }
    );
  }
}
