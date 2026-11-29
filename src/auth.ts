import { HostawayError } from './errors.js';
import type { FetchLike, Logger } from './types/common.js';

export interface TokenProviderResult {
  accessToken: string;
  expiresAt?: number;
}

export interface TokenProvider {
  getToken: () => Promise<TokenProviderResult | string>;
  revokeToken?: (token: string) => Promise<void>;
}

export interface AuthOptions {
  baseUrl: string;
  clientId?: string;
  clientSecret?: string;
  accountId?: string;
  accessToken?: string;
  fetch: FetchLike;
  logger?: Logger;
  tokenProvider?: TokenProvider;
  /**
   * Wait after a token was issued via client credentials before it is used.
   * Hostaway: "The token will be valid 1 second after being returned from the
   * API." Defaults to 1000 ms.
   */
  tokenActivationDelayMs?: number;
}

const EXPIRY_SKEW_MS = 30_000;
const DEFAULT_TOKEN_ACTIVATION_DELAY_MS = 1_000;
/**
 * Hostaway answers an expired or revoked token with 403, the same status it
 * uses for ordinary rejections (for example a read-only field with an
 * unconvertible value). A 403 therefore triggers at most one token refresh per
 * cooldown, so genuine 403s cannot turn into a token request each.
 */
const FORBIDDEN_REFRESH_COOLDOWN_MS = 5 * 60_000;

export class HostawayAuth {
  private baseUrl: string;
  private clientId?: string;
  private clientSecret?: string;
  private accessToken?: string;
  private expiresAt?: number;
  private fetchFn: FetchLike;
  private logger?: Logger;
  private tokenProvider?: TokenProvider;
  private refreshPromise?: Promise<string>;
  private tokenActivationDelayMs: number;
  private usableAt = 0;
  private lastForbiddenRefreshAt?: number;
  private forbiddenRefreshPromise?: Promise<string | undefined>;

  constructor(options: AuthOptions) {
    this.baseUrl = options.baseUrl;
    this.clientId = options.clientId ?? options.accountId;
    this.clientSecret = options.clientSecret;
    this.accessToken = options.accessToken;
    this.fetchFn = options.fetch;
    this.logger = options.logger;
    this.tokenProvider = options.tokenProvider;
    this.tokenActivationDelayMs =
      options.tokenActivationDelayMs ?? DEFAULT_TOKEN_ACTIVATION_DELAY_MS;
    if (this.accessToken) {
      this.expiresAt = readJwtExpiresAt(this.accessToken);
    }
  }

  canRefresh(): boolean {
    return Boolean(this.tokenProvider || (this.clientId && this.clientSecret));
  }

  /**
   * Answers a 403 that was received with `usedToken`. Returns the token to
   * repeat the request with, or `undefined` when the 403 should be reported.
   *
   * The current token is kept until a replacement is in hand: most 403s are
   * ordinary rejections, and a failed token request must not cost a token
   * that still works.
   */
  async refreshAfterForbidden(usedToken: string): Promise<string | undefined> {
    if (!this.canRefresh()) {
      return undefined;
    }
    if (this.accessToken && this.accessToken !== usedToken) {
      // Another request already replaced the token this one was sent with.
      await this.waitUntilUsable();
      return this.accessToken;
    }
    if (!this.forbiddenRefreshPromise && this.refreshPromise) {
      // A refresh started for another reason is already under way; its token
      // is the replacement, whatever the cooldown says.
      this.forbiddenRefreshPromise = this.refreshKeepingCurrentToken().finally(
        () => {
          this.forbiddenRefreshPromise = undefined;
        }
      );
    }
    if (!this.forbiddenRefreshPromise) {
      if (
        this.lastForbiddenRefreshAt !== undefined &&
        Date.now() - this.lastForbiddenRefreshAt < FORBIDDEN_REFRESH_COOLDOWN_MS
      ) {
        return undefined;
      }
      this.lastForbiddenRefreshAt = Date.now();
      this.forbiddenRefreshPromise = this.refreshKeepingCurrentToken().finally(
        () => {
          this.forbiddenRefreshPromise = undefined;
        }
      );
    }
    const refreshed = await this.forbiddenRefreshPromise;
    if (!refreshed || refreshed === usedToken) {
      return undefined;
    }
    await this.waitUntilUsable();
    return refreshed;
  }

  private async refreshKeepingCurrentToken(): Promise<string | undefined> {
    if (!this.refreshPromise) {
      this.refreshPromise = this.resolveAccessToken().finally(() => {
        this.refreshPromise = undefined;
      });
    }
    try {
      return await this.refreshPromise;
    } catch (error) {
      this.logger?.warn?.(
        'Hostaway auth: token refresh after a 403 failed; keeping the current token.',
        error
      );
      return undefined;
    }
  }

  /**
   * Drops the cached token. With `usedToken`, only when that token is still
   * the current one, so a request that failed with an already replaced token
   * does not discard its replacement.
   */
  invalidateToken(usedToken?: string): void {
    if (usedToken !== undefined && this.accessToken !== usedToken) {
      return;
    }
    this.accessToken = undefined;
    this.expiresAt = undefined;
  }

  async getAccessToken(forceRefresh = false): Promise<string> {
    if (
      !forceRefresh &&
      this.accessToken &&
      (!this.isExpired() || !this.canRefresh())
    ) {
      await this.waitUntilUsable();
      return this.accessToken;
    }

    if (!this.refreshPromise) {
      this.refreshPromise = this.resolveAccessToken().finally(() => {
        this.refreshPromise = undefined;
      });
    }

    const token = await this.refreshPromise;
    await this.waitUntilUsable();
    return token;
  }

  private async waitUntilUsable(): Promise<void> {
    const remainingMs = this.usableAt - Date.now();
    if (remainingMs > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, remainingMs));
    }
  }

  async revokeToken(token?: string): Promise<void> {
    const tokenToRevoke = token ?? this.accessToken;
    if (!tokenToRevoke) {
      return;
    }

    if (this.tokenProvider?.revokeToken) {
      await this.tokenProvider.revokeToken(tokenToRevoke);
      this.logger?.debug?.('Hostaway auth: revoked access token via provider.');
      if (tokenToRevoke === this.accessToken) {
        this.invalidateToken();
      }
      return;
    }

    const url = `${this.baseUrl.replace(/\/+$/, '')}/accessTokens?token=${encodeURIComponent(
      tokenToRevoke
    )}`;

    const response = await this.fetchFn(url, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${tokenToRevoke}`,
        Accept: 'application/json',
      },
    });

    const body = await parseResponseBody(response);
    if (!response.ok) {
      throw createErrorFromResponse('Token revocation failed', response, body);
    }

    this.logger?.debug?.('Hostaway auth: revoked access token via API.');
    if (tokenToRevoke === this.accessToken) {
      this.invalidateToken();
    }
  }

  private async resolveAccessToken(): Promise<string> {
    if (this.tokenProvider) {
      const provided = await this.tokenProvider.getToken();
      const normalized = normalizeProviderResult(provided);
      this.accessToken = normalized.accessToken;
      // An expiry the provider states itself is taken at its word.
      this.expiresAt =
        normalized.expiresAt ??
        usableExpiresAt(readJwtExpiresAt(normalized.accessToken));
      this.logger?.debug?.('Hostaway auth: acquired access token via provider.');
      return normalized.accessToken;
    }

    if (!this.clientId || !this.clientSecret) {
      throw new HostawayError('Client credentials are required to fetch an access token.');
    }

    return this.fetchAccessToken();
  }

  private async fetchAccessToken(): Promise<string> {
    const url = `${this.baseUrl.replace(/\/+$/, '')}/accessTokens`;
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.clientId ?? '',
      client_secret: this.clientSecret ?? '',
      scope: 'general',
    });

    const response = await this.fetchFn(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body,
    });

    const responseBody = await parseResponseBody(response);

    if (!response.ok) {
      throw createErrorFromResponse('Token request failed', response, responseBody);
    }

    if (!responseBody || typeof responseBody !== 'object') {
      throw new HostawayError('Token response was not valid JSON.');
    }

    const token = readTokenFromBody(responseBody as Record<string, unknown>);
    if (!token) {
      throw new HostawayError('Token response did not include access_token.');
    }

    this.accessToken = token;
    this.expiresAt =
      resolveExpiresAt(responseBody as Record<string, unknown>) ??
      readJwtExpiresAt(token);
    this.usableAt = Date.now() + this.tokenActivationDelayMs;
    this.logger?.debug?.(
      'Hostaway auth: acquired access token via client credentials.'
    );

    return token;
  }

  private isExpired(): boolean {
    if (!this.expiresAt) {
      return false;
    }
    return Date.now() >= this.expiresAt - EXPIRY_SKEW_MS;
  }
}

function normalizeProviderResult(
  result: TokenProviderResult | string
): TokenProviderResult {
  if (typeof result === 'string') {
    return { accessToken: result };
  }
  return result;
}

function readTokenFromBody(body: Record<string, unknown>): string | undefined {
  const token = body.access_token ?? body.accessToken;
  if (typeof token === 'string') {
    return token;
  }
  return undefined;
}

/**
 * Hostaway access tokens are JWTs valid for 24 months. Reading `exp` lets a
 * stored token be replaced before the API starts rejecting it.
 */
function readJwtExpiresAt(token: string): number | undefined {
  const payload = token.split('.')[1];
  if (!payload) {
    return undefined;
  }
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const claims = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof claims.exp === 'number' ? claims.exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}

/**
 * A provider that hands out a JWT already inside the expiry margin would
 * otherwise be asked again on every request; such a token is used as is and
 * left to the API.
 */
function usableExpiresAt(expiresAt: number | undefined): number | undefined {
  return expiresAt !== undefined && expiresAt - EXPIRY_SKEW_MS > Date.now()
    ? expiresAt
    : undefined;
}

function resolveExpiresAt(body: Record<string, unknown>): number | undefined {
  const expiresAt = body.expires_at;
  if (typeof expiresAt === 'number') {
    return expiresAt > 1_000_000_000_000 ? expiresAt : expiresAt * 1000;
  }
  if (typeof expiresAt === 'string') {
    const parsed = Date.parse(expiresAt);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  const expiresIn = body.expires_in;
  if (typeof expiresIn === 'number') {
    return Date.now() + expiresIn * 1000;
  }

  return undefined;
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
  fallbackMessage: string,
  response: Response,
  responseBody: unknown
): HostawayError {
  const bodyObject =
    responseBody && typeof responseBody === 'object'
      ? (responseBody as Record<string, unknown>)
      : undefined;

  const message =
    (bodyObject?.message as string) ||
    (bodyObject?.error as string) ||
    response.statusText ||
    fallbackMessage;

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
