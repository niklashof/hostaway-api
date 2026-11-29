import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { CalendarResource } from '../src/resources/calendar.js';
import { ConversationsResource } from '../src/resources/conversations.js';
import { CouponsResource } from '../src/resources/coupons.js';
import { LogsResource } from '../src/resources/logs.js';
import { MessageTemplatesResource } from '../src/resources/message-templates.js';
import { TasksResource } from '../src/resources/tasks.js';
import { WebhooksResource } from '../src/resources/webhooks.js';
import type { ISODateString } from '../src/types/common.js';
import {
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_SOURCE_IP_ADDRESSES,
} from '../src/types/webhooks.js';

function jsonResponse(body: Record<string, unknown>, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function setup() {
  const fetchMock = vi
    .fn()
    .mockImplementation(() => jsonResponse({ status: 'success' }, { status: 200 }));
  const client = new HostawayClient({
    baseUrl: 'https://api.test',
    fetch: fetchMock,
    accessToken: 'token-1',
    timeoutMs: 0,
  });
  const lastCall = () => {
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    const parsed = new URL(url as string);
    const rawBody = (init as RequestInit | undefined)?.body;
    return {
      method: (init as RequestInit | undefined)?.method,
      pathname: parsed.pathname,
      query: parsed.searchParams,
      body: typeof rawBody === 'string' ? JSON.parse(rawBody) : undefined,
    };
  };
  return { client, lastCall };
}

describe('ConversationsResource', () => {
  it('lists conversations and conversations of a reservation', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.list({ reservationId: 10, limit: 2, offset: 4 });
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/conversations');
    expect(call.query.get('reservationId')).toBe('10');
    expect(call.query.get('limit')).toBe('2');
    expect(call.query.get('offset')).toBe('4');

    await conversations.listForReservation('res/2');
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/reservations/res%2F2/conversations');
  });

  it('gets a conversation with and without includeResources', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.get(1406);
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/conversations/1406');
    expect(call.query.has('includeResources')).toBe(false);

    await conversations.get(1406, { includeResources: true });
    call = lastCall();
    expect(call.query.get('includeResources')).toBe('1');
  });

  it('lists messages with paging and includeScheduledMessages as 1/0', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.listMessages(55);
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/conversations/55/messages');
    expect([...call.query.keys()]).toEqual([]);

    await conversations.listMessages(55, {
      limit: 20,
      offset: 40,
      includeScheduledMessages: true,
    });
    call = lastCall();
    expect(call.query.get('limit')).toBe('20');
    expect(call.query.get('offset')).toBe('40');
    expect(call.query.get('includeScheduledMessages')).toBe('1');

    await conversations.listMessages(55, { includeScheduledMessages: false });
    expect(lastCall().query.get('includeScheduledMessages')).toBe('0');

    await conversations.listMessages(55, { includeScheduledMessages: 1 });
    expect(lastCall().query.get('includeScheduledMessages')).toBe('1');

    await conversations.listMessages(55, { limit: 5 });
    expect(lastCall().query.has('includeScheduledMessages')).toBe(false);
  });

  it('gets a single message', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.getMessage('conv/alpha', 'msg/1');
    const call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/conversations/conv%2Falpha/messages/msg%2F1');
  });

  it('sends body and communicationType', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.createMessage(1406, {
      body: 'hello guest',
      communicationType: 'channel',
    });
    const call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/conversations/1406/messages');
    expect(call.body).toEqual({
      body: 'hello guest',
      communicationType: 'channel',
    });
  });

  it('sends a legacy message field as body', async () => {
    const { client, lastCall } = setup();
    const conversations = new ConversationsResource(client);

    await conversations.createMessage(55, { message: 'Hello there' });
    expect(lastCall().body).toEqual({ body: 'Hello there' });

    await conversations.createMessage(55, { message: 'old', body: 'new' });
    expect(lastCall().body).toEqual({ body: 'new' });

    await conversations.createMessage(55, { message: 'Hi', templateId: 9 });
    expect(lastCall().body).toEqual({ body: 'Hi' });
  });
});

describe('MessageTemplatesResource', () => {
  it('lists and gets message templates', async () => {
    const { client, lastCall } = setup();
    const templates = new MessageTemplatesResource(client);

    await templates.list();
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/messageTemplates');
    expect([...call.query.keys()]).toEqual([]);

    await templates.list({
      messageTemplateGroupId: 1,
      channelId: 2000,
      listingMapId: 40160,
      reservationId: 2,
    });
    call = lastCall();
    expect(call.query.get('messageTemplateGroupId')).toBe('1');
    expect(call.query.get('channelId')).toBe('2000');
    expect(call.query.get('listingMapId')).toBe('40160');
    expect(call.query.get('reservationId')).toBe('2');

    await templates.get('tpl/2');
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/messageTemplates/tpl%2F2');
  });

  it('reads templates with filled placeholders for a reservation', async () => {
    const { client, lastCall } = setup();
    const templates = new MessageTemplatesResource(client);

    await templates.listForReservation(2);
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/reservations/2/messageTemplates');

    await templates.getForReservation('res/2', 'tpl/3');
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/reservations/res%2F2/messageTemplates/tpl%2F3');
  });
});

describe('CalendarResource', () => {
  it('sends a plain calendar read with the date range only', async () => {
    const { client, lastCall } = setup();
    const calendar = new CalendarResource(client);

    await calendar.get(7, {
      startDate: '2024-01-01' as ISODateString,
      endDate: '2024-01-10' as ISODateString,
    });

    expect([...lastCall().query.keys()]).toEqual(['startDate', 'endDate']);
  });

  it('reads and updates the calendar', async () => {
    const { client, lastCall } = setup();
    const calendar = new CalendarResource(client);

    await calendar.get(7, {
      startDate: '2024-01-01' as ISODateString,
      endDate: '2024-01-10' as ISODateString,
      includeResources: true,
    });
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/listings/7/calendar');
    expect(call.query.get('startDate')).toBe('2024-01-01');
    expect(call.query.get('endDate')).toBe('2024-01-10');
    expect(call.query.get('includeResources')).toBe('1');

    await calendar.update(7, {
      startDate: '2024-01-05' as ISODateString,
      endDate: '2024-01-05' as ISODateString,
      desiredUnitsToSell: 0,
      closedOnArrival: null,
    });
    call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/listings/7/calendar');
    expect(call.body).toEqual({
      startDate: '2024-01-05',
      endDate: '2024-01-05',
      desiredUnitsToSell: 0,
      closedOnArrival: null,
    });
  });

  it('always sends calendarIntervals as an array', async () => {
    const { client, lastCall } = setup();
    const calendar = new CalendarResource(client);
    const interval = {
      startDate: '2024-01-01' as ISODateString,
      endDate: '2024-01-31' as ISODateString,
      price: 20,
    };

    await calendar.updateIntervals(7, interval);
    let call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/listings/7/calendarIntervals');
    expect(call.body).toEqual([interval]);

    await calendar.updateIntervals(7, [interval, { ...interval, price: 21 }]);
    call = lastCall();
    expect(call.body).toEqual([interval, { ...interval, price: 21 }]);
  });

  it('sends the documented price details fields', async () => {
    const { client, lastCall } = setup();
    const calendar = new CalendarResource(client);

    await calendar.priceDetails(7, {
      startingDate: '2022-11-01',
      endingDate: '2022-11-03',
      numberOfGuests: 2,
      reservationCouponId: 1,
      markup: 1.1,
      version: 2,
    });
    let call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/listings/7/calendar/priceDetails');
    expect(call.body).toEqual({
      startingDate: '2022-11-01',
      endingDate: '2022-11-03',
      numberOfGuests: 2,
      reservationCouponId: 1,
      markup: 1.1,
      version: 2,
    });

    await calendar.priceDetails(7, {
      startDate: '2024-02-01' as ISODateString,
      endDate: '2024-02-05' as ISODateString,
    });
    call = lastCall();
    expect(call.body).toEqual({
      startingDate: '2024-02-01',
      endingDate: '2024-02-05',
      version: 2,
    });
  });
});

describe('WebhooksResource', () => {
  it('builds reservation webhook endpoints', async () => {
    const { client, lastCall } = setup();
    const webhooks = new WebhooksResource(client);

    await webhooks.listReservationWebhooks();
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/reservations');
    expect([...call.query.keys()]).toEqual([]);

    await webhooks.listReservationWebhooks({ limit: 10, offset: 20 });
    call = lastCall();
    expect(call.query.get('limit')).toBe('10');
    expect(call.query.get('offset')).toBe('20');

    await webhooks.getReservationWebhook(1);
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/reservations/1');

    const payload = {
      listingMapId: null,
      channelId: null,
      isEnabled: 1,
      url: 'http://httpbin.org/post',
      login: 'my_login',
    };
    await webhooks.createReservationWebhook(payload);
    call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/webhooks/reservations');
    expect(call.body).toEqual(payload);

    await webhooks.updateReservationWebhook(1, { isEnabled: 0 });
    call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/webhooks/reservations/1');
    expect(call.body).toEqual({ isEnabled: 0 });

    await webhooks.deleteReservationWebhook(1);
    call = lastCall();
    expect(call.method).toBe('DELETE');
    expect(call.pathname).toBe('/webhooks/reservations/1');
  });

  it('builds conversation message webhook endpoints', async () => {
    const { client, lastCall } = setup();
    const webhooks = new WebhooksResource(client);

    await webhooks.listConversationMessageWebhooks({ limit: 3, offset: 6 });
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/conversationMessages');
    expect(call.query.get('limit')).toBe('3');
    expect(call.query.get('offset')).toBe('6');

    await webhooks.getConversationMessageWebhook(4);
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/conversationMessages/4');

    await webhooks.createConversationMessageWebhook({
      url: 'http://httpbin.org/post',
      channelId: 2000,
    });
    call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/webhooks/conversationMessages');
    expect(call.body).toEqual({ url: 'http://httpbin.org/post', channelId: 2000 });

    await webhooks.updateConversationMessageWebhook(4, { isEnabled: 0 });
    call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/webhooks/conversationMessages/4');

    await webhooks.deleteConversationMessageWebhook(4);
    call = lastCall();
    expect(call.method).toBe('DELETE');
    expect(call.pathname).toBe('/webhooks/conversationMessages/4');
  });

  it('builds unified webhook endpoints', async () => {
    const { client, lastCall } = setup();
    const webhooks = new WebhooksResource(client);

    await webhooks.listUnifiedWebhooks();
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/unifiedWebhooks');

    await webhooks.getUnifiedWebhook(2);
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/webhooks/unifiedWebhooks/2');

    const payload = {
      isEnabled: 1,
      url: 'https://api.example.com',
      login: null,
      password: null,
      alertingEmailAddress: null,
    };
    await webhooks.createUnifiedWebhook(payload);
    call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/webhooks/unifiedWebhooks');
    expect(call.body).toEqual(payload);

    await webhooks.updateUnifiedWebhook(2, { isEnabled: 0 });
    call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/webhooks/unifiedWebhooks/2');
    expect(call.body).toEqual({ isEnabled: 0 });

    await webhooks.deleteUnifiedWebhook(2);
    call = lastCall();
    expect(call.method).toBe('DELETE');
    expect(call.pathname).toBe('/webhooks/unifiedWebhooks/2');
  });

  it('exposes documented event names and source addresses', () => {
    const { client } = setup();
    expect(new WebhooksResource(client).listEventTypes()).toEqual([
      'reservation created',
      'reservation updated',
      'new message received',
    ]);
    expect(WEBHOOK_EVENT_TYPES).toHaveLength(3);
    expect(WEBHOOK_SOURCE_IP_ADDRESSES).toEqual([
      '52.37.159.97',
      '52.32.104.6',
      '54.212.209.218',
    ]);
  });
});

describe('LogsResource', () => {
  it('uses the reference path casing and passes filters', async () => {
    const { client, lastCall } = setup();
    const logs = new LogsResource(client);

    await logs.listReservationWebhookLogs({
      limit: 5,
      offset: 10,
      reservationId: 1234,
      listingMapId: 40160,
    });
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/reservationWebhooklogs');
    expect(call.query.get('limit')).toBe('5');
    expect(call.query.get('offset')).toBe('10');
    expect(call.query.get('reservationId')).toBe('1234');
    expect(call.query.get('listingMapId')).toBe('40160');

    await logs.listUnifiedWebhookLogs({ unifiedWebhookId: 5, listingMapId: 40160 });
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/unifiedWebhookLogs');
    expect(call.query.get('unifiedWebhookId')).toBe('5');
    expect(call.query.get('listingMapId')).toBe('40160');

    await logs.listConversationMessageWebhookLogs({ reservationId: 1234 });
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/conversationMessageWebhooklogs');
    expect(call.query.get('reservationId')).toBe('1234');
  });
});

describe('TasksResource', () => {
  it('builds task endpoints', async () => {
    const { client, lastCall } = setup();
    const tasks = new TasksResource(client);

    await tasks.list({
      limit: 10,
      offset: 0,
      channelId: 2000,
      canStartFromEvent: 'arrival',
      shouldEndByEvent: 'departure',
      reservationId: 2,
      match: 'clean',
      status: 'pending',
      canStartFromStart: '2023-07-01',
      canStartFromEnd: '2023-07-02',
      shouldEndByStart: '2023-07-29',
      shouldEndByEnd: '2023-07-30',
    });
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/tasks');
    expect(Object.fromEntries(call.query)).toEqual({
      limit: '10',
      offset: '0',
      channelId: '2000',
      canStartFromEvent: 'arrival',
      shouldEndByEvent: 'departure',
      reservationId: '2',
      match: 'clean',
      status: 'pending',
      canStartFromStart: '2023-07-01',
      canStartFromEnd: '2023-07-02',
      shouldEndByStart: '2023-07-29',
      shouldEndByEnd: '2023-07-30',
    });

    await tasks.get('task/1');
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/tasks/task%2F1');

    await tasks.create({ title: 'New task', categoriesMap: [1] });
    call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/tasks');
    expect(call.body).toEqual({ title: 'New task', categoriesMap: [1] });

    await tasks.update(1, { status: 'completed' });
    call = lastCall();
    expect(call.method).toBe('PUT');
    expect(call.pathname).toBe('/tasks/1');
    expect(call.body).toEqual({ status: 'completed' });

    await tasks.delete(1);
    call = lastCall();
    expect(call.method).toBe('DELETE');
    expect(call.pathname).toBe('/tasks/1');
  });
});

describe('CouponsResource', () => {
  it('builds coupon endpoints', async () => {
    const { client, lastCall } = setup();
    const coupons = new CouponsResource(client);

    await coupons.list();
    let call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/coupons');

    const payload = {
      couponName: 'COUPONNAME',
      listingMapId: 40100,
      startingDate: '2023-01-01',
      endingDate: '2023-12-31',
    };
    await coupons.createReservationCoupon(payload);
    call = lastCall();
    expect(call.method).toBe('POST');
    expect(call.pathname).toBe('/reservationCoupons');
    expect(call.body).toEqual(payload);

    await coupons.listReservationCoupons();
    call = lastCall();
    expect(call.method).toBe('GET');
    expect(call.pathname).toBe('/reservationCoupons');
  });
});
