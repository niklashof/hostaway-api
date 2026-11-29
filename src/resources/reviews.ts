import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  GetReviewParams,
  ListReviewsParams,
  RespondToReviewRequest,
  Review,
} from '../types/reviews.js';

type CallOptions = Pick<RequestOptions, 'signal'>;

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class ReviewsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(
    params?: ListReviewsParams,
    options?: CallOptions
  ): Promise<ApiResponse<Review[]>> {
    let query: Record<string, unknown> | undefined;
    if (params) {
      const {
        listingMapIds,
        channelReservationIds,
        channelIds,
        statuses,
        listingInternalNames,
        listingExternalNames,
        tags,
        ...scalars
      } = params;
      query = {
        ...scalars,
        'listingMapIds[]': listingMapIds,
        'channelReservationIds[]': channelReservationIds,
        'channelIds[]': channelIds,
        'statuses[]': statuses,
        'listingInternalNames[]': listingInternalNames,
        'listingExternalNames[]': listingExternalNames,
        'tags[]': tags,
      };
    }
    return this.client.request('GET', '/reviews', {
      query,
      signal: options?.signal,
    });
  }

  get(
    reviewId: number | string,
    params?: GetReviewParams,
    options?: CallOptions
  ): Promise<ApiResponse<Review>> {
    return this.client.request('GET', `/reviews/${encodePathParam(reviewId)}`, {
      query: params,
      signal: options?.signal,
    });
  }

  /**
   * Publishes a host response on the channel the review came from. Only for
   * published guest-to-host reviews from Airbnb, Booking.com or Vrbo, and only
   * once per review. Every refusal (including an unknown review id and errors
   * passed through from the channel) is HTTP 403 with the reason in `message`,
   * so it surfaces as a `HostawayError` with `status === 403`.
   */
  respond(
    reviewId: number | string,
    payload: RespondToReviewRequest,
    options?: CallOptions
  ): Promise<ApiResponse<Review>> {
    return this.client.request(
      'POST',
      `/reviews/${encodePathParam(reviewId)}/respond`,
      { body: payload, signal: options?.signal }
    );
  }
}
