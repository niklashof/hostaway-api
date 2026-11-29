import { afterEach, describe, expect, it, vi } from 'vitest';
import { HostawayAuth } from '../src/auth.js';
import { HostawayClient } from '../src/client.js';
import { HostawayError } from '../src/errors.js';

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function jwtExpiringAt(epochSeconds: number): string {
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'RS256' })}.${encode({ exp: epochSeconds })}.signature`;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('token expiry from the JWT', () => {
  it('replaces a provider token whose exp claim has passed', async () => {
    const expired = jwtExpiringAt(Math.floor(Date.now() / 1000) - 60);
    const fresh = jwtExpiringAt(Math.floor(Date.now() / 1000) + 3600);
    const tokenProvider = {
      getToken: vi.fn().mockResolvedValueOnce(expired).mockResolvedValueOnce(fresh),
    };
    const auth = new HostawayAuth({
      baseUrl: 'https://api.test',
      fetch: vi.fn(),
      tokenProvider,
    });

    expect(await auth.getAccessToken()).toBe(expired);
    expect(await auth.getAccessToken()).toBe(fresh);
    expect(await auth.getAccessToken()).toBe(fresh);
    expect(tokenProvider.getToken).toHaveBeenCalledTimes(2);
  });

  it('keeps using an expired static token when nothing can refresh it', async () => {
    const expired = jwtExpiringAt(Math.floor(Date.now() / 1000) - 60);
    const auth = new HostawayAuth({
      baseUrl: 'https://api.test',
      fetch: vi.fn(),
      accessToken: expired,
    });

    expect(await auth.getAccessToken()).toBe(expired);
  });

  it('treats a token that is not a JWT as non-expiring', async () => {
    const tokenProvider = { getToken: vi.fn().mockResolvedValue('opaque') };
    const auth = new HostawayAuth({
      baseUrl: 'https://api.test',
      fetch: vi.fn(),
      tokenProvider,
    });

    await auth.getAccessToken();
    await auth.getAccessToken();
    expect(tokenProvider.getToken).toHaveBeenCalledTimes(1);
  });
});

describe('token activation delay', () => {
  it('waits one second before first use of a newly issued token', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ access_token: 'new', expires_in: 100 }));
    const auth = new HostawayAuth({
      baseUrl: 'https://api.test',
      fetch: fetchMock,
      clientId: '1',
      clientSecret: 'secret',
    });

    let resolved = false;
    const pending = auth.getAccessToken().then((token) => {
      resolved = true;
      return token;
    });

    await vi.advanceTimersByTimeAsync(900);
    expect(resolved).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    expect(await pending).toBe('new');
  });

  it('can be disabled', async () => {
    const auth = new HostawayAuth({
      baseUrl: 'https://api.test',
      fetch: vi
        .fn()
        .mockResolvedValue(jsonResponse({ access_token: 'new', expires_in: 100 })),
      clientId: '1',
      clientSecret: 'secret',
      tokenActivationDelayMs: 0,
    });

    expect(await auth.getAccessToken()).toBe('new');
  });
});

describe('403 from an expired or revoked token', () => {
  function createClient(fetchMock: ReturnType<typeof vi.fn>, getToken: ReturnType<typeof vi.fn>) {
    return new HostawayClient({
      baseUrl: 'https://api.test',
      fetch: fetchMock,
      tokenProvider: { getToken },
      timeoutMs: 0,
    });
  }

  it('refreshes the token once and repeats the request', async () => {
    const getToken = vi.fn().mockResolvedValueOnce('old').mockResolvedValueOnce('new');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ status: 'fail' }, { status: 403 }))
      .mockResolvedValueOnce(jsonResponse({ status: 'success', result: [] }));
    const client = createClient(fetchMock, getToken);

    await expect(client.request('POST', '/tasks', { body: { title: 'x' } })).resolves.toEqual({
      status: 'success',
      result: [],
    });

    expect(getToken).toHaveBeenCalledTimes(2);
    const secondHeaders = fetchMock.mock.calls[1][1].headers as Headers;
    expect(secondHeaders.get('Authorization')).toBe('Bearer new');
  });

  it('does not request another token for further 403s within the cooldown', async () => {
    const getToken = vi.fn().mockResolvedValue('token');
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        jsonResponse({ status: 'fail', message: 'Forbidden' }, { status: 403 })
      );
    const client = createClient(fetchMock, getToken);

    await expect(client.request('GET', '/listings/1')).rejects.toMatchObject({
      status: 403,
      message: 'Forbidden',
    });
    await expect(client.request('GET', '/listings/1')).rejects.toBeInstanceOf(HostawayError);

    // First 403: one refresh and one repeat. Second 403: neither.
    expect(getToken).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('allows a new 403 refresh after the cooldown', async () => {
    vi.useFakeTimers();
    const getToken = vi.fn().mockResolvedValue('token');
    const fetchMock = vi
      .fn()
      .mockImplementation(() => jsonResponse({ status: 'fail' }, { status: 403 }));
    const client = createClient(fetchMock, getToken);

    await expect(client.request('GET', '/a')).rejects.toBeInstanceOf(HostawayError);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    await expect(client.request('GET', '/a')).rejects.toBeInstanceOf(HostawayError);

    expect(getToken).toHaveBeenCalledTimes(3);
  });

  it('leaves a 403 alone when the caller supplied the Authorization header', async () => {
    const getToken = vi.fn().mockResolvedValue('token');
    const fetchMock = vi
      .fn()
      .mockImplementation(() => jsonResponse({ status: 'fail' }, { status: 403 }));
    const client = createClient(fetchMock, getToken);

    await expect(
      client.request('GET', '/a', { headers: { Authorization: 'Bearer own' } })
    ).rejects.toMatchObject({ status: 403 });

    expect(getToken).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('query flags', () => {
  it('sends booleans as 1 and 0', async () => {
    const fetchMock = vi.fn().mockImplementation(() => jsonResponse({ status: 'success' }));
    const client = new HostawayClient({
      baseUrl: 'https://api.test',
      fetch: fetchMock,
      accessToken: 'token',
      includeResources: true,
      timeoutMs: 0,
    });

    await client.request('GET', '/sample', { query: { isArchived: false, ids: [1, true] } });

    const parsed = new URL(fetchMock.mock.calls[0][0] as string);
    expect(parsed.searchParams.get('includeResources')).toBe('1');
    expect(parsed.searchParams.get('isArchived')).toBe('0');
    expect(parsed.searchParams.getAll('ids')).toEqual(['1', '1']);
  });
});
