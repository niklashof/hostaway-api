import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { GuestPaymentsResource } from '../src/resources/guest-payments.js';
import { ReviewsResource } from '../src/resources/reviews.js';
import { UserGroupsResource, UsersResource } from '../src/resources/users.js';
import type { ISODateString, ISODateTimeString } from '../src/types/common.js';

function jsonResponse(body: Record<string, unknown>, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function createClient(fetchMock: ReturnType<typeof vi.fn>, includeResources?: boolean) {
  return new HostawayClient({
    baseUrl: 'https://api.test',
    fetch: fetchMock,
    accessToken: 'token-1',
    timeoutMs: 0,
    includeResources,
  });
}

function okFetch() {
  return vi.fn().mockImplementation(() => jsonResponse({ ok: true }, { status: 200 }));
}

function lastCall(fetchMock: ReturnType<typeof vi.fn>) {
  const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  return { parsed: new URL(url as string), init: init as RequestInit };
}

describe('ReviewsResource', () => {
  it('lists reviews with array filters in bracket form', async () => {
    const fetchMock = okFetch();
    const reviews = new ReviewsResource(createClient(fetchMock));

    await reviews.list({
      listingMapIds: [40160, 40161],
      channelReservationIds: ['HM1', 'HM2'],
      channelIds: [2005],
      statuses: ['published', 'submitted'],
      listingInternalNames: ['A 1'],
      listingExternalNames: ['Cozy'],
      tags: [7, 8],
      type: 'guest-to-host',
      reservationId: 9,
      guestName: 'peter',
      ratingMin: 8,
      ratingMax: 10,
      submittedAtStart: '2026-10-01 00:00:00' as ISODateTimeString,
      submittedAtEnd: '2026-10-31' as ISODateString,
      departureDateStart: '2026-09-01' as ISODateString,
      departureDateEnd: '2026-09-30' as ISODateString,
      stayDateStart: '2026-09-01' as ISODateString,
      stayDateEnd: '2026-09-30' as ISODateString,
      hasHostReply: false,
      preview: true,
      sortBy: 'submittedAt',
      sortOrder: 'asc',
      limit: 500,
      offset: 500,
    });
    const { parsed, init } = lastCall(fetchMock);
    const q = parsed.searchParams;

    expect(parsed.pathname).toBe('/reviews');
    expect(init.method).toBe('GET');
    expect(q.getAll('listingMapIds[]')).toEqual(['40160', '40161']);
    expect(q.has('listingMapIds')).toBe(false);
    expect(q.getAll('channelReservationIds[]')).toEqual(['HM1', 'HM2']);
    expect(q.getAll('channelIds[]')).toEqual(['2005']);
    expect(q.getAll('statuses[]')).toEqual(['published', 'submitted']);
    expect(q.getAll('listingInternalNames[]')).toEqual(['A 1']);
    expect(q.getAll('listingExternalNames[]')).toEqual(['Cozy']);
    expect(q.getAll('tags[]')).toEqual(['7', '8']);
    expect(q.get('type')).toBe('guest-to-host');
    expect(q.get('reservationId')).toBe('9');
    expect(q.get('guestName')).toBe('peter');
    expect(q.get('ratingMin')).toBe('8');
    expect(q.get('ratingMax')).toBe('10');
    expect(q.get('submittedAtStart')).toBe('2026-10-01 00:00:00');
    expect(q.get('submittedAtEnd')).toBe('2026-10-31');
    expect(q.get('departureDateStart')).toBe('2026-09-01');
    expect(q.get('departureDateEnd')).toBe('2026-09-30');
    expect(q.get('stayDateStart')).toBe('2026-09-01');
    expect(q.get('stayDateEnd')).toBe('2026-09-30');
    expect(q.get('hasHostReply')).toBe('0');
    expect(q.get('preview')).toBe('1');
    expect(q.get('sortBy')).toBe('submittedAt');
    expect(q.get('sortOrder')).toBe('asc');
    expect(q.get('limit')).toBe('500');
    expect(q.get('offset')).toBe('500');
  });

  it('lists reviews without params and omits unset array filters', async () => {
    const fetchMock = okFetch();
    const reviews = new ReviewsResource(createClient(fetchMock));

    await reviews.list();
    expect(lastCall(fetchMock).parsed.search).toBe('');

    await reviews.list({ limit: 10 });
    expect(lastCall(fetchMock).parsed.search).toBe('?limit=10');
  });

  it('gets a review with preview', async () => {
    const fetchMock = okFetch();
    const reviews = new ReviewsResource(createClient(fetchMock));

    await reviews.get(12, { preview: true });
    let { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/reviews/12');
    expect(parsed.searchParams.get('preview')).toBe('1');
    expect(init.method).toBe('GET');

    await reviews.get('a/b');
    ({ parsed, init } = lastCall(fetchMock));
    expect(parsed.pathname).toBe('/reviews/a%2Fb');
    expect(parsed.search).toBe('');
  });

  it('responds to a review', async () => {
    const fetchMock = okFetch();
    const reviews = new ReviewsResource(createClient(fetchMock));

    await reviews.respond(12, { revieweeResponse: 'Thank you.' });
    const { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/reviews/12/respond');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ revieweeResponse: 'Thank you.' });
  });

  it('surfaces a refused response as a 403 error with the API message', async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      jsonResponse(
        { status: 'fail', message: 'You already responded to this review.' },
        { status: 403 }
      )
    );
    const reviews = new ReviewsResource(createClient(fetchMock));

    await expect(
      reviews.respond(12, { revieweeResponse: 'Again' })
    ).rejects.toMatchObject({
      status: 403,
      message: 'You already responded to this review.',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('UsersResource', () => {
  it('lists users', async () => {
    const fetchMock = okFetch();
    const users = new UsersResource(createClient(fetchMock));

    await users.list();
    const { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/users');
    expect(parsed.search).toBe('');
    expect(init.method).toBe('GET');
  });

  it('gets a user on the singular path with includeResources', async () => {
    const fetchMock = okFetch();
    const users = new UsersResource(createClient(fetchMock));

    await users.get(5, { includeResources: 1 });
    let { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/user/5');
    expect(parsed.searchParams.get('includeResources')).toBe('1');
    expect(init.method).toBe('GET');

    await users.get('a/b');
    ({ parsed, init } = lastCall(fetchMock));
    expect(parsed.pathname).toBe('/user/a%2Fb');
    expect(parsed.search).toBe('');
  });

  it('keeps an explicit includeResources over the client default', async () => {
    const fetchMock = okFetch();
    const users = new UsersResource(createClient(fetchMock, true));

    await users.get(5, { includeResources: 1 });
    expect(lastCall(fetchMock).parsed.searchParams.getAll('includeResources')).toEqual(['1']);
  });
});

describe('UserGroupsResource', () => {
  it('lists user groups', async () => {
    const fetchMock = okFetch();
    const groups = new UserGroupsResource(createClient(fetchMock));

    await groups.list();
    const { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/userGroups');
    expect(init.method).toBe('GET');
  });
});

describe('GuestPaymentsResource', () => {
  it('lists charges with every list filter in bracket form', async () => {
    const fetchMock = okFetch();
    const guestPayments = new GuestPaymentsResource(createClient(fetchMock));

    await guestPayments.listCharges({
      reservationId: 41288001,
      reservationIds: [41288001, 41288002],
      listingMapId: 40100,
      listingMapIds: [40100, 40101],
      statuses: ['paid'],
      types: ['charge', 'refund'],
      reservationStatuses: ['confirmed', 'modified'],
      channelIds: [2000, 2005],
      paymentMethods: ['credit_card', 'cash'],
      paymentProvider: 'offline',
      cardProviders: ['card'],
      cardBrand: ['visa', 'mastercard'],
      startDate: '2026-10-01' as ISODateString,
      endDate: '2026-11-29' as ISODateString,
      chargeDateStart: '2026-10-01 08:00:00' as ISODateTimeString,
      chargeDateEnd: '2026-10-02 08:00:00' as ISODateTimeString,
      refundDateStart: '2026-10-01' as ISODateString,
      refundDateEnd: '2026-10-31' as ISODateString,
      arrivalDateFrom: '2026-10-01' as ISODateString,
      arrivalDateTo: '2026-10-31' as ISODateString,
      departureDateFrom: '2026-10-02' as ISODateString,
      departureDateTo: '2026-11-01' as ISODateString,
      limit: 500,
      sortBy: 'chargeDate',
      sortOrder: 'desc',
      offset: 500,
    });
    const { parsed, init } = lastCall(fetchMock);
    const q = parsed.searchParams;

    expect(parsed.pathname).toBe('/guestPayments/charges');
    expect(init.method).toBe('GET');
    expect(q.get('reservationId')).toBe('41288001');
    expect(q.getAll('reservationIds[]')).toEqual(['41288001', '41288002']);
    expect(q.get('listingMapId')).toBe('40100');
    expect(q.getAll('listingMapIds[]')).toEqual(['40100', '40101']);
    expect(q.getAll('statuses[]')).toEqual(['paid']);
    expect(q.has('statuses')).toBe(false);
    expect(q.getAll('types[]')).toEqual(['charge', 'refund']);
    expect(q.has('types')).toBe(false);
    expect(q.getAll('reservationStatuses[]')).toEqual(['confirmed', 'modified']);
    expect(q.getAll('channelIds[]')).toEqual(['2000', '2005']);
    expect(q.getAll('paymentMethods[]')).toEqual(['credit_card', 'cash']);
    expect(q.get('paymentProvider')).toBe('offline');
    expect(q.getAll('cardProviders[]')).toEqual(['card']);
    expect(q.getAll('cardBrand[]')).toEqual(['visa', 'mastercard']);
    expect(q.get('startDate')).toBe('2026-10-01');
    expect(q.get('endDate')).toBe('2026-11-29');
    expect(q.get('chargeDateStart')).toBe('2026-10-01 08:00:00');
    expect(q.get('chargeDateEnd')).toBe('2026-10-02 08:00:00');
    expect(q.get('refundDateStart')).toBe('2026-10-01');
    expect(q.get('refundDateEnd')).toBe('2026-10-31');
    expect(q.get('arrivalDateFrom')).toBe('2026-10-01');
    expect(q.get('arrivalDateTo')).toBe('2026-10-31');
    expect(q.get('departureDateFrom')).toBe('2026-10-02');
    expect(q.get('departureDateTo')).toBe('2026-11-01');
    expect(q.get('limit')).toBe('500');
    expect(q.get('sortBy')).toBe('chargeDate');
    expect(q.get('sortOrder')).toBe('desc');
    expect(q.get('offset')).toBe('500');
  });

  it('lists charges without params and drops empty list filters', async () => {
    const fetchMock = okFetch();
    const guestPayments = new GuestPaymentsResource(createClient(fetchMock));

    await guestPayments.listCharges();
    expect(lastCall(fetchMock).parsed.search).toBe('');

    await guestPayments.listCharges({ reservationIds: [], reservationId: 7 });
    expect(lastCall(fetchMock).parsed.search).toBe('?reservationId=7');
  });

  it('gets a charge', async () => {
    const fetchMock = okFetch();
    const guestPayments = new GuestPaymentsResource(createClient(fetchMock));

    await guestPayments.getCharge(77);
    const { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/guestPayments/charges/77');
    expect(init.method).toBe('GET');
  });

  it('creates, updates and refunds an offline charge', async () => {
    const fetchMock = okFetch();
    const guestPayments = new GuestPaymentsResource(createClient(fetchMock));

    await guestPayments.createOfflineCharge(16140478, {
      title: 'My charge',
      description: 'optional',
      amount: 100,
      paymentMethod: 'cash',
      status: 'paid',
      scheduledDate: '2023-08-15 18:56:49' as ISODateTimeString,
    });
    let { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/guestPayments/charges/16140478');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      title: 'My charge',
      description: 'optional',
      amount: 100,
      paymentMethod: 'cash',
      status: 'paid',
      scheduledDate: '2023-08-15 18:56:49',
    });

    await guestPayments.updateOfflineCharge(16140478, 1, {
      title: 'My charge',
      amount: 100,
      paymentMethod: 'bank_transfer',
      status: 'cancelled',
      scheduledDate: '2023-08-15 18:56:49' as ISODateTimeString,
    });
    ({ parsed, init } = lastCall(fetchMock));
    expect(parsed.pathname).toBe('/guestPayments/charges/16140478/1');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual({
      title: 'My charge',
      amount: 100,
      paymentMethod: 'bank_transfer',
      status: 'cancelled',
      scheduledDate: '2023-08-15 18:56:49',
    });

    await guestPayments.refundOfflineCharge(16140478, 1, {
      title: 'Manual refund',
      amount: 100,
      reason: 'requested_by_customer',
      isIncludeInPriceBreakdown: 0,
    });
    ({ parsed, init } = lastCall(fetchMock));
    expect(parsed.pathname).toBe('/guestPayments/charges/16140478/1/refund');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      title: 'Manual refund',
      amount: 100,
      reason: 'requested_by_customer',
      isIncludeInPriceBreakdown: 0,
    });
  });

  it('lists auto-payment rules', async () => {
    const fetchMock = okFetch();
    const guestPayments = new GuestPaymentsResource(createClient(fetchMock));

    await guestPayments.listAutoPaymentRules();
    const { parsed, init } = lastCall(fetchMock);
    expect(parsed.pathname).toBe('/guestPayments/autoPayment');
    expect(init.method).toBe('GET');
  });
});
