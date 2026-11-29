import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  Expense,
  ExpenseCreateRequest,
  ExpenseListParams,
  ExpenseUpdateRequest,
} from '../types/expenses.js';

type CallOptions = Pick<
  RequestOptions,
  'signal' | 'deadlineAtMs' | 'maxRateLimitRetries'
>;

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class ExpensesResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(
    params: ExpenseListParams & { format: 'csv' },
    options?: CallOptions
  ): Promise<string>;
  list(
    params?: ExpenseListParams & { format?: 'json' },
    options?: CallOptions
  ): Promise<ApiResponse<Expense[]>>;
  list(
    params?: ExpenseListParams,
    options?: CallOptions
  ): Promise<ApiResponse<Expense[]> | string>;
  list(
    params?: ExpenseListParams,
    options?: CallOptions
  ): Promise<ApiResponse<Expense[]> | string> {
    return this.client.request('GET', '/expenses', {
      ...options,
      query: params,
    });
  }

  get(
    expenseId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<Expense>> {
    return this.client.request(
      'GET',
      `/expenses/${encodePathParam(expenseId)}`,
      { ...options }
    );
  }

  create(
    payload: ExpenseCreateRequest,
    options?: CallOptions
  ): Promise<ApiResponse<Expense>> {
    return this.client.request('POST', '/expenses', {
      ...options,
      body: payload,
    });
  }

  update(
    expenseId: number | string,
    payload: ExpenseUpdateRequest,
    options?: CallOptions
  ): Promise<ApiResponse<Expense>> {
    return this.client.request(
      'PUT',
      `/expenses/${encodePathParam(expenseId)}`,
      { ...options, body: payload }
    );
  }

  delete(
    expenseId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<Record<string, never>>> {
    return this.client.request(
      'DELETE',
      `/expenses/${encodePathParam(expenseId)}`,
      { ...options }
    );
  }
}
