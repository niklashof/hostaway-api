import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  CalendarDay,
  CalendarIntervalUpdateRequest,
  CalendarListParams,
  CalendarPriceDetailsRequest,
  CalendarPriceDetailsResponse,
  CalendarUpdateRequest,
} from '../types/calendar.js';

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class CalendarResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  /** `reservations` of each day stay empty unless `includeResources` is set. */
  get(
    listingId: number | string,
    params?: CalendarListParams,
    options?: Pick<RequestOptions, 'signal' | 'deadlineAtMs' | 'maxRateLimitRetries'>
  ): Promise<ApiResponse<CalendarDay[]>> {
    return this.client.request(
      'GET',
      `/listings/${encodePathParam(listingId)}/calendar`,
      {
        query: params,
        ...options,
      }
    );
  }

  /**
   * Updates the days of one interval and returns the affected days. To block,
   * single unit listings set `isAvailable` to 0 and multi-unit listings set
   * `desiredUnitsToSell` to 0.
   */
  update(
    listingId: number | string,
    payload: CalendarUpdateRequest
  ): Promise<ApiResponse<CalendarDay[]>> {
    return this.client.request(
      'PUT',
      `/listings/${encodePathParam(listingId)}/calendar`,
      {
        body: payload,
      }
    );
  }

  /**
   * Batch update, at most 200 intervals per request. The reference documents
   * an empty success response, so `result` may be missing.
   */
  updateIntervals(
    listingId: number | string,
    payload: CalendarIntervalUpdateRequest
  ): Promise<ApiResponse<CalendarDay[]>> {
    return this.client.request(
      'PUT',
      `/listings/${encodePathParam(listingId)}/calendarIntervals`,
      {
        body: Array.isArray(payload) ? payload : [payload],
      }
    );
  }

  /**
   * Calculates a reservation price. Rate limit of this endpoint: 400 requests
   * per 10 seconds per account. Legacy `startDate`/`endDate` are sent as
   * `startingDate`/`endingDate`, and `version` defaults to 2 (required by the
   * API; version 1 is deprecated).
   */
  priceDetails(
    listingId: number | string,
    payload: CalendarPriceDetailsRequest
  ): Promise<ApiResponse<CalendarPriceDetailsResponse>> {
    const { startDate, endDate, ...rest } = payload;
    const body = {
      ...rest,
      startingDate: rest.startingDate ?? startDate,
      endingDate: rest.endingDate ?? endDate,
      version: rest.version ?? 2,
    };
    return this.client.request(
      'POST',
      `/listings/${encodePathParam(listingId)}/calendar/priceDetails`,
      {
        body,
      }
    );
  }
}
