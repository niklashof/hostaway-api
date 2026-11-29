import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  CreateOfflineChargeRequest,
  GuestAutoCharge,
  GuestCharge,
  ListGuestChargesParams,
  RefundOfflineChargeRequest,
  UpdateOfflineChargeRequest,
} from '../types/guest-payments.js';

type CallOptions = Pick<RequestOptions, 'signal'>;

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class GuestPaymentsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  listCharges(
    params?: ListGuestChargesParams,
    options?: CallOptions
  ): Promise<ApiResponse<GuestCharge[]>> {
    let query: Record<string, unknown> | undefined;
    if (params) {
      const {
        reservationIds,
        listingMapIds,
        statuses,
        types,
        reservationStatuses,
        channelIds,
        paymentMethods,
        cardProviders,
        cardBrand,
        ...scalars
      } = params;
      query = {
        ...scalars,
        'reservationIds[]': reservationIds,
        'listingMapIds[]': listingMapIds,
        'statuses[]': statuses,
        'types[]': types,
        'reservationStatuses[]': reservationStatuses,
        'channelIds[]': channelIds,
        'paymentMethods[]': paymentMethods,
        'cardProviders[]': cardProviders,
        'cardBrand[]': cardBrand,
      };
    }
    return this.client.request('GET', '/guestPayments/charges', {
      query,
      signal: options?.signal,
    });
  }

  getCharge(
    guestChargeId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<GuestCharge>> {
    return this.client.request(
      'GET',
      `/guestPayments/charges/${encodePathParam(guestChargeId)}`,
      { signal: options?.signal }
    );
  }

  createOfflineCharge(
    reservationId: number | string,
    payload: CreateOfflineChargeRequest,
    options?: CallOptions
  ): Promise<ApiResponse<GuestCharge>> {
    return this.client.request(
      'POST',
      `/guestPayments/charges/${encodePathParam(reservationId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  updateOfflineCharge(
    reservationId: number | string,
    chargeId: number | string,
    payload: UpdateOfflineChargeRequest,
    options?: CallOptions
  ): Promise<ApiResponse<GuestCharge>> {
    return this.client.request(
      'PUT',
      `/guestPayments/charges/${encodePathParam(reservationId)}/${encodePathParam(chargeId)}`,
      { body: payload, signal: options?.signal }
    );
  }

  /**
   * Registers a refund against an offline charge of type `charge` in status
   * `paid`; it records money already returned to the guest and moves none.
   * Charges paid with `credit_card_online` or `payment_link` are not supported.
   * Returns the created charge of type `refund`; the original charge stays.
   */
  refundOfflineCharge(
    reservationId: number | string,
    chargeId: number | string,
    payload: RefundOfflineChargeRequest,
    options?: CallOptions
  ): Promise<ApiResponse<GuestCharge>> {
    return this.client.request(
      'POST',
      `/guestPayments/charges/${encodePathParam(reservationId)}/${encodePathParam(chargeId)}/refund`,
      { body: payload, signal: options?.signal }
    );
  }

  listAutoPaymentRules(
    options?: CallOptions
  ): Promise<ApiResponse<GuestAutoCharge[]>> {
    return this.client.request('GET', '/guestPayments/autoPayment', {
      signal: options?.signal,
    });
  }
}
