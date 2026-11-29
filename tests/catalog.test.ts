import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { CommonResource } from '../src/resources/common.js';
import { CustomFieldsResource } from '../src/resources/custom-fields.js';
import { StripeResource } from '../src/resources/stripe.js';
import { TaxSettingsResource } from '../src/resources/tax-settings.js';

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
    return {
      method: init?.method as string,
      pathname: parsed.pathname,
      search: parsed.search,
      searchParams: parsed.searchParams,
      body:
        typeof init?.body === 'string' ? JSON.parse(init.body as string) : init?.body,
    };
  };
  return { client, fetchMock, lastCall };
}

describe('CommonResource', () => {
  it('builds the catalog list endpoints', async () => {
    const { client, lastCall } = setup();
    const common = new CommonResource(client);

    const cases: Array<[() => Promise<unknown>, string]> = [
      [() => common.listAmenities(), '/amenities'],
      [() => common.listBedTypes(), '/bedTypes'],
      [() => common.listPropertyTypes(), '/propertyTypes'],
      [() => common.listCountries(), '/countries'],
      [() => common.listCurrencies(), '/currencies'],
      [() => common.listLanguages(), '/languages'],
      [() => common.listTimezones(), '/timezones'],
      [() => common.listCancellationPolicies(), '/cancellationPolicies'],
      [() => common.listBookingCancellationPolicies(), '/cancellationPolicies/booking'],
      [() => common.listMarriottCancellationPolicies(), '/cancellationPolicies/marriott'],
      [() => common.listVrboCancellationPolicies(), '/cancellationPolicies/vrbo'],
      [() => common.listCancellationPoliciesByChannel('vrbo'), '/cancellationPolicies/vrbo'],
    ];

    for (const [call, path] of cases) {
      await call();
      const request = lastCall();
      expect(request.pathname).toBe(path);
      expect(request.search).toBe('');
      expect(request.method).toBe('GET');
      expect(request.body).toBeUndefined();
    }
  });

  it('filters Airbnb cancellation policies by listingMapId', async () => {
    const { client, lastCall } = setup();
    const common = new CommonResource(client);

    await common.listAirbnbCancellationPolicies();
    let request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/airbnb');
    expect(request.search).toBe('');
    expect(request.method).toBe('GET');

    await common.listAirbnbCancellationPolicies({ listingMapId: 11 });
    request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/airbnb');
    expect(request.searchParams.get('listingMapId')).toBe('11');
    expect(request.method).toBe('GET');

    await common.listCancellationPoliciesByChannel('airbnb', { listingMapId: 12 });
    request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/airbnb');
    expect(request.searchParams.get('listingMapId')).toBe('12');
  });

  it('reads, creates, updates and deletes a cancellation policy', async () => {
    const { client, lastCall } = setup();
    const common = new CommonResource(client);
    const item = {
      refundAmount: 30,
      refundType: 'percentage',
      refundField: 'totalPrice',
      timeDelta: 3600,
      event: 'reservation',
    };

    await common.getCancellationPolicy(11);
    let request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/11');
    expect(request.method).toBe('GET');

    await common.createCancellationPolicy({
      name: 'New cancellation policy name',
      cancellationPolicyItem: [item],
    });
    request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual({
      name: 'New cancellation policy name',
      cancellationPolicyItem: [item],
    });

    await common.updateCancellationPolicy(4015, { name: 'Renamed' });
    request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/4015');
    expect(request.method).toBe('PUT');
    expect(request.body).toEqual({ name: 'Renamed' });

    await common.deleteCancellationPolicy('a/b');
    request = lastCall();
    expect(request.pathname).toBe('/cancellationPolicies/a%2Fb');
    expect(request.method).toBe('DELETE');
    expect(request.body).toBeUndefined();
  });
});

describe('CustomFieldsResource', () => {
  it('lists custom fields with paging and objectType', async () => {
    const { client, lastCall } = setup();
    const customFields = new CustomFieldsResource(client);

    await customFields.list();
    let request = lastCall();
    expect(request.pathname).toBe('/customFields');
    expect(request.search).toBe('');
    expect(request.method).toBe('GET');

    await customFields.list({ limit: 500, offset: 100, objectType: 'listing' });
    request = lastCall();
    expect(request.pathname).toBe('/customFields');
    expect(request.searchParams.get('limit')).toBe('500');
    expect(request.searchParams.get('offset')).toBe('100');
    expect(request.searchParams.get('objectType')).toBe('listing');
  });

  it('creates, updates and deletes a custom field', async () => {
    const { client, lastCall } = setup();
    const customFields = new CustomFieldsResource(client);

    const payload = {
      name: 'Test 1',
      varName: 'public_test',
      possibleValues: [{ value: 'a', label: 'A' }],
      type: 'dropdown',
      objectType: 'reservation',
      isPublic: 1,
      sortOrder: null,
    };
    await customFields.create(payload);
    let request = lastCall();
    expect(request.pathname).toBe('/customFields');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual(payload);

    await customFields.update(2, { name: 'Test 2', type: 'text' });
    request = lastCall();
    expect(request.pathname).toBe('/customFields/2');
    expect(request.method).toBe('PUT');
    expect(request.body).toEqual({ name: 'Test 2', type: 'text' });

    await customFields.delete(2);
    request = lastCall();
    expect(request.pathname).toBe('/customFields/2');
    expect(request.method).toBe('DELETE');
    expect(request.body).toBeUndefined();
  });

  it('keeps the deprecated reservation custom fields endpoint', async () => {
    const { client, lastCall } = setup();
    const customFields = new CustomFieldsResource(client);

    await customFields.listReservationCustomFields();
    const request = lastCall();
    expect(request.pathname).toBe('/reservations/customFields');
    expect(request.search).toBe('');
    expect(request.method).toBe('GET');
  });
});

describe('StripeResource', () => {
  it('builds the listing-scoped and deprecated account-scoped endpoints', async () => {
    const { client, lastCall } = setup();
    const stripe = new StripeResource(client);

    await stripe.getPublishableKey(123);
    let request = lastCall();
    expect(request.pathname).toBe('/stripe/publishableKey/123');
    expect(request.method).toBe('GET');

    await stripe.getAccountPublishableKey();
    request = lastCall();
    expect(request.pathname).toBe('/stripe/publishableKey');
    expect(request.method).toBe('GET');

    await stripe.createSetupIntent(123);
    request = lastCall();
    expect(request.pathname).toBe('/stripe/createSetupIntent/123');
    expect(request.method).toBe('POST');
    expect(request.body).toBeUndefined();

    await stripe.createAccountSetupIntent();
    request = lastCall();
    expect(request.pathname).toBe('/stripe/createSetupIntent');
    expect(request.method).toBe('POST');
    expect(request.body).toBeUndefined();
  });
});

describe('TaxSettingsResource', () => {
  it('builds account and listing tax settings endpoints', async () => {
    const { client, lastCall } = setup();
    const taxSettings = new TaxSettingsResource(client);

    await taxSettings.listAccountTaxSettings();
    let request = lastCall();
    expect(request.pathname).toBe('/accountTaxSettings');
    expect(request.search).toBe('');
    expect(request.method).toBe('GET');

    await taxSettings.listListingTaxSettings(60701);
    request = lastCall();
    expect(request.pathname).toBe('/listingTaxSettings/60701');
    expect(request.search).toBe('');
    expect(request.method).toBe('GET');
  });
});
