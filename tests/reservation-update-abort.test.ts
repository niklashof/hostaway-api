import { HostawayClient } from '../src/index.js'
import { afterEach, describe, expect, it, vi } from 'vitest'

const DELIVERY_BUDGET_MS = 20_000

afterEach(() => {
  vi.useRealTimers()
})

describe('Hostaway reservation update abort contract', () => {
  it('aborts a provider PUT before a delayed 25-30 second response can complete', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const rejectAborted = () => {
          const error = new Error('Aborted')
          error.name = 'AbortError'
          reject(error)
        }
        init?.signal?.addEventListener('abort', rejectAborted, { once: true })
      }))
    const client = new HostawayClient({
      baseUrl: 'https://hostaway.example/v1',
      accessToken: 'synthetic-token',
      fetch: fetchMock
    })
    const controller = new AbortController()
    setTimeout(() => controller.abort(), DELIVERY_BUDGET_MS)

    const update = client.reservations.update(7001, {
      customFieldValues: [{ customFieldId: 92955, value: 'https://portal.example/s/token' }]
    }, { signal: controller.signal })
    const rejected = expect(update).rejects.toMatchObject({ code: 'ABORTED' })

    await vi.advanceTimersByTimeAsync(DELIVERY_BUDGET_MS)
    await rejected

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps an auth retry inside the same caller budget', async () => {
    vi.useFakeTimers()
    const tokenProvider = {
      getToken: vi.fn()
        .mockResolvedValueOnce('synthetic-token-1')
        .mockImplementationOnce(() => new Promise<string>(() => {}))
    }
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('', { status: 401 })
    )
    const client = new HostawayClient({
      baseUrl: 'https://hostaway.example/v1',
      tokenProvider,
      fetch: fetchMock
    })
    const controller = new AbortController()
    setTimeout(() => controller.abort(), DELIVERY_BUDGET_MS)

    const update = client.reservations.update(7001, {
      customFieldValues: [{ customFieldId: 92955, value: 'https://portal.example/s/token' }]
    }, { signal: controller.signal })
    const rejected = expect(update).rejects.toMatchObject({ code: 'ABORTED' })

    await vi.advanceTimersByTimeAsync(DELIVERY_BUDGET_MS)
    await rejected

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(tokenProvider.getToken).toHaveBeenCalledTimes(2)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps caller abort active while a successful response body is still pending', async () => {
    vi.useFakeTimers()
    const response = createHangingResponse()
    const fetchMock = vi.fn().mockResolvedValue(response.value)
    const client = new HostawayClient({
      baseUrl: 'https://hostaway.example/v1',
      accessToken: 'synthetic-token',
      fetch: fetchMock
    })
    const controller = new AbortController()
    setTimeout(() => controller.abort(), DELIVERY_BUDGET_MS)

    const update = client.reservations.update(7001, {
      customFieldValues: [{ customFieldId: 92955, value: 'https://portal.example/s/token' }]
    }, { signal: controller.signal })
    const rejected = expect(update).rejects.toMatchObject({ code: 'ABORTED' })

    await vi.advanceTimersByTimeAsync(DELIVERY_BUDGET_MS)
    await rejected

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(response.text).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps the client timeout active while a successful response body is still pending', async () => {
    vi.useFakeTimers()
    const response = createHangingResponse()
    const fetchMock = vi.fn().mockResolvedValue(response.value)
    const client = new HostawayClient({
      baseUrl: 'https://hostaway.example/v1',
      accessToken: 'synthetic-token',
      fetch: fetchMock,
      timeoutMs: 5_000
    })

    const update = client.reservations.update(7001, {
      customFieldValues: [{ customFieldId: 92955, value: 'https://portal.example/s/token' }]
    })
    const rejected = expect(update).rejects.toMatchObject({ code: 'TIMEOUT' })

    await vi.advanceTimersByTimeAsync(5_000)
    await rejected

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(response.text).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})

function createHangingResponse() {
  const text = vi.fn(() => new Promise<string>(() => {}))
  return {
    text,
    value: {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'application/json' }),
      text
    } as Response
  }
}
