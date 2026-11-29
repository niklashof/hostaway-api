export type ISODateString = string & { __brand: 'ISODateString' };
export type ISODateTimeString = string & { __brand: 'ISODateTimeString' };

export interface Pagination {
  limit?: number;
  offset?: number;
  total?: number;
  count?: number;
}

export interface ListParams {
  limit?: number;
  offset?: number;
  sortOrder?: 'asc' | 'desc' | string;
}

export interface IncludeResourcesParams {
  includeResources?: boolean | string[];
}

export interface ApiResponse<T> {
  /** `success`, or `fail` with the error text in `result` / `message`. */
  status?: 'success' | 'fail' | string;
  result?: T;
  data?: T;
  message?: string;
  // Hostaway list endpoints return the total record count as a top-level
  // `count` field (alongside `limit`/`offset`), not inside a `pagination`
  // object. Keep these here so callers can read the real total.
  count?: number;
  limit?: number | null;
  offset?: number | null;
  page?: number;
  totalPages?: number;
  pagination?: Pagination;
}

export interface Logger {
  debug?: (...args: unknown[]) => void;
  info?: (...args: unknown[]) => void;
  warn?: (...args: unknown[]) => void;
  error?: (...args: unknown[]) => void;
}

export type FetchLike = typeof fetch;
