import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { ExpensesResource } from '../src/resources/expenses.js';
import { FinancialResource } from '../src/resources/financial.js';
import { OwnerStatementsResource } from '../src/resources/owner-statements.js';
import type { ISODateString } from '../src/types/common.js';
import type { FinancialReportRequest } from '../src/types/financial.js';

function jsonResponse(body: Record<string, unknown>, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function csvResponse(body: string): Response {
  return new Response(body, {
    status: 200,
    headers: { 'content-type': 'text/csv' },
  });
}

function createClient(fetchMock: ReturnType<typeof vi.fn>) {
  return new HostawayClient({
    baseUrl: 'https://api.test',
    fetch: fetchMock,
    accessToken: 'token-1',
    timeoutMs: 0,
  });
}

function setup() {
  const fetchMock = vi
    .fn()
    .mockImplementation(() => jsonResponse({ status: 'success' }, { status: 200 }));
  const client = createClient(fetchMock);
  const lastCall = () => {
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    return { parsed: new URL(url as string), init: init as RequestInit };
  };
  return { fetchMock, client, lastCall };
}

describe('FinancialResource', () => {
  it('reads standard fields, calculated fields and custom formulas', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);

    await financial.getStandardField(755143);
    expect(lastCall().parsed.pathname).toBe('/financeStandardField/reservation/755143');
    expect(lastCall().init.method).toBe('GET');

    await financial.getCalculatedFields(755143);
    expect(lastCall().parsed.pathname).toBe('/financeCalculatedField/reservation/755143');
    expect(lastCall().init.method).toBe('GET');

    await financial.listCustomFormulas();
    expect(lastCall().parsed.pathname).toBe('/financeCustomFormula');
    expect(lastCall().init.method).toBe('GET');
  });

  it('sends report filters as form data with bracket array keys', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);

    await financial.standardReport({
      listingMapIds: [123, 456],
      fromDate: '2019-01-30' as ISODateString,
      toDate: '2019-02-25' as ISODateString,
      dateType: 'arrivalDate',
      channelIds: [2007],
      statuses: ['new', 'modified'],
      format: 'csv',
      sortBy: 'arrivalDate',
      sortOrder: 'asc',
      delimiter: 'tab',
    });
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/finance/report/standard');
    expect(parsed.search).toBe('');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(FormData);
    expect(new Headers(init.headers).has('content-type')).toBe(false);

    const form = init.body as FormData;
    expect(form.getAll('listingMapIds[]')).toEqual(['123', '456']);
    expect(form.getAll('channelIds[]')).toEqual(['2007']);
    expect(form.getAll('statuses[]')).toEqual(['new', 'modified']);
    expect(form.has('listingMapIds')).toBe(false);
    expect(form.get('fromDate')).toBe('2019-01-30');
    expect(form.get('toDate')).toBe('2019-02-25');
    expect(form.get('dateType')).toBe('arrivalDate');
    expect(form.get('format')).toBe('csv');
    expect(form.get('sortBy')).toBe('arrivalDate');
    expect(form.get('sortOrder')).toBe('asc');
    expect(form.get('delimiter')).toBe('tab');
  });

  it('omits undefined report filters', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);

    await financial.consolidatedReport({ format: 'json', sortBy: undefined });
    const form = lastCall().init.body as FormData;
    expect([...form.keys()]).toEqual(['format']);
  });

  it('builds every report path', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);
    const payload: FinancialReportRequest = { format: 'json' };

    await financial.consolidatedReport(payload);
    expect(lastCall().parsed.pathname).toBe('/finance/report/consolidated');
    expect(lastCall().init.method).toBe('POST');

    await financial.calculatedReport({ format: 'csv' });
    expect(lastCall().parsed.pathname).toBe('/finance/report/calculated');
    expect(lastCall().init.method).toBe('POST');

    await financial.listingFinancialsReport(payload);
    expect(lastCall().parsed.pathname).toBe('/finance/report/listingFinancials');
    expect(lastCall().init.method).toBe('POST');
  });

  it('returns CSV reports as text and JSON reports as objects', async () => {
    const csv = '"Reservation ID",Channel\n724558,direct\n';
    const fetchMock = vi.fn().mockImplementationOnce(() => csvResponse(csv));
    const financial = new FinancialResource(createClient(fetchMock));

    const text: string = await financial.listingFinancialsReport({ format: 'csv' });
    expect(text).toBe(csv);

    fetchMock.mockImplementationOnce(() =>
      jsonResponse({
        status: 'success',
        result: { columns: [{ name: 'id' }], rows: [['1']], totals: ['Totals'], currency: 'EUR' },
      })
    );
    const json = await financial.consolidatedReport({ format: 'json' });
    expect(json.result?.currency).toBe('EUR');
    expect(json.result?.rows).toEqual([['1']]);
  });

  it('reads and updates finance fields', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);

    await financial.listFinanceFields(14150462);
    expect(lastCall().parsed.pathname).toBe('/financeField/14150462');
    expect(lastCall().init.method).toBe('GET');
    expect(lastCall().init.body).toBeUndefined();

    await financial.updateFinanceField(14150462, 13303299, {
      value: 1000,
      isIncludedInTotalPrice: 1,
      isOverriddenByUser: 1,
    });
    const { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/financeField/14150462/13303299');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual({
      value: 1000,
      isIncludedInTotalPrice: 1,
      isOverriddenByUser: 1,
    });
  });

  it('calculates a reservation price with version 2 by default', async () => {
    const { client, lastCall } = setup();
    const financial = new FinancialResource(client);

    await financial.calculateReservationPrice(90632, {
      startingDate: '2022-11-01' as ISODateString,
      endingDate: '2022-11-03' as ISODateString,
      numberOfGuests: 2,
      reservationCouponId: 1,
      markup: 1.1,
      components: [
        { listingFeeSettingId: 17643, name: 'childrenExtraFee', isOverriddenByUser: 1, value: 500 },
      ],
    });
    let { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/listings/90632/calendar/priceDetails');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      startingDate: '2022-11-01',
      endingDate: '2022-11-03',
      numberOfGuests: 2,
      reservationCouponId: 1,
      markup: 1.1,
      version: 2,
      components: [
        { listingFeeSettingId: 17643, name: 'childrenExtraFee', isOverriddenByUser: 1, value: 500 },
      ],
    });

    await financial.calculateReservationPrice(90632, {
      startingDate: '2022-11-01',
      endingDate: '2022-11-03',
      numberOfGuests: 2,
      version: 1,
    });
    ({ parsed, init } = lastCall());
    expect(JSON.parse(init.body as string).version).toBe(1);
  });
});

describe('OwnerStatementsResource', () => {
  it('builds owner statement endpoints', async () => {
    const { client, lastCall } = setup();
    const ownerStatements = new OwnerStatementsResource(client);

    await ownerStatements.list();
    expect(lastCall().parsed.pathname).toBe('/ownerStatements');
    expect(lastCall().init.method).toBe('GET');

    await ownerStatements.get(1);
    expect(lastCall().parsed.pathname).toBe('/ownerStatement/1');
    expect(lastCall().init.method).toBe('GET');
  });
});

describe('ExpensesResource', () => {
  it('lists expenses with paging and format', async () => {
    const { client, lastCall } = setup();
    const expenses = new ExpensesResource(client);

    await expenses.list();
    expect(lastCall().parsed.pathname).toBe('/expenses');
    expect(lastCall().parsed.search).toBe('');
    expect(lastCall().init.method).toBe('GET');

    await expenses.list({ limit: 500, offset: 100, format: 'json' });
    const { parsed } = lastCall();
    expect(parsed.searchParams.get('limit')).toBe('500');
    expect(parsed.searchParams.get('offset')).toBe('100');
    expect(parsed.searchParams.get('format')).toBe('json');
  });

  it('returns the CSV list as text', async () => {
    const csv = 'id,concept\n1,test\n';
    const fetchMock = vi.fn().mockImplementation(() => csvResponse(csv));
    const expenses = new ExpensesResource(createClient(fetchMock));

    const text: string = await expenses.list({ format: 'csv' });
    expect(text).toBe(csv);
    const [url] = fetchMock.mock.calls[0];
    expect(new URL(url as string).searchParams.get('format')).toBe('csv');
  });

  it('builds expense get/create/update/delete endpoints', async () => {
    const { client, lastCall } = setup();
    const expenses = new ExpensesResource(client);

    await expenses.get(1);
    expect(lastCall().parsed.pathname).toBe('/expenses/1');
    expect(lastCall().init.method).toBe('GET');

    const payload = {
      ownerStatementId: null,
      listingMapId: 123,
      reservationId: null,
      expenseDate: '2021-10-21',
      concept: 'test',
      amount: -123,
      isDeleted: 0,
      ownerUserId: null,
      ownerStatementIds: [5, 6],
      categories: [1],
      categoriesNames: ['New category name', 'Existing category name'],
      attachments: [],
    };
    await expenses.create(payload);
    let { parsed, init } = lastCall();
    expect(parsed.pathname).toBe('/expenses');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual(payload);

    await expenses.update(1, { amount: 50, categoriesNames: ['Repairs'] });
    ({ parsed, init } = lastCall());
    expect(parsed.pathname).toBe('/expenses/1');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual({
      amount: 50,
      categoriesNames: ['Repairs'],
    });

    await expenses.delete(1);
    ({ parsed, init } = lastCall());
    expect(parsed.pathname).toBe('/expenses/1');
    expect(init.method).toBe('DELETE');
    expect(init.body).toBeUndefined();
  });
});
