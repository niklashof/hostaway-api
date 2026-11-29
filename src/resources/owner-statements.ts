import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  OwnerStatement,
  OwnerStatementSummary,
} from '../types/owner-statements.js';

type CallOptions = Pick<
  RequestOptions,
  'signal' | 'deadlineAtMs' | 'maxRateLimitRetries'
>;

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class OwnerStatementsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(options?: CallOptions): Promise<ApiResponse<OwnerStatementSummary[]>> {
    return this.client.request('GET', '/ownerStatements', { ...options });
  }

  /** The single statement lives on the singular path `/ownerStatement/{id}`. */
  get(
    ownerStatementId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<OwnerStatement>> {
    return this.client.request(
      'GET',
      `/ownerStatement/${encodePathParam(ownerStatementId)}`,
      { ...options }
    );
  }
}
