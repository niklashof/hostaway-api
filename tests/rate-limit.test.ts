import { HostawayClient } from '../src/index.js'
import { afterEach, describe, expect, it, vi } from 'vitest'

function rateLimited(headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ status: 'fail', message: 'Too many requests' }), {
    status: 429,
    headers: { 'Content-Type': 'application/json', ...headers }
  })
}

function ok(): Response {
  return new Response(JSON.stringify({ status: 'success', result: [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  })
}

function createClient(fetchMock: ReturnType<typeof vi.fn>, maxRetries = 2) {
  return new HostawayClient({
    baseUrl: 'https://hostaway.example/v1',
    accessToken: 'synthetic-token',
    fetch: fetchMock,
    maxRetries
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Hostaway client 429 handling', () => {
  it('waits until the X-RateLimit-Retry-After unix timestamp before retrying', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const retryAt = Math.floor(Date.parse('2026-11-20T10:00:07.000Z') / 1000)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(retryAt) }))
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/listings/1/calendar')
    await vi.advanceTimersByTimeAsync(6_900)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(200)
    await expect(pending).resolves.toEqual({ status: 'success', result: [] })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('doubles the wait and adds jitter on a second 429', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const retryAt = Math.floor(Date.parse('2026-11-20T10:00:02.000Z') / 1000)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(retryAt) }))
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/listings/1/calendar')
    // first wait: 2 s from the header + 0.5 * 250 ms jitter
    await vi.advanceTimersByTimeAsync(2_125)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    // second wait: previous wait doubled (2 * 2125 ms) + jitter = 4375 ms
    await vi.advanceTimersByTimeAsync(4_300)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(200)
    await expect(pending).resolves.toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('still understands a standard retry-after header in seconds', async () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'retry-after': '3' }))
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/listings/1/calendar')
    await vi.advanceTimersByTimeAsync(2_999)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await expect(pending).resolves.toBeTruthy()
  })

  it('honours a per-request rate-limit retry count', async () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const fetchMock = vi.fn().mockImplementation(async () => rateLimited())
    const client = createClient(fetchMock, 0)

    const pending = client.request('GET', '/x', { maxRateLimitRetries: 3 })
    const rejected = expect(pending).rejects.toMatchObject({ status: 429 })
    await vi.advanceTimersByTimeAsync(120_000)
    await rejected
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })

  it('does not sleep past a request deadline and reports the exhausted budget', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    const retryAt = Math.floor(Date.parse('2026-11-20T10:01:00.000Z') / 1000)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(retryAt) }))
    const client = createClient(fetchMock)

    await expect(client.request('GET', '/x', { deadlineAtMs: Date.now() + 5_000 }))
      .rejects.toMatchObject({ code: 'RETRY_BUDGET_EXHAUSTED', status: 429 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('waits at least one second when the hint lies in the past or at the current second', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.400Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(Math.floor(Date.now() / 1000)) }))
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/x')
    await vi.advanceTimersByTimeAsync(999)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await expect(pending).resolves.toBeTruthy()
  })

  it('accepts a millisecond timestamp and prefers a later fresh hint over doubling', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(Date.parse('2026-11-20T10:00:01.500Z')) }))
      .mockImplementationOnce(async () => rateLimited({
        'X-RateLimit-Retry-After': String(Math.floor((Date.now() + 6_000) / 1000))
      }))
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/x', { deadlineAtMs: Date.now() + 60_000 })
    await vi.advanceTimersByTimeAsync(1_500)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    // doubling alone would retry after 3 s; the fresh hint (10:00:07) asks for 5.5 s
    await vi.advanceTimersByTimeAsync(5_400)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(100)
    await expect(pending).resolves.toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('without a deadline never waits beyond one 10 s rate-limit window and never retries early', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    const retryAt = Math.floor(Date.parse('2026-11-20T10:01:00.000Z') / 1000)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(rateLimited({ 'X-RateLimit-Retry-After': String(retryAt) }))
    const client = createClient(fetchMock)

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ code: 'RETRY_BUDGET_EXHAUSTED', status: 429 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('stops a rate-limit wait when the caller aborts', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn().mockResolvedValueOnce(rateLimited({ 'retry-after': '5' }))
    const client = createClient(fetchMock)
    const controller = new AbortController()

    const pending = client.request('GET', '/x', { signal: controller.signal })
    const rejected = expect(pending).rejects.toMatchObject({ code: 'ABORTED' })
    await vi.advanceTimersByTimeAsync(1_000)
    controller.abort()
    await rejected
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps the short 5xx backoff and ignores the rate-limit header there', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('{}', {
        status: 503,
        headers: { 'X-RateLimit-Retry-After': String(Math.floor(Date.now() / 1000) + 600) }
      }))
      .mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)

    const pending = client.request('GET', '/x')
    await vi.advanceTimersByTimeAsync(300)
    await expect(pending).resolves.toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('never retries a 429 for a write request', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(rateLimited())
    const client = createClient(fetchMock)

    await expect(client.request('PUT', '/listings/1/calendar', { body: {} }))
      .rejects.toMatchObject({ status: 429 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('Hostaway calendar read', () => {
  it('reads one listing calendar without guest resources and forwards request limits', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(ok())
    const client = createClient(fetchMock)
    const controller = new AbortController()

    await client.calendar.get(4242, { startDate: '2026-12-01', endDate: '2027-03-01' }, {
      signal: controller.signal,
      deadlineAtMs: Date.now() + 60_000
    })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://hostaway.example/v1/listings/4242/calendar?startDate=2026-12-01&endDate=2027-03-01')
    expect(url).not.toContain('includeResources')
    expect(init.method).toBe('GET')
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('M5: really forwards the deadline and the rate-limit retry count of a calendar read', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-20T10:00:00.000Z'))
    const hint = String(Math.floor(Date.parse('2026-11-20T10:00:30.000Z') / 1000))
    const fetchMock = vi.fn().mockImplementation(async () => rateLimited({ 'X-RateLimit-Retry-After': hint }))
    const client = createClient(fetchMock, 5)

    // Deadline 5 s ahead, hint 30 s ahead: only a forwarded deadline stops before sleeping.
    await expect(client.calendar.get(1, { startDate: '2026-12-01' } as never, { deadlineAtMs: Date.now() + 5_000 }))
      .rejects.toMatchObject({ code: 'RETRY_BUDGET_EXHAUSTED' })
    expect(fetchMock).toHaveBeenCalledTimes(1)

    // No rate-limit retries: only a forwarded count prevents the client's default of 5.
    fetchMock.mockClear()
    await expect(client.calendar.get(1, { startDate: '2026-12-01' } as never, { maxRateLimitRetries: 0 }))
      .rejects.toMatchObject({ status: 429 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
