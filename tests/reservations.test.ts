import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { ReservationPaymentCardsResource } from '../src/resources/payment-cards.js';
import { ReservationsResource } from '../src/resources/reservations.js';
import type { ISODateString } from '../src/types/common.js';
import {
  RESERVATION_CHANNEL_IDS,
  RESERVATION_CREATE_CHANNEL_IDS,
} from '../src/types/reservations.js';
import type {
  Reservation,
  ReservationProtectionProvider,
} from '../src/types/reservations.js';

function jsonResponse(body: Record<string, unknown>, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function setup(clientOptions: { includeResources?: boolean } = {}) {
  const fetchMock = vi
    .fn()
    .mockImplementation(() => jsonResponse({ status: 'success' }, { status: 200 }));
  const client = new HostawayClient({
    baseUrl: 'https://api.test',
    fetch: fetchMock,
    accessToken: 'token-1',
    timeoutMs: 0,
    ...clientOptions,
  });
  const lastCall = () => {
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    return {
      parsed: new URL(url as string),
      init: init as RequestInit,
      body: init?.body ? JSON.parse(init.body as string) : undefined,
    };
  };
  return {
    fetchMock,
    reservations: new ReservationsResource(client),
    paymentCards: new ReservationPaymentCardsResource(client),
    lastCall,
  };
}

describe('ReservationsResource list', () => {
  it('sends no query without params', async () => {
    const { reservations, lastCall } = setup();
    await reservations.list();
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations');
    expect(parsed.search).toBe('');
    expect(init.method).toBe('GET');
  });

  it('keeps the afterId cursor, existing filters and the sortOrder/order pair', async () => {
    const { reservations, lastCall } = setup();
    await reservations.list({
      limit: 100,
      afterId: 12345,
      sortOrder: 'updatedOn',
      channelId: 2005,
      listingId: 7,
      arrivalStartDate: '2026-01-01' as ISODateString,
      arrivalEndDate: '2026-01-31' as ISODateString,
      departureStartDate: '2026-01-02' as ISODateString,
      departureEndDate: '2026-02-01' as ISODateString,
      hasUnreadConversationMessages: 1,
    });
    const { parsed, init } = lastCall();
    const q = parsed.searchParams;
    expect(parsed.pathname).toBe('/reservations');
    expect(init.method).toBe('GET');
    expect(q.get('limit')).toBe('100');
    expect(q.get('afterId')).toBe('12345');
    expect(q.has('offset')).toBe(false);
    expect(q.get('sortOrder')).toBe('updatedOn');
    expect(q.get('order')).toBe('updatedOn');
    expect(q.get('channelId')).toBe('2005');
    expect(q.get('listingId')).toBe('7');
    expect(q.get('arrivalStartDate')).toBe('2026-01-01');
    expect(q.get('arrivalEndDate')).toBe('2026-01-31');
    expect(q.get('departureStartDate')).toBe('2026-01-02');
    expect(q.get('departureEndDate')).toBe('2026-02-01');
    expect(q.get('hasUnreadConversationMessages')).toBe('1');
  });

  it('sends the filters added to the reference', async () => {
    const { reservations, lastCall } = setup();
    await reservations.list({
      dateType: 'cancellation',
      endDate: '2026-06-30' as ISODateString,
      assigneeUserId: 4,
      match: 'Peterson',
      isStarred: 1,
      isArchived: 0,
      isPinned: 1,
      customerUserId: 'cu-1',
      includeResources: true,
      includeCancellationPolicy: true,
      latestActivityStart: '2026-05-01' as ISODateString,
      latestActivityEnd: '2026-05-31' as ISODateString,
      reservationAgreement: 'signed',
      guestEmail: 'mail@test.com',
    });
    const q = lastCall().parsed.searchParams;
    expect(q.get('dateType')).toBe('cancellation');
    expect(q.has('startDate')).toBe(false);
    expect(q.get('endDate')).toBe('2026-06-30');
    expect(q.get('assigneeUserId')).toBe('4');
    expect(q.get('match')).toBe('Peterson');
    expect(q.get('isStarred')).toBe('1');
    expect(q.get('isArchived')).toBe('0');
    expect(q.get('isPinned')).toBe('1');
    expect(q.get('customerUserId')).toBe('cu-1');
    expect(q.get('includeResources')).toBe('1');
    expect(q.get('includeCancellationPolicy')).toBe('1');
    expect(q.get('latestActivityStart')).toBe('2026-05-01');
    expect(q.get('latestActivityEnd')).toBe('2026-05-31');
    expect(q.get('reservationAgreement')).toBe('signed');
    expect(q.get('guestEmail')).toBe('mail@test.com');
    expect(q.has('order')).toBe(false);
  });

  it('sends a one-sided startDate and false flags as 0', async () => {
    const { reservations, lastCall } = setup();
    await reservations.list({
      dateType: 'arrival',
      startDate: '2026-01-01' as ISODateString,
      includeResources: false,
      includeCancellationPolicy: false,
    });
    const q = lastCall().parsed.searchParams;
    expect(q.get('dateType')).toBe('arrival');
    expect(q.get('startDate')).toBe('2026-01-01');
    expect(q.has('endDate')).toBe(false);
    expect(q.get('includeResources')).toBe('0');
    expect(q.get('includeCancellationPolicy')).toBe('0');
  });

  it('passes the abort signal to list, with and without params', async () => {
    const { reservations, fetchMock } = setup();
    const controller = new AbortController();
    controller.abort();
    await expect(
      reservations.list({ limit: 1 }, { signal: controller.signal })
    ).rejects.toMatchObject({ code: 'ABORTED' });
    await expect(
      reservations.list(undefined, { signal: controller.signal })
    ).rejects.toMatchObject({ code: 'ABORTED' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('ReservationsResource read endpoints', () => {
  it('gets a reservation', async () => {
    const { reservations, lastCall } = setup();
    await reservations.get('res/77');
    let { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations/res%2F77');
    expect(parsed.search).toBe('');
    expect(init.method).toBe('GET');

    await reservations.get(13, { includeResources: true });
    ({ parsed, init } = lastCall());
    expect(parsed.pathname).toBe('/reservations/13');
    expect(parsed.searchParams.get('includeResources')).toBe('1');
    expect(init.method).toBe('GET');
  });

  it('passes the abort signal to get', async () => {
    const { reservations, fetchMock } = setup();
    const controller = new AbortController();
    controller.abort();
    await expect(
      reservations.get(13, { signal: controller.signal })
    ).rejects.toMatchObject({ code: 'ABORTED' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lists reservation logs with limit and offset', async () => {
    const { reservations, lastCall } = setup();
    await reservations.listLogs(13, { limit: 500, offset: 1000 });
    let { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations/13/logs');
    expect(parsed.searchParams.get('limit')).toBe('500');
    expect(parsed.searchParams.get('offset')).toBe('1000');
    expect(init.method).toBe('GET');

    await reservations.listLogs(13);
    ({ parsed, init } = lastCall());
    expect(parsed.pathname).toBe('/reservations/13/logs');
    expect(parsed.search).toBe('');
  });

  it('lists payment methods', async () => {
    const { reservations, lastCall } = setup();
    await reservations.listPaymentMethods();
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations/paymentMethods');
    expect(init.method).toBe('GET');
  });

  it('gets the rental agreement', async () => {
    const { reservations, lastCall } = setup();
    await reservations.getRentalAgreement(13);
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations/13/rentalAgreement');
    expect(init.method).toBe('GET');
  });
});

describe('ReservationsResource write endpoints', () => {
  it('creates with forceOverbooking, validatePaymentMethod and provider', async () => {
    const { reservations, lastCall } = setup();
    await reservations.create(
      {
        channelId: 2000,
        listingMapId: 3,
        arrivalDate: '2026-02-10' as ISODateString,
        departureDate: '2026-02-11' as ISODateString,
        guestName: 'Ada',
        numberOfGuests: 2,
        couponName: 'WELCOME',
        customFieldValues: [{ customFieldId: 167, value: 'one' }],
        financeField: [
          {
            type: 'price',
            name: 'baseRate',
            title: 'Base rate',
            alias: null,
            value: 100,
            total: 100,
            isIncludedInTotalPrice: 1,
            isOverriddenByUser: 0,
            isMandatory: null,
            isDeleted: 0,
          },
        ],
      },
      { forceOverbooking: true, validatePaymentMethod: true, provider: 'testProvider' }
    );
    const { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/reservations');
    expect(parsed.searchParams.get('forceOverbooking')).toBe('1');
    expect(parsed.searchParams.get('validatePaymentMethod')).toBe('1');
    expect(parsed.searchParams.get('provider')).toBe('testProvider');
    expect(init.method).toBe('POST');
    expect(body).toMatchObject({
      channelId: 2000,
      listingMapId: 3,
      guestName: 'Ada',
      numberOfGuests: 2,
      couponName: 'WELCOME',
      customFieldValues: [{ customFieldId: 167, value: 'one' }],
    });
    expect(body.financeField[0]).toMatchObject({ name: 'baseRate', total: 100 });
  });

  it('creates without query when no option is set', async () => {
    const { reservations, lastCall } = setup();
    await reservations.create({
      listingMapId: 3,
      arrivalDate: '2026-02-10' as ISODateString,
      departureDate: '2026-02-11' as ISODateString,
    });
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations');
    expect(parsed.search).toBe('');
    expect(init.method).toBe('POST');
  });

  it('updates with forceOverbooking and passes the abort signal', async () => {
    const { reservations, lastCall, fetchMock } = setup();
    await reservations.update(
      44,
      { guestName: 'Grace', customFieldValues: [{ customFieldId: 1, value: 'x' }] },
      { forceOverbooking: true }
    );
    const { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/reservations/44');
    expect(parsed.searchParams.get('forceOverbooking')).toBe('1');
    expect(init.method).toBe('PUT');
    expect(body).toEqual({
      guestName: 'Grace',
      customFieldValues: [{ customFieldId: 1, value: 'x' }],
    });

    await reservations.update(44, { doorCode: '1234' } as Record<string, unknown>);
    expect(lastCall().parsed.search).toBe('');

    fetchMock.mockClear();
    const controller = new AbortController();
    controller.abort();
    await expect(
      reservations.update(44, { guestName: 'Grace' }, { signal: controller.signal })
    ).rejects.toMatchObject({ code: 'ABORTED' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('cancels with cancelledBy in the body', async () => {
    const { reservations, lastCall } = setup();
    await reservations.cancel(117243, { cancelledBy: 'guest' });
    const { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/reservations/117243/statuses/cancelled');
    expect(init.method).toBe('PUT');
    expect(body).toEqual({ cancelledBy: 'guest' });
  });

  it('cancels a booking.com reservation due to an invalid credit card', async () => {
    const { reservations, lastCall } = setup();
    await reservations.cancelDueToInvalidCreditCard(117243);
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe(
      '/reservations/117243/statuses/cancelledDueToInvalidCreditCard'
    );
    expect(init.method).toBe('DELETE');
    expect(init.body).toBeUndefined();
  });

  it('reports a no-show with and without waivedFees', async () => {
    const { reservations, lastCall } = setup();
    await reservations.reportNoShow(117243, { waivedFees: true });
    let { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/reservations/117243/statuses/noShow');
    expect(init.method).toBe('PUT');
    expect(body).toEqual({ waivedFees: true });

    await reservations.reportNoShow(117243);
    ({ parsed, init, body } = lastCall());
    expect(parsed.pathname).toBe('/reservations/117243/statuses/noShow');
    expect(init.method).toBe('PUT');
    expect(body).toBeUndefined();
  });

  it('keeps updateStatus working, optionally with a body', async () => {
    const { reservations, lastCall } = setup();
    await reservations.updateStatus(44, 'cancelled');
    let { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/reservations/44/statuses/cancelled');
    expect(init.method).toBe('PUT');
    expect(body).toBeUndefined();

    await reservations.updateStatus(44, 'cancelled', { cancelledBy: 'host' });
    ({ parsed, init, body } = lastCall());
    expect(parsed.pathname).toBe('/reservations/44/statuses/cancelled');
    expect(body).toEqual({ cancelledBy: 'host' });
  });

  it('deletes a reservation', async () => {
    const { reservations, lastCall } = setup();
    await reservations.delete(99);
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/reservations/99');
    expect(init.method).toBe('DELETE');
  });
});

describe('ReservationPaymentCardsResource', () => {
  it('adds a credit card', async () => {
    const { paymentCards, lastCall } = setup();
    const card = {
      ccName: 'Test Holder',
      ccNumber: '4242424242424242',
      ccExpirationYear: '2030',
      ccExpirationMonth: '12',
      ccCvc: '345',
      isDefault: 1,
    };
    await paymentCards.add(154242, card);
    const { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/paymentCards/154242');
    expect(init.method).toBe('POST');
    expect(body).toEqual(card);
  });

  it('adds a payment method id', async () => {
    const { paymentCards, lastCall } = setup();
    await paymentCards.addPaymentMethodId(154242, { paymentMethodId: 'pm_test' });
    const { parsed, init, body } = lastCall();
    expect(parsed.pathname).toBe('/paymentCards/154242/addPaymentMethodId');
    expect(init.method).toBe('POST');
    expect(body).toEqual({ paymentMethodId: 'pm_test' });
  });

  it('sets the default payment card', async () => {
    const { paymentCards, lastCall } = setup();
    await paymentCards.setDefault(154242, 622);
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/paymentCards/154242/defaultPaymentMethod/622');
    expect(init.method).toBe('PUT');
    expect(init.body).toBeUndefined();
  });

  it('reports an invalid card', async () => {
    const { paymentCards, lastCall } = setup();
    await paymentCards.reportInvalidCard(123455);
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/paymentCards/123455/reportInvalidCard');
    expect(init.method).toBe('PUT');
  });
});

describe('reservation types', () => {
  it('exposes the channel ids accepted on create', () => {
    expect([...RESERVATION_CREATE_CHANNEL_IDS]).toEqual([2000, 2002, 2020]);
    expect(RESERVATION_CREATE_CHANNEL_IDS).not.toContain(
      RESERVATION_CHANNEL_IDS.wordpress
    );
  });

  it('discriminates protectionProviders by provider', () => {
    const reservation: Reservation = {
      id: 13,
      protectionProviders: [
        {
          provider: 'truvi',
          status: 'flagged',
          pricingBasis: 'per_night',
          flaggedReason: 'Invalid phone',
          errorCode: null,
          notSentReason: null,
        },
        { provider: 'safely', status: 'accepted', policyId: 'P-6', policy: null },
      ],
    };
    const describeProvider = (entry: ReservationProtectionProvider): string =>
      entry.provider === 'truvi'
        ? `truvi:${entry.pricingBasis}`
        : `safely:${entry.policyId}`;
    expect(reservation.protectionProviders?.map(describeProvider)).toEqual([
      'truvi:per_night',
      'safely:P-6',
    ]);
  });
});
