import { HostawayAuth, type TokenProvider } from './auth.js';
import { HostawayError } from './errors.js';
import { CalendarResource } from './resources/calendar.js';
import { CommonResource } from './resources/common.js';
import { ConversationsResource } from './resources/conversations.js';
import { CouponsResource } from './resources/coupons.js';
import { FinancialResource } from './resources/financial.js';
import { ListingsResource } from './resources/listings.js';
import { LogsResource } from './resources/logs.js';
import { ReservationsResource } from './resources/reservations.js';
import { TasksResource } from './resources/tasks.js';
import { WebhooksResource } from './resources/webhooks.js';
import { SeasonalRulesResource } from './resources/seasonal-rules.js';
import { CustomFieldsResource } from './resources/custom-fields.js';
import { StripeResource } from './resources/stripe.js';
import { TaxSettingsResource } from './resources/tax-settings.js';
import { ReservationPaymentCardsResource } from './resources/payment-cards.js';
import { OwnerStatementsResource } from './resources/owner-statements.js';
import { ExpensesResource } from './resources/expenses.js';
import { ReviewsResource } from './resources/reviews.js';
import { UserGroupsResource, UsersResource } from './resources/users.js';
import { GuestPaymentsResource } from './resources/guest-payments.js';
import { MessageTemplatesResource } from './resources/message-templates.js';
import type { FetchLike, Logger } from './types/common.js';

export interface HostawayClientOptions {
  baseUrl?: string;
  clientId?: string;
  clientSecret?: string;
  accountId?: string;
  accessToken?: string;
  fetch?: FetchLike;
  timeoutMs?: number;
  userAgent?: string;
  includeResources?: boolean | string[];
  logger?: Logger;
  tokenProvider?: TokenProvider;
  maxRetries?: number;
  /**
   * Wait after a token was issued via client credentials before it is used
   * (Hostaway makes a new token valid one second after returning it).
   * Defaults to 1000 ms.
   */
  tokenActivationDelayMs?: number;
}

export interface RequestOptions {
  query?: Record<string, unknown> | object;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  /**
   * Retries for HTTP 429 on GET/HEAD. Defaults to the client's `maxRetries`.
   * This client is the single place that retries rate limits; callers must not
   * wrap it in a second 429 loop.
   */
  maxRateLimitRetries?: number;
  /**
   * Absolute epoch-ms deadline. A retry wait that would end at or after it is
   * not started; the request fails with code `RETRY_BUDGET_EXHAUSTED` instead.
   * Without it, 429 waits are bounded to one Hostaway rate-limit window
   * (10 s from the request start) so interactive callers stay short.
   */
  deadlineAtMs?: number;
}

const DEFAULT_RATE_LIMIT_WAIT_BUDGET_MS = 10_000;

const DEFAULT_BASE_URL = 'https://api.hostaway.com/v1';
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_RETRIES = 2;

export class HostawayClient {
  private baseUrl: string;
  private fetchFn: FetchLike;
  private auth: HostawayAuth;
  private timeoutMs: number;
  private userAgent?: string;
  private includeResources?: boolean | string[];
  private logger?: Logger;
  private maxRetries: number;
  readonly listings: ListingsResource;
  readonly reservations: ReservationsResource;
  readonly calendar: CalendarResource;
  readonly conversations: ConversationsResource;
  readonly messageTemplates: MessageTemplatesResource;
  readonly common: CommonResource;
  readonly webhooks: WebhooksResource;
  readonly logs: LogsResource;
  readonly tasks: TasksResource;
  readonly coupons: CouponsResource;
  readonly financial: FinancialResource;
  readonly seasonalRules: SeasonalRulesResource;
  readonly customFields: CustomFieldsResource;
  readonly stripe: StripeResource;
  readonly taxSettings: TaxSettingsResource;
  readonly paymentCards: ReservationPaymentCardsResource;
  readonly ownerStatements: OwnerStatementsResource;
  readonly expenses: ExpensesResource;
  readonly reviews: ReviewsResource;
  readonly users: UsersResource;
  readonly userGroups: UserGroupsResource;
  readonly guestPayments: GuestPaymentsResource;

  constructor(options: HostawayClientOptions) {
    this.baseUrl = options.baseUrl ?? DEFAULT_BASE_URL;
    this.fetchFn = resolveFetch(options.fetch);
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.userAgent = options.userAgent;
    this.includeResources = options.includeResources;
    this.logger = options.logger;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;

    this.auth = new HostawayAuth({
      baseUrl: this.baseUrl,
      clientId: options.clientId,
      clientSecret: options.clientSecret,
      accountId: options.accountId,
      accessToken: options.accessToken,
      fetch: this.fetchFn,
      logger: this.logger,
      tokenProvider: options.tokenProvider,
      tokenActivationDelayMs: options.tokenActivationDelayMs,
    });

    this.listings = new ListingsResource(this);
    this.reservations = new ReservationsResource(this);
    this.calendar = new CalendarResource(this);
    this.conversations = new ConversationsResource(this);
    this.messageTemplates = new MessageTemplatesResource(this);
    this.common = new CommonResource(this);
    this.webhooks = new WebhooksResource(this);
    this.logs = new LogsResource(this);
    this.tasks = new TasksResource(this);
    this.coupons = new CouponsResource(this);
    this.financial = new FinancialResource(this);
    this.seasonalRules = new SeasonalRulesResource(this);
    this.customFields = new CustomFieldsResource(this);
    this.stripe = new StripeResource(this);
    this.taxSettings = new TaxSettingsResource(this);
    this.paymentCards = new ReservationPaymentCardsResource(this);
    this.ownerStatements = new OwnerStatementsResource(this);
    this.expenses = new ExpensesResource(this);
    this.reviews = new ReviewsResource(this);
    this.users = new UsersResource(this);
    this.userGroups = new UserGroupsResource(this);
    this.guestPayments = new GuestPaymentsResource(this);
  }

  async request<T>(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const normalizedMethod = method.toUpperCase();
    let query = options.query
      ? { ...(options.query as Record<string, unknown>) }
      : undefined;
    if (
      (normalizedMethod === 'GET' || normalizedMethod === 'HEAD') &&
      this.includeResources !== undefined
    ) {
      if (!query) {
        query = {};
      }
      if (query.includeResources === undefined) {
        query.includeResources = this.includeResources;
      }
    }
    const url = this.buildUrl(path, query);

    let authRetried = false;
    let attempt = 0;
    let rateLimitAttempt = 0;
    let previousRateLimitDelayMs: number | undefined;
    const rateLimitDeadlineAtMs =
      options.deadlineAtMs ?? Date.now() + DEFAULT_RATE_LIMIT_WAIT_BUDGET_MS;

    while (true) {
      if (options.signal?.aborted) {
        throw new HostawayError('Request aborted.', {
          code: 'ABORTED',
          method: normalizedMethod,
          url,
        });
      }

      let response: Response;
      let responseBody: unknown;
      let didTimeout = false;
      let hadAuthHeader = false;
      let wasCallerAborted = false;
      let willRetryAuthentication = false;
      let usedToken: string | undefined;

      try {
        const { signal, cleanup, markTimedOut, wasCallerAborted: readCallerAbort } =
          createRequestSignal(options.signal, this.timeoutMs);

        try {
          const headers = await this.prepareHeaders(options.headers);
          hadAuthHeader = headers.has('Authorization');
          const body = prepareBody(options.body, headers);
          if (!hadAuthHeader) {
            usedToken = await waitForSignal(this.auth.getAccessToken(), signal);
            headers.set('Authorization', `Bearer ${usedToken}`);
          }

          response = await this.fetchFn(url, {
            method: normalizedMethod,
            headers,
            body,
            signal,
          });

          // Hostaway reports an expired or revoked token as 403; 401 is kept
          // for gateways in front of it. A 403 means nothing was applied, so
          // the request is repeated once with a new token whatever its method.
          if (!authRetried && usedToken !== undefined) {
            if (response.status === 401) {
              willRetryAuthentication = this.auth.canRefresh();
            } else if (response.status === 403) {
              const replacement = await waitForSignal(
                this.auth.refreshAfterForbidden(usedToken),
                signal
              );
              willRetryAuthentication = replacement !== undefined;
            }
          }
          const willRetryResponse = this.shouldRetryResponse(
            response.status,
            normalizedMethod,
            attempt,
            rateLimitAttempt,
            options
          );
          if (!willRetryAuthentication && !willRetryResponse) {
            responseBody = await waitForSignal(parseResponseBody(response), signal);
          }
        } finally {
          didTimeout = markTimedOut();
          wasCallerAborted = readCallerAbort();
          cleanup();
        }
      } catch (error) {
        if (isAbortError(error) && didTimeout) {
          throw new HostawayError('Request timed out.', {
            code: 'TIMEOUT',
            method: normalizedMethod,
            url,
          });
        }

        if (isAbortError(error) && wasCallerAborted) {
          throw new HostawayError('Request aborted.', {
            code: 'ABORTED',
            method: normalizedMethod,
            url,
          });
        }

        throw new HostawayError('Request failed.', {
          code: 'FETCH_ERROR',
          details: error,
          method: normalizedMethod,
          url,
        });
      }

      if (willRetryAuthentication) {
        if (response.status === 401) {
          this.auth.invalidateToken(usedToken);
        }
        void response.body?.cancel().catch(() => {});
        authRetried = true;
        continue;
      }

      if (
        this.shouldRetryResponse(
          response.status,
          normalizedMethod,
          attempt,
          rateLimitAttempt,
          options
        )
      ) {
        let delayMs: number;
        let deadlineAtMs = options.deadlineAtMs;
        if (response.status === 429) {
          delayMs = getRateLimitDelayMs(response, previousRateLimitDelayMs);
          previousRateLimitDelayMs = delayMs;
          rateLimitAttempt += 1;
          deadlineAtMs = rateLimitDeadlineAtMs;
        } else {
          delayMs = getRetryDelayMs(response, attempt);
          attempt += 1;
        }
        if (deadlineAtMs !== undefined && Date.now() + delayMs >= deadlineAtMs) {
          throw new HostawayError('Retry wait exceeds the request deadline.', {
            code: 'RETRY_BUDGET_EXHAUSTED',
            status: response.status,
            method: normalizedMethod,
            url,
          });
        }
        this.logger?.warn?.(
          `Retrying ${normalizedMethod} ${url} after ${delayMs}ms (status ${response.status})`
        );
        try {
          await sleep(delayMs, options.signal);
        } catch (error) {
          if (isAbortError(error)) {
            throw new HostawayError('Request aborted.', {
              code: 'ABORTED',
              method: normalizedMethod,
              url,
            });
          }
          throw error;
        }
        continue;
      }

      if (!response.ok) {
        throw createErrorFromResponse(
          response,
          responseBody,
          normalizedMethod,
          url
        );
      }

      return responseBody as T;
    }
  }

  private shouldRetryResponse(
    status: number,
    method: string,
    attempt: number,
    rateLimitAttempt: number,
    options: RequestOptions
  ): boolean {
    if (status === 429) {
      return shouldRetry(
        status,
        method,
        rateLimitAttempt,
        options.maxRateLimitRetries ?? this.maxRetries
      );
    }
    return shouldRetry(status, method, attempt, this.maxRetries);
  }

  async revokeToken(token?: string): Promise<void> {
    await this.auth.revokeToken(token);
  }

  private buildUrl(path: string, query?: Record<string, unknown> | object): string {
    const normalizedPath = path.replace(/^\/+/, '');
    const url = `${this.baseUrl.replace(/\/+$/, '')}/${normalizedPath}`;
    const queryString = buildQueryString(query);
    if (!queryString) {
      return url;
    }

    return `${url}?${queryString}`;
  }

  private async prepareHeaders(headers?: HeadersInit): Promise<Headers> {
    const resolved = new Headers(headers ?? {});
    if (!resolved.has('Accept')) {
      resolved.set('Accept', 'application/json');
    }
    if (this.userAgent && !resolved.has('User-Agent')) {
      resolved.set('User-Agent', this.userAgent);
    }
    return resolved;
  }
}

function resolveFetch(fetchOverride?: FetchLike): FetchLike {
  if (fetchOverride) {
    return fetchOverride;
  }
  if (typeof globalThis.fetch === 'function') {
    return globalThis.fetch.bind(globalThis);
  }
  throw new HostawayError(
    'Fetch is not available. Provide a fetch implementation via client options.'
  );
}

function prepareBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }

  if (isBodyInit(body)) {
    return body;
  }

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return JSON.stringify(body);
}

function isBodyInit(body: unknown): body is BodyInit {
  if (typeof body === 'string') {
    return true;
  }
  if (typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer) {
    return true;
  }
  if (typeof Blob !== 'undefined' && body instanceof Blob) {
    return true;
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return true;
  }
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
    return true;
  }
  if (typeof Uint8Array !== 'undefined' && body instanceof Uint8Array) {
    return true;
  }
  return false;
}

function buildQueryString(params?: Record<string, unknown> | object): string {
  if (!params) {
    return '';
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params as Record<string, unknown>)) {
    if (value === undefined) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined) {
          continue;
        }
        search.append(key, serializeQueryValue(item));
      }
      continue;
    }

    if (value instanceof Date) {
      search.set(key, value.toISOString());
      continue;
    }

    search.set(key, serializeQueryValue(value));
  }
  return search.toString();
}

/** Hostaway flags are integers: `includeResources=1`, never `true`. */
function serializeQueryValue(value: unknown): string {
  if (typeof value === 'boolean') {
    return value ? '1' : '0';
  }
  return String(value);
}

function shouldRetry(
  status: number,
  method: string,
  attempt: number,
  maxRetries: number
): boolean {
  if (attempt >= maxRetries) {
    return false;
  }
  if (method !== 'GET' && method !== 'HEAD') {
    return false;
  }
  if (status === 429) {
    return true;
  }
  return status >= 500 && status < 600;
}

const RATE_LIMIT_MIN_DELAY_MS = 1_000;
const RATE_LIMIT_JITTER_MS = 250;

/**
 * Hostaway answers 429 with `X-RateLimit-Retry-After` as a unix timestamp.
 * The first retry waits until then (at least one second, since the timestamp
 * has second precision and clocks drift); each further 429 doubles the
 * previous wait, never shorter than a fresh hint, and adds jitter, as the
 * Hostaway rate-limit guide asks. Waits are bounded by the request deadline,
 * never by retrying early.
 */
function getRateLimitDelayMs(
  response: Response,
  previousDelayMs: number | undefined
): number {
  const hinted = readRateLimitHintMs(response) ?? 0;
  const base = previousDelayMs === undefined
    ? Math.max(RATE_LIMIT_MIN_DELAY_MS, hinted)
    : Math.max(previousDelayMs * 2, hinted);
  return base + Math.random() * RATE_LIMIT_JITTER_MS;
}

function readRateLimitHintMs(response: Response): number | undefined {
  const hostawayHint = response.headers.get('x-ratelimit-retry-after');
  if (hostawayHint) {
    const value = Number(hostawayHint);
    if (Number.isFinite(value)) {
      // Unix timestamp in seconds (milliseconds tolerated).
      const atMs = value > 1e12 ? value : value * 1000;
      return Math.max(0, atMs - Date.now());
    }
    const date = Date.parse(hostawayHint);
    if (!Number.isNaN(date)) {
      return Math.max(0, date - Date.now());
    }
  }
  return readRetryAfterMs(response);
}

function readRetryAfterMs(response: Response): number | undefined {
  const retryAfter = response.headers.get('retry-after');
  if (retryAfter) {
    const retrySeconds = Number(retryAfter);
    if (!Number.isNaN(retrySeconds)) {
      return Math.max(0, retrySeconds * 1000);
    }
    const retryDate = Date.parse(retryAfter);
    if (!Number.isNaN(retryDate)) {
      return Math.max(0, retryDate - Date.now());
    }
  }
  return undefined;
}

/** 5xx retries: unchanged behaviour (standard `retry-after`, else short backoff). */
function getRetryDelayMs(response: Response, attempt: number): number {
  const hinted = readRetryAfterMs(response);
  if (hinted !== undefined) {
    return hinted;
  }

  const baseDelay = 300 * 2 ** attempt;
  const maxDelay = 5_000;
  const jitter = Math.random() * 200;
  return Math.min(maxDelay, baseDelay) + jitter;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onAbort);
      reject(createAbortError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function waitForSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) {
    return promise;
  }
  if (signal.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      signal.removeEventListener('abort', onAbort);
      reject(createAbortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      }
    );
  });
}

function createAbortError(): Error {
  const error = new Error('Aborted');
  error.name = 'AbortError';
  return error;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('json')) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return text;
}

function createErrorFromResponse(
  response: Response,
  responseBody: unknown,
  method: string,
  url: string
): HostawayError {
  const bodyObject =
    responseBody && typeof responseBody === 'object'
      ? (responseBody as Record<string, unknown>)
      : undefined;

  const message =
    (bodyObject?.message as string) ||
    (bodyObject?.error as string) ||
    response.statusText ||
    'Request failed.';

  const code =
    (bodyObject?.code as string) ||
    (bodyObject?.errorCode as string) ||
    undefined;

  return new HostawayError(message, {
    status: response.status,
    code,
    details: bodyObject?.errors ?? bodyObject?.details,
    requestId: getRequestId(response.headers),
    responseBody,
    method,
    url,
  });
}

function getRequestId(headers: Headers): string | undefined {
  return (
    headers.get('x-request-id') ||
    headers.get('request-id') ||
    headers.get('x-hostaway-request-id') ||
    undefined
  );
}

function createRequestSignal(signal: AbortSignal | undefined, timeoutMs: number) {
  if (!timeoutMs && !signal) {
    return {
      signal: undefined as AbortSignal | undefined,
      cleanup: () => {},
      markTimedOut: () => false,
      wasCallerAborted: () => false,
    };
  }

  if (!timeoutMs) {
    return {
      signal,
      cleanup: () => {},
      markTimedOut: () => false,
      wasCallerAborted: () => signal?.aborted ?? false,
    };
  }

  const controller = new AbortController();
  let timedOut = false;
  let callerAborted = false;
  const onAbort = () => {
    callerAborted = true;
    controller.abort();
  };
  if (signal) {
    if (signal.aborted) {
      callerAborted = true;
      controller.abort();
    } else {
      signal.addEventListener('abort', onAbort);
    }
  }

  const timeoutId: ReturnType<typeof setTimeout> | undefined = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  return {
    signal: controller.signal,
    cleanup: () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    },
    markTimedOut: () => timedOut,
    wasCallerAborted: () => callerAborted,
  };
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'AbortError'
  );
}
